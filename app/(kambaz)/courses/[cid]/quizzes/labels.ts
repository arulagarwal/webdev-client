import type { AssignmentGroup, QuizType, ShowCorrectAnswers } from "./types";

export const QUIZ_TYPE_LABELS: Record<QuizType, string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};

export const ASSIGNMENT_GROUP_LABELS: Record<AssignmentGroup, string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};

export const SHOW_CORRECT_ANSWERS_LABELS: Record<ShowCorrectAnswers, string> = {
  IMMEDIATELY: "Immediately",
  AFTER_DUE_DATE: "After due date",
  NEVER: "Never",
};
