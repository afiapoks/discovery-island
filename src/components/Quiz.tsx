import { useEffect, useRef, useState } from "react";
import {
  worldQuizzes,
  worlds,
  type WorldId,
  type ActivityId,
} from "../content/library";

export default function Quiz({
  world,
  onTry,
  onComplete,
  onTrail,
}: {
  world: WorldId;
  onTry: (id: ActivityId) => void;
  onComplete: (world: WorldId, score: number) => void;
  onTrail: () => void;
}) {
  const quizQuestions = worldQuizzes[world];
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const completionHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const target = complete
      ? completionHeading
      : choice === null
        ? questionHeading
        : feedbackHeading;
    target.current?.focus();
  }, [choice, index, complete]);
  const question = quizQuestions[index];
  const restart = () => {
    setIndex(0);
    setChoice(null);
    setScore(0);
    setComplete(false);
  };
  const choose = (answer: number) => {
    if (choice !== null) return;
    setChoice(answer);
    if (answer === question.correct) setScore((s) => s + 1);
  };
  return (
    <section className="quiz-page" aria-labelledby="quiz-title">
      <p className="eyebrow">{worlds[world].name} · Curiosity checkpoint</p>
      <h2 id="quiz-title">Little questions. Big discoveries.</h2>
      <p>No timer. No pressure. Let’s see what you noticed.</p>
      <div className="quiz-card">
        {complete ? (
          <div className="quiz-complete">
            <span className="completion-star" aria-hidden="true">
              ✦
            </span>
            <h3 ref={completionHeading} tabIndex={-1}>
              You explored, tested, and learned.
            </h3>
            <p>
              You got {score} of {quizQuestions.length} on this trip. Every
              explanation is a chance to discover something.
            </p>
            <button className="button primary" onClick={restart}>
              Play again →
            </button>
            <button className="button secondary" onClick={onTrail}>
              Back to my trail →
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow">
              Question {index + 1} of {quizQuestions.length}
            </p>
            <h3 ref={questionHeading} tabIndex={-1}>
              {question.question}
            </h3>
            <div className="quiz-options">
              {question.options.map((option, i) => (
                <button
                  key={option}
                  disabled={choice !== null}
                  onClick={() => choose(i)}
                  className={
                    choice !== null && i === question.correct
                      ? "correct"
                      : choice === i
                        ? "selected"
                        : ""
                  }
                >
                  <span className="option-letter">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                  {choice !== null && i === question.correct && (
                    <span className="answer-mark" aria-label="Correct answer">
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>
            {choice !== null && (
              <div className="quiz-feedback" role="status">
                <h4 ref={feedbackHeading} tabIndex={-1}>
                  {choice === question.correct
                    ? "You noticed it!"
                    : "Good try. Let’s look a little closer."}
                </h4>
                <p>{question.explanation}</p>
                <div className="action-row">
                  <button
                    className="button secondary"
                    onClick={() => onTry(question.activity)}
                  >
                    Investigate it
                  </button>
                  <button
                    className="button primary"
                    onClick={() => {
                      if (index === quizQuestions.length - 1) {
                        setComplete(true);
                        onComplete(world, score);
                      } else {
                        setIndex((i) => i + 1);
                        setChoice(null);
                      }
                    }}
                  >
                    {index === quizQuestions.length - 1
                      ? "See my discoveries"
                      : "Next question"}{" "}
                    →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
