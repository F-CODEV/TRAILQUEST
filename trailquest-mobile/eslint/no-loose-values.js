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
  '/^(accessibilityHint|accessibilityLabel|alt|aria-label|headerTitle|label|message|placeholder|subtitle|title)$/';
const TEXT_OPTION = '/^(headerTitle|tabBarAccessibilityLabel|tabBarLabel|title)$/';

/** Every way of writing a string where `parent` expects a value. */
const written = (parent, filter) => [
  `${parent} > Literal${filter}`,
  `${parent} > :matches(ConditionalExpression, LogicalExpression) > Literal${filter}`,
  `${parent} > BinaryExpression[operator='+'] > Literal${filter}`,
];

const template = (parent) =>
  `${parent} > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]`;

const CHILD = ':matches(JSXElement, JSXFragment) > JSXExpressionContainer';
const PROP = `JSXAttribute[name.name=${TEXT_PROP}]`;

const colors = [
  'Literal[value=/^#([\\da-f]{3,4}|[\\da-f]{6}|[\\da-f]{8})$/i]',
  'Literal[value=/^(rgb|hsl|hwb)a?\\(/i]',
  'TemplateElement[value.raw=/(#([\\da-f]{6}|[\\da-f]{8})\\b|(rgb|hsl|hwb)a?\\()/i]',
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
  template(CHILD),
  `${PROP} > Literal${HAS_LETTERS}`,
  ...written(`${PROP} > JSXExpressionContainer`, HAS_LETTERS),
  template(`${PROP} > JSXExpressionContainer`),
  ...written(`Property[key.name=${TEXT_OPTION}]`, HAS_LETTERS),
  `CallExpression[callee.object.name='Alert'] > Literal${HAS_LETTERS}`,
  `CallExpression[callee.object.name='Alert'] Property[key.name='text'] > Literal${HAS_LETTERS}`,
];

module.exports = [
  ...colors.map((selector) => ({ selector, message: COLOR })),
  ...texts.map((selector) => ({ selector, message: TEXT })),
];
