const FACULTY_ROLES = ["FACULTY", "TA", "ADMIN"];

export const isFaculty = (user: { role: string } | null | undefined) =>
  !!user && FACULTY_ROLES.includes(user.role);
