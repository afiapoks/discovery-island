import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  avatarIds,
  type AvatarId,
  type LearnerProfile,
} from "../learning/profile";
import type { ReadingLevel } from "../content/library";
import TopicArt from "./TopicArt";
import DiscoveryIcon, { ExplorerBuddy } from "./DiscoveryIcon";

export function LearnerAvatar({ avatar }: { avatar: AvatarId }) {
  return avatar === "buddy" ? (
    <ExplorerBuddy />
  ) : (
    <TopicArt topic={avatar} size={75} />
  );
}

function WelcomeArt() {
  return (
    <div className="welcome-art" aria-hidden="true">
      <span className="welcome-spark spark-one">✦</span>
      <span className="welcome-spark spark-two">✦</span>
      <div className="welcome-question">What makes you wonder?</div>
      <svg className="welcome-book" viewBox="0 0 460 350">
        <path
          d="M39 66q87-15 187 16 96-31 193-16v230q-98-9-193 22-98-31-187-22Z"
          fill="#da7a2d"
        />
        <path
          d="M47 56q85-13 179 18 94-31 185-18v227q-97-12-185 20-88-32-179-20Z"
          fill="#fff8e2"
          stroke="#e4be8b"
          strokeWidth="3"
        />
        <path d="M226 74v229" fill="none" stroke="#e4be8b" strokeWidth="4" />
        <path d="M245 65v64l13-11 12 11V61" fill="#4f9d9c" />
        <g transform="translate(65 80)">
          <TopicArt topic="earth" size={128} />
        </g>
        <g transform="translate(259 134)">
          <TopicArt topic="butterfly" size={112} />
        </g>
        <path
          d="M81 218h97M81 235h76M81 252h87M265 85h103M265 102h75M263 253h108"
          stroke="#d7c5a6"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M371 43c-15 16-20 40-17 59"
          fill="none"
          stroke="#326e92"
          strokeWidth="4"
        />
        <path d="m369 44 16-8-5 17-13 3Z" fill="#80b9c9" />
      </svg>
      <div className="welcome-buddy">
        <ExplorerBuddy />
      </div>
      <span className="welcome-sticker">
        <DiscoveryIcon name="explore" /> Follow your curiosity
      </span>
    </div>
  );
}

