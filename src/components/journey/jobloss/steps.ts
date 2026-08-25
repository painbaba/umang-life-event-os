"use client";

import { ComponentType } from "react";
import Step1Epfo from "./Step1Epfo";
import Step2Skills from "./Step2Skills";
import Step3RationIncome from "./Step3RationIncome";

export type StepProps = { jid: string; order: number };

export const JOB_LOSS_STEPS: Record<number, ComponentType<StepProps>> = {
  1: Step1Epfo,
  2: Step2Skills,
  3: Step3RationIncome,
};
