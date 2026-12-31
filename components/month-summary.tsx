import { getNovemberSummary, type FileType } from "@/lib/data";
import { StatusBadge } from "./status-badge";

const order: FileType[] = ["Medical", "Enrollment", "Pharmacy"];
const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export async function MonthSummary() {
  const { ready, total, latest, boxes, deadline, daysLeft } = await getNovemberSummary();
  return (
    <section aria-labelledby="month-heading" className="mt-6 text-sm">
      <div className="flex items-center justify-between">
        <h2 id="month-heading" className="text-base/[22px] font-bold">
          November: {ready} of {total} files ready
        </h2>
        <p className="text-muted-foreground">
          Submission deadline {date.format(new Date(deadline))}, {daysLeft} days left
        </p>
      </div>
      <ul className="mt-3 grid grid-cols-3 divide-x rounded-xl border">
        {order.map(type => {
          const index = latest.findIndex(file => file.type === type);
          const { first, second } = boxes[index];
          return (
            <li key={type} className="flex flex-col gap-1.5 px-5 py-4">
              <div className="flex items-center justify-between">
                <strong className="text-[15px]/[22px] font-bold">{type}</strong>
                <StatusBadge result={latest[index].result} />
              </div>
              <p>{first}</p>
              <p className="text-[13px]/[18px] text-muted-foreground">{second}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
