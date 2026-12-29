/**
 * Colors come from `src/theme` and visible texts from `src/i18n`. The rule starts
 * at each written string and follows it to whatever receives it.
 */
// A color anywhere in a string, such as in `boxShadow`. `#` must start a word, so
// that a fragment such as `/routes#add` is not taken for a color.
const HEX = /(^|[\s,(])#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})(?![\w-])/i;
const COLOR_FUNCTION = /\b(rgb|hsl|hwb)a?\(/i;
const COLOR_NAME = /(^color|Color)$/;
const NAMED_COLOR = /^(?!transparent$)[a-z]+$/i;
const LETTERS = /\p{L}/u;

const TEXT_PROPS = new Set([
  'accessibilityHint',
  'accessibilityLabel',
  'alt',
  'aria-label',
  'children',
  'headerBackTitle',
  'headerTitle',
  'label',
  'message',
  'placeholder',
  'subtitle',
  'title',
]);
const TEXT_OPTIONS = new Set([
  'aria-label',
  'headerBackTitle',
  'headerTitle',
  'tabBarAccessibilityLabel',
  'tabBarLabel',
  'title',
]);
/** Native dialogs whose first arguments are read by the user. */
const DIALOGS = new Map([
  ['Alert', 2],
  ['ToastAndroid', 1],
]);

/** Whether the value of `child` becomes, or is part of, the value of `parent`. */
function passesOn(parent, child) {
  switch (parent.type) {
    case 'ConditionalExpression':
      return parent.test !== child;
    case 'BinaryExpression':
      return parent.operator === '+';
    case 'LogicalExpression':
    case 'TemplateLiteral':
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'JSXExpressionContainer':
      return true;
    default:
      return false;
  }
}

const dialogName = (call) => call.callee.object?.name;

/** Whether `node` is inside a dialog call or an `accessibilityValue`. */
function labelsAControl(node) {
  for (let current = node; current; current = current.parent) {
    if (current.type === 'CallExpression' && DIALOGS.has(dialogName(current)))
      return true;
    if (current.type === 'JSXAttribute')
      return current.name.name === 'accessibilityValue';
  }
  return false;
}

/** What receives the string: `name` of a prop or property, and whether it is read. */
function destination(node) {
  let value = node;
  while (passesOn(value.parent, value)) value = value.parent;
  const { parent } = value;

  switch (parent.type) {
    case 'JSXElement':
    case 'JSXFragment':
      return { isText: true };
    case 'JSXAttribute':
      return { name: parent.name.name, isText: TEXT_PROPS.has(parent.name.name) };
    case 'Property': {
      if (parent.value !== value || parent.computed) return { isText: false };
      const name = parent.key.name ?? parent.key.value;
      const isText =
        TEXT_OPTIONS.has(name) || (name === 'text' && labelsAControl(parent));
      return { name, isText };
    }
    case 'CallExpression': {
      const read = DIALOGS.get(dialogName(parent)) ?? 0;
      return { isText: parent.arguments.indexOf(value) < read };
    }
    default:
      return { isText: false };
  }
}

const rule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      color: 'Colors come from the tokens in src/theme.',
      text: 'Visible texts come from src/i18n.',
    },
  },
  create(context) {
    /** `whole` is false for the pieces of a template that has data in between. */
    const check = (node, string, whole) => {
      if (HEX.test(string) || COLOR_FUNCTION.test(string)) {
        context.report({ node, messageId: 'color' });
        return;
      }
      const { name, isText } = destination(node);
      if (whole && COLOR_NAME.test(name ?? '') && NAMED_COLOR.test(string)) {
        context.report({ node, messageId: 'color' });
      } else if (isText && LETTERS.test(string)) {
        context.report({ node, messageId: 'text' });
      }
    };

    return {
      Literal(node) {
        if (typeof node.value === 'string') check(node, node.value, true);
      },
      TemplateElement(node) {
        check(node, node.value.raw, node.parent.expressions.length === 0);
      },
      JSXText(node) {
        check(node, node.value, true);
      },
    };
  },
};

module.exports = { rules: { 'no-loose-values': rule } };
