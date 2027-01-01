"use client";

import React, { useEffect, useState } from "react";
import { ROOMS, SITE } from "@/app/lib/config";
import { ENQUIRY_COPY } from "@/app/lib/content";
import {
  addDaysIso,
  buildEnquiryMsg,
  copyText,
  getRoomById,
  inr,
  todayIso,
  waLink,
} from "@/app/lib/format";
import {
  addEnquiry,
  pushToast,
  useMounted,
  useStore,
} from "@/app/lib/store";
import { Icon, WhatsAppGlyph } from "../icons";
import { Button, ButtonLink } from "../ui/Button";
import { Field, Input, Select } from "../ui/Field";
import { Sheet } from "../ui/Sheet";
import { Stepper } from "../ui/Stepper";

interface EnquirySheetProps {
  open: boolean;
  onClose: () => void;
  initialRoomId?: "deodar" | "meadow" | "loft";
}

export function EnquirySheet({
  open,
  onClose,
  initialRoomId = "meadow",
}: EnquirySheetProps) {
  const mounted = useMounted();
  const { property, rooms: storeRooms } = useStore();
  const liveRooms = mounted && storeRooms.length > 0 ? storeRooms : ROOMS;
  const activeWhatsapp = mounted ? property.whatsapp : SITE.whatsapp;
  const activePropName = mounted ? property.name : SITE.name;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [checkIn, setCheckIn] = useState(() => addDaysIso(7));
  const [nights, setNights] = useState(2);
  const [guests, setGuests] = useState(2);
  const [roomId, setRoomId] = useState<"deodar" | "meadow" | "loft">(initialRoomId);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setRoomId(initialRoomId);
      setSubmittedMsg(null);
      setErrors({});
    }
  }, [open, initialRoomId]);

  const room = liveRooms.find((r) => r.id === roomId) ?? liveRooms[0] ?? getRoomById(roomId);
  const estTotal = nights * room.rate;
  const previewMsg = buildEnquiryMsg({
    name,
    checkIn,
    nights,
    guests,
    roomId,
    roomNameHi: room.nameHi,
    propertyName: activePropName,
  });

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) {
      next.name = "कृपया अपना नाम लिखें।";
    }
    const digits = phone.replace(/\D/g, "");
    if (phone.trim() && digits.length !== 10) {
      next.phone = "फ़ोन नंबर 10 अंकों का होना चाहिए (या खाली छोड़ दें)।";
    }
    const minDate = todayIso();
    if (!checkIn || checkIn < minDate) {
      next.checkIn = "आगमन की तारीख़ आज या उसके बाद की चुनें।";
    }
    if (nights < 1 || nights > 14) {
      next.nights = "रातें 1 से 14 के बीच चुनें।";
    }
    if (guests < 1 || guests > 8) {
      next.guests = "मेहमान 1 से 8 के बीच चुनें।";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    addEnquiry({
      name,
      phone: phone.replace(/\D/g, ""),
      checkIn,
      nights,
      guests,
      roomId,
      source: "website",
    });

    setSubmittedMsg(previewMsg);
    pushToast({
      tone: "ok",
      message: `${name.trim()} की पूछताछ Studio रजिस्टर में जुड़ गई!`,
    });
  }

  async function handleCopy() {
    if (!submittedMsg) return;
    const ok = await copyText(submittedMsg);
    pushToast({
      tone: ok ? "ok" : "warn",
      message: ok ? "WhatsApp संदेश कॉपी हो गया।" : "कॉपी नहीं हो सका — कृपया चुनकर कॉपी करें।",
    });
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={ENQUIRY_COPY.title}
      subtitle={ENQUIRY_COPY.sub}
    >
      {submittedMsg ? (
        <div className="flex flex-col gap-5 py-2">
          <div className="flex flex-col items-center rounded-card border border-pine-700/25 bg-pine-50 px-5 py-6 text-center">
            <div className="animate-check-pop mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-pine-800 text-paper">
              <Icon name="check" className="w-6 h-6" />
            </div>
            <h3 className="font-hindi text-xl font-normal text-pine-900">
              {ENQUIRY_COPY.successTitle}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              {ENQUIRY_COPY.honestLine}
            </p>
          </div>

          <div className="rounded-card border hairline bg-paper-light p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
              तैयार WhatsApp संदेश
            </p>
            <p className="mt-2 whitespace-pre-line font-hindi text-sm leading-relaxed text-ink">
              {submittedMsg}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <ButtonLink href="/studio" variant="primary" fullWidth onClick={onClose}>
              {ENQUIRY_COPY.studioBtn}
            </ButtonLink>
            <Button variant="subtle" fullWidth onClick={handleCopy}>
              <Icon name="copy" className="w-4 h-4" />
              {ENQUIRY_COPY.copyBtn}
            </Button>
            {activeWhatsapp.trim() !== "" ? (
              <a
                href={waLink(activeWhatsapp, submittedMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-control bg-wa-500 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-wa-600"
              >
                <WhatsAppGlyph className="w-4 h-4" />
                WhatsApp पर खोलें
              </a>
            ) : null}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Field label="आपका नाम *" htmlFor="enq-name" error={errors.name}>
            <Input
              id="enq-name"
              type="text"
              placeholder="जैसे: रमेश ठाकुर"
              value={name}
              onChange={(e) => setName(e.target.value)}
              hasError={Boolean(errors.name)}
              autoComplete="name"
            />
          </Field>

          <Field
            label="फ़ोन · WhatsApp (वैकल्पिक)"
            htmlFor="enq-phone"
            error={errors.phone}
            hint="10 अंकों का नंबर — ताकि मालिक जवाब दे सकें"
          >
            <Input
              id="enq-phone"
              type="tel"
              inputMode="numeric"
              placeholder="98XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              hasError={Boolean(errors.phone)}
              autoComplete="tel"
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="आगमन की तारीख़ *" htmlFor="enq-date" error={errors.checkIn}>
              <Input
                id="enq-date"
                type="date"
                min={todayIso()}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                hasError={Boolean(errors.checkIn)}
              />
            </Field>

            <Field label="कमरा चुनें" htmlFor="enq-room">
              <Select
                id="enq-room"
                value={roomId}
                onChange={(e) =>
                  setRoomId(e.target.value as "deodar" | "meadow" | "loft")
                }
              >
                {liveRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nameHi} ({inr(r.rate)}/रात)
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Stepper
              label="कितनी रातें"
              value={nights}
              min={1}
              max={14}
              onChange={setNights}
              unit="रात"
            />
            <Stepper
              label="मेहमान"
              value={guests}
              min={1}
              max={8}
              onChange={setGuests}
            />
          </div>

          {/* Live WhatsApp message preview */}
          <div className="rounded-card border hairline bg-paper-deep/70 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                {ENQUIRY_COPY.previewLabel}
              </span>
              <span className="font-mono text-xs font-semibold text-terra-700">
                अनुमान: {inr(estTotal)} (नमूना)
              </span>
            </div>
            <p className="mt-2 font-hindi text-xs leading-relaxed text-ink">
              {previewMsg}
            </p>
          </div>

          <Button type="submit" variant="wa" size="lg" fullWidth>
            <WhatsAppGlyph className="w-5 h-5" />
            {ENQUIRY_COPY.submitBtn}
          </Button>
        </form>
      )}
    </Sheet>
  );
}
