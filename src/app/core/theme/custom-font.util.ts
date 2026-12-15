const GENERIC_FAMILIES = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-serif',
  'ui-sans-serif',
  'ui-monospace',
  'ui-rounded',
]);

const MAX_FAMILIES = 5;
const MAX_NAME_LENGTH = 80;

/**
 * Turns what the user typed (e.g. `Georgia, Times New Roman`) into a CSS
 * font-family list that falls back to the app's default stack, or `''` for
 * empty input. Characters that could end the value or open a new declaration
 * are stripped, so the text can only ever name fonts.
 */
export const buildCustomFontStack = (raw: string | null | undefined): string => {
  const families = (raw ?? '')
    .split(',')
    .map((part) =>
      part
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f"'`\\;{}<>()]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, MAX_NAME_LENGTH),
    )
    .filter((name) => name.length > 0)
    .slice(0, MAX_FAMILIES);

  if (!families.length) {
    return '';
  }

  return [
    ...families.map((name) =>
      GENERIC_FAMILIES.has(name.toLowerCase()) ? name.toLowerCase() : `"${name}"`,
    ),
    'var(--font-primary-stack)',
  ].join(', ');
};
