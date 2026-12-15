import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs/operators';
import { timer } from 'rxjs';
import { T } from '../../t.const';
import { GlobalConfigService } from '../config/global-config.service';
import { CalendarIntegrationService } from '../calendar-integration/calendar-integration.service';
import { PlannerCalendarEventComponent } from '../planner/planner-calendar-event/planner-calendar-event.component';
import { ScheduleCalendarMapEntry } from '../schedule/schedule.model';
import { DateService } from '../../core/date/date.service';
import { DateTimeFormatService } from '../../core/date-time-format/date-time-format.service';
import {
  getGreetingPeriod,
  getNextCalendarEvent,
  GreetingPeriod,
  parseQuotes,
  pickQuoteForDay,
} from './home-header.util';

const GREETING_KEYS: Record<GreetingPeriod, string> = {
  MORNING: T.HOME_HEADER.GREETING_MORNING,
  AFTERNOON: T.HOME_HEADER.GREETING_AFTERNOON,
  EVENING: T.HOME_HEADER.GREETING_EVENING,
  NIGHT: T.HOME_HEADER.GREETING_NIGHT,
};

/**
 * Greeting (with the user's name), a quote of the day, today's date and the
 * next upcoming calendar event. Shown at the top of the Today view.
 */
@Component({
  selector: 'home-header',
  templateUrl: './home-header.component.html',
  styleUrl: './home-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlannerCalendarEventComponent, TranslatePipe],
})
export class HomeHeaderComponent {
  private _configService = inject(GlobalConfigService);
  private _calendarIntegrationService = inject(CalendarIntegrationService);
  private _dateService = inject(DateService);
  private _dateTimeFormatService = inject(DateTimeFormatService);

  readonly T = T;

  // Minute tick: keeps greeting, date and "next event" current without
  // reloading the page.
  private _now = toSignal(
    timer(0, 60 * 1000).pipe(map(() => Date.now())),
    { initialValue: Date.now() },
  );

  // Calendar events are not in the store; they come live from the calendar
  // integration (cached + polled), same source as the "Later Today" section.
  private _calendarEventEntries = toSignal(
    this._calendarIntegrationService.calendarEvents$,
    { initialValue: [] as ScheduleCalendarMapEntry[] },
  );

  readonly isShow = computed(() => this._configService.misc()?.isShowHomeHeader !== false);

  readonly greetingKey = computed(
    () => GREETING_KEYS[getGreetingPeriod(new Date(this._now()).getHours())],
  );

  readonly name = computed(() => (this._configService.misc()?.homeGreetingName ?? '').trim());

  readonly quote = computed(() => {
    this._now();
    return pickQuoteForDay(
      parseQuotes(this._configService.misc()?.homeQuotes),
      this._dateService.todayStr(),
    );
  });

  private _logicalToday = computed(() => {
    this._now();
    return this._dateService.getLogicalTodayDate();
  });

  readonly weekday = computed(() =>
    this._logicalToday().toLocaleDateString(this._locale(), { weekday: 'short' }),
  );
  readonly dayOfMonth = computed(() => this._logicalToday().getDate());
  readonly month = computed(() =>
    this._logicalToday().toLocaleDateString(this._locale(), { month: 'long' }),
  );

  readonly nextEvent = computed(() =>
    getNextCalendarEvent(this._calendarEventEntries(), this._now()),
  );

  private _locale(): string {
    return this._dateTimeFormatService.currentLocale();
  }
}
