"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Baby,
  CalendarDays,
  Check,
  ChevronDown,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DateRangeCalendar } from "@/components/public/date-range-calendar";
import type { DateRangeValue } from "@/components/public/date-range-calendar";
import { useAppData } from "@/components/providers/app-data-provider";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { useToday } from "@/hooks/use-today";
import { addDays, formatDate, nightsBetween } from "@/lib/dates";

export interface BookingSearchValues {
  property: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
}

const labelClass =
  "text-[10px] font-semibold tracking-[0.14em] text-muted uppercase";

const controlClass =
  "h-11 w-full appearance-none rounded-[10px] border border-line bg-canvas/60 pl-10 text-[13px] text-ink transition-colors focus:border-secondary focus:bg-surface focus:ring-2 focus:ring-secondary/20 focus:outline-none";

function IconControl({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <Icon
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary/70"
        aria-hidden
      />
      {children}
    </div>
  );
}

function NumberPicker({
  id,
  ariaLabel,
  icon: Icon,
  options,
  value,
  onChange,
  align = "left",
}: {
  id: string;
  ariaLabel: string;
  icon: LucideIcon;
  options: readonly number[];
  value: number;
  onChange: (value: number) => void;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [highlightedCount, setHighlightedCount] = useState(value);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = `${id}-menu`;
  const selectedIndex = Math.max(0, options.indexOf(value));
  const highlightedIndex = Math.max(0, options.indexOf(highlightedCount));

  useEffect(() => {
    if (!open) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const openMenu = (index: number) => {
    const nextIndex = (index + options.length) % options.length;
    setOpen(true);
    setHighlightedCount(options[nextIndex] ?? value);
    requestAnimationFrame(() => {
      optionRefs.current[nextIndex]?.focus({ preventScroll: true });
    });
  };

  const closeMenu = (focusTrigger = false) => {
    setOpen(false);
    if (focusTrigger) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const selectCount = (count: number) => {
    onChange(count);
    closeMenu(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key === "Tab" && open) {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const currentIndex = open ? highlightedIndex : selectedIndex;
      const nextIndex =
        (currentIndex + direction + options.length) % options.length;
      if (open) {
        setHighlightedCount(options[nextIndex] ?? value);
        optionRefs.current[nextIndex]?.focus({ preventScroll: true });
      } else {
        openMenu(nextIndex);
      }
      return;
    }
    if (open && event.key === "Home") {
      event.preventDefault();
      setHighlightedCount(options[0] ?? value);
      optionRefs.current[0]?.focus({ preventScroll: true });
    }
    if (open && event.key === "End") {
      event.preventDefault();
      const lastIndex = options.length - 1;
      setHighlightedCount(options[lastIndex] ?? value);
      optionRefs.current[lastIndex]?.focus({ preventScroll: true });
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <IconControl icon={Icon}>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={ariaLabel}
          onClick={() => (open ? closeMenu(true) : openMenu(selectedIndex))}
          onKeyDown={handleKeyDown}
          className={cn(
            controlClass,
            "flex items-center justify-between pr-3 text-left",
            open && "border-secondary bg-surface ring-2 ring-secondary/20",
          )}
        >
          <span key={value} className="count-value-slide inline-block">
            {value}
          </span>
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 text-muted transition-transform duration-300",
              open && "rotate-180",
            )}
            aria-hidden
          />
        </button>
      </IconControl>

      <div
        id={menuId}
        role="menu"
        aria-label={ariaLabel}
        aria-hidden={!open}
        className={cn(
          "absolute top-[calc(100%+8px)] z-50 w-36 origin-top overflow-hidden rounded-[12px] border border-line bg-surface p-1.5 shadow-raised transition-all duration-300 ease-out",
          align === "right" ? "right-0" : "left-0",
          open
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1.5 scale-[0.98] opacity-0",
        )}
      >
        {options.map((count, index) => {
          const selected = count === value;
          const highlighted = count === highlightedCount;
          return (
            <button
              key={count}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={selected}
              tabIndex={open && highlighted ? 0 : -1}
              onClick={() => selectCount(count)}
              onKeyDown={handleKeyDown}
              onMouseEnter={() => setHighlightedCount(count)}
              onFocus={() => setHighlightedCount(count)}
              style={{
                transitionDelay: open ? `${index * 35}ms` : "0ms",
              }}
              className={cn(
                "flex h-9 w-full items-center justify-between rounded-[8px] px-3 text-[13px] transition-all duration-300",
                open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
                highlighted && "bg-primary/8",
                selected
                  ? "font-semibold text-primary"
                  : "text-ink hover:text-primary",
              )}
            >
              <span>{count}</span>
              {selected ? (
                <Check className="size-3.5" aria-hidden />
              ) : (
                <span className="size-3.5" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function formatGuests(adults: number, children: number): string {
  return [
    `${adults} adult${adults === 1 ? "" : "s"}`,
    `${children} child${children === 1 ? "" : "ren"}`,
  ].join(" · ");
}

function searchHref(values: BookingSearchValues): string {
  const params = new URLSearchParams();
  if (values.property) params.set("property", values.property);
  params.set("checkIn", values.checkIn);
  params.set("checkOut", values.checkOut);
  params.set("adults", String(values.adults));
  params.set("children", String(values.children));
  return `/search?${params.toString()}`;
}

export function BookingSearchForm({
  initial,
  variant = "card",
  submitLabel = "Check availability",
  className,
}: {
  initial?: Partial<BookingSearchValues>;
  variant?: "hero" | "card" | "inline";
  submitLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const today = useToday();
  const { data } = useAppData();
  const [values, setValues] = useState<BookingSearchValues>({
    property: initial?.property ?? "",
    checkIn: initial?.checkIn ?? "",
    checkOut: initial?.checkOut ?? "",
    adults: initial?.adults ?? 2,
    children: initial?.children ?? 0,
  });
  const [error, setError] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [openedBy, setOpenedBy] = useState<"checkIn" | "checkOut">("checkIn");
  const [pendingRange, setPendingRange] = useState<DateRangeValue | null>(null);
  const checkInTriggerRef = useRef<HTMLButtonElement>(null);
  const checkOutTriggerRef = useRef<HTMLButtonElement>(null);
  // Dates are derived until the guest edits them. This keeps the form stable
  // during prerender, when the current day is not yet available.
  const effectiveValues: BookingSearchValues = {
    ...values,
    checkIn: values.checkIn || (today ? addDays(today, 1) : ""),
    checkOut: values.checkOut || (today ? addDays(today, 3) : ""),
  };

  const update = <K extends keyof BookingSearchValues>(
    key: K,
    value: BookingSearchValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const pendingComplete =
    calendarOpen &&
    pendingRange?.start &&
    pendingRange?.end &&
    pendingRange.end > pendingRange.start
      ? pendingRange
      : null;
  const submissionValues: BookingSearchValues =
    pendingComplete?.start && pendingComplete?.end
      ? {
          ...effectiveValues,
          checkIn: pendingComplete.start,
          checkOut: pendingComplete.end,
        }
      : effectiveValues;
  const displayCheckIn =
    pendingComplete?.start ??
    (calendarOpen && pendingRange?.start
      ? pendingRange.start
      : effectiveValues.checkIn);
  const displayCheckOut =
    pendingComplete?.end ??
    (calendarOpen && pendingRange?.start && !pendingRange?.end
      ? ""
      : effectiveValues.checkOut);
  const displayNights =
    displayCheckIn && displayCheckOut && displayCheckOut > displayCheckIn
      ? nightsBetween(displayCheckIn, displayCheckOut)
      : 0;
  const staySummary = displayNights
    ? `${displayNights} night${displayNights === 1 ? "" : "s"} · ${formatGuests(values.adults, values.children)}`
    : `Select your dates · ${formatGuests(values.adults, values.children)}`;

  const focusDateTrigger = (field: "checkIn" | "checkOut") => {
    requestAnimationFrame(() => {
      (field === "checkIn"
        ? checkInTriggerRef.current
        : checkOutTriggerRef.current
      )?.focus({ preventScroll: true });
    });
  };

  const closeCalendar = (field?: "checkIn" | "checkOut") => {
    setCalendarOpen(false);
    setPendingRange(null);
    if (field) {
      focusDateTrigger(field);
    }
  };

  const handleDateTrigger = (field: "checkIn" | "checkOut") => {
    if (calendarOpen) {
      if (openedBy === field) {
        closeCalendar(field);
      } else {
        setOpenedBy(field);
      }
      return;
    }
    setOpenedBy(field);
    setPendingRange(null);
    setCalendarOpen(true);
  };

  const confirmDates = (checkIn: string, checkOut: string) => {
    update("checkIn", checkIn);
    update("checkOut", checkOut);
    closeCalendar(openedBy);
  };

  const cancelDates = () => closeCalendar(openedBy);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!submissionValues.checkIn || !submissionValues.checkOut) {
      setError("Choose your check-in and check-out dates.");
      return;
    }
    if (submissionValues.checkOut <= submissionValues.checkIn) {
      setError("Check-out must be after check-in.");
      return;
    }
    if (today && submissionValues.checkIn < today) {
      setError("Check-in cannot be in the past.");
      return;
    }
    router.push(searchHref(submissionValues));
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Search room availability"
      className={cn(
        "@container grid gap-4",
        variant === "hero" &&
          "rounded-card border border-line bg-surface p-5 shadow-raised sm:p-6",
        variant === "card" &&
          "rounded-card border border-line bg-surface p-5 shadow-subtle",
        variant === "inline" &&
          "rounded-card border border-line bg-surface p-4 shadow-subtle sm:p-5",
        className,
      )}
    >
      <div
        className={cn(
          "grid gap-4",
          variant === "inline"
            ? "sm:grid-cols-2 lg:grid-cols-5"
            : "sm:grid-cols-2 lg:grid-cols-4",
        )}
      >
        <Field
          label="Where"
          htmlFor="search-property"
          labelClassName={labelClass}
        >
          <IconControl icon={MapPin}>
            <select
              id="search-property"
              value={values.property}
              onChange={(event) => update("property", event.target.value)}
              className={cn(controlClass, "pr-9")}
            >
              <option value="">Any property</option>
              {data.properties.map((property) => (
                <option key={property.id} value={property.slug}>
                  {property.name} · {property.city}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted"
              aria-hidden
            />
          </IconControl>
        </Field>
        <Field
          label="Check-in"
          htmlFor="search-check-in"
          labelClassName={labelClass}
          hint={variant === "hero" ? "From 3:00 PM" : undefined}
        >
          <IconControl icon={CalendarDays}>
            <button
              ref={checkInTriggerRef}
              id="search-check-in"
              type="button"
              aria-label="Choose check-in date"
              aria-expanded={calendarOpen}
              aria-controls="search-date-range-calendar"
              onClick={() => handleDateTrigger("checkIn")}
              className={cn(
                controlClass,
                "flex items-center pr-3 text-left",
                calendarOpen &&
                  openedBy === "checkIn" &&
                  "border-secondary bg-surface ring-2 ring-secondary/20",
              )}
            >
              <span className={displayCheckIn ? undefined : "text-muted"}>
                {displayCheckIn ? formatDate(displayCheckIn) : "Select date"}
              </span>
            </button>
          </IconControl>
        </Field>
        <Field
          label="Check-out"
          htmlFor="search-check-out"
          labelClassName={labelClass}
          hint={variant === "hero" ? "By 11:00 AM" : undefined}
        >
          <IconControl icon={CalendarDays}>
            <button
              ref={checkOutTriggerRef}
              id="search-check-out"
              type="button"
              aria-label="Choose check-out date"
              aria-expanded={calendarOpen}
              aria-controls="search-date-range-calendar"
              onClick={() => handleDateTrigger("checkOut")}
              className={cn(
                controlClass,
                "flex items-center pr-3 text-left",
                calendarOpen &&
                  openedBy === "checkOut" &&
                  "border-secondary bg-surface ring-2 ring-secondary/20",
              )}
            >
              <span className={displayCheckOut ? undefined : "text-muted"}>
                {displayCheckOut ? formatDate(displayCheckOut) : "Select date"}
              </span>
            </button>
          </IconControl>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Adults"
            htmlFor="search-adults"
            labelClassName={labelClass}
          >
            <NumberPicker
              id="search-adults"
              ariaLabel="Number of adults"
              icon={Users}
              options={[1, 2, 3, 4, 5, 6]}
              value={values.adults}
              onChange={(count) => update("adults", count)}
            />
          </Field>
          <Field
            label="Children"
            htmlFor="search-children"
            labelClassName={labelClass}
          >
            <NumberPicker
              id="search-children"
              ariaLabel="Number of children"
              icon={Baby}
              options={[0, 1, 2, 3, 4]}
              value={values.children}
              onChange={(count) => update("children", count)}
              align="right"
            />
          </Field>
        </div>
      </div>

      {calendarOpen ? (
        <DateRangeCalendar
          today={today}
          initialCheckIn={effectiveValues.checkIn}
          initialCheckOut={effectiveValues.checkOut}
          initialPhase={openedBy === "checkOut" ? "end" : "start"}
          adultCount={values.adults}
          childCount={values.children}
          onDraftChange={setPendingRange}
          onConfirm={confirmDates}
          onCancel={cancelDates}
        />
      ) : null}

      <div className="flex flex-col gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p
          aria-live="polite"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-medium tracking-[0.12em] text-muted uppercase"
        >
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" aria-hidden />
            {staySummary}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden />
            Instant confirmation
          </span>
        </p>
        <Button type="submit" variant="primary" size="lg">
          <Search className="size-4" aria-hidden />
          {submitLabel}
        </Button>
      </div>
      {error ? (
        <p role="alert" className="text-xs leading-5 text-danger">
          {error}
        </p>
      ) : null}
    </form>
  );
}
