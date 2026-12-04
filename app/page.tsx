"use client";

import React, { useState } from "react";
import { Preloader } from "@/components/Preloader";
import { Hero } from "@/components/Hero";
import { PortfolioSections } from "@/components/PortfolioSections";

export default function HomePage() {
  const [revealActive, setRevealActive] = useState(false);

  return (
    <main className="relative min-h-screen bg-[#080808]">
      <Preloader onRevealStart={() => setRevealActive(true)} />
      <Hero revealActive={revealActive} />
      <PortfolioSections />
    </main>
  );
}
