"use client";

import { ComponentType } from "react";
import Step1Solar from "./Step1Solar";
import Step2Crop from "./Step2Crop";

export type StepProps = { jid: string; order: number };

export const FARMERSUPPORT_STEPS: Record<number, ComponentType<StepProps>> = {
  1: Step1Solar,
  2: Step2Crop,
};

export const _STEPS = FARMERSUPPORT_STEPS;
