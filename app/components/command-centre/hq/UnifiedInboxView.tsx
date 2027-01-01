"use client";

import React, { useMemo, useState } from "react";
import { checkRoomConflict } from "@/app/lib/command-centre/availability";
import {
  addSimulatedReply,
  setHqSection,
  updateConversation,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { SectionHeader } from "../ui/KpiCard";
import { QuoteBuilderModal } from "../shared/QuoteBuilderModal";

export function UnifiedInboxView() {
  const state = useCommandCentre();
  const [channelFilter, setChannelFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string>(
    state.conversations[0]?.id ?? ""
  );
  const [draft, setDraft] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const filtered = useMemo(
    () =>
      channelFilter === "All"
        ? state.conversations
        : state.conversations.filter((c) => c.channel === channelFilter),
    [state.conversations, channelFilter]
  );

  const active =
    state.conversations.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const thread = active
    ? state.messages.filter((m) => m.conversationId === active.id)
    : [];

  const availabilityStatus = useMemo(() => {
    const check = checkRoomConflict({
      propertyId: "prop-offthetrail",
      roomId: "rm-pine-suite",
      checkIn: "2027-01-03",
      checkOut: "2027-01-05",
      bookings: state.bookings,
      blockedDates: state.blockedDates,
    });
    return check.hasConflict
      ? { available: false, label: check.reason ?? "Occupied on 3–5 Jan" }
      : { available: true, label: "Pine Ridge Suite open (3–5 Jan)" };
  }, [state.bookings, state.blockedDates]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    addSimulatedReply(active.id, draft, isInternalNote ? "internal" : "outbound");
    setDraft("");
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Unified inbox"
        subtitle="Multi-channel conversations · Replies are recorded as local simulation only"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 min-h-[540px]">
        {/* Left: Channel Filters & Thread List */}
        <div className="lg:col-span-4 rounded-[10px] border border-line bg-surface flex flex-col overflow-hidden">
          <div className="border-b border-line p-3 flex flex-wrap gap-1.5">
            {["All", "WhatsApp", "Instagram", "Airbnb", "Booking.com"].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  channelFilter === ch
                    ? "border-basalt bg-basalt text-surface"
                    : "border-line bg-canvas text-muted hover:text-basalt"
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="divide-y divide-line overflow-y-auto flex-1">
            {filtered.map((conv) => {
              const isSelected = active?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setSelectedId(conv.id)}
                  className={`w-full p-3.5 text-left transition-colors cursor-pointer ${
                    isSelected ? "bg-mineral-soft/50" : "hover:bg-canvas"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-basalt">
                      {conv.guestName}
                    </span>
                    <span className="font-mono text-[10px] text-muted">
                      {conv.lastMessageAt}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-muted">
                      {conv.channel}
                    </span>
                    <span className="text-muted">·</span>
                    <span className="text-[11px] text-muted truncate">
                      {conv.assignedOwner}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <StatusBadge label={conv.status} />
                    <StatusBadge label={conv.aiState} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Messages */}
        <div className="lg:col-span-5 rounded-[10px] border border-line bg-surface flex flex-col overflow-hidden">
          {active ? (
            <>
              <div className="border-b border-line px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-basalt">
                    {active.guestName}
                  </p>
                  <p className="text-[11px] text-muted">
                    {active.channel} · {active.guestHandle}
                  </p>
                </div>
                <DemoTag label="LOCAL SIMULATION" />
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-canvas/50">
                {thread.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-[8px] border p-3 text-xs ${
                      m.direction === "internal"
                        ? "border-warn/30 bg-warn-soft"
                        : m.direction === "outbound"
                        ? "ml-6 border-mineral/40 bg-mineral-soft/40"
                        : "mr-6 border-line bg-surface"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-basalt">{m.sender}</span>
                      <span className="font-mono text-[10px] text-muted">
                        {m.timestamp}
                      </span>
                    </div>
                    <p className="text-basalt leading-relaxed">{m.body}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSend} className="border-t border-line p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <label className="inline-flex items-center gap-1.5 text-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternalNote}
                      onChange={(e) => setIsInternalNote(e.target.checked)}
                    />
                    <span>Internal note (not visible to guest)</span>
                  </label>
                  <span className="text-warn font-medium">
                    No external message is sent
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      isInternalNote
                        ? "Write internal team note..."
                        : "Record simulated reply..."
                    }
                    className="flex-1 rounded-[8px] border border-line bg-canvas px-3 py-2 text-xs text-basalt"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface disabled:opacity-40 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-muted">
              Select a conversation.
            </div>
          )}
        </div>

        {/* Right: Context & Handoff */}
        <div className="lg:col-span-3 rounded-[10px] border border-line bg-surface p-4 space-y-4 text-xs">
          {active ? (
            <>
              <h2 className="text-sm font-semibold text-basalt">
                Context & Routing
              </h2>
              <div className="space-y-2 rounded-[8px] border border-line bg-canvas p-3">
                <p className="text-muted">Destination</p>
                <p className="font-medium text-basalt">{active.destination}</p>
                <p className="text-muted pt-1">Requirements</p>
                <p className="text-basalt">{active.requirements}</p>
                <p className="text-muted pt-1">Follow-up due</p>
                <p className="tabular-nums font-medium text-basalt">{active.followUpDue}</p>
                <p className="text-muted pt-1">Live availability check</p>
                <p
                  className={`font-medium ${
                    availabilityStatus.available ? "text-ok" : "text-warn"
                  }`}
                >
                  {availabilityStatus.label}
                </p>
              </div>

              <div>
                <label
                  htmlFor="inbox-owner"
                  className="block font-medium text-basalt mb-1"
                >
                  Assigned Owner
                </label>
                <select
                  id="inbox-owner"
                  value={active.assignedOwner}
                  onChange={(e) =>
                    updateConversation(active.id, { assignedOwner: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-line bg-canvas px-2.5 py-2 text-xs"
                >
                  <option value="Unassigned">Unassigned</option>
                  <option value="Aarav (HQ)">Aarav (HQ)</option>
                  <option value="Priya (HQ)">Priya (HQ)</option>
                  <option value="Vikram (Partner)">Vikram (Partner)</option>
                </select>
              </div>

              <div className="space-y-2 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setQuoteOpen(true)}
                  className="w-full rounded-[8px] bg-basalt px-3 py-2 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
                >
                  Create Quote
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateConversation(active.id, {
                      aiState: "Human Handled",
                      status: "Human Handoff",
                    })
                  }
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2 text-xs font-medium text-basalt hover:bg-line/50 cursor-pointer"
                >
                  Hand over to human
                </button>
                {active.linkedLeadId ? (
                  <button
                    type="button"
                    onClick={() => setHqSection("demand-desk")}
                    className="w-full rounded-[8px] border border-line bg-surface px-3 py-2 text-xs font-medium text-basalt hover:bg-canvas cursor-pointer"
                  >
                    Open linked lead
                  </button>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </div>
      <QuoteBuilderModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialCustomerName={active?.guestName}
        initialLeadId={active?.linkedLeadId}
      />
    </div>
  );
}
