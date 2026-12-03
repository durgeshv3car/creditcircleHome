"use client";

import { HeaderDateRangeBase } from "./header-date-range-base";

export function HeaderDateRangeApi() {
  return (
    <HeaderDateRangeBase
      startStorageKey="startDateApi"
      endStorageKey="endDateApi"
    />
  );
}
