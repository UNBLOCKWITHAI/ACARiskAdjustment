import Link from "next/link";
import { versions, type getFiles } from "@/lib/data";
import { StatusBadge } from "./status-badge";

type Files = Awaited<ReturnType<typeof getFiles>>;

const dots: Record<string, string> = {
  Loaded: "bg-step-done",
  Failed: "bg-step-failed",
  "Not processed": "bg-step-stopped",
  Checking: "bg-step-running",
};

const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function FileVersions({ files, file }: { files: Files; file: Files[number] }) {
  const items = versions(files, file.type, file.month);
  const duplicates = items.filter(item => item.duplicateOf).length;
  const count = items.length - duplicates;

  return (
    <section className="px-7 py-[22px] text-sm">
      <div className="mb-3.5 flex items-center justify-between">
        <h3 id="versions" className="text-[15px]/[22px] font-bold">Versions</h3>
        <span className="text-muted-foreground">
          {count} {count === 1 ? "version" : "versions"}
          {duplicates > 0 && `, ${duplicates} ${duplicates === 1 ? "duplicate" : "duplicates"}`}
        </span>
      </div>
      <ol aria-labelledby="versions" className="list-none">
        {items.map(item => {
          const current = item.name === file.name;
          const resolved = item.line.match(/^Resolved by v(\d+)$/);
          return (
            <li key={item.name} className={item.duplicateOf ? "ml-7" : undefined}>
              <Link href={`/?file=${encodeURIComponent(item.name)}`} scroll={false}
                aria-current={current ? "true" : undefined}
                className="group flex items-start gap-3 pb-3.5 focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring">
                <span aria-hidden="true" className={`mt-[5px] size-2.5 shrink-0 rounded-full ${dots[item.result]}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <strong className="font-bold group-hover:text-link-hover">
                        {item.duplicateOf ? `Duplicate of version ${item.duplicateOf}` : `Version ${item.version}`}
                      </strong>{" "}
                      <time className="text-[13px]/[18px] text-muted-foreground">{date.format(new Date(item.received + "Z"))}</time>
                    </div>
                    <StatusBadge result={item.result} />
                  </div>
                  <p className="mt-[3px] text-sidebar-foreground">
                    {current && "This file. "}{item.note}{resolved && ` Resolved by version ${resolved[1]}.`}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
