"use client";

import { ComponentType } from "react";
import Step1Birth from "./Step1Birth";
import Step2Pmmvy from "./Step2Pmmvy";
import Step3Immunization from "./Step3Immunization";
import Step4Anganwadi from "./Step4Anganwadi";
import Step5Ration from "./Step5Ration";

export type StepProps = { jid: string; order: number };

export const NEW_PARENT_STEPS: Record<number, ComponentType<StepProps>> = {
  1: Step1Birth,
  2: Step2Pmmvy,
  3: Step3Immunization,
  4: Step4Anganwadi,
  5: Step5Ration,
};
