import { FileResults } from "./file-results";
import { FileVersions } from "./file-versions";
import { FileErrors } from "./file-errors";
import { X } from "lucide-react";
import type { getFiles } from "@/lib/data";
import { Button } from "./ui/button";
import { StatusBadge } from "./status-badge";
import { ProgressTracker } from "./progress-tracker";

type FileRow = Awaited<ReturnType<typeof getFiles>>[number];

function description(file: FileRow) {
  if (!file.received) {
    const stamp = new Date(file.due + "Z");
    const date = stamp.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    const time = stamp.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
    return `Expected ${date}, ${time}`;
  }
  return file.duplicateOf ? `Uploaded by ${file.uploader}` :
    `Version ${file.version}, uploaded by ${file.uploader}`;
}

export function FileDetails({ files, file, close, closeRef }: {
  files: FileRow[];
  file: FileRow;
  close: () => void;
  closeRef: React.Ref<HTMLButtonElement>;
}) {
  return (
    <section aria-label="File details" className="min-h-screen min-w-0 border-l bg-background shadow-[-12px_0_32px_var(--color-foreground)] shadow-foreground/7">
      <header className="flex flex-col gap-3.5 border-b px-7 py-[22px]">
        <div className="flex items-start gap-3.5">
          <div className="min-w-0 flex-1">
            <h2 className="wrap-anywhere text-[22px]/[30px] font-bold">{file.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{file.type}, {file.month}. {description(file)}</p>
          </div>
          <StatusBadge result={file.result} />
          <Button ref={closeRef} aria-label="Close details" variant="ghost" size="icon" onClick={close}
            className="-mt-2.5 -mr-3 size-11 border-0 hover:bg-row-open focus-visible:ring-0 focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <X className="size-[18px]" />
          </Button>
        </div>
        <ProgressTracker {...file} />
      </header>
      {file.result === "Failed" && <FileErrors file={file} />}
      <FileResults files={files} file={file} />
      {file.received && <FileVersions files={files} file={file} />}
    </section>
  );
}
