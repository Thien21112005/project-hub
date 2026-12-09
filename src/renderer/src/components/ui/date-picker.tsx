import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@renderer/lib/utils';

interface DatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD or ''
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function formatDisplayDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match?.[1] || !match[2] || !match[3]) return '';
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function parseIso(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match?.[1] || !match[2] || !match[3]) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3])
  };
}

/** Auto-inserts `/` separators while typing digits: 25122026 -> 25/12/2026 */
function maskDateDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/** Validates real calendar date from DD/MM/YYYY and returns YYYY-MM-DD or null */
function parseDisplayToIso(display: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(display.trim());
  if (!match?.[1] || !match[2] || !match[3]) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const check = new Date(year, month - 1, day);
  if (
    check.getFullYear() !== year ||
    check.getMonth() !== month - 1 ||
    check.getDate() !== day
  ) {
    return null;
  }
  return toIsoDate(year, month - 1, day);
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'dd/mm/yyyy',
  className
}: DatePickerProps): JSX.Element {
  const today = useMemo(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  }, []);

  const parsed = parseIso(value);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(formatDisplayDate(value));
  const [invalid, setInvalid] = useState(false);
  const [viewYear, setViewYear] = useState(parsed?.year ?? today.year);
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? today.month);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setText(formatDisplayDate(value));
    setInvalid(false);
  }, [value]);

  useEffect(() => {
    if (open) {
      const p = parseIso(value);
      setViewYear(p?.year ?? today.year);
      setViewMonth(p?.month ?? today.month);
    }
  }, [open, value, today.year, today.month]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent): void => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  const handleTextChange = (raw: string): void => {
    const masked = maskDateDigits(raw);
    setText(masked);

    if (masked === '') {
      setInvalid(false);
      onChange('');
      return;
    }

    if (masked.length === 10) {
      const iso = parseDisplayToIso(masked);
      if (iso) {
        setInvalid(false);
        onChange(iso);
        const p = parseIso(iso);
        if (p) {
          setViewYear(p.year);
          setViewMonth(p.month);
        }
      } else {
        setInvalid(true);
      }
    } else {
      setInvalid(false);
    }
  };

  const handleBlur = (): void => {
    if (!text.trim()) {
      setInvalid(false);
      onChange('');
      return;
    }
    const iso = parseDisplayToIso(text);
    if (iso) {
      setInvalid(false);
      onChange(iso);
    } else {
      // Revert to last valid value
      setText(formatDisplayDate(value));
      setInvalid(false);
    }
  };

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { iso: string; day: number; inCurrentMonth: boolean }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const prevDate = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
      cells.push({
        iso: toIsoDate(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate()),
        day: prevDate.getDate(),
        inCurrentMonth: false
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        iso: toIsoDate(viewYear, viewMonth, d),
        day: d,
        inCurrentMonth: true
      });
    }

    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const nextDate = new Date(viewYear, viewMonth + 1, d);
      cells.push({
        iso: toIsoDate(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate()),
        day: d,
        inCurrentMonth: false
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const todayIso = toIsoDate(today.year, today.month, today.day);

  const shiftMonth = (delta: number): void => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div
        className={cn(
          'flex h-8 w-full items-center rounded-md border bg-background transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/30',
          invalid
            ? 'border-destructive focus-within:border-destructive focus-within:ring-destructive/30'
            : 'border-input hover:border-muted-foreground/40'
        )}
      >
        <input
          id={id}
          type="text"
          inputMode="numeric"
          maxLength={10}
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          aria-invalid={invalid}
          className="h-full min-w-0 flex-1 bg-transparent pl-2.5 pr-1 text-xs font-medium tabular-nums text-foreground placeholder:font-normal placeholder:text-muted-foreground focus:outline-none"
        />

        {text ? (
          <button
            type="button"
            aria-label="Xóa ngày"
            onClick={() => {
              setText('');
              setInvalid(false);
              onChange('');
            }}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        ) : null}

        <button
          type="button"
          aria-label="Mở lịch chọn ngày"
          onClick={() => setOpen((o) => !o)}
          className="flex h-full w-8 shrink-0 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none"
        >
          <CalendarIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-full left-0 z-50 mb-1.5 w-[264px] rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <button
                type="button"
                aria-label="Tháng trước"
                onClick={() => shiftMonth(-1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-semibold tabular-nums text-foreground">
                Tháng {viewMonth + 1}, {viewYear}
              </span>
              <button
                type="button"
                aria-label="Tháng sau"
                onClick={() => shiftMonth(1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1">
                  {w}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center">
              {calendarCells.map((cell) => {
                const isSelected = cell.iso === value;
                const isToday = cell.iso === todayIso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg text-xs tabular-nums transition-colors',
                      !cell.inCurrentMonth && 'text-muted-foreground/45',
                      cell.inCurrentMonth && !isSelected && 'text-foreground hover:bg-accent',
                      isToday && !isSelected && 'font-semibold text-teal ring-1 ring-teal/60',
                      isSelected && 'bg-primary font-semibold text-primary-foreground shadow-sm'
                    )}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2">
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                Xóa ngày
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(todayIso);
                  setOpen(false);
                }}
                className="rounded-md bg-teal/15 px-2.5 py-1 text-xs font-semibold text-teal transition-colors hover:bg-teal/25"
              >
                Hôm nay
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
