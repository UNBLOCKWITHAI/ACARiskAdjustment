import { Inter } from "next/font/google";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

const inter = Inter({ subsets: ["latin"] });

export default function Home() {
  return (
    <SidebarProvider className={inter.className}>
      <AppSidebar />
      <main className="min-w-0 flex-1 px-8 pt-7 pb-10">
        <h1 className="flex h-11 items-center text-[28px]/9 font-bold tracking-tight">
          File History
        </h1>
      </main>
    </SidebarProvider>
  );
}