export default function WelcomePage({
  onStart,
  returning,
}: {
  onStart: () => void;
  returning?: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  return (
    <div className="welcome-page">
      <a className="skip-link" href="#welcome-main">
        Skip to welcome
      </a>
      <header className="welcome-header">
        <span className="welcome-brand">
          <DiscoveryIcon name="collection" /> discovery island<span>.</span>
        </span>
        <button className="welcome-profile-button" onClick={onStart}>
          {returning ? "My learner profile" : "Get started"} →
        </button>
      </header>
      <main id="welcome-main" className="welcome-main">
        <section className="welcome-hero" aria-labelledby="welcome-title">
          <div className="welcome-copy">
            <p className="eyebrow">Your own little world of knowledge</p>
            <h1 id="welcome-title" ref={heading} tabIndex={-1}>
              A little curiosity.
              <br />
              <span>A whole world.</span>
            </h1>
            <p>
              Chase the sunlight. Follow a butterfly. Peek inside yourself. Big
              discoveries begin with little questions.
            </p>
            <button className="button primary welcome-start" onClick={onStart}>
              {returning ? "Continue your adventure" : "Start discovering"}{" "}
              <span aria-hidden="true">→</span>
            </button>
            <p className="welcome-caption">
              {returning
                ? `Welcome back, ${returning}. Your discoveries are waiting.`
                : "Pick a nickname and a buddy. Then come on in."}
            </p>
          </div>
          <WelcomeArt />
        </section>
        <section
          className="welcome-worlds"
          aria-labelledby="welcome-worlds-title"
        >
          <div className="welcome-section-heading">
            <p className="eyebrow">One island. Three connected worlds.</p>
            <h2 id="welcome-worlds-title">So much to wonder about.</h2>
          </div>
          <div className="welcome-world-grid">
            <article>
              <span className="welcome-world-art">
                <TopicArt topic="earth" size={85} />
              </span>
              <div>
                <h3>Look up.</h3>
                <p>Meet Earth, the Moon, and the Sun.</p>
                <span>SPACE</span>
              </div>
            </article>
            <article>
              <span className="welcome-world-art">
                <TopicArt topic="frog" size={85} />
              </span>
              <div>
                <h3>Look closer.</h3>
                <p>Discover the little wonders of life.</p>
                <span>ANIMALS</span>
              </div>
            </article>
            <article>
              <span className="welcome-world-art">
                <TopicArt topic="heart" size={85} />
              </span>
              <div>
                <h3>Look inside.</h3>
                <p>Meet your body's amazing team.</p>
                <span>HUMAN BODY</span>
              </div>
            </article>
          </div>
        </section>
        <div className="welcome-how">
          <DiscoveryIcon name="activities" />
          <p>
            <strong>Explore. Ask. Try. Discover.</strong>
            <br />
            Pictures, simple explanations, hands-on activities, and little
            quizzes.
          </p>
        </div>
      </main>
      <footer className="welcome-footer">
        <span>Made for curious minds.</span>
        <span>Let your next “why?” take you somewhere new.</span>
      </footer>
    </div>
  );
}

export function LearnerProfilePage({
  existing,
  onEnter,
  onBack,
}: {
  existing: LearnerProfile | null;
  onEnter: (profile: LearnerProfile) => void;
  onBack: () => void;
}) {
  const [nickname, setNickname] = useState(existing?.nickname ?? "");
  const [avatar, setAvatar] = useState<AvatarId>(existing?.avatar ?? "buddy");
  const [level, setLevel] = useState<ReadingLevel>(existing?.level ?? "short");
  const nicknameField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    nicknameField.current?.focus();
  }, []);
  const enter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (nickname.trim()) onEnter({ nickname: nickname.trim(), avatar, level });
  };
  return (
    <div className="profile-page">
      <header className="welcome-header">
        <span className="welcome-brand">
          <DiscoveryIcon name="collection" /> discovery island<span>.</span>
        </span>
        <button className="welcome-profile-button" onClick={onBack}>
          ← Welcome page
        </button>
      </header>
      <main className="profile-main">
        <div className="profile-card">
          <div className="profile-avatar-preview">
            <LearnerAvatar avatar={avatar} />
          </div>
          <p className="eyebrow">Your learner profile</p>
          <h1>
            {existing
              ? `Welcome back, ${existing.nickname}!`
              : "Who's ready to explore?"}
          </h1>
          <p>
            A nickname is all you need. Your discoveries stay on this device.
          </p>
          <form onSubmit={enter}>
            <label htmlFor="learner-nickname">Pick a nickname</label>
            <input
              id="learner-nickname"
              ref={nicknameField}
              value={nickname}
              maxLength={24}
              required
              onChange={(event) => setNickname(event.target.value)}
              placeholder="Try Star Explorer"
              autoComplete="off"
              aria-describedby="nickname-help"
            />
            <p id="nickname-help">
              Use a fun nickname instead of your real name.
            </p>
            <fieldset className="avatar-picker">
              <legend>Choose your explorer buddy</legend>
              {avatarIds.map((id) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={avatar === id}
                  aria-label={`Choose ${id === "buddy" ? "island buddy" : id} avatar`}
                  onClick={() => setAvatar(id)}
                >
                  <LearnerAvatar avatar={id} />
                </button>
              ))}
            </fieldset>
            <fieldset className="profile-reading">
              <legend>How do you like your explanations?</legend>
              <button
                type="button"
                aria-pressed={level === "short"}
                onClick={() => setLevel("short")}
              >
                Short & simple
              </button>
              <button
                type="button"
                aria-pressed={level === "detail"}
                onClick={() => setLevel("detail")}
              >
                A little more detail
              </button>
            </fieldset>
            <button
              className="button primary profile-enter"
              disabled={!nickname.trim()}
            >
              Enter Discovery Island →
            </button>
          </form>
          <p className="profile-device-note">
            One learner profile in this browser. You can edit your nickname and
            buddy anytime.
          </p>
        </div>
      </main>
    </div>
  );
}
