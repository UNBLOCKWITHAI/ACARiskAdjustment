"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getFile, readRecent, rememberFile } from "@/lib/data";
import Image from "next/image";
import Link from "next/link";
import { Calendar, File, MessageSquare, PanelsTopLeft, SlidersHorizontal } from "lucide-react";
import { Sidebar, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

const items = [
  { label: "Files", icon: File },
  { label: "Reviews", icon: MessageSquare },
  { label: "Schedule", icon: Calendar },
  { label: "Schemas", icon: PanelsTopLeft },
  { label: "Settings", icon: SlidersHorizontal },
];

function Recent() {
  const name = useSearchParams().get("file");
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    async function update() {
      const file = name && await getFile(name);
      if (!active) return;
      const stored = readRecent();
      setRecent(file && file.received ? rememberFile(file.name, stored) : stored);
    }
    void update();
    return () => { active = false; };
  }, [name]);

  return (
    <li role="presentation" className="mt-5">
      <p className="mb-1.5 px-3 text-[13px]/[18px] text-muted-foreground">Recent</p>
      <SidebarMenu aria-label="Recent" className="gap-1">
        {recent.map(file => (
          <SidebarMenuItem key={file}>
            <SidebarMenuButton render={<Link href={`/?file=${encodeURIComponent(file)}`} />}
              className="h-9 px-3 text-sm text-sidebar-foreground focus-visible:ring-0 focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <span className="truncate">{file}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </li>
  );
}

export function AppSidebar({ reviews, schedule }: { reviews: number; schedule: number }) {
  return (
    <Sidebar collapsible="none" className="text-foreground h-auto w-[216px] shrink-0 border-r px-3.5 py-5">
      <div className="flex items-center gap-2.5 px-3">
        <Image alt="" src="/logo.svg" width={22} height={25} />
        <div>
          <p className="text-[15px]/5 font-bold">Acme Health</p>
          <p className="text-[13px]/[18px] text-muted-foreground">Made-up data</p>
        </div>
      </div>
      <nav className="mt-[26px]">
        <SidebarMenu className="gap-1">
          {items.flatMap(item => item.label === "Settings" ? [null, item] : [item]).map(item => {
            if (!item) return (
              <Suspense key="recent" fallback={null}>
                <Recent />
              </Suspense>
            );
            const { label, icon: Icon } = item;
            const current = label === "Files";
            const count = label === "Reviews" ? reviews : label === "Schedule" ? schedule : 0;
            return (
              <SidebarMenuItem key={label} className={label === "Settings" ? "mt-6 border-t pt-3" : ""}>
                <SidebarMenuButton
                  isActive={current}
                  aria-current={current ? "page" : undefined}
                  disabled={!current}
                  render={current ? <Link href="/" /> : undefined}
                  className="h-10 gap-2.5 rounded-lg px-3 text-sm text-sidebar-foreground disabled:opacity-100 data-active:font-semibold data-active:ring-1 data-active:ring-selected-border focus-visible:ring-0 focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-[18px]"
                >
                  <Icon aria-hidden />
                  <span>{label}</span>
                </SidebarMenuButton>
                {count > 0 && (
                  <SidebarMenuBadge className="right-3 min-w-0 px-0 text-[13px]/[18px] font-semibold peer-data-[size=default]/menu-button:top-2.5">
                    {count}
                  </SidebarMenuBadge>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </nav>
      <div className="mt-4 flex items-center gap-2.5 px-3">
        <span className="grid size-[30px] place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">DL</span>
        <div>
          <p className="text-sm font-semibold">Dana Lee</p>
          <p className="text-[13px]/[18px] text-muted-foreground">Operations</p>
        </div>
      </div>
    </Sidebar>
  );
}
