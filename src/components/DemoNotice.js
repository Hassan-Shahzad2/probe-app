"use client";

import { useEffect, useState } from "react";

const EMAIL = "mailto:contact.hassanshahzad@gmail.com?subject=Probe%20demo&body=Hi%20Hassan%2C%20I%27d%20like%20to%20try%20Probe.%20A%20good%20time%20for%20me%20is%3A%20";
const CASE_STUDY = "https://hassanshahzad.site/work/interview-screener";

// True only once the server has confirmed that live interviews can't run.
export function useInterviewsPaused() {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (active && d && d.live === false) setPaused(true); })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  return paused;
}

// A small sign on a string. It appears when n8n is off and goes away when it's back.
export default function DemoNotice({ className = "" }) {
  return (
    <aside role="status" className={`notice-in ${className}`}>
      <div className="notice-sway">
        <svg viewBox="0 0 240 46" className="mx-auto block h-[46px] w-60 text-line-strong" aria-hidden>
          <path d="M120 8L26 46M120 8L214 46" stroke="currentColor" strokeWidth="2.5" fill="none" />
          <circle cx="120" cy="8" r="7" className="fill-accent" />
          <circle cx="118" cy="6" r="2" fill="#fff" opacity=".7" />
        </svg>
        <div className="rounded-3xl border border-line bg-card p-6 shadow-[var(--glass-shadow)] sm:p-8">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.500h1.500a2.500 2.500 0 0 1 0 5H17" />
                <path className="notice-steam" d="M8 6c-1-1 1-2 0-3" />
                <path className="notice-steam [animation-delay:-1.2s]" d="M12.500 6c-1-1 1-2 0-3" />
              </svg>
            </span>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink">Live interviews are taking a short break</h2>
              <p className="mt-2 max-w-xl leading-relaxed text-muted">
                Probe is an independent project. To keep it free, the interview engine runs for demos instead of around the clock.
                If you&apos;d like to try it, send me a message and I&apos;ll gladly switch it on for you.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
                <a href={EMAIL} className="rounded-xl bg-accent px-5 py-2.5 font-semibold text-accent-ink transition hover:brightness-110">Ask for a demo</a>
                <a href={CASE_STUDY} target="_blank" rel="noopener" className="rounded-xl border border-line px-5 py-2.5 font-medium text-ink transition hover:border-accent">See how it works</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
