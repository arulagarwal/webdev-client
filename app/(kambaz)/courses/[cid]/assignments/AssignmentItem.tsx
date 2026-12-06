import Link from "next/link";
import { FaFileAlt, FaTrash } from "react-icons/fa";

export default function AssignmentItem({
  cid, aid, title, details, onDelete, canEdit,
}: {
  cid: string;
  aid: string;
  title: string;
  details: string;
  onDelete: () => void;
  canEdit: boolean;
}) {
  return (
    <li className="wd-assignment-list-item mb-3 flex gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3">
      <FaFileAlt className="mt-1 shrink-0 text-xl text-green-700" />
      <div>
        {canEdit ? (
          <Link
            href={`/courses/${cid}/assignments/${aid}`}
            className="wd-assignment-link font-semibold text-neutral-900 no-underline"
          >
            {title}
          </Link>
        ) : (
          <span className="wd-assignment-title font-semibold text-neutral-900">
            {title}
          </span>
        )}
        <div className="mt-1 text-sm text-neutral-600">{details}</div>
      </div>
      {canEdit && (
        <FaTrash
          className="wd-delete-assignment ms-auto mt-1 shrink-0 cursor-pointer text-red-600"
          onClick={onDelete}
          title="Delete assignment"
        />
      )}
    </li>
  );
}
