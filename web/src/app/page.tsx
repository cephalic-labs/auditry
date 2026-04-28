import HeroVideo from "@/components/HeroVideo";
import WhatIsAuditry from "@/components/WhatIsAuditry";
import PersonaCards from "@/components/PersonaCards";
import EntrySection from "@/components/EntrySection";

export default function Home() {
  return (
    <main className="landing-root">
      <HeroVideo />
      <WhatIsAuditry />
      <PersonaCards />
      <EntrySection />
    </main>
  );
}