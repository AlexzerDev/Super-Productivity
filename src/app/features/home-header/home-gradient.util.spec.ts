import {
  buildHomeGradientVars,
  DEFAULT_HOME_GRADIENT_COLOR_1,
  DEFAULT_HOME_GRADIENT_COLOR_2,
  sanitizeHexColor,
} from './home-gradient.util';

describe('home gradient util', () => {
  describe('sanitizeHexColor()', () => {
    it('accepts hex colors', () => {
      expect(sanitizeHexColor('#fff', '#000')).toBe('#fff');
      expect(sanitizeHexColor(' #A1B2C3 ', '#000')).toBe('#A1B2C3');
      expect(sanitizeHexColor('#a1b2c3cc', '#000')).toBe('#a1b2c3cc');
    });

    it('falls back for anything else', () => {
      expect(sanitizeHexColor('red', '#000')).toBe('#000');
      expect(sanitizeHexColor('#12', '#000')).toBe('#000');
      expect(sanitizeHexColor('#fff; background: red', '#000')).toBe('#000');
      expect(sanitizeHexColor('url(x)', '#000')).toBe('#000');
      expect(sanitizeHexColor(undefined, '#000')).toBe('#000');
      expect(sanitizeHexColor(null, '#000')).toBe('#000');
    });
  });

  describe('buildHomeGradientVars()', () => {
    it('uses defaults for missing colors', () => {
      const vars = buildHomeGradientVars(undefined, '', 40);
      expect(vars['--home-gradient-1']).toBe(DEFAULT_HOME_GRADIENT_COLOR_1);
      expect(vars['--home-gradient-2']).toBe(DEFAULT_HOME_GRADIENT_COLOR_2);
    });

    it('scales the mix with the intensity', () => {
      const vars = buildHomeGradientVars('#111111', '#222222', 50);
      expect(vars['--home-gradient-1']).toBe('#111111');
      expect(vars['--home-gradient-1-pct']).toBe('45%');
      expect(vars['--home-gradient-2-pct']).toBe('35%');
      expect(vars['--home-gradient-wash-pct']).toBe('10%');
      expect(vars['--home-gradient-1-pct-light']).toBe('27.5%');
    });

    it('clamps the intensity to 0..100 and survives bad input', () => {
      expect(buildHomeGradientVars('#111', '#222', 500)['--home-gradient-1-pct']).toBe(
        '90%',
      );
      expect(buildHomeGradientVars('#111', '#222', -5)['--home-gradient-1-pct']).toBe(
        '0%',
      );
      expect(
        buildHomeGradientVars('#111', '#222', Number.NaN)['--home-gradient-1-pct'],
      ).toBe('36%');
    });
  });
});
