"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";

export default function AdminPage() {
  const t = useT();
  return (
    <div className="mx-auto w-full max-w-6xl lg:px-10">
      <div className="flex min-h-[60dvh] items-center justify-center px-4">
        <div className="w-full rounded-2xl border border-line bg-card p-6 text-center shadow-card lg:mx-auto lg:max-w-md">
          <p aria-hidden className="text-4xl">🛠️</p>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-muted">{t.t("adminStub")}</p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 rounded-2xl border border-line px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-paper"
          >
            ← {t.t("backHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}
