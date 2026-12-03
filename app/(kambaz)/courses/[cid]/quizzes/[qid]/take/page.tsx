"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import { isFaculty } from "../../../../../account/roles";
import QuizRunner from "../../QuizRunner";
import * as client from "../../client";
import * as attemptsClient from "../../attemptsClient";
import type { Answer, QuizSummary, StartResponse } from "../../types";
export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const quizUrl = `/courses/${courseId}/quizzes/${quizId}`;
  const [summary, setSummary] = useState<QuizSummary | null>(null);
  const [started, setStarted] = useState<StartResponse | null>(null);
  const [accessCode, setAccessCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [finalError, setFinalError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const begin = async (code?: string) => {
    setStarting(true);
    setErrorMessage(null);
    try {
      setStarted(await attemptsClient.startQuiz(quizId, code));
    } catch (error) {
      setErrorMessage(attemptsClient.apiErrorOf(error).message);
    } finally {
      setStarting(false);
    }
  };
  useEffect(() => {
    if (faculty) {
      router.replace(`${quizUrl}/preview`);
      return;
    }
    let ignore = false;
    const load = async () => {
      try {
        const found = (await client.findQuizById(quizId)) as QuizSummary;
        if (ignore) return;
        setSummary(found);
        if (!found.hasAccessCode) {
          setStarting(true);
          try {
            const response = await attemptsClient.startQuiz(quizId);
            if (!ignore) setStarted(response);
          } catch (error) {
            if (!ignore) setErrorMessage(attemptsClient.apiErrorOf(error).message);
          } finally {
            if (!ignore) setStarting(false);
          }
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
  const submit = async (answers: Answer[], timedOut = false) => {
    if (!started || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await attemptsClient.submitAttempt(quizId, {
        answers,
        attempt: started.attempt,
        accessCode: accessCode || undefined,
      });
      router.push(`${quizUrl}/results${timedOut ? "?timeUp=1" : ""}`);
    } catch (error) {
      const { message, status } = attemptsClient.apiErrorOf(error);
      if (status === 403 || status === 409) {
        setFinalError(message);
      } else {
        setSubmitError(message);
        setSubmitting(false);
      }
    }
  };
  if (faculty) return null;
  const quiz = started?.quiz ?? summary;
  const shownError = finalError ?? errorMessage;
  return (
    <div id="wd-quiz-take">
      {quiz && (
        <div className="mb-4">
          <h3 id="wd-quiz-take-title" className="mt-0 mb-1 text-2xl font-semibold">
            {quiz.title}
          </h3>
          <p className="m-0 text-sm text-neutral-600">
            {quiz.questionCount} {quiz.questionCount === 1 ? "question" : "questions"} |{" "}
            {quiz.points} pts
            {started ? ` | Attempt ${started.attempt}` : ""}
          </p>
        </div>
      )}
      {shownError && (
        <div
          id="wd-quiz-take-error"
          role="alert"
          className="mb-4 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          <p className="m-0">{shownError}</p>
          <Link href={quizUrl} className="text-red-800 underline">
            Back to the quiz
          </Link>
        </div>
      )}
      {summary?.hasAccessCode && !started && !finalError && (
        <form
          id="wd-quiz-access-form"
          onSubmit={(e) => {
            e.preventDefault();
            begin(accessCode);
          }}
          className="max-w-sm rounded border border-neutral-300 p-4"
        >
          <label htmlFor="wd-quiz-access-code-input" className="mb-1 block font-medium">
            Access Code
          </label>
          <p className="mt-0 mb-2 text-sm text-neutral-600">
            This quiz needs an access code from your instructor.
          </p>
          <input
            id="wd-quiz-access-code-input"
            type="text"
            value={accessCode}
            placeholder="Enter the access code"
            autoComplete="off"
            onChange={(e) => setAccessCode(e.target.value)}
            className="mb-3 w-full rounded border border-neutral-300 px-3 py-2"
          />
          <button
            type="submit"
            id="wd-quiz-begin"
            disabled={starting || accessCode.trim() === ""}
            className="rounded bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            {starting ? "Starting..." : "Begin"}
          </button>
        </form>
      )}
      {starting && !summary?.hasAccessCode && (
        <p className="text-neutral-600">Starting the quiz...</p>
      )}
      {started && !finalError && (
        <QuizRunner
          questions={started.questions}
          oneQuestionAtATime={started.quiz.oneQuestionAtATime}
          lockQuestionsAfterAnswering={started.quiz.lockQuestionsAfterAnswering}
          submitting={submitting}
          onSubmit={submit}
          errorMessage={submitError}
          deadline={started.deadline}
        />
      )}
    </div>
  );
}