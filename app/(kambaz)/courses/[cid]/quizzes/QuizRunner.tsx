import { useState } from "react";
import AnswerInput from "./AnswerInput";
import SafeHtml from "./SafeHtml";
import type { Answer, StudentQuestion } from "./types";
export default function QuizRunner({
  questions,
  oneQuestionAtATime,
  lockQuestionsAfterAnswering,
  submitting,
  onSubmit,
  errorMessage,
  submitLabel = "Submit Quiz",
  confirmFinalSubmit = true,
}: {
  questions: StudentQuestion[];
  oneQuestionAtATime: boolean;
  lockQuestionsAfterAnswering: boolean;
  submitting: boolean;
  onSubmit: (answers: Answer[]) => void;
  errorMessage?: string | null;
  submitLabel?: string;
  confirmFinalSubmit?: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const locked = oneQuestionAtATime && lockQuestionsAfterAnswering;
  const isAnswered = (questionId: string) =>
    (answers[questionId] ?? "").trim() !== "";
  const unanswered = questions.filter((question) => !isAnswered(question._id)).length;
  const setAnswer = (questionId: string, value: string) =>
    setAnswers((current) => ({ ...current, [questionId]: value }));
  const submit = () => {
    if (submitting) return;
    if (unanswered > 0) {
      const message = `You have ${unanswered} unanswered ${
        unanswered === 1 ? "question" : "questions"
      }. Submit anyway?`;
      if (!window.confirm(message)) return;
    } else if (
      confirmFinalSubmit &&
      !window.confirm("Submit your answers? You can't change them after submitting.")
    ) {
      return;
    }
    onSubmit(
      questions.map((question) => ({
        question: question._id,
        answer: answers[question._id] ?? "",
      })),
    );
  };
  const card = (question: StudentQuestion, position: number) => {
    const headingId = `wd-quiz-question-heading-${question._id}`;
    return (
      <section
        key={question._id}
        id={`wd-quiz-question-${position + 1}`}
        className="mb-4 rounded border border-neutral-300"
      >
        <div className="flex items-center justify-between border-b border-neutral-300 bg-neutral-100 px-4 py-2">
          <h4 id={headingId} className="m-0 font-semibold">
            Question {position + 1}
          </h4>
          <span className="text-sm text-neutral-600">
            {question.points} {question.points === 1 ? "pt" : "pts"}
          </span>
        </div>
        <div className="p-4">
          <SafeHtml html={question.question} className="mb-3" />
          <AnswerInput
            question={question}
            value={answers[question._id] ?? ""}
            onChange={(value) => setAnswer(question._id, value)}
            labelledBy={headingId}
          />
        </div>
      </section>
    );
  };
  const submitButton = (
    <button
      type="button"
      id="wd-quiz-submit"
      onClick={submit}
      disabled={submitting}
      className="rounded bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
    >
      {submitting ? "Submitting..." : submitLabel}
    </button>
  );
  const submitError = errorMessage && (
    <p
      id="wd-quiz-submit-error"
      role="alert"
      className="mt-0 mb-2 rounded bg-red-100 px-3 py-2 text-red-800"
    >
      {errorMessage}
    </p>
  );
  if (!oneQuestionAtATime) {
    return (
      <div id="wd-quiz-runner">
        {questions.map((question, position) => card(question, position))}
        {submitError}
        <div className="flex justify-end">{submitButton}</div>
      </div>
    );
  }
  const current = questions[index];
  const last = index === questions.length - 1;
  return (
    <div id="wd-quiz-runner" className="flex flex-col gap-4 md:flex-row">
      <div className="min-w-0 flex-1">
        {current && card(current, index)}
        {submitError}
        <div className="flex items-center justify-between gap-2">
          <div>
            {!locked && (
              <button
                type="button"
                id="wd-quiz-prev"
                onClick={() => setIndex(index - 1)}
                disabled={index === 0}
                className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2 disabled:opacity-50"
              >
                Previous
              </button>
            )}
          </div>
          <div className="flex gap-2">
            {!last && (
              <button
                type="button"
                id="wd-quiz-next"
                onClick={() => setIndex(index + 1)}
                className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2"
              >
                Next
              </button>
            )}
            {submitButton}
          </div>
        </div>
        {locked && (
          <p className="mt-2 text-sm text-neutral-600">
            This quiz locks each question after you move on, so you can&apos;t go back.
            {!last && " Use Next to continue."}
          </p>
        )}
      </div>
      <nav id="wd-quiz-nav" aria-label="Questions" className="md:w-48">
        <h4 className="mt-0 mb-2 font-semibold">Questions</h4>
        <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
          {questions.map((question, position) => {
            const blocked = locked && position !== index;
            const isCurrent = position === index;
            return (
              <li key={question._id}>
                <button
                  type="button"
                  id={`wd-quiz-nav-${position + 1}`}
                  onClick={() => setIndex(position)}
                  disabled={blocked}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-label={`Question ${position + 1}${
                    isAnswered(question._id) ? ", answered" : ""
                  }`}
                  className={`h-9 w-9 rounded border text-sm ${
                    isCurrent
                      ? "border-blue-600 bg-blue-600 text-white"
                      : isAnswered(question._id)
                        ? "border-neutral-400 bg-neutral-200"
                        : "border-neutral-300 bg-white"
                  } disabled:opacity-40`}
                >
                  {position + 1}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}