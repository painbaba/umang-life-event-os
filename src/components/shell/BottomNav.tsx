"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/i18n";
import { IconDocs, IconHelp, IconHome, IconJourneys } from "./navIcons";

const TABS = [
  { href: "/", key: "navHome" as const, icon: <IconHome /> },
  { href: "/journeys", key: "navJourneys" as const, icon: <IconJourneys /> },
  { href: "/documents", key: "navDocs" as const, icon: <IconDocs /> },
  { href: "/help", key: "navHelp" as const, icon: <IconHelp /> },
];

export default function BottomNav() {
  const pathname = usePathname();
  const t = useT();

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 z-30 mx-auto w-full max-w-phone border-t border-line bg-card/97 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {TABS.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[0.65625rem] font-semibold transition-colors ${
                  active ? "text-indigo" : "text-muted hover:text-ink"
                }`}
              >
                {tab.icon}
                {t.t(tab.key)}
                <span
                  aria-hidden
                  className={`h-0.5 w-6 rounded-full ${active ? "bg-indigo" : "bg-transparent"}`}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
