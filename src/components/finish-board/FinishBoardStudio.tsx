"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  LayoutGroup,
  Reorder,
  motion,
  useReducedMotion,
} from "motion/react";
import { X } from "lucide-react";
import { FINISH_CATEGORIES, type Finish } from "@/content/finishes";
import { getFinishesByCategory } from "@/features/finish-board/catalog";
import { useFinishBoard } from "@/features/finish-board/useFinishBoard";
import { MovingBorderButton } from "@/components/aceternity/MovingBorderButton";
import { cn } from "@/lib/utils";

const TABS = [{ id: "all" as const, label: "All" }, ...FINISH_CATEGORIES];

export function FinishBoardStudio() {
  const board = useFinishBoard();
  const reduced = useReducedMotion();
  const [category, setCategory] = useState<(typeof TABS)[number]["id"]>("all");
  const [hovered, setHovered] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  if (!board.ready || isDesktop === null) {
    return (
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5C5B58] dark:text-[#A7A6A3]">
        Preparing the studio
      </p>
    );
  }

  const visible = getFinishesByCategory(category);

  const place = (id: string) => {
    if (!board.ids.includes(id) && board.atCapacity) {
      setNotice("A board holds 24 finishes.");
      return;
    }
    setNotice(null);
    board.toggle(id);
  };

  const share = async () => {
    const url = `${window.location.origin}/finish-board${
      board.encoded ? `?b=${board.encoded}` : ""
    }`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setNotice("Copy the address from the browser bar to share this board.");
    }
  };

  const canvas = (
    <BoardCanvas
      name={board.name}
      finishes={board.finishes}
      ids={board.ids}
      encoded={board.encoded}
      copied={copied}
      notice={notice}
      reduced={Boolean(reduced)}
      onRename={board.rename}
      onReorder={board.reorder}
      onRemove={board.remove}
      onClear={board.clear}
      onShare={() => void share()}
    />
  );

  return (
    <LayoutGroup>
      <div className="grid grid-cols-1 gap-12 pb-24 lg:grid-cols-12 lg:gap-10 lg:pb-0">
        <div className="space-y-8 lg:col-span-7">
          <div
            role="tablist"
            aria-label="Finish categories"
            className="flex gap-5 overflow-x-auto border-b border-[#17191B]/12 dark:border-[#A7A6A3]/20"
          >
            {TABS.map((tab) => {
              const selected = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCategory(tab.id)}
                  className={cn(
                    "relative shrink-0 cursor-pointer pb-3 font-mono text-[11px] uppercase tracking-[0.16em]",
                    selected
                      ? "text-[#17191B] dark:text-[#F2F0EC]"
                      : "text-[#5C5B58] dark:text-[#A7A6A3]",
                  )}
                >
                  {tab.label}
                  {selected ? (
                    <motion.span
                      layoutId="finish-tab"
                      className="absolute inset-x-0 -bottom-px h-px bg-[#17191B] dark:bg-[#F2F0EC]"
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 260, damping: 24 }
                      }
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {visible.map((finish) => {
              const selected = board.ids.includes(finish.id);
              const dimmed = hovered !== null && hovered !== finish.id;
              return (
                <li key={finish.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onMouseEnter={() => setHovered(finish.id)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(finish.id)}
                    onBlur={() => setHovered(null)}
                    onClick={() => place(finish.id)}
                    className={cn(
                      "flex w-full cursor-pointer flex-col text-left transition duration-500",
                      dimmed &&
                        !reduced &&
                        "[@media(hover:hover)]:scale-[0.985] [@media(hover:hover)]:opacity-55 [@media(hover:hover)]:blur-[1.5px]",
                    )}
                  >
                    <div className="relative aspect-[4/5] overflow-hidden border border-[#17191B]/12 bg-[#17191B] dark:border-[#A7A6A3]/25">
                      {!selected || reduced ? (
                        <motion.div
                          layoutId={reduced ? undefined : `finish-${finish.id}`}
                          className="absolute inset-0"
                        >
                          <FinishVisual finish={finish} />
                        </motion.div>
                      ) : (
                        <div
                          className="absolute inset-0 flex items-end p-3"
                          style={{ background: finish.texture }}
                        >
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#17191B]">
                            On the board
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C5B58] dark:text-[#A7A6A3]">
                      {finish.code}
                    </span>
                    <span className="mt-1 font-display text-lg font-semibold tracking-[-0.02em]">
                      {finish.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {isDesktop ? (
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">{canvas}</div>
          </aside>
        ) : null}
      </div>

      {!isDesktop ? (
        <>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="fixed inset-x-4 bottom-4 z-40 flex cursor-pointer items-center justify-between border border-[#A7A6A3]/30 bg-[#17191B] px-5 py-4 text-[#F2F0EC] shadow-[0_18px_50px_-24px_rgba(0,0,0,0.8)]"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
              {board.name || "Finish board"} · {board.ids.length}
            </span>
            <span className="text-[11px] uppercase tracking-[0.16em]">Open</span>
          </button>
          <AnimatePresence>
            {sheetOpen ? (
              <motion.div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Finish board">
                <button
                  type="button"
                  aria-label="Close finish board"
                  className="absolute inset-0 cursor-pointer bg-[#17191B]/55"
                  onClick={() => setSheetOpen(false)}
                />
                <motion.div
                  initial={reduced ? false : { y: "100%" }}
                  animate={{ y: 0 }}
                  exit={reduced ? undefined : { y: "100%" }}
                  transition={{ type: "spring", stiffness: 260, damping: 28 }}
                  className="absolute inset-x-0 bottom-0 max-h-[86svh] overflow-y-auto p-4"
                >
                  {canvas}
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </>
      ) : null}
    </LayoutGroup>
  );
}

function FinishVisual({ finish }: { finish: Finish }) {
  return (
    <>
      <div className="absolute inset-0" style={{ background: finish.texture }} />
      <Image
        src={finish.imageSrc}
        alt={finish.imageAlt}
        fill
        sizes="(min-width: 1024px) 18vw, 45vw"
        className="object-cover"
        style={{ objectPosition: finish.objectPosition }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1"
        style={{ background: finish.swatch }}
      />
    </>
  );
}

function BoardCanvas({
  name,
  finishes,
  ids,
  encoded,
  copied,
  notice,
  reduced,
  onRename,
  onReorder,
  onRemove,
  onClear,
  onShare,
}: {
  name: string;
  finishes: readonly Finish[];
  ids: string[];
  encoded: string;
  copied: boolean;
  notice: string | null;
  reduced: boolean;
  onRename: (name: string) => void;
  onReorder: (ids: string[]) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onShare: () => void;
}) {
  return (
    <div className="space-y-5 border border-[#A7A6A3]/30 bg-[#17191B] p-5 text-[#F2F0EC] shadow-[0_28px_64px_-28px_rgba(0,0,0,0.72)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A7A6A3]">
            {finishes.length} of 24
          </p>
          <input
            value={name}
            onChange={(event) => onRename(event.target.value)}
            aria-label="Board name"
            maxLength={60}
            className="mt-2 w-full border-0 bg-transparent font-display text-2xl font-semibold tracking-[-0.03em] text-[#F2F0EC] outline-none"
          />
        </div>
        <button
          type="button"
          onClick={onClear}
          disabled={ids.length === 0}
          className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.16em] text-[#A7A6A3] disabled:opacity-40"
        >
          Clear
        </button>
      </div>

      {finishes.length === 0 ? (
        <p className="border border-dashed border-[#A7A6A3]/35 px-4 py-10 text-center text-sm leading-[1.7] text-[#D8D5CF]">
          Select a finish to begin a palette. It stays in this browser until you share it.
        </p>
      ) : (
        <Reorder.Group
          axis="y"
          values={ids}
          onReorder={onReorder}
          className="space-y-2"
        >
          {finishes.map((finish) => (
            <Reorder.Item
              key={finish.id}
              value={finish.id}
              className="flex cursor-grab items-center gap-3 border border-[#A7A6A3]/25 bg-[#222528] p-2 active:cursor-grabbing"
            >
              <motion.div
                layoutId={reduced ? undefined : `finish-${finish.id}`}
                className="relative h-16 w-16 shrink-0 overflow-hidden"
              >
                <FinishVisual finish={finish} />
              </motion.div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A7A6A3]">
                  {finish.code}
                </p>
                <p className="truncate font-display text-base font-semibold tracking-[-0.02em]">
                  {finish.name}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${finish.name}`}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => onRemove(finish.id)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#A7A6A3] hover:text-[#F2F0EC]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      )}

      <div className="flex flex-col gap-3 border-t border-[#A7A6A3]/25 pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onShare}
            className="cursor-pointer border border-[#F2F0EC]/30 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em]"
          >
            {copied ? "Link copied" : "Share board"}
          </button>
          {encoded ? (
            <MovingBorderButton href={`/contact?board=${encoded}`} variant="ivory">
              Send this board
            </MovingBorderButton>
          ) : (
            <span className="px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A7A6A3]">
              Add a finish to send
            </span>
          )}
        </div>
        {notice ? (
          <p role="status" className="text-xs leading-[1.6] text-[#D8D5CF]">
            {notice}
          </p>
        ) : null}
      </div>
    </div>
  );
}
