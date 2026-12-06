"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

export default function RichTextEditor({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  return (
    <ReactQuill
      id={id}
      theme="snow"
      value={value}
      placeholder={placeholder}
      onChange={(html, delta, source) => {
        if (source === "user") {
          onChange(html);
        }
      }}
    />
  );
}
