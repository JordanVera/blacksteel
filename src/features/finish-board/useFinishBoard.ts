"use client";

import { useSyncExternalStore } from "react";
import type { Finish } from "@/content/finishes";
import { getFinish, MAX_BOARD_FINISHES } from "@/features/finish-board/catalog";
import { decodeFinishIds, encodeFinishIds } from "@/features/finish-board/codec";

const STORAGE_KEY = "blacksteel-finish-board";
export const DEFAULT_BOARD_NAME = "Untitled Board";

export interface FinishBoardState {
  name: string;
  ids: string[];
}

type FinishBoardAction =
  | { type: "add"; id: string }
  | { type: "remove"; id: string }
  | { type: "toggle"; id: string }
  | { type: "reorder"; ids: string[] }
  | { type: "clear" }
  | { type: "rename"; name: string };

const SERVER_BOARD: FinishBoardState = {
  name: DEFAULT_BOARD_NAME,
  ids: [],
};

let board: FinishBoardState = SERVER_BOARD;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readStoredBoard(): FinishBoardState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FinishBoardState>;
    if (!parsed || !Array.isArray(parsed.ids)) return null;
    return {
      name:
        typeof parsed.name === "string" && parsed.name.trim()
          ? parsed.name.trim().slice(0, 60)
          : DEFAULT_BOARD_NAME,
      ids: decodeFinishIds(encodeFinishIds(parsed.ids)),
    };
  } catch {
    return null;
  }
}

function readFromBrowser(): FinishBoardState {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("b");
  const stored = readStoredBoard();
  const ids = token !== null ? decodeFinishIds(token) : (stored?.ids ?? []);
  const encoded = encodeFinishIds(ids);
  const storedEncoded = stored ? encodeFinishIds(stored.ids) : "";
  const name =
    stored && storedEncoded === encoded
      ? stored.name
      : token !== null
        ? "Shared Board"
        : DEFAULT_BOARD_NAME;
  return { name, ids };
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  board = readFromBrowser();
}

function getSnapshot(): FinishBoardState {
  ensureLoaded();
  return board;
}

function getServerSnapshot(): FinishBoardState {
  return SERVER_BOARD;
}

function subscribeReady() {
  return () => {};
}

function getClientReady() {
  return true;
}

function getServerReady() {
  return false;
}

function writeBoardUrl(ids: readonly string[]) {
  const url = new URL(window.location.href);
  const encoded = encodeFinishIds(ids);
  if (encoded) url.searchParams.set("b", encoded);
  else url.searchParams.delete("b");
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(window.history.state, "", next);
  }
}

function reducer(state: FinishBoardState, action: FinishBoardAction): FinishBoardState {
  switch (action.type) {
    case "add": {
      if (state.ids.includes(action.id) || state.ids.length >= MAX_BOARD_FINISHES) {
        return state;
      }
      return {
        ...state,
        ids: decodeFinishIds(encodeFinishIds([...state.ids, action.id])),
      };
    }
    case "remove":
      return { ...state, ids: state.ids.filter((id) => id !== action.id) };
    case "toggle":
      return state.ids.includes(action.id)
        ? { ...state, ids: state.ids.filter((id) => id !== action.id) }
        : reducer(state, { type: "add", id: action.id });
    case "reorder":
      return { ...state, ids: decodeFinishIds(encodeFinishIds(action.ids)) };
    case "clear":
      return { ...state, ids: [] };
    case "rename":
      return { ...state, name: action.name.slice(0, 60) };
    default:
      return state;
  }
}

function dispatch(action: FinishBoardAction) {
  ensureLoaded();
  const next = reducer(board, action);
  if (next === board) return;
  board = next;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      name: board.name.trim() || DEFAULT_BOARD_NAME,
      ids: board.ids,
    }),
  );
  writeBoardUrl(board.ids);
  emit();
}

export function useFinishBoard() {
  const ready = useSyncExternalStore(subscribeReady, getClientReady, getServerReady);
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const finishes: Finish[] = state.ids
    .map((id) => getFinish(id))
    .filter((finish): finish is Finish => Boolean(finish));

  return {
    ready,
    name: state.name,
    ids: state.ids,
    finishes,
    encoded: encodeFinishIds(state.ids),
    atCapacity: state.ids.length >= MAX_BOARD_FINISHES,
    add: (id: string) => dispatch({ type: "add", id }),
    remove: (id: string) => dispatch({ type: "remove", id }),
    toggle: (id: string) => dispatch({ type: "toggle", id }),
    reorder: (ids: string[]) => dispatch({ type: "reorder", ids }),
    clear: () => dispatch({ type: "clear" }),
    rename: (name: string) => dispatch({ type: "rename", name }),
  };
}
