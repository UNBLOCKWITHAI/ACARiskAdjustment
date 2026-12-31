"use client";

import Link from "next/link";


import { useTable } from "@tanstack/react-table";
import type { getFiles } from "@/lib/data";
import { StatusBadge } from "./status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { ProgressBars } from "./progress-bars";

type Files = Awaited<ReturnType<typeof getFiles>>;
type FileRow = Files[number];

const secondary = "mt-1 text-[13px]/[18px] font-normal text-muted-foreground";
const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });

function received(file: FileRow) {
  const stamp = new Date((file.received ?? file.due) + "Z");
  return <>{!file.received && "Due "}{date.format(stamp)}<br />{time.format(stamp)}</>;
}

export const whatItIs = (f: FileRow) =>
    f.duplicateOf ? `Duplicate of v${f.duplicateOf}` : !f.version ? "Expected"
      : f.version === 1 ? "New, v1" : `Revision, v${f.version}`;

const columns = [
  { id: "File", width: 18, content: (f: FileRow) => <>
    <Link href={`/?file=${encodeURIComponent(f.name)}`} className="focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring">{f.name}</Link><div className={secondary}>{f.type}, {f.month.slice(0, 3)}</div>
  </> },
  { id: "Received", width: 10, content: received },
  { id: "What it is", width: 12, content: whatItIs },
  { id: "Progress", width: 14, content: (f: FileRow) => <ProgressBars {...f} /> },
  { id: "Result", width: 14, content: (f: FileRow) => <>
    <StatusBadge result={f.result} />
    {f.line && <div className={secondary}>{f.line}</div>}
  </> },
  { id: "Reason", width: 13, content: (f: FileRow) => f.review?.reason },
  { id: "Latest comment", width: 19, content: (f: FileRow) =>
    <span className="text-sidebar-foreground">{f.review?.comment.text}</span> },
];

export function FileTable({ files }: { files: Files }) {
  const table = useTable({ features: {}, columns, data: files });
  return (
    <div className="[&>[data-slot=table-container]]:focus-visible:outline-3 [&>[data-slot=table-container]]:focus-visible:outline-offset-2 [&>[data-slot=table-container]]:focus-visible:outline-ring">
      <Table aria-label="Files" className="min-w-[1040px] table-fixed">
        <TableHeader>
          <TableRow>
            {columns.map(({ id, width }) => (
              <TableHead key={id} scope="col" style={{ width: width + "%" }}
                className="h-auto px-3 py-2.5 text-[13px]/[18px] text-muted-foreground">
                {id}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map(row => (
            <TableRow key={row.id} className="cursor-pointer hover:bg-row-hover" onClick={event => {
              if (!(event.target as Element).closest("a")) event.currentTarget.querySelector("a")?.click();
            }}>
              {columns.map(({ id, content }) => {
                const heading = id === "File";
                const Cell = heading ? TableHead : TableCell;
                return (
                  <Cell key={id} scope={heading ? "row" : undefined}
                    className={`h-auto px-3 py-3.5 align-top whitespace-normal wrap-anywhere ${heading ? "font-semibold text-foreground" : ""}`}>
                    {content(row.original)}
                  </Cell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
