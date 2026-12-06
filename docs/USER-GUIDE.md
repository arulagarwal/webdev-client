# Kambaz Quizzes: user guide

Kambaz Quizzes adds a Quizzes section to every course in Kambaz. Faculty write, preview and publish quizzes; students take them within their attempts and see their scores. This guide walks through both sides.

- **Live app:** [webdev-client-git-project-arul-agarwals-projects.vercel.app](https://webdev-client-git-project-arul-agarwals-projects.vercel.app)
- **Design and rules:** [DESIGN.md](DESIGN.md)

![The landing page](images/landing.png)

## Before you start

- **Use Chrome or Firefox in a normal window.** The API runs on another site, so Safari and private windows block the sign-in cookie, and the sign-in won't stick.
- **The server sleeps when idle.** The first sign-in after a quiet spell can take up to a minute.
- **Demo accounts:**
  - `nick_fury` / `fury123`: faculty in RS101 and RS103
  - `iron_man` / `stark123`: student in RS101, with a score already on one quiz

## Signing up and signing in

1. On the landing page, click **Open Kambaz**. Signed out, you land on **Sign in**.
2. To make a new account, click **Sign up**, enter a username and password, and choose **Student** or **Faculty**.
3. After signing in, the **Dashboard** shows your courses.

**Faculty** (including TAs) create and edit quizzes in their courses. **Students** see the published quizzes of the courses they're enrolled in, take them, and see their scores.

## For faculty

### Your courses

The Dashboard shows the courses you created or were added to. To add one, fill in the **New Course** form at the top and click **Add**. You're enrolled in it automatically.

### The quiz list

Open a course and click **Quizzes** in the course menu.

![The quiz list as faculty](images/faculty-quiz-list.png)

- **+ Quiz** creates "Unnamed Quiz" with the default settings and opens its editor.
- Each row shows the quiz's availability (**Closed**, **Available**, or **Not available until** a date), its due date, its points and its number of questions.
- **🚫 / ✅** shows whether the quiz is published. Click it to publish or unpublish. New quizzes start unpublished, and students only see published ones.
- **⋮** opens the menu: **Edit** (opens Quiz Details), **Delete** (asks first), **Publish/Unpublish**, and **Sort** by name, due date or available date.
- Clicking a title opens **Quiz Details**.

### Editing a quiz: the Details tab

![The Details tab](images/faculty-details-editor.png)

- **Title**, and a **Description** with a rich-text editor.
- **Quiz Type** and **Assignment Group** (labels only; they don't change grading).
- **Points** is the sum of the question points, and can't be typed.
- **Shuffle Answers**, **Time Limit** (students see a countdown; 0 means no limit), **Multiple Attempts** with **How Many Attempts**, **Show Correct Answers** (Immediately, After due date, or Never), **Access Code**, **One Question at a Time**, **Webcam Required**, and **Lock Questions After Answering**.
- **Due**, **Available from** and **Until** dates. A blank date means no limit on that side.

Errors show under each field, and saving stays off until they're fixed.

### Editing a quiz: the Questions tab

![The Questions tab](images/faculty-questions-editor.png)

- **New Question** adds a multiple-choice question at the bottom, ready to edit. Use **Type** to switch it to **True/False** or **Fill in the Blank**.
- Every question has a **Title**, **Points** and the **Question** text (rich text).
  - **Multiple choice:** add or remove choices, and select the one correct choice.
  - **True/false:** select whether True or False is correct.
  - **Fill in the blank:** list every answer that counts as correct. Students' answers are compared ignoring case and spaces at either end.
- **Update Question** saves the question into the quiz, after the same checks the server makes. **Cancel** discards your changes (a new question that was never updated disappears).
- On a saved question, **Edit** reopens it, and **Delete** removes it after asking.
- The total points show at the top.

### Saving

- **Save** saves your changes and opens Quiz Details. It doesn't change whether the quiz is published, so a new quiz stays unpublished.
- **Save & Publish** publishes it and opens the quiz list.
- **Cancel** discards everything since the last save and opens the quiz list.

Save is turned off while a question is still open; update or cancel it first.

### Quiz Details

![Quiz Details as faculty](images/faculty-quiz-details.png)

A summary of every setting and the dates, with **Preview** and **Edit**.

### Preview

**Preview** shows the quiz as students see it (the same shuffling, one-at-a-time and lock settings, and a countdown from the full time limit), without asking for the access code. A banner reminds you that **nothing is saved**.

![A preview result](images/faculty-preview-result.png)

After **Submit Preview** (or when the countdown reaches zero), you see the score and every question marked with a **green ✓** or **red ✗**, your answer, and the correct answer. **Preview Again** starts a fresh run, and **Edit Quiz** opens the Questions tab.

## For students

### Enrolling in a course

A new student's Dashboard is empty. Click **Browse courses**, then **Enroll** on the course you want, and click **Back to My Courses**. The course now shows on your Dashboard.

![Browsing courses](images/student-browse-courses.png)

### The quiz list

Open the course and click **Quizzes**. You see the published quizzes, with their availability, due date, points and number of questions, and your **Score** from your last attempt on each quiz you've taken.

![The quiz list as a student](images/student-quiz-list.png)

### Quiz Details

Click a quiz to see its due date, points, number of questions and time limit, plus a panel with:

- **Attempts:** how many you've used, out of how many you're allowed
- **Last score**, when you submitted it, and **View Results**
- **Start Quiz** (or **Take Again**) when you can start, or the reason you can't: not open yet, closed, all attempts used, or no questions yet

![Quiz Details as a student](images/student-quiz-details.png)

### Taking a quiz

1. If the quiz has an **access code**, enter the one your instructor gave you and click **Begin**.
2. If the quiz has a **time limit**, a **Time remaining** bar stays at the top while you work, and turns red in the last minute. Reloading the page or switching browsers doesn't reset it. At **0:00** your answers are submitted automatically.
3. Answer the questions. Your selected answer is highlighted.
   - **One question at a time:** use **Next**, **Previous** and the numbered list on the side.
   - **All at once:** every question is on one page.
   - **Locked questions:** there's no going back. Use **Next** to move on.
4. Click **Submit Quiz**. You're asked to confirm, and warned about any question you left blank. **Submitted answers can't be changed.**

![Taking a quiz](images/student-take-quiz.png)

### Results

After submitting, you see your **last attempt**: the attempt number, when you submitted it, your score, and each question marked with a **green ✓** or **red ✗** and your answer. If time ran out, a note says your answers were submitted automatically.

![Results](images/student-results.png)

- **Correct answers** show when the quiz allows it: right away, after the due date (with a note saying when), or never.
- **Take Again** shows while you have attempts left. Only your last attempt is shown.

## Rules at a glance

- **Availability:** "Not available until" before the Available date, "Available" between Available and Until, and "Closed" after Until.
- **Attempts:** one, unless Multiple Attempts is on; then up to How Many Attempts. An attempt counts once you start it: if you leave and come back after its time ran out, it's recorded with no answers.
- **Time limit:** the clock starts when you start the quiz and keeps running if you reload or leave. A timed attempt also ends at the quiz's Until date.
- **Grading:** multiple choice and true/false must match exactly; fill in the blank ignores case and spaces at either end, and a blank answer is wrong. A quiz's points are the sum of its question points.
- **Each student's answers are separate**, and grading happens on the server.

## If something goes wrong

- **The sign-in doesn't stick:** use Chrome or Firefox in a normal window, not Safari or a private window.
- **A page is slow the first time:** the server is waking up; wait up to a minute.
- **"Can't reach the server":** check your connection and try again. On a quiz, your answers stay on the page, so you can submit again.
- **"Time is up for this attempt":** the submit arrived more than 30 seconds after the time limit, so the attempt was recorded with no answers.
- **Start Quiz is missing:** the panel on Quiz Details says why (not open yet, closed, or all attempts used).
