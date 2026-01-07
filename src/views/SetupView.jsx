import { useMemo, useState } from "react";
import { cleanText } from "../utils/textCleanup";
import { tokenize } from "../utils/tokenize";
// import { epubFileToWords } from "../utils/epubToWords";
import { epubFileToChapters } from "../utils/epubToWords";


export default function SetupView({ initialWpm = 300, onStart }) {
  const wpmOptions = useMemo(
    () => [300, 350, 400, 450, 500, 600, 700, 800, 900],
    []
  );

  const initialIndex = Math.max(0, wpmOptions.indexOf(initialWpm));
  const [wpmIndex, setWpmIndex] = useState(initialIndex);

  const [rawText, setRawText] = useState("");
  const [epubError, setEpubError] = useState("");
  const [isLoadingEpub, setIsLoadingEpub] = useState(false);

  const wpm = wpmOptions[wpmIndex];
  const canStart = rawText.trim().length > 0;

  const [bookTitle, setBookTitle] = useState("");
const [chapters, setChapters] = useState([]);
const [chapterIndex, setChapterIndex] = useState(0);


  async function handleEpubUpload(file) {
  setEpubError("");
  if (!file) return;

  try {
    setIsLoadingEpub(true);
    const { bookTitle, chapters } = await epubFileToChapters(file);

    if (!chapters.length) throw new Error("Couldn't extract chapters from this EPUB.");

    setBookTitle(bookTitle);
    setChapters(chapters);
    setChapterIndex(0);
  } catch (err) {
    setEpubError(err?.message || "Failed to read EPUB.");
    setBookTitle("");
    setChapters([]);
    setChapterIndex(0);
  } finally {
    setIsLoadingEpub(false);
  }
}


  function handleStart() {
    const cleaned = cleanText(rawText);
    const words = tokenize(cleaned);
    if (words.length === 0) return;
    onStart({ words, wpm });
  }

  return (
    <div style={styles.screen}>
      <input
        type="file"
        accept=".epub"
        onChange={(e) => handleEpubUpload(e.target.files?.[0])}
        disabled={isLoadingEpub}
        style={styles.fileInput}
      />
        {chapters.length > 0 && (
  <div style={styles.controls}>
    <div style={styles.controlsTitle}>Book</div>
    <div style={styles.controlsValue}>{bookTitle}</div>

    <div style={styles.controlsTitle}>Chapter</div>
    <select
      style={styles.select}
      value={chapterIndex}
      onChange={(e) => setChapterIndex(Number(e.target.value))}
      aria-label="Select chapter"
    >
      {chapters.map((c, i) => (
        <option key={c.id} value={i}>
          {i + 1}. {c.title}
        </option>
      ))}
    </select>

    <button
      type="button"
      style={styles.button}
      onClick={() => onStart({ words: chapters[chapterIndex].words, wpm })}
    >
      Start chapter
    </button>

    <div style={styles.hint}>Tip: tap the reader screen to pause/resume.</div>
  </div>
)}

      {epubError ? <div style={styles.error}>{epubError}</div> : null}
      {isLoadingEpub ? <div style={styles.hint}>Loading EPUB...</div> : null}

      <div style={styles.title}>Paste text</div>

      <textarea
        style={styles.textarea}
        placeholder="Paste a chapter or article here..."
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        spellCheck={false}
      />

      <div style={styles.controls}>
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

        <button
          type="button"
          style={{ ...styles.button, opacity: canStart ? 1 : 0.5 }}
          disabled={!canStart}
          onClick={handleStart}
        >
          Ready? Let's go
        </button>

        <div style={styles.hint}>Tip: tap the reader screen to pause/resume.</div>
      </div>
    </div>
  );
}

const styles = {
  screen: {
    minHeight: "100svh",
    background: "#000",
    color: "#fff",
    padding: 16,
    display: "grid",
    gap: 12,
    alignContent: "start",
  },
  title: {
    fontFamily: "system-ui, sans-serif",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 0.2,
  },
  textarea: {
    width: "100%",
    minHeight: "45svh",
    resize: "vertical",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.14)",
    borderRadius: 16,
    padding: 14,
    color: "rgba(255,255,255,0.9)",
    fontFamily: "system-ui, sans-serif",
    fontSize: 16,
    lineHeight: 1.4,
    outline: "none",
  },
  controls: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 16,
    padding: 14,
    display: "grid",
    gap: 10,
    maxWidth: 640,
    justifySelf: "center",
    width: "100%",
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
  button: {
    background: "rgba(255,255,255,0.1)",
    border: "1px solid rgba(255,255,255,0.18)",
    color: "rgba(255,255,255,0.95)",
    padding: "12px 14px",
    borderRadius: 14,
    fontFamily: "system-ui, sans-serif",
    fontSize: 16,
  },
  hint: {
    fontFamily: "system-ui, sans-serif",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
  },
  fileInput: {
    width: "100%",
    maxWidth: 640,
    justifySelf: "center",
    color: "rgba(255,255,255,0.85)",
    fontFamily: "system-ui, sans-serif",
  },
  error: {
    maxWidth: 640,
    justifySelf: "center",
    fontFamily: "system-ui, sans-serif",
    fontSize: 12,
    color: "rgba(255,80,80,0.9)",
  },
  select: {
  width: "100%",
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.14)",
  color: "rgba(255,255,255,0.9)",   // closed select (dark UI)
  borderRadius: 14,
  padding: "12px 14px",
  fontFamily: "system-ui, sans-serif",
  fontSize: 16,
  outline: "none",
},
option: {
  color: "#000",                    // dropdown list text
  backgroundColor: "#fff",
},

};

