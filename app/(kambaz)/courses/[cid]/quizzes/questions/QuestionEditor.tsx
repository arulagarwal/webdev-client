import { useState } from "react";
import RichTextEditor from "../RichTextEditor";
import { FieldError, errorProps, fieldClass, numberValue } from "../fields";
import { QUESTION_TYPE_LABELS } from "../labels";
import { questionErrors } from "../validation";
import type { Question, QuestionType } from "../types";
import FillInBlankEditor from "./FillInBlankEditor";
import MultipleChoiceEditor from "./MultipleChoiceEditor";
import TrueFalseEditor from "./TrueFalseEditor";
import { cleanQuestion, withType } from "./questionData";

const INSTRUCTIONS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE:
    "Enter the question and its choices, then select the one correct choice.",
  TRUE_FALSE:
    "Enter the question, then select whether True or False is the correct answer.",
  FILL_IN_BLANK:
    "Enter the question, then list every answer that counts as correct. Students type their answer in a small text box.",
};

export default function QuestionEditor({
  question,
  number,
  onChange,
  onCancel,
  onUpdate,
}: {
  question: Question;
  number: number;
  onChange: (question: Question) => void;
  onCancel: () => void;
  onUpdate: (question: Question) => void;
}) {
  const [showErrors, setShowErrors] = useState(false);
  const id = question._id;
  const errors = showErrors ? questionErrors(question, number) : {};
  const answersError = errors.choices ?? errors.possibleAnswers;
  const answersErrorId = `wd-question-answers-error-${id}`;
  const change = (changes: Partial<Question>) =>
    onChange({ ...question, ...changes });

  const update = () => {
    if (Object.keys(questionErrors(question, number)).length > 0) {
      setShowErrors(true);
      return;
    }
    onUpdate(cleanQuestion(question));
  };

  return (
    <div className="wd-question-editor rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-neutral-300 bg-neutral-50 p-3">
        <div className="flex min-w-48 flex-1 items-center gap-2">
          <label htmlFor={`wd-question-title-${id}`} className="font-medium">
            Title
          </label>
          <input
            id={`wd-question-title-${id}`}
            value={question.title}
            placeholder="Question title"
            autoFocus
            onChange={(e) => change({ title: e.target.value })}
            {...errorProps(errors.title, `wd-question-title-error-${id}`)}
            className={`wd-question-title min-w-0 flex-1 ${fieldClass(
              Boolean(errors.title),
            )}`}
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor={`wd-question-type-${id}`} className="font-medium">
            Type
          </label>
          <select
            id={`wd-question-type-${id}`}
            value={question.type}
            onChange={(e) =>
              onChange(withType(question, e.target.value as QuestionType))
            }
            className={`wd-question-type ${fieldClass()}`}
          >
            {Object.entries(QUESTION_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor={`wd-question-points-${id}`} className="font-medium">
            Points
          </label>
          <input
            id={`wd-question-points-${id}`}
            type="number"
            min={0}
            value={numberValue(question.points)}
            placeholder="1"
            onChange={(e) => change({ points: e.target.valueAsNumber })}
            {...errorProps(errors.points, `wd-question-points-error-${id}`)}
            className={`wd-question-points w-20 ${fieldClass(
              Boolean(errors.points),
            )}`}
          />
        </div>
      </div>
      <div className="p-3">
        {(errors.title || errors.points) && (
          <div className="mb-3">
            <FieldError
              id={`wd-question-title-error-${id}`}
              message={errors.title}
            />
            <FieldError
              id={`wd-question-points-error-${id}`}
              message={errors.points}
            />
          </div>
        )}
        <p className="mt-0 mb-3 text-sm text-neutral-600">
          {INSTRUCTIONS[question.type]}
        </p>
        <p className="mt-0 mb-1 font-medium">Question:</p>
        <div className="wd-question-text">
          <RichTextEditor
            id={`wd-question-text-${id}`}
            value={question.question}
            placeholder="Write the question students will see"
            onChange={(html) => change({ question: html })}
          />
        </div>
        <p className="mt-4 mb-2 font-medium">Answers:</p>
        {question.type === "MULTIPLE_CHOICE" && (
          <MultipleChoiceEditor
            questionId={id}
            choices={question.choices}
            errorId={answersError ? answersErrorId : undefined}
            onChange={(choices) => change({ choices })}
          />
        )}
        {question.type === "TRUE_FALSE" && (
          <TrueFalseEditor
            questionId={id}
            correctAnswer={question.correctAnswer}
            onChange={(correctAnswer) => change({ correctAnswer })}
          />
        )}
        {question.type === "FILL_IN_BLANK" && (
          <FillInBlankEditor
            questionId={id}
            answers={question.possibleAnswers}
            errorId={answersError ? answersErrorId : undefined}
            onChange={(possibleAnswers) => change({ possibleAnswers })}
          />
        )}
        <FieldError id={answersErrorId} message={answersError} />
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="wd-question-cancel cursor-pointer rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-neutral-900"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={update}
            className="wd-question-update cursor-pointer rounded border-0 bg-red-600 px-3 py-1.5 text-white"
          >
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}
