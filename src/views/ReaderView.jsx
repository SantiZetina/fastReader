import { useEffect, useMemo, useState } from "react";

function computeOrpIndex(word) {
  if (!word) return 0;
  const idx = Math.floor(word.length * 0.35);
  return Math.max(0, Math.min(word.length - 1, idx));
}

function WordDisplay({ word }) {
  const idx = computeOrpIndex(word);
  const left = word.slice(0, idx);
  const mid = word[idx] ?? "";
  const right = word.slice(idx + 1);

  return (
    <div style={styles.wordRow} aria-label={word}>
      <span style={styles.leftPart}>{left}</span>
      <span style={styles.orpPart}>{mid}</span>
      <span style={styles.rightPart}>{right}</span>
    </div>
  );
}

export default function ReaderView({ words, initialWpm = 300, onExit }) {
  const wpmOptions = useMemo(
    () => [300, 350, 400, 450, 500, 600, 700, 800, 900],
    []
  );

  const initialIndex = Math.max(0, wpmOptions.indexOf(initialWpm));
  const [wpmIndex, setWpmIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);

  const wpm = wpmOptions[wpmIndex];
  const currentWord = words[wordIndex] ?? "";

  useEffect(() => {
    if (!isPlaying) return;
    if (words.length === 0) return;

    const msPerWord = Math.round(60000 / wpm);
    const id = window.setInterval(() => {
      setWordIndex((i) => (i + 1 < words.length ? i + 1 : i));
    }, msPerWord);

    return () => window.clearInterval(id);
  }, [isPlaying, wpm, words.length]);

  useEffect(() => {
    if (wordIndex >= words.length - 1 && isPlaying) setIsPlaying(false);
  }, [wordIndex, words.length, isPlaying]);

  function togglePlay() {
    setIsPlaying((p) => !p);
  }

  return (
    <div style={styles.screen} onClick={togglePlay} role="button" tabIndex={0}>
      <WordDisplay word={currentWord} />

      <div style={styles.wpmLabel}>{wpm} wpm</div>

      {!isPlaying && (
        <div
          style={styles.controls}
          onClick={(e) => e.stopPropagation()}
          role="group"
          aria-label="Reader controls"
        >
          <div style={styles.controlsTitle}>Speed</div>
          <input
            style={styles.slider}
            type="range"
            min={0}
            max={wpmOptions.length - 1}
            step={1}
            value={wpmIndex}
            onChange={(e) => setWpmIndex(Number(e.target.value))}
            aria-label="Words per minute"
          />
          <div style={styles.controlsValue}>{wpm} wpm</div>

          <div style={styles.row}>
            <button style={styles.button} onClick={() => setWordIndex(0)} type="button">
              Restart
            </button>
            <button
              style={styles.button}
              onClick={() =>
                setWordIndex((i) => Math.max(0, Math.min(words.length - 1, i - 10)))
              }
              type="button"
            >
              -10
            </button>
            <button
              style={styles.button}
              onClick={() =>
                setWordIndex((i) => Math.max(0, Math.min(words.length - 1, i + 10)))
              }
              type="button"
            >
              +10
            </button>
            <button style={styles.button} onClick={onExit} type="button">
              Exit
            </button>
          </div>

          <div style={styles.hint}>Tap background to start / pause</div>
        </div>
      )}
    </div>
  );
}

const styles = {
  screen: {
    minHeight: "100svh",
    background: "#000",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    padding: 16,
    touchAction: "manipulation",
    position: "relative",
    overflow: "hidden",
  },
  wordRow: {
  width: "100%",
  display: "flex",
  justifyContent: "center",
  alignItems: "baseline",
  fontFamily: "Georgia, 'Times New Roman', serif",
  fontSize: "clamp(48px, 12vw, 96px)",
  lineHeight: 1,
  userSelect: "none",
},
leftPart: {
  width: "50%",
  textAlign: "right",
  whiteSpace: "pre",
},
orpPart: {
  color: "red",
  whiteSpace: "pre",
},
rightPart: {
  width: "50%",
  textAlign: "left",
  whiteSpace: "pre",
},

  wpmLabel: {
    position: "absolute",
    right: 16,
    bottom: "calc(16px + env(safe-area-inset-bottom))",
    fontFamily: "system-ui, sans-serif",
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    userSelect: "none",
  },

  controls: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: "calc(16px + env(safe-area-inset-bottom))",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 16,
    padding: 14,
    display: "grid",
    gap: 10,
    maxWidth: 520,
    justifySelf: "center",
    backdropFilter: "blur(6px)",
  },
  controlsTitle: {
    fontFamily: "system-ui, sans-serif",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.6)",
  },
  slider: { width: "100%" },
  controlsValue: {
    fontFamily: "system-ui, sans-serif",
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
    userSelect: "none",
  },
  row: { display: "flex", gap: 10, flexWrap: "wrap" },
  button: {
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.14)",
    color: "rgba(255,255,255,0.9)",
    padding: "10px 12px",
    borderRadius: 12,
    fontFamily: "system-ui, sans-serif",
    fontSize: 14,
  },
  hint: { fontFamily: "system-ui, sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)" },
};
