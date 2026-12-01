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
import {
  answerWithContext,
  explainTriedQuestion,
  maxQuestionLength,
} from "./guide/libraryGuide";
import {
  isMissionTopic,
  observationWorld,
  type MissionTopic,
  type Observation,
} from "./learning/missions";
import { missions, worldMission } from "./content/missions";
import { connections } from "./content/connections";
import SpaceScene from "./components/SpaceScene";
import WorldScene from "./components/WorldScene";
import WorldIntro from "./components/WorldIntro";
import IslandHome from "./components/IslandHome";
import NatureLab from "./components/NatureLab";
import BodyLab from "./components/BodyLab";
import Experiments from "./components/Experiments";
import Quiz from "./components/Quiz";
import Mission from "./components/Mission";
import LearningTrail from "./components/LearningTrail";
import DiscoveryCollection from "./components/DiscoveryCollection";
import DiscoveryIcon, { type IconName } from "./components/DiscoveryIcon";
import {
  readProgress,
  progressKey,
  completeTopic,
  isCompleted,
} from "./learning/progress";
import {
  readProfile,
  profileKey,
  type LearnerProfile,
} from "./learning/profile";
import WelcomePage, {
  LearnerProfilePage,
  LearnerAvatar,
} from "./components/WelcomePage";

type View =
  | "learn"
  | "intro"
  | "home"
  | "explore"
  | "try"
  | "ask"
  | "play"
  | "mission"
  | "collection";

const navigation: { view: View; label: string; icon: IconName }[] = [
  { view: "learn", label: "Learn", icon: "learn" },
  { view: "home", label: "Explore", icon: "explore" },
  { view: "try", label: "Activities", icon: "activities" },
  { view: "ask", label: "Ask", icon: "ask" },
  { view: "collection", label: "Collection", icon: "collection" },
];

