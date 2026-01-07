export function cleanText(input) {
  if (!input) return "";

  let s = String(input);

  // Normalize Windows line endings
  s = s.replace(/\r\n/g, "\n");

  // Remove soft hyphens (invisible char that can split words)
  s = s.replace(/\u00AD/g, "");

  // Fix common line-break hyphenation: "Gre-\n en" -> "Green"
  // Handles optional spaces after newline.
  s = s.replace(/(\w)-\n\s*(\w)/g, "$1$2");

  // Convert newlines/tabs/non-breaking spaces to regular spaces
  s = s.replace(/[\n\t\u00A0]+/g, " ");

  // Collapse repeated spaces
  s = s.replace(/\s{2,}/g, " ");

  // Fix "ng.He" -> "ng. He" (missing space after punctuation)
s = s.replace(/([.?!])([A-Z])/g, "$1 $2");


  return s.trim();
}
