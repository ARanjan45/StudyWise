export function filterSyllabusText(text: string) {
  const lines = text.split("\n");

  const cleaned = lines
    .map(line => line.trim())
    .filter(line =>
      line.length > 5 &&
      line.length < 150 &&
      !line.match(/^\d+$/) &&
      !line.toLowerCase().includes("copyright")
    );

  // limit size to reduce AI cost
  return cleaned.slice(0, 400).join("\n");
}