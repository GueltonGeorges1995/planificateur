import type { DayOfWeek, IsoDateString } from "@/types/planner";

export type WeekDayInfo = {
  dayOfWeek: DayOfWeek;
  label: string;
  date: IsoDateString;
  formattedDate: string;
};

export const WEEK_DAYS: Array<Pick<WeekDayInfo, "dayOfWeek" | "label">> = [
  { dayOfWeek: "monday", label: "Lundi" },
  { dayOfWeek: "tuesday", label: "Mardi" },
  { dayOfWeek: "wednesday", label: "Mercredi" },
  { dayOfWeek: "thursday", label: "Jeudi" },
  { dayOfWeek: "friday", label: "Vendredi" },
  { dayOfWeek: "saturday", label: "Samedi" },
  { dayOfWeek: "sunday", label: "Dimanche" },
];

const dayFormatter = new Intl.DateTimeFormat("fr-BE", {
  day: "numeric",
  month: "long",
});

const fullDateFormatter = new Intl.DateTimeFormat("fr-BE", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function parseIsoDate(date: IsoDateString) {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("Date invalide.");
  }

  return parsedDate;
}

function addDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function toInputDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function getTodayInputDate() {
  return new Date().toISOString().slice(0, 10);
}

export function getWeekEndDate(weekStartDate: IsoDateString) {
  return addDays(parseIsoDate(weekStartDate), 6);
}

export function getWeekDays(weekStartDate: IsoDateString): WeekDayInfo[] {
  const startDate = parseIsoDate(weekStartDate);

  return WEEK_DAYS.map((day, index) => {
    const date = addDays(startDate, index);

    return {
      ...day,
      date: toInputDate(date),
      formattedDate: dayFormatter.format(date),
    };
  });
}

export function formatDate(date: IsoDateString | null) {
  if (!date) {
    return "Non definie";
  }

  return fullDateFormatter.format(parseIsoDate(date));
}

export function formatWeekRange(weekStartDate: IsoDateString) {
  const startDate = parseIsoDate(weekStartDate);
  const endDate = getWeekEndDate(weekStartDate);

  return `Du ${dayFormatter.format(startDate)} au ${fullDateFormatter.format(
    endDate,
  )}`;
}
