import Link from "next/link";
import "./(kambaz)/kambaz.css";
const LINKS = [
  {
    id: "wd-landing-client-repo",
    label: "Client repository (webdev-client, project branch)",
    href: "https://github.com/arulagarwal/webdev-client/tree/project",
  },
  {
    id: "wd-landing-server-repo",
    label: "Server repository (webdev-server, project branch)",
    href: "https://github.com/arulagarwal/webdev-server/tree/project",
  },
  {
    id: "wd-landing-api",
    label: "Live API on Render",
    href: "https://webdev-server-project-mqrj.onrender.com",
  },
  {
    id: "wd-landing-design",
    label: "Design document",
    href: "https://github.com/arulagarwal/webdev-client/blob/project/docs/DESIGN.md",
  },
  {
    id: "wd-landing-guide",
    label: "User guide",
    href: "https://github.com/arulagarwal/webdev-client/blob/project/docs/USER-GUIDE.md",
  },
];
const TEAM = [
  { name: "Arul Agarwal", section: "CS 5610-02" },
  { name: "Gautam Mahajan", section: "CS 5610-02" },
];
const ACCOUNTS = [
  {
    username: "nick_fury",
    password: "fury123",
    role: "Faculty in RS101 and RS103",
  },
  {
    username: "iron_man",
    password: "stark123",
    role: "Student in RS101, with a score already on one quiz",
  },
];
export default function Landing() {
  return (
    <main
      id="wd-landing"
      className="mx-auto max-w-2xl px-6 py-12 font-sans text-neutral-900"
    >
      <h1 className="mt-0 mb-2 text-4xl font-bold text-red-600">Kambaz Quizzes</h1>
      <p className="mt-0 mb-8 text-lg text-neutral-700">
        Canvas-style quizzes in Kambaz: faculty write, preview and publish quizzes
        with multiple-choice, true/false and fill-in-the-blank questions, and
        students take them and see their scores.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          id="wd-landing-open-kambaz"
          href="/dashboard"
          className="inline-block rounded bg-red-600 px-5 py-3 font-medium text-white no-underline"
        >
          Open Kambaz
        </Link>
        <Link
          id="wd-landing-labs"
          href="/labs"
          className="inline-block rounded border border-neutral-300 bg-neutral-100 px-5 py-3 font-medium text-neutral-900 no-underline"
        >
          Labs
        </Link>
      </div>
      <section
        id="wd-landing-before"
        className="mt-6 mb-10 rounded border border-yellow-300 bg-yellow-50 p-4"
      >
        <h2 className="mt-0 mb-2 text-lg font-semibold">Before you start</h2>
        <ul className="m-0 list-disc ps-5 text-neutral-800">
          <li className="mb-1">
            Use Chrome or Firefox in a normal window. The API runs on another site,
            so Safari and private windows block the sign-in cookie and the sign-in
            won&apos;t stick.
          </li>
          <li>
            The server sleeps when idle, so the first sign-in can take up to a minute.
          </li>
        </ul>
      </section>
      <section id="wd-landing-accounts" className="mb-10">
        <h2 className="mt-0 mb-3 text-xl font-semibold">Demo accounts</h2>
        <ul className="m-0 list-none p-0">
          {ACCOUNTS.map((account) => (
            <li key={account.username} className="mb-2">
              <code className="rounded bg-neutral-100 px-1">{account.username}</code>
              {" / "}
              <code className="rounded bg-neutral-100 px-1">{account.password}</code>
              {": "}
              {account.role}
            </li>
          ))}
        </ul>
        <p className="mt-2 mb-0 text-sm text-neutral-600">
          The demo quizzes in RS101 cover every state: closed, open, open with an
          access code, not open yet, and unpublished. Nozzle Design Checkpoint needs
          the access code <code className="rounded bg-neutral-100 px-1">NOZZLE</code>{" "}
          (faculty see it on its Quiz Details). Other accounts are in the
          server&apos;s Kambaz/Database/users.json.
        </p>
      </section>
      <section id="wd-landing-try" className="mb-10">
        <h2 className="mt-0 mb-3 text-xl font-semibold">Try it from scratch</h2>
        <h3 className="mt-0 mb-1 text-base font-semibold">As faculty</h3>
        <ol className="mt-0 mb-4 ps-5">
          <li>Sign up and choose Faculty.</li>
          <li>On the Dashboard, add a course.</li>
          <li>Open the course, go to Quizzes, and click + Quiz.</li>
        </ol>
        <h3 className="mt-0 mb-1 text-base font-semibold">As a student</h3>
        <ol className="mt-0 mb-0 ps-5">
          <li>Sign up and choose Student.</li>
          <li>
            On the Dashboard, click Browse courses and enroll in a course, such as
            RS101 Rocket Propulsion.
          </li>
          <li>Open the course, go to Quizzes, and take a published quiz.</li>
        </ol>
      </section>
      <section id="wd-landing-team" className="mb-10">
        <h2 className="mt-0 mb-3 text-xl font-semibold">Team</h2>
        <ul className="m-0 list-none p-0">
          {TEAM.map((member) => (
            <li key={member.name} className="mb-1">
              <span className="font-medium">{member.name}</span>, {member.section}
            </li>
          ))}
        </ul>
      </section>
      <section id="wd-landing-links">
        <h2 className="mt-0 mb-3 text-xl font-semibold">Project links</h2>
        <ul className="m-0 list-none p-0">
          {LINKS.map((link) => (
            <li key={link.id} className="mb-2">
              <a
                id={link.id}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="text-blue-700 underline"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}