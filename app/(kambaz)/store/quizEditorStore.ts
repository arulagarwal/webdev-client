"use client";

import { create } from "zustand";
import type { Question, Quiz } from "../courses/[cid]/quizzes/types";

type QuizEditorStore = {
  draft: Quiz | null;
  openQuestions: Question[];
  setDraft: (draft: Quiz | null) => void;
  updateDraft: (changes: Partial<Quiz>) => void;
  setOpenQuestion: (question: Question) => void;
  closeQuestion: (questionId: string) => void;
};

export const useQuizEditorStore = create<QuizEditorStore>((set) => ({
  draft: null,
  openQuestions: [],
  setDraft: (draft) => set({ draft, openQuestions: [] }),
  updateDraft: (changes) =>
    set((state) =>
      state.draft ? { draft: { ...state.draft, ...changes } } : {},
    ),
  setOpenQuestion: (question) =>
    set((state) => ({
      openQuestions: state.openQuestions.some(
        (open) => open._id === question._id,
      )
        ? state.openQuestions.map((open) =>
            open._id === question._id ? question : open,
          )
        : [...state.openQuestions, question],
    })),
  closeQuestion: (questionId) =>
    set((state) => ({
      openQuestions: state.openQuestions.filter(
        (open) => open._id !== questionId,
      ),
    })),
}));
