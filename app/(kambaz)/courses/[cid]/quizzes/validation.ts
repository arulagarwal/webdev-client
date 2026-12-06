import type { Question, Quiz } from "./types";

export type DetailsErrors = Partial<
  Record<"title" | "timeLimit" | "howManyAttempts" | "availableDate", string>
>;

export type QuestionErrors = Partial<
  Record<"title" | "points" | "choices" | "possibleAnswers", string>
>;

const isBlank = (text: string) => text.trim() === "";

export const detailsErrors = (quiz: Quiz): DetailsErrors => {
  const errors: DetailsErrors = {};
  if (isBlank(quiz.title)) {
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

export const questionErrors = (
  question: Question,
  number: number,
): QuestionErrors => {
  const label = `Question ${number}`;
  const errors: QuestionErrors = {};
  if (isBlank(question.title)) {
    errors.title = `${label} needs a title`;
  }
  if (!Number.isFinite(question.points) || question.points < 0) {
    errors.points = `${label} needs points of 0 or more`;
  }
  if (question.type === "MULTIPLE_CHOICE") {
    if (question.choices.length < 2) {
      errors.choices = `${label} needs at least 2 choices`;
    } else if (question.choices.some((choice) => isBlank(choice.text))) {
      errors.choices = `${label} has a blank choice`;
    } else if (
      question.choices.filter((choice) => choice.correct).length !== 1
    ) {
      errors.choices = `${label} needs exactly one correct choice`;
    }
  }
  if (question.type === "FILL_IN_BLANK") {
    if (question.possibleAnswers.length < 1) {
      errors.possibleAnswers = `${label} needs at least one possible answer`;
    } else if (question.possibleAnswers.some(isBlank)) {
      errors.possibleAnswers = `${label} has a blank possible answer`;
    }
  }
  return errors;
};
