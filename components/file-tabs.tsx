"use client";

import type { getFiles } from "@/lib/data";
import { FileTable } from "./file-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

const labels = ["All", "Failed", "Overdue", "Loaded", "Not processed"] as const;
const focus = "focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function FileTabs({ files }: { files: Awaited<ReturnType<typeof getFiles>> }) {
  const groups = labels.map(label => ({
    label,
    rows: label === "All" ? files : files.filter(file => file.result === label),
  }));

  return (
    <Tabs defaultValue="All" className="mt-6 min-w-0 gap-4">
      <TabsList aria-label="Files by result" activateOnFocus={false} variant="line"
        className="w-full justify-start gap-[22px] rounded-none border-b border-border bg-transparent p-0 group-data-horizontal/tabs:h-[45px]">
        {groups.map(({ label, rows }) => (
          <TabsTrigger key={label} value={label}
            className={`h-11 flex-none gap-1 rounded-none border-0 bg-transparent px-0.5 py-0 text-[14px]/5 font-medium text-muted-foreground [box-shadow:none]! transition-none hover:text-muted-foreground data-active:hover:text-foreground data-active:bg-transparent data-active:font-semibold data-active:text-foreground group-data-horizontal/tabs:after:bottom-0 after:transition-none ${focus}`}>
            {label} <span className="font-normal">{rows.length}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {groups.map(({ label, rows }) => (
        <TabsContent key={label} value={label} className={`min-w-0 ${focus}`}>
          <FileTable files={rows} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
