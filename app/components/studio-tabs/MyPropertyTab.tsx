"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SITE } from "@/app/lib/config";
import { PHOTO_ASSETS } from "@/app/lib/photos";
import { inr } from "@/app/lib/format";
import {
  pushToast,
  updateProperty,
  updateRoom,
  useMounted,
  useStore,
  type Room,
} from "@/app/lib/store";
import { Icon } from "../icons";
import { Button } from "../ui/Button";
import { Field, Input, Textarea } from "../ui/Field";

export function MyPropertyTab() {
  const mounted = useMounted();
  const { property, rooms } = useStore();

  const [propName, setPropName] = useState(property.name);
  const [propNameHi, setPropNameHi] = useState(property.nameHi);
  const [locationLabel, setLocationLabel] = useState(property.locationLabel);
  const [whatsapp, setWhatsapp] = useState(property.whatsapp);
  const [checkInTime, setCheckInTime] = useState(property.checkInTime);
  const [checkOutTime, setCheckOutTime] = useState(property.checkOutTime);
  const [houseRules, setHouseRules] = useState(property.houseRules);

  const [roomDrafts, setRoomDrafts] = useState<Record<string, Room>>({});

  useEffect(() => {
    if (!mounted) return;
    setPropName(property.name);
    setPropNameHi(property.nameHi);
    setLocationLabel(property.locationLabel);
    setWhatsapp(property.whatsapp);
    setCheckInTime(property.checkInTime);
    setCheckOutTime(property.checkOutTime);
    setHouseRules(property.houseRules);

    const map: Record<string, Room> = {};
    for (const r of rooms) {
      map[r.id] = { ...r };
    }
    setRoomDrafts(map);
  }, [mounted, property, rooms]);

  function handleSaveProperty(e: React.FormEvent) {
    e.preventDefault();
    if (!propName.trim() || !propNameHi.trim()) {
      pushToast({ tone: "warn", message: "प्रॉपर्टी का नाम खाली नहीं हो सकता।" });
      return;
    }
    updateProperty({
      name: propName.trim(),
      nameHi: propNameHi.trim(),
      locationLabel: locationLabel.trim(),
      whatsapp: whatsapp.replace(/\D/g, ""),
      checkInTime: checkInTime.trim(),
      checkOutTime: checkOutTime.trim(),
      houseRules: houseRules.trim(),
    });
    pushToast({ tone: "ok", message: "प्रॉपर्टी विवरण सहेजा गया।" });
  }

  function handleSaveRoom(roomId: Room["id"]) {
    const draft = roomDrafts[roomId];
    if (!draft) return;
    if (!draft.nameHi.trim() || draft.rate < 100) {
      pushToast({ tone: "warn", message: "कृपया सही नाम और दर दर्ज करें।" });
      return;
    }
    updateRoom(roomId, {
      nameHi: draft.nameHi.trim(),
      rate: Number(draft.rate),
      capacity: draft.capacity.trim(),
      bed: draft.bed.trim(),
      bath: draft.bath.trim(),
      balcony: draft.balcony.trim(),
      isActive: draft.isActive,
    });
    pushToast({ tone: "ok", message: `${draft.nameHi.trim()} की जानकारी सहेजी गई।` });
  }

  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-56 rounded bg-paper-deep animate-pulse" />
        <div className="h-64 rounded-card bg-paper-deep animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b hairline pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
            MY PROPERTY · मेरी प्रॉपर्टी
          </p>
          <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
            प्रॉपर्टी, कमरे और दरें
          </h1>
          <p className="mt-1 text-xs text-ink-soft">
            स्थानीय डेमो डेटा — यहाँ किए गए बदलाव इसी ब्राउज़र में सहेजे जाते हैं।
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-control bg-pine-800 px-4 py-2 text-sm font-medium text-paper hover:bg-pine-700 transition-colors"
        >
          <span>मेरी वेबसाइट देखें</span>
          <Icon name="external" className="w-4 h-4" />
        </Link>
      </div>

      {/* Property Details Form */}
      <form
        onSubmit={handleSaveProperty}
        className="rounded-card border hairline bg-paper-light p-5 shadow-card space-y-4"
      >
        <h2 className="font-hindi text-lg font-normal text-ink">
          मुख्य जानकारी और संपर्क
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="प्रॉपर्टी का नाम (Hindi)" htmlFor="prop-name-hi">
            <Input
              id="prop-name-hi"
              value={propNameHi}
              onChange={(e) => setPropNameHi(e.target.value)}
            />
          </Field>
          <Field label="Property Name (English)" htmlFor="prop-name-en">
            <Input
              id="prop-name-en"
              value={propName}
              onChange={(e) => setPropName(e.target.value)}
            />
          </Field>
          <Field label="स्थान (Location)" htmlFor="prop-loc">
            <Input
              id="prop-loc"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
            />
          </Field>
          <Field
            label="मालिक WhatsApp नंबर (वैकल्पिक)"
            htmlFor="prop-wa"
            hint="खाली रहने पर डेमो मोड में केवल कॉपी सक्रिय रहता है।"
          >
            <Input
              id="prop-wa"
              placeholder="98XXXXXXXX"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
            />
          </Field>
          <Field label="चेक-इन समय" htmlFor="prop-in">
            <Input
              id="prop-in"
              value={checkInTime}
              onChange={(e) => setCheckInTime(e.target.value)}
            />
          </Field>
          <Field label="चेक-आउट समय" htmlFor="prop-out">
            <Input
              id="prop-out"
              value={checkOutTime}
              onChange={(e) => setCheckOutTime(e.target.value)}
            />
          </Field>
        </div>

        <Field label="घर के नियम व भोजन विवरण" htmlFor="prop-rules">
          <Textarea
            id="prop-rules"
            value={houseRules}
            onChange={(e) => setHouseRules(e.target.value)}
          />
        </Field>

        <div>
          <Button type="submit" variant="primary">
            प्रॉपर्टी विवरण सहेजें
          </Button>
        </div>
      </form>

      {/* Rooms & Rates Editor */}
      <section className="space-y-4">
        <h2 className="font-hindi text-lg font-normal text-ink">
          कमरे, दरें और क्षमता (संपादित करें)
        </h2>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {rooms.map((r) => {
            const draft = roomDrafts[r.id] ?? r;
            return (
              <div
                key={r.id}
                className="flex flex-col justify-between rounded-card border hairline bg-paper-light p-4 shadow-card space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                      {r.nameEn}
                    </span>
                    <span className="font-mono text-xs font-semibold text-terra-700">
                      {inr(draft.rate)}/रात
                    </span>
                  </div>

                  <Field label="कमरे का नाम" htmlFor={`rm-name-${r.id}`}>
                    <Input
                      id={`rm-name-${r.id}`}
                      value={draft.nameHi}
                      onChange={(e) =>
                        setRoomDrafts((prev) => ({
                          ...prev,
                          [r.id]: { ...draft, nameHi: e.target.value },
                        }))
                      }
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Field label="दर (₹/रात)" htmlFor={`rm-rate-${r.id}`}>
                      <Input
                        id={`rm-rate-${r.id}`}
                        type="number"
                        min={500}
                        step={100}
                        value={draft.rate}
                        onChange={(e) =>
                          setRoomDrafts((prev) => ({
                            ...prev,
                            [r.id]: { ...draft, rate: Number(e.target.value) },
                          }))
                        }
                      />
                    </Field>
                    <Field label="क्षमता" htmlFor={`rm-cap-${r.id}`}>
                      <Input
                        id={`rm-cap-${r.id}`}
                        value={draft.capacity}
                        onChange={(e) =>
                          setRoomDrafts((prev) => ({
                            ...prev,
                            [r.id]: { ...draft, capacity: e.target.value },
                          }))
                        }
                      />
                    </Field>
                  </div>

                  <Field label="बिस्तर व विवरण" htmlFor={`rm-bed-${r.id}`}>
                    <Input
                      id={`rm-bed-${r.id}`}
                      value={draft.bed}
                      onChange={(e) =>
                        setRoomDrafts((prev) => ({
                          ...prev,
                          [r.id]: { ...draft, bed: e.target.value },
                        }))
                      }
                    />
                  </Field>
                </div>

                <Button
                  variant="subtle"
                  size="sm"
                  fullWidth
                  onClick={() => handleSaveRoom(r.id)}
                >
                  कमरा सहेजें
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Photo Slots Status */}
      <section className="rounded-card border hairline bg-paper-light p-5 shadow-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-hindi text-lg font-normal text-ink">
            फ़ोटो स्लॉट स्थिति ({SITE.photosEnabled ? "असली फ़ोटो सक्रिय" : "PHOTO PENDING"})
          </h2>
          <span className="font-mono text-xs text-ink-soft">
            public/photos/
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(PHOTO_ASSETS).map((asset) => (
            <div
              key={asset.id}
              className="flex items-center justify-between gap-2 rounded-control border hairline bg-paper px-3 py-2 text-xs"
            >
              <div>
                <p className="font-mono font-semibold text-ink">{asset.id}</p>
                <p className="text-[11px] text-ink-soft">{asset.section}</p>
              </div>
              <span className="rounded-full border hairline bg-paper-light px-2 py-0.5 font-mono text-[10px] text-ink-soft">
                {SITE.photosEnabled ? "ACTIVE" : "PENDING"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Ownership Assurance */}
      <section className="rounded-card border border-pine-700/25 bg-pine-50 p-5">
        <div className="flex items-start gap-3">
          <Icon name="shield" className="w-5 h-5 text-pine-800 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-hindi text-base font-normal text-pine-900">
              स्वामित्व और डेटा नियंत्रण
            </h2>
            <p className="mt-1 font-hindi text-sm leading-relaxed text-ink-soft">
              लाइव उत्पाद में डोमेन, वेबसाइट कोड, Google Business Profile और मेहमानों के डेटा का नियंत्रण मालिक के नाम रहता है। किसी भी समय पूरा डेटा CSV/JSON में निर्यात किया जा सकता है।
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
