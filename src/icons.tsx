import type { ReactNode } from "react";

type IconName = "search" | "x" | "check" | "minus" | "chevron" | "copy" | "warning";

const paths: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="7" cy="7" r="4.25" />
      <path d="M10.5 10.5 14 14" />
    </>
  ),
  x: <path d="M4 4l8 8M12 4 4 12" />,
  check: <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />,
  minus: <path d="M3.5 8h9" />,
  chevron: <path d="M6 3.5 11 8 6 12.5" />,
  copy: (
    <>
      <rect x="6" y="3.5" width="7" height="9" rx="1" />
      <path d="M4 6.5V12a1 1 0 0 0 1 1h5" />
    </>
  ),
  warning: <path d="M8 3.5 14 13.5H2L8 3.5zM8 7v3.2M8 12h.01" />,
};

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
