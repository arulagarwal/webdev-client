import { FaCheck } from "react-icons/fa";
import SafeHtml from "../SafeHtml";
import { QUESTION_TYPE_LABELS } from "../labels";
import type { Question } from "../types";

type ShownAnswer = { key: string; text: string; correct: boolean };

const answersOf = (question: Question): ShownAnswer[] => {
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.map((choice) => ({
      key: choice._id,
      text: choice.text,
      correct: choice.correct,
    }));
  }
  if (question.type === "TRUE_FALSE") {
    return [true, false].map((value) => ({
      key: String(value),
      text: value ? "True" : "False",
      correct: question.correctAnswer === value,
    }));
  }
  return question.possibleAnswers.map((answer, index) => ({
    key: String(index),
    text: answer,
    correct: true,
  }));
};

export default function QuestionPreview({
  question,
  number,
  onEdit,
  onDelete,
}: {
  question: Question;
  number: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const fillInBlank = question.type === "FILL_IN_BLANK";
  return (
    <div className="wd-question-preview rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <h3 className="m-0 min-w-0 text-base font-semibold break-words">
          Question {number}: {question.title}
        </h3>
        <span className="text-sm text-neutral-600">
          {QUESTION_TYPE_LABELS[question.type]} | {question.points} pts
        </span>
      </div>
      <div className="p-3">
        <SafeHtml html={question.question} className="wd-question-body" />
        <p className="mt-3 mb-1 text-sm font-medium text-neutral-600">
          {fillInBlank ? "Possible answers (case ignored)" : "Answers"}
        </p>
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {answersOf(question).map((answer) => (
            <li
              key={answer.key}
              className={`flex items-start gap-2 ${
                answer.correct
                  ? "font-medium text-green-700"
                  : "text-neutral-700"
              }`}
            >
              <span className="mt-1 inline-flex w-4 shrink-0">
                {answer.correct && <FaCheck aria-hidden="true" />}
              </span>
              <span className="min-w-0 break-words whitespace-pre-wrap">
                {answer.text}
              </span>
              {answer.correct && !fillInBlank && (
                <span className="sr-only">(correct answer)</span>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit question ${number}`}
            className="wd-question-edit cursor-pointer rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete question ${number}`}
            className="wd-question-delete cursor-pointer rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm text-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
