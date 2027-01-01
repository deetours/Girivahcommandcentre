"use client";

import React, { useState } from "react";
import { Icon } from "../icons";

export interface AccordionItem {
  id: string;
  q: string;
  a: string;
}

export function Accordion({
  items,
  defaultOpenId,
}: {
  items: readonly AccordionItem[];
  defaultOpenId?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);

  return (
    <div className="divide-y hairline border-y hairline">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-1">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex min-h-[52px] w-full items-center justify-between gap-4 py-3 text-left cursor-pointer group"
            >
              <span className="font-hindi text-base sm:text-lg text-ink group-hover:text-terra-700 transition-colors duration-fast">
                {item.q}
              </span>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border hairline bg-paper-light text-ink-soft">
                <Icon
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  className="w-4 h-4"
                />
              </span>
            </button>
            {isOpen ? (
              <div className="pb-4 pr-10 font-hindi text-sm sm:text-base leading-[1.7] text-ink-soft">
                {item.a}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
