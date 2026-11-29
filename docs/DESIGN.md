# Kambaz Quizzes: Design

Kambaz Quizzes adds a quizzes section to every course in Kambaz, the course's learning management system. Faculty create quizzes, write multiple-choice, true/false and fill-in-the-blank questions, preview them, and publish them. Students take published quizzes within the allowed attempts, and later see their score and their last answers.

- **Team:** Arul Agarwal and Gautam Mahajan, CS 5610-02.
- **Stack:** Next.js and React with Zustand and Tailwind on the client, Node and Express on the server, and MongoDB through Mongoose.
- **Spec:** [Kambaz Quizzes requirements](https://kambaz.dev/2026/fall/webdev/project/quizzes).

This first version holds the contract both of us build against. It changes only through a pull request that both of us approve. The architecture, deployment and contributions sections follow later.

## Goals

1. Faculty can create, edit, preview, publish and delete quizzes in their own courses.
2. Students can see the published quizzes of the courses they're enrolled in, take each one within its attempt limit, and review their last attempt.
3. The server enforces every rule: who may see a quiz, who may change it, when a student may start it, and how it is graded.
4. All data persists in MongoDB, so a reload, a sign-out or a server restart loses nothing.

## Data model

Every collection follows the course's Chapter 6 pattern:
- `_id` is a String filled with a uuid
- each collection is named explicitly
- `timestamps: true`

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
| `attempt` | 1, 2, ...; the client sends the number `start` gave it, and a unique index on `{ quiz, user, attempt }` turns a repeat submit into a 409 instead of an extra attempt |
| `questions` | a copy of the quiz's questions at submit time, so later edits never change an old result |
| `answers: [{ question, answer }]` | a choice id, "true" or "false", or the typed text |
| `results: [{ question, correct, points }]` | the grade of each answer, set at submit time |
| `score`, `total` | the points earned and the points possible |
| `createdAt` | when the attempt was submitted |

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
| `StartResponse` | `POST /api/quizzes/:qid/start` | `{ quiz, attempt, questions }` |
| `AnswersBody` | the body of `preview` | `{ answers: [{ question, answer }], accessCode? }` |
| `AttemptBody` | the body of `attempts` | `AnswersBody` plus `attempt`, the number `start` returned |
| `Attempt` | `POST /api/quizzes/:qid/attempts` (201) | the stored attempt, its question copy without the key |
| `LatestAttempt` | `GET /api/quizzes/:qid/attempts/latest` | `{ attempt, attemptsUsed, attemptsAllowed, canStart, reason, correctAnswers }` |
| `PreviewResult` | `POST /api/quizzes/:qid/preview` | `{ results, score, total, correctAnswers }` |
| `CourseScore[]` | `GET /api/courses/:cid/attempts/latest` | `[{ quiz, attempt, score, total, createdAt }]`, the caller's last attempt per quiz |
| `ApiError` | any error | `{ message }`, plus `reason` on gate errors; status 400, 401, 403, 404 or 409 |

**Notes on the shapes:**
- **`QuizSummary`:** only faculty also get `accessCode`. Students only see published quizzes.
- **`StartResponse`:**
  - `attempt` is the number this attempt will get. The client sends it back in the `AttemptBody`.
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
| the `attempt` sent isn't the caller's next one (a repeat or late submit) | 409 | none |

## REST API

**Everywhere:**
- Every route answers 401 when signed out.
- It answers 403 when the caller isn't enrolled in the course (an ADMIN passes), or when the caller's role can't do it.
- An unknown id gives 404.

| Route | Who may call it | Owner |
|---|---|---|
| `GET /api/courses/:cid/quizzes` | members; students get published quizzes only | Arul |
| `POST /api/courses/:cid/quizzes` | faculty: creates "Unnamed Quiz" with the defaults | Arul |
| `GET /api/quizzes/:qid` | faculty get the `Quiz`; students get the `QuizSummary` of a published quiz | Arul |
| `PUT /api/quizzes/:qid` | faculty: sets only the fields sent, and checks `questions` only when sent | Arul |
| `DELETE /api/quizzes/:qid` | faculty: also deletes the quiz's attempts | Arul |
| `POST /api/quizzes/:qid/copy` | faculty of both courses (optional) | Arul |
| `POST /api/quizzes/:qid/start` | members; students pass the gates | Gautam |
| `POST /api/quizzes/:qid/attempts` | students: the gates again, then grade, store under the sent `attempt` number, and return | Gautam |
| `POST /api/quizzes/:qid/preview` | faculty: grade only, store nothing | Gautam |
| `GET /api/quizzes/:qid/attempts/latest` | members: the caller's own last attempt | Gautam |
| `GET /api/courses/:cid/attempts/latest` | members: the caller's own last score per quiz | Gautam |
| `POST /api/users/signup` | anyone; a role other than STUDENT or FACULTY is stored as STUDENT | Arul |
| existing course, module, assignment and user writes | faculty members of the course; user writes follow D16 | Arul |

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
| `Kambaz/Database/quizzes.json`, `quizAttempts.json` (demo data) | Arul |

**Client** (`webdev-client`, under `app/(kambaz)/` unless the path starts with `app/` or `docs/`):

| Path | Owner |
|---|---|
| `courses/[cid]/quizzes/types.ts`, `docs/DESIGN.md` | Arul |
| `account/roles.ts`, the role select on Sign up | Arul |
| `store/quizzesStore.ts`, `store/quizEditorStore.ts` | Arul |
| `courses/[cid]/quizzes/client.ts` (the shared credentials instance and the quiz calls) | Arul |
| `courses/[cid]/quizzes/layout.tsx`, `RichTextEditor.tsx`, `SafeHtml.tsx`, the Breadcrumb change | Arul |
| `quizzes/page.tsx` (Quiz List), `availability.ts`, `dates.ts` | Arul |
| `quizzes/[qid]/page.tsx` (Quiz Details), `quizzes/[qid]/edit/*` (the editor, both tabs and the three question editors) | Arul |
| `quizzes/attemptsClient.ts`, `QuizRunner.tsx`, `AnswerInput.tsx` | Gautam |
| `quizzes/[qid]/take/*`, `quizzes/[qid]/preview/*`, `quizzes/[qid]/results/*` | Gautam |
| `quizzes/StudentQuizPanel.tsx`, `quizzes/QuizScore.tsx` | Gautam |
| Dashboard, Modules, Home, Assignments, Profile and People changes for roles | Arul |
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
    - Save and Save & Publish are disabled while any question is open. Save keeps the quiz unpublished and opens Quiz Details; Save & Publish publishes it and opens the List. Cancel discards the draft and opens the List.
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
    - **Time Limit:** a countdown that submits at zero (a stretch goal).
    - **Webcam Required:** stored and shown only.
11. **Dates:** stored as Dates and edited with `datetime-local`. The client sends them as ISO strings, because the server runs in UTC and would read a bare local time five hours off. They're shown in the viewer's local time.
12. **Courses per user:**
    - Courses connect to users through enrollments, and creating a course enrolls its creator.
    - Students see only their enrolled courses, and use Browse courses to enroll.
    - Faculty edit only their own courses.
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
