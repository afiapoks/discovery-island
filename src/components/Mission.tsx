import { useEffect, useRef, useState, type ReactNode } from "react";
import { missions } from "../content/missions";
import { sources, topics, type ReadingLevel, type TopicId } from "../content/library";
import { explainObservation } from "../guide/libraryGuide";
import {
  actionDone,
  advance,
  canAward,
  canCheck,
  emptyRun,
  feedbackFor,
  type MissionTopic,
  type Observation,
} from "../learning/missions";
import {
  earthCoaching,
  nextRetryReason,
  reflectionPrompt,
  type Misconception,
} from "../learning/earthCoach";
import Experiments from "./Experiments";
import NatureLab from "./NatureLab";
import BodyLab from "./BodyLab";

type Step = "predict" | "try" | "check" | "discovery";

const steps: { id: Step; label: string }[] = [
  { id: "predict", label: "Predict" },
  { id: "try", label: "Try" },
  { id: "check", label: "Check" },
  { id: "discovery", label: "Discovery" },
];

const noop = () => undefined;

/**
 * One guided mission: Predict, Try, Check, Discovery. App mounts it with
 * key={topic}, so one mission's attempt can never leak into another.
 *
 * The prediction is a guess and is never graded or saved. Check opens, and the
 * discovery is awarded, only when there is a prediction AND the activity
 * reported the real required actions (see learning/missions.ts).
 */
