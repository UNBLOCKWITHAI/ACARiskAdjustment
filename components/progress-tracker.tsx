import { Check, Minus, X } from "lucide-react";

const labels = ["Received", "Identified", "File check", "Layout check", "Loaded"];
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });

export function ProgressTracker({ steps, duplicateOf }: { steps: string[]; duplicateOf?: number }) {
  return (
    <ol className="grid grid-cols-5 gap-1.5 text-[13px]/[18px]">
      {labels.map((label, index) => {
        const value = duplicateOf && index === 1 ? "Duplicate" : steps[index];
        const failed = value === "Failed";
        const stopped = value === "Duplicate";
        const done = !failed && !stopped && value !== "Skipped" && value !== "Waiting";
        const Icon = done ? Check : failed ? X : Minus;
        const color = done ? "bg-step-done" : failed ? "bg-step-failed" :
          stopped ? "bg-step-stopped" : "bg-step-waiting text-muted-foreground";
        return (
          <li key={label} className="flex flex-col gap-2">
            <div aria-hidden className="flex items-center gap-1.5 text-primary-foreground">
              <span className={`grid size-[22px] place-items-center rounded-full ${color}`}>
                <Icon size={14} strokeWidth={4} />
              </span>
              <span className={`h-0.5 flex-1 ${done ? "bg-step-done" : "bg-step-waiting"}`} />
            </div>
            <span className="font-semibold">{label}</span>
            <span className={failed ? "text-failed-foreground" : "text-muted-foreground"}>
              {done ? time.format(new Date(value + "Z")) : value}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
