import { useEffect, useRef, useState } from "react";
import { earthMission } from "../content/earthMission";
import {
  sources,
  topics,
  type ActivityId,
  type ReadingLevel,
} from "../content/library";
import Experiments from "./Experiments";

type Step = "read" | "try" | "check";

const steps: { id: Step; label: string }[] = [
  { id: "read", label: "Read" },
  { id: "try", label: "Try" },
  { id: "check", label: "Check" },
];

export default function EarthMission({
  level,
  onLevel,
  completed,
  onComplete,
  onCollection,
  onTrail,
}: {
  level: ReadingLevel;
  onLevel: (level: ReadingLevel) => void;
  /** Live progress: becomes true as soon as onComplete has been handled. */
  completed: boolean;
  onComplete: () => void;
  onCollection: () => void;
  onTrail: () => void;
}) {
  // Remember whether Earth was already finished when THIS attempt began.
  // `completed` flips to true right after the first correct answer, and we
  // still want that answer to say "new discovery". Only a replay says
  // "already in your Collection".
  const [alreadyDone] = useState(completed);
  const [step, setStep] = useState<Step>("read");
  const [choice, setChoice] = useState<number | null>(null);
  // Counts answers, so choosing the same wrong option again still announces it.
  const [attempts, setAttempts] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const solved = choice === earthMission.correct;
  const picked = choice === null ? null : earthMission.options[choice];

  // Two separate jobs. A new step moves focus to that step's heading. A new
  // answer moves focus to its feedback. Returning to the Check step shows the
  // old feedback, but focus still goes to the step heading.
  useEffect(() => {
    stepHeading.current?.focus();
  }, [step]);
  useEffect(() => {
    if (attempts > 0) feedbackHeading.current?.focus();
  }, [attempts]);

  const choose = (index: number) => {
    if (solved) return;
    setChoice(index);
    setAttempts((count) => count + 1);
    if (index === earthMission.correct) onComplete();
  };
  const tryAgainInActivity = () => setStep("try");

  return (
    <section className="earth-mission" aria-labelledby="mission-title">
      <p className="eyebrow">Space · Earth mission</p>
      <h1 id="mission-title">Why does night happen?</h1>
      <ol className="mission-steps" aria-label="Mission steps">
        {steps.map((item, i) => (
          <li
            key={item.id}
            aria-current={step === item.id ? "step" : undefined}
            className={step === item.id ? "current" : ""}
          >
            <span aria-hidden="true">{i + 1}</span> {item.label}
          </li>
        ))}
      </ol>

      {step === "read" && (
        <div className="mission-card">
          <h2 ref={stepHeading} tabIndex={-1}>
            1. Read about Earth
          </h2>
          <div className="reading-control">
            <span id="mission-reading-label">Tell me</span>
            <div
              className="segmented"
              role="group"
              aria-labelledby="mission-reading-label"
            >
              <button
                aria-pressed={level === "short"}
                onClick={() => onLevel("short")}
              >
                Simply
              </button>
              <button
                aria-pressed={level === "detail"}
                onClick={() => onLevel("detail")}
              >
                A little more
              </button>
            </div>
          </div>
          <p className="topic-explanation">{topics.earth[level]}</p>
          <div className="guide-sources">
            {earthMission.sources.map((id) => (
              <a
                key={id}
                className="source-link"
                href={sources[id].url}
                target="_blank"
                rel="noreferrer"
              >
                {sources[id].title} ↗
              </a>
            ))}
          </div>
          <div className="action-row">
            <button className="button primary" onClick={() => setStep("try")}>
              Next: try it yourself →
            </button>
          </div>
        </div>
      )}

      {step === "try" && (
        <>
          <div className="mission-card mission-prompt">
            <h2 ref={stepHeading} tabIndex={-1}>
              2. Try it yourself
            </h2>
            <p>{earthMission.prompt}</p>
            <p className="small-note">
              This is just for thinking. You do not need to answer it.
            </p>
          </div>
          <Experiments
            activity="day-night"
            missionMode
            onChange={(_id: ActivityId) => undefined}
            onPlay={() => setStep("check")}
          />
        </>
      )}

      {step === "check" && (
        <div className="quiz-card mission-card">
          <h2 ref={stepHeading} tabIndex={-1}>
            3. Check what you noticed
          </h2>
          <p className="mission-question">{earthMission.question}</p>
          <div className="quiz-options">
            {earthMission.options.map((option, i) => (
              <button
                key={option.text}
                disabled={solved}
                onClick={() => choose(i)}
                className={
                  solved && i === earthMission.correct
                    ? "correct"
                    : choice === i
                      ? "selected"
                      : ""
                }
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + i)}
                </span>
                {option.text}
                {solved && i === earthMission.correct && (
                  <span className="answer-mark" aria-label="Correct answer">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
          {picked && (
            <div className="quiz-feedback" role="status">
              <h3 ref={feedbackHeading} tabIndex={-1}>
                {solved
                  ? alreadyDone
                    ? "You noticed it again!"
                    : "You noticed it! New discovery!"
                  : "Not quite yet. Let’s look a little closer."}
              </h3>
              <p>{solved ? earthMission.explanation : picked.hint}</p>
              {solved && (
                <p className="mission-award">
                  {alreadyDone
                    ? "Already in your Collection."
                    : "Earth is now in your Collection as a finished mission."}
                </p>
              )}
              <div className="action-row">
                <button
                  className="button secondary"
                  onClick={tryAgainInActivity}
                >
                  Look at the activity again
                </button>
                {solved ? (
                  <>
                    <button className="button secondary" onClick={onTrail}>
                      Back to my trail
                    </button>
                    <button className="button primary" onClick={onCollection}>
                      See my Collection →
                    </button>
                  </>
                ) : (
                  <span className="mission-retry">
                    Choose another answer to try again.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
