export default function TrueFalseEditor({
  questionId,
  correctAnswer,
  onChange,
}: {
  questionId: string;
  correctAnswer: boolean;
  onChange: (correctAnswer: boolean) => void;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">The correct answer</legend>
      <div className="flex flex-col gap-2">
        {[true, false].map((value) => {
          const name = value ? "true" : "false";
          const id = `wd-question-${name}-${questionId}`;
          const selected = correctAnswer === value;
          return (
            <div key={name} className="flex items-center gap-2">
              <input
                id={id}
                type="radio"
                name={`wd-question-tf-${questionId}`}
                checked={selected}
                onChange={() => onChange(value)}
                className={`wd-question-${name}`}
              />
              <label
                htmlFor={id}
                className={
                  selected ? "font-medium text-green-700" : "text-neutral-700"
                }
              >
                {value ? "True" : "False"}
              </label>
              {selected && (
                <span aria-hidden="true" className="text-sm text-green-700">
                  Correct Answer
                </span>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
