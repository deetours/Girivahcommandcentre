import { GuestSite } from "./components/guest/GuestSite";
import { SITE } from "./lib/config";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: SITE.name,
    description:
      "Independent mountain homestay in Sainj Valley, Kullu, Himachal Pradesh.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Sainj Valley",
      addressRegion: "Himachal Pradesh",
      addressCountry: "IN",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GuestSite />
    </>
  );
}
