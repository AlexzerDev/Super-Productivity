import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CdkDropListGroup } from '@angular/cdk/drag-drop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { switchMap } from 'rxjs/operators';
import { PlannerService } from '../planner/planner.service';
import { PlannerDayComponent } from '../planner/planner-day/planner-day.component';
import { PlannerDay } from '../planner/planner.model';
import { DateService } from '../../core/date/date.service';
import { GlobalTrackingIntervalService } from '../../core/global-tracking-interval/global-tracking-interval.service';
import { getWeekBoardDayStrs } from './week-board.util';

/**
 * "Week Board": the next 8 days as a grid of day cards. It reuses the planner's
 * day card, so done toggles, inline "add task", drag & drop between days and
 * the context menu all behave exactly like in the Planner.
 */
@Component({
  selector: 'week-board',
  templateUrl: './week-board.component.html',
  styleUrl: './week-board.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkDropListGroup, CdkScrollable, PlannerDayComponent],
})
export class WeekBoardComponent {
  private _plannerService = inject(PlannerService);
  private _dateService = inject(DateService);
  private _globalTrackingIntervalService = inject(GlobalTrackingIntervalService);

  // Re-anchored whenever the logical day changes, so the board rolls over at
  // the configured start of the next day instead of at calendar midnight.
  readonly days = toSignal<PlannerDay[], PlannerDay[]>(
    this._globalTrackingIntervalService.todayDateStr$.pipe(
      switchMap(() =>
        this._plannerService.getDays$(
          getWeekBoardDayStrs(this._dateService.getLogicalTodayDate(), (d) =>
            this._dateService.todayStr(d),
          ),
        ),
      ),
    ),
    { initialValue: [] },
  );
}
