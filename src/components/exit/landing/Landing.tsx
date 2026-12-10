import { useRef } from "react";
import "./landing.css";
import { Logo } from "@/components/exit/Logo";
import { useLandingEffects } from "./useLandingEffects";
import { Nav } from "./Nav";
import { Hero } from "./Hero";
import { CaraKerja } from "./CaraKerja";
import { Fitur } from "./Fitur";
import { Faq } from "./Faq";
import { AboutUs } from "./AboutUs";
import { KebijakanPrivasi } from "./KebijakanPrivasi";

export function Landing() {
  const ref = useRef<HTMLDivElement>(null);
  useLandingEffects(ref);
  return (
    <div className="lp" ref={ref}>
      <Nav />
      <Hero />
      <CaraKerja />
      <Fitur />
      <Faq />
      <AboutUs />
      <KebijakanPrivasi />
      <footer>
        <div className="wrap">
          <span className="logo">
            <Logo tone="light" withTagline={false} />
          </span>
          <span>Your Investment, Your Exit.</span>
          <span>© 2026 EXIT</span>
        </div>
      </footer>
    </div>
  );
}
