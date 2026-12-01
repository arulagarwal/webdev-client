import { FaCheck, FaTimes } from "react-icons/fa";
import SafeHtml from "../../SafeHtml";
import type {
  Answer,
  AttemptResult,
  CorrectAnswers,
  StudentQuestion,
} from "../../types";
type Option = { id: string; label: string };
const optionsOf = (question: StudentQuestion): Option[] =>
  question.type === "TRUE_FALSE"
    ? [
        { id: "true", label: "True" },
        { id: "false", label: "False" },
      ]
    : question.choices.map((choice) => ({ id: choice._id, label: choice.text }));
export default function AttemptReview({
  questions,
  answers,
  results,
  score,
  total,
  correctAnswers,
  correctAnswersNote,
}: {
  questions: StudentQuestion[];
  answers: Answer[];
  results: AttemptResult[];
  score: number;
  total: number;
  correctAnswers: CorrectAnswers | null;
  correctAnswersNote?: string;
}) {
  const answerOf = new Map(answers.map((entry) => [entry.question, entry.answer]));
  const resultOf = new Map(results.map((result) => [result.question, result]));
  return (
    <div id="wd-quiz-review">
      <p id="wd-quiz-score" className="mt-0 mb-4 text-xl font-semibold">
        Score: {score} / {total}
      </p>
      {!correctAnswers && correctAnswersNote && (
        <p id="wd-quiz-correct-note" className="mt-0 mb-4 text-sm text-neutral-600">
          {correctAnswersNote}
        </p>
      )}
      {questions.map((question, position) => {
        const result = resultOf.get(question._id);
        const correct = result?.correct ?? false;
        const given = answerOf.get(question._id) ?? "";
        const key = correctAnswers?.[question._id] ?? null;
        return (
          <section
            key={question._id}
            id={`wd-review-question-${position + 1}`}
            className={`mb-4 rounded border-2 ${
              correct ? "border-green-600" : "border-red-600"
            }`}
          >
            <div className="flex items-center justify-between border-b border-neutral-300 bg-neutral-100 px-4 py-2">
              <h4 className="m-0 flex items-center gap-2 font-semibold">
                {correct ? (
                  <FaCheck className="text-green-600" aria-hidden="true" />
                ) : (
                  <FaTimes className="text-red-600" aria-hidden="true" />
                )}
                Question {position + 1}
                <span className="sr-only">{correct ? ", correct" : ", incorrect"}</span>
              </h4>
              <span className="text-sm text-neutral-600">
                {result?.points ?? 0} / {question.points} pts
              </span>
            </div>
            <div className="p-4">
              <SafeHtml html={question.question} className="mb-3" />
              {question.type === "FILL_IN_BLANK" ? (
                <div>
                  <p className="my-1">
                    <span className="font-medium">Your answer: </span>
                    <span className={correct ? "text-green-700" : "text-red-700"}>
                      {given.trim() === "" ? "No answer" : given}
                    </span>
                  </p>
                  {key && (
                    <p className="my-1 text-green-700">
                      <span className="font-medium">Correct answers: </span>
                      {key.join(", ")}
                    </p>
                  )}
                </div>
              ) : (
                <ul className="m-0 list-none p-0">
                  {optionsOf(question).map((option) => {
                    const picked = given === option.id;
                    const isKey = key?.includes(option.id) ?? false;
                    return (
                      <li
                        key={option.id}
                        className={`flex items-center gap-2 border-t border-neutral-200 px-2 py-2 first:border-t-0 ${
                          isKey
                            ? "font-medium text-green-700"
                            : picked && !correct
                              ? "text-red-700"
                              : ""
                        } ${picked ? "bg-neutral-50" : ""}`}
                      >
                        <span>{option.label}</span>
                        {picked && (
                          <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs text-neutral-800">
                            Your answer
                          </span>
                        )}
                        {isKey && (
                          <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">
                            Correct answer
                          </span>
                        )}
                      </li>
                    );
                  })}
                  {given === "" && (
                    <li className="px-2 py-2 text-sm text-red-700">No answer</li>
                  )}
                </ul>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}