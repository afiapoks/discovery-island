import { useEffect, useRef, useState, type ReactNode } from "react";
import { mystery, mysteryReflection } from "../content/mystery";
import { sources } from "../content/library";
import {
  advanceMystery,
  emptyMystery,
  mysteryCanCheck,
  mysteryFeedback,
} from "../learning/mystery";
import type { Observation } from "../learning/missions";
import Experiments from "./Experiments";

type Step = "guess" | "try" | "check" | "result";

const steps: { id: Step; label: string }[] = [
  { id: "guess", label: "Guess" },
  { id: "try", label: "Try" },
  { id: "check", label: "Check" },
  { id: "result", label: "Result" },
];

const noop = () => undefined;

/**
 * "One Sun, two places": one optional, prepared mystery. Every piece of state is
 * local to this component, so the guess, answers, and actions disappear when the
 * learner leaves. Nothing is saved and nothing is awarded.
 */
export default function Mystery({ onTrail, renderChat }: { onTrail: () => void; renderChat?: (step: string) => ReactNode }) {
  const [step, setStep] = useState<Step>("guess");
  const [guess, setGuess] = useState<number | null>(null);
  const [run, setRun] = useState(emptyMystery);
  // A new key remounts the experiment, which is how a retry starts fresh.
  const [runKey, setRunKey] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  // Counts answers, so choosing the same wrong option again still announces it.
  const [attempts, setAttempts] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const unlocked = mysteryCanCheck(guess !== null, run);
  const solved = choice === mystery.correct;
  const picked = choice === null ? null : mystery.checkOptions[choice];

  // Focus moves only when the step changes or a wrong answer is given, never
  // on each scene event.
  useEffect(() => {
    stepHeading.current?.focus();
  }, [step]);
  useEffect(() => {
    if (attempts > 0) feedbackHeading.current?.focus();
  }, [attempts]);

  const observe = (observation: Observation) =>
    setRun((current) => advanceMystery(current, observation));
  const choose = (index: number) => {
    if (solved) return;
    setChoice(index);
    setAttempts((count) => count + 1);
    if (index === mystery.correct && unlocked) setStep("result");
  };
  const tryAgain = () => {
    setRun(emptyMystery);
    setRunKey((key) => key + 1);
    setChoice(null);
    setAttempts(0);
    setRetrying(true);
    setStep("try");
  };

  return (
    <section className="earth-mission" aria-labelledby="mystery-title">
      <p className="eyebrow">{mystery.eyebrow}</p>
      <h1 id="mystery-title">{mystery.title}</h1>
      <ol className="mission-steps" aria-label="Mystery steps">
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

      {step === "guess" && (
        <div className="mission-card">
          <h2 ref={stepHeading} tabIndex={-1}>
            1. Make a guess
          </h2>
          <p className="mission-question">{mystery.heading}</p>
          <p>{mystery.question}</p>
          <div className="quiz-options" role="group" aria-label="Your guess">
            {mystery.guessOptions.map((option, i) => (
              <button
                key={option}
                aria-pressed={guess === i}
                className={guess === i ? "selected" : ""}
                onClick={() => setGuess(i)}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + i)}
                </span>
                {option}
              </button>
            ))}
          </div>
          <p className="small-note">
            A guess is just for thinking. It is not graded or saved.
          </p>
          {guess !== null && (
            <div className="action-row">
              <button className="button primary" onClick={() => setStep("try")}>
                Next: turn Earth →
              </button>
            </div>
          )}
        </div>
      )}

      {step === "try" && (
        <>
          <div className="mission-card mission-prompt">
            <h2 ref={stepHeading} tabIndex={-1}>
              2. Try it yourself
            </h2>
            {retrying && (
              <p className="mission-retry-note" role="status">
                You are trying again with a fresh activity. Your guess is kept
                for this attempt: “{mystery.guessOptions[guess ?? 0]}”.
              </p>
            )}
            <p>{mystery.tryPrompt}</p>
            <ul className="mission-actions" aria-label="What to do">
              <li className={unlocked ? "done" : ""}>
                <span aria-hidden="true">{unlocked ? "✓" : "○"}</span>{" "}
                {mystery.action}
                <span className="visually-hidden">
                  {unlocked ? " (done)" : " (not yet)"}
                </span>
              </li>
            </ul>
          </div>
          <Experiments
            key={runKey}
            activity="day-night"
            missionMode
            showTwoPlaces
            onChange={noop}
            onObserve={observe}
          />
          <div className="mission-card mission-gate">
            <p className="mission-feedback" role="status">
              {mysteryFeedback(run)}
            </p>
            <p className="small-note">{mystery.diagramNote}</p>
            <div className="action-row">
              <button
                className="button primary"
                aria-disabled={!unlocked}
                aria-describedby={unlocked ? undefined : "mystery-locked"}
                onClick={() => unlocked && setStep("check")}
              >
                Continue to the check →
              </button>
            </div>
            {!unlocked && (
              <p className="small-note" id="mystery-locked">
                Turn Earth until A is in the dark to open the check.
              </p>
            )}
          </div>
        </>
      )}

      {step === "check" && (
        <div className="quiz-card mission-card">
          <h2 ref={stepHeading} tabIndex={-1}>
            3. Check what you noticed
          </h2>
          <p className="mission-question">{mystery.checkQuestion}</p>
          <div className="quiz-options">
            {mystery.checkOptions.map((option, i) => (
              <button
                key={option.text}
                disabled={solved}
                onClick={() => choose(i)}
                className={choice === i ? "selected" : ""}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + i)}
                </span>
                {option.text}
              </button>
            ))}
          </div>
          {picked && !solved && (
            <div className="quiz-feedback" role="status">
              <h3 ref={feedbackHeading} tabIndex={-1}>
                Not quite yet. Let’s look a little closer.
              </h3>
              <p>{picked.hint}</p>
              <p className="mission-retry">
                Choose another answer to try again.
              </p>
            </div>
          )}
          <div className="action-row">
            <button className="button secondary" onClick={tryAgain}>
              Look at the activity again
            </button>
          </div>
        </div>
      )}

      {step === "result" && (
        <div className="mission-card mission-discovery">
          <h2 ref={stepHeading} tabIndex={-1}>
            4. You solved the mystery!
          </h2>
          <p className="mission-question">
            Yes. Two places can have day and night at the same time.
          </p>
          <p>{mystery.explanation}</p>
          <p className="small-note">{mystery.diagramNote}</p>
          <div className="guide-sources">
            {mystery.sources.map((sourceId) => (
              <a
                key={sourceId}
                className="source-link"
                href={sources[sourceId].url}
                target="_blank"
                rel="noreferrer"
              >
                {sources[sourceId].title} ↗
              </a>
            ))}
          </div>
          <div className="mission-reflect">
            <h3>Think or say it</h3>
            <p>{mysteryReflection}</p>
          </div>
          <div className="action-row">
            <button className="button secondary" onClick={tryAgain}>
              Try the activity again
            </button>
            <button className="button primary" onClick={onTrail}>
              Back to my trail
            </button>
          </div>
        </div>
      )}
      {renderChat && <div className="mystery-chat">
        <p className="small-note">Ask about Earth here. The chat cannot see the two markers in this mystery.</p>
        {renderChat(step)}
      </div>}
    </section>
  );
}
