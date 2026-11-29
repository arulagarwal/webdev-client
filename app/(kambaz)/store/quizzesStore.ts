"use client";

import { create } from "zustand";
import type { QuizSummary } from "../courses/[cid]/quizzes/types";

type QuizzesStore = {
  quizzes: QuizSummary[];
  setQuizzes: (quizzes: QuizSummary[]) => void;
  addQuiz: (quiz: QuizSummary) => void;
  updateQuiz: (quiz: QuizSummary) => void;
  deleteQuiz: (quizId: string) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) =>
    set((state) => ({
      quizzes: [...state.quizzes, quiz],
    })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)),
    })),
  deleteQuiz: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.filter((q) => q._id !== quizId),
    })),
}));
