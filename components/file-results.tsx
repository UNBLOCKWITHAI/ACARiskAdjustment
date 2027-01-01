import Link from "next/link";
import { fileRequirements, type getFiles } from "@/lib/data";
import { FilePreview } from "./file-preview";

type Files = Awaited<ReturnType<typeof getFiles>>;
const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });

function Section({ title, detail, children }: {
  title: string;
  detail?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3.5 border-b px-7 py-[22px] text-sm last:border-b-0">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px]/[22px] font-bold">{title}</h3>
        {detail && <span className="text-muted-foreground">{detail}</span>}
      </div>
      {children}
    </section>
  );
}

export function FileResults({ files, file }: { files: Files; file: Files[number] }) {
  if (file.result === "Loaded") return (
    <Section title="No errors" detail={`${file.matched} of ${file.expectedCount} columns match`}>
      <p>{file.line} loaded.</p>
      <FilePreview key={file.name} file={file} />
    </Section>
  );

  if (file.result === "Overdue") {
    const { columns, deadline, daysLeft } = fileRequirements(file.type);
    return (
      <>
        <Section title="Nothing received yet" detail={file.line}>
          <p>The {file.month} submission deadline is {date.format(new Date(deadline))}, {daysLeft} days away.</p>
        </Section>
        <Section title="What an enrollment file needs" detail={`${columns.length} columns`}>
          <ul aria-label="Columns needed" className="flex flex-col gap-2.5">
            {columns.map(column => (
              <li key={column.name} className="flex justify-between">
                <span className="font-mono text-[13px]">{column.name}</span>
                <span className="text-muted-foreground">{column.rule}</span>
              </li>
            ))}
          </ul>
        </Section>
      </>
    );
  }

  if (!file.duplicateOf) return null;
  const original = files.find(item => item.type === file.type && item.month === file.month && item.version === file.duplicateOf);
  if (!original?.received) return null;
  const comment = file.review?.comment;
  return (
    <>
      <Section title={`Same as version ${file.duplicateOf}`}>
        <p>Every row matches <Link href={`/?file=${encodeURIComponent(original.name)}`} scroll={false}
          className="font-semibold underline hover:text-link-hover focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {original.name}
        </Link>, received {date.format(new Date(original.received + "Z"))}. Nothing was checked or loaded.</p>
      </Section>
      {comment && (
        <Section title="Comments">
          <ul aria-label="Comments">
            <li>
              <p className="text-[13px]/[18px] text-muted-foreground">
                <strong className="font-bold text-foreground">{comment.author}</strong>, {date.format(new Date(comment.at + "Z"))}, {time.format(new Date(comment.at + "Z"))}
              </p>
              <p className="mt-1">{comment.text}</p>
            </li>
          </ul>
        </Section>
      )}
    </>
  );
}
