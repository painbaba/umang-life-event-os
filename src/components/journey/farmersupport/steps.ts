"use client";

import { ComponentType } from "react";

export type StepProps = { jid: string; order: number };

export const _STEPS: Record<number, ComponentType<StepProps>> = {};
