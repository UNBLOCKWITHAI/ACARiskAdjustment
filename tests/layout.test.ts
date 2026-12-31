import { expect, test, vi } from "vitest";
import { metadata } from "../app/layout";

vi.mock("next/font/google", () => ({ JetBrains_Mono: () => ({ variable: "mono" }), Inter: () => ({ className: "inter" }) }));
vi.mock("@/components/app-sidebar", () => ({ AppSidebar: vi.fn() }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarProvider: vi.fn() }));

test("sets the browser tab title", () => {
  expect(metadata.title).toBe("File History");
});
