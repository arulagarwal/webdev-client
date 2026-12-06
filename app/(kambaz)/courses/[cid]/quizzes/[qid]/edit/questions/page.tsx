"use client";

import { useState } from "react";
import { FaPlus } from "react-icons/fa";
import { useQuizEditorStore } from "../../../../../../store/quizEditorStore";
import QuestionEditor from "../../../questions/QuestionEditor";
import QuestionPreview from "../../../questions/QuestionPreview";
import { newQuestion } from "../../../questions/questionData";
import type { Question } from "../../../types";

type PendingDelete = { question: Question; number: number };

export default function QuizQuestionsEditor() {
  const draft = useQuizEditorStore((state) => state.draft);
  const updateDraft = useQuizEditorStore((state) => state.updateDraft);
  const openQuestions = useQuizEditorStore((state) => state.openQuestions);
  const setOpenQuestion = useQuizEditorStore((state) => state.setOpenQuestion);
  const closeQuestion = useQuizEditorStore((state) => state.closeQuestion);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(
    null,
  );
  if (!draft) return null;

  const questions = draft.questions;
  const draftIds = new Set(questions.map((question) => question._id));
  const openById = new Map(
    openQuestions.map((question) => [question._id, question]),
  );
  const rows = [
    ...questions.map((question, index) => ({
      question: openById.get(question._id) ?? question,
      open: openById.has(question._id),
      number: index + 1,
    })),
    ...openQuestions
      .filter((question) => !draftIds.has(question._id))
      .map((question, index) => ({
        question,
        open: true,
        number: questions.length + index + 1,
      })),
  ];
  const points = questions.reduce((sum, question) => sum + question.points, 0);

  const commit = (question: Question) => {
    updateDraft({
      questions: draftIds.has(question._id)
        ? questions.map((current) =>
            current._id === question._id ? question : current,
          )
        : [...questions, question],
    });
    closeQuestion(question._id);
  };

  const remove = (questionId: string) => {
    updateDraft({
      questions: questions.filter((question) => question._id !== questionId),
    });
    setPendingDelete(null);
  };

  return (
    <div id="wd-quiz-questions-editor">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          id="wd-new-question"
          type="button"
          onClick={() => setOpenQuestion(newQuestion())}
          className="inline-flex cursor-pointer items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-neutral-900"
        >
          <FaPlus /> New Question
        </button>
        <span id="wd-questions-points-total" className="font-medium">
          Points: {points}
        </span>
      </div>
      {rows.length === 0 ? (
        <p
          id="wd-quiz-questions-empty"
          className="m-0 rounded border border-neutral-300 p-4 text-neutral-600"
        >
          No questions yet. Click New Question to add one.
        </p>
      ) : (
        <ol id="wd-question-list" className="m-0 flex list-none flex-col gap-4 p-0">
          {rows.map(({ question, open, number }) => (
            <li key={question._id} className="wd-question">
              {open ? (
                <QuestionEditor
                  question={question}
                  number={number}
                  onChange={setOpenQuestion}
                  onCancel={() => closeQuestion(question._id)}
                  onUpdate={commit}
                />
              ) : (
                <QuestionPreview
                  question={question}
                  number={number}
                  onEdit={() => setOpenQuestion(question)}
                  onDelete={() => setPendingDelete({ question, number })}
                />
              )}
            </li>
          ))}
        </ol>
      )}
      {pendingDelete && (
        <div
          id="wd-delete-question-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wd-delete-question-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
            <div className="border-b border-neutral-200 px-4 py-3">
              <h3
                id="wd-delete-question-heading"
                className="m-0 text-lg font-semibold"
              >
                Delete Question
              </h3>
            </div>
            <div className="px-4 py-3 break-words">
              Are you sure you want to delete Question {pendingDelete.number}:{" "}
              {pendingDelete.question.title}?
            </div>
            <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
              <button
                id="wd-delete-question-no"
                type="button"
                onClick={() => setPendingDelete(null)}
                className="cursor-pointer rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
              >
                No
              </button>
              <button
                id="wd-delete-question-yes"
                type="button"
                onClick={() => remove(pendingDelete.question._id)}
                className="cursor-pointer rounded border-0 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
