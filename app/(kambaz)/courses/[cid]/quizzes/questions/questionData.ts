import type { Choice, Question, QuestionType } from "../types";

export const newChoice = (): Choice => ({
  _id: crypto.randomUUID(),
  text: "",
  correct: false,
});

export const newQuestion = (): Question => ({
  _id: crypto.randomUUID(),
  type: "MULTIPLE_CHOICE",
  title: "",
  points: 1,
  question: "",
  choices: [newChoice(), newChoice()],
  correctAnswer: true,
  possibleAnswers: [""],
});

export const withType = (question: Question, type: QuestionType): Question => ({
  ...question,
  type,
  choices:
    type === "MULTIPLE_CHOICE" && question.choices.length === 0
      ? [newChoice(), newChoice()]
      : question.choices,
  possibleAnswers:
    type === "FILL_IN_BLANK" && question.possibleAnswers.length === 0
      ? [""]
      : question.possibleAnswers,
});

export const cleanQuestion = (question: Question): Question => ({
  ...question,
  choices: question.type === "MULTIPLE_CHOICE" ? question.choices : [],
  correctAnswer: question.type === "TRUE_FALSE" ? question.correctAnswer : true,
  possibleAnswers:
    question.type === "FILL_IN_BLANK" ? question.possibleAnswers : [],
});
