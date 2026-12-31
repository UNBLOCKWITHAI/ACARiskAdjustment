const key = "file-history-recent";
const initial = ["med_nov_v3.csv", "rx_nov.csv"];

export function readRecent(): string[] {
  try {
    const names = JSON.parse(localStorage.getItem(key) ?? "null");
    if (Array.isArray(names) && names.length === 2 && names[0] !== names[1] &&
        names.every(name => typeof name === "string")) return names;
  } catch { /* Browser storage may be disabled. */ }
  return initial;
}

export function rememberFile(name: string, previous: string[]) {
  const names = [name, ...previous.filter(item => item !== name)].slice(0, 2);
  try {
    localStorage.setItem(key, JSON.stringify(names));
  } catch { /* Keep the session list in memory. */ }
  return names;
}
