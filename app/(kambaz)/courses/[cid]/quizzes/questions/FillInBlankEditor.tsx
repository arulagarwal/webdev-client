import { FaPlus, FaTrash } from "react-icons/fa";
import { fieldClass } from "../fields";

export default function FillInBlankEditor({
  questionId,
  answers,
  errorId,
  onChange,
}: {
  questionId: string;
  answers: string[];
  errorId?: string;
  onChange: (answers: string[]) => void;
}) {
  return (
    <fieldset aria-describedby={errorId} className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">Possible answers</legend>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {answers.map((answer, index) => {
          const id = `wd-possible-answer-${questionId}-${index}`;
          return (
            <li key={index} className="flex flex-wrap items-center gap-2">
              <label
                htmlFor={id}
                className="w-40 shrink-0 whitespace-nowrap text-neutral-700"
              >
                Possible Answer
                <span className="sr-only"> {index + 1}</span>
              </label>
              <input
                id={id}
                value={answer}
                placeholder="A correct answer"
                autoComplete="off"
                onChange={(e) =>
                  onChange(
                    answers.map((current, i) =>
                      i === index ? e.target.value : current,
                    ),
                  )
                }
                className={`wd-possible-answer min-w-48 flex-1 ${fieldClass()}`}
              />
              <button
                type="button"
                title="Remove answer"
                aria-label={`Remove possible answer ${index + 1}`}
                onClick={() => onChange(answers.filter((_, i) => i !== index))}
                className="wd-remove-answer cursor-pointer border-0 bg-transparent p-1 text-neutral-500 hover:text-red-600"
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
          onClick={() => onChange([...answers, ""])}
          className="wd-add-answer inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-1 text-red-600"
        >
          <FaPlus /> Add Another Answer
        </button>
      </div>
      <p className="mt-2 mb-0 text-sm text-neutral-600">
        Answers are compared without regard to case, and spaces at either end
        are ignored.
      </p>
    </fieldset>
  );
}
