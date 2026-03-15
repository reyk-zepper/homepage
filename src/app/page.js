"use client";

import dynamic from "next/dynamic";

const Hero = dynamic(() => import("@/components/Hero"), { ssr: false });
const About = dynamic(() => import("@/components/About"), { ssr: false });
const SocialLinks = dynamic(() => import("@/components/SocialLinks"), {
  ssr: false,
});

export default function Home() {
  return (
    <main className="relative">
      <Hero />
      <About />
      <SocialLinks />
    </main>
  );
}
