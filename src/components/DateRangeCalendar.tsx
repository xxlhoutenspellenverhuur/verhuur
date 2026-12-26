import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS_NL = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];

const MONTH_FORMATTER = new Intl.DateTimeFormat('nl-NL', {
  month: 'long',
  year: 'numeric',
});

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('nl-NL', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseIsoParts(iso: string): [number, number, number] {
  const [y, m, d] = iso.split('-').map(Number);
  return [y, m - 1, d];
}

export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = parseIsoParts(iso);
  const dt = new Date(Date.UTC(y, m, d + days));
  return toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

export function diffDaysIso(startIso: string, endIso: string): number {
  const [sy, sm, sd] = parseIsoParts(startIso);
  const [ey, em, ed] = parseIsoParts(endIso);
  const startUtc = Date.UTC(sy, sm, sd);
  const endUtc = Date.UTC(ey, em, ed);
  return Math.round((endUtc - startUtc) / 86_400_000);
}

export function formatDutchDate(iso: string): string {
  const [y, m, d] = parseIsoParts(iso);
  return SHORT_DATE_FORMATTER.format(new Date(y, m, d));
}

export function formatRentalDuration(days: number): string {
  return days === 1 ? '1 huurdag' : `${days} huurdagen`;
}

function capitalize(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dt = new Date(year, monthIndex, i - startOffset + 1);
    cells.push({
      iso: toIsoDate(dt.getFullYear(), dt.getMonth(), dt.getDate()),
      day: dt.getDate(),
      inCurrentMonth: dt.getMonth() === monthIndex && dt.getFullYear() === year,
    });
  }
  return cells;
}

export interface DateRangeCalendarProps {
  id?: string;
  startDate: string;
  endDate: string;
  onChange: (nextStart: string, nextEnd: string) => void;
  hasError?: boolean;
}

