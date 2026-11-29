"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useAccountContext } from "../../../../account/AccountContext";
import { isFaculty } from "../../../../account/roles";
import SafeHtml from "../SafeHtml";
import { formatDate } from "../dates";
import {
  ASSIGNMENT_GROUP_LABELS,
  QUIZ_TYPE_LABELS,
  SHOW_CORRECT_ANSWERS_LABELS,
} from "../labels";
import * as client from "../client";
import type { Quiz, QuizSummary } from "../types";

type ServerError = {
  message: string;
  response?: { data?: { message?: string } };
};

const messageOf = (error: unknown) => {
  const { message, response } = error as ServerError;
  return response?.data?.message ?? message;
};

const yesNo = (value: boolean) => (value ? "Yes" : "No");

const minutesText = (minutes: number) =>
  minutes > 0
    ? `${minutes} ${minutes === 1 ? "Minute" : "Minutes"}`
    : "No time limit";

const dateText = (iso: string | null) => (iso ? formatDate(iso) : "-");

const buttonClass =
  "inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-neutral-900 no-underline";

function Summary({ rows }: { rows: [string, string][] }) {
  return (
    <dl
      id="wd-quiz-summary"
      className="m-0 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2"
    >
      {rows.map(([label, value]) => (
        <Fragment key={label}>
          <dt className="text-right font-semibold">{label}</dt>
          <dd className="m-0">{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const [quiz, setQuiz] = useState<Quiz | QuizSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const quizUrl = `/courses/${courseId}/quizzes/${quizId}`;

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const found = await client.findQuizById(quizId);
        if (!ignore) {
          setQuiz(found);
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
  }, [quizId]);

  if (errorMessage) {
    return (
      <p
        id="wd-quiz-details-error"
        className="m-0 rounded bg-red-100 px-3 py-2 text-red-800"
      >
        {errorMessage}
      </p>
    );
  }
  if (!quiz || quiz._id !== quizId) return null;

  if (!faculty) {
    return (
      <div id="wd-quiz-details">
        <h3 id="wd-quiz-details-title" className="mt-0 mb-3 text-2xl font-semibold">
          {quiz.title}
        </h3>
        <SafeHtml id="wd-quiz-description" html={quiz.description} className="mb-4" />
        <Summary
          rows={[
            ["Due", quiz.dueDate ? formatDate(quiz.dueDate) : "No due date"],
            ["Points", String(quiz.points)],
            ["Questions", String(quiz.questionCount)],
            ["Time Limit", minutesText(quiz.timeLimit)],
          ]}
        />
        <Link
          id="wd-quiz-start"
          href={`${quizUrl}/take`}
          className="mt-6 inline-block rounded bg-red-600 px-4 py-2 font-medium text-white no-underline"
        >
          Start Quiz
        </Link>
      </div>
    );
  }

  return (
    <div id="wd-quiz-details">
      <div className="flex justify-center gap-2">
        <Link id="wd-quiz-preview" href={`${quizUrl}/preview`} className={buttonClass}>
          Preview
        </Link>
        <Link id="wd-quiz-edit" href={`${quizUrl}/edit`} className={buttonClass}>
          <FaPencilAlt /> Edit
        </Link>
      </div>
      <hr className="my-4" />
      <h3 id="wd-quiz-details-title" className="mt-0 mb-4 text-2xl font-semibold">
        {quiz.title}
      </h3>
      <Summary
        rows={[
          ["Quiz Type", QUIZ_TYPE_LABELS[quiz.quizType]],
          ["Points", String(quiz.points)],
          ["Assignment Group", ASSIGNMENT_GROUP_LABELS[quiz.assignmentGroup]],
          ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
          ["Time Limit", minutesText(quiz.timeLimit)],
          ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
          [
            "How Many Attempts",
            String(quiz.multipleAttempts ? quiz.howManyAttempts : 1),
          ],
          [
            "Show Correct Answers",
            SHOW_CORRECT_ANSWERS_LABELS[quiz.showCorrectAnswers],
          ],
          ["Access Code", quiz.accessCode || "None"],
          ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
          ["Webcam Required", yesNo(quiz.webcamRequired)],
          [
            "Lock Questions After Answering",
            yesNo(quiz.lockQuestionsAfterAnswering),
          ],
        ]}
      />
      <table id="wd-quiz-dates" className="mt-6 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="py-2 pe-4 font-semibold">Due</th>
            <th className="py-2 pe-4 font-semibold">Available from</th>
            <th className="py-2 font-semibold">Until</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-neutral-200">
            <td className="py-2 pe-4">{dateText(quiz.dueDate)}</td>
            <td className="py-2 pe-4">{dateText(quiz.availableDate)}</td>
            <td className="py-2">{dateText(quiz.untilDate)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
