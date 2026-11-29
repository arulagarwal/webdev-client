"use client";

import { useQuizEditorStore } from "../../../../../store/quizEditorStore";

export default function QuizDetailsEditor() {
  const draft = useQuizEditorStore((state) => state.draft);
  const updateDraft = useQuizEditorStore((state) => state.updateDraft);
  if (!draft) return null;
  return (
    <div id="wd-quiz-details-editor">
      <label htmlFor="wd-quiz-title" className="mb-1 block">
        Title
      </label>
      <input
        id="wd-quiz-title"
        value={draft.title}
        placeholder="Quiz title"
        onChange={(e) => updateDraft({ title: e.target.value })}
        className="mb-4 w-full rounded border border-neutral-300 px-3 py-2"
      />
    </div>
  );
}
