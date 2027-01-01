"use client";

import React, { useState } from "react";
import { Icon } from "../icons";
import { Button } from "../ui/Button";
import { GoogleTab } from "./GoogleTab";
import { HisabTab } from "./HisabTab";

const CHANNELS = [
  {
    name: "Website Enquiry Form",
    state: "Working local demo",
    tone: "bg-pine-50 text-pine-800 border-pine-700/25",
    detail:
      "इस ब्राउज़र में वास्तविक पूछताछ लेकर Unified Inbox में जोड़ता है। क्लाउड सिंक P1 चरण में जुड़ेगा।",
  },
  {
    name: "WhatsApp Business",
    state: "Manual handoff · Not connected",
    tone: "bg-paper text-ink-soft border-ink/15",
    detail:
      "संदेश टेम्पलेट कॉपी और लिंक तैयार करता है। ऑटोमैटिक इनकमिंग WhatsApp इनबॉक्स के लिए Cloud API (P1) आवश्यक है।",
  },
  {
    name: "Instagram DM",
    state: "Demo simulation",
    tone: "bg-haze-500/10 text-haze-700 border-haze-600/25",
    detail:
      "इनबॉक्स में केवल नमूना बातचीत दिखाता है। लाइव DM के लिए Meta Professional Account व Messaging API (P1) लगेगा।",
  },
  {
    name: "Airbnb",
    state: "Demo simulation",
    tone: "bg-haze-500/10 text-haze-700 border-haze-600/25",
    detail:
      "डेमो आरक्षण रिकॉर्ड दिखाता है। लाइव सिंक के लिए प्रमाणित पार्टनर / चैनल मैनेजर रास्ता (P1/P2) प्रस्तावित है।",
  },
  {
    name: "Booking.com",
    state: "Demo simulation",
    tone: "bg-haze-500/10 text-haze-700 border-haze-600/25",
    detail:
      "डेमो आरक्षण रिकॉर्ड दिखाता है। नया डायरेक्ट कनेक्टिविटी ऑनबोर्डिंग बंद होने से चैनल मैनेजर साझेदारी (P1/P2) उपयुक्त है।",
  },
  {
    name: "Google Business Profile",
    state: "Mock preview & checklist",
    tone: "bg-gold-100 text-gold-700 border-gold-700/25",
    detail:
      "नीचे दिया गया फ़ोन पूर्वावलोकन केवल नमूना है — कोई Google खाता या OAuth जुड़ा नहीं है।",
  },
] as const;

export function ChannelsGrowthTab() {
  const [showHisab, setShowHisab] = useState(false);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b hairline pb-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
          CHANNELS & GROWTH · द्वितीयक टूल्स
        </p>
        <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
          चैनलों की स्थिति और Google उपस्थिति
        </h1>
        <p className="mt-1 text-xs text-ink-soft">
          हर चैनल की वास्तविक स्थिति साफ़ लिखी है — कोई भी असंबद्ध सेवा "Connected" नहीं दिखाई गई है।
        </p>
      </div>

      {/* 6 Honest Channel Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((ch) => (
          <div
            key={ch.name}
            className="flex flex-col justify-between rounded-card border hairline bg-paper-light p-4 shadow-card"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-sans text-base font-semibold text-ink">
                  {ch.name}
                </h2>
              </div>
              <span
                className={`mt-2 inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium ${ch.tone}`}
              >
                {ch.state}
              </span>
              <p className="mt-3 font-hindi text-xs leading-relaxed text-ink-soft">
                {ch.detail}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Google Business Profile Mock + Explicit Non-Connected Banner */}
      <section className="space-y-4 border-t hairline pt-6">
        <div className="rounded-control border border-gold-700/30 bg-gold-100 px-4 py-3 text-xs text-gold-700">
          <strong>स्पष्ट सूचना:</strong> यह Google Business Profile केवल एक{" "}
          <strong>डेमो झलक</strong> है — इसमें कोई लाइव Google खाता जुड़ा नहीं है।
        </div>
        <GoogleTab />
      </section>

      {/* Secondary Insights / Business Scenario Toggle */}
      <section className="border-t hairline pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-soft">
              SECONDARY INSIGHTS · उदाहरण गणित
            </p>
            <h2 className="font-hindi text-lg font-normal text-ink">
              व्यावसायिक हिसाब (Illustrative Scenario)
            </h2>
          </div>
          <Button
            variant="subtle"
            size="sm"
            onClick={() => setShowHisab((v) => !v)}
          >
            <Icon
              name={showHisab ? "chevron-up" : "chevron-down"}
              className="w-4 h-4"
            />
            <span>{showHisab ? "हिसाब छिपाएँ" : "हिसाब खोलें"}</span>
          </Button>
        </div>

        {showHisab ? <HisabTab /> : null}
      </section>
    </div>
  );
}
