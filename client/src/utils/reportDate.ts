
export type ReportMode =
  | "daily"
  | "month-to-date"
  | "monthly";

interface DateRange {
  startDate: string;
  endDate: string;
}

const toDateString = (date: Date): string => {
  return date.toISOString().slice(0, 10);
};

export const getReportDateRange = (
  mode: ReportMode,
  date: string
): DateRange => {
  const [year, month] = date.split("-").map(Number);

  if (mode === "daily") {
    return {
      startDate: date,
      endDate: date
    };
  }

  if (mode === "month-to-date") {
    return {
      startDate: toDateString(
        new Date(Date.UTC(year, month - 1, 1))
      ),
      endDate: date
    };
  }

  return {
    startDate: toDateString(
      new Date(Date.UTC(year, month - 2, 1))
    ),
    endDate: toDateString(
      new Date(Date.UTC(year, month - 1, 0))
    )
  };
};
