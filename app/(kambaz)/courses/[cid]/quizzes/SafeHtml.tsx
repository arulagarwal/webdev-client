"use client";

import { useMemo, useSyncExternalStore } from "react";
import DOMPurify from "dompurify";

const subscribe = () => () => {};

export default function SafeHtml({
  html,
  id,
  className,
}: {
  html: string;
  id?: string;
  className?: string;
}) {
  const onClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const clean = useMemo(
    () => (onClient ? DOMPurify.sanitize(html ?? "") : ""),
    [onClient, html],
  );
  if (!onClient) return null;
  return (
    <div id={id} className={className} dangerouslySetInnerHTML={{ __html: clean }} />
  );
}
