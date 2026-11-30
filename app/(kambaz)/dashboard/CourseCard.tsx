import Link from "next/link";
import Image from "next/image";
import * as coursesClient from "../courses/client";
import { useAccountContext } from "../account/AccountContext";
import type { Course } from "../store/coursesStore";

const DEFAULT_IMAGE = "/images/reactjs.jpg";

export default function CourseCard({
  course,
  enrolled,
  browsing,
  faculty,
  onChange,
  onEdit,
  onDelete,
}: {
  course: Course;
  enrolled: boolean;
  browsing: boolean;
  faculty: boolean;
  onChange: () => Promise<void>;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { currentUser } = useAccountContext();
  const linked = !browsing || enrolled;

  const toggleEnrollment = async () => {
    if (!currentUser) return;
    if (enrolled) {
      await coursesClient.unenrollFromCourse(currentUser._id, course._id);
    } else {
      await coursesClient.enrollIntoCourse(currentUser._id, course._id);
    }
    await onChange();
  };

  const body = (
    <>
      <Image
        src={course.image || DEFAULT_IMAGE}
        width={300}
        height={160}
        alt={course.name}
        className="h-40 w-full object-cover"
      />
      <div className="p-4">
        <h5 className={
          "wd-dashboard-course-title m-0 mb-2 truncate " +
          "text-lg font-semibold whitespace-nowrap"
        }>
          {course.name}
        </h5>
        <p className={
          "wd-dashboard-course-description m-0 mb-3 h-[100px] " +
          "overflow-hidden text-sm text-neutral-600"
        }>
          {course.description}
        </p>
        {linked && (
          <button
            type="button"
            className={
              "me-2 inline-flex items-center justify-center rounded " +
              "bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            }
          >
            Go
          </button>
        )}
        {faculty && !browsing && (
          <>
            <button
              type="button"
              id="wd-edit-course-click"
              className={
                "me-2 inline-flex items-center justify-center rounded " +
                "bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              }
              onClick={(event) => {
                event.preventDefault();
                onEdit();
              }}
            >
              Edit
            </button>
            <button
              type="button"
              id="wd-delete-course-click"
              className={
                "me-2 inline-flex items-center justify-center rounded " +
                "bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
              }
              onClick={(event) => {
                event.preventDefault();
                onDelete();
              }}
            >
              Delete
            </button>
          </>
        )}
        {browsing && (
          <button
            type="button"
            id="wd-enrollment-click"
            className={
              "inline-flex items-center justify-center rounded " +
              "px-3 py-1.5 text-sm font-medium text-white " +
              (enrolled ? "bg-red-600" : "bg-green-600")
            }
            onClick={(event) => {
              event.preventDefault();
              toggleEnrollment();
            }}
          >
            {enrolled ? "Unenroll" : "Enroll"}
          </button>
        )}
      </div>
    </>
  );

  return (
    <div className={
      "wd-dashboard-course w-[300px] max-w-full overflow-hidden " +
      "rounded-lg border border-neutral-200 bg-white shadow-sm"
    }>
      {linked ? (
        <Link
          href={`/courses/${course._id}/home`}
          className="wd-dashboard-course-link block text-neutral-900 no-underline"
        >
          {body}
        </Link>
      ) : (
        <div className="block text-neutral-900">{body}</div>
      )}
    </div>
  );
}
