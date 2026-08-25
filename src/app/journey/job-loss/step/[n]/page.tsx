"use client";

import { useParams } from "next/navigation";
import StepScreen from "@/components/journey/StepScreen";
import { JOB_LOSS_STEPS } from "@/components/journey/jobloss/steps";

export default function StepPage() {
  const params = useParams();
  const order = Number(Array.isArray(params?.n) ? params.n[0] : params?.n);
  return <StepScreen jid="job-loss" order={order} registry={JOB_LOSS_STEPS} />;
}
