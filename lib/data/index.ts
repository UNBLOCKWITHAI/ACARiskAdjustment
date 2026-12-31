import { derive, summary } from "./derive";
import { columns, entries } from "./fixtures";
import type { FileType, Month } from "./types";
export type * from "./types";

export async function getFiles() {
  return derive(entries);
}

export async function getFile(name: string) {
  return (await getFiles()).find(file => file.name === name);
}

export async function getVersions(type: FileType, month: Month) {
  const group = (await getFiles()).filter(f => f.type === type && f.month === month);
  return group.filter(f => f.version).sort((a, b) => b.version! - a.version!)
    .flatMap(f => [...group.filter(d => d.duplicateOf === f.version), f]);
}

export async function getNovemberSummary() {
  return summary(await getFiles());
}

export async function getCounts() {
  const files = await getFiles();
  const count = (result: string) => files.filter(f => f.result === result).length;
  return {
    all: files.length, failed: count("Failed"), overdue: count("Overdue"),
    loaded: count("Loaded"), notProcessed: count("Not processed"),
    reviews: files.filter(f => f.line === "Needs review" || f.line.startsWith("In review,")).length,
    schedule: count("Overdue"),
  };
}

export async function getRequiredColumns(type: FileType) {
  return structuredClone(columns[type]);
}
export { readRecent, rememberFile } from "./recent";
