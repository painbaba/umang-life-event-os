"use client";

import { ComponentType } from "react";
import Step1DeathCert from "./Step1DeathCert";
import Step2Records from "./Step2Records";
import Step3Pension from "./Step3Pension";

export type StepProps = { jid: string; order: number };

export const DEATHINFAMILY_STEPS: Record<number, ComponentType<StepProps>> = {
  1: Step1DeathCert,
  2: Step2Records,
  3: Step3Pension,
};

export const _STEPS = DEATHINFAMILY_STEPS;
