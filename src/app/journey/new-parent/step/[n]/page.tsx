"use client";

import { useParams } from "next/navigation";
import StepScreen from "@/components/journey/StepScreen";
import { NEW_PARENT_STEPS } from "@/components/journey/newparent/steps";

export default function StepPage() {
  const params = useParams();
  const order = Number(Array.isArray(params?.n) ? params.n[0] : params?.n);
  return <StepScreen jid="new-parent" order={order} registry={NEW_PARENT_STEPS} />;
}
