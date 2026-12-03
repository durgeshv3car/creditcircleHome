"use client";

import { HeaderDateRangeBase } from "./header-date-range-base";

export function HeaderDateRange() {
  return (
    <HeaderDateRangeBase
      startStorageKey="startDate"
      endStorageKey="endDate"
    />
  );
}
