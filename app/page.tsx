import { getFiles } from "@/lib/data";
import { MonthSummary } from "@/components/month-summary";
import { FileHistory } from "@/components/file-history";

export const instant = false;

export default async function Home({ searchParams }: {
  searchParams: Promise<{ file?: string | string[] }>;
}) {
  const { file } = await searchParams;
  return (
    <main className="min-w-0 flex-1 flex">
      <FileHistory name={Array.isArray(file) ? file[0] : file} files={await getFiles()}>
        <MonthSummary />
      </FileHistory>
    </main>
  );
}
