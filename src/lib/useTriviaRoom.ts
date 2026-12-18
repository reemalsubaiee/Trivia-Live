"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { fetchQuestions } from "./opentdb";
import { getSupabase } from "./supabase";
import {
  buildQuestions,
  makeId,
  makePin,
  pickFiftyRemovals,
  pointsFor,
  QUESTION_TIME_MS,
  QUESTIONS_PER_GAME,
  type GameSnapshot,
  type Phase,
  type Question,
} from "./trivia";

/*
 * How online play works
 * ---------------------
 * Everyone in a game joins the Supabase Realtime channel "trivia:<PIN>".
 * - Presence tells everyone who is connected (and when someone leaves).
 * - The host's browser runs the game: it keeps the questions, scores and timer,
 *   and broadcasts a "state" snapshot to all players whenever anything changes.
 * - Players broadcast an "answer" message; the host scores it.
 * A question ends when every connected player has answered, or after 15 seconds.
 */

export type Role = "host" | "player";
export type Me = { id: string; name: string };
type PresenceMeta = { id: string; name: string; isHost: boolean };
type AnswerMessage = { id: string; qIndex: number; choice: number; timeLeftMs: number };
type FiftyRequest = { id: string; qIndex: number };
type FiftyResult = { id: string; qIndex: number; removed: number[] };

type HostPlayer = {
  id: string;
  name: string;
  isHost: boolean;
  present: boolean;
  score: number;
  lastGain: number;
  lastChoice: number | null;
  answeredQ: number;
  choice: number | null;
  timeLeftMs: number;
  usedFifty: boolean;
  /** The question the 50/50 was used on, and the answers it removed. */
  fiftyQ: number;
  fiftyRemoved: number[];
};

function newHostPlayer(id: string, name: string, isHost: boolean): HostPlayer {
  return {
    id,
    name,
    isHost,
    present: true,
    score: 0,
    lastGain: 0,
    lastChoice: null,
    answeredQ: -1,
    choice: null,
    timeLeftMs: 0,
    usedFifty: false,
    fiftyQ: -1,
    fiftyRemoved: [],
  };
}

type HostEngine = {
  questions: Question[];
  phase: Phase;
  qIndex: number;
  deadline: number;
  players: Map<string, HostPlayer>;
  /** Players the current question waits for. */
  expected: Set<string>;
  timer: ReturnType<typeof setTimeout> | null;
};

/** Grace period for network lag when the host checks a reported answer time. */
const LAG_ALLOWANCE_MS = 1500;
/** A player gives up joining if no host answers within this time. */
const JOIN_TIMEOUT_MS = 7000;

function resetScores(engine: HostEngine) {
  for (const p of engine.players.values()) {
    p.score = 0;
    p.lastGain = 0;
    p.lastChoice = null;
    p.answeredQ = -1;
    p.usedFifty = false;
    p.fiftyQ = -1;
    p.fiftyRemoved = [];
  }
}

