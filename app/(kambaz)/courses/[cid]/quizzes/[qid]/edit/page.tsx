"use client";

import { useQuizEditorStore } from "../../../../../store/quizEditorStore";
import RichTextEditor from "../../RichTextEditor";
import { fromDateTimeLocal, toDateTimeLocal } from "../../dates";
import {
  ASSIGNMENT_GROUP_LABELS,
  QUIZ_TYPE_LABELS,
  SHOW_CORRECT_ANSWERS_LABELS,
} from "../../labels";
import { detailsErrors } from "../../validation";
import type { AssignmentGroup, QuizType, ShowCorrectAnswers } from "../../types";

const fieldClass = (invalid = false) =>
  `rounded border px-3 py-2 ${invalid ? "border-red-600" : "border-neutral-300"}`;

const labelClass = "sm:text-right";

const numberValue = (value: number) => (Number.isNaN(value) ? "" : value);

const errorProps = (message: string | undefined, errorId: string) => ({
  "aria-invalid": Boolean(message),
  "aria-describedby": message ? errorId : undefined,
});

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 mb-0 text-sm text-red-700">
      {message}
    </p>
  );
}

function Checkbox({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="flex w-fit cursor-pointer items-center gap-2">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export default function QuizDetailsEditor() {
  const draft = useQuizEditorStore((state) => state.draft);
  const updateDraft = useQuizEditorStore((state) => state.updateDraft);
  if (!draft) return null;
  const errors = detailsErrors(draft);
  const points = draft.questions.reduce(
    (sum, question) => sum + question.points,
    0,
  );

  return (
    <div id="wd-quiz-details-editor">
      <label htmlFor="wd-quiz-title" className="mb-1 block font-medium">
        Title
      </label>
      <input
        id="wd-quiz-title"
        value={draft.title}
        placeholder="Quiz title"
        onChange={(e) => updateDraft({ title: e.target.value })}
        {...errorProps(errors.title, "wd-quiz-title-error")}
        className={`w-full ${fieldClass(Boolean(errors.title))}`}
      />
      <FieldError id="wd-quiz-title-error" message={errors.title} />

      <p className="mt-4 mb-1 font-medium">Description</p>
      <RichTextEditor
        id="wd-quiz-description"
        value={draft.description}
        placeholder="Describe the quiz for students"
        onChange={(description) => updateDraft({ description })}
      />

      <div className="mt-6 grid grid-cols-1 gap-y-3 sm:grid-cols-[max-content_minmax(0,1fr)] sm:items-center sm:gap-x-4">
        <label htmlFor="wd-quiz-type" className={labelClass}>
          Quiz Type
        </label>
        <select
          id="wd-quiz-type"
          value={draft.quizType}
          onChange={(e) => updateDraft({ quizType: e.target.value as QuizType })}
          className={`w-fit ${fieldClass()}`}
        >
          {Object.entries(QUIZ_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <label htmlFor="wd-quiz-points" className={labelClass}>
          Points
        </label>
        <input
          id="wd-quiz-points"
          value={points}
          readOnly
          className={`w-24 bg-neutral-100 text-neutral-600 ${fieldClass()}`}
        />

        <label htmlFor="wd-quiz-group" className={labelClass}>
          Assignment Group
        </label>
        <select
          id="wd-quiz-group"
          value={draft.assignmentGroup}
          onChange={(e) =>
            updateDraft({ assignmentGroup: e.target.value as AssignmentGroup })
          }
          className={`w-fit ${fieldClass()}`}
        >
          {Object.entries(ASSIGNMENT_GROUP_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <span className={`${labelClass} self-start font-medium`}>Options</span>
        <div className="flex flex-col gap-3">
          <Checkbox
            id="wd-quiz-shuffle"
            label="Shuffle Answers"
            checked={draft.shuffleAnswers}
            onChange={(shuffleAnswers) => updateDraft({ shuffleAnswers })}
          />
          <div>
            <div className="flex items-center gap-2">
              <label htmlFor="wd-quiz-time-limit">Time Limit</label>
              <input
                id="wd-quiz-time-limit"
                type="number"
                min={0}
                value={numberValue(draft.timeLimit)}
                placeholder="20"
                onChange={(e) => updateDraft({ timeLimit: e.target.valueAsNumber })}
                {...errorProps(errors.timeLimit, "wd-quiz-time-limit-error")}
                className={`w-24 ${fieldClass(Boolean(errors.timeLimit))}`}
              />
              <span>Minutes</span>
            </div>
            <FieldError id="wd-quiz-time-limit-error" message={errors.timeLimit} />
          </div>
          <div className="rounded border border-neutral-300 p-3">
            <Checkbox
              id="wd-quiz-multiple-attempts"
              label="Multiple Attempts"
              checked={draft.multipleAttempts}
              onChange={(multipleAttempts) =>
                updateDraft(
                  multipleAttempts
                    ? { multipleAttempts }
                    : { multipleAttempts, howManyAttempts: 1 },
                )
              }
            />
            <div className="mt-2 flex items-center gap-2 ps-6">
              <label
                htmlFor="wd-quiz-how-many"
                className={draft.multipleAttempts ? "" : "text-neutral-400"}
              >
                How Many Attempts
              </label>
              <input
                id="wd-quiz-how-many"
                type="number"
                min={1}
                step={1}
                disabled={!draft.multipleAttempts}
                value={numberValue(draft.howManyAttempts)}
                placeholder="1"
                onChange={(e) =>
                  updateDraft({ howManyAttempts: e.target.valueAsNumber })
                }
                {...errorProps(errors.howManyAttempts, "wd-quiz-how-many-error")}
                className={`w-24 disabled:bg-neutral-100 disabled:text-neutral-400 ${fieldClass(
                  Boolean(errors.howManyAttempts),
                )}`}
              />
            </div>
            <div className="ps-6">
              <FieldError
                id="wd-quiz-how-many-error"
                message={errors.howManyAttempts}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="wd-quiz-show-correct">Show Correct Answers</label>
            <select
              id="wd-quiz-show-correct"
              value={draft.showCorrectAnswers}
              onChange={(e) =>
                updateDraft({
                  showCorrectAnswers: e.target.value as ShowCorrectAnswers,
                })
              }
              className={fieldClass()}
            >
              {Object.entries(SHOW_CORRECT_ANSWERS_LABELS).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="wd-quiz-access-code">Access Code</label>
            <input
              id="wd-quiz-access-code"
              value={draft.accessCode}
              placeholder="Optional"
              autoComplete="off"
              onChange={(e) => updateDraft({ accessCode: e.target.value })}
              className={`w-48 ${fieldClass()}`}
            />
          </div>
          <Checkbox
            id="wd-quiz-one-at-a-time"
            label="One Question at a Time"
            checked={draft.oneQuestionAtATime}
            onChange={(oneQuestionAtATime) => updateDraft({ oneQuestionAtATime })}
          />
          <Checkbox
            id="wd-quiz-webcam"
            label="Webcam Required"
            checked={draft.webcamRequired}
            onChange={(webcamRequired) => updateDraft({ webcamRequired })}
          />
          <Checkbox
            id="wd-quiz-lock"
            label="Lock Questions After Answering"
            checked={draft.lockQuestionsAfterAnswering}
            onChange={(lockQuestionsAfterAnswering) =>
              updateDraft({ lockQuestionsAfterAnswering })
            }
          />
        </div>

        <span className={`${labelClass} self-start font-medium`}>Assign</span>
        <div className="rounded border border-neutral-300 p-4">
          <label htmlFor="wd-quiz-due" className="mb-1 block font-medium">
            Due
          </label>
          <input
            id="wd-quiz-due"
            type="datetime-local"
            value={toDateTimeLocal(draft.dueDate)}
            onChange={(e) =>
              updateDraft({ dueDate: fromDateTimeLocal(e.target.value) })
            }
            className={`w-full ${fieldClass()}`}
          />
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="wd-quiz-available" className="mb-1 block font-medium">
                Available from
              </label>
              <input
                id="wd-quiz-available"
                type="datetime-local"
                value={toDateTimeLocal(draft.availableDate)}
                onChange={(e) =>
                  updateDraft({ availableDate: fromDateTimeLocal(e.target.value) })
                }
                {...errorProps(errors.availableDate, "wd-quiz-available-error")}
                className={`w-full ${fieldClass(Boolean(errors.availableDate))}`}
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="wd-quiz-until" className="mb-1 block font-medium">
                Until
              </label>
              <input
                id="wd-quiz-until"
                type="datetime-local"
                value={toDateTimeLocal(draft.untilDate)}
                onChange={(e) =>
                  updateDraft({ untilDate: fromDateTimeLocal(e.target.value) })
                }
                {...errorProps(errors.availableDate, "wd-quiz-available-error")}
                className={`w-full ${fieldClass(Boolean(errors.availableDate))}`}
              />
            </div>
          </div>
          <FieldError id="wd-quiz-available-error" message={errors.availableDate} />
        </div>
      </div>
    </div>
  );
}
