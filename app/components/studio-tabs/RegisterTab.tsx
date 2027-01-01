"use client";

import React, { useMemo, useState } from "react";
import { ROOMS, SITE } from "@/app/lib/config";
import {
  buildFollowupMsg,
  buildReplyMsg,
  canOpenWaLink,
  copyText,
  dHi,
  exportCsv,
  getRoomById,
  inr,
  relDays,
  todayIso,
  waLink,
} from "@/app/lib/format";
import {
  bulkUpdateStatus,
  pushToast,
  removeWithUndo,
  SOURCE_LABELS,
  STATUS_LABELS,
  updateEnquiry,
  useMounted,
  useStore,
  type Enquiry,
  type EnquirySource,
  type EnquiryStatus,
} from "@/app/lib/store";
import { Icon, WhatsAppGlyph } from "../icons";
import { Button } from "../ui/Button";
import { Chip, StatusPill } from "../ui/Chip";
import { Field, Input, Select, Textarea } from "../ui/Field";
import { EmptyState, StatCard } from "../ui/Misc";
import { Sheet } from "../ui/Sheet";
import { Stepper } from "../ui/Stepper";

type SavedView = "all" | "today_new" | "followup" | "confirmed" | "website";
type SortBy = "newest" | "travel" | "value";

const PIPELINE_STATUSES: EnquiryStatus[] = [
  "new",
  "replied",
  "followup",
  "confirmed",
  "lost",
];

