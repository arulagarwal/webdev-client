import type { QuizSummary } from "./types";

export type Availability = "AVAILABLE" | "NOT_OPEN_YET" | "CLOSED";

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  AVAILABLE: "Available",
  NOT_OPEN_YET: "Not available until",
  CLOSED: "Closed",
};

export const availabilityOf = (
  quiz: Pick<QuizSummary, "availableDate" | "untilDate">,
  now: Date,
): Availability => {
  if (quiz.untilDate && now.getTime() > new Date(quiz.untilDate).getTime()) {
    return "CLOSED";
  }
  if (
    quiz.availableDate &&
    now.getTime() < new Date(quiz.availableDate).getTime()
  ) {
    return "NOT_OPEN_YET";
  }
  return "AVAILABLE";
};
