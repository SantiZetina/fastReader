export function tokenize(text) {
  if (!text) return [];

  const tokens = text.trim().split(/\s+/).filter(Boolean);

  const weird = tokens.find((t) => /[A-Za-z][.?!][A-Z]/.test(t) || /\w{2,}\u00A0\w{2,}/.test(t));
  if (weird) console.log("Suspicious token:", weird);

  return tokens;
}
