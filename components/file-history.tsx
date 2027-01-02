"use client";

import { useRouter } from "next/navigation";
import { FileDetails } from "./file-details";
import { useEffect, useRef, useState } from "react";
import type { getFiles } from "@/lib/data";
import { FileTabs } from "./file-tabs";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

const control = "h-11 rounded-[8px] border-input bg-background text-sm focus-visible:border-input [box-shadow:none]! focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring transition-none";
const filters = [
  { name: "Type", width: 158, options: ["All", "Medical", "Pharmacy", "Enrollment"] },
  { name: "Month", width: 167, options: ["All", "November", "October"] },
  { name: "Review", width: 193, options: ["Any", "Needs review", "In review", "Resolved"] },
] as const;
const defaults = { Type: "All", Month: "All", Review: "Any" };

export function FileHistory({ name, files, children }: {
  name?: string;
  files: Awaited<ReturnType<typeof getFiles>>;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const file = files.find(item => item.name === name);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previous = useRef(file?.name);
  const restore = useRef<string | undefined>(undefined);
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [values, setValues] = useState(defaults);
  const [tab, setTab] = useState("All");
  const term = query.toLowerCase();
  const matches = files.filter(file =>
    (file.name.toLowerCase().includes(term) || file.review?.comment.text.toLowerCase().includes(term)) &&
    (values.Type === "All" || file.type === values.Type) &&
    (values.Month === "All" || file.month === values.Month) &&
    (values.Review === "Any" || (file.result === "Failed" && file.line.startsWith(values.Review)))
  );

  function close() {
    restore.current = file?.name;
    router.push("/", { scroll: false });
  }

  useEffect(() => {
    const root = list.current;
    root?.setAttribute("data-ready", "true");
    if (file && file.name !== previous.current) {
      window.scrollTo(0, 0);
      const prior = files.find(item => item.name === previous.current);
      const openedOriginal = prior?.duplicateOf && prior.type === file.type &&
        prior.month === file.month && prior.duplicateOf === file.version;
      if (!prior || (openedOriginal && document.activeElement === document.body)) {
        closeRef.current?.focus({ preventScroll: true });
      }
    } else if (!file && restore.current) {
      const target = root?.querySelector<HTMLAnchorElement>(`table a[href="/?file=${encodeURIComponent(restore.current)}"]`);
      (target ?? search.current)?.focus();
      restore.current = undefined;
    }
    previous.current = file?.name;
    if (!file) return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')) {
        restore.current = file?.name;
        router.push("/", { scroll: false });
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [file, files, router]);

  function clear() {
    setQuery("");
    setValues(defaults);
    setTab("All");
    search.current?.focus();
  }

  return (
    <div className={file ? "grid w-full grid-cols-[calc(50%_-_110px)_minmax(0,1fr)]" : "w-full min-w-0"}>
      <div ref={list} className={file ? "min-w-0 px-6 pt-7 pb-10" : "min-w-0 px-8 pt-7 pb-10"}>
      <div className={file ? "flex flex-col gap-5" : "flex items-center justify-between"}>
        <h1 className="flex h-11 items-center text-[28px]/9 font-bold tracking-tight">File History</h1>
        <Input ref={search} aria-label="Search files" placeholder="Search files or comments"
          className={`${control} ${file ? "w-full" : "w-[260px]"} px-3.5`} value={query}
          onChange={event => setQuery(event.target.value)} />
      </div>
      {!file && children}
      <FileTabs current={file?.name} files={matches} selected={tab} onSelect={setTab} clear={clear} controlClass={control}>
        <div role="group" aria-label="File filters" className="flex gap-2.5">
          {filters.map(({ name, width, options }) => (
            <Select key={name} value={values[name]} onValueChange={value => {
              if (value) setValues(current => ({ ...current, [name]: value }));
            }}>
              <SelectTrigger aria-label={name} style={{ width }}
                className={`${control} data-[size=default]:h-11 pl-3.5 pr-2.5 gap-1 [&_svg]:size-3`}>
                <span className="text-muted-foreground">{name}</span>
                <SelectValue className="font-medium" />
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {options.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}
              </SelectContent>
            </Select>
          ))}
        </div>
      </FileTabs>
      </div>
      {file && <FileDetails files={files} file={file} close={close} closeRef={closeRef} />}
    </div>
  );
}
