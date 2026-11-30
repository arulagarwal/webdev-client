"use client";

import { create } from "zustand";
import type { Quiz } from "../courses/[cid]/quizzes/types";

type QuizEditorStore = {
  draft: Quiz | null;
  openQuestionIds: string[];
  setDraft: (draft: Quiz | null) => void;
  updateDraft: (changes: Partial<Quiz>) => void;
  setQuestionOpen: (questionId: string, open: boolean) => void;
};

export const useQuizEditorStore = create<QuizEditorStore>((set) => ({
  draft: null,
  openQuestionIds: [],
  setDraft: (draft) => set({ draft, openQuestionIds: [] }),
  updateDraft: (changes) =>
    set((state) =>
      state.draft ? { draft: { ...state.draft, ...changes } } : {},
    ),
  setQuestionOpen: (questionId, open) =>
    set((state) => {
      const others = state.openQuestionIds.filter((id) => id !== questionId);
      return { openQuestionIds: open ? [...others, questionId] : others };
    }),
}));
