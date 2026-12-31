"use client";

import { useRef, useState } from "react";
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

export function FileHistory({ files, children }: {
  files: Awaited<ReturnType<typeof getFiles>>;
  children: React.ReactNode;
}) {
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

  function clear() {
    setQuery("");
    setValues(defaults);
    setTab("All");
    search.current?.focus();
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="flex h-11 items-center text-[28px]/9 font-bold tracking-tight">File History</h1>
        <Input ref={search} aria-label="Search files" placeholder="Search files or comments"
          className={`${control} w-[260px] px-3.5`} value={query}
          onChange={event => setQuery(event.target.value)} />
      </div>
      {children}
      <FileTabs files={matches} selected={tab} onSelect={setTab} clear={clear} controlClass={control}>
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
    </>
  );
}
