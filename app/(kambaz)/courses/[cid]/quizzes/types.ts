export type QuizType =
  | "GRADED_QUIZ"
  | "PRACTICE_QUIZ"
  | "GRADED_SURVEY"
  | "UNGRADED_SURVEY";

export type AssignmentGroup = "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";

export type ShowCorrectAnswers = "IMMEDIATELY" | "AFTER_DUE_DATE" | "NEVER";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

export type GateReason =
  | "NOT_PUBLISHED"
  | "NOT_OPEN_YET"
  | "CLOSED"
  | "NO_ATTEMPTS_LEFT"
  | "NO_QUESTIONS"
  | "WRONG_ACCESS_CODE"
  | "TIME_UP";

export type Choice = {
  _id: string;
  text: string;
  correct: boolean;
};

export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctAnswer: boolean;
  possibleAnswers: string[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: QuizType;
  assignmentGroup: AssignmentGroup;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: ShowCorrectAnswers;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string | null;
  availableDate: string | null;
  untilDate: string | null;
  published: boolean;
  questions: Question[];
  points: number;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
};

export type QuizSummary = Omit<Quiz, "questions" | "accessCode"> & {
  accessCode?: string;
  hasAccessCode: boolean;
};

export type StudentChoice = Omit<Choice, "correct">;

export type StudentQuestion = Omit<
  Question,
  "choices" | "correctAnswer" | "possibleAnswers"
> & {
  choices: StudentChoice[];
};

export type StartResponse = {
  quiz: QuizSummary;
  attempt: number;
  deadline: string | null;
  questions: StudentQuestion[];
};

export type Answer = {
  question: string;
  answer: string;
};

export type AnswersBody = {
  answers: Answer[];
  accessCode?: string;
};

export type AttemptBody = AnswersBody & {
  attempt: number;
};

export type AttemptResult = {
  question: string;
  correct: boolean;
  points: number;
};

export type CorrectAnswers = Record<string, string[]>;

export type Attempt = {
  _id: string;
  quiz: string;
  course: string;
  user: string;
  attempt: number;
  questions: StudentQuestion[];
  answers: Answer[];
  results: AttemptResult[];
  score: number;
  total: number;
  createdAt: string;
};

export type LatestAttempt = {
  attempt: Attempt | null;
  attemptsUsed: number;
  attemptsAllowed: number;
  canStart: boolean;
  reason: GateReason | null;
  correctAnswers: CorrectAnswers | null;
};

export type PreviewResult = {
  results: AttemptResult[];
  score: number;
  total: number;
  correctAnswers: CorrectAnswers;
};

export type CourseScore = {
  quiz: string;
  attempt: number;
  score: number;
  total: number;
  createdAt: string;
};

export type ApiError = {
  message: string;
  reason?: GateReason;
};
