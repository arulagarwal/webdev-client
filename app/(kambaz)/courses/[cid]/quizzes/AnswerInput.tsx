import type { StudentQuestion } from "./types";
export default function AnswerInput({
  question,
  value,
  onChange,
  labelledBy,
  disabled = false,
}: {
  question: StudentQuestion;
  value: string;
  onChange: (value: string) => void;
  labelledBy?: string;
  disabled?: boolean;
}) {
  const name = `wd-quiz-answer-${question._id}`;
  if (question.type === "FILL_IN_BLANK") {
    return (
      <div>
        <label htmlFor={name} className="mb-1 block text-sm text-neutral-600">
          Your answer
        </label>
        <input
          id={name}
          type="text"
          value={value}
          placeholder="Type your answer"
          autoComplete="off"
          disabled={disabled}
          aria-describedby={labelledBy}
          onChange={(e) => onChange(e.target.value)}
          className="w-full max-w-md rounded border border-neutral-300 px-3 py-2 disabled:bg-neutral-100"
        />
      </div>
    );
  }
  const options =
    question.type === "TRUE_FALSE"
      ? [
          { id: "true", label: "True" },
          { id: "false", label: "False" },
        ]
      : question.choices.map((choice) => ({ id: choice._id, label: choice.text }));
  return (
    <fieldset aria-labelledby={labelledBy} className="m-0 border-0 p-0">
      <ul className="m-0 list-none p-0">
        {options.map((option) => {
          const optionId = `${name}-${option.id}`;
          const selected = value === option.id;
          return (
            <li key={option.id} className="border-t border-neutral-200 first:border-t-0">
              <label
                htmlFor={optionId}
                className={`flex cursor-pointer items-center gap-3 px-2 py-2 ${
                  selected ? "bg-blue-50 font-medium" : ""
                } ${disabled ? "cursor-default" : ""}`}
              >
                <input
                  id={optionId}
                  type="radio"
                  name={name}
                  value={option.id}
                  checked={selected}
                  disabled={disabled}
                  onChange={() => onChange(option.id)}
                />
                <span>{option.label}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}