"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import { isFaculty } from "../../../../../account/roles";
import AttemptReview from "./AttemptReview";
import * as client from "../../client";
import * as attemptsClient from "../../attemptsClient";
import { formatDate } from "../../dates";
import type { LatestAttempt, QuizSummary } from "../../types";
const hiddenNote = (quiz: QuizSummary | null) => {
  if (!quiz) return undefined;
  if (quiz.showCorrectAnswers === "NEVER") {
    return "Correct answers aren't shown for this quiz.";
  }
  if (quiz.showCorrectAnswers === "AFTER_DUE_DATE" && quiz.dueDate) {
    return `Correct answers will be shown after the due date, ${formatDate(quiz.dueDate)}.`;
  }
  return undefined;
};
export default function QuizResults() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const router = useRouter();
  const timeUp = useSearchParams().get("timeUp") === "1";
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const quizUrl = `/courses/${courseId}/quizzes/${quizId}`;
  const [quiz, setQuiz] = useState<QuizSummary | null>(null);
  const [latest, setLatest] = useState<LatestAttempt | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  useEffect(() => {
    if (faculty) {
      router.replace(quizUrl);
      return;
    }
    let ignore = false;
    const load = async () => {
      try {
        const [found, last] = await Promise.all([
          client.findQuizById(quizId),
          attemptsClient.findLatestAttempt(quizId),
        ]);
        if (!ignore) {
          setQuiz(found as QuizSummary);
          setLatest(last);
        }
      } catch (error) {
        if (!ignore) setErrorMessage(attemptsClient.apiErrorOf(error).message);
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [faculty, quizId, quizUrl, router]);
  if (faculty) return null;
  if (errorMessage) {
    return (
      <div
        id="wd-quiz-results-error"
        role="alert"
        className="rounded bg-red-100 px-3 py-2 text-red-800"
      >
        <p className="m-0">{errorMessage}</p>
        <Link href={quizUrl} className="text-red-800 underline">
          Back to the quiz
        </Link>
      </div>
    );
  }
  if (!latest) {
    return (
      <p id="wd-quiz-results-loading" className="text-neutral-600">
        Loading results...
      </p>
    );
  }
  const attempt = latest.attempt;
  return (
    <div id="wd-quiz-results">
      <h3 id="wd-quiz-results-title" className="mt-0 mb-1 text-2xl font-semibold">
        {quiz?.title ?? "Quiz"} Results
      </h3>
      {timeUp && attempt && (
        <p
          id="wd-quiz-time-up"
          role="status"
          className="mt-2 mb-4 rounded bg-yellow-100 px-3 py-2 text-yellow-900"
        >
          Time&apos;s up. Your answers were submitted automatically.
        </p>
      )}
      {!attempt ? (
        <div id="wd-quiz-results-empty" className="mt-4">
          <p className="mt-0">You haven&apos;t taken this quiz yet.</p>
          <Link href={quizUrl} className="underline">
            Back to the quiz
          </Link>
        </div>
      ) : (
        <>
          <p id="wd-quiz-results-meta" className="mt-0 mb-4 text-sm text-neutral-600">
            Attempt {attempt.attempt} of {latest.attemptsAllowed}, submitted{" "}
            {formatDate(attempt.createdAt)}
          </p>
          <AttemptReview
            questions={attempt.questions}
            answers={attempt.answers}
            results={attempt.results}
            score={attempt.score}
            total={attempt.total}
            correctAnswers={latest.correctAnswers}
            correctAnswersNote={hiddenNote(quiz)}
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {latest.canStart ? (
              <Link
                id="wd-quiz-take-again"
                href={`${quizUrl}/take`}
                className="rounded bg-red-600 px-4 py-2 font-medium text-white no-underline"
              >
                Take Again
              </Link>
            ) : (
              <span id="wd-quiz-attempts-used" className="text-neutral-600">
                Attempts used: {latest.attemptsUsed} of {latest.attemptsAllowed}
              </span>
            )}
            <Link href={quizUrl} className="underline">
              Back to the quiz
            </Link>
          </div>
        </>
      )}
    </div>
  );
}