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
      <Link
        id="wd-landing-open-kambaz"
        href="/account/signin"
        className="inline-block rounded bg-red-600 px-5 py-3 font-medium text-white no-underline"
      >
        Open Kambaz
      </Link>
      <p className="mt-3 mb-10 text-sm text-neutral-600">
        The server sleeps when idle, so the first sign-in can take up to a minute.
      </p>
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