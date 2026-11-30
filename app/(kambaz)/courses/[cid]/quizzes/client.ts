import axios from "axios";
import type { Quiz, QuizSummary } from "./types";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const quizHttp = axios.create({ withCredentials: true });

let onUnauthorized = () => {};

export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

quizHttp.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      onUnauthorized();
    }
    return Promise.reject(error);
  },
);

export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await quizHttp.get<QuizSummary[]>(
    `${COURSES_API}/${courseId}/quizzes`,
  );
  return data;
};

export const createQuiz = async (courseId: string) => {
  const { data } = await quizHttp.post<Quiz>(
    `${COURSES_API}/${courseId}/quizzes`,
  );
  return data;
};

export const findQuizById = async (quizId: string) => {
  const { data } = await quizHttp.get<Quiz | QuizSummary>(
    `${QUIZZES_API}/${quizId}`,
  );
  return data;
};

export const updateQuiz = async (quizId: string, updates: Partial<Quiz>) => {
  const { data } = await quizHttp.put<Quiz>(`${QUIZZES_API}/${quizId}`, updates);
  return data;
};

export const deleteQuiz = async (quizId: string) => {
  await quizHttp.delete(`${QUIZZES_API}/${quizId}`);
};
