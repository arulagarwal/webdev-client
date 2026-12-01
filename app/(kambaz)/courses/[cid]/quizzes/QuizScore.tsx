import type { CourseScore } from "./types";
export default function QuizScore({ score }: { score?: CourseScore }) {
  if (!score) return null;
  return (
    <span className="wd-quiz-score">
      {" | "}
      <span className="font-semibold">Score:</span> {score.score} / {score.total}
    </span>
  );
}
