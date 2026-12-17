"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  addDays,
  formatDate,
  monthLabel,
  nightsBetween,
  toISODate,
} from "@/lib/dates";

export interface DateRangeValue {
  start: string | null;
  end: string | null;
}

interface MonthView {
  year: number;
  month: number;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MAX_MONTHS_AHEAD = 12;

function parseMonth(isoDate: string): MonthView | null {
  if (!isoDate) {
    return null;
  }
  return {
    year: Number(isoDate.slice(0, 4)),
    month: Number(isoDate.slice(5, 7)) - 1,
  };
}

function monthIndex(view: MonthView): number {
  return view.year * 12 + view.month;
}

function shiftMonth(view: MonthView, delta: number): MonthView {
  const next = new Date(Date.UTC(view.year, view.month + delta, 1));
  return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
}

function buildCells(
  view: MonthView,
): Array<{ date: string; inMonth: boolean }> {
  const first = new Date(Date.UTC(view.year, view.month, 1));
  const startOffset = first.getUTCDay();
  const daysInMonth = new Date(
    Date.UTC(view.year, view.month + 1, 0),
  ).getUTCDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(
      Date.UTC(view.year, view.month, index - startOffset + 1),
    );
    return {
      date: toISODate(date),
      inMonth: date.getUTCMonth() === view.month,
    };
  });
}

function fullDateLabel(isoDate: string): string {
  const weekday = new Intl.DateTimeFormat("en-PH", {
    weekday: "long",
    timeZone: "Asia/Manila",
  }).format(new Date(`${isoDate}T12:00:00Z`));
  return `${weekday}, ${formatDate(isoDate)}`;
}

function guestSummary(adults: number, children: number): string {
  return [
    `${adults} adult${adults === 1 ? "" : "s"}`,
    `${children} child${children === 1 ? "" : "ren"}`,
  ].join(" · ");
}

