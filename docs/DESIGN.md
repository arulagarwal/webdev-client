# Kambaz Quizzes: Design

Kambaz Quizzes adds a quizzes section to every course in Kambaz, the course's learning management system. Faculty create quizzes, write multiple-choice, true/false and fill-in-the-blank questions, preview them, and publish them. Students take published quizzes within the allowed attempts, and later see their score and their last answers.

- **Team:** Arul Agarwal and Gautam Mahajan, CS 5610-02.
- **Stack:** Next.js and React with Zustand and Tailwind on the client, Node and Express on the server, and MongoDB through Mongoose.
- **Spec:** [Kambaz Quizzes requirements](https://kambaz.dev/2026/fall/webdev/project/quizzes).
- **Live app:** [webdev-client-git-project-arul-agarwals-projects.vercel.app](https://webdev-client-git-project-arul-agarwals-projects.vercel.app), with its API at [webdev-server-project-mqrj.onrender.com](https://webdev-server-project-mqrj.onrender.com).
- **Code:** [webdev-client](https://github.com/arulagarwal/webdev-client/tree/project) and [webdev-server](https://github.com/arulagarwal/webdev-server/tree/project), both on the `project` branch.
- **Using it:** [the user guide](USER-GUIDE.md) walks through the faculty and student flows.

This document is our design write-up. It is also the contract both of us build against, so it changes only when both of us agree.

## Goals

1. Faculty can create, edit, preview, publish and delete quizzes in their own courses.
2. Students can see the published quizzes of the courses they're enrolled in, take each one within its attempt limit, and review their last attempt.
3. The server enforces every rule: who may see a quiz, who may change it, when a student may start it, and how it is graded.
4. All data persists in MongoDB, so a reload, a sign-out or a server restart loses nothing.

## Architecture

```mermaid
flowchart LR
    browser["Browser<br/>Chrome or Firefox"]
    subgraph vercel["Vercel"]
        client["Next.js client<br/>webdev-client, branch project"]
    end
    subgraph render["Render"]
        api["Express API<br/>webdev-server, branch project"]
    end
    subgraph atlas["MongoDB Atlas"]
        db[("kambaz-project database")]
    end
    browser -->|"loads the pages and scripts"| client
    browser -->|"JSON over HTTPS, with the session cookie"| api
    api -->|"Mongoose"| db
```

The browser loads the app from Vercel, then talks to the API on Render directly.

- **The client** is a Next.js 16 app (App Router, React 19).
  - The pages under `app/(kambaz)/` run in the browser and call the API with axios, sending the session cookie (`withCredentials`).
  - Zustand stores hold the course data and the quiz editor's draft.
  - Quill writes the rich text, and DOMPurify cleans stored HTML before it is shown.
  - The API's address comes from `NEXT_PUBLIC_HTTP_SERVER`, which is fixed when the app is built.
- **The server** is Express 5 on Node, run with tsx.
  - Each collection has a `schema`, `model`, `dao` and `routes` file under `Kambaz/<Entity>/`.
  - A route checks the session and the role with the guards in `Kambaz/auth.ts`, works through its DAO, and answers JSON.
  - An error handler turns Mongoose validation and cast errors into a 400 with `{ message }`.
- **Sessions** are express-session sessions stored in MongoDB by `connect-mongo`, so they survive restarts.
  - CORS allows only the client's address, with credentials.
  - In production the cookie is `SameSite=None; Secure`, because the client and the API are on different sites.
- **The database** is `kambaz-project` on MongoDB Atlas.

**One request, end to end** (a student starts a quiz):
1. The Take page calls `startQuiz` in `attemptsClient.ts`, which posts to `/api/quizzes/:qid/start` on the shared credentials axios instance.
2. The route finds the session user (401 without one), loads the quiz (404 if it doesn't exist), and checks that the user is enrolled in its course (403).
3. For a student, it checks the gates in the order of the Student gates table below. When one fails, it answers with the gate's status and `reason`.
4. It resumes the student's attempt in progress, or saves a new one with its deadline, then returns the questions without the answer key, shuffled when the quiz says so, plus the attempt number the submit must send back and the deadline.

## Data model

Every collection follows the course's Chapter 6 pattern:
- `_id` is a String. New documents get a uuid, except enrollments, which use `<user>-<course>`. The seed and demo data keep their short ids, such as `RS101` and `Q101`.
- each collection is named explicitly

Quizzes and attempts also set `timestamps: true`, so they record `createdAt` and `updatedAt`.

```mermaid
erDiagram
    users ||--o{ enrollments : "enrolls in"
    courses ||--o{ enrollments : "has"
    courses ||--o{ modules : "has"
    courses ||--o{ assignments : "has"
    courses ||--o{ quizzes : "has"
    quizzes ||--o{ Question : "embeds"
    Question ||--o{ Choice : "embeds"
    quizzes ||--o{ quizAttempts : "has"
    users ||--o{ quizAttempts : "submits"
    users {
        string _id PK
        string username
        string firstName
        string lastName
        string role "STUDENT, FACULTY, TA, ADMIN or USER"
    }
    courses {
        string _id PK
        string name
        string number
        string description
    }
    enrollments {
        string _id PK
        string user FK
        string course FK
        string status
    }
    modules {
        string _id PK
        string course FK
        string name
        string description
    }
    assignments {
        string _id PK
        string course FK
        string title
        number points
    }
    quizzes {
        string _id PK
        string course FK
        string title
        string quizType
        boolean published
        date dueDate
        date availableDate
        date untilDate
        string accessCode
    }
    Question {
        string _id PK
        string type "MULTIPLE_CHOICE, TRUE_FALSE or FILL_IN_BLANK"
        string title
        number points
        boolean correctAnswer "true/false questions"
        string possibleAnswers "fill-in-the-blank questions, a list"
    }
    Choice {
        string _id PK
        string text
        boolean correct
    }
    quizAttempts {
        string _id PK
        string quiz FK
        string course FK
        string user FK
        number attempt
        string status "IN_PROGRESS or SUBMITTED"
        date startedAt
        date deadline
        date submittedAt
        number score
        number total
        date createdAt
    }
```

- **Enrollments** link users to courses, so a user's courses are the ones they're enrolled in (D12).
- **Question and Choice** are embedded in their quiz document, not collections of their own.
- **An attempt** also keeps a copy of the questions, plus its answers and results (see `quizAttempts` below).
- **`sessions`**, written by `connect-mongo`, holds the sign-in sessions and isn't shown.

### `quizzes`

| Field | Type | Default |
|---|---|---|
| `_id` | String | uuid |
| `course` | String (course id) | required |
| `title` | String | "Unnamed Quiz" |
| `description` | String (editor HTML) | "" |
| `quizType` | GRADED_QUIZ, PRACTICE_QUIZ, GRADED_SURVEY, UNGRADED_SURVEY | GRADED_QUIZ |
| `assignmentGroup` | QUIZZES, EXAMS, ASSIGNMENTS, PROJECT | QUIZZES |
| `shuffleAnswers` | Boolean | true |
| `timeLimit` | Number (minutes, 0 means none) | 20 |
| `multipleAttempts` | Boolean | false |
| `howManyAttempts` | Number | 1 |
| `showCorrectAnswers` | IMMEDIATELY, AFTER_DUE_DATE, NEVER | IMMEDIATELY |
| `accessCode` | String | "" |
| `oneQuestionAtATime` | Boolean | true |
| `webcamRequired` | Boolean | false |
| `lockQuestionsAfterAnswering` | Boolean | false |
| `dueDate`, `availableDate`, `untilDate` | Date or null | null |
| `published` | Boolean | false |
| `questions` | embedded questions | [] |

### Question (embedded in a quiz)

Questions live inside their quiz document, because a question always belongs to exactly one quiz and is always read with it. A question's `_id`, and each choice's `_id`, is a String with a uuid default. The field named `type` is declared as `{ type: String, enum: [...] }`.

| Field | Used by | Meaning |
|---|---|---|
| `type` | all | MULTIPLE_CHOICE (default), TRUE_FALSE or FILL_IN_BLANK |
| `title`, `points`, `question` | all | the title, the points (0 or more), and the question as editor HTML |
| `choices: [{ _id, text, correct }]` | multiple choice | the choices, exactly one of them correct |
| `correctAnswer` | true/false | whether the statement is true |
| `possibleAnswers: [String]` | fill in the blank | every answer that counts as correct |

### `quizAttempts`

| Field | Meaning |
|---|---|
| `_id`, `quiz`, `course`, `user` | Strings |
| `attempt` | 1, 2, ...; reserved when `start` saves the attempt in progress, and sent back by the client on submit. A submit whose number isn't the attempt still in progress (a repeat, or an old tab) gets a 409 instead of an extra attempt, and a unique index on `{ quiz, user, attempt }` stops two starts at the same moment from saving the same number twice |
| `status` | `IN_PROGRESS` from `start` until the attempt is finished, then `SUBMITTED`. Attempts without a status (older and demo ones) count as submitted, and only submitted attempts count or show |
| `startedAt`, `deadline` | when the attempt started, and when its time runs out (null without a time limit) |
| `submittedAt` | when the attempt was finished |
| `questions` | a copy of the quiz's questions when the attempt starts, so later edits never change it or its grade |
| `answers: [{ question, answer }]` | a choice id, "true" or "false", or the typed text |
| `results: [{ question, correct, points }]` | the grade of each answer, set at submit time |
| `score`, `total` | the points earned and the points possible |
| `createdAt` | when the attempt was saved, which is now its start. Responses return `submittedAt` in its place (or `createdAt` for older attempts), so `createdAt` in the API always means when it was submitted |

## JSON the client can rely on

The TypeScript shapes live in `app/(kambaz)/courses/[cid]/quizzes/types.ts`.

**General rules:**
- Dates travel as ISO strings or `null`.
- Every quiz call goes through one credentials axios instance, so the session cookie always travels. A 401 sends the user to Sign in.

**Shapes:**

| Shape | Where it comes from | What it holds |
|---|---|---|
| `Quiz` | faculty, `GET /api/quizzes/:qid` | every field above, plus `points` (the sum of the question points) and `questionCount` |
| `QuizSummary` | list items, and `GET /api/quizzes/:qid` for students | the quiz without `questions`, plus `points`, `questionCount` and `hasAccessCode` |
| `StartResponse` | `POST /api/quizzes/:qid/start` | `{ quiz, attempt, deadline, questions }` |
| `AnswersBody` | the body of `preview` | `{ answers: [{ question, answer }], accessCode? }` |
| `AttemptBody` | the body of `attempts` | `AnswersBody` plus `attempt`, the number `start` returned |
| `Attempt` | `POST /api/quizzes/:qid/attempts` (201) | the stored attempt, its question copy without the key |
| `LatestAttempt` | `GET /api/quizzes/:qid/attempts/latest` | `{ attempt, attemptsUsed, attemptsAllowed, canStart, reason, correctAnswers }` |
| `PreviewResult` | `POST /api/quizzes/:qid/preview` | `{ results, score, total, correctAnswers }` |
| `CourseScore[]` | `GET /api/courses/:cid/attempts/latest` | `[{ quiz, attempt, score, total, createdAt }]`, the caller's last attempt per quiz |
| `ApiError` | any error | `{ message }`, plus `reason` on gate errors; status 400, 401, 403, 404 or 409 |

**Notes on the shapes:**
- **`QuizSummary`:** only faculty also get `accessCode`. Students only see published quizzes.
- **`AnswersBody`:** one entry per question. If the same question appears more than once, the last answer counts.
- **`StartResponse`:**
  - `attempt` is the number this attempt will get. The client sends it back in the `AttemptBody`.
  - `deadline` is when the attempt's time runs out, as an ISO string, or `null` without a time limit. A reload or a second `start` returns the same one.
  - `questions` carry no `correct`, `correctAnswer` or `possibleAnswers`.
  - Choices are shuffled when Shuffle Answers is on.
- **`LatestAttempt`:**
  - `attempt` is null before the first try.
  - `reason` is null or a gate code from the next section, which tells the student panel why Start is off.
  - `correctAnswers` maps a question id to the answers that count as correct (multiple choice: the correct choice id; true/false: "true" or "false"; fill in the blank: the possible answers). It is null unless Show Correct Answers allows it.

## Validation (400)

The server enforces these rules, and the editor shows each one under its field.

**Quiz details:**
- The title isn't blank.
- `timeLimit` is 0 or more, and `howManyAttempts` is 1 or more.
- When both dates are set, `availableDate` isn't after `untilDate`.
- Every enum field holds a known value.

**Questions** (checked only when a request sends `questions`):
- **Every question:** a known type, a title that isn't blank, points of 0 or more, and an id that no other question in the quiz has.
- **Multiple choice:** at least 2 choices, none blank, exactly one marked correct.
- **True/false:** `correctAnswer` is true or false.
- **Fill in the blank:** at least one possible answer, none blank.

## Student gates

`start` and `attempts` check these for students. Faculty skip them when they preview, and `preview` never stores anything.

| Situation | Reply | `reason` |
|---|---|---|
| the quiz isn't published | 403 | `NOT_PUBLISHED` |
| before the Available date | 403 | `NOT_OPEN_YET` |
| after the Until date | 403 | `CLOSED` |
| all attempts used (1, or How Many Attempts when Multiple Attempts is on) | 403 | `NO_ATTEMPTS_LEFT` |
| the quiz has no questions | 400 | `NO_QUESTIONS` |
| an access code is set and the one sent differs | 403 | `WRONG_ACCESS_CODE` |
| the `attempt` sent isn't the caller's next one (a repeat, or a tab left open from an older attempt) | 409 | none |
| the attempt's deadline passed more than 30 seconds before the submit (the attempt is recorded with no answers) | 403 | `TIME_UP` |

## REST API

**Every quiz and attempt route:**
- It answers 401 when signed out.
- It answers 403 when the caller isn't enrolled in the course (an ADMIN passes), or when the caller's role can't do it.
- An unknown quiz id gives 404.

| Route | Who may call it | Owner |
|---|---|---|
| `GET /api/courses/:cid/quizzes` | members; students get published quizzes only | Arul |
| `POST /api/courses/:cid/quizzes` | faculty: creates "Unnamed Quiz" with the defaults | Arul |
| `GET /api/quizzes/:qid` | faculty get the `Quiz`; students get the `QuizSummary` of a published quiz | Arul |
| `PUT /api/quizzes/:qid` | faculty: sets only the fields sent, and checks `questions` only when sent | Arul |
| `DELETE /api/quizzes/:qid` | faculty: also deletes the quiz's attempts | Arul |
| `POST /api/quizzes/:qid/start` | members; students pass the gates, then resume their attempt in progress or start a new one with its deadline | Gautam |
| `POST /api/quizzes/:qid/attempts` | students: finish the attempt in progress with the sent `attempt` number, after the gates and the time limit, then grade, store and return | Gautam |
| `POST /api/quizzes/:qid/preview` | faculty: grade only, store nothing | Gautam |
| `GET /api/quizzes/:qid/attempts/latest` | members: the caller's own last attempt | Gautam |
| `GET /api/courses/:cid/attempts/latest` | members: the caller's own last score per quiz | Gautam |
| `POST /api/users/signup` | anyone; a role other than STUDENT or FACULTY is stored as STUDENT | Arul |
| existing course, module, assignment and user writes | faculty members of the course; user writes follow D16; deleting a course also deletes its enrollments, its quizzes and their attempts | Arul |

## Files and owners

Each of us edits only our own files. A change to the other person's file goes in a pull request that the owner reviews.

**Server** (`webdev-server`):

| Path | Owner |
|---|---|
| `Kambaz/auth.ts`: the current user, `isFaculty`, and the 401 and 403 guards | Arul |
| `index.ts`: the MongoDB session store, `QuizRoutes(app)`, the error middleware | Arul |
| `Kambaz/Quizzes/{schema,model,dao,routes,validate}.ts` | Arul |
| `Kambaz/Attempts/{schema,model,dao,grade,routes}.ts`, plus one `AttemptRoutes(app)` line in `index.ts` | Gautam |
| guards on the existing Courses, Modules, Assignments and Users routes | Arul |
| `Kambaz/Database/quizzes.json`, `quizAttempts.json` (demo data), `README.md` | Arul |

**Client** (`webdev-client`, under `app/(kambaz)/` unless the path starts with `app/` or `docs/`):

| Path | Owner |
|---|---|
| `courses/[cid]/quizzes/types.ts`, `docs/DESIGN.md` | Arul |
| `account/roles.ts`, the role select on Sign up | Arul |
| `store/quizzesStore.ts`, `store/quizEditorStore.ts` | Arul |
| `courses/[cid]/quizzes/client.ts` (the shared credentials instance and the quiz calls) | Arul |
| `courses/[cid]/quizzes/layout.tsx`, `RichTextEditor.tsx`, `SafeHtml.tsx`, the Breadcrumb change | Arul |
| `quizzes/page.tsx` (Quiz List), `availability.ts`, `dates.ts` | Arul |
| `quizzes/[qid]/page.tsx` (Quiz Details), `quizzes/[qid]/edit/*` and `quizzes/questions/*` (the editor, both tabs and the three question editors), `fields.tsx`, `labels.ts`, `validation.ts` | Arul |
| `quizzes/attemptsClient.ts`, `QuizRunner.tsx`, `AnswerInput.tsx` | Gautam |
| `quizzes/[qid]/take/*`, `quizzes/[qid]/preview/*`, `quizzes/[qid]/results/*` | Gautam |
| `quizzes/StudentQuizPanel.tsx`, `quizzes/QuizScore.tsx` | Gautam |
| Dashboard, Modules, Home, Assignments, Profile and People changes for roles | Arul |
| `courses/[cid]/layout.tsx` (the course header), and the placeholder pages `calendar/`, `inbox/`, `history/` and `courses/[cid]/announcements/` | Arul |
| `app/page.tsx` (the landing page) and the tab title in `app/layout.tsx` | Gautam |
| `docs/USER-GUIDE.md`, the client README | Gautam |

## Roles and permissions

- **Faculty** means FACULTY, TA or ADMIN. **Students** are STUDENT and USER.
- Sign up offers Student (the default) and Faculty.
- One `isFaculty` helper on each side keeps the rule identical.
- The UI hides what a role can't do, and the API refuses it anyway.

| Action | Student | Faculty |
|---|---|---|
| Quiz list | published quizzes, with their last score | all quizzes, the publish icon, the menu, + Quiz |
| Create, edit, publish or delete a quiz | no (hidden, and the API answers 403) | yes |
| Quiz Details | facts, attempts, last score, Start | every property, Preview, Edit |
| Take a quiz | when the gates pass | Preview only, nothing stored |
| Results | their own last attempt | their own preview result |
| Edit course content (Dashboard, Modules, Assignments) | no | in their own courses |
| Enroll | themselves, from Browse courses | creating a course enrolls its creator |

## Design decisions

Where the spec is silent or unclear, these are our choices.

1. **Roles:** as above. Sign up stores any other role as STUDENT.
2. **Creating and editing:**
    - + Quiz creates "Unnamed Quiz" with the spec's defaults and opens the Details editor, an option the spec allows.
    - The quiz menu's Edit opens the Quiz Details screen, as the spec says.
3. **Availability, the line under each title:**
    - "Closed" after the Until date. The spec says "after Available Date", which would contradict "Available", so we read it as the Until date.
    - "Available" between the Available and Until dates.
    - "Not available until <date>" before the Available date.
    - A blank date means no limit on that side.
4. **Gates:** the server decides when a student may start. The student panel shows the server's `canStart` and `reason`, so the rules are written once.
5. **Points:** a quiz's points are the sum of its question points: computed on each read, never stored, and shown read-only.
6. **The editor:**
    - It keeps one draft for both tabs.
    - New Question opens a multiple-choice question at the bottom, in edit mode. It joins the draft only when Update Question passes the same checks as the server.
    - Cancel restores an existing question, and removes one that was never updated.
    - Save and Save & Publish are disabled while any question is open. Save stores the draft without changing whether the quiz is published, so a new quiz stays unpublished, and opens Quiz Details; Save & Publish publishes it and opens the List. Cancel discards the draft and opens the List.
7. **Grading** happens on the server, and students never receive the answer key before submitting. Fill-in-the-blank answers are compared trimmed and case-insensitive, and a blank answer is wrong.
8. **Attempts:**
    - An attempt keeps a copy of the questions, the answers, each answer's mark and the score.
    - It can't be changed after submitting.
    - Students see only their last attempt.
9. **Show Correct Answers:** Immediately (the default), After due date, or Never. With After due date and no due date set, correct answers show immediately, because there's no date left to wait for. The ✓ and ✗ marks always show.
10. **Other settings:**
    - **One Question at a Time:** Next and Previous buttons plus a numbered question list.
    - **Shuffle Answers:** shuffles multiple-choice choices.
    - **Lock Questions After Answering:** turns off going back.
    - **Time Limit:** a countdown at the top of the quiz that submits at zero. The server keeps the deadline with the attempt, so a reload, a sign-out or another browser doesn't reset it. A submit more than 30 seconds late is refused with `TIME_UP`, and an attempt left past its deadline counts with no answers (score 0). A timed attempt's deadline is capped at the Until date, and a submit up to 30 seconds after the Until date still counts for an attempt that started before it. Preview always counts down from the full time limit, even after the Until date, and nothing is stored.
    - **Webcam Required:** stored and shown only.
11. **Dates:** stored as Dates and edited with `datetime-local`. The client sends them as ISO strings, because the server runs in UTC and would read a bare local time five hours off. They're shown in the viewer's local time.
12. **Courses per user:**
    - Courses connect to users through enrollments, and creating a course enrolls its creator.
    - Students see only their enrolled courses, and use Browse courses to enroll.
    - Faculty edit only their own courses.
    - Deleting a course also deletes its enrollments, its quizzes and their attempts.
    - The Dashboard sends signed-out visitors to Sign in.
13. **Labels only:** quiz type and assignment group are stored and shown, but don't change grading.
14. **Separate project data:** a separate MongoDB database, served by its own server deployment, so the graded assignment deployments stay untouched.
15. **Landing page:** `/` is a static page with no server calls, so it shows at once even while the free server is waking up.
16. **User writes:**
    - Nobody but an ADMIN changes their own role, and only an ADMIN creates, promotes to or edits an ADMIN.
    - Faculty keep People's create, edit and delete for everyone else.
    - A password changes only by its owner or an ADMIN.
17. **Sessions:** stored in MongoDB, so a server restart or a sleeping free instance doesn't sign anyone out.
18. **Rich text:**
    - Descriptions and questions are written in Quill (`react-quill-new`), loaded only in the browser.
    - Every stored HTML string is cleaned with DOMPurify before it is shown.
    - That cleaning also covers a low-severity advisory npm reports for Quill's HTML export, so we keep the current editor instead of downgrading it.

## Deployment

| Piece | Service | Address | Settings |
|---|---|---|---|
| Client | Vercel, which builds every push to `project` | [webdev-client-git-project-arul-agarwals-projects.vercel.app](https://webdev-client-git-project-arul-agarwals-projects.vercel.app) | `NEXT_PUBLIC_HTTP_SERVER` is the API's address, set for the `project` branch. It's fixed at build time, so changing it needs a redeploy |
| API | a free Render web service, which deploys every push to `project` | [webdev-server-project-mqrj.onrender.com](https://webdev-server-project-mqrj.onrender.com) | build `npm install`, start `npm start`; `DATABASE_CONNECTION_STRING` (the Atlas address), `CLIENT_URL` (the client's address), `SERVER_ENV=production` and `SESSION_SECRET` |
| Database | MongoDB Atlas | database `kambaz-project` | loaded from the server's `Kambaz/Database/*.json` with `mongoimport --jsonArray` |

- **Render's free tier sleeps** after about 15 minutes without traffic, and the next request takes up to a minute while it wakes. Sessions live in MongoDB, so a sleep or a redeploy signs nobody out.
- **Use Chrome or Firefox in a normal window.** The session cookie travels from the client's site to the API's site, and Safari and private windows block such cookies.
- **Running it locally:** the server README covers both apps.

## Branches

- **`project`** in both repos is the project's integration branch and the graded branch. Changes reach it through pull requests that the other teammate reviews and approves, apart from the exceptions under Contributions.
- **`quiz/<area>`** is one short branch per task. It opens a pull request into `project`, the other person reviews it, and then it's merged.
- **`main`** holds Arul's individual course assignments, each graded from its own frozen branch (`ch6` for the last one). `project` is merged into `main` for the hand-in, with a merge commit that keeps its history, so the repository's front page shows the project too.

## Contributions

Each pull request into `project` names its author, and the other person reviewed and approved it before it merged, with these exceptions:
- Arul merged five pull requests with the repository's admin bypass before a review: the A6 sync (client #17 and server #11), the course header and placeholder pages (client #18), and the final docs corrections (client #19 and server #12).
- One follow-up commit to the contract (`7a1ac21`, with Gautam's two review points on client #1) went straight to `project` after #1 had merged.

**Arul Agarwal** (faculty side and platform):
- this document and the shared types in `types.ts`
- **server:**
  - the role guards in `auth.ts`, roles on sign-up, and sessions in MongoDB
  - the quizzes API and its validation
  - the guards on courses, modules, assignments, enrollments and users
  - deleting a quiz's attempts with it, and a course's quizzes and attempts with the course
  - the demo data and the server README
- **client:**
  - the role select on Sign up, the quiz client and stores, the rich-text editor and safe HTML
  - the Quiz List, Quiz Details for faculty, and the quiz editor (the Details and Questions tabs and the three question editors)
  - courses per user: the Dashboard, plus role-aware controls on Modules, Home, Assignments, Profile and People

**Gautam Mahajan** (student side):
- **server:**
  - the attempts model and grading
  - the attempt routes: start, submit, preview, the latest attempt, and a course's scores
  - the time limit, kept and enforced on the server
- **client:**
  - the attempts client, and taking a quiz (the runner and the answer inputs)
  - Preview and Results, the student panel on Quiz Details, and the score on the list
  - the countdown timer with auto-submit
  - the landing page, the user guide and the client README
