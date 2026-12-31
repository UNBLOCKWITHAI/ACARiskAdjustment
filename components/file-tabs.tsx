"use client";

import type { getFiles } from "@/lib/data";
import { NarrowFileList } from "./narrow-file-list";
import { Button } from "./ui/button";
import { FileTable } from "./file-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

const labels = ["All", "Failed", "Overdue", "Loaded", "Not processed"] as const;
const focus = "focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function FileTabs({ current, files, selected, onSelect, children, clear, controlClass }: {
  current?: string;
  files: Awaited<ReturnType<typeof getFiles>>;
  selected: string;
  onSelect: (value: string) => void;
  children: React.ReactNode;
  clear: () => void;
  controlClass: string;
}) {
  const groups = labels.map(label => ({
    label,
    rows: label === "All" ? files : files.filter(file => file.result === label),
  }));

  const empty = (
            <div className="flex flex-col items-center gap-3 py-16 text-sm">
              <p className="text-base/[22px] font-bold">No files match</p>
              <p className="text-muted-foreground">Try a different search, or clear the filters.</p>
              <Button variant="outline" className={`${controlClass} px-[18px] font-semibold`} onClick={clear}>
                Clear filters
              </Button>
            </div>
  );

  if (current) {
    const rows = groups.find(group => group.label === selected)!.rows;
    return <div className="mt-5">{rows.length ? <NarrowFileList files={rows} current={current} /> : empty}</div>;
  }

  return (
    <Tabs value={selected} onValueChange={onSelect} className="mt-6 min-w-0 gap-4">
      <TabsList aria-label="Files by result" activateOnFocus={false} variant="line"
        className="w-full justify-start gap-[22px] rounded-none border-b border-border bg-transparent p-0 group-data-horizontal/tabs:h-[45px]">
        {groups.map(({ label, rows }) => (
          <TabsTrigger key={label} value={label}
            className={`h-11 flex-none gap-1 rounded-none border-0 bg-transparent px-0.5 py-0 text-[14px]/5 font-medium text-muted-foreground [box-shadow:none]! transition-none hover:text-muted-foreground data-active:hover:text-foreground data-active:bg-transparent data-active:font-semibold data-active:text-foreground group-data-horizontal/tabs:after:bottom-0 after:transition-none ${focus}`}>
            {label} <span className="font-normal">{rows.length}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {children}
      {groups.map(({ label, rows }) => (
        <TabsContent key={label} value={label} className={`min-w-0 ${focus}`}>
          {rows.length ? <FileTable files={rows} /> : (
            empty
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
