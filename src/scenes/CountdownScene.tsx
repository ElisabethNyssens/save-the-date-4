import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { Countdown } from "../components/Countdown";
import { AddressForm } from "../components/AddressForm";
import {
  COUPLE_NAMES,
  WEDDING_DATE,
  WEDDING_DAYS_DISPLAY,
  WEDDING_YEAR_DISPLAY,
  calendarUrl,
  icsUrl,
  outlookUrl,
} from "../constants/wedding";

type CountdownSceneProps = {
  onBack: () => void;
};

export function CountdownScene({ onBack }: CountdownSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    gsap.fromTo(
      sceneRef.current?.querySelectorAll(".countdown-reveal") ?? [],
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.3, ease: "power2.out" },
    );
  }, []);

  return (
    <div className="scene countdown-scene" ref={sceneRef}>
      <img
        className="flowers-bl"
        src={`${import.meta.env.BASE_URL}assets/wedding/flowers/flowers1.png`}
        alt=""
        aria-hidden="true"
      />
      <img
        className="flowers-br"
        src={`${import.meta.env.BASE_URL}assets/wedding/flowers/flowers2.png`}
        alt=""
        aria-hidden="true"
      />

      <button type="button" className="back-link" onClick={onBack}>
        <span aria-hidden="true">←</span> Revoir l'enveloppe
      </button>

      <header className="countdown-hero countdown-reveal">
        <img
          className="countdown-bouquet"
          src={`${import.meta.env.BASE_URL}assets/wedding/flowers/flowers3.png`}
          alt=""
          aria-hidden="true"
        />
        <p className="countdown-eyebrow">Save the date</p>
        <h1 className="countdown-names">{COUPLE_NAMES}</h1>
        <p className="countdown-date">
          {WEDDING_DAYS_DISPLAY} {WEDDING_YEAR_DISPLAY}
        </p>
      </header>

      <div className="countdown-reveal">
        <p className="countdown-lead">Plus que…</p>
        <Countdown target={WEDDING_DATE} />
      </div>

      <section className="calendar-block countdown-reveal">
        <h2 className="calendar-title">Bloque la date</h2>
        <div className="calendar-links">
          <a className="calendar-link" href={calendarUrl} target="_blank" rel="noopener noreferrer">
            <CalendarIcon /> Google Agenda
          </a>
          <a className="calendar-link" href={icsUrl} download="save-the-date.ics">
            <DownloadIcon /> Apple / iPhone (.ics)
          </a>
          <a className="calendar-link" href={outlookUrl} target="_blank" rel="noopener noreferrer">
            <MailIcon /> Outlook
          </a>
        </div>
      </section>

      <section className="address-card countdown-reveal">
        <h2 className="address-title">Où t'envoyer l'invitation ?</h2>
        <AddressForm />
      </section>

      <p className="countdown-signoff countdown-reveal">À très vite</p>

      <footer className="credit">
        Fleurs peintes par{" "}
        <a href="https://mariealix.lovable.app/" target="_blank" rel="noopener">
          Marie-Alix N.
        </a>
      </footer>
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" strokeLinecap="round" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M4 7l8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
