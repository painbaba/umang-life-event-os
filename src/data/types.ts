export type Lang = "en" | "hi";

export interface Bi {
  en: string;
  hi: string;
}

export type DeptLevel = "central" | "state";

export interface Department {
  id: string;
  name: Bi;
  short: Bi;
  level: DeptLevel;
  state?: string;
}

export type StepStatus =
  | "locked"
  | "not_started"
  | "in_progress"
  | "action_needed"
  | "submitted"
  | "approved"
  | "external_pending";

export interface Service {
  id: string;
  deptId: string;
  name: Bi;
  estMin: number;
  slaDays?: number;
  fee?: number;
}

export type DocKind =
  | "aadhaar"
  | "address_proof"
  | "bank_passbook"
  | "hospital_birth_record"
  | "ration_card"
  | "birth_certificate"
  | "pmmvy_slip"
  | "child_health_card"
  | "anganwadi_slip"
  | "ration_ack"
  | "pf_settlement"
  | "skills_enrolment";

export interface DocInstance {
  id: string;
  kind: DocKind;
  type: Bi;
  issuerLabel: Bi;
  numberMasked: string;
  issuedOn: string;
  sourceNote: Bi;
}

export interface ConsentGrant {
  docId: string;
  serviceId: string;
  purpose: Bi;
  grantedAt: string;
  expiresAt: string;
  revokedAt?: string;
}

export interface RecoveryOption {
  id: string;
  label: Bi;
  resolves: boolean;
}

export interface JourneyStep {
  order: number;
  serviceId: string;
  consentDocIds: string[];
  producesDocId?: string;
  handoff?: Bi;
  recoveries?: RecoveryOption[];
}

export interface Journey {
  id: string;
  icon: string;
  cardTitle: Bi;
  planTitle: Bi;
  subtitle: Bi;
  totalMin: number;
  pendingNote?: Bi;
  steps: JourneyStep[];
}

export interface TimelineItem {
  id: string;
  at: string;
  kind: "info" | "success" | "pending";
  title: Bi;
  detail?: Bi;
  journeyId?: string;
  reminderDays?: number;
}

export interface A11yPrefs {
  textScale: number;
  contrast: boolean;
  dyslexia: boolean;
  reduceMotion: boolean;
}
