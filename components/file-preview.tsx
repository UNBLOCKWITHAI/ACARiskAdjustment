import { X } from "lucide-react";
import { previewRows, type Entry } from "@/lib/data";
import { Button } from "./ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

const focus = "focus-visible:ring-0 focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function FilePreview({ file }: { file: Entry }) {
  const { names, errorColumns, rows } = previewRows(file);
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" className={`h-11 self-start border-input bg-background px-[18px] text-sm font-semibold hover:bg-row-hover ${focus}`} />}>
        Preview first 20 rows
      </DialogTrigger>
      <DialogContent showCloseButton={false}
        className="max-h-[calc(100dvh-48px)] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] bg-background px-7 py-6 ring-0 sm:max-w-[1060px]">
        <div className="relative pr-11">
          <DialogTitle className="text-[22px]/[30px] font-bold">First 20 rows</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-muted-foreground">
            {file.name}. {errorColumns.length > 0 && "Columns with an error are red. "}{file.type === "Enrollment" ? "All 7 columns are shown." : `Scroll sideways to see all ${names.length}.`}
          </DialogDescription>
          <DialogClose aria-label="Close" render={<Button variant="ghost" size="icon"
            className={`absolute top-0 right-0 size-11 border-0 hover:bg-row-open ${focus}`} />}>
            <X className="size-[18px]" />
          </DialogClose>
        </div>
        <div tabIndex={0} role="region" aria-label="Preview rows"
          className={`overflow-auto [&>div]:min-w-full [&>div]:w-max [&>div]:pr-px [&>div]:pb-px rounded-[10px] border [&>div]:overflow-visible ${focus}`}>
          <Table aria-label="First 20 rows" className="min-w-full w-max font-mono text-[13px]/[21px] whitespace-nowrap">
            <TableHeader className="sticky top-0 bg-background [&_tr]:border-b-0">
              <TableRow className="border-b-0 hover:bg-transparent">
                {names.map(name => (
                  <TableHead key={name} className={`relative after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border h-auto px-3 py-2.5 ${errorColumns.includes(name)
                    ? "bg-failed font-semibold text-failed-foreground" : "text-muted-foreground"}`}>
                    {name}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(row => (
                <TableRow key={row[0]} className="h-9 hover:bg-transparent">
                  {row.map((value, i) => (
                    <TableCell key={names[i]} className={`px-3 py-0 ${errorColumns.includes(names[i]) ? "bg-failed" : ""}`}>
                      {value}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
