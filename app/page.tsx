import { getFiles } from "@/lib/data";
import { MonthSummary } from "@/components/month-summary";
import { FileHistory } from "@/components/file-history";

export default async function Home() {
  return (
    <main className="min-w-0 flex-1 px-8 pt-7 pb-10">
      <FileHistory files={await getFiles()}>
        <MonthSummary />
      </FileHistory>
    </main>
  );
}
