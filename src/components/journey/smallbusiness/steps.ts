"use client";

import { ComponentType } from "react";
import Step1Svanidhi from "./Step1Svanidhi";
import Step2Udyam from "./Step2Udyam";

export type StepProps = { jid: string; order: number };

export const SMALLBUSINESS_STEPS: Record<number, ComponentType<StepProps>> = {
  1: Step1Svanidhi,
  2: Step2Udyam,
};

export const _STEPS = SMALLBUSINESS_STEPS;
