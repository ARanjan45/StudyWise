export function filterSyllabusText(text: unknown) {
  if (!text) return "";

  // ✅ force safe string
  const safeText =
    Array.isArray(text)
      ? text.join("\n")
      : typeof text === "string"
        ? text
        : String(text);

  const lines = safeText.split("\n");

  const cleaned = lines
    .map(line => line.trim())
    .filter(line =>
      line.length > 3 &&
      !line.toLowerCase().includes("course outcome") &&
      !line.toLowerCase().includes("credits") &&
      !line.toLowerCase().includes("marking scheme")
    );

  return cleaned.join("\n");
}