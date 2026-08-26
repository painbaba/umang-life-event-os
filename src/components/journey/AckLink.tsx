"use client";

import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n";

export default function AckLink({ jid }: { jid: string }) {
  const t = useT();
  const router = useRouter();
  return (
    <button
      onClick={() => router.push(`/ack/${jid}`)}
      className="w-full rounded-2xl border border-line bg-card px-5 py-3 text-[0.875rem] font-bold text-ink shadow-card transition-colors hover:bg-paper"
    >
      🧾 {t.tx({ en: "Acknowledgement slip", hi: "पावती पर्ची" })}
    </button>
  );
}
