import Link from "next/link";
import type { getFiles } from "@/lib/data";
import { whatItIs } from "./file-table";
import { StatusBadge } from "./status-badge";

export function NarrowFileList({ files, current }: {
  files: Awaited<ReturnType<typeof getFiles>>;
  current: string;
}) {
  return (
    <ul aria-label="Files">
      {files.map(file => (
        <li key={file.name}>
          <Link href={`/?file=${encodeURIComponent(file.name)}`} scroll={false}
            aria-current={file.name === current ? "true" : undefined}
            className="flex h-[69px] items-start justify-between border-b p-3.5 text-sm hover:bg-row-hover aria-current:rounded-lg aria-current:bg-row-open focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <span className="font-semibold">{file.name}
              <span className="mt-0.5 block text-[13px]/[18px] font-normal text-muted-foreground">
                {file.received ? whatItIs(file) : `Expected, ${file.type}, ${file.month.slice(0, 3)}`}
              </span>
            </span>
            <StatusBadge result={file.result} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
