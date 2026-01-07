
import ePub from "epubjs";
import { cleanText } from "./textCleanup";
import { tokenize } from "./tokenize";

function normalizeLabel(s) {
  return String(s || "")
    .replace(/\s+/g, " ")
    .trim();
}

function flattenToc(toc = [], out = []) {
  for (const item of toc) {
    out.push(item);
    if (item.subitems && item.subitems.length) {
      flattenToc(item.subitems, out);
    }
  }
  return out;
}

function hrefPath(href = "") {
  // Remove fragment (#something)
  return href.split("#")[0];
}

function guessSectionTitleFromHref(itemHref, index) {
  const base = (itemHref || "").split("/").pop() || "";
  const name = base.replace(/\.(xhtml|html)$/i, "");
  const m = name.match(/split[_-]?(\d+)/i);
  if (m) return `Section ${Number(m[1]) + 1}`;
  return name ? name.replace(/[_-]+/g, " ") : `Section ${index + 1}`;
}

async function loadSectionText(item, book) {
  await item.load(book.load.bind(book));
  const doc = item.document;
  const raw = doc?.body?.textContent || "";
  item.unload?.();
  return raw;
}

/**
 * Returns { bookTitle, chapters: [{ id, title, words }] }
 * Chapters are derived from EPUB TOC (nav/NCX) when available.
 * Falls back to spine sections otherwise.
 */
export async function epubFileToChapters(file) {
  const arrayBuffer = await file.arrayBuffer();

  const book = ePub(arrayBuffer);
  await book.ready;

  // Ensure both spine + navigation are loaded
  const spine = await book.loaded.spine;
  await book.loaded.navigation;

  const bookTitle = book?.package?.metadata?.title || file.name;

  // ---- Build a quick lookup from hrefPath -> spine item ----
  const spineItems = [];
  spine.each((item) => spineItems.push(item));

  const spineByHref = new Map();
  spineItems.forEach((item, idx) => {
    const key = hrefPath(item?.href || "");
    if (key) spineByHref.set(key, { item, idx });
  });

  // ---- Try TOC-based chapters first ----
  const navToc = book?.navigation?.toc || [];
  const tocFlat = flattenToc(navToc).filter((t) => t?.href);

  const chaptersFromToc = [];
  for (let i = 0; i < tocFlat.length; i++) {
    const tocItem = tocFlat[i];
    const label = normalizeLabel(tocItem.label) || "Untitled";
    const key = hrefPath(tocItem.href);

    const match = spineByHref.get(key);
    if (!match) continue;

    const raw = await loadSectionText(match.item, book);
    const cleaned = cleanText(raw);
    const words = tokenize(cleaned);

    if (words.length) {
      chaptersFromToc.push({
        id: tocItem.href,
        title: label,
        words,
      });
    }
  }

  if (chaptersFromToc.length) {
    return { bookTitle, chapters: chaptersFromToc };
  }

  // ---- Fallback: spine sections ----
  const jobs = spineItems.map(async (item, index) => {
    try {
      const raw = await loadSectionText(item, book);
      const cleaned = cleanText(raw);
      const words = tokenize(cleaned);
      return {
        id: item?.href || String(index),
        title: guessSectionTitleFromHref(item?.href, index),
        words,
      };
    } catch {
      return { id: item?.href || String(index), title: `Section ${index + 1}`, words: [] };
    }
  });

  const chapters = (await Promise.all(jobs)).filter((c) => c.words.length > 0);
  return { bookTitle, chapters };
}
