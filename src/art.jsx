import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Bookmark } from "lucide-react";
import { useStudy } from "./state";
export function Brand() {
  return (
    <a href="#/" className="brand" aria-label="Lumina home">
      <svg
        viewBox="0 0 50 46"
        width="43"
        height="42"
        fill="none"
        aria-hidden="true"
      >
        <g
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M25 39Q19 30 6 30L4 13Q15 14 25 23Q35 14 46 13L44 30Q31 30 25 39ZM25 24V39M2 19L2 34Q16 34 25 41Q34 34 48 34V19M10 20Q17 21 21 26M40 20Q33 21 29 26" />
        </g>
        <path
          d="M25 0Q26 9 34 10Q26 11 25 20Q24 11 16 10Q24 9 25 0M14 3Q15 7 18 7Q15 8 14 11Q13 8 10 7Q13 7 14 3M37 2Q37 5 40 6Q37 7 37 10Q36 7 33 6Q36 5 37 2"
          fill="currentColor"
        />
      </svg>
      Lumina
    </a>
  );
}
export function Art({ id }) {
  const n = (id - 1) % 6;
  return (
    <div
      aria-hidden="true"
      className={"art " + (id > 6 ? "realms" : "")}
      style={{
        backgroundPosition: `${(n % 2) * 100}% ${Math.floor(n / 2) * 50}%`,
      }}
    />
  );
}
export function Mark({ id, label }) {
  const { s, write, toast } = useStudy();
  const on = s.marks[id];
  return (
    <button
      className={"mark icon " + (on ? "on" : "")}
      title={(on ? "Remove bookmark for " : "Bookmark ") + label}
      aria-pressed={!!on}
      onClick={() => {
        write("marks", id, !on);
        toast(on ? "Bookmark removed" : "Saved to your library");
      }}
    >
      <Bookmark size={17} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Sky() {
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="comet" />
      {Array.from({ length: 44 }, (_, i) => (
        <i
          key={i}
          style={{
            left: 13 + ((i * 73) % 86) + "%",
            top: ((i * 37) % 92) + "%",
            animationDelay: -(i % 13) * 0.6 + "s",
            animationDuration: 4 + (i % 7) + "s",
          }}
        />
      ))}
    </div>
  );
}
export function Celebration() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 19 }, (_, i) => (
        <span
          key={i}
          style={{
            "--dx": Math.round(170 * Math.cos(i * 2.4)) + "px",
            "--dy": Math.round(110 * Math.sin(i * 2.4) - 50) + "px",
            animationDelay: (i % 3) * 0.06 + "s",
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}
export function Ambience() {
  const audio = useRef(null);
  const [playing, toggle] = useState(false);
  function stop() {
    if (!audio.current) return;
    clearInterval(audio.current.timer);
    audio.current.ctx.close();
    audio.current = null;
  }
  useEffect(() => stop, []);
  if (typeof AudioContext === "undefined") return null;
  function start() {
    if (playing) {
      stop();
      toggle(false);
      return;
    }
    const ctx = new AudioContext();
    ctx.resume();
    const notes = [
      293.66, 440, 587.33, 739.99, 659.25, 440, 329.63, 493.88, 587.33, 880,
      739.99, 493.88,
    ];
    let n = 0;
    function bell() {
      const tone = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = ctx.currentTime;
      tone.frequency.value = notes[n++ % notes.length];
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.032, t + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 5);
      tone.connect(gain);
      gain.connect(ctx.destination);
      tone.start();
      tone.stop(t + 5.1);
    }
    bell();
    audio.current = { ctx, timer: setInterval(bell, 1350) };
    toggle(true);
  }
  return (
    <button
      className="sound icon"
      aria-label="Ambient music"
      aria-pressed={playing}
      title={playing ? "Mute music" : "Play ambient music"}
      onClick={start}
    >
      {playing ? <Volume2 /> : <VolumeX />}
    </button>
  );
}
