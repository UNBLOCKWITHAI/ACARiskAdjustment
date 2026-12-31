import { Badge } from "./ui/badge";

const colors: Record<string, string> = {
  Loaded: "bg-loaded text-loaded-foreground",
  Failed: "bg-failed text-failed-foreground",
  Overdue: "bg-overdue text-overdue-foreground",
  "Not processed": "bg-not-processed text-not-processed-foreground",
  Checking: "bg-checking text-checking-foreground",
};

export function StatusBadge({ result }: { result: string }) {
  return (
    <Badge className={`h-auto rounded-full border-0 px-[9px] py-0.5 align-top text-[13px]/[18px] font-semibold ${colors[result]}`}>
      {result}
    </Badge>
  );
}
