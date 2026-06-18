import React from "react";

interface DownloadIconProps {
  className?: string;
}

export default function DownloadIcon({
  className = "w-4 h-4",
}: DownloadIconProps) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3v11m0 0l-4-4m4 4l4-4"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 15.75v2.25a3 3 0 003 3h9a3 3 0 003-3v-2.25"
      />
    </svg>
  );
}