export function DateRangeCalendar({
  today,
  initialCheckIn,
  initialCheckOut,
  initialPhase,
  adultCount,
  childCount,
  onDraftChange,
  onConfirm,
  onCancel,
}: {
  today: string;
  initialCheckIn: string;
  initialCheckOut: string;
  initialPhase: "start" | "end";
  adultCount: number;
  childCount: number;
  onDraftChange: (range: DateRangeValue) => void;
  onConfirm: (checkIn: string, checkOut: string) => void;
  onCancel: () => void;
}) {
  const [draftStart, setDraftStart] = useState<string | null>(
    initialCheckIn || null,
  );
  const [draftEnd, setDraftEnd] = useState<string | null>(
    initialCheckOut || null,
  );
  const [phase, setPhase] = useState<"start" | "end" | "complete">(
    initialPhase === "end" && initialCheckIn ? "end" : "start",
  );
  const [viewStart, setViewStart] = useState<MonthView | null>(() =>
    parseMonth(initialCheckIn || today),
  );
  const [focusedDate, setFocusedDate] = useState(initialCheckIn || today);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const dayRefs = useRef(new Map<string, HTMLButtonElement>());
  const initialFocusDateRef = useRef(initialCheckIn || today);

  const todayView = parseMonth(today);
  const todayIndex = todayView ? monthIndex(todayView) : null;
  const viewIndex = viewStart ? monthIndex(viewStart) : null;
  const maxViewIndex =
    todayIndex === null ? null : todayIndex + MAX_MONTHS_AHEAD;

  const previewEnd =
    phase === "end" && draftStart && hoverDate && hoverDate > draftStart
      ? hoverDate
      : draftEnd;
  const rangeComplete = Boolean(
    draftStart && draftEnd && draftEnd > draftStart,
  );
  const summaryNights =
    draftStart && previewEnd && previewEnd > draftStart
      ? nightsBetween(draftStart, previewEnd)
      : 0;

  useEffect(() => {
    const target = initialFocusDateRef.current;
    if (!target) {
      return;
    }
    requestAnimationFrame(() => {
      dayRefs.current.get(target)?.focus({ preventScroll: true });
    });
  }, []);

  const focusDate = (isoDate: string) => {
    const clamped = today && isoDate < today ? today : isoDate;
    const target = parseMonth(clamped);
    if (!target) {
      return;
    }
    const targetIndex = monthIndex(target);
    if (maxViewIndex !== null && targetIndex > maxViewIndex + 1) {
      return;
    }
    setFocusedDate(clamped);
    if (viewStart) {
      const currentIndex = monthIndex(viewStart);
      if (targetIndex < currentIndex) {
        setViewStart(target);
      } else if (targetIndex > currentIndex + 1) {
        setViewStart(shiftMonth(target, -1));
      }
    } else {
      setViewStart(target);
    }
    requestAnimationFrame(() => {
      dayRefs.current.get(clamped)?.focus({ preventScroll: true });
    });
  };

  const commitDraft = (start: string | null, end: string | null) => {
    setDraftStart(start);
    setDraftEnd(end);
    onDraftChange({ start, end });
  };

  const selectDay = (isoDate: string) => {
    setFocusedDate(isoDate);
    setHoverDate(isoDate);
    if (phase === "end" && draftStart && isoDate > draftStart) {
      commitDraft(draftStart, isoDate);
      setPhase("complete");
      return;
    }
    commitDraft(isoDate, null);
    setPhase("end");
  };

  const clearDraft = () => {
    commitDraft(null, null);
    setPhase("start");
    setHoverDate(null);
    if (today) {
      setFocusedDate(today);
      setViewStart(parseMonth(today));
    }
  };

  const confirmDraft = () => {
    if (draftStart && draftEnd && draftEnd > draftStart) {
      onConfirm(draftStart, draftEnd);
    }
  };

  const handleEscapeKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  };

  const handleDayKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    isoDate: string,
  ) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
      return;
    }
    const weekday = new Date(`${isoDate}T12:00:00Z`).getUTCDay();
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: -weekday,
      End: 6 - weekday,
    };
    const delta = moves[event.key];
    if (delta !== undefined) {
      event.preventDefault();
      focusDate(addDays(isoDate, delta));
    }
  };

  const rangeSummary = !draftStart
    ? "Select check-in date"
    : previewEnd && previewEnd > draftStart
      ? `${formatDate(draftStart)} → ${formatDate(previewEnd)}`
      : `${formatDate(draftStart)} → Select check-out`;
  const nightSummary = summaryNights
    ? `${summaryNights} night${summaryNights === 1 ? "" : "s"}`
    : phase === "end" && draftStart
      ? "Choose your check-out date"
      : "Select your dates";

  const renderMonth = (view: MonthView) => {
    const label = monthLabel(view.year, view.month);
    const headingId = `date-range-month-${view.year}-${view.month}`;
    return (
      <section key={headingId} aria-labelledby={headingId}>
        <h3
          id={headingId}
          className="text-center font-heading text-base text-ink"
        >
          {label}
        </h3>
        <div className="mt-3 grid grid-cols-7" aria-hidden>
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              className="pb-1 text-center text-[10px] font-semibold tracking-[0.08em] text-muted uppercase"
            >
              {day}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {buildCells(view).map((cell) => {
            const isoDate = cell.date;
            const isStart = Boolean(draftStart && isoDate === draftStart);
            const isEnd = Boolean(
              previewEnd && isoDate === previewEnd && isoDate !== draftStart,
            );
            const inBand = Boolean(
              draftStart &&
                previewEnd &&
                previewEnd > draftStart &&
                isoDate > draftStart &&
                isoDate < previewEnd,
            );
            const isToday = Boolean(today && isoDate === today);
            const isPast = Boolean(today && isoDate < today);
            const bandClassName = cn(
              "absolute top-1/2 h-9 -translate-y-1/2 bg-primary/15",
              inBand && "inset-x-0",
              isStart &&
                !isEnd &&
                draftStart &&
                previewEnd &&
                previewEnd > draftStart &&
                "left-1/2 right-0",
              isEnd && "left-0 right-1/2",
            );
            const circleClassName = cn(
              "relative z-10 flex size-9 items-center justify-center rounded-full text-[13px] transition-colors",
              isStart || isEnd
                ? "bg-primary font-semibold text-white shadow-subtle"
                : isToday
                  ? "font-semibold text-primary ring-2 ring-primary/60 ring-inset"
                  : "text-ink",
              !isStart && !isEnd && !isPast && "group-hover:bg-primary/10",
            );

            if (!cell.inMonth) {
              return (
                <span
                  key={isoDate}
                  aria-hidden
                  className="relative flex h-10 items-center justify-center"
                >
                  {(inBand || isStart || isEnd) && (
                    <span className={bandClassName} />
                  )}
                  <span
                    className={cn(
                      "relative z-10 text-[13px]",
                      isStart || isEnd
                        ? "font-semibold text-primary"
                        : "text-muted/30",
                    )}
                  >
                    {Number(isoDate.slice(8, 10))}
                  </span>
                </span>
              );
            }

            const dayLabel = [
              fullDateLabel(isoDate),
              isStart ? "check-in" : null,
              isEnd ? "check-out" : null,
              isToday && !isStart && !isEnd ? "today" : null,
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <button
                key={isoDate}
                ref={(element) => {
                  if (element) {
                    dayRefs.current.set(isoDate, element);
                  } else {
                    dayRefs.current.delete(isoDate);
                  }
                }}
                type="button"
                aria-label={dayLabel}
                aria-current={isToday ? "date" : undefined}
                disabled={isPast}
                tabIndex={focusedDate === isoDate ? 0 : -1}
                onClick={() => selectDay(isoDate)}
                onKeyDown={(event) => handleDayKeyDown(event, isoDate)}
                onMouseEnter={() => {
                  setHoverDate(isoDate);
                  setFocusedDate(isoDate);
                }}
                onMouseLeave={() => setHoverDate(null)}
                onFocus={() => setFocusedDate(isoDate)}
                className="group relative flex h-10 items-center justify-center disabled:cursor-not-allowed"
              >
                {(inBand || isStart || isEnd) && (
                  <span className={bandClassName} />
                )}
                <span
                  className={cn(
                    circleClassName,
                    "group-focus-visible:ring-2 group-focus-visible:ring-secondary/60",
                    isPast && "text-muted/35",
                  )}
                >
                  {Number(isoDate.slice(8, 10))}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  };

  const months = viewStart ? [viewStart, shiftMonth(viewStart, 1)] : [];

  return (
    <section
      id="search-date-range-calendar"
      aria-label="Date range calendar"
      className="calendar-panel-in rounded-card border border-primary/15 bg-surface shadow-raised"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Previous month"
          disabled={
            viewIndex === null || todayIndex === null || viewIndex <= todayIndex
          }
          tabIndex={viewStart ? 0 : -1}
          onClick={() => viewStart && setViewStart(shiftMonth(viewStart, -1))}
          onKeyDown={handleEscapeKeyDown}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
          Choose your dates
        </p>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Next month"
            disabled={
              viewIndex === null ||
              maxViewIndex === null ||
              viewIndex >= maxViewIndex
            }
            tabIndex={viewStart ? 0 : -1}
            onClick={() => viewStart && setViewStart(shiftMonth(viewStart, 1))}
            onKeyDown={handleEscapeKeyDown}
          >
            <ChevronRight className="size-4" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close calendar"
            tabIndex={viewStart ? 0 : -1}
            onClick={onCancel}
            onKeyDown={handleEscapeKeyDown}
          >
            <X className="size-4" aria-hidden />
          </Button>
        </div>
      </div>

      {viewStart ? (
        <div
          key={`${viewStart.year}-${viewStart.month}`}
          className="count-value-slide mx-auto grid max-w-[680px] gap-8 p-5 @xl:grid-cols-2 sm:p-6"
        >
          {months.map((month) => renderMonth(month))}
        </div>
      ) : (
        <p className="px-5 py-8 text-center text-sm text-muted">
          Loading calendar…
        </p>
      )}

      <div className="flex flex-col gap-3 border-t border-line px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div aria-live="polite">
          <p className="text-sm font-semibold text-ink">{rangeSummary}</p>
          <p className="mt-0.5 text-xs text-muted">
            {nightSummary} · {guestSummary(adultCount, childCount)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!draftStart && !draftEnd}
            onClick={clearDraft}
            onKeyDown={handleEscapeKeyDown}
          >
            Clear
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!rangeComplete}
            onClick={confirmDraft}
            onKeyDown={handleEscapeKeyDown}
          >
            Done
          </Button>
        </div>
      </div>
    </section>
  );
}
