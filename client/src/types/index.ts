
export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export type TimeSlot =
  | "morning"
  | "after_breakfast"
  | "after_lunch"
  | "after_dinner";

export interface Reading {
  id: number;
  user_id: number;
  reading_date: string;
  time_slot: TimeSlot;
  glucose_value: number;
  created_at: string;
  updated_at: string;
}

export interface ReadingInput {
  reading_date: string;
  time_slot: TimeSlot;
  glucose_value: number;
}

export interface Statistics {
  count: number;
  max: number | null;
  min: number | null;
  avg: number | null;
}

export type ReportType =
  | "daily"
  | "month-to-date"
  | "monthly";

export interface Report {
  type: ReportType;
  selected_date: string;
  start_date: string;
  end_date: string;
  statistics: Statistics;
  readings?: Reading[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export const TIME_SLOTS: {
  value: TimeSlot;
  label: string;
}[] = [
  { value: "morning", label: "Morning (fasting)" },
  { value: "after_breakfast", label: "After breakfast" },
  { value: "after_lunch", label: "After lunch" },
  { value: "after_dinner", label: "After dinner" }
];
