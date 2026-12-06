"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import * as attemptsClient from "./attemptsClient";
import { formatDate } from "./dates";
import type { LatestAttempt, QuizSummary } from "./types";
const reasonText = (
  latest: LatestAttempt,
  quiz: Pick<QuizSummary, "availableDate" | "untilDate">,
) => {
  switch (latest.reason) {
    case "NOT_PUBLISHED":
      return "This quiz isn't published yet.";
    case "NOT_OPEN_YET":
      return quiz.availableDate
        ? `This quiz opens ${formatDate(quiz.availableDate)}.`
        : "This quiz isn't open yet.";
    case "CLOSED":
      return quiz.untilDate
        ? `This quiz closed ${formatDate(quiz.untilDate)}.`
        : "This quiz is closed.";
    case "NO_ATTEMPTS_LEFT":
      return latest.attemptsAllowed === 1
        ? "You've used your attempt."
        : `You've used all ${latest.attemptsAllowed} attempts.`;
    case "NO_QUESTIONS":
      return "This quiz has no questions yet.";
    default:
      return "This quiz can't be started right now.";
  }
};
export default function StudentQuizPanel({
  quizId,
  quizUrl,
  quiz,
}: {
  quizId: string;
  quizUrl: string;
  quiz: Pick<QuizSummary, "availableDate" | "untilDate">;
}) {
  const [latest, setLatest] = useState<LatestAttempt | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  useEffect(() => {
    let ignore = false;
    attemptsClient
      .findLatestAttempt(quizId)
      .then((found) => {
        if (!ignore) setLatest(found);
      })
      .catch((error) => {
        if (!ignore) setErrorMessage(attemptsClient.apiErrorOf(error).message);
      });
    return () => {
      ignore = true;
    };
  }, [quizId]);
  if (errorMessage) {
    return (
      <p
        id="wd-quiz-panel-error"
        role="alert"
        className="mt-6 rounded bg-red-100 px-3 py-2 text-red-800"
      >
        {errorMessage}
      </p>
    );
  }
  if (!latest) return null;
  const attempt = latest.attempt;
  return (
    <div id="wd-quiz-student-panel" className="mt-6 rounded border border-neutral-300 p-4">
      <p id="wd-quiz-attempts" className="mt-0 mb-2">
        <span className="font-semibold">Attempts:</span> {latest.attemptsUsed} of{" "}
        {latest.attemptsAllowed}
      </p>
      {attempt && (
        <p id="wd-quiz-last-score" className="mt-0 mb-2">
          <span className="font-semibold">Last score:</span> {attempt.score} /{" "}
          {attempt.total}, submitted {formatDate(attempt.createdAt)}{" "}
          <Link id="wd-quiz-view-results" href={`${quizUrl}/results`} className="underline">
            View Results
          </Link>
        </p>
      )}
      {latest.canStart ? (
        <Link
          id="wd-quiz-start"
          href={`${quizUrl}/take`}
          className="mt-2 inline-block rounded bg-red-600 px-4 py-2 font-medium text-white no-underline"
        >
          {latest.attemptsUsed > 0 ? "Take Again" : "Start Quiz"}
        </Link>
      ) : (
        <p id="wd-quiz-cannot-start" className="mt-2 mb-0 text-neutral-600">
          {reasonText(latest, quiz)}
        </p>
      )}
    </div>
  );
}
