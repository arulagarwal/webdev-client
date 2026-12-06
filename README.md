# Kambaz Quizzes: client

The Next.js app for Kambaz, the course's learning management system, including the Kambaz Quizzes project: faculty write, preview and publish quizzes with multiple-choice, true/false and fill-in-the-blank questions, and students take them within their attempts and see their scores.

- **Team:** Arul Agarwal and Gautam Mahajan, CS 5610-02.
- **Live app:** [webdev-client-git-project-arul-agarwals-projects.vercel.app](https://webdev-client-git-project-arul-agarwals-projects.vercel.app)
- **Server:** [webdev-server](https://github.com/arulagarwal/webdev-server/tree/project), live at [webdev-server-project-mqrj.onrender.com](https://webdev-server-project-mqrj.onrender.com)
- **Using it:** [docs/USER-GUIDE.md](docs/USER-GUIDE.md) walks through the faculty and student flows.
- **Design and contract:** [docs/DESIGN.md](docs/DESIGN.md): the architecture, the data model, the rules and the design decisions.
- **Spec:** [Kambaz Quizzes requirements](https://kambaz.dev/2026/fall/webdev/project/quizzes).

## Before you try it

- **Use Chrome or Firefox in a normal window.** The API runs on another site, so Safari and private windows block the sign-in cookie.
- **The server sleeps when idle**, so the first sign-in can take up to a minute.
- **Demo accounts:**
  - `nick_fury` / `fury123`: faculty in RS101 and RS103
  - `iron_man` / `stark123`: student in RS101, with a score on one quiz

  The demo quizzes in RS101 cover every state: closed, open, open with an access code, not open yet, and unpublished. Other accounts are in the server's `Kambaz/Database/users.json`.

## Stack

- Next.js 16 (App Router) with React 19 and TypeScript
- Tailwind CSS for styling
- Zustand for course data and the quiz editor's draft
- axios for API calls, sending the session cookie (`withCredentials`)
- Quill (`react-quill-new`) for rich text, and DOMPurify to clean stored HTML before it's shown

## Run it locally

1. Start the server first: follow the [server README](https://github.com/arulagarwal/webdev-server/tree/project#run-it-locally). It runs on port 4000.
2. Install the packages:
   ```bash
   npm install
   ```
3. Create `.env.development` in this folder with:
   ```
   NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
   and open [http://localhost:3000](http://localhost:3000).

**Other scripts:** `npm run build` builds for production, `npm start` serves that build, `npm run lint` runs ESLint, and `npx next typegen && npx tsc --noEmit` type-checks (Next.js generates some types first; `npm run dev` and `npm run build` generate them too).

## Environment

| Name | Local value | What it does |
|---|---|---|
| `NEXT_PUBLIC_HTTP_SERVER` | `http://localhost:4000` | the API's address. It's fixed when the app is built, so changing it on Vercel needs a redeploy. |

## Code layout

| Path | What it holds |
|---|---|
| `app/page.tsx` | the landing page at `/`: team, links, demo accounts and how to try it. It's static, so it shows even while the server wakes. |
| `app/labs/` | the course labs |
| `app/(kambaz)/account/` | Sign in, Sign up (with the Student or Faculty choice), Profile, and the account context |
| `app/(kambaz)/dashboard/` | the Dashboard: your courses, Browse courses, and the course form for faculty |
| `app/(kambaz)/courses/[cid]/` | a course: Home, Modules, Assignments, People and Quizzes, plus a placeholder Announcements page |
| `app/(kambaz)/calendar/`, `inbox/`, `history/` | placeholder pages for the sidebar's Calendar, Inbox and History links |
| `app/(kambaz)/courses/[cid]/quizzes/` | Kambaz Quizzes (below) |
| `app/(kambaz)/store/` | the Zustand stores |
| `docs/` | the design document and the user guide |

**Inside `quizzes/`:**

| Path | What it holds |
|---|---|
| `page.tsx` | the Quiz List: + Quiz, publish, the menu (Edit, Delete, Publish, Sort), availability, and each student's last score |
| `[qid]/page.tsx` | Quiz Details: every setting for faculty, with Preview and Edit; the student panel for students |
| `[qid]/edit/` | the editor: the Details tab and the Questions tab |
| `questions/` | the three question editors and the question preview |
| `[qid]/take/` | taking a quiz: the access code, then the quiz |
| `[qid]/preview/` | faculty Preview: grades without saving |
| `[qid]/results/` | a student's last attempt, with green and red marks |
| `QuizRunner.tsx`, `AnswerInput.tsx` | the quiz-taking screen, shared by Take and Preview |
| `StudentQuizPanel.tsx`, `QuizScore.tsx` | a student's attempts and score on Quiz Details and the list |
| `client.ts`, `attemptsClient.ts` | the API calls, on one shared credentials axios instance |
| `layout.tsx` | sends signed-out visitors to Sign in on every quiz page |
| `RichTextEditor.tsx`, `SafeHtml.tsx` | the Quill editor, loaded in the browser only, and stored HTML shown after DOMPurify cleans it |
| `validation.ts` | the Details tab and question checks, the same as the server's |
| `fields.tsx`, `labels.ts` | shared input styles and field errors, and the display names for the settings and question types |
| `availability.ts`, `dates.ts` | the Closed / Available / Not available until rule, and date display, sorting and `datetime-local` conversion |
| `types.ts` | the shared TypeScript shapes, matching the API |

## Deployment

Vercel builds every push to the `project` branch. `NEXT_PUBLIC_HTTP_SERVER` is set to the Render API's address for that branch. Changes reach `project` through pull requests that the other teammate reviews; see [docs/DESIGN.md](docs/DESIGN.md) for the branches, the few exceptions and who built what.
