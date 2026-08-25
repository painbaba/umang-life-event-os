"use client";

import { ComponentType } from "react";
import Step1Pension from "./Step1Pension";
import Step2SeniorCard from "./Step2SeniorCard";
import Step3Swasthya from "./Step3Swasthya";

export type StepProps = { jid: string; order: number };

export const RETIRING_STEPS: Record<number, ComponentType<StepProps>> = {
  1: Step1Pension,
  2: Step2SeniorCard,
  3: Step3Swasthya,
};

export const _STEPS = RETIRING_STEPS;
