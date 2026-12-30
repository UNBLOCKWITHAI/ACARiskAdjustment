type Props = { steps: string[]; duplicateOf?: number; failed?: number[] };

export function ProgressBars({ steps, duplicateOf, failed = [] }: Props) {
  const label = duplicateOf ? "Stopped at 2 of 5"
    : steps[0] === "Waiting" ? "Not received"
    : failed.length > 1 ? `Failed steps ${failed.join(" and ")}`
    : failed.length ? `Failed step ${failed[0]} of 5`
    : "Done";

  return (
    <>
      <div aria-hidden="true" className="mb-1.5 flex gap-[3px]">
        {steps.map((step, index) => {
          const color = duplicateOf && index === 1 ? "bg-step-stopped"
            : step === "Failed" ? "bg-step-failed"
            : step === "Waiting" || step === "Skipped" ? "bg-step-waiting"
            : "bg-step-done";
          return <span key={index} className={`h-[6px] w-[22px] shrink-0 rounded-[3px] ${color}`} />;
        })}
      </div>
      <div className="text-[13px]/[18px] text-muted-foreground">{label}</div>
    </>
  );
}
