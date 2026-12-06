"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaCaretDown, FaPlus } from "react-icons/fa";
import { IoEllipsisVertical, IoRocketOutline } from "react-icons/io5";
import { MdDoNotDisturbAlt } from "react-icons/md";
import GreenCheckmark from "../modules/GreenCheckmark";
import { useAccountContext } from "../../../account/AccountContext";
import { isFaculty } from "../../../account/roles";
import { useQuizzesStore } from "../../../store/quizzesStore";
import { AVAILABILITY_LABELS, availabilityOf } from "./availability";
import { compareDates, formatDate } from "./dates";
import * as client from "./client";
import * as attemptsClient from "./attemptsClient";
import QuizScore from "./QuizScore";
import type { CourseScore, QuizSummary } from "./types";

type ServerError = {
  message: string;
  response?: { data?: { message?: string } };
};

type SortKey = "title" | "dueDate" | "availableDate";

const SORT_OPTIONS: { key: SortKey; id: string; label: string }[] = [
  { key: "title", id: "wd-quiz-sort-name", label: "Sort by name" },
  { key: "dueDate", id: "wd-quiz-sort-due", label: "Sort by due date" },
  {
    key: "availableDate",
    id: "wd-quiz-sort-available",
    label: "Sort by available date",
  },
];

const sortQuizzes = (quizzes: QuizSummary[], sortKey: SortKey | null) => {
  if (!sortKey) return quizzes;
  return [...quizzes].sort((a, b) =>
    sortKey === "title"
      ? a.title.localeCompare(b.title, undefined, {
          numeric: true,
          sensitivity: "base",
        })
      : compareDates(a[sortKey], b[sortKey]),
  );
};

const messageOf = (error: unknown) => {
  const { message, response } = error as ServerError;
  return response?.data?.message ?? message;
};

