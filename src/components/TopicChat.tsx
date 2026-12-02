import { useEffect, useId, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { activities, sources, topics, type ReadingLevel, type TopicId } from "../content/library";
import {
  assistantContent,
  chatSceneKey,
  maxHistory,
  maxMessageChars,
  observationBelongs,
  recentHistory,
  replySources,
  type ChatMessage,
  type ChatReply,
} from "../guide/chat";
import { chatClient, validReviewCode } from "../guide/chatClient";
import { fallbackMessage, type FallbackReason } from "../guide/liveGuide";
import type { Observation } from "../learning/missions";

type Turn = { id: number; role: "user"; text: string } | { id: number; role: "assistant"; reply: ChatReply };

/** A short conversation for this topic/view. Draft text stays in App memory. */
export default function TopicChat({
  topicId,
  level,
  observation,
  draft,
  onDraftChange,
  reviewCode,
  onReviewCodeChange,
  onActivity,
}: {
  topicId: TopicId;
  level: ReadingLevel;
  observation?: Observation;
  draft: string;
  onDraftChange: Dispatch<SetStateAction<string>>;
  reviewCode: string;
  onReviewCodeChange: (code: string) => void;
  onActivity: (topic: TopicId) => void;
}) {
  const id = useId();
  const topic = topics[topicId];
  const scene = observationBelongs(topicId, observation) ? observation : undefined;
  const contextKey = `${topicId}|${level}|${chatSceneKey(scene)}`;
  const latestContext = useRef(contextKey);
  latestContext.current = contextKey;
  const latestDraft = useRef(draft);
  latestDraft.current = draft;
  const previousContext = useRef(contextKey);
  const latestAccess = useRef(reviewCode);
  latestAccess.current = reviewCode;
  const previousAccess = useRef(reviewCode);
  const [codeDraft, setCodeDraft] = useState("");
  const [adultReviewer, setAdultReviewer] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [failure, setFailure] = useState<FallbackReason | null>(null);
  const [focusReply, setFocusReply] = useState<{ id: number; context: string } | null>(null);
  const nextId = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const replyHeading = useRef<HTMLHeadingElement>(null);
  const textbox = useRef<HTMLTextAreaElement>(null);
  const loading = pending !== null;

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (previousAccess.current === reviewCode) return;
    previousAccess.current = reviewCode;
    controller.current?.abort();
    controller.current = null;
    setPending(null);
    setTurns([]);
    setFailure(null);
    setFocusReply(null);
    setNote(reviewCode ? "Review code added. Send your science question to try the live demo." : "Review code forgotten. Your question is still here.");
  }, [reviewCode]);
  useEffect(() => {
    if (previousContext.current === contextKey) return;
    previousContext.current = contextKey;
    const active = controller.current;
    if (active) {
      active.abort();
      controller.current = null;
      setPending(null);
      setFailure(null);
      setNote("Your question is still here. Send it again when you are ready.");
    }
  }, [contextKey]);
  useEffect(() => {
    if (focusReply && latestContext.current === focusReply.context && latestDraft.current === "")
      replyHeading.current?.focus({ preventScroll: true });
  }, [focusReply]);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (controller.current || !draft.trim()) return;
    const sentDraft = draft;
    const message = sentDraft.trim();
    const mine = new AbortController();
    const sentContext = contextKey;
    const sentAccess = reviewCode;
    const history: ChatMessage[] = recentHistory(turns.map((turn) => ({
      role: turn.role,
      content: turn.role === "user" ? turn.text : assistantContent(turn.reply),
    })));
    controller.current = mine;
    setPending(message);
    setFailure(null);
    setNote("The AI is thinking about your question…");
    void chatClient.send({ topicId, level, message, history, ...(scene ? { observation: scene } : {}) }, mine.signal, sentAccess).then((result) => {
      if (mine.signal.aborted || controller.current !== mine || latestContext.current !== sentContext || latestAccess.current !== sentAccess) return;
      controller.current = null;
      setPending(null);
      if (result.status === "ok") {
        const userId = nextId.current++;
        const assistantId = nextId.current++;
        setTurns((current) => [...current,
          { id: userId, role: "user" as const, text: message },
          { id: assistantId, role: "assistant" as const, reply: result.reply },
        ].slice(-maxHistory));
        // An edited next question belongs to the learner, even if the previous
        // reply arrives while they are typing it.
        if (latestDraft.current === sentDraft) setFocusReply({ id: assistantId, context: sentContext });
        onDraftChange((current) => current === sentDraft ? "" : current);
        setNote("The AI reply is ready.");
      } else if (result.status === "fallback") {
        setFailure(result.reason);
        setNote(fallbackMessage(result.reason));
      } else setNote("");
    });
  };
  const clear = () => {
    controller.current?.abort();
    controller.current = null;
    setPending(null);
    setTurns([]);
    setFailure(null);
    setNote("");
    setFocusReply(null);
    onDraftChange("");
    textbox.current?.focus();
  };
  const stop = () => {
    controller.current?.abort();
    controller.current = null;
    setPending(null);
    setFailure(null);
    setNote("Reply stopped. You can send your question when you are ready.");
    textbox.current?.focus();
  };
  const useCode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = codeDraft.trim();
    if (!adultReviewer || !validReviewCode(code)) return;
    onReviewCodeChange(code);
    setCodeDraft("");
    setAdultReviewer(false);
    textbox.current?.focus();
    // Saving access never sends a question. Send is a separate explicit action.
  };

  return (
    <section className="topic-chat" aria-labelledby={`${id}-title`}>
      <div className="chat-heading">
        <div>
          <p className="eyebrow">Science chat · AI</p>
          <h2 id={`${id}-title`}>Ask about {topic.name}</h2>
        </div>
        {turns.length > 0 && <button className="text-button" type="button" onClick={clear}>Clear chat</button>}
        {loading && <button className="text-button" type="button" onClick={stop}>Stop reply</button>}
        {reviewCode && <button className="text-button" type="button" onClick={() => { onReviewCodeChange(""); textbox.current?.focus(); }}>Forget review code</button>}
      </div>
      <p className="small-note">Live chat is an adult reviewer demo. Everyone can explore the checked lessons and activities.</p>
      <p className="chat-invitation">Ask in your own words, ask for a simpler explanation, or answer the AI’s question.</p>
      <p id={`${id}-privacy`} className="chat-privacy small-note">Your questions and recent chat go to OpenAI. Leave out names, contact details, and private information.</p>
      <div className="chat-transcript" aria-label="Conversation" aria-busy={loading}>
        {turns.map((turn) => turn.role === "user" ? (
          <div className="chat-bubble chat-user" key={turn.id}>
            <p className="eyebrow">You</p><p>{turn.text}</p>
          </div>
        ) : (
          <div className="chat-bubble chat-assistant" key={turn.id}>
            <h3 ref={turn.id === focusReply?.id ? replyHeading : undefined} tabIndex={-1}>
              {turn.reply.kind === "answer" ? "AI explanation · From the checked material"
                : turn.reply.kind === "background" ? "AI background · Beyond the checked material"
                  : "AI reply"}
            </h3>
            <p>{turn.reply.text}</p>
            {turn.reply.followUp && <div className="chat-follow-up"><p className="eyebrow">Want to think about it?</p><p>{turn.reply.followUp}</p><p className="small-note">You can answer below, or ask something else.</p></div>}
            {turn.reply.kind === "answer" && <>
              <div className="guide-sources">{replySources(turn.reply, topicId).map((source) => <a key={source} className="source-link" href={sources[source].url} target="_blank" rel="noreferrer">{sources[source].title} ↗</a>)}</div>
              <button className="text-button" type="button" onClick={() => onActivity(topicId)}>Try {activities[topic.activity].name} →</button>
            </>}
          </div>
        ))}
        {pending !== null && <div className="chat-bubble chat-user"><p className="eyebrow">Your question</p><p>{pending}</p></div>}
      </div>
      {/* Status is outside the busy transcript, so loading is announced now. */}
      <p className="chat-status" role="status">{note}</p>
      {failure === "review-access" && <form className="review-access" onSubmit={useCode}>
        <h3>Adult reviewer demo</h3>
        <p className="small-note">Use the private code in the judge testing instructions. It stays in this page only.</p>
        <label htmlFor={`${id}-code`}>Private review code</label>
        <input id={`${id}-code`} type="password" autoComplete="off" maxLength={80} value={codeDraft} onChange={(event) => setCodeDraft(event.target.value)} />
        <label className="review-confirm"><input type="checkbox" checked={adultReviewer} onChange={(event) => setAdultReviewer(event.target.checked)} /> I am an adult reviewer</label>
        <button className="button secondary" type="submit" disabled={!adultReviewer || !validReviewCode(codeDraft.trim())}>Use review code</button>
      </form>}
      {failure && failure !== "private" && <div className="chat-fallback">
        <p className="eyebrow">From our checked library</p><p>{topic[level]}</p>
        <a className="source-link" href={sources[topic.source].url} target="_blank" rel="noreferrer">{sources[topic.source].title} ↗</a>
      </div>}
      <form className="chat-form" onSubmit={send}>
        <label htmlFor={`${id}-message`}>Your question or answer</label>
        <textarea ref={textbox} id={`${id}-message`} aria-describedby={`${id}-privacy`} value={draft} maxLength={maxMessageChars} rows={3} onChange={(event) => onDraftChange(event.target.value)} placeholder="What made you wonder?" />
        <div className="chat-send-row"><span className="small-note">{draft.length}/{maxMessageChars}</span><button className="button primary" type="submit" aria-disabled={loading || !draft.trim()}>Send →</button></div>
      </form>
    </section>
  );
}