export default function Mission({
  topic: id,
  level,
  onLevel,
  completed,
  onComplete,
  onCollection,
  onTrail,
  onObserve,
  onMystery,
  renderChat,
  onChatTopicChange,
}: {
  topic: MissionTopic;
  level: ReadingLevel;
  onLevel: (level: ReadingLevel) => void;
  /** Live progress: becomes true as soon as onComplete has been handled. */
  completed: boolean;
  onComplete: (topic: MissionTopic) => void;
  onCollection: () => void;
  onTrail: () => void;
  /** Passes real activity events up so the guide can explain them. */
  onObserve: (observation: Observation) => void;
  /** Opens the optional "One Sun, two places" mystery (Earth only). */
  onMystery?: () => void;
  renderChat?: (topic: TopicId, observation: Observation | undefined, step: string) => ReactNode;
  onChatTopicChange?: (topic: TopicId) => void;
}) {
  const mission = missions[id];
  const topic = topics[id];
  const [step, setStep] = useState<Step>("predict");
  const [prediction, setPrediction] = useState<number | null>(null);
  const [run, setRun] = useState(emptyRun);
  // A new key remounts the activity, which is how Try starts a fresh run.
  const [runKey, setRunKey] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  // Counts answers, so choosing the same wrong option again still announces it.
  const [attempts, setAttempts] = useState(0);
  // Decided when the answer is given: only the first finish is "new".
  const [isNew, setIsNew] = useState(false);
  // Earth only. The latest wrong check's misconception, kept for the retry.
  // It lives in memory, is never saved, and ends when this mission unmounts.
  const [retryReason, setRetryReason] = useState<Misconception | undefined>();
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const solved = choice === mission.correct;
  const picked = choice === null ? null : mission.checkOptions[choice];
  const unlocked = canCheck(id, prediction !== null, run);
  const explanation = run.latest && explainObservation(run.latest, level);
  const chatTopic: TopicId = step === "try" && id === "lungs"
    ? run.latest?.kind === "organ" ? run.latest.part : "brain"
    : id;
  useEffect(() => {
    onChatTopicChange?.(chatTopic);
  }, [chatTopic, onChatTopicChange]);

  // Two separate jobs. A new step moves focus to that step's heading. A new
  // wrong answer moves focus to its feedback.
  useEffect(() => {
    stepHeading.current?.focus();
  }, [step]);
  useEffect(() => {
    if (attempts > 0) feedbackHeading.current?.focus();
  }, [attempts]);

  const observe = (observation: Observation) => {
    setRun((current) => advance(id, current, observation));
    if (observation.kind === "reset") setExplaining(false);
    onObserve(observation);
  };
  const goCheck = () => {
    if (unlocked) setStep("check");
  };
  const choose = (index: number) => {
    if (solved) return;
    setChoice(index);
    setAttempts((count) => count + 1);
    if (index === mission.correct && canAward(id, prediction !== null, run)) {
      setIsNew(!completed);
      onComplete(id);
      setStep("discovery");
    }
  };
  // Trying again: a fresh activity, no old action or answer, the guess is kept.
  const tryAgain = () => {
    // Work out the teaching reason BEFORE the old answer is cleared.
    if (id === "earth")
      setRetryReason((previous) =>
        nextRetryReason(previous, choice, mission.correct),
      );
    setRun(emptyRun);
    setRunKey((key) => key + 1);
    setChoice(null);
    setAttempts(0);
    setExplaining(false);
    setRetrying(true);
    onObserve({ kind: "reset" });
    setStep("try");
  };
  const coaching =
    id === "earth"
      ? earthCoaching({
          guess: prediction,
          state: run.latest?.kind === "earth" ? run.latest.state : undefined,
          retryReason,
          level,
        })
      : null;
  const sourceLinks = (
    <div className="guide-sources">
      {mission.sources.map((sourceId) => (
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
  );

  return (
    <section className="earth-mission" aria-labelledby="mission-title">
      <p className="eyebrow">{mission.eyebrow}</p>
      <h1 id="mission-title">{mission.heading}</h1>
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

      {step === "predict" && (
        <>
          <div className="mission-card">
            <h2 ref={stepHeading} tabIndex={-1}>
              1. Make a guess
            </h2>
            <p className="mission-question">{mission.predictQuestion}</p>
            <div
              className="quiz-options"
              role="group"
              aria-label="Your guess"
            >
              {mission.predictOptions.map((option, i) => (
                <button
                  key={option}
                  aria-pressed={prediction === i}
                  className={prediction === i ? "selected" : ""}
                  onClick={() => setPrediction(i)}
                >
                  <span className="option-letter">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                </button>
              ))}
            </div>
            <p className="small-note">
              A guess is just for thinking. It is not graded, and it is not
              saved after you leave.
            </p>
          </div>
          {prediction !== null && (
            <div className="mission-card" role="region" aria-label="Read about it">
              <h2>Good thinking. Here is what to know.</h2>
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
              <p className="topic-explanation">{topic[level]}</p>
              {sourceLinks}
              <div className="action-row">
                <button
                  className="button primary"
                  onClick={() => setStep("try")}
                >
                  Next: try it yourself →
                </button>
              </div>
            </div>
          )}
        </>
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
                for this attempt: “{mission.predictOptions[prediction ?? 0]}”.
              </p>
            )}
            <p>{mission.tryPrompt}</p>
            <ul className="mission-actions" aria-label="What to do">
              {mission.actions.map((action, i) => (
                <li
                  key={action}
                  className={actionDone(id, run, i) ? "done" : ""}
                >
                  <span aria-hidden="true">
                    {actionDone(id, run, i) ? "✓" : "○"}
                  </span>{" "}
                  {action}
                  <span className="visually-hidden">
                    {actionDone(id, run, i) ? " (done)" : " (not yet)"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {id === "earth" && (
            <Experiments
              key={runKey}
              activity="day-night"
              missionMode
              onChange={noop}
              onObserve={observe}
            />
          )}
          {id === "bee" && (
            <NatureLab
              key={runKey}
              activity="pollination"
              missionMode
              onChange={noop}
              onObserve={observe}
            />
          )}
          {id === "lungs" && (
            <BodyLab
              key={runKey}
              start="brain"
              level={level}
              missionMode
              pathProgress={run.progress}
              onObserve={observe}
            />
          )}
          {coaching && (
            <div className="mission-card mission-coach">
              <p className="eyebrow">Prepared coaching · Not live AI</p>
              <p>
                <strong>Your guess:</strong> “
                {mission.predictOptions[prediction ?? 0]}”
              </p>
              <p>
                <strong>What you see:</strong> {coaching.observation}
              </p>
              <p className="coach-question">
                <strong>Think about it:</strong> {coaching.question}
              </p>
            </div>
          )}
          <div className="mission-card mission-gate">
            <p className="mission-feedback" role="status">
              {feedbackFor(id, run)}
            </p>
            {explaining && explanation && (
              <div className="mission-explain">
                <p className="eyebrow">
                  About what you tried · Prepared guide, not live AI
                </p>
                <h3>{explanation.title}</h3>
                <p>{explanation.text}</p>
                <div className="guide-sources">
                  {explanation.sourceIds.map((sourceId) => (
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
              </div>
            )}
            <div className="action-row">
              {explanation && (
                <button
                  className="button secondary"
                  aria-expanded={explaining}
                  onClick={() => setExplaining((value) => !value)}
                >
                  {explaining ? "Hide the explanation" : "Explain what I tried"}
                </button>
              )}
              <button
                className="button primary"
                aria-disabled={!unlocked}
                aria-describedby={unlocked ? undefined : "mission-locked"}
                onClick={goCheck}
              >
                Continue to the check →
              </button>
            </div>
            {!unlocked && (
              <p className="small-note" id="mission-locked">
                Finish the steps above to open the check.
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
          <p className="mission-question">{mission.checkQuestion}</p>
          <div className="quiz-options">
            {mission.checkOptions.map((option, i) => (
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

      {step === "discovery" && (
        <div className="mission-card mission-discovery">
          <h2 ref={stepHeading} tabIndex={-1}>
            {isNew ? "4. You noticed it! New discovery!" : "4. You noticed it again!"}
          </h2>
          <p className="mission-question">{mission.discovery}</p>
          <p>{mission.explanation}</p>
          {sourceLinks}
          {id === "earth" && (
            <div className="mission-reflect">
              <h3>Think about your guess</h3>
              <p>
                Your guess was: “{mission.predictOptions[prediction ?? 0]}”.{" "}
                {reflectionPrompt}
              </p>
            </div>
          )}
          <p className="mission-award" role="status">
            {isNew
              ? `${topic.name} is now in your Collection as a finished mission.`
              : "Already in your Collection."}
          </p>
          <div className="action-row">
            <button className="button secondary" onClick={tryAgain}>
              Try the activity again
            </button>
            <button className="button secondary" onClick={onTrail}>
              Back to my trail
            </button>
            {id === "earth" && onMystery && (
              <button className="button secondary" onClick={onMystery}>
                Try a mystery: One Sun, two places
              </button>
            )}
            <button className="button primary" onClick={onCollection}>
              See my Collection →
            </button>
          </div>
        </div>
      )}
      {renderChat?.(
        chatTopic,
        step === "try" ? run.latest : undefined,
        step,
      )}
    </section>
  );
}
