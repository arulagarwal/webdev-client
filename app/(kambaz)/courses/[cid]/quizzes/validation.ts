import type { Quiz } from "./types";

export type DetailsErrors = Partial<
  Record<"title" | "timeLimit" | "howManyAttempts" | "availableDate", string>
>;

export const detailsErrors = (quiz: Quiz): DetailsErrors => {
  const errors: DetailsErrors = {};
  if (quiz.title.trim() === "") {
    errors.title = "The title can't be blank";
  }
  if (Number.isNaN(quiz.timeLimit) || quiz.timeLimit < 0) {
    errors.timeLimit = "The time limit must be 0 or more minutes";
  }
  if (!(Number.isInteger(quiz.howManyAttempts) && quiz.howManyAttempts >= 1)) {
    errors.howManyAttempts = "How Many Attempts must be 1 or more";
  }
  if (
    quiz.availableDate &&
    quiz.untilDate &&
    new Date(quiz.availableDate) > new Date(quiz.untilDate)
  ) {
    errors.availableDate = "The Available date can't be after the Until date";
  }
  return errors;
};
