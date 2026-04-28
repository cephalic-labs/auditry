import HeroVideo from "@/components/HeroVideo";
import WhatIsAuditry from "@/components/WhatIsAuditry";
import EntrySection from "@/components/EntrySection";

export default function Home() {
  return (
    <main className="landing-root">
      <HeroVideo />
      <WhatIsAuditry />
      <EntrySection />
    </main>
  );
}