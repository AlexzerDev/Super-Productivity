import { buildCustomFontStack } from './custom-font.util';

describe('buildCustomFontStack()', () => {
  it('returns an empty string for empty input', () => {
    expect(buildCustomFontStack('')).toBe('');
    expect(buildCustomFontStack('   ')).toBe('');
    expect(buildCustomFontStack(undefined)).toBe('');
    expect(buildCustomFontStack(null)).toBe('');
    expect(buildCustomFontStack(' , ,')).toBe('');
  });

  it('quotes a font name and falls back to the default stack', () => {
    expect(buildCustomFontStack('Comic Sans MS')).toBe(
      '"Comic Sans MS", var(--font-primary-stack)',
    );
  });

  it('supports several names and keeps generic families unquoted', () => {
    expect(buildCustomFontStack('Georgia,  Serif')).toBe(
      '"Georgia", serif, var(--font-primary-stack)',
    );
  });

  it('strips characters that could break out of the value', () => {
    const stack = buildCustomFontStack('Evil"; background: red; } body {');
    expect(stack).not.toMatch(/[;{}]/);
    expect(stack.startsWith('"')).toBeTrue();
    expect(stack.endsWith('var(--font-primary-stack)')).toBeTrue();
  });

  it('limits the number of families', () => {
    const stack = buildCustomFontStack('a,b,c,d,e,f,g');
    expect(stack.split(',').length).toBe(6); // 5 families + default stack
  });
});
