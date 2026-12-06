"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaUserCircle } from "react-icons/fa";
import { FaPencil } from "react-icons/fa6";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";
import type { User } from "../../../account/users/page";
import { useAccountContext } from "../../../account/AccountContext";

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const { currentUser } = useAccountContext();
  const admin = currentUser?.role === "ADMIN";
  const [user, setUser] = useState<Partial<User>>({});
  const locked = user.role === "ADMIN" && !admin;
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);

  const fetchUser = async () => {
    if (!uid) return;
    const next = await client.findUserById(uid);
    setUser(next ?? {});
    setName(`${next?.firstName ?? ""} ${next?.lastName ?? ""}`.trim());
  };
  useEffect(() => { if (uid) void fetchUser(); }, [uid]);
  if (!uid) return null;

  const saveUser = async () => {
    const [firstName, ...rest] = name.split(" ");
    const lastName = rest.join(" ") || user.lastName;
    const updatedUser = { ...user, firstName, lastName, _id: uid };
    await client.updateUser(updatedUser);
    setUser(updatedUser);
    setEditing(false);
    onClose();
  };

  const removeUser = async () => {
    await client.deleteUser(uid);
    onClose();
  };

  return (
    <div className="wd-people-details fixed top-0 end-0 bottom-0 z-20 w-full max-w-sm bg-white p-4 shadow">
      <button onClick={onClose} type="button" className="wd-close-details absolute end-2 top-2">
        <IoCloseSharp className="text-3xl" />
      </button>
      <div className="mt-2 text-center">
        <FaUserCircle className="me-2 text-4xl text-neutral-500" />
      </div>
      <hr />
      <div className="text-lg text-red-700">
        {!editing && !locked && (
          <FaPencil onClick={() => setEditing(true)} className="wd-edit float-end mt-2 cursor-pointer text-base" />
        )}
        {editing && (
          <FaCheck onClick={() => void saveUser()} className="wd-save float-end me-2 mt-2 cursor-pointer text-base" />
        )}
        {!editing && (
          <div onClick={() => { if (!locked) setEditing(true); }} className="wd-name">
            {user.firstName} {user.lastName}
          </div>
        )}
        {editing && (
          <input onChange={(e) => setName(e.target.value)} defaultValue={`${user.firstName ?? ""} ${user.lastName ?? ""}`} className="wd-edit-name w-1/2 rounded border border-neutral-300 px-2 py-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") void saveUser();
            }}
          />
        )}
      </div>
      {!editing && (
        <>
          <b>Roles:</b> <span className="wd-roles">{user.role}</span>
        </>
      )}
      {editing && (
        <>
          <b>Roles:</b>{" "}
          <select
            className="wd-edit-role rounded border border-neutral-300 px-2 py-1"
            value={user.role ?? "STUDENT"}
            onChange={(e) => setUser({ ...user, role: e.target.value })}
          >
            <option value="STUDENT">Students</option>
            <option value="TA">Assistants</option>
            <option value="FACULTY">Faculty</option>
            {admin && <option value="ADMIN">Administrators</option>}
            <option value="USER">Users</option>
          </select>
        </>
      )}
      <br />
      <b>Email:</b>{" "}
      {editing ? (
        <input
          type="email"
          className="wd-edit-email rounded border border-neutral-300 px-2 py-1"
          value={user.email ?? ""}
          onChange={(e) => setUser({ ...user, email: e.target.value })}
        />
      ) : (
        <span className="wd-email">{user.email}</span>
      )}
      <br />
      <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
      <br />
      <b>Section:</b> <span className="wd-section">{user.section}</span>
      <br />
      <b>Total Activity:</b> <span className="wd-total-activity">{user.totalActivity}</span>
      <hr />
      {!locked && (
        <button onClick={() => void removeUser()} type="button" className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white">
          Delete
        </button>
      )}
      <button onClick={onClose} type="button" className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm">
        Cancel
      </button>
    </div>
  );
}
