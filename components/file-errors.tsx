import { FilePreview } from "./file-preview";
import type { getFiles } from "@/lib/data";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

type FileRow = Awaited<ReturnType<typeof getFiles>>[number];

export function FileErrors({ file }: { file: FileRow }) {
  const count = file.errors?.length ?? 0;
  const nameCell = "px-3 py-3.5 align-top font-mono text-[13px] whitespace-normal wrap-anywhere";
  return (
    <section className="flex flex-col gap-3.5 border-b px-7 py-[22px] text-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px]/[22px] font-bold">{count} {count === 1 ? "error" : "errors"}</h3>
        <span className="text-muted-foreground">{file.matched} of {file.expectedCount} columns match</span>
      </div>
      {file.fileErrors.map(message => (
        <p key={message} className="font-medium text-failed-foreground">{message}</p>
      ))}
      <div className="overflow-hidden rounded-[10px] border">
        <Table aria-label="Column checks" className="table-fixed">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {["Expected", "In this file", "Check"].map(label => (
                <TableHead key={label} className="w-[30%] px-3 py-2.5 align-top text-[13px] text-muted-foreground last:w-[40%]">
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {file.columnChecks.map(({ expected, actual, check }) => (
              <TableRow key={expected || actual} className="hover:bg-row-hover">
                <TableCell className={nameCell}>{expected}</TableCell>
                <TableCell className={nameCell}>{actual}</TableCell>
                <TableCell className={`px-3 py-3.5 align-top font-medium whitespace-normal wrap-anywhere ${check === "Match" ? "text-loaded-foreground" : "text-failed-foreground"}`}>
                  {check}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <FilePreview key={file.name} file={file} />
    </section>
  );
}
