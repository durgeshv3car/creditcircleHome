"use client";

import React from "react";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { DateRange } from "react-day-picker";
import { ChevronLeft, ChevronRight, TimerReset } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderDateRangeBaseProps {
  startStorageKey: string;
  endStorageKey: string;
}

function parseLocalDate(dateStr: string | null): Date | undefined {
  if (!dateStr) return undefined;
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, y, m, d] = match;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }
  const fallback = new Date(dateStr);
  return isNaN(fallback.getTime()) ? undefined : fallback;
}

function toLocalMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function HeaderDateRangeBase({
  startStorageKey,
  endStorageKey,
}: HeaderDateRangeBaseProps) {
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(
    undefined
  );

  React.useEffect(() => {
    const startDate = parseLocalDate(localStorage.getItem(startStorageKey));
    const endDate = parseLocalDate(localStorage.getItem(endStorageKey));

    if (startDate && endDate && !dateRange) {
      setDateRange({ from: startDate, to: endDate });
    }
  }, [dateRange, startStorageKey, endStorageKey]);

  const getRangeDuration = () => {
    if (!dateRange?.from || !dateRange?.to) return 0;
    const fromMid = toLocalMidnight(dateRange.from);
    const toMid = toLocalMidnight(dateRange.to);
    const diffTime = Math.abs(toMid.getTime() - fromMid.getTime());
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleDateRangeChange = (range: DateRange | undefined) => {
    if (range?.from) {
      const normalizedFrom = toLocalMidnight(range.from);
      const normalizedTo = toLocalMidnight(range.to ?? range.from);
      const normalizedRange = { from: normalizedFrom, to: normalizedTo };

      setDateRange(normalizedRange);
      localStorage.setItem(startStorageKey, formatLocalDate(normalizedFrom));
      localStorage.setItem(endStorageKey, formatLocalDate(normalizedTo));
    } else {
      setDateRange(undefined);
    }
  };

  const shiftRange = (direction: -1 | 1) => {
    if (!dateRange?.from || !dateRange?.to) return;

    const stepDays = (getRangeDuration() + 1) * direction;
    const newFrom = toLocalMidnight(dateRange.from);
    const newTo = toLocalMidnight(dateRange.to);
    newFrom.setDate(newFrom.getDate() + stepDays);
    newTo.setDate(newTo.getDate() + stepDays);

    handleDateRangeChange({ from: newFrom, to: newTo });
    window.location.reload();
  };

  const handleReset = () => {
    localStorage.removeItem(startStorageKey);
    localStorage.removeItem(endStorageKey);
    setDateRange(undefined);
    window.location.reload();
  };

  return (
    <div className="flex items-center gap-2">
      <DateRangePicker
        className="w-auto"
        onDateRangeChange={handleDateRangeChange}
        value={dateRange}
      />

      <button
        type="button"
        onClick={() => shiftRange(-1)}
        disabled={!dateRange?.from || !dateRange?.to}
        aria-label="Previous date range"
        className={cn(
          "h-8.5 w-8.5 rounded-sm border border-slate-200/90 bg-white hover:bg-gradient-to-tr hover:from-blue-50/80 hover:to-indigo-50/80 hover:border-blue-300 text-slate-600 hover:text-[#2563EB] cursor-pointer shadow-sm hover:shadow-md hover:shadow-blue-500/10 transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-30 disabled:pointer-events-none disabled:hover:scale-100"
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => shiftRange(1)}
        disabled={!dateRange?.from || !dateRange?.to}
        aria-label="Next date range"
        className={cn(
          "h-8.5 w-8.5 rounded-sm border border-slate-200/90 bg-white hover:bg-gradient-to-tr hover:from-blue-50/80 hover:to-indigo-50/80 hover:border-blue-300 text-slate-600 hover:text-[#2563EB] cursor-pointer shadow-sm hover:shadow-md hover:shadow-blue-500/10 transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-30 disabled:pointer-events-none disabled:hover:scale-100"
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={handleReset}
        disabled={!dateRange?.from || !dateRange?.to}
        aria-label="Reset date range"
        className={cn(
          "h-8.5 w-8.5 rounded-sm border border-slate-200/90 bg-white hover:bg-gradient-to-tr hover:from-rose-50/80 hover:to-orange-50/80 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer shadow-sm hover:shadow-md hover:shadow-rose-500/10 transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-30 disabled:pointer-events-none disabled:hover:scale-100"
        )}
      >
        <TimerReset className="h-4 w-4" />
      </button>
    </div>
  );
}
