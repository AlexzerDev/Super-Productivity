import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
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
  parseQuotes,
} from './home-header.util';

const GREETING_KEYS: Record<GreetingPeriod, string> = {
  MORNING: T.HOME_HEADER.GREETING_MORNING,
  AFTERNOON: T.HOME_HEADER.GREETING_AFTERNOON,
  EVENING: T.HOME_HEADER.GREETING_EVENING,
  NIGHT: T.HOME_HEADER.GREETING_NIGHT,
};

// Lives for one app session (module scope, so navigating away and back keeps
// the same quote). A new app start picks a new one.
let sessionQuote: string | null = null;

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
 * Today view. The quote is random per app start.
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

  readonly T = T;

  // Minute tick so the greeting follows the time of day (morning → afternoon…).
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
    const quotes = parseQuotes(this._configService.misc()?.homeQuotes);
    const chosen = chooseSessionQuote(quotes, sessionQuote, readLastQuote());
    if (chosen && chosen !== sessionQuote) {
      sessionQuote = chosen;
      rememberQuote(chosen);
    }
    return chosen;
  });
}
