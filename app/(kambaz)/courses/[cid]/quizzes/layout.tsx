"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../../../account/AccountContext";
import { setUnauthorizedHandler } from "./client";

export default function QuizzesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { currentUser, setCurrentUser } = useAccountContext();
  const router = useRouter();
  useEffect(() => {
    setUnauthorizedHandler(() => setCurrentUser(null));
  }, [setCurrentUser]);
  useEffect(() => {
    if (!currentUser) {
      router.replace("/account/signin");
    }
  }, [currentUser, router]);
  if (!currentUser) return null;
  return <>{children}</>;
}
