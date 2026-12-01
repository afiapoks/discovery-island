import type { ReactNode } from "react";

export type IconName =
  | "learn"
  | "explore"
  | "activities"
  | "ask"
  | "collection"
  | "space"
  | "animals"
  | "body"
  | "star"
  | "check"
  | "flag";

export default function DiscoveryIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    learn: (
      <>
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z" />
      </>
    ),
    explore: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m16 8-2.5 5.5L8 16l2.5-5.5Z" />
      </>
    ),
    activities: (
      <>
        <path d="M9 3h6M10 3v6l-6 10a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2L14 9V3M7 15h10" />
        <path d="M10 18h.01" />
      </>
    ),
    ask: (
      <>
        <path d="M21 11a8 8 0 0 1-8 8H6l-4 3V11a9 9 0 0 1 19 0Z" />
        <path d="M9 8a3 3 0 0 1 6 0c0 2-3 2-3 4M12 15h.01" />
      </>
    ),
    collection: (
      <>
        <path d="M12 5C9 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 1Zm0 0v16M5 8h4M15 8h4M5 12h4M15 12h4" />
      </>
    ),
    space: (
      <>
        <path d="M14 3c4-1 6-1 7 0 0 5-2 9-7 12l-5-5c1-3 3-5 5-7ZM9 10l-5 1-2 5 7-1M14 15l-1 5-5 2 1-7M5 19l-2 2" />
        <circle cx="16" cy="7" r="1.5" />
      </>
    ),
    animals: (
      <>
        <path d="M12 8C8-2 1 4 4 11c1 3 5 3 8 1 3 2 7 2 8-1 3-7-4-13-8-3Zm0 0v12M12 5l-3-3M12 5l3-3M10 13c-6 1-7 8-3 8 2 0 4-2 5-4 1 2 3 4 5 4 4 0 3-7-3-8" />
      </>
    ),
    body: (
      <>
        <path d="M20 5c-3-3-7-1-8 2-1-3-5-5-8-2-5 5 1 11 8 16 7-5 13-11 8-16Z" />
        <path d="M3 12h5l2-4 3 8 2-4h6" />
      </>
    ),
    star: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    flag: (
      <>
        <path d="M5 22V3M5 3c5-4 9 4 15 0v11c-6 4-10-4-15 0" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export function ExplorerBuddy() {
  return (
    <svg className="explorer-buddy" viewBox="0 0 160 160" aria-hidden="true">
      <ellipse cx="80" cy="146" rx="47" ry="7" fill="#e3eeea" />
      <path
        d="M46 51 35 15q-2-7 5-4l35 23M114 51l11-36q2-7-5-4L85 34"
        fill="#62b4aa"
      />
      <path
        d="M31 96q-9-3-13 8M130 92q14-8 17-24"
        fill="none"
        stroke="#378f87"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M38 65c-5-45 91-45 84 0l9 48c5 41-108 41-101 0Z"
        fill="#62b4aa"
      />
      <ellipse cx="80" cy="84" rx="39" ry="31" fill="#f7f6df" />
      <ellipse cx="64" cy="78" rx="6" ry="9" fill="#285b59" />
      <ellipse cx="97" cy="78" rx="6" ry="9" fill="#285b59" />
      <circle cx="66" cy="75" r="2" fill="white" />
      <circle cx="99" cy="75" r="2" fill="white" />
      <path d="M69 93q12 17 24 0Z" fill="#347b76" />
      <path d="M73 94h15" stroke="white" strokeWidth="4" />
      <ellipse cx="54" cy="141" rx="17" ry="8" fill="#378f87" />
      <ellipse cx="106" cy="141" rx="17" ry="8" fill="#378f87" />
      <path d="m72 123 8-5 8 5-8 5Z" fill="#f3c06c" />
    </svg>
  );
}
