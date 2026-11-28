import { useState } from "react";
import {
  searchTopics,
  topics,
  worlds,
  type TopicId,
  type WorldId,
} from "../content/library";
import TopicArt from "./TopicArt";

const worldIds: WorldId[] = ["space", "animals", "body"];

function IslandPicture() {
  return (
    <svg className="island-picture" viewBox="0 0 960 440" aria-hidden="true">
      <rect width="960" height="440" rx="28" fill="#e6eff0" />
      <circle cx="835" cy="73" r="31" fill="#f2d28b" />
      <g fill="#faf8f0">
        <ellipse cx="155" cy="65" rx="57" ry="13" />
        <ellipse cx="589" cy="49" rx="68" ry="13" />
      </g>
      <path
        d="M0 270Q150 170 301 231Q430 142 621 217Q792 156 960 259V440H0Z"
        fill="#c3d4b1"
      />
      <path d="M0 330Q150 256 325 312Q566 235 960 312V440H0Z" fill="#a9c197" />
      <ellipse cx="480" cy="353" rx="407" ry="68" fill="#97b58c" />
      <path
        d="M218 267Q358 409 519 291Q622 249 755 312"
        stroke="#f1e6c8"
        strokeWidth="23"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="450" cy="332" rx="83" ry="29" fill="#83bfc6" />
      <g transform="translate(198 139)">
        <path d="M-61 42a61 61 0 0 1 122 0" fill="#9faecc" />
        <rect x="-61" y="42" width="122" height="89" rx="5" fill="#f3ead8" />
        <path d="M-4-14l37 56" stroke="#586c8a" strokeWidth="8" />
        <rect x="-15" y="81" width="30" height="50" rx="15" fill="#677e98" />
        <path d="M-45 61h19M26 61h19" stroke="#a9b9cc" strokeWidth="14" />
      </g>
      <g fill="#6d9674">
        <path d="M429 104l-39 107h78zM523 81l-46 130h92zM583 123l-34 94h68z" />
      </g>
      <g stroke="#668361" strokeWidth="10">
        <path d="M429 189v76M523 187v80M583 193v62" />
      </g>
      <g transform="translate(755 171)">
        <rect x="-67" y="30" width="134" height="117" rx="7" fill="#f3d9c7" />
        <path d="M-80 36L0-26l80 62" fill="#b97c70" />
        <rect x="-38" y="59" width="76" height="56" rx="12" fill="#fff2dd" />
        <path d="M0 105C-30 81-12 62 0 76C12 62 30 81 0 105" fill="#d2847b" />
      </g>
      <g fill="#e7c273">
        {[106, 336, 635, 879].map((x) => (
          <g key={x} transform={`translate(${x} 343)`}>
            <circle cy="-15" r="8" />
            <path d="M0-8v19" stroke="#6b8860" strokeWidth="3" />
          </g>
        ))}
      </g>
      <path
        d="M0 406q110-18 220 0t220 0t220 0t300 0"
        stroke="#aecfd0"
        strokeWidth="5"
        fill="none"
      />
    </svg>
  );
}

export default function IslandHome({
  visited,
  onWorld,
  onTopic,
}: {
  visited: TopicId[];
  onWorld: (world: WorldId) => void;
  onTopic: (topic: TopicId) => void;
}) {
  const [query, setQuery] = useState("");
  const matches = query.trim()
    ? searchTopics(query)
    : (Object.keys(topics) as TopicId[]);
  return (
    <section className="island-home" aria-labelledby="home-title">
      <div className="intro home-intro">
        <div>
          <p className="eyebrow">Your illustrated little encyclopedia</p>
          <h1 id="home-title">
            One little island.
            <br />
            <span>So much to discover.</span>
          </h1>
        </div>
        <p>
          Follow a butterfly. Peek inside yourself.
          <br />
          Look up at the Moon. See where curiosity takes you.
        </p>
      </div>
      <div
        className="island-map"
        aria-label="Choose a world on Discovery Island"
      >
        <IslandPicture />
        {worldIds.map((id, index) => (
          <button
            key={id}
            className={`map-stop map-${id}`}
            onClick={() => onWorld(id)}
          >
            <span className="map-number">0{index + 1}</span>
            <span>{worlds[id].name}</span>
            <span aria-hidden="true">↗</span>
          </button>
        ))}
        <span className="map-note">Three worlds. Follow any path.</span>
      </div>
      <div className="world-cards">
        {worldIds.map((id) => (
          <button key={id} className="world-card" onClick={() => onWorld(id)}>
            <span
              className="world-card-art"
              style={{ background: worlds[id].color }}
            >
              <TopicArt topic={worlds[id].topicIds[0]} size={100} />
            </span>
            <span className="eyebrow">{worlds[id].tag}</span>
            <h2>
              {worlds[id].name} <span aria-hidden="true">↗</span>
            </h2>
            <p>{worlds[id].description}</p>
            <span className="world-progress">
              {visited.filter((topic) => topics[topic].world === id).length} of{" "}
              {worlds[id].topicIds.length} discoveries visited
            </span>
          </button>
        ))}
      </div>
      <section className="topic-index" aria-labelledby="index-title">
        <div className="index-heading">
          <div>
            <p className="eyebrow">A curiosity can start anywhere</p>
            <h2 id="index-title">Browse the encyclopedia</h2>
          </div>
          <div className="index-search">
            <label htmlFor="topic-search">Find a topic</label>
            <input
              id="topic-search"
              maxLength={80}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try frog, oxygen, or Moon"
              type="search"
            />
          </div>
        </div>
        <p className="index-count" role="status">
          {matches.length
            ? `${matches.length} discoveries to explore`
            : "No matching topic yet. Try an animal, body part, or Space neighbor."}
        </p>
        <div className="index-topics">
          {matches.map((id) => (
            <button key={id} onClick={() => onTopic(id)}>
              <TopicArt topic={id} size={44} />
              <span>
                {topics[id].name}
                <small>{worlds[topics[id].world].name}</small>
              </span>
              <span className="index-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          ))}
        </div>
      </section>
    </section>
  );
}
