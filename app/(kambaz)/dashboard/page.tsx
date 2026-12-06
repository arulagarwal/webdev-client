"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import { isFaculty } from "../account/roles";
import * as client from "../courses/client";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [browsing, setBrowsing] = useState(false);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const { currentUser } = useAccountContext();
  const router = useRouter();
  const faculty = isFaculty(currentUser);

  useEffect(() => {
    if (!currentUser) {
      router.replace("/account/signin");
      return;
    }
    let ignore = false;
    const load = async () => {
      const mine = await client.findMyCourses();
      if (!ignore) {
        setCourses(mine);
        setLoadedFor(currentUser._id);
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [currentUser, router, setCourses]);

  if (!currentUser) return null;

  const refresh = async () => {
    setCourses(await client.findMyCourses());
  };

  const openBrowse = async () => {
    setAllCourses(await client.fetchAllCourses());
    setBrowsing(true);
  };

  const onAddCourse = async () => {
    await client.createCourse(course);
    await refresh();
  };

  const onUpdateCourse = async () => {
    await client.updateCourse(course);
    await refresh();
  };

  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await refresh();
  };

  const loaded = loadedFor === currentUser._id;
  const enrolledIds = courses.map((c) => c._id);
  const shown = browsing ? allCourses : courses;

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      {faculty && (
        <>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>
          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) => setCourse({ ...course, name: e.target.value })}
            id="wd-course-name"
          />
          <textarea
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) =>
              setCourse({ ...course, description: e.target.value })
            }
            id="wd-course-description"
          />
          <hr />
        </>
      )}
      {!faculty && (
        <div className="my-3">
          <button
            type="button"
            id="wd-browse-courses"
            onClick={browsing ? () => setBrowsing(false) : openBrowse}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            {browsing ? "Back to My Courses" : "Browse courses"}
          </button>
        </div>
      )}
      <h2 id="wd-dashboard-published">
        {browsing ? "All Courses" : "My Courses"} ({shown.length})
      </h2>
      <hr />
      {loaded && !browsing && courses.length === 0 && (
        <p
          id="wd-dashboard-empty"
          className="mb-4 rounded border border-neutral-300 p-4 text-neutral-600"
        >
          {faculty
            ? "You have no courses yet. Add one with the New Course form above."
            : "You are not enrolled in any courses yet. Click Browse courses to find one and enroll."}
        </p>
      )}
      {loaded && (
        <div
          id="wd-dashboard-courses"
          className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          {shown.map((c) => (
            <CourseCard
              key={c._id}
              course={c}
              enrolled={enrolledIds.includes(c._id)}
              browsing={browsing}
              faculty={faculty}
              onChange={refresh}
              onEdit={() => setCourse(c)}
              onDelete={() => onDeleteCourse(c._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
