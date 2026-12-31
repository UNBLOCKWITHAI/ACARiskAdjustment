import "./globals.css";

import { Inter, JetBrains_Mono } from "next/font/google";
import { getCounts } from "@/lib/data";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });
const inter = Inter({ subsets: ["latin"] });

export const metadata = { title: "File History" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { reviews, schedule } = await getCounts();
  return (
    <html lang="en" className={mono.variable}>
      <body className={inter.className}>
        <SidebarProvider>
          <AppSidebar reviews={reviews} schedule={schedule} />
          {children}
        </SidebarProvider>
      </body>
    </html>
  );
}
