import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs/operators';
import { timer } from 'rxjs';
import { T } from '../../t.const';
import { LS } from '../../core/persistence/storage-keys.const';
import { GlobalConfigService } from '../config/global-config.service';
import {
  chooseSessionQuote,
  getGreetingPeriod,
  GreetingPeriod,
  isQuoteExpired,
  parseQuotes,
} from './home-header.util';
import { buildHomeGradientVars } from './home-gradient.util';

const GREETING_KEYS: Record<GreetingPeriod, string> = {
  MORNING: T.HOME_HEADER.GREETING_MORNING,
  AFTERNOON: T.HOME_HEADER.GREETING_AFTERNOON,
  EVENING: T.HOME_HEADER.GREETING_EVENING,
  NIGHT: T.HOME_HEADER.GREETING_NIGHT,
};

const HOME_GRADIENT_BODY_CLASS = 'hasHomeGradient';

// Module scope: navigating away and back keeps the quote, a new app start
// picks a new one.
let sessionQuote: string | null = null;
let sessionQuoteSince = 0;

const readLastQuote = (): string | null => {
  try {
    return localStorage.getItem(LS.HOME_LAST_QUOTE);
  } catch {
    return null;
  }
};

const rememberQuote = (quote: string): void => {
  try {
    localStorage.setItem(LS.HOME_LAST_QUOTE, quote);
  } catch {
    // storage unavailable: the quote may repeat on the next start, nothing else
  }
};

/**
 * Greeting (with the user's name) and a quote, centered at the top of the
 * Today view. The quote changes at the chosen interval (or only on app start).
 *
 * This component only exists while the Today view is shown, so it also owns the
 * Today page's gradient backdrop: it sets a body class + CSS variables on init
 * and removes them again on destroy (styles live in `styles/page.scss`).
 */
@Component({
  selector: 'home-header',
  templateUrl: './home-header.component.html',
  styleUrl: './home-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
})
export class HomeHeaderComponent {
  private _configService = inject(GlobalConfigService);
  private _document = inject<Document>(DOCUMENT);

  readonly T = T;

  // Minute tick: greeting follows the time of day, quote follows its interval.
  private _now = toSignal(
    timer(0, 60 * 1000).pipe(map(() => Date.now())),
    { initialValue: Date.now() },
  );

  readonly isShow = computed(() => this._configService.misc()?.isShowHomeHeader !== false);

  readonly greetingKey = computed(
    () => GREETING_KEYS[getGreetingPeriod(new Date(this._now()).getHours())],
  );

  readonly name = computed(() =>
    (this._configService.misc()?.homeGreetingName ?? '').trim(),
  );

  readonly quote = computed(() => {
    const misc = this._configService.misc();
    const quotes = parseQuotes(misc?.homeQuotes);
    const now = this._now();

    const expired =
      sessionQuote !== null &&
      isQuoteExpired(sessionQuoteSince, now, misc?.homeQuoteIntervalMinutes);
    // On expiry pick anew, but never the quote that is showing right now.
    const chosen = expired
      ? chooseSessionQuote(quotes, null, sessionQuote)
      : chooseSessionQuote(quotes, sessionQuote, readLastQuote());

    if (chosen !== sessionQuote || expired) {
      sessionQuoteSince = now;
    }
    if (chosen && chosen !== sessionQuote) {
      rememberQuote(chosen);
    }
    sessionQuote = chosen || null;
    return chosen;
  });

  constructor() {
    const body = this._document.body;

    effect(() => {
      const misc = this._configService.misc();
      if (misc?.isShowHomeGradient === false) {
        this._removeGradient();
        return;
      }
      const vars = buildHomeGradientVars(
        misc?.homeGradientColor1,
        misc?.homeGradientColor2,
        misc?.homeGradientIntensity,
      );
      Object.entries(vars).forEach(([key, value]) => body.style.setProperty(key, value));
      body.classList.add(HOME_GRADIENT_BODY_CLASS);
    });

    inject(DestroyRef).onDestroy(() => this._removeGradient());
  }

  private _removeGradient(): void {
    const body = this._document.body;
    body.classList.remove(HOME_GRADIENT_BODY_CLASS);
    Object.keys(buildHomeGradientVars(null, null, null)).forEach((key) =>
      body.style.removeProperty(key),
    );
  }
}
