"use client";

import React, { useState } from "react";
import {
  registerDemoPartner,
  setHqSection,
} from "@/app/lib/command-centre/repository";
import type {
  Partner,
  PartnerCategory,
  SubscriptionPlan,
} from "@/app/lib/command-centre/types";
import { Modal } from "../ui/Modal";

export function PartnerRegistrationModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState(1);
  const [contactOwner, setContactOwner] = useState("");
  const [phone, setPhone] = useState("");
  const [bizType, setBizType] = useState<"hotel" | "trek" | "transport" | "guide">(
    "hotel"
  );
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("Dalhousie");
  const [offeringDetail, setOfferingDetail] = useState("");
  const [plan, setPlan] = useState<SubscriptionPlan>(
    "Network Partner (₹0/mo · 10% comm)"
  );

  const categoryMap: Record<typeof bizType, PartnerCategory> = {
    hotel: "Homestay",
    trek: "Trek Organiser",
    transport: "Taxi Driver",
    guide: "Guide",
  };

  const ecoMap: Record<typeof bizType, Partner["ecosystem"]> = {
    hotel: "Nestyo",
    trek: "Trailo",
    transport: "Rido",
    guide: "Marketplace",
  };

  function handleSubmit() {
    registerDemoPartner({
      name: name || "New Girivah Partner",
      category: categoryMap[bizType],
      ecosystem: ecoMap[bizType],
      destination,
      serviceArea: destination,
      contactOwner: contactOwner || "Partner Owner",
      phone: phone || "+91 98160 00000",
      subscriptionPlan: plan,
    });
    setStep(1);
    setName("");
    setContactOwner("");
    onClose();
    setHqSection("supply-desk");
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Partner Self-Registration (Demo)"
      subtitle={`Step ${step} of 4 · Adaptive onboarding by business type`}
    >
      <div className="space-y-4 text-xs">
        {step === 1 && (
          <div className="space-y-3">
            <p className="font-semibold text-basalt">
              1. Create your account & select business type
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pr-own" className="block font-medium mb-1">
                  Your Name *
                </label>
                <input
                  id="pr-own"
                  value={contactOwner}
                  onChange={(e) => setContactOwner(e.target.value)}
                  placeholder="e.g. Suresh Thakur"
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
              </div>
              <div>
                <label htmlFor="pr-ph" className="block font-medium mb-1">
                  Mobile Number
                </label>
                <input
                  id="pr-ph"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98160 00000"
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
              </div>
            </div>
            <div>
              <p className="font-medium mb-1.5">What type of business do you operate?</p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "hotel", label: "Hotel / Homestay" },
                    { id: "trek", label: "Trek / Experience" },
                    { id: "transport", label: "Taxi / Fleet" },
                    { id: "guide", label: "Guide / Café / Photo" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBizType(opt.id)}
                    className={`rounded-[8px] border p-2.5 text-left font-medium cursor-pointer ${
                      bizType === opt.id
                        ? "border-basalt bg-basalt text-surface"
                        : "border-line bg-canvas text-basalt"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <p className="font-semibold text-basalt">
              2. Business profile & offerings ({categoryMap[bizType]})
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pr-nm" className="block font-medium mb-1">
                  Business Name *
                </label>
                <input
                  id="pr-nm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Khajjiar Cedar Stay"
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
              </div>
              <div>
                <label htmlFor="pr-ds" className="block font-medium mb-1">
                  Destination
                </label>
                <input
                  id="pr-ds"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label htmlFor="pr-off" className="block font-medium mb-1">
                {bizType === "hotel"
                  ? "Rooms & Base Nightly Rate"
                  : bizType === "trek"
                  ? "Primary Trek / Departure & Seat Price"
                  : bizType === "transport"
                  ? "Vehicle Model, Seats & Routes"
                  : "Service Description & Pricing"}
              </label>
              <input
                id="pr-off"
                value={offeringDetail}
                onChange={(e) => setOfferingDetail(e.target.value)}
                placeholder={
                  bizType === "hotel"
                    ? "e.g. 4 wooden rooms · ₹3,500/night"
                    : bizType === "transport"
                    ? "e.g. Innova Crysta 6-seater · Pathankot–Dalhousie"
                    : "e.g. Guided day walk · ₹1,500/guest"
                }
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <p className="font-semibold text-basalt">
              3. Choose Girivah participation
            </p>
            <div className="space-y-2">
              {(
                [
                  "Network Partner (₹0/mo · 10% comm)",
                  "Nestyo Pro (₹2,500/mo)",
                  "Trailo Operator (₹1,800/mo)",
                  "Rido Fleet (₹1,200/mo)",
                ] as SubscriptionPlan[]
              ).map((pl) => (
                <label
                  key={pl}
                  className={`flex items-center gap-2.5 rounded-[8px] border p-3 cursor-pointer ${
                    plan === pl
                      ? "border-basalt bg-mineral-soft/40"
                      : "border-line bg-canvas"
                  }`}
                >
                  <input
                    type="radio"
                    name="pr-plan"
                    checked={plan === pl}
                    onChange={() => setPlan(pl)}
                  />
                  <span className="font-medium text-basalt">{pl}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-2 rounded-[8px] border border-line bg-canvas p-4">
            <p className="font-semibold text-basalt">
              4. Review & Submit for Verification
            </p>
            <p className="text-muted">
              Business: <span className="text-basalt font-medium">{name || "New Partner"}</span> ({categoryMap[bizType]})
            </p>
            <p className="text-muted">
              Destination: <span className="text-basalt">{destination}</span> · Plan:{" "}
              <span className="text-basalt">{plan}</span>
            </p>
            <p className="text-[11px] text-warn pt-1">
              Note: Application starts as &quot;Application received&quot; (unverified) until Girivah reviews documents.
            </p>
          </div>
        )}

        <div className="flex justify-between pt-2 border-t border-line">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="rounded-[8px] border border-line px-3.5 py-2 disabled:opacity-40 cursor-pointer"
          >
            Back
          </button>
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="rounded-[8px] bg-basalt px-4 py-2 text-surface font-medium cursor-pointer"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-[8px] bg-ok px-4 py-2 text-white font-medium cursor-pointer"
            >
              Submit Application
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
