import axios from "axios";
import { quizHttp } from "./client";
import type {
  AnswersBody,
  ApiError,
  Attempt,
  AttemptBody,
  CourseScore,
  LatestAttempt,
  PreviewResult,
  StartResponse,
} from "./types";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;
const UNREACHABLE =
  "Can't reach the server. Check your connection and try again.";
export const startQuiz = async (quizId: string, accessCode?: string) => {
  const { data } = await quizHttp.post<StartResponse>(
    `${QUIZZES_API}/${quizId}/start`,
    accessCode ? { accessCode } : {},
  );
  return data;
};
export const submitAttempt = async (quizId: string, body: AttemptBody) => {
  const { data } = await quizHttp.post<Attempt>(
    `${QUIZZES_API}/${quizId}/attempts`,
    body,
  );
  return data;
};
export const previewQuiz = async (quizId: string, body: AnswersBody) => {
  const { data } = await quizHttp.post<PreviewResult>(
    `${QUIZZES_API}/${quizId}/preview`,
    body,
  );
  return data;
};
export const findLatestAttempt = async (quizId: string) => {
  const { data } = await quizHttp.get<LatestAttempt>(
    `${QUIZZES_API}/${quizId}/attempts/latest`,
  );
  return data;
};
export const findLatestScoresForCourse = async (courseId: string) => {
  const { data } = await quizHttp.get<CourseScore[]>(
    `${COURSES_API}/${courseId}/attempts/latest`,
  );
  return data;
};
export const apiErrorOf = (error: unknown): ApiError & { status?: number } => {
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) {
      return { message: UNREACHABLE };
    }
    return {
      message: error.response.data?.message ?? error.message,
      reason: error.response.data?.reason,
      status: error.response.status,
    };
  }
  return { message: "Something went wrong" };
};