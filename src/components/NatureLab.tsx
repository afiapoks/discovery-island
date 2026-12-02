import { useState } from "react";
import {
  activities,
  sources,
  worlds,
  type ActivityId,
} from "../content/library";
import { lifeCycles, type CycleId } from "../content/lifeCycles";
import type { Observation } from "../learning/missions";
import TopicArt from "./TopicArt";

function StageDrawing({ drawing }: { drawing: string }) {
  if (drawing === "butterfly" || drawing === "frog")
    return <TopicArt topic={drawing} size={220} />;
  return (
    <svg viewBox="0 0 240 180" width="240" height="180" aria-hidden="true">
      {drawing === "egg" && (
        <>
          <path d="M27 146Q78 48 196 106Q140 180 27 146" fill="#a9bd7d" />
          <ellipse cx="118" cy="104" rx="24" ry="31" fill="#f5e6b8" />
          <ellipse cx="112" cy="95" rx="7" ry="11" fill="#fff7db" />
        </>
      )}
      {drawing === "caterpillar" && (
        <>
          <path d="M25 146h190" stroke="#91aa72" strokeWidth="6" />
          {[61, 84, 107, 130, 153].map((x) => (
            <g key={x}>
              <path d={`M${x} 115v20`} stroke="#557947" strokeWidth="5" />
              <circle cx={x} cy="103" r="23" fill="#93b967" />
            </g>
          ))}
          <circle cx="176" cy="90" r="25" fill="#93b967" />
          <circle cx="184" cy="82" r="4" fill="#3c5550" />
        </>
      )}
      {drawing === "chrysalis" && (
        <>
          <path
            d="M40 35h165M122 35v18"
            stroke="#806b54"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M122 51c-62 42-17 112 0 120c19-8 62-78 0-120"
            fill="#8aa767"
          />
          <path
            d="M94 86l48 12M99 120l37 12"
            stroke="#b9ce89"
            strokeWidth="5"
          />
        </>
      )}
      {(drawing === "tadpole" || drawing === "froglet") && (
        <>
          <path d="M110 104q75-19 102-48q-4 69-102 64" fill="#92b7a5" />
          <ellipse cx="91" cy="101" rx="37" ry="29" fill="#7fa88c" />
          <circle cx="75" cy="91" r="5" fill="#344951" />
          {drawing === "froglet" && (
            <g stroke="#6f975e" strokeWidth="12" strokeLinecap="round">
              <path d="M95 109l-29 31M104 111l27 29M81 101l-25 11" />
            </g>
          )}
        </>
      )}
    </svg>
  );
}

function LifeCycle({ id }: { id: CycleId }) {
  const [stage, setStage] = useState(0);
  const cycle = lifeCycles[id];
  const current = cycle.stages[stage];
  return (
    <div className="experiment-grid nature-grid">
      <div className="experiment-board cycle-board">
        <span className="board-label">Follow the chapters of one life</span>
        <div className="cycle-drawing" role="img" aria-label={current.name}>
          <StageDrawing drawing={current.drawing} />
        </div>
        <div className="cycle-stages">
          {cycle.stages.map((item, index) => (
            <button
              key={item.name}
              aria-pressed={stage === index}
              onClick={() => setStage(index)}
            >
              <span>0{index + 1}</span>
              {item.name}
            </button>
          ))}
        </div>
        <label className="cycle-slider-label" htmlFor="life-stage">
          Life stage: {current.name}
        </label>
        <input
          id="life-stage"
          type="range"
          min="0"
          max={cycle.stages.length - 1}
          value={stage}
          onChange={(e) => setStage(Number(e.target.value))}
        />
      </div>
      <div className="experiment-notes">
        <p className="eyebrow">What changed?</p>
        <div role="status">
          <h3>{current.name}</h3>
          <p>{current.text}</p>
        </div>
        <p className="small-note">{cycle.note}</p>
        <div className="action-row">
          <button className="button secondary" onClick={() => setStage(0)}>
            Reset life cycle
          </button>
          <button
            className="button primary"
            onClick={() => setStage((stage + 1) % cycle.stages.length)}
          >
            {stage === cycle.stages.length - 1
              ? "Next generation"
              : "Next stage"}{" "}
            →
          </button>
        </div>
        <a
          className="source-link"
          href={sources[cycle.source].url}
          target="_blank"
          rel="noreferrer"
        >
          {sources[cycle.source].title} ↗
        </a>
      </div>
    </div>
  );
}

