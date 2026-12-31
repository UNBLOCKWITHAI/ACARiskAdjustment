import { getFiles } from "@/lib/data";
import { MonthSummary } from "@/components/month-summary";
import { FileTabs } from "@/components/file-tabs";

export default async function Home() {
  return (
    <main className="min-w-0 flex-1 px-8 pt-7 pb-10">
      <h1 className="flex h-11 items-center text-[28px]/9 font-bold tracking-tight">
        File History
      </h1>
      <MonthSummary />
      <FileTabs files={await getFiles()} />
    </main>
  );
}
