"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import { isFaculty } from "../../../../../account/roles";
import { useQuizEditorStore } from "../../../../../store/quizEditorStore";
import * as client from "../../client";
import { detailsErrors } from "../../validation";
import type { Quiz } from "../../types";

type ServerError = { message: string; response?: { data: { message: string } } };

const tabClass = (active: boolean) =>
  active
    ? "-mb-px block rounded-t border border-b-white border-neutral-300 bg-white px-4 py-2 text-red-600 no-underline"
    : "block px-4 py-2 text-neutral-600 no-underline";

export default function QuizEditorLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const draft = useQuizEditorStore((state) => state.draft);
  const setDraft = useQuizEditorStore((state) => state.setDraft);
  const openQuestionIds = useQuizEditorStore((state) => state.openQuestionIds);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const listUrl = `/courses/${courseId}/quizzes`;
  const editUrl = `${listUrl}/${quizId}/edit`;
  const onQuestions = pathname.endsWith("/questions");

  useEffect(() => {
    if (!faculty) {
      router.replace(listUrl);
      return;
    }
    const load = async () => {
      setDraft((await client.findQuizById(quizId)) as Quiz);
    };
    load();
  }, [faculty, quizId, listUrl, router, setDraft]);

  if (!faculty || draft?._id !== quizId) return null;

  const save = async (publish: boolean) => {
    setErrorMessage(null);
    try {
      const saved = await client.updateQuiz(
        quizId,
        publish ? { ...draft, published: true } : draft,
      );
      setDraft(saved);
      router.push(publish ? listUrl : `${listUrl}/${quizId}`);
    } catch (error) {
      const { message, response } = error as ServerError;
      setErrorMessage(response ? response.data.message : message);
    }
  };

  const cancel = () => {
    setDraft(null);
    router.push(listUrl);
  };

  const questionOpen = openQuestionIds.length > 0;
  const detailsInvalid = Object.keys(detailsErrors(draft)).length > 0;
  const saveBlocked = questionOpen || detailsInvalid;

  return (
    <div id="wd-quiz-editor">
      <ul className="mt-0 mb-4 flex list-none gap-1 border-b border-neutral-300 p-0">
        <li>
          <Link
            id="wd-quiz-details-tab"
            href={editUrl}
            className={tabClass(!onQuestions)}
          >
            Details
          </Link>
        </li>
        <li>
          <Link
            id="wd-quiz-questions-tab"
            href={`${editUrl}/questions`}
            className={tabClass(onQuestions)}
          >
            Questions
          </Link>
        </li>
      </ul>
      {children}
      {errorMessage && (
        <p id="wd-quiz-error" className="mt-3 rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}
      <hr className="my-3" />
      {questionOpen && (
        <p className="mb-2 text-right text-sm text-neutral-600">
          Update or cancel the open question before saving.
        </p>
      )}
      {detailsInvalid && (
        <p className="mb-2 text-right text-sm text-neutral-600">
          Fix the errors on the Details tab before saving.
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          id="wd-quiz-cancel"
          onClick={cancel}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-neutral-900"
        >
          Cancel
        </button>
        <button
          type="button"
          id="wd-quiz-save-publish"
          onClick={() => save(true)}
          disabled={saveBlocked}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-neutral-900 disabled:opacity-50"
        >
          Save &amp; Publish
        </button>
        <button
          type="button"
          id="wd-quiz-save"
          onClick={() => save(false)}
          disabled={saveBlocked}
          className="rounded bg-red-600 px-3 py-2 text-white disabled:opacity-50"
        >
          Save
        </button>
      </div>
    </div>
  );
}