function Pollination({
  onObserve,
}: {
  onObserve?: (observation: Observation) => void;
}) {
  const [step, setStep] = useState(0);
  const explanations = [
    "A bee visits a flower for food. Start its trip.",
    "Pollen sticks to the bee during its visit. It can travel with the bee.",
    "Pollen reaches the receiving part of a same-species flower. This is pollination. Fertilization and seeds can follow later; seeds do not appear instantly.",
  ];
  return (
    <div className="experiment-grid nature-grid">
      <div className="experiment-board">
        <span className="board-label">Two flowers of the same species</span>
        <svg
          viewBox="0 0 460 320"
          className="pollination-picture"
          role="img"
          aria-label={
            step === 2
              ? "Pollen delivered to the second flower"
              : step === 1
                ? "Pollen on the bee at the first flower"
                : "Bee visiting the first flower, pollen not yet carried"
          }
        >
          <path
            d="M95 162Q240 80 365 162"
            stroke="#a9b798"
            strokeWidth="3"
            strokeDasharray="6 8"
            fill="none"
          />
          {[95, 365].map((x) => (
            <g key={x} transform={`translate(${x} 220)`}>
              <path
                d="M0 0v63m0-23q-44-26-30-37m30 37q44-26 30-37"
                stroke="#789866"
                strokeWidth="8"
                fill="none"
              />
              {[0, 60, 120, 180, 240, 300].map((angle) => (
                <ellipse
                  key={angle}
                  cy="-21"
                  rx="16"
                  ry="29"
                  transform={`rotate(${angle})`}
                  fill="#d99a9a"
                />
              ))}
              <circle r="20" fill="#e7c477" />
              {(x === 95 || step === 2) &&
                [0, 1, 2].map((i) => (
                  <circle key={i} cx={i * 8 - 8} cy="-3" r="4" fill="#a88025" />
                ))}
            </g>
          ))}
          <g transform={`translate(${step === 2 ? 365 : 95} 144)`}>
            <ellipse cx="-9" cy="-17" rx="12" ry="21" fill="#d0e5ea" />
            <ellipse cx="10" cy="-17" rx="12" ry="21" fill="#d0e5ea" />
            <ellipse rx="28" ry="18" fill="#edc66e" />
            <path d="M-12-16v32M2-17v34" stroke="#514752" strokeWidth="7" />
            <circle cx="25" r="14" fill="#514752" />
            {step === 1 &&
              [0, 1, 2].map((i) => (
                <circle key={i} cx={i * 7 - 9} cy="17" r="4" fill="#a88025" />
              ))}
          </g>
          <text x="95" y="310" textAnchor="middle">
            Flower one
          </text>
          <text x="365" y="310" textAnchor="middle">
            Flower two
          </text>
        </svg>
      </div>
      <div className="experiment-notes">
        <p className="eyebrow">A tiny journey</p>
        <div role="status">
          <h3>
            {["A flower visit", "Pollen on board", "Pollen delivered"][step]}
          </h3>
          <p>{explanations[step]}</p>
        </div>
        <p className="small-note">
          A simplified picture of pollen transfer. Real flowers and pollinators
          vary.
        </p>
        <div className="action-row">
          <button
            className="button secondary"
            onClick={() => {
              setStep(0);
              onObserve?.({ kind: "reset" });
            }}
          >
            Reset flower trail
          </button>
          <button
            className="button primary"
            onClick={() => {
              if (step === 2) {
                setStep(0);
                onObserve?.({ kind: "reset" });
              } else {
                setStep(step + 1);
                onObserve?.({ kind: "bee", step: (step + 1) as 1 | 2 });
              }
            }}
          >
            {
              ["Visit flower one", "Visit flower two", "Try the trip again"][
                step
              ]
            }{" "}
            →
          </button>
        </div>
        <a
          className="source-link"
          href={sources.pollinators.url}
          target="_blank"
          rel="noreferrer"
        >
          {sources.pollinators.title} ↗
        </a>
      </div>
    </div>
  );
}

export default function NatureLab({
  activity,
  onChange,
  onPlay,
  onObserve,
  missionMode = false,
}: {
  activity: ActivityId;
  onChange: (id: ActivityId) => void;
  onPlay?: () => void;
  /** Called from real button clicks only, never on mount. */
  onObserve?: (observation: Observation) => void;
  /** Mission: show only the flower trail, with no tabs or quiz button. */
  missionMode?: boolean;
}) {
  if (missionMode)
    return (
      <section className="activity-page" aria-labelledby="nature-title">
        <div className="section-top">
          <div>
            <p className="eyebrow">The living meadow</p>
            <h2 id="nature-title">Little lives. Big changes.</h2>
          </div>
        </div>
        <Pollination onObserve={onObserve} />
      </section>
    );
  return (
    <section className="activity-page" aria-labelledby="nature-title">
      <div className="section-top">
        <div>
          <p className="eyebrow">The living meadow</p>
          <h2 id="nature-title">Little lives. Big changes.</h2>
        </div>
        <div
          className="segmented nature-tabs"
          aria-label="Choose an animal activity"
        >
          {worlds.animals.activities.map((id) => (
            <button
              key={id}
              aria-pressed={activity === id}
              onClick={() => onChange(id)}
            >
              {activities[id].name}
            </button>
          ))}
        </div>
      </div>
      {activity === "pollination" ? (
        <Pollination onObserve={onObserve} />
      ) : (
        <LifeCycle
          key={activity}
          id={activity === "frog-cycle" ? "frog-cycle" : "butterfly-cycle"}
        />
      )}
      {onPlay && (
        <button className="button secondary lab-quiz" onClick={onPlay}>
          Try the Animals quiz →
        </button>
      )}
    </section>
  );
}