export function useTriviaRoom() {
  const [me, setMe] = useState<Me | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [pin, setPin] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [myAnswer, setMyAnswer] = useState<{ qIndex: number; choice: number } | null>(null);
  /** When the current question's time runs out, on this device's clock. */
  const [deadline, setDeadline] = useState<number | null>(null);
  const [hostGone, setHostGone] = useState(false);
  /** The 50/50 I asked for (pending until the host sends the answers to remove). */
  const [fifty, setFifty] = useState<{ qIndex: number; removed: number[] | null } | null>(null);
  /** Host: fetching questions for a new game, and the error if that failed. */
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const engineRef = useRef<HostEngine | null>(null);
  const questionKeyRef = useRef(-1);
  const seenHostRef = useRef(false);
  const joinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ---------- shared ----------

  const applySnapshot = useCallback((s: GameSnapshot) => {
    if (joinTimerRef.current) {
      clearTimeout(joinTimerRef.current);
      joinTimerRef.current = null;
    }
    if (s.phase === "lobby") {
      questionKeyRef.current = -1;
      setMyAnswer(null);
      setFifty(null);
      setDeadline(null);
    } else if (s.phase === "question" && questionKeyRef.current !== s.qIndex) {
      questionKeyRef.current = s.qIndex;
      setDeadline(Date.now() + s.timeLeftMs);
    }
    setSnapshot(s);
  }, []);

  const teardown = useCallback(() => {
    const engine = engineRef.current;
    if (engine?.timer) clearTimeout(engine.timer);
    engineRef.current = null;
    if (joinTimerRef.current) clearTimeout(joinTimerRef.current);
    joinTimerRef.current = null;
    const channel = channelRef.current;
    channelRef.current = null;
    if (channel) void getSupabase().removeChannel(channel);
  }, []);

  useEffect(() => teardown, [teardown]);

  // ---------- host engine ----------

  const publish = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const q = engine.questions[engine.qIndex];
    const inGame = engine.phase !== "lobby";
    const players = [...engine.players.values()]
      .filter((p) => p.present || inGame)
      .map((p) => ({
        id: p.id,
        name: p.name,
        isHost: p.isHost,
        score: p.score,
        answered: p.answeredQ === engine.qIndex,
        lastGain: p.lastGain,
        lastChoice: p.lastChoice,
        usedFifty: p.usedFifty,
      }));
    const answeredCount = [...engine.expected].filter(
      (id) => engine.players.get(id)?.answeredQ === engine.qIndex,
    ).length;

    const snap: GameSnapshot = {
      phase: engine.phase,
      qIndex: engine.qIndex,
      total: engine.questions.length,
      players,
      question: inGame && q ? { text: q.text, options: q.options } : null,
      correctIndex: engine.phase === "reveal" || engine.phase === "final" ? q.correctIndex : null,
      timeLeftMs: engine.phase === "question" ? Math.max(0, engine.deadline - Date.now()) : 0,
      expectedCount: engine.expected.size,
      answeredCount,
    };
    applySnapshot(snap);
    void channelRef.current?.send({ type: "broadcast", event: "state", payload: snap });
  }, [applySnapshot]);

  const reveal = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.phase !== "question") return;
    if (engine.timer) clearTimeout(engine.timer);
    engine.timer = null;
    const correct = engine.questions[engine.qIndex].correctIndex;
    for (const p of engine.players.values()) {
      const answered = p.answeredQ === engine.qIndex;
      p.lastChoice = answered ? p.choice : null;
      p.lastGain = answered ? pointsFor(p.choice === correct, p.timeLeftMs) : 0;
      p.score += p.lastGain;
    }
    engine.phase = "reveal";
    publish();
  }, [publish]);

  const everyoneAnswered = (engine: HostEngine) =>
    [...engine.expected].every((id) => engine.players.get(id)?.answeredQ === engine.qIndex);

  const goToQuestion = useCallback(
    (index: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.phase = "question";
      engine.qIndex = index;
      engine.deadline = Date.now() + QUESTION_TIME_MS;
      engine.expected = new Set(
        [...engine.players.values()].filter((p) => p.present).map((p) => p.id),
      );
      for (const p of engine.players.values()) p.choice = null;
      if (engine.timer) clearTimeout(engine.timer);
      engine.timer = setTimeout(reveal, QUESTION_TIME_MS + 300);
      publish();
    },
    [publish, reveal],
  );

  const receiveAnswer = useCallback(
    (msg: AnswerMessage) => {
      const engine = engineRef.current;
      if (!engine || engine.phase !== "question" || msg.qIndex !== engine.qIndex) return;
      const p = engine.players.get(msg.id);
      if (!p || p.answeredQ === engine.qIndex) {
        publish(); // re-send state so a player retrying sees their answer was counted
        return;
      }
      const hostTimeLeft = engine.deadline - Date.now();
      p.answeredQ = engine.qIndex;
      p.choice = msg.choice;
      p.timeLeftMs = Math.max(
        0,
        Math.min(msg.timeLeftMs, hostTimeLeft + LAG_ALLOWANCE_MS, QUESTION_TIME_MS),
      );
      if (everyoneAnswered(engine)) reveal();
      else publish();
    },
    [publish, reveal],
  );

  /** A player used their 50/50: the host picks 2 wrong answers to remove, once per game. */
  const receiveFifty = useCallback(
    (msg: FiftyRequest) => {
      const engine = engineRef.current;
      if (!engine || engine.phase !== "question" || msg.qIndex !== engine.qIndex) return;
      const p = engine.players.get(msg.id);
      if (!p || p.answeredQ === engine.qIndex) return;
      if (p.fiftyQ !== engine.qIndex) {
        if (p.usedFifty) return; // already used on an earlier question
        p.usedFifty = true;
        p.fiftyQ = engine.qIndex;
        p.fiftyRemoved = pickFiftyRemovals(engine.questions[engine.qIndex]);
      }
      const result: FiftyResult = { id: p.id, qIndex: p.fiftyQ, removed: p.fiftyRemoved };
      if (p.isHost) setFifty({ qIndex: result.qIndex, removed: result.removed });
      else void channelRef.current?.send({ type: "broadcast", event: "fifty-result", payload: result });
      publish();
    },
    [publish],
  );

  const syncPresence = useCallback(
    (metas: PresenceMeta[]) => {
      const engine = engineRef.current;
      if (!engine) return;
      const presentIds = new Set(metas.map((m) => m.id));
      for (const m of metas) {
        const existing = engine.players.get(m.id);
        if (existing) existing.present = true;
        else engine.players.set(m.id, newHostPlayer(m.id, m.name, m.isHost));
      }
      for (const p of engine.players.values()) {
        if (p.isHost || presentIds.has(p.id)) continue;
        p.present = false;
        engine.expected.delete(p.id);
        if (engine.phase === "lobby") engine.players.delete(p.id);
      }
      if (engine.phase === "question" && everyoneAnswered(engine)) reveal();
      else publish();
    },
    [publish, reveal],
  );

  // ---------- connecting ----------

  const connect = useCallback(
    (roomPin: string, self: Me, asHost: boolean) => {
      const supabase = getSupabase();
      const channel = supabase.channel(`trivia:${roomPin}`, {
        config: { broadcast: { self: false }, presence: { key: self.id } },
      });
      channelRef.current = channel;

      channel.on("broadcast", { event: "state" }, ({ payload }) => {
        if (!asHost) applySnapshot(payload as GameSnapshot);
      });
      channel.on("broadcast", { event: "answer" }, ({ payload }) => {
        if (asHost) receiveAnswer(payload as AnswerMessage);
      });
      channel.on("broadcast", { event: "fifty" }, ({ payload }) => {
        if (asHost) receiveFifty(payload as FiftyRequest);
      });
      channel.on("broadcast", { event: "fifty-result" }, ({ payload }) => {
        const result = payload as FiftyResult;
        if (!asHost && result.id === self.id)
          setFifty({ qIndex: result.qIndex, removed: result.removed });
      });
      channel.on("presence", { event: "sync" }, () => {
        const metas = Object.values(channel.presenceState<PresenceMeta>())
          .map((list) => list[0])
          .filter(Boolean);
        if (asHost) {
          syncPresence(metas);
        } else {
          const hostHere = metas.some((m) => m.isHost);
          if (hostHere) seenHostRef.current = true;
          setHostGone(seenHostRef.current && !hostHere);
        }
      });

      channel.subscribe(async (status) => {
        if (channelRef.current !== channel) return;
        if (status === "SUBSCRIBED") {
          await channel.track({ id: self.id, name: self.name, isHost: asHost } satisfies PresenceMeta);
          setConnecting(false);
          if (asHost) publish();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setError("Couldn't connect to the game server. Check your internet and try again.");
          setConnecting(false);
        }
      });
    },
    [applySnapshot, publish, receiveAnswer, receiveFifty, syncPresence],
  );

  const resetLocal = () => {
    setStartError(null);
    setSnapshot(null);
    setMyAnswer(null);
    setFifty(null);
    setDeadline(null);
    setHostGone(false);
    setError(null);
    questionKeyRef.current = -1;
    seenHostRef.current = false;
  };

  const createRoom = useCallback(
    (name: string) => {
      teardown();
      resetLocal();
      const self = { id: makeId(), name: name.trim() };
      const roomPin = makePin();
      engineRef.current = {
        questions: [],
        phase: "lobby",
        qIndex: 0,
        deadline: 0,
        players: new Map([[self.id, newHostPlayer(self.id, self.name, true)]]),
        expected: new Set(),
        timer: null,
      };
      setMe(self);
      setRole("host");
      setPin(roomPin);
      setConnecting(true);
      try {
        connect(roomPin, self, true);
      } catch (e) {
        setError((e as Error).message);
        setConnecting(false);
      }
    },
    [connect, teardown],
  );

  const joinRoom = useCallback(
    (roomPin: string, name: string) => {
      teardown();
      resetLocal();
      const self = { id: makeId(), name: name.trim() };
      setMe(self);
      setRole("player");
      setPin(roomPin);
      setConnecting(true);
      try {
        connect(roomPin, self, false);
      } catch (e) {
        setError((e as Error).message);
        setConnecting(false);
        return;
      }
      joinTimerRef.current = setTimeout(() => {
        teardown();
        setRole(null);
        setPin(null);
        setConnecting(false);
        setError(`No game found with PIN ${roomPin}. Check the PIN with your host.`);
      }, JOIN_TIMEOUT_MS);
    },
    [connect, teardown],
  );

  const leave = useCallback(() => {
    teardown();
    resetLocal();
    setRole(null);
    setPin(null);
    setConnecting(false);
  }, [teardown]);

  // ---------- game actions ----------

  const answer = useCallback(
    (choice: number) => {
      if (!me || !snapshot || snapshot.phase !== "question" || deadline === null) return;
      if (myAnswer?.qIndex === snapshot.qIndex) return;
      const timeLeftMs = deadline - Date.now();
      if (timeLeftMs <= 0) return;
      setMyAnswer({ qIndex: snapshot.qIndex, choice });
      const msg: AnswerMessage = { id: me.id, qIndex: snapshot.qIndex, choice, timeLeftMs };
      if (role === "host") receiveAnswer(msg);
      else void channelRef.current?.send({ type: "broadcast", event: "answer", payload: msg });
    },
    [deadline, me, myAnswer, receiveAnswer, role, snapshot],
  );

  const takeFiftyFifty = useCallback(() => {
    if (!me || !snapshot || snapshot.phase !== "question") return;
    if (myAnswer?.qIndex === snapshot.qIndex || fifty) return; // answered, or already used
    if (snapshot.players.find((p) => p.id === me.id)?.usedFifty) return;
    setFifty({ qIndex: snapshot.qIndex, removed: null });
    const msg: FiftyRequest = { id: me.id, qIndex: snapshot.qIndex };
    if (role === "host") receiveFifty(msg);
    else void channelRef.current?.send({ type: "broadcast", event: "fifty", payload: msg });
  }, [fifty, me, myAnswer, receiveFifty, role, snapshot]);

  // If the host hasn't replied to our 50/50 yet (a lost message), ask again.
  const fiftyPendingQ = fifty && fifty.removed === null ? fifty.qIndex : null;
  useEffect(() => {
    if (role !== "player" || !me || fiftyPendingQ === null) return;
    const retry = setInterval(() => {
      void channelRef.current?.send({
        type: "broadcast",
        event: "fifty",
        payload: { id: me.id, qIndex: fiftyPendingQ } satisfies FiftyRequest,
      });
    }, 1500);
    return () => clearInterval(retry);
  }, [fiftyPendingQ, me, role]);

  // If the host hasn't counted our answer yet (a lost message), send it again.
  const answerCounted =
    !me || !snapshot || snapshot.players.find((p) => p.id === me.id)?.answered !== false;
  useEffect(() => {
    if (role !== "player" || !me || !myAnswer || deadline === null) return;
    if (snapshot?.phase !== "question" || snapshot.qIndex !== myAnswer.qIndex || answerCounted)
      return;
    const retry = setInterval(() => {
      const timeLeftMs = deadline - Date.now();
      void channelRef.current?.send({
        type: "broadcast",
        event: "answer",
        payload: { id: me.id, ...myAnswer, timeLeftMs } satisfies AnswerMessage,
      });
    }, 1500);
    return () => clearInterval(retry);
  }, [answerCounted, deadline, me, myAnswer, role, snapshot?.phase, snapshot?.qIndex]);

  /** Host: fetches 5 new questions from Open Trivia DB, then starts question 1. */
  const startGame = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine || engine.phase !== "lobby" || loadingQuestions) return;
    setLoadingQuestions(true);
    setStartError(null);
    try {
      const data = await fetchQuestions(QUESTIONS_PER_GAME);
      if (engineRef.current !== engine || engine.phase !== "lobby") return; // left meanwhile
      engine.questions = buildQuestions(data);
      resetScores(engine);
      goToQuestion(0);
    } catch (e) {
      setStartError((e as Error).message);
    } finally {
      setLoadingQuestions(false);
    }
  }, [goToQuestion, loadingQuestions]);

  const next = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.phase !== "reveal") return;
    if (engine.qIndex + 1 < engine.questions.length) {
      goToQuestion(engine.qIndex + 1);
    } else {
      engine.phase = "final";
      publish();
    }
  }, [goToQuestion, publish]);

  const backToLobby = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.phase = "lobby";
    engine.qIndex = 0;
    for (const p of engine.players.values()) {
      if (!p.present) engine.players.delete(p.id);
    }
    resetScores(engine);
    publish();
  }, [publish]);

  return {
    me,
    role,
    pin,
    connecting,
    error,
    snapshot,
    myAnswer,
    deadline,
    hostGone,
    createRoom,
    joinRoom,
    leave,
    answer,
    fifty,
    takeFiftyFifty,
    startGame,
    loadingQuestions,
    startError,
    next,
    backToLobby,
  };
}

export type TriviaRoom = ReturnType<typeof useTriviaRoom>;
