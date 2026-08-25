"use client";

import { ComponentType } from "react";
import Step1Address from "./Step1Address";
import Step2Ration from "./Step2Ration";
import Step3Civic from "./Step3Civic";

export type StepProps = { jid: string; order: number };

export const MOVINGCITIES_STEPS: Record<number, ComponentType<StepProps>> = {
  1: Step1Address,
  2: Step2Ration,
  3: Step3Civic,
};

export const _STEPS = MOVINGCITIES_STEPS;
