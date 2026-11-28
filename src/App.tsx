import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  guideQuestions,
  passages,
  activities,
  worlds,
  sources,
  topics,
  type ActivityId,
  type ReadingLevel,
  type TopicId,
  type WorldId,
} from "./content/library";
import { answerFromLibrary, maxQuestionLength } from "./guide/libraryGuide";
import SpaceScene from "./components/SpaceScene";
import WorldScene from "./components/WorldScene";
import IslandHome from "./components/IslandHome";
import NatureLab from "./components/NatureLab";
import BodyLab from "./components/BodyLab";
import Experiments from "./components/Experiments";
import Quiz from "./components/Quiz";

type View = "home" | "explore" | "try" | "ask" | "play";

export default function App() {
  const [view, setView] = useState<View>("home");
  const [world, setWorld] = useState<WorldId>("space");
  const [topicId, setTopicId] = useState<TopicId>("earth");
  const [activity, setActivity] = useState<ActivityId>("day-night");
  const [level, setLevel] = useState<ReadingLevel>("short");
  const [visited, setVisited] = useState<TopicId[]>([]);
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const mainContent = useRef<HTMLElement>(null);
  const topic = topics[topicId];
  const topicIds = worlds[world].topicIds;
  const answer = asked === null ? null : answerFromLibrary(asked, level);
  const guideWorld =
    passages.find((passage) => passage.id === answer?.passageId)?.world ??
    world;
  useEffect(() => {
    window.scrollTo(0, 0);
    if (view !== "ask") mainContent.current?.focus({ preventScroll: true });
  }, [view, world]);
  useEffect(() => {
    // A selected suggestion disappears from the list. Keep keyboard focus on
    // its result rather than letting it fall back to the page body.
    if (view === "ask" && asked !== null) answerHeading.current?.focus();
  }, [asked, view]);
  const tryActivity = (id: ActivityId, preferredTopic?: TopicId) => {
    const destination = activities[id].world;
    setWorld(destination);
    const activityTopic =
      worlds[destination].topicIds.find(
        (topic) => topics[topic].activity === id,
      ) ?? worlds[destination].topicIds[0];
    setTopicId(
      preferredTopic ??
        (topics[topicId].activity === id ? topicId : activityTopic),
    );
    setActivity(id);
    setView("try");
  };
  const pickTopic = (id: TopicId) => {
    setWorld(topics[id].world);
    setTopicId(id);
    setActivity(topics[id].activity);
    setVisited((list) => (list.includes(id) ? list : [...list, id]));
  };
  const openTopic = (id: TopicId) => {
    pickTopic(id);
    setView("explore");
  };
  const openWorld = (id: WorldId) => openTopic(worlds[id].topicIds[0]);
  const ask = (text: string) => {
    setQuestion(text);
    setAsked(text);
    setView("ask");
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (question.trim()) setAsked(question);
  };
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to discoveries
      </a>
      <header className="site-header">
        <button
          className="brand"
          onClick={() => setView("home")}
          aria-label="Discovery Island home"
        >
          <span className="brand-symbol" aria-hidden="true">
            ✦
          </span>
          <span>
            discovery<span className="brand-second">island</span>
          </span>
        </button>
        <nav aria-label="Main navigation">
          {(["explore", "try", "ask", "play"] as View[]).map((item) => (
            <button
              key={item}
              aria-current={view === item ? "page" : undefined}
              onClick={() => setView(item)}
            >
              {item === "try" ? (
                "Activities"
              ) : item === "ask" ? (
                <>
                  <span className="desktop-label">Ask a question</span>
                  <span className="mobile-label">Ask</span>
                </>
              ) : item === "play" ? (
                "Play"
              ) : (
                "Explore"
              )}
            </button>
          ))}
        </nav>
        <span className="world-badge">
          <span aria-hidden="true">◌</span>{" "}
          {view === "home" ? "THREE WORLDS" : worlds[world].name.toUpperCase()}
        </span>
      </header>
      <main id="main-content" ref={mainContent} tabIndex={-1}>
        {view === "home" && (
          <IslandHome
            visited={visited}
            onWorld={openWorld}
            onTopic={openTopic}
          />
        )}
        {view !== "home" && (
          <div className="world-navigation">
            <button className="text-button" onClick={() => setView("home")}>
              ← Island map
            </button>
            <div role="group" aria-label="Choose a world">
              {(Object.keys(worlds) as WorldId[]).map((id) => (
                <button
                  key={id}
                  aria-pressed={world === id}
                  onClick={() => openWorld(id)}
                >
                  {worlds[id].name}
                </button>
              ))}
            </div>
          </div>
        )}
        {view === "explore" && (
          <section aria-labelledby="explore-title">
            <div className="intro">
              <div>
                <p className="eyebrow">{worlds[world].tag}</p>
                <h1 id="explore-title">
                  {world === "space" ? (
                    <>
                      Ready for a little <span>space adventure?</span>
                    </>
                  ) : world === "animals" ? (
                    <>
                      Every little life <span>has a story.</span>
                    </>
                  ) : (
                    <>
                      A whole world <span>inside you.</span>
                    </>
                  )}
                </h1>
              </div>
              <p>{worlds[world].description}</p>
            </div>
            <div className="explorer-grid">
              {world === "space" ? (
                <SpaceScene topicId={topicId} onTopic={pickTopic} />
              ) : (
                <WorldScene
                  world={world}
                  topicId={topicId}
                  onTopic={pickTopic}
                />
              )}
              <aside
                className="discovery-panel"
                aria-labelledby="discovery-title"
              >
                <p className="eyebrow">{topic.tag}</p>
                <h2 id="discovery-title">{topic.title}</h2>
                <div className="reading-control">
                  <span id="reading-label">Tell me</span>
                  <div
                    className="segmented"
                    role="group"
                    aria-labelledby="reading-label"
                  >
                    <button
                      aria-pressed={level === "short"}
                      onClick={() => setLevel("short")}
                    >
                      Simply
                    </button>
                    <button
                      aria-pressed={level === "detail"}
                      onClick={() => setLevel("detail")}
                    >
                      A little more
                    </button>
                  </div>
                </div>
                <p className="topic-explanation">{topic[level]}</p>
                <div className="wonder-note">
                  <span aria-hidden="true">✦</span>
                  <p>What would happen if you could move it yourself?</p>
                </div>
                <button
                  className="button primary full"
                  onClick={() => tryActivity(topic.activity, topicId)}
                >
                  {world !== "space"
                    ? activities[topic.activity].name
                    : topic.activity === "day-night"
                      ? "Make day turn into night"
                      : "Discover the Moon’s phases"}{" "}
                  →
                </button>
                <button
                  className="text-button"
                  onClick={() => ask(topic.question)}
                >
                  {topic.question} ↗
                </button>
                <a
                  className="source-link"
                  href={sources[topic.source].url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {sources[topic.source].title} ↗
                </a>
                {topicId === "sun" && (
                  <a
                    className="source-link"
                    href={sources["moon-phases"].url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    NASA: reflected moonlight ↗
                  </a>
                )}
                <div className="topic-detour">
                  <p className="eyebrow">Follow your curiosity</p>
                  <button
                    className="text-button"
                    onClick={() => openTopic(topic.related)}
                  >
                    Discover {topics[topic.related].name}{" "}
                    <span>· {worlds[topics[topic.related].world].name}</span> ↗
                  </button>
                </div>
              </aside>
            </div>
            <div className="explorer-bottom">
              <div>
                <p className="eyebrow">Your discovery passport</p>
                <div className="stamps">
                  {topicIds.map((id) => (
                    <span
                      key={id}
                      className={visited.includes(id) ? "collected" : ""}
                    >
                      {visited.includes(id) ? "✓" : "○"} {topics[id].name}
                    </span>
                  ))}
                </div>
              </div>
              <p>
                Visit all three neighbors.
                <br />
                Then try a little activity.
              </p>
              <button
                className="button secondary"
                onClick={() => setView("play")}
              >
                Take the curiosity quiz →
              </button>
            </div>
          </section>
        )}
        {view === "try" && world === "space" && (
          <Experiments
            activity={activity}
            onChange={tryActivity}
            onPlay={() => setView("play")}
          />
        )}
        {view === "try" && world === "animals" && (
          <NatureLab
            activity={activity}
            onChange={tryActivity}
            onPlay={() => setView("play")}
          />
        )}
        {view === "try" && world === "body" && (
          <BodyLab
            key={topicId}
            start={topicId}
            level={level}
            onPlay={() => setView("play")}
          />
        )}
        {view === "play" && (
          <Quiz key={world} world={world} onTry={tryActivity} />
        )}
        {view === "ask" && (
          <section className="guide-page" aria-labelledby="guide-title">
            <div className="guide-intro">
              <p className="eyebrow">A question is a great place to start</p>
              <h2 id="guide-title">What made you wonder?</h2>
              <p>Find a science explanation, then try it for yourself.</p>
              <span className="library-badge">
                Library guide · Prepared answers
              </span>
              <p className="small-note">
                These answers come from our Space, Animals, and Human Body
                library. This guide is not live AI.
              </p>
            </div>
            <div className="guide-card">
              <form onSubmit={submit}>
                <label htmlFor="discovery-question">Your question</label>
                <div className="question-row">
                  <input
                    id="discovery-question"
                    value={question}
                    maxLength={maxQuestionLength}
                    placeholder="Why does the Moon change shape?"
                    onChange={(e) => setQuestion(e.target.value)}
                  />
                  <button
                    className="button primary"
                    type="submit"
                    disabled={!question.trim()}
                  >
                    Find an explanation →
                  </button>
                </div>
              </form>
              <div className="reading-control">
                <span>Reading level</span>
                <div className="segmented">
                  <button
                    aria-pressed={level === "short"}
                    onClick={() => setLevel("short")}
                  >
                    Simply
                  </button>
                  <button
                    aria-pressed={level === "detail"}
                    onClick={() => setLevel("detail")}
                  >
                    A little more
                  </button>
                </div>
              </div>
              {answer && (
                <div className="guide-answer" role="status">
                  <p className="eyebrow">
                    {answer.supported
                      ? "Related library explanation"
                      : "Outside our checked library"}
                  </p>
                  <h3 ref={answerHeading} tabIndex={-1}>
                    {answer.title}
                  </h3>
                  <p>{answer.text}</p>
                  <div className="guide-sources">
                    {answer.sourceIds.map((id) => (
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
                  {answer.activityId && (
                    <button
                      className="button secondary"
                      onClick={() => {
                        const relatedTopic = (
                          Object.keys(topics) as TopicId[]
                        ).find(
                          (id) =>
                            answer.sourceIds.includes(topics[id].source) &&
                            topics[id].activity === answer.activityId,
                        );
                        tryActivity(answer.activityId!, relatedTopic);
                      }}
                    >
                      Try a related activity →
                    </button>
                  )}
                </div>
              )}
              <p className="eyebrow question-prompt">
                {answer?.supported
                  ? "Keep exploring"
                  : "Or follow one of these questions"}
              </p>
              <div className="suggested-questions">
                {guideQuestions
                  .filter((item) => item.passageId !== answer?.passageId)
                  .filter(
                    (item) =>
                      passages.find((passage) => passage.id === item.passageId)
                        ?.world === guideWorld,
                  )
                  .map((item) => (
                    <button
                      key={item.passageId}
                      onClick={() => ask(item.question)}
                    >
                      {item.question}
                      <span aria-hidden="true">↗</span>
                    </button>
                  ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <footer>
        <span>Made for curious minds.</span>
        <span>New discoveries start with “why?”</span>
        <a
          href="https://github.com/afiapoks/discovery-island"
          target="_blank"
          rel="noreferrer"
        >
          About this project ↗
        </a>
      </footer>
    </>
  );
}
