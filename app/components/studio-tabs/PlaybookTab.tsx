"use client";

import React, { useEffect, useState } from "react";
import {
  COLLECT_LIST_ITEMS,
  PLAYBOOK_OBJECTIONS,
  PLAYBOOK_STEPS_SEED,
  type PlaybookStep,
} from "@/app/lib/content";
import { useMounted } from "@/app/lib/store";
import { Icon } from "../icons";
import { Accordion } from "../ui/Accordion";

const PB_ORDER_KEY = "bh_playbook_order_v1";
const PB_DONE_KEY = "bh_playbook_done_v1";
const COLLECT_KEY = "bh_collect_done_v1";

export function PlaybookTab() {
  const mounted = useMounted();
  const [steps, setSteps] = useState<PlaybookStep[]>(PLAYBOOK_STEPS_SEED);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [collectIds, setCollectIds] = useState<string[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!mounted) return;
    try {
      const orderRaw = window.localStorage.getItem(PB_ORDER_KEY);
      if (orderRaw) {
        const order = JSON.parse(orderRaw) as string[];
        if (Array.isArray(order) && order.length === PLAYBOOK_STEPS_SEED.length) {
          const ordered = order
            .map((id) => PLAYBOOK_STEPS_SEED.find((s) => s.id === id))
            .filter((x): x is PlaybookStep => Boolean(x));
          if (ordered.length === PLAYBOOK_STEPS_SEED.length) setSteps(ordered);
        }
      }
      const doneRaw = window.localStorage.getItem(PB_DONE_KEY);
      if (doneRaw) {
        const parsed = JSON.parse(doneRaw);
        if (Array.isArray(parsed)) setDoneIds(parsed);
      }
      const colRaw = window.localStorage.getItem(COLLECT_KEY);
      if (colRaw) {
        const parsed = JSON.parse(colRaw);
        if (Array.isArray(parsed)) setCollectIds(parsed);
      }
    } catch {
      // Ignore
    }
  }, [mounted]);

  function saveOrder(nextSteps: PlaybookStep[]) {
    setSteps(nextSteps);
    try {
      window.localStorage.setItem(
        PB_ORDER_KEY,
        JSON.stringify(nextSteps.map((s) => s.id))
      );
    } catch {
      // Ignore
    }
  }

  function moveStep(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= steps.length) return;
    const copy = [...steps];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    saveOrder(copy);
  }

  function toggleDone(id: string) {
    setDoneIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(PB_DONE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  function toggleCollect(id: string) {
    setCollectIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(COLLECT_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
          MEETING PLAYBOOK · मीटिंग क्रम
        </p>
        <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
          कल की मीटिंग के 6 चरण
        </h1>
      </div>

      {/* 6 Reorderable Steps */}
      <section className="space-y-3">
        {steps.map((step, idx) => {
          const isDone = doneIds.includes(step.id);
          return (
            <div
              key={step.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx === null || dragIdx === idx) return;
                const copy = [...steps];
                const [moved] = copy.splice(dragIdx, 1);
                copy.splice(idx, 0, moved);
                setDragIdx(null);
                saveOrder(copy);
              }}
              className={`rounded-card border p-4 shadow-card transition-colors ${
                isDone
                  ? "border-pine-700/25 bg-pine-50/70"
                  : "hairline bg-paper-light"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className="hidden sm:inline-flex mt-1 text-ink-soft cursor-grab"
                    aria-hidden="true"
                  >
                    <Icon name="grip" className="w-4 h-4" />
                  </span>
                  <label className="mt-0.5 flex min-h-[32px] min-w-[32px] cursor-pointer items-center justify-center">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggleDone(step.id)}
                      aria-label={`${step.title} पूरा हुआ`}
                      className="h-4 w-4 accent-pine-800 cursor-pointer"
                    />
                  </label>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terra-700">
                      STEP {step.stepNum}
                    </p>
                    <h2
                      className={`font-hindi text-lg font-normal ${
                        isDone ? "line-through text-ink-soft" : "text-ink"
                      }`}
                    >
                      {step.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-soft">{step.goal}</p>
                  </div>
                </div>

                {/* Arrow buttons for mobile & accessible reordering */}
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveStep(idx, -1)}
                    aria-label="ऊपर ले जाएँ"
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-control border hairline bg-paper text-ink-soft hover:bg-paper-deep disabled:opacity-35 cursor-pointer"
                  >
                    <Icon name="arrow-up" className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === steps.length - 1}
                    onClick={() => moveStep(idx, 1)}
                    aria-label="नीचे ले जाएँ"
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-control border hairline bg-paper text-ink-soft hover:bg-paper-deep disabled:opacity-35 cursor-pointer"
                  >
                    <Icon name="arrow-down" className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 rounded-control border hairline bg-paper p-3">
                <p className="font-hindi text-sm leading-relaxed text-ink">
                  {step.talkLine}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* 3 Objection Cards */}
      <section className="rounded-card border hairline bg-paper-light p-5 shadow-card">
        <h2 className="mb-3 font-hindi text-lg font-normal text-ink">
          संभावित सवाल व ईमानदार जवाब
        </h2>
        <Accordion items={PLAYBOOK_OBJECTIONS} defaultOpenId="obj-price" />
      </section>

      {/* 6-Item Collect List */}
      <section className="rounded-card border border-pine-700/25 bg-pine-50 p-5 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-hindi text-lg font-normal text-pine-900">
            मालिक से अभी लें (Collect List)
          </h2>
          <span className="font-mono text-xs font-semibold text-pine-800">
            {collectIds.length}/{COLLECT_LIST_ITEMS.length}
          </span>
        </div>
        <ul className="mt-3 divide-y divide-pine-700/15">
          {COLLECT_LIST_ITEMS.map((item) => {
            const checked = collectIds.includes(item.id);
            return (
              <li key={item.id} className="py-2">
                <label className="flex min-h-[40px] cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCollect(item.id)}
                    className="h-4 w-4 shrink-0 accent-pine-800 cursor-pointer"
                  />
                  <span
                    className={`font-hindi ${
                      checked ? "line-through text-ink-soft" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
