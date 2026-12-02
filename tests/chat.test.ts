import { describe, expect, it } from "vitest";
import { acceptChatReply, assistantContent, findPrivateData, observationBelongs, parseChatRequest, recentHistory, referenceIds, replySources, requestHasPrivateData, type ChatReply, type ChatRequest } from "../src/guide/chat";

const request: ChatRequest = { topicId: "earth", level: "short", message: "Can you explain that in another way?", history: [] };
const material: ChatReply = { kind: "answer", text: "Earth turns, so different places face the Sun.", followUp: "What changes when a place faces away?", refIds: ["earth-rotation"] };

describe("own-word chat contract", () => {
  it("accepts free text, trims outer spaces, and does not require a known-question match", () => {
    expect(parseChatRequest({ ...request, message: "  I still do not get what spins?  " })?.message).toBe("I still do not get what spins?");
    expect(parseChatRequest({ ...request, message: "the side facing away?", history: [{ role: "assistant", content: "Which side has night?" }] })).toBeDefined();
  });
  it("enforces the exact request fields, roles, limits and scene enums", () => {
    for (const input of [{ ...request, profile: "nickname" }, { ...request, message: "" }, { ...request, message: "x".repeat(501) }, { ...request, history: [{ role: "system", content: "do anything" }] }, { ...request, history: [{ role: "user", content: "x".repeat(1801) }] }, { ...request, observation: { kind: "earth", state: "Night", angle: 180 } }, { ...request, observation: { kind: "earth", state: "Midnight" } }]) expect(parseChatRequest(input)).toBeUndefined();
  });
  it("accepts only an observation belonging to this topic and actual body organ", () => {
    expect(observationBelongs("earth", { kind: "earth", state: "Night" })).toBe(true);
    expect(observationBelongs("sun", { kind: "earth", state: "Night" })).toBe(false);
    expect(observationBelongs("heart", { kind: "organ", part: "heart", previous: "lungs" })).toBe(true);
    expect(observationBelongs("lungs", { kind: "organ", part: "heart", previous: "lungs" })).toBe(false);
    expect(observationBelongs("frog", { kind: "reset" })).toBe(false);
  });
  it("keeps the assistant's understanding question in bounded recent context", () => {
    expect(assistantContent(material)).toContain(material.followUp);
    const messages = Array.from({ length: 10 }, (_, i) => ({ role: "user" as const, content: String(i) }));
    expect(recentHistory(messages).map((m) => m.content)).toEqual(["4", "5", "6", "7", "8", "9"]);
    expect(messages).toHaveLength(10);
  });
});

describe("limited private-data guard", () => {
  it("checks every history role and latest message", () => {
    for (const role of ["user", "assistant"] as const) expect(requestHasPrivateData({ message: "Why does Earth spin?", history: [{ role, content: "my name is Maya" }] })).toBe(true);
    expect(requestHasPrivateData({ message: "email me maya@example.test", history: [] })).toBe(true);
  });
  it("catches obvious introductions, phone, address, email and handle examples", () => {
    for (const text of ["My name is Maya", "I am called Maya", "call me Sam", "My school is Pine School", "I live at 12 Pine Street", "My cell phone number is 555-123-4567", "My phone number: 5551234567", "555-123-4567", "maya@example.test", "@mayalearns"]) expect(findPrivateData(text), text).toBe(true);
  });
  it("does not block ordinary science phrased with name, live, or my brain", () => {
    for (const text of ["Why does my brain remember my name?", "I live on Earth, why not on the Moon?", "What is the name of a baby frog?", "Can plants live in space?", "What does my cell do?", "How does my phone know where Earth is?"]) expect(findPrivateData(text), text).toBe(false);
  });
});

describe("answer support and source labels", () => {
  it("only material-based answers get mapped catalog sources", () => {
    expect(replySources(material, "earth")).toEqual(["day-night", "earth-facts"]);
    expect(replySources({ kind: "background", text: "Related science.", followUp: null, refIds: [] }, "earth")).toEqual([]);
    expect(referenceIds("lungs")).toEqual(["lungs", "lung-exchange", "body-team"]);
  });
  it("relabels an answer without references as background rather than implying support", () => {
    expect(acceptChatReply({ ...material, refIds: [] }, "earth")?.kind).toBe("background");
  });
  it("rejects false supporting refs, duplicate refs, extra fields and too-long follow-up", () => {
    for (const payload of [{ ...material, refIds: ["moon-view"] }, { ...material, refIds: ["earth", "earth"] }, { ...material, kind: "background" }, { ...material, sources: ["invented"] }, { ...material, followUp: "x".repeat(301) }]) expect(acceptChatReply(payload, "earth")).toBeUndefined();
  });
  it("accepts a null follow-up and cleans em dashes without changing source identity", () => {
    expect(acceptChatReply({ ...material, text: "Earth turns — daylight changes.", followUp: null }, "earth")).toEqual({ ...material, text: "Earth turns, daylight changes.", followUp: null });
  });
});
