/**
 * Selectors for `no-restricted-syntax`: colors come from `src/theme` and visible
 * texts from `src/i18n`.
 */
const COLOR = 'Colors come from the tokens in src/theme.';
const TEXT = 'Visible texts come from src/i18n.';

const HAS_LETTERS = '[value=/\\p{L}/u]';
const COLOR_NAME = '/(^color|Color)$/';
const NAMED_COLOR = '[value=/^(?!transparent$)[a-z]+$/i]';
const TEXT_PROP =
  '/^(accessibilityHint|accessibilityLabel|alt|aria-label|headerBackTitle|headerTitle|label|message|placeholder|subtitle|title)$/';
const TEXT_OPTION =
  '/^(headerBackTitle|headerTitle|tabBarAccessibilityLabel|tabBarLabel|title)$/';

/** Expressions that pass one of their strings on to whoever holds them. */
const WRAPPER =
  ":matches(ConditionalExpression, LogicalExpression, BinaryExpression[operator='+'])";

/** The paths from `parent` to its value, through up to three nested wrappers. */
const paths = (parent) =>
  [0, 1, 2, 3].map((depth) => [parent, ...Array(depth).fill(WRAPPER)].join(' > '));

/** Every way of writing a string where `parent` expects a value. */
const written = (parent, filter) =>
  paths(parent).map((path) => `${path} > Literal${filter}`);

const template = (parent) =>
  paths(parent).map(
    (path) => `${path} > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]`,
  );

const CHILD = ':matches(JSXElement, JSXFragment) > JSXExpressionContainer';
const PROP = `JSXAttribute[name.name=${TEXT_PROP}]`;

// A color anywhere in a string, such as in `boxShadow`. `#` must start a word, so
// that a fragment such as `/routes#add` is not taken for a color.
const HEX = '/(^|[\\s,(])#([\\da-f]{3,4}|[\\da-f]{6}|[\\da-f]{8})(?![\\w-])/i';
const COLOR_FUNCTION = '/\\b(rgb|hsl|hwb)a?\\(/i';

const colors = [
  `Literal[value=${HEX}]`,
  `Literal[value=${COLOR_FUNCTION}]`,
  `TemplateElement[value.raw=${HEX}]`,
  `TemplateElement[value.raw=${COLOR_FUNCTION}]`,
  ...written(`Property[key.name=${COLOR_NAME}]`, NAMED_COLOR),
  ...written(`JSXAttribute[name.name=${COLOR_NAME}]`, NAMED_COLOR),
  ...written(
    `JSXAttribute[name.name=${COLOR_NAME}] > JSXExpressionContainer`,
    NAMED_COLOR,
  ),
];

const texts = [
  `JSXText${HAS_LETTERS}`,
  ...written(CHILD, HAS_LETTERS),
  ...template(CHILD),
  `${PROP} > Literal${HAS_LETTERS}`,
  ...written(`${PROP} > JSXExpressionContainer`, HAS_LETTERS),
  ...template(`${PROP} > JSXExpressionContainer`),
  ...written(`Property[key.name=${TEXT_OPTION}]`, HAS_LETTERS),
  ...template(`Property[key.name=${TEXT_OPTION}]`),
  ...[
    // Title and message, the text of each button, and Android's toasts.
    "CallExpression[callee.object.name='Alert']",
    "CallExpression[callee.object.name='Alert'] Property[key.name='text']",
    "CallExpression[callee.object.name='ToastAndroid']",
    "JSXAttribute[name.name='accessibilityValue'] Property[key.name='text']",
  ].flatMap((place) => [...written(place, HAS_LETTERS), ...template(place)]),
];

module.exports = [
  ...colors.map((selector) => ({ selector, message: COLOR })),
  ...texts.map((selector) => ({ selector, message: TEXT })),
];