export default function App() {
  const [entry, setEntry] = useState<"welcome" | "profile" | "app">("welcome");
  const [profile, setProfile] = useState(readProfile);
  const [view, setView] = useState<View>("learn");
  const [world, setWorld] = useState<WorldId>("space");
  const [topicId, setTopicId] = useState<TopicId>("earth");
  const [activity, setActivity] = useState<ActivityId>("day-night");
  const [missionTopic, setMissionTopic] = useState<MissionTopic>("earth");
  // The latest real thing the learner did in an activity. It lives only in this
  // page's memory, is never saved, and is cleared when the scene goes away.
  const [observation, setObservation] = useState<Observation | null>(null);
  const [level, setLevel] = useState<ReadingLevel>(profile?.level ?? "short");
  const [progress, setProgress] = useState(readProgress);
  const visited = progress.visited;
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const answerHeading = useRef<HTMLHeadingElement>(null);
  const mainContent = useRef<HTMLElement>(null);
  // True after the first profile entry, so later profile edits skip the intro.
  const enteredApp = useRef(false);
  const topic = topics[topicId];
  const topicIds = worlds[world].topicIds;
  // An observation from another world can never describe this one.
  const sceneContext =
    observation && observationWorld(observation) === world
      ? observation
      : undefined;
  const answer =
    asked === null ? null : answerWithContext(asked, level, sceneContext);
  const guideWorld =
    passages.find((passage) => passage.id === answer?.passageId)?.world ??
    world;
  useEffect(() => {
    window.scrollTo(0, 0);
    // Topic links can remove the clicked button, so focus the new content too.
    // Missions, the guide, and world intros manage their own heading focus.
    if (view !== "ask" && view !== "mission" && view !== "intro")
      mainContent.current?.focus({ preventScroll: true });
  }, [view, world, entry, topicId]);
  useEffect(() => {
    // Leaving the activity ends what the guide may say about it. The Ask page
    // keeps it, so a learner can ask about what they just tried.
    if (view !== "ask") setObservation(null);
  }, [view]);
  useEffect(() => {
    // A selected suggestion disappears from the list. Keep keyboard focus on
    // its result rather than letting it fall back to the page body.
    if (view === "ask" && asked !== null) answerHeading.current?.focus();
  }, [asked, view]);
  useEffect(() => {
    try {
      window.localStorage.setItem(progressKey, JSON.stringify(progress));
    } catch {
      // Browsers that block storage can still use progress for this visit.
    }
  }, [progress]);
  const observe = (next: Observation) =>
    setObservation(next.kind === "reset" ? null : next);
  const tryActivity = (id: ActivityId, preferredTopic?: TopicId) => {
    setObservation(null);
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
    setProgress((current) =>
      current.visited.includes(id)
        ? current
        : { ...current, visited: [...current.visited, id] },
    );
  };
  const openTopic = (id: TopicId) => {
    pickTopic(id);
    setView("explore");
  };
  const startMission = (id: MissionTopic) => {
    pickTopic(id);
    setObservation(null);
    setMissionTopic(id);
    setView("mission");
  };
  // completeTopic returns the same object if the topic is already complete, so
  // a replay cannot award a discovery twice.
  const completeMission = (id: MissionTopic) =>
    setProgress((current) => completeTopic(current, id));
  const openWorld = (id: WorldId) => {
    setWorld(id);
    const first = worlds[id].topicIds[0];
    setTopicId(first);
    setActivity(topics[first].activity);
    setView("intro");
  };
  const finishQuiz = (id: WorldId, score: number) =>
    setProgress((current) => ({
      ...current,
      checkpoints: {
        ...current.checkpoints,
        [id]: Math.max(current.checkpoints[id] ?? 0, score),
      },
    }));
  const ask = (text: string) => {
    setQuestion(text);
    setAsked(text);
    setView("ask");
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (question.trim()) setAsked(question);
  };
  const enterProfile = (next: LearnerProfile) => {
    try {
      window.localStorage.setItem(profileKey, JSON.stringify(next));
    } catch {
      // The learner can still enter when browser storage is unavailable.
    }
    setProfile(next);
    setLevel(next.level);
    if (enteredApp.current) setView("learn");
    else openWorld("space");
    enteredApp.current = true;
    setEntry("app");
  };
  if (entry === "welcome")
    return (
      <WelcomePage
        onStart={() => setEntry("profile")}
        returning={profile?.nickname}
      />
    );
  if (entry === "profile")
    return (
      <LearnerProfilePage
        existing={profile}
        onEnter={enterProfile}
        onBack={() => setEntry("welcome")}
      />
    );
  return (
    <div className={`discovery-app view-${view}`}>
      <a className="skip-link" href="#main-content">
        Skip to discoveries
      </a>
      <aside className="learning-sidebar">
        <button
          className="brand"
          onClick={() => setView("learn")}
          aria-label="Discovery Island learning trail"
        >
          <span>
            discovery
            <span className="brand-second">
              island<span className="brand-dot">.</span>
            </span>
          </span>
        </button>
        <nav aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.view}
              aria-current={
                view === item.view ||
                (item.view === "home" && view === "explore") ||
                (item.view === "learn" &&
                  (view === "play" || view === "mission" || view === "intro"))
                  ? "page"
                  : undefined
              }
              onClick={() => setView(item.view)}
            >
              <DiscoveryIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <p className="sidebar-note">
          Little questions.
          <br />
          Big discoveries.
        </p>
      </aside>
      <div className="discovery-content">
        <header className="learning-topbar">
          <div
            className="learning-worlds"
            role="group"
            aria-label="Choose a world"
          >
            {(Object.keys(worlds) as WorldId[]).map((id) => (
              <button
                key={id}
                aria-pressed={world === id}
                onClick={() => openWorld(id)}
              >
                <DiscoveryIcon name={id} />
                <span>{worlds[id].name}</span>
              </button>
            ))}
          </div>
          <div className="learning-tools">
            <button
              className="learning-total"
              onClick={() => setView("collection")}
              aria-label={`Open collection: ${visited.length} topics visited`}
            >
              <DiscoveryIcon name="collection" />
              <span>
                {visited.length}
                <span className="total-label"> topics visited</span>
              </span>
            </button>
            <button
              className="learner-profile-button"
              aria-label="Your learner profile"
              onClick={() => setEntry("profile")}
            >
              <LearnerAvatar avatar={profile?.avatar ?? "buddy"} />
              <span>{profile?.nickname}</span>
            </button>
          </div>
        </header>
        <main id="main-content" ref={mainContent} tabIndex={-1}>
          {view === "learn" && (
            <LearningTrail
              world={world}
              progress={progress}
              onTopic={openTopic}
              onQuiz={() => setView("play")}
              onMission={() => startMission(worldMission[world])}
            />
          )}
          {view === "intro" && (
            <WorldIntro
              key={world}
              world={world}
              onEnter={() => setView("learn")}
              onAsk={ask}
              onMission={() => startMission(worldMission[world])}
            />
          )}
          {view === "collection" && (
            <DiscoveryCollection
              progress={progress}
              onTopic={openTopic}
              onLearn={() => setView("learn")}
            />
          )}
          {view === "home" && (
            <IslandHome
              visited={visited}
              onWorld={openWorld}
              onTopic={openTopic}
            />
          )}
          {(["explore", "try", "ask", "play", "mission"] as View[]).includes(
            view,
          ) && (
            <div className="world-navigation">
              <button className="text-button" onClick={() => setView("learn")}>
                ← Back to my trail
              </button>
              <span className="world-badge">
                {worlds[world].name} ·{" "}
                {view === "play"
                  ? "Checkpoint"
                  : view === "mission"
                    ? `${missions[missionTopic].title} mission`
                    : view === "ask"
                      ? "Library guide"
                      : topics[topicId].name}
              </span>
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
                  {isMissionTopic(topicId) && (
                    <button
                      className="button secondary full"
                      onClick={() => startMission(topicId)}
                    >
                      Start the mission: {missions[topicId].title} →
                      {isCompleted(progress, topicId) && " (finished)"}
                    </button>
                  )}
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
                    {!connections.some(
                      (link) =>
                        link.from === topicId && link.to === topic.related,
                    ) && (
                      <button
                        className="text-button"
                        onClick={() => openTopic(topic.related)}
                      >
                        Discover {topics[topic.related].name}{" "}
                        <span>
                          · {worlds[topics[topic.related].world].name}
                        </span>{" "}
                        ↗
                      </button>
                    )}
                    {connections
                      .filter((link) => link.from === topicId)
                      .map((link) => (
                        <div className="connection-card" key={link.to}>
                          <p>{link.reason}</p>
                          <button
                            className="text-button"
                            onClick={() => openTopic(link.to)}
                          >
                            Discover {topics[link.to].name}{" "}
                            <span>
                              · {worlds[topics[link.to].world].name}
                            </span>{" "}
                            ↗
                          </button>
                          <span className="connection-sources">
                            {link.sources.map((id) => (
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
                          </span>
                        </div>
                      ))}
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
              onObserve={observe}
            />
          )}
          {view === "try" && world === "animals" && (
            <NatureLab
              activity={activity}
              onChange={tryActivity}
              onPlay={() => setView("play")}
              onObserve={observe}
            />
          )}
          {view === "try" && world === "body" && (
            <BodyLab
              key={topicId}
              start={topicId}
              level={level}
              onPlay={() => setView("play")}
              onObserve={observe}
            />
          )}
          {view === "try" && sceneContext && (
            <div className="try-explain">
              <button
                className="button secondary"
                onClick={() => ask(explainTriedQuestion)}
              >
                Explain what I tried
              </button>
              <span className="small-note">
                A prepared answer from our library, not live AI.
              </span>
            </div>
          )}
          {view === "mission" && (
            <Mission
              key={missionTopic}
              topic={missionTopic}
              level={level}
              onLevel={setLevel}
              completed={isCompleted(progress, missionTopic)}
              onComplete={completeMission}
              onCollection={() => setView("collection")}
              onTrail={() => setView("learn")}
              onObserve={observe}
            />
          )}
          {view === "play" && (
            <Quiz
              key={world}
              world={world}
              onTry={tryActivity}
              onComplete={finishQuiz}
              onTrail={() => setView("learn")}
            />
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
                {sceneContext && (
                  <div className="try-explain">
                    <button
                      className="button secondary"
                      onClick={() => ask(explainTriedQuestion)}
                    >
                      Explain what I tried
                    </button>
                    <span className="small-note">
                      Or ask: Why did that happen?
                    </span>
                  </div>
                )}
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
                      {answer.scene
                        ? "About what you tried"
                        : answer.needsAction
                          ? "Try something first"
                          : answer.supported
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
                          const relatedTopic =
                            answer.topicId ??
                            (Object.keys(topics) as TopicId[]).find(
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
                        passages.find(
                          (passage) => passage.id === item.passageId,
                        )?.world === guideWorld,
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
      </div>
    </div>
  );
}