export function DateRangeCalendar({
  id = 'f-date',
  startDate,
  endDate,
  onChange,
  hasError = false,
}: DateRangeCalendarProps) {
  const todayIso = useMemo(() => getTodayIso(), []);
  const [todayYear, todayMonth] = useMemo(() => parseIsoParts(todayIso), [todayIso]);

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth);
  const [awaitingEnd, setAwaitingEnd] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthLabel = useMemo(
    () => capitalize(MONTH_FORMATTER.format(new Date(viewYear, viewMonth, 1))),
    [viewYear, viewMonth]
  );

  const isCurrentMonth = viewYear === todayYear && viewMonth === todayMonth;

  const rentalDays =
    startDate && endDate ? Math.max(1, diffDaysIso(startDate, endDate)) : 0;
  const isMultiDay = rentalDays > 1;

  const previewEnd =
    awaitingEnd && startDate && hoveredDate && hoveredDate > startDate
      ? hoveredDate
      : endDate;

  const goPrevMonth = () => {
    if (isCurrentMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (iso: string) => {
    if (iso < todayIso) return;

    if (!startDate || !awaitingEnd) {
      onChange(iso, addDaysIso(iso, 1));
      setAwaitingEnd(true);
      setHoveredDate(null);
      return;
    }

    if (iso < startDate) {
      onChange(iso, addDaysIso(iso, 1));
      setAwaitingEnd(true);
      setHoveredDate(null);
      return;
    }

    if (iso === startDate) {
      onChange(startDate, addDaysIso(startDate, 1));
      setAwaitingEnd(false);
      setHoveredDate(null);
      return;
    }

    onChange(startDate, iso);
    setAwaitingEnd(false);
    setHoveredDate(null);
  };

  const handleClear = () => {
    onChange('', '');
    setAwaitingEnd(false);
    setHoveredDate(null);
  };

  return (
    <div
      id={id}
      tabIndex={-1}
      aria-invalid={hasError}
      className={`rounded-lg border bg-card p-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 ${
        hasError ? 'border-destructive' : 'border-input'
      }`}
    >
      <div className="flex items-center justify-between gap-2 pb-3">
        <button
          type="button"
          onClick={goPrevMonth}
          disabled={isCurrentMonth}
          aria-label="Vorige maand"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <p
          aria-live="polite"
          className="font-display text-base font-bold tracking-tight text-foreground sm:text-lg"
        >
          {monthLabel}
        </p>

        <button
          type="button"
          onClick={goNextMonth}
          aria-label="Volgende maand"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-xs font-semibold text-muted-foreground">
        {WEEKDAYS_NL.map((dayName) => (
          <div key={dayName} className="py-1.5">
            {dayName}
          </div>
        ))}
      </div>

      <div
        role="grid"
        aria-label={`Kalender ${monthLabel}`}
        className="mt-1 grid grid-cols-7 gap-y-1"
        onMouseLeave={() => setHoveredDate(null)}
      >
        {cells.map((cell) => {
          const isPast = cell.iso < todayIso;
          const isStart = Boolean(startDate && cell.iso === startDate);
          const isEnd = Boolean(previewEnd && cell.iso === previewEnd);
          const isConfirmedEnd = Boolean(endDate && cell.iso === endDate);
          const isInRange = Boolean(
            startDate && previewEnd && cell.iso > startDate && cell.iso < previewEnd
          );
          const isPreviewOnly = Boolean(
            awaitingEnd &&
              hoveredDate &&
              hoveredDate > startDate &&
              cell.iso > endDate &&
              cell.iso <= hoveredDate
          );
          const isToday = cell.iso === todayIso;

          let bgClass = '';
          if (isInRange) {
            bgClass = isPreviewOnly ? 'bg-secondary/60' : 'bg-secondary';
          } else if (isStart && previewEnd && previewEnd > startDate) {
            bgClass =
              'bg-[linear-gradient(to_right,transparent_50%,var(--secondary)_50%)]';
          } else if (isEnd && startDate && previewEnd > startDate) {
            bgClass =
              'bg-[linear-gradient(to_left,transparent_50%,var(--secondary)_50%)]';
          }

          let buttonClass =
            'relative z-10 mx-auto flex h-10 w-10 items-center justify-center rounded-md text-sm font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:h-11 sm:w-11';

          if (isPast) {
            buttonClass += ' cursor-not-allowed text-muted-foreground/40';
          } else if (isStart || isConfirmedEnd) {
            buttonClass +=
              ' cursor-pointer bg-primary font-bold text-primary-foreground hover:brightness-110';
          } else if (isEnd && isPreviewOnly) {
            buttonClass +=
              ' cursor-pointer border border-primary bg-primary/15 font-bold text-primary';
          } else if (isInRange) {
            buttonClass +=
              ' cursor-pointer font-semibold text-secondary-foreground hover:bg-primary/15';
          } else if (!cell.inCurrentMonth) {
            buttonClass +=
              ' cursor-pointer text-muted-foreground/65 hover:bg-secondary hover:text-foreground';
          } else {
            buttonClass += ' cursor-pointer text-foreground hover:bg-secondary';
          }

          if (isToday && !isStart && !isConfirmedEnd) {
            buttonClass += ' ring-1 ring-inset ring-accent/60';
          }

          const ariaLabel = isStart
            ? `${formatDutchDate(cell.iso)} (ophaaldag)`
            : isConfirmedEnd
              ? `${formatDutchDate(cell.iso)} (terugbrengdag)`
              : formatDutchDate(cell.iso);

          return (
            <div key={cell.iso} role="gridcell" className={`flex items-center justify-center ${bgClass}`}>
              <button
                type="button"
                disabled={isPast}
                aria-label={ariaLabel}
                aria-pressed={isStart || isConfirmedEnd}
                onClick={() => handleDayClick(cell.iso)}
                onMouseEnter={() => {
                  if (awaitingEnd && !isPast) setHoveredDate(cell.iso);
                }}
                className={buttonClass}
              >
                {cell.day}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border-t border-border pt-3.5 text-sm">
        {startDate && endDate ? (
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-medium text-foreground tabular-nums">
                <span>Ophalen: {formatDutchDate(startDate)}</span>
                <span aria-hidden="true" className="mx-1.5 text-muted-foreground">
                  ·
                </span>
                <span>Terugbrengen: {formatDutchDate(endDate)}</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                <span className="font-semibold text-accent">
                  {formatRentalDuration(rentalDays)}
                </span>
                {awaitingEnd && (
                  <>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>Tik op een latere dag om te verlengen</span>
                  </>
                )}
              </p>
              {isMultiDay && (
                <p className="mt-1.5 text-xs font-medium text-secondary-foreground">
                  Meerdere dagen of weekend: prijs op aanvraag (we sturen een voorstel per reactie).
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="shrink-0 self-start whitespace-nowrap text-xs font-semibold text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground cursor-pointer"
            >
              Wis datums
            </button>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Kies je ophaaldag in de kalender — de terugbrengdag springt automatisch op de dag erna.
            Voor een weekend of langere periode klik je daarna op de gewenste einddag.
          </p>
        )}
      </div>
    </div>
  );
}
