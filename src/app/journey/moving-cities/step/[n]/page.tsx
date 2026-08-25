"use client";

import { useParams } from "next/navigation";
import StepScreen from "@/components/journey/StepScreen";
import { _STEPS } from "@/components/journey/movingcities/steps";

export default function StepPage() {
  const params = useParams();
  const order = Number(Array.isArray(params?.n) ? params.n[0] : params?.n);
  return <StepScreen jid="moving-cities" order={order} registry={_STEPS} />;
}
