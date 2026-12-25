/** Minimal RFC 4180 CSV serialisation. */
export function escapeCsvField(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function toCsv<T extends Record<string, unknown>>(rows: T[], columns?: (keyof T & string)[]): string {
  const keys = columns ?? (rows.length > 0 ? Object.keys(rows[0] as Record<string, unknown>) : []);
  const lines = [keys.map(escapeCsvField).join(",")];
  for (const row of rows) lines.push(keys.map((key) => escapeCsvField(row[key])).join(","));
  return lines.join("\r\n") + "\r\n";
}