const menuItemClass =
  "block w-full cursor-pointer rounded border-0 bg-transparent px-3 py-1.5 text-left text-sm text-neutral-800 no-underline hover:bg-neutral-100";

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const quizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const [loadedCourse, setLoadedCourse] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<QuizSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, CourseScore>>({});
  const listUrl = `/courses/${courseId}/quizzes`;

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const list = await client.findQuizzesForCourse(courseId);
        if (!ignore) {
          setQuizzes(list);
          setLoadedCourse(courseId);
        }
      } catch (error) {
        if (!ignore) {
          setErrorMessage(messageOf(error));
        }
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [courseId, setQuizzes]);

  useEffect(() => {
    if (faculty) return;
    let ignore = false;
    attemptsClient
      .findLatestScoresForCourse(courseId)
      .then((list) => {
        if (!ignore) {
          setScores(Object.fromEntries(list.map((score) => [score.quiz, score])));
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [courseId, faculty]);

  const run = async (action: () => Promise<void>) => {
    setErrorMessage(null);
    try {
      await action();
    } catch (error) {
      setErrorMessage(messageOf(error));
    }
  };

  const onAddQuiz = () =>
    run(async () => {
      const quiz = await client.createQuiz(courseId);
      router.push(`${listUrl}/${quiz._id}/edit`);
    });

  const onTogglePublish = (quiz: QuizSummary) =>
    run(async () => {
      setOpenMenu(null);
      const saved = await client.updateQuiz(quiz._id, {
        published: !quiz.published,
      });
      updateQuiz({ ...quiz, published: saved.published });
    });

  const onDeleteQuiz = (quiz: QuizSummary) =>
    run(async () => {
      setPendingDelete(null);
      await client.deleteQuiz(quiz._id);
      deleteQuiz(quiz._id);
    });

  const now = new Date();
  const loaded = loadedCourse === courseId;
  const visible = sortQuizzes(
    quizzes.filter((quiz) => quiz.course === courseId),
    sortKey,
  );

  return (
    <div id="wd-quizzes">
      {faculty && (
        <div className="mb-4 flex justify-end">
          <button
            id="wd-add-quiz"
            type="button"
            onClick={onAddQuiz}
            aria-label="Add Quiz"
            className="inline-flex cursor-pointer items-center gap-1 rounded border-0 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        </div>
      )}
      {errorMessage && (
        <p
          id="wd-quizzes-error"
          className="mt-0 mb-3 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}
      {loaded && visible.length === 0 && (
        <p
          id="wd-quizzes-empty"
          className="m-0 rounded border border-neutral-300 p-4 text-neutral-600"
        >
          {faculty
            ? "No quizzes yet. Click + Quiz to add one."
            : "No quizzes available yet."}
        </p>
      )}
      {loaded && visible.length > 0 && (
        <div className="border border-neutral-300">
          <h3
            id="wd-quizzes-title"
            className="m-0 flex items-center gap-2 bg-neutral-200 p-3 text-lg font-semibold"
          >
            <FaCaretDown /> Assignment Quizzes
          </h3>
          <ul id="wd-quiz-list" className="m-0 list-none p-0">
            {visible.map((quiz) => {
              const availability = availabilityOf(quiz, now);
              const menuOpen = openMenu === quiz._id;
              return (
                <li
                  key={quiz._id}
                  className={`wd-quiz-row flex items-center gap-3 border-t border-l-[3px] border-t-neutral-300 bg-white p-3 ${
                    quiz.published ? "border-l-green-600" : "border-l-neutral-300"
                  }`}
                >
                  <IoRocketOutline
                    className={`shrink-0 text-xl ${
                      quiz.published ? "text-green-700" : "text-neutral-400"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`${listUrl}/${quiz._id}`}
                      className="wd-quiz-title-link font-semibold text-neutral-900 no-underline"
                    >
                      {quiz.title}
                    </Link>
                    <div className="wd-quiz-details mt-1 text-sm text-neutral-600">
                      <span className="font-semibold">
                        {AVAILABILITY_LABELS[availability]}
                      </span>
                      {availability === "NOT_OPEN_YET" &&
                        quiz.availableDate &&
                        ` ${formatDate(quiz.availableDate)}`}
                      {quiz.dueDate && (
                        <>
                          {" | "}
                          <span className="font-semibold">Due</span>{" "}
                          {formatDate(quiz.dueDate)}
                        </>
                      )}
                      {` | ${quiz.points} pts | ${quiz.questionCount} ${
                        quiz.questionCount === 1 ? "Question" : "Questions"
                      }`}
                      {!faculty && <QuizScore score={scores[quiz._id]} />}
                    </div>
                  </div>
                  {faculty && (
                    <div className="relative flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onTogglePublish(quiz)}
                        title={quiz.published ? "Unpublish" : "Publish"}
                        aria-label={`${quiz.published ? "Unpublish" : "Publish"} ${quiz.title}`}
                        className="wd-quiz-publish-toggle flex cursor-pointer items-center border-0 bg-transparent p-1"
                      >
                        {quiz.published ? (
                          <GreenCheckmark />
                        ) : (
                          <MdDoNotDisturbAlt className="text-xl text-red-600" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenMenu(menuOpen ? null : quiz._id)}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        aria-label={`Options for ${quiz.title}`}
                        className="wd-quiz-menu flex cursor-pointer items-center border-0 bg-transparent p-1"
                      >
                        <IoEllipsisVertical className="text-xl" />
                      </button>
                      {menuOpen && (
                        <ul
                          role="menu"
                          className="absolute top-full right-0 z-20 m-0 mt-1 w-56 list-none rounded border border-neutral-300 bg-white p-1 shadow-lg"
                        >
                          <li role="none">
                            <Link
                              id="wd-quiz-menu-edit"
                              role="menuitem"
                              href={`${listUrl}/${quiz._id}`}
                              className={menuItemClass}
                            >
                              Edit
                            </Link>
                          </li>
                          <li role="none">
                            <button
                              id="wd-quiz-menu-delete"
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenu(null);
                                setPendingDelete(quiz);
                              }}
                              className={menuItemClass}
                            >
                              Delete
                            </button>
                          </li>
                          <li role="none">
                            <button
                              id="wd-quiz-menu-publish"
                              type="button"
                              role="menuitem"
                              onClick={() => onTogglePublish(quiz)}
                              className={menuItemClass}
                            >
                              {quiz.published ? "Unpublish" : "Publish"}
                            </button>
                          </li>
                          <li
                            role="separator"
                            className="my-1 border-t border-neutral-200"
                          />
                          {SORT_OPTIONS.map((option) => (
                            <li key={option.key} role="none">
                              <button
                                id={option.id}
                                type="button"
                                role="menuitemradio"
                                aria-checked={sortKey === option.key}
                                onClick={() => {
                                  setSortKey(option.key);
                                  setOpenMenu(null);
                                }}
                                className={`${menuItemClass} ${
                                  sortKey === option.key ? "font-semibold" : ""
                                }`}
                              >
                                {option.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {openMenu && (
        <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
      )}
      {pendingDelete && (
        <div
          id="wd-delete-quiz-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wd-delete-quiz-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
            <div className="border-b border-neutral-200 px-4 py-3">
              <h3 id="wd-delete-quiz-heading" className="m-0 text-lg font-semibold">
                Delete Quiz
              </h3>
            </div>
            <div className="px-4 py-3">
              Are you sure you want to delete {pendingDelete.title}?
            </div>
            <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
              <button
                id="wd-delete-quiz-no"
                type="button"
                onClick={() => setPendingDelete(null)}
                className="cursor-pointer rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
              >
                No
              </button>
              <button
                id="wd-delete-quiz-yes"
                type="button"
                onClick={() => onDeleteQuiz(pendingDelete)}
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
