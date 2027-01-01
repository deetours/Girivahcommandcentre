"use client";

import React, { useMemo, useState } from "react";
import {
  buildFollowupMsg,
  buildReplyMsg,
  canOpenWaLink,
  copyText,
  dHi,
  inr,
  relDays,
  waLink,
} from "@/app/lib/format";
import {
  addConversationMessage,
  BOOKING_STATUS_LABELS,
  createBookingFromEnquiry,
  pushToast,
  SOURCE_LABELS,
  STATUS_LABELS,
  updateConversationStatus,
  updateEnquiry,
  useMounted,
  useStore,
  type Booking,
  type Conversation,
  type Enquiry,
  type EnquiryStatus,
} from "@/app/lib/store";
import { Icon, WhatsAppGlyph } from "../icons";
import { Button } from "../ui/Button";
import { Chip, StatusPill } from "../ui/Chip";
import { EmptyState } from "../ui/Misc";
import { Sheet } from "../ui/Sheet";
import { Textarea } from "../ui/Field";
import type { StudioAreaId } from "../studio/StudioShell";

type ChannelFilter =
  | "all"
  | "website"
  | "whatsapp"
  | "instagram"
  | "airbnb"
  | "booking";

type InboxEntry =
  | {
      kind: "enquiry";
      key: string;
      channel: ChannelFilter;
      guestName: string;
      subLabel: string;
      preview: string;
      dateLabel: string;
      amount?: number;
      isSimulated: boolean;
      isSeed: boolean;
      enquiry: Enquiry;
      sortDate: string;
    }
  | {
      kind: "conversation";
      key: string;
      channel: ChannelFilter;
      guestName: string;
      subLabel: string;
      preview: string;
      dateLabel: string;
      amount?: number;
      isSimulated: boolean;
      isSeed: boolean;
      conversation: Conversation;
      sortDate: string;
    }
  | {
      kind: "reservation";
      key: string;
      channel: ChannelFilter;
      guestName: string;
      subLabel: string;
      preview: string;
      dateLabel: string;
      amount: number;
      isSimulated: boolean;
      isSeed: boolean;
      booking: Booking;
      sortDate: string;
    };

