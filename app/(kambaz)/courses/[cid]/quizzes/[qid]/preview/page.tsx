"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../../account/AccountContext";
import { isFaculty } from "../../../../../account/roles";
import QuizRunner from "../../QuizRunner";
import AttemptReview from "../results/AttemptReview";
import * as attemptsClient from "../../attemptsClient";
import type { Answer, PreviewResult, StartResponse } from "../../types";
export default function QuizPreview() {
  const { cid, qid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const quizId = typeof qid === "string" ? qid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const quizUrl = `/courses/${courseId}/quizzes/${quizId}`;
  const editQuestionsUrl = `${quizUrl}/edit/questions`;
  const [started, setStarted] = useState<StartResponse | null>(null);
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [run, setRun] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!faculty) {
      router.replace(quizUrl);
      return;
    }
    let ignore = false;
    attemptsClient
      .startQuiz(quizId)
      .then((response) => {
        if (!ignore) {
          setStarted(response);
          setRun((current) => current + 1);
        }
      })
      .catch((error) => {
        if (!ignore) setErrorMessage(attemptsClient.apiErrorOf(error).message);
      });
    return () => {
      ignore = true;
    };
  }, [faculty, quizId, quizUrl, router]);
  const previewAgain = async () => {
    setErrorMessage(null);
    setSubmitError(null);
    try {
      const response = await attemptsClient.startQuiz(quizId);
      setStarted(response);
      setResult(null);
      setAnswers([]);
      setTimedOut(false);
      setRun((current) => current + 1);
    } catch (error) {
      setErrorMessage(attemptsClient.apiErrorOf(error).message);
    }
  };
  const submit = async (given: Answer[], outOfTime = false) => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const graded = await attemptsClient.previewQuiz(quizId, { answers: given });
      setAnswers(given);
      setTimedOut(outOfTime);
      setResult(graded);
    } catch (error) {
      setSubmitError(attemptsClient.apiErrorOf(error).message);
    } finally {
      setSubmitting(false);
    }
  };
  if (!faculty) return null;
  const editButton = (id: string) => (
    <Link
      id={id}
      href={editQuestionsUrl}
      className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline"
    >
      Edit Quiz
    </Link>
  );
  return (
    <div id="wd-quiz-preview">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 id="wd-quiz-preview-title" className="mt-0 mb-1 text-2xl font-semibold">
            {started?.quiz.title ?? "Quiz"}
          </h3>
          {started && (
            <p className="m-0 text-sm text-neutral-600">
              {started.quiz.questionCount}{" "}
              {started.quiz.questionCount === 1 ? "question" : "questions"} |{" "}
              {started.quiz.points} pts
            </p>
          )}
        </div>
        {editButton("wd-quiz-preview-edit")}
      </div>
      <p
        id="wd-quiz-preview-banner"
        className="mt-0 mb-4 rounded bg-yellow-100 px-3 py-2 text-yellow-900"
      >
        Preview: your answers aren&apos;t saved.
      </p>
      {errorMessage && (
        <p
          id="wd-quiz-preview-error"
          role="alert"
          className="mb-4 rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {errorMessage}
        </p>
      )}
      {started && started.questions.length === 0 && (
        <p id="wd-quiz-preview-empty" className="text-neutral-600">
          This quiz has no questions yet. Use Edit Quiz to add some.
        </p>
      )}
      {started && started.questions.length > 0 && !result && (
        <QuizRunner
          key={run}
          questions={started.questions}
          oneQuestionAtATime={started.quiz.oneQuestionAtATime}
          lockQuestionsAfterAnswering={started.quiz.lockQuestionsAfterAnswering}
          submitting={submitting}
          onSubmit={submit}
          errorMessage={submitError}
          submitLabel="Submit Preview"
          confirmFinalSubmit={false}
          deadline={started.deadline}
        />
      )}
      {started && result && (
        <>
          {timedOut && (
            <p
              id="wd-quiz-preview-time-up"
              role="status"
              className="mt-0 mb-4 rounded bg-yellow-100 px-3 py-2 text-yellow-900"
            >
              Time&apos;s up. Your answers were graded automatically.
            </p>
          )}
          <AttemptReview
            questions={started.questions}
            answers={answers}
            results={result.results}
            score={result.score}
            total={result.total}
            correctAnswers={result.correctAnswers}
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              id="wd-quiz-preview-again"
              onClick={previewAgain}
              className="rounded bg-red-600 px-4 py-2 font-medium text-white"
            >
              Preview Again
            </button>
            {editButton("wd-quiz-preview-edit-bottom")}
          </div>
        </>
      )}
    </div>
  );
}