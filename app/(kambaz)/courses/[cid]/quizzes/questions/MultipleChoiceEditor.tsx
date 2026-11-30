import { FaPlus, FaTrash } from "react-icons/fa";
import { fieldClass } from "../fields";
import type { Choice } from "../types";
import { newChoice } from "./questionData";

export default function MultipleChoiceEditor({
  questionId,
  choices,
  errorId,
  onChange,
}: {
  questionId: string;
  choices: Choice[];
  errorId?: string;
  onChange: (choices: Choice[]) => void;
}) {
  const setText = (choiceId: string, text: string) =>
    onChange(
      choices.map((choice) =>
        choice._id === choiceId ? { ...choice, text } : choice,
      ),
    );
  const setCorrect = (choiceId: string) =>
    onChange(
      choices.map((choice) => ({ ...choice, correct: choice._id === choiceId })),
    );
  const remove = (choiceId: string) =>
    onChange(choices.filter((choice) => choice._id !== choiceId));

  return (
    <fieldset aria-describedby={errorId} className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">Choices, with the correct one selected</legend>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {choices.map((choice, index) => {
          const radioId = `wd-choice-correct-${choice._id}`;
          return (
            <li key={choice._id} className="flex flex-wrap items-start gap-2">
              <div className="flex w-40 shrink-0 items-center gap-2 pt-2 whitespace-nowrap">
                <input
                  id={radioId}
                  type="radio"
                  name={`wd-choice-correct-${questionId}`}
                  checked={choice.correct}
                  onChange={() => setCorrect(choice._id)}
                  className="wd-choice-correct"
                />
                <label
                  htmlFor={radioId}
                  className={
                    choice.correct
                      ? "font-medium text-green-700"
                      : "text-neutral-700"
                  }
                >
                  {choice.correct ? "Correct Answer" : "Possible Answer"}
                  <span className="sr-only">, choice {index + 1}</span>
                </label>
              </div>
              <textarea
                value={choice.text}
                rows={2}
                placeholder="Choice text"
                aria-label={`Choice ${index + 1}`}
                onChange={(e) => setText(choice._id, e.target.value)}
                className={`wd-choice-text min-w-48 flex-1 font-sans ${fieldClass()}`}
              />
              <button
                type="button"
                title="Remove choice"
                aria-label={`Remove choice ${index + 1}`}
                onClick={() => remove(choice._id)}
                className="wd-remove-choice mt-2 cursor-pointer border-0 bg-transparent p-1 text-neutral-500 hover:text-red-600"
              >
                <FaTrash />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          onClick={() => onChange([...choices, newChoice()])}
          className="wd-add-choice inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-1 text-red-600"
        >
          <FaPlus /> Add Another Answer
        </button>
      </div>
    </fieldset>
  );
}