export function UnifiedInboxTab({
  onNavigate,
}: {
  onNavigate: (area: StudioAreaId) => void;
}) {
  const mounted = useMounted();
  const { rooms, enquiries, conversations, messages, bookings } = useStore();

  const [channelFilter, setChannelFilter] = useState<ChannelFilter>("all");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [conflictError, setConflictError] = useState<string | null>(null);

  const getRoomName = (roomId?: string) =>
    rooms.find((r) => r.id === roomId)?.nameHi ?? roomId ?? "कमरा तय नहीं";

  const entries = useMemo<InboxEntry[]>(() => {
    const list: InboxEntry[] = [];

    // 1. Conversations (Instagram DM, WhatsApp thread) — skip website convs that duplicate an enquiry card
    for (const conv of conversations) {
      if (conv.channel === "website" && conv.linkedEnquiryId) continue;
      const thread = messages.filter((m) => m.conversationId === conv.id);
      const lastMsg = thread[thread.length - 1];
      list.push({
        kind: "conversation",
        key: `conv:${conv.id}`,
        channel: conv.channel,
        guestName: conv.guestName,
        subLabel: `${SOURCE_LABELS[conv.channel]} · ${conv.guestHandle}`,
        preview: lastMsg?.body ?? "नया संदेश",
        dateLabel: conv.checkIn
          ? `${getRoomName(conv.roomId)} · ${dHi(conv.checkIn)}`
          : relDays(conv.updatedAt),
        isSimulated: conv.isSimulated,
        isSeed: conv.isSeed,
        conversation: conv,
        sortDate: conv.updatedAt,
      });
    }

    // 2. Enquiries (Website + Google + Referral; skip Instagram/WhatsApp if already shown as conversation)
    const convLinkedEnqIds = new Set(
      conversations
        .filter((c) => c.channel !== "website" && c.linkedEnquiryId)
        .map((c) => c.linkedEnquiryId as string)
    );

    for (const enq of enquiries) {
      if (convLinkedEnqIds.has(enq.id)) continue;
      if (enq.source === "booking" || enq.source === "airbnb") continue;

      const mappedChannel: ChannelFilter =
        enq.source === "website"
          ? "website"
          : enq.source === "whatsapp"
          ? "whatsapp"
          : enq.source === "instagram"
          ? "instagram"
          : "website";

      list.push({
        kind: "enquiry",
        key: `enq:${enq.id}`,
        channel: mappedChannel,
        guestName: enq.name,
        subLabel: `${SOURCE_LABELS[enq.source]} · ${enq.phone || "फ़ोन नहीं"}`,
        preview: enq.notes || `${getRoomName(enq.roomId)} की उपलब्धता पूछी`,
        dateLabel: `${getRoomName(enq.roomId)} · ${dHi(enq.checkIn)} (${enq.nights} रातें)`,
        amount: enq.value,
        isSimulated: Boolean(enq.isSimulated),
        isSeed: Boolean(enq.isSeed),
        enquiry: enq,
        sortDate: enq.createdAt,
      });
    }

    // 3. Simulated OTA Reservations (Airbnb & Booking.com)
    for (const bk of bookings) {
      if (bk.source !== "airbnb" && bk.source !== "booking") continue;
      list.push({
        kind: "reservation",
        key: `res:${bk.id}`,
        channel: bk.source,
        guestName: bk.guestName,
        subLabel: `${SOURCE_LABELS[bk.source]} · आरक्षण रिकॉर्ड`,
        preview: bk.notes || `${getRoomName(bk.roomId)} आरक्षण`,
        dateLabel: `${getRoomName(bk.roomId)} · ${dHi(bk.checkIn)} → ${dHi(bk.checkOut)}`,
        amount: bk.totalAmount,
        isSimulated: bk.isSimulated,
        isSeed: bk.isSeed,
        booking: bk,
        sortDate: bk.createdAt,
      });
    }

    return list.sort((a, b) => b.sortDate.localeCompare(a.sortDate));
  }, [conversations, messages, enquiries, bookings, rooms]);

  const counts = useMemo(() => {
    const map: Record<ChannelFilter, number> = {
      all: entries.length,
      website: 0,
      whatsapp: 0,
      instagram: 0,
      airbnb: 0,
      booking: 0,
    };
    for (const item of entries) {
      map[item.channel] = (map[item.channel] ?? 0) + 1;
    }
    return map;
  }, [entries]);

  const filtered = useMemo(
    () =>
      channelFilter === "all"
        ? entries
        : entries.filter((e) => e.channel === channelFilter),
    [entries, channelFilter]
  );

  const activeEntry = useMemo(
    () => entries.find((e) => e.key === selectedKey) ?? null,
    [entries, selectedKey]
  );

  function openEntry(entry: InboxEntry) {
    setSelectedKey(entry.key);
    setReplyDraft("");
    setConflictError(null);
  }

  function closeDrawer() {
    setSelectedKey(null);
    setReplyDraft("");
    setConflictError(null);
  }

  async function handleCopy(text: string, label: string) {
    const ok = await copyText(text);
    pushToast({
      tone: ok ? "ok" : "warn",
      message: ok ? `${label} कॉपी हो गया।` : "कॉपी नहीं हो सका।",
    });
  }

  function handleConfirmEnquiry(enquiryId: string) {
    setConflictError(null);
    const res = createBookingFromEnquiry(enquiryId, "confirmed");
    if (!res.ok) {
      setConflictError(res.error ?? "तारीख़ में टकराव है।");
      pushToast({
        tone: "warn",
        message: res.error ?? "बुकिंग पक्की नहीं हो सकी।",
      });
      return;
    }
    pushToast({
      tone: "ok",
      message: "बुकिंग पक्की हो गई और बुकिंग कैलेंडर में जुड़ गई!",
    });
  }

  function handleSendLocalReply(conv: Conversation) {
    if (!replyDraft.trim()) return;
    addConversationMessage(conv.id, replyDraft, "outbound");
    setReplyDraft("");
    pushToast({
      tone: "ok",
      message: conv.isSimulated
        ? "डेमो संदेश स्थानीय थ्रेड में जोड़ा गया (कोई वास्तविक संदेश नहीं भेजा गया)।"
        : "जवाब सहेजा गया।",
    });
  }

  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="h-9 w-56 rounded bg-paper-deep animate-pulse" />
        <div className="h-12 w-full rounded bg-paper-deep animate-pulse" />
        <div className="h-64 rounded-card bg-paper-deep animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b hairline pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
            UNIFIED INBOX · सभी चैनलों की बातचीत व पूछताछ
          </p>
          <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
            एक ही जगह हर पूछताछ और संदेश
          </h1>
        </div>
        <span className="rounded-full border hairline bg-paper px-3 py-1 font-mono text-[10.5px] text-ink-soft">
          LOCAL DEMO + SIMULATED CHANNELS
        </span>
      </div>

      {/* Source Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "सभी" },
            { id: "website", label: "Website" },
            { id: "whatsapp", label: "WhatsApp" },
            { id: "instagram", label: "Instagram" },
            { id: "airbnb", label: "Airbnb" },
            { id: "booking", label: "Booking.com" },
          ] as { id: ChannelFilter; label: string }[]
        ).map((tab) => (
          <Chip
            key={tab.id}
            active={channelFilter === tab.id}
            onClick={() => setChannelFilter(tab.id)}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[11px] opacity-75">
              {counts[tab.id]}
            </span>
          </Chip>
        ))}
      </div>

      {/* Unified Card List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="इस चैनल में कोई रिकॉर्ड नहीं है"
          body="अन्य स्रोत चुनकर देखें या वेबसाइट पर नई पूछताछ भेजें।"
          actionLabel="सभी दिखाएँ"
          onAction={() => setChannelFilter("all")}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => {
            const provenanceBadge = entry.isSimulated
              ? {
                  label: "DEMO SIMULATION",
                  cls: "bg-haze-500/15 text-haze-700 border-haze-600/25",
                }
              : entry.isSeed
              ? {
                  label: "SAMPLE",
                  cls: "bg-gold-100 text-gold-700 border-gold-700/25",
                }
              : {
                  label: "LOCAL DEMO · NEW",
                  cls: "bg-pine-100 text-pine-800 border-pine-700/25",
                };

            const kindLabel =
              entry.kind === "enquiry"
                ? "पूछताछ"
                : entry.kind === "conversation"
                ? "संदेश"
                : "आरक्षण";

            return (
              <div
                key={entry.key}
                onClick={() => openEntry(entry)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openEntry(entry);
                  }
                }}
                className="rounded-card border hairline bg-paper-light p-4 shadow-card hover:shadow-lift transition-shadow cursor-pointer"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-hindi text-lg font-normal text-ink">
                        {entry.guestName}
                      </h2>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${provenanceBadge.cls}`}
                      >
                        {provenanceBadge.label}
                      </span>
                      <span className="rounded-full border hairline bg-paper px-2 py-0.5 font-mono text-[10px] text-ink-soft">
                        {kindLabel}
                      </span>
                    </div>
                    <p className="font-mono text-xs text-ink-soft">
                      {entry.subLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {entry.kind === "enquiry" ? (
                      <StatusPill status={entry.enquiry.status} />
                    ) : entry.kind === "reservation" ? (
                      <span className="rounded-full border border-pine-700/25 bg-pine-50 px-2.5 py-0.5 text-xs font-medium text-pine-800">
                        {BOOKING_STATUS_LABELS[entry.booking.status]}
                      </span>
                    ) : (
                      <span className="rounded-full border border-haze-600/25 bg-haze-500/10 px-2.5 py-0.5 text-xs font-medium text-haze-700">
                        {entry.conversation.status === "unread"
                          ? "नया संदेश"
                          : entry.conversation.status === "replied"
                          ? "जवाब दिया"
                          : entry.conversation.status === "converted"
                          ? "बुकिंग बनी"
                          : "फ़ॉलो-अप"}
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-2.5 font-hindi text-sm text-ink-soft line-clamp-2">
                  “{entry.preview}”
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t hairline pt-2.5 text-xs text-ink-soft">
                  <span>{entry.dateLabel}</span>
                  {entry.amount !== undefined ? (
                    <span className="font-mono font-semibold tabular-nums text-terra-700">
                      {inr(entry.amount)}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Source-Specific Detail Drawer */}
      <Sheet
        open={Boolean(activeEntry)}
        onClose={closeDrawer}
        title={activeEntry ? activeEntry.guestName : "विवरण"}
        subtitle={activeEntry ? activeEntry.subLabel : undefined}
      >
        {activeEntry?.kind === "enquiry" ? (
          <div className="space-y-5">
            <div className="rounded-card border hairline bg-paper-light p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-ink-soft">
                  {getRoomName(activeEntry.enquiry.roomId)}
                </span>
                <span className="font-display text-xl font-semibold text-terra-700">
                  {inr(activeEntry.enquiry.value)}
                </span>
              </div>
              <p className="font-mono text-xs text-ink">
                {dHi(activeEntry.enquiry.checkIn)} →{" "}
                {dHi(activeEntry.enquiry.checkOut)} ({activeEntry.enquiry.nights}{" "}
                रातें · {activeEntry.enquiry.guests} मेहमान)
              </p>
              {activeEntry.enquiry.notes ? (
                <p className="pt-1 font-hindi text-xs text-ink-soft">
                  नोट: {activeEntry.enquiry.notes}
                </p>
              ) : null}
            </div>

            {/* Status Pipeline */}
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">स्थिति बदलें</p>
              <div className="flex flex-wrap gap-2">
                {(
                  ["new", "replied", "followup", "lost"] as EnquiryStatus[]
                ).map((st) => (
                  <Chip
                    key={st}
                    active={activeEntry.enquiry.status === st}
                    onClick={() => {
                      updateEnquiry(activeEntry.enquiry.id, { status: st });
                      pushToast({
                        tone: "ok",
                        message: `स्थिति "${STATUS_LABELS[st]}" की गई।`,
                      });
                    }}
                  >
                    {STATUS_LABELS[st]}
                  </Chip>
                ))}
              </div>
            </div>

            {/* Confirm to Booking Action */}
            <div className="rounded-card border border-pine-700/25 bg-pine-50 p-4 space-y-3">
              <p className="font-hindi text-sm font-normal text-pine-900">
                क्या कमरा व तारीख़ पक्की है?
              </p>
              {conflictError ? (
                <p role="alert" className="text-xs font-medium text-terra-700">
                  {conflictError}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  disabled={activeEntry.enquiry.status === "confirmed"}
                  onClick={() => handleConfirmEnquiry(activeEntry.enquiry.id)}
                >
                  <Icon name="check" className="w-4 h-4" />
                  <span>
                    {activeEntry.enquiry.status === "confirmed"
                      ? "बुकिंग पक्की हो चुकी है"
                      : "बुकिंग पक्की करें"}
                  </span>
                </Button>
                {activeEntry.enquiry.status === "confirmed" ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      closeDrawer();
                      onNavigate("bookings");
                    }}
                  >
                    बुकिंग में देखें →
                  </Button>
                ) : null}
              </div>
            </div>

            {/* Outbound WhatsApp Handoff */}
            {(() => {
              const liveRoom = rooms.find(
                (r) => r.id === activeEntry.enquiry.roomId
              );
              const replyText = buildReplyMsg({
                name: activeEntry.enquiry.name,
                roomId: activeEntry.enquiry.roomId,
                nights: activeEntry.enquiry.nights,
                checkIn: activeEntry.enquiry.checkIn,
                roomNameHi: liveRoom?.nameHi,
                rate: liveRoom?.rate,
              });
              const followupText = buildFollowupMsg({
                name: activeEntry.enquiry.name,
                roomId: activeEntry.enquiry.roomId,
                checkIn: activeEntry.enquiry.checkIn,
              });
              const allowWa =
                canOpenWaLink(activeEntry.enquiry.isSeed) &&
                activeEntry.enquiry.phone.replace(/\D/g, "").length >= 10;

              return (
                <div className="space-y-3 border-t hairline pt-4">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-soft">
                    WhatsApp जवाब तैयार करें
                  </p>
                  <div className="rounded-control border hairline bg-paper-light p-3 text-xs space-y-2.5">
                    <p className="font-hindi leading-relaxed text-ink">
                      {replyText}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="subtle"
                        size="sm"
                        onClick={() => handleCopy(replyText, "जवाब संदेश")}
                      >
                        <Icon name="copy" className="w-3.5 h-3.5" />
                        जवाब कॉपी करें
                      </Button>
                      {allowWa ? (
                        <a
                          href={waLink(activeEntry.enquiry.phone, replyText)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control bg-wa-500 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-wa-600"
                        >
                          <WhatsAppGlyph className="w-3.5 h-3.5" />
                          WhatsApp खोलें
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="rounded-control border hairline bg-paper-light p-3 text-xs space-y-2.5">
                    <p className="font-hindi leading-relaxed text-ink-soft">
                      {followupText}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(followupText, "फॉलो-अप संदेश")}
                    >
                      <Icon name="copy" className="w-3.5 h-3.5" />
                      फॉलो-अप कॉपी करें
                    </Button>
                  </div>
                </div>
              );
            })()}
          </div>
        ) : activeEntry?.kind === "conversation" ? (
          <div className="space-y-5">
            {activeEntry.conversation.isSimulated ? (
              <div className="rounded-control border border-haze-600/30 bg-haze-500/10 p-3 text-xs text-haze-700">
                <strong>DEMO SIMULATION:</strong> यह नमूना बातचीत है। यहाँ से कोई वास्तविक Instagram या WhatsApp संदेश बाहर नहीं भेजा जाता।
              </div>
            ) : null}

            {/* Message Thread */}
            <div className="space-y-3">
              {messages
                .filter((m) => m.conversationId === activeEntry.conversation.id)
                .map((m) => {
                  const isOutbound = m.direction === "outbound";
                  return (
                    <div
                      key={m.id}
                      className={`rounded-card border p-3 text-sm ${
                        isOutbound
                          ? "ml-6 border-pine-700/25 bg-pine-50 text-ink"
                          : "mr-6 hairline bg-paper-light text-ink"
                      }`}
                    >
                      <p className="font-hindi leading-relaxed">{m.body}</p>
                      <p className="mt-1 font-mono text-[10px] text-ink-soft">
                        {isOutbound ? "आप (डेमो)" : activeEntry.guestName} ·{" "}
                        {m.timestamp}
                      </p>
                    </div>
                  );
                })}
            </div>

            {/* Simulated Local Reply Composer */}
            <div className="space-y-2 border-t hairline pt-4">
              <label
                htmlFor="conv-reply"
                className="block text-xs font-semibold text-ink"
              >
                जवाब लिखें (स्थानीय डेमो)
              </label>
              <Textarea
                id="conv-reply"
                placeholder="मेहमान के लिए जवाब लिखें…"
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!replyDraft.trim()}
                  onClick={() => handleSendLocalReply(activeEntry.conversation)}
                >
                  डेमो जवाब सहेजें
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    updateConversationStatus(
                      activeEntry.conversation.id,
                      "followup"
                    );
                    pushToast({
                      tone: "ok",
                      message: "बातचीत फॉलो-अप में रखी गई।",
                    });
                  }}
                >
                  फॉलो-अप में रखें
                </Button>
              </div>
            </div>

            {activeEntry.conversation.linkedEnquiryId ? (
              <div className="border-t hairline pt-4">
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() =>
                    handleConfirmEnquiry(
                      activeEntry.conversation.linkedEnquiryId!
                    )
                  }
                >
                  <Icon name="check" className="w-4 h-4" />
                  इस बातचीत को पक्की बुकिंग में बदलें
                </Button>
              </div>
            ) : null}
          </div>
        ) : activeEntry?.kind === "reservation" ? (
          <div className="space-y-5">
            <div className="rounded-control border border-haze-600/30 bg-haze-500/10 p-3 text-xs text-haze-700">
              <strong>DEMO RESERVATION FEED:</strong> यह {SOURCE_LABELS[activeEntry.booking.source]} का सिमुलेटेड आरक्षण रिकॉर्ड है।
            </div>
            <div className="rounded-card border hairline bg-paper-light p-4 space-y-2 text-sm">
              <p className="font-semibold text-ink">
                {getRoomName(activeEntry.booking.roomId)}
              </p>
              <p className="font-mono text-xs text-ink-soft">
                {dHi(activeEntry.booking.checkIn)} →{" "}
                {dHi(activeEntry.booking.checkOut)} ({activeEntry.booking.nights}{" "}
                रातें · {activeEntry.booking.guests} मेहमान)
              </p>
              <p className="font-display text-2xl font-semibold text-terra-700">
                {inr(activeEntry.booking.totalAmount)}
              </p>
              {activeEntry.booking.notes ? (
                <p className="font-hindi text-xs text-ink-soft">
                  {activeEntry.booking.notes}
                </p>
              ) : null}
            </div>
            <Button
              variant="primary"
              onClick={() => {
                closeDrawer();
                onNavigate("bookings");
              }}
            >
              बुकिंग कैलेंडर में देखें →
            </Button>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
