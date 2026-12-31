import { getFiles } from "@/lib/data";
import { MonthSummary } from "@/components/month-summary";
import { FileHistory } from "@/components/file-history";

export const instant = false;

export default async function Home() {
  return (
    <main className="min-w-0 flex-1 flex">
      <FileHistory files={await getFiles()}>
        <MonthSummary />
      </FileHistory>
    </main>
  );
}
