import type { TopicId } from "../content/library";
import { EarthArt, MoonArt, SunArt } from "./Illustrations";

/** Small original drawings, shared by the map, explorer, and activities. */
export default function TopicArt({
  topic,
  size = 130,
}: {
  topic: TopicId;
  size?: number;
}) {
  if (topic === "earth") return <EarthArt size={size} />;
  if (topic === "moon") return <MoonArt size={size} />;
  if (topic === "sun") return <SunArt size={size} />;
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true">
      {topic === "butterfly" && (
        <>
          <path
            d="M77 72C17 0 8 73 51 85C7 127 48 155 77 93M83 72C143 0 152 73 109 85C153 127 112 155 83 93"
            fill="#dda35c"
          />
          <path
            d="M68 65C35 36 28 68 57 74M92 65C125 36 132 68 103 74"
            fill="#f8d780"
          />
          <path
            d="M80 59v49M77 61l-9-17M83 61l9-17"
            stroke="#4c4458"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="49" cy="113" r="9" fill="#ead6b6" />
          <circle cx="111" cy="113" r="9" fill="#ead6b6" />
        </>
      )}
      {topic === "frog" && (
        <>
          <ellipse cx="80" cy="127" rx="59" ry="10" fill="#bfd6ac" />
          <path
            d="M38 84Q4 112 30 129l29-13M122 84q34 28 8 45l-29-13"
            fill="#73a267"
          />
          <ellipse cx="80" cy="91" rx="48" ry="33" fill="#93bc78" />
          <circle cx="56" cy="59" r="19" fill="#93bc78" />
          <circle cx="104" cy="59" r="19" fill="#93bc78" />
          <circle cx="56" cy="58" r="11" fill="#fbf7e9" />
          <circle cx="104" cy="58" r="11" fill="#fbf7e9" />
          <circle cx="57" cy="57" r="5" fill="#344951" />
          <circle cx="103" cy="57" r="5" fill="#344951" />
          <path
            d="M62 88q18 14 36 0"
            stroke="#496d47"
            strokeWidth="3"
            fill="none"
          />
        </>
      )}
      {topic === "bee" && (
        <>
          <ellipse
            cx="65"
            cy="51"
            rx="19"
            ry="28"
            transform="rotate(-30 65 51)"
            fill="#d9edf0"
          />
          <ellipse
            cx="95"
            cy="51"
            rx="19"
            ry="28"
            transform="rotate(30 95 51)"
            fill="#d9edf0"
          />
          <ellipse cx="80" cy="91" rx="42" ry="30" fill="#f2c665" />
          <path
            d="M61 65v51M81 63v56M102 67v47"
            stroke="#514752"
            strokeWidth="10"
          />
          <circle cx="115" cy="86" r="23" fill="#514752" />
          <circle cx="124" cy="81" r="4" fill="#fbf5e3" />
          <path
            d="M114 66l-4-16M124 68l10-14"
            stroke="#514752"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
      {topic === "heart" && (
        <>
          <path
            d="M80 133C3 81 20 27 60 38q16 3 20 18q5-15 21-18c40-11 57 43-21 95"
            fill="#d8847c"
          />
          <path
            d="M29 83h30l12-22 14 43 11-21h36"
            fill="none"
            stroke="#fae8d9"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        </>
      )}
      {topic === "lungs" && (
        <>
          <path
            d="M70 49C47 23 22 66 22 106q0 32 43 20l7-74M90 49c23-26 48 17 48 57q0 32-43 20l-7-74"
            fill="#dba59a"
          />
          <path
            d="M80 18v49M80 61L49 95M80 61l31 34"
            stroke="#f4dacb"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M49 94l-12 16M49 94l10 17M111 94l12 16M111 94l-10 17"
            stroke="#f4dacb"
            strokeWidth="5"
            fill="none"
          />
        </>
      )}
      {topic === "brain" && (
        <>
          <path
            d="M32 93C4 64 34 23 53 31C67 11 95 18 103 32C139 21 158 55 135 78C150 105 120 131 100 116C88 133 63 131 54 115C24 128 13 104 32 93"
            fill="#c6afd0"
          />
          <path
            d="M56 38q-16 15 0 31M84 28q-13 15 0 31M109 42q-17 13-1 28M40 82q13-19 26-5M70 73q21-20 29 5M56 104q21-21 24-7M104 100q10-18 22-13"
            fill="none"
            stroke="#8e789e"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