export function RegisterTab() {
  const mounted = useMounted();
  const { enquiries, lastAddedId } = useStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | "all">("all");
  const [sourceFilter, setSourceFilter] = useState<EnquirySource | "all">("all");
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [savedView, setSavedView] = useState<SavedView>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Drawer edit state
  const [editDraft, setEditDraft] = useState<Enquiry | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const today = mounted ? todayIso() : "";

  const stats = useMemo(() => {
    const openCount = enquiries.filter(
      (e) => e.status === "new" || e.status === "replied" || e.status === "followup"
    ).length;
    const todayNewCount = enquiries.filter(
      (e) => e.status === "new" && e.createdAt === today
    ).length;
    const confirmedItems = enquiries.filter((e) => e.status === "confirmed");
    const confirmedTotal = confirmedItems.reduce((sum, e) => sum + e.value, 0);
    const directConfirmedTotal = confirmedItems
      .filter((e) => e.source !== "booking")
      .reduce((sum, e) => sum + e.value, 0);
    const otaConfirmedTotal = confirmedTotal - directConfirmedTotal;
    const savedCommission = confirmedItems
      .filter((e) => e.source !== "booking")
      .reduce((sum, e) => sum + Math.round(e.value * 0.18), 0);

    return {
      openCount,
      todayNewCount,
      confirmedTotal,
      directConfirmedTotal,
      otaConfirmedTotal,
      savedCommission,
    };
  }, [enquiries, today]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries
      .filter((e) => {
        if (savedView === "today_new" && !(e.status === "new" && e.createdAt === today)) {
          return false;
        }
        if (savedView === "followup" && e.status !== "followup") return false;
        if (savedView === "confirmed" && e.status !== "confirmed") return false;
        if (savedView === "website" && e.source !== "website") return false;

        if (statusFilter !== "all" && e.status !== statusFilter) return false;
        if (sourceFilter !== "all" && e.source !== sourceFilter) return false;

        if (q) {
          const hay = `${e.name} ${e.phone} ${e.notes}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "travel") return a.checkIn.localeCompare(b.checkIn);
        if (sortBy === "value") return b.value - a.value;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [enquiries, search, statusFilter, sourceFilter, sortBy, savedView, today]);

  const activeItem = useMemo(
    () => enquiries.find((e) => e.id === activeId) ?? null,
    [enquiries, activeId]
  );

  function openDrawer(item: Enquiry) {
    setActiveId(item.id);
    setEditDraft({ ...item });
    setNameError(null);
  }

  function closeDrawer() {
    setActiveId(null);
    setEditDraft(null);
    setNameError(null);
  }

  function handleSaveDraft(e: React.FormEvent) {
    e.preventDefault();
    if (!editDraft) return;
    if (!editDraft.name.trim()) {
      setNameError("नाम खाली नहीं छोड़ सकते।");
      return;
    }
    setNameError(null);
    updateEnquiry(editDraft.id, {
      name: editDraft.name.trim(),
      phone: editDraft.phone.trim(),
      checkIn: editDraft.checkIn,
      nights: editDraft.nights,
      guests: editDraft.guests,
      roomId: editDraft.roomId,
      source: editDraft.source,
      notes: editDraft.notes,
    });
    pushToast({ tone: "ok", message: `${editDraft.name.trim()} का विवरण सहेजा गया।` });
  }

  function handleStatusChange(item: Enquiry, nextStatus: EnquiryStatus) {
    updateEnquiry(item.id, { status: nextStatus });
    if (editDraft && editDraft.id === item.id) {
      setEditDraft({ ...editDraft, status: nextStatus });
    }
    if (nextStatus === "confirmed") {
      const saved =
        item.source === "booking" ? 0 : Math.round(item.value * 0.18);
      pushToast({
        tone: "ok",
        message:
          saved > 0
            ? `पक्की बुकिंग! सीधे रास्ते से ~${inr(saved)} कमीशन बचा।`
            : "बुकिंग पक्की दर्ज की गई (OTA स्रोत)।",
      });
    } else {
      pushToast({
        tone: "ok",
        message: `स्थिति "${STATUS_LABELS[nextStatus]}" की गई।`,
      });
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((x) => x.id));
    }
  }

  function handleExportCsv() {
    const headers = [
      "नाम",
      "फ़ोन",
      "स्रोत",
      "कमरा",
      "आगमन",
      "रातें",
      "मेहमान",
      "राशि (INR)",
      "स्थिति",
      "नोट्स",
    ];
    const rows = filtered.map((item) => [
      item.name,
      item.phone,
      SOURCE_LABELS[item.source],
      getRoomById(item.roomId).nameHi,
      item.checkIn,
      item.nights,
      item.guests,
      item.value,
      STATUS_LABELS[item.status],
      item.notes,
    ]);
    exportCsv(`bird-heritage-register-${today}.csv`, headers, rows);
    pushToast({ tone: "ok", message: "CSV फ़ाइल डाउनलोड हो गई (Excel तैयार)।" });
  }

  async function handleCopyTemplate(text: string, label: string) {
    const ok = await copyText(text);
    pushToast({
      tone: ok ? "ok" : "warn",
      message: ok ? `${label} कॉपी हो गया।` : "कॉपी नहीं हो सका — कृपया चुनकर कॉपी करें।",
    });
  }

  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 rounded bg-paper-deep animate-pulse" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-card bg-paper-deep animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-card bg-paper-deep animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
            OWNER REGISTER · {SITE.sampleTag}
          </p>
          <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
            पूछताछ और बुकिंग रजिस्टर
          </h1>
        </div>
        <Button variant="subtle" size="sm" onClick={handleExportCsv}>
          <Icon name="download" className="w-4 h-4" />
          <span>CSV निर्यात</span>
        </Button>
      </div>

      {/* Live Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="खुली पूछताछ" value={String(stats.openCount)} />
        <StatCard label="आज नई" value={String(stats.todayNewCount)} />
        <StatCard label="पक्की राशि (नमूना)" value={inr(stats.confirmedTotal)} />
        <StatCard
          label="बचा कमीशन (18%)"
          value={inr(stats.savedCommission)}
          hint={
            stats.directConfirmedTotal > 0
              ? `सीधी ${inr(stats.directConfirmedTotal)} पर (OTA ${inr(stats.otaConfirmedTotal)} छोड़कर)`
              : "सीधी बुकिंग से बचत"
          }
          accent
        />
      </div>

      {/* Saved View Chips */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "सभी" },
            { id: "today_new", label: "आज की नई" },
            { id: "followup", label: "फॉलो-अप बाकी" },
            { id: "confirmed", label: "पक्की बुकिंग" },
            { id: "website", label: "वेबसाइट स्रोत" },
          ] as { id: SavedView; label: string }[]
        ).map((v) => (
          <Chip
            key={v.id}
            active={savedView === v.id}
            onClick={() => setSavedView(v.id)}
          >
            {v.label}
          </Chip>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Input
            type="search"
            aria-label="नाम या फ़ोन से खोजें"
            placeholder="नाम या फ़ोन खोजें…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          aria-label="स्थिति फ़िल्टर"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as EnquiryStatus | "all")}
        >
          <option value="all">सभी स्थितियाँ</option>
          {PIPELINE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {STATUS_LABELS[st]}
            </option>
          ))}
        </Select>
        <Select
          aria-label="स्रोत फ़िल्टर"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as EnquirySource | "all")}
        >
          <option value="all">सभी स्रोत</option>
          {(Object.keys(SOURCE_LABELS) as EnquirySource[]).map((src) => (
            <option key={src} value={src}>
              {SOURCE_LABELS[src]}
            </option>
          ))}
        </Select>
        <Select
          aria-label="क्रम चुनें"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortBy)}
        >
          <option value="newest">सबसे नई पहले</option>
          <option value="travel">आगमन तारीख़ अनुसार</option>
          <option value="value">अधिकतम राशि पहले</option>
        </Select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-pine-700/25 bg-pine-50 px-4 py-3">
          <span className="text-sm font-medium text-pine-900">
            {selectedIds.length} प्रविष्टियाँ चुनी गईं
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                bulkUpdateStatus(selectedIds, "confirmed");
                setSelectedIds([]);
                pushToast({ tone: "ok", message: "चुनी गई बुकिंग पक्की की गईं।" });
              }}
            >
              <Icon name="check" className="w-4 h-4" />
              पक्की करें
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                removeWithUndo(selectedIds);
                setSelectedIds([]);
              }}
            >
              <Icon name="trash" className="w-4 h-4" />
              हटाएँ
            </Button>
          </div>
        </div>
      ) : null}

      {/* Empty State */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="कोई पूछताछ नहीं मिली"
          body="फ़िल्टर बदलकर देखें या सभी प्रविष्टियाँ वापस दिखाएँ।"
          actionLabel="फ़िल्टर साफ़ करें"
          onAction={() => {
            setSearch("");
            setStatusFilter("all");
            setSourceFilter("all");
            setSavedView("all");
          }}
        />
      ) : (
        <>
          {/* Mobile Cards (< md) */}
          <div className="space-y-3 md:hidden">
            {filtered.map((item) => {
              const room = getRoomById(item.roomId);
              const isFlashing = item.id === lastAddedId;
              return (
                <div
                  key={item.id}
                  onClick={() => openDrawer(item)}
                  className={`rounded-card border hairline bg-paper-light p-4 shadow-card cursor-pointer ${
                    isFlashing ? "animate-row-flash" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-hindi text-base font-normal text-ink">
                        {item.name}
                      </p>
                      <p className="font-mono text-xs text-ink-soft">
                        {item.phone || "फ़ोन नहीं"} · {SOURCE_LABELS[item.source]}
                      </p>
                    </div>
                    <StatusPill status={item.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t hairline pt-2.5 text-xs text-ink-soft">
                    <span>
                      {room.nameHi} · {dHi(item.checkIn)} ({item.nights} रात)
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-terra-700">
                      {inr(item.value)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block overflow-x-auto rounded-card border hairline bg-paper-light shadow-card">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b hairline bg-paper-deep/70 text-xs font-semibold text-ink-soft">
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label="सभी चुनें"
                      checked={
                        filtered.length > 0 && selectedIds.length === filtered.length
                      }
                      onChange={toggleSelectAll}
                      className="h-4 w-4 accent-pine-800 cursor-pointer"
                    />
                  </th>
                  <th className="px-3 py-3">अतिथि</th>
                  <th className="px-3 py-3">स्रोत</th>
                  <th className="px-3 py-3">कमरा व तारीख़</th>
                  <th className="px-3 py-3">राशि</th>
                  <th className="px-3 py-3">स्थिति</th>
                  <th className="px-3 py-3">आया</th>
                  <th className="px-3 py-3 text-right">कार्रवाई</th>
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {filtered.map((item) => {
                  const room = getRoomById(item.roomId);
                  const isFlashing = item.id === lastAddedId;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => openDrawer(item)}
                      className={`hover:bg-paper-deep/45 transition-colors cursor-pointer ${
                        isFlashing ? "animate-row-flash" : ""
                      }`}
                    >
                      <td
                        className="px-3 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={`${item.name} चुनें`}
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleSelect(item.id)}
                          className="h-4 w-4 accent-pine-800 cursor-pointer"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-hindi text-base text-ink">{item.name}</p>
                        <p className="font-mono text-xs text-ink-soft">
                          {item.phone || "—"}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-xs text-ink-soft">
                        {SOURCE_LABELS[item.source]}
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs font-medium text-ink">{room.nameHi}</p>
                        <p className="font-mono text-xs text-ink-soft">
                          {dHi(item.checkIn)} · {item.nights} रात · {item.guests} मेहमान
                        </p>
                      </td>
                      <td className="px-3 py-3 font-mono text-sm font-semibold tabular-nums text-terra-700">
                        {inr(item.value)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusPill status={item.status} />
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-ink-soft">
                        {relDays(item.createdAt)}
                      </td>
                      <td
                        className="px-3 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDrawer(item)}
                        >
                          खोलें
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Detail & Reply Drawer */}
      <Sheet
        open={Boolean(activeItem && editDraft)}
        onClose={closeDrawer}
        title={activeItem ? activeItem.name : "विवरण"}
        subtitle={
          activeItem
            ? `${SOURCE_LABELS[activeItem.source]} · ${relDays(activeItem.createdAt)} · ${inr(activeItem.value)}`
            : undefined
        }
      >
        {activeItem && editDraft ? (
          <div className="space-y-6">
            {/* Status Pipeline */}
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">स्थिति बदलें</p>
              <div className="flex flex-wrap gap-2">
                {PIPELINE_STATUSES.map((st) => (
                  <Chip
                    key={st}
                    active={activeItem.status === st}
                    onClick={() => handleStatusChange(activeItem, st)}
                  >
                    {STATUS_LABELS[st]}
                  </Chip>
                ))}
              </div>
            </div>

            {/* One-tap WhatsApp Reply Templates */}
            <div className="rounded-card border border-pine-700/20 bg-pine-50 p-4 space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pine-800">
                एक-टैप WhatsApp जवाब
              </p>
              {(() => {
                const replyText = buildReplyMsg({
                  name: activeItem.name,
                  roomId: activeItem.roomId,
                  nights: activeItem.nights,
                  checkIn: activeItem.checkIn,
                });
                const followupText = buildFollowupMsg({
                  name: activeItem.name,
                  roomId: activeItem.roomId,
                  checkIn: activeItem.checkIn,
                });
                const allowWa =
                  canOpenWaLink(activeItem.isSeed) &&
                  activeItem.phone.replace(/\D/g, "").length >= 10;

                return (
                  <div className="space-y-3">
                    <div className="rounded-control border hairline bg-paper-light p-3">
                      <p className="text-xs font-semibold text-ink">पहला जवाब (दर व उपलब्धता)</p>
                      <p className="mt-1 font-hindi text-xs leading-relaxed text-ink-soft">
                        {replyText}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleCopyTemplate(replyText, "जवाब संदेश")}
                        >
                          <Icon name="copy" className="w-3.5 h-3.5" />
                          जवाब कॉपी करें
                        </Button>
                        {allowWa ? (
                          <a
                            href={waLink(activeItem.phone, replyText)}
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

                    <div className="rounded-control border hairline bg-paper-light p-3">
                      <p className="text-xs font-semibold text-ink">फॉलो-अप संदेश</p>
                      <p className="mt-1 font-hindi text-xs leading-relaxed text-ink-soft">
                        {followupText}
                      </p>
                      <div className="mt-2.5">
                        <Button
                          variant="subtle"
                          size="sm"
                          onClick={() =>
                            handleCopyTemplate(followupText, "फॉलो-अप संदेश")
                          }
                        >
                          <Icon name="copy" className="w-3.5 h-3.5" />
                          फॉलो-अप कॉपी करें
                        </Button>
                      </div>
                    </div>

                    {activeItem.isSeed && SITE.whatsapp === "" ? (
                      <p className="text-[11px] text-ink-soft">
                        नोट: नमूना पंक्तियों पर सीधा WhatsApp लिंक बंद है ताकि किसी अनजान नंबर पर संदेश न जाए — केवल कॉपी सक्रिय है।
                      </p>
                    ) : null}
                  </div>
                );
              })()}
            </div>

            {/* Edit Form */}
            <form onSubmit={handleSaveDraft} className="space-y-4 border-t hairline pt-4">
              <p className="text-xs font-semibold text-ink">विवरण संपादित करें</p>
              <Field label="नाम *" htmlFor="edit-name" error={nameError ?? undefined}>
                <Input
                  id="edit-name"
                  value={editDraft.name}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, name: e.target.value })
                  }
                  hasError={Boolean(nameError)}
                />
              </Field>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="फ़ोन" htmlFor="edit-phone">
                  <Input
                    id="edit-phone"
                    value={editDraft.phone}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, phone: e.target.value })
                    }
                  />
                </Field>
                <Field label="आगमन तारीख़" htmlFor="edit-date">
                  <Input
                    id="edit-date"
                    type="date"
                    min={today}
                    value={editDraft.checkIn}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, checkIn: e.target.value })
                    }
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="कमरा" htmlFor="edit-room">
                  <Select
                    id="edit-room"
                    value={editDraft.roomId}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        roomId: e.target.value as "deodar" | "meadow" | "loft",
                      })
                    }
                  >
                    {ROOMS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nameHi} ({inr(r.rate)})
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="स्रोत" htmlFor="edit-source">
                  <Select
                    id="edit-source"
                    value={editDraft.source}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        source: e.target.value as EnquirySource,
                      })
                    }
                  >
                    {(Object.keys(SOURCE_LABELS) as EnquirySource[]).map((src) => (
                      <option key={src} value={src}>
                        {SOURCE_LABELS[src]}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Stepper
                  label="रातें"
                  value={editDraft.nights}
                  min={1}
                  max={14}
                  onChange={(n) => setEditDraft({ ...editDraft, nights: n })}
                />
                <Stepper
                  label="मेहमान"
                  value={editDraft.guests}
                  min={1}
                  max={8}
                  onChange={(g) => setEditDraft({ ...editDraft, guests: g })}
                />
              </div>

              <Field label="नोट्स" htmlFor="edit-notes">
                <Textarea
                  id="edit-notes"
                  value={editDraft.notes}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, notes: e.target.value })
                  }
                />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button type="submit" variant="primary">
                  बदलाव सहेजें
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => {
                    const idToDelete = activeItem.id;
                    closeDrawer();
                    removeWithUndo([idToDelete]);
                  }}
                >
                  <Icon name="trash" className="w-4 h-4" />
                  हटाएँ
                </Button>
              </div>
            </form>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
