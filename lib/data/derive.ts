import { enrollmentRows, medicalRows, pharmacyRows } from "./rows";
import { columns, demo } from "./fixtures";
import type { Entry, FileType, Month } from "./types";

// Treat demo wall times as UTC coordinates, independent of host time zone.
function days(from: string, to: string) {
  const midnight = (s: string) => Date.parse(s.slice(0, 10) + "T00:00Z");
  return (midnight(to) - midnight(from)) / 86400000;
}

function outcome(file: Entry, files: Entry[]) {
  if (!file.received) return "Overdue";
  if (file.duplicateOf) return "Not processed";
  if (file.records !== undefined) return "Loaded";
  if (!file.failed?.length) return "Checking";
  const later = files.filter(f => f.type === file.type && f.month === file.month &&
    f.version && file.version && f.version > file.version)
    .sort((a, b) => a.version! - b.version!);
  const loaded = later.find(f => f.records !== undefined);
  if (loaded) return `Resolved by v${loaded.version}`;
  if (later.length) return `Replaced by v${later[0].version}`;
  return file.review?.owner ? `In review, ${file.review.owner}` : "Needs review";
}

function columnChecks(file: Entry) {
  const schema = columns[file.type];
  const errors = file.errors?.filter(error => error.column) ?? [];
  const rows = schema.filter(c => c.key || errors.some(e => e.column === c.name)).map(c => {
    const check = errors.find(e => e.column === c.name)?.message ?? "Match";
    return { expected: c.name, actual: check === "Not found" ? "" : c.name, check };
  });
  let position = rows.length;
  for (const error of errors) {
    const index = rows.findIndex(row => row.expected === error.column);
    if (index >= 0) position = index + 1;
    else rows.splice(position++, 0, { expected: "", actual: error.column!, check: error.message });
  }
  return rows;
}

export function derive(files: Entry[]) {
  return structuredClone(files).reverse().sort((a, b) =>
    a.received && b.received ? b.received.localeCompare(a.received)
      : Number(!!a.received) - Number(!!b.received)
  ).map(file => {
    const due = demo.due[file.month];
    const daysLate = !file.received || file.version === 1
      ? Math.max(0, days(due, file.received ?? demo.now)) : 0;
    const detail = outcome(file, files);
    const result = file.failed?.length ? "Failed" : detail;
    const line = result === "Failed" ? detail
      : result === "Loaded" ? `${file.records!.toLocaleString("en-US")} records`
      : result === "Overdue" ? `${daysLate} days late` : "";
    const steps = [0, 0, 1, 1, 2].map((offset, i) => {
      if (!file.received) return "Waiting";
      if (file.failed?.includes(i + 1)) return "Failed";
      if ((file.duplicateOf && i >= 2) || (file.failed?.length && i === 4)) return "Skipped";
      return new Date(Date.parse(file.received + "Z") + offset * 60000).toISOString().slice(0, 16);
    });
    const matched = file.version ? columns[file.type].filter(c =>
      !file.errors?.some(e => e.column === c.name)).length : null;
    return { ...file, due, daysLate, result, line, steps, matched,
      expectedCount: columns[file.type].length,
      columnChecks: result === "Failed" ? columnChecks(file) : [],
      fileErrors: file.errors?.filter(e => !e.column).map(e => e.message) ?? [],
      note: result === "Loaded" ? "Complete, with no errors." : file.note };
  });
}

export function summary(files: ReturnType<typeof derive>) {
  const november = files.filter(f => f.month === "November" && !f.duplicateOf);
  const types = Object.keys(columns) as Entry["type"][];
  const latest = types.map(type => november.find(f => f.type === type)!);
  const ready = types.filter(type => november.some(f => f.type === type && f.result === "Loaded")).length;
  const boxes = latest.map(file => {
    const format = (stamp: string, time = false) => new Date(stamp + "Z").toLocaleString("en-US", {
      timeZone: "UTC", month: "short", day: "numeric",
      ...(time ? { hour: "numeric", minute: "2-digit" } : {}),
    }).replace(" at ", ", ");
    if (file.result === "Overdue") return {
      first: "Expected " + format(file.due, true), second: "Nothing received, " + file.line,
    };
    if (file.result === "Loaded") return {
      first: file.line,
      second: "Loaded " + format(file.received!) + ", " +
        (file.version === 1 ? "first version" : "version " + file.version),
    };
    return {
      first: "Version " + file.version + " stopped at the " +
        (file.failed?.includes(3) ? "file" : "layout") + " check",
      second: file.review?.owner ? "In review with " + file.review.owner : "Needs review",
    };
  });
  return { ready, total: types.length, latest, boxes, deadline: demo.deadline, daysLeft: days(demo.now, demo.deadline) };
}

export function versions(files: ReturnType<typeof derive>, type: FileType, month: Month) {
  const group = files.filter(f => f.type === type && f.month === month);
  return group.filter(f => f.version).sort((a, b) => b.version! - a.version!)
    .flatMap(f => [...group.filter(d => d.duplicateOf === f.version), f]);
}

export function fileRequirements(type: FileType) {
  return { columns: structuredClone(columns[type]), deadline: demo.deadline, daysLeft: days(demo.now, demo.deadline) };
}

export function previewRows(file: Entry) {
  const errors = file.errors ?? [];
  const unexpected = errors.find(e => e.message === "Not expected")?.column;
  const names = columns[file.type].map(({ name }) =>
    unexpected && errors.some(e => e.column === name && e.message === "Not found")
      ? unexpected : name);
  const errorColumns = names.filter(name => errors.some(e => e.column === name));
  const dollars = names.map(name => errors.some(e =>
    e.column === name && e.message.startsWith("Wrong type")));
  if (file.records !== undefined) {
    const source = file.type === "Enrollment" ? enrollmentRows : file.type === "Medical" ? medicalRows : pharmacyRows;
    const rows = source.map(row => row.map(value => {
      if (file.type === "Medical" && file.month === "October")
        return value.replace(/^C2611/, "C2610").replace(/^2026-11/, "2026-10");
      if (file.type === "Pharmacy" && file.month === "November")
        return value.replace(/^R2610/, "R2611").replace(/^2026-10-31$/, "2026-11-30").replace(/^2026-10/, "2026-11");
      return value;
    }));
    return { names, rows, errorColumns };
  }
  const source = file.type === "Medical" ? medicalRows : pharmacyRows;
  const rows = source.map(row => row.map((value, i) => dollars[i] ? "$" + value : value));
  return { names, errorColumns, rows };
}
