import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  A11yPrefs,
  ConsentGrant,
  DocInstance,
  Lang,
  StepStatus,
  TimelineItem,
  Bi,
} from "@/data/types";
import { SEED_DOCS } from "@/data/documents";

export interface Toast {
  id: number;
  text: Bi;
}

export interface HelpPayload {
  title: Bi;
  faqs: { q: Bi; a: Bi }[];
}

export interface FreshMeta {
  name: string;
  phone: string;
  mpin: string;
  createdAt: string;
}

export interface ProfileSnapshot {
  docs: DocInstance[];
  steps: Record<string, StepEntry>;
  events: TimelineItem[];
  forms: Record<string, Record<string, string>>;
  consents: ConsentGrant[];
  usage: Record<string, string[]>;
  babyName: string;
  selectedCourse: string;
  snapSeed: { jid: string; entities: Record<string, string>; confirmedAt: string } | null;
  citizenName: string;
  citizenPhone: string;
}

interface StepEntry {
  status: StepStatus;
  at?: string;
}

interface AppState {
  lang: Lang;
  a11y: A11yPrefs;
  loggedIn: boolean;
  babyName: string;
  forms: Record<string, Record<string, string>>;
  manualEntry: Record<string, boolean>;
  consents: ConsentGrant[];
  docs: DocInstance[];
  usage: Record<string, string[]>;
  steps: Record<string, StepEntry>;
  events: TimelineItem[];
  toasts: Toast[];
  seenHandoffs: string[];
  selectedCourse: string;
  a11yOpen: boolean;
  help: HelpPayload | null;
  snapSeed: { jid: string; entities: Record<string, string>; confirmedAt: string } | null;
  activeProfile: "demo" | "fresh";
  savedProfiles: { demo?: ProfileSnapshot; fresh?: ProfileSnapshot };
  freshMeta: FreshMeta | null;
  citizenName: string;
  citizenPhone: string;

  setLang: (l: Lang) => void;
  setA11y: (p: Partial<A11yPrefs>) => void;
  login: () => void;
  logout: () => void;
  setBabyName: (n: string) => void;
  setForm: (key: string, values: Record<string, string>) => void;
  grantConsent: (serviceId: string, docIds: string[]) => void;
  denyConsent: (key: string) => void;
  revokeDoc: (docId: string) => void;
  beginStep: (jid: string, order: number) => void;
  completeStep: (
    jid: string,
    order: number,
    opts?: {
      finalStatus?: StepStatus;
      usedDocIds?: string[];
      detail?: Bi;
      reminderDays?: number;
    }
  ) => void;
  pushEvent: (e: Omit<TimelineItem, "id" | "at">) => void;
  toast: (text: Bi) => void;
  dismissToast: (id: number) => void;
  markHandoffSeen: (key: string) => void;
  setSelectedCourse: (c: string) => void;
  resetAll: () => void;
  setA11yOpen: (b: boolean) => void;
  openHelp: (payload: HelpPayload) => void;
  closeHelp: () => void;
  setSnapSeed: (jid: string, entities: Record<string, string>) => void;
  clearSnapSeed: () => void;
  switchProfile: (target: "demo" | "fresh") => void;
  createFreshAccount: (name: string, phone: string, mpin: string) => void;
  addPulledDoc: (doc: DocInstance) => void;
  resetJourney: (jid: string) => void;
}

const nowIso = () => new Date().toISOString();
let toastSeq = 1;
let eventSeq = 1;

function initSteps(): Record<string, StepEntry> {
  const out: Record<string, StepEntry> = {};
  for (const j of JOURNEYS) {
    out[`${j.id}:1`] = { status: "not_started" };
    for (let o = 2; o <= j.steps.length; o++) {
      out[`${j.id}:${o}`] = { status: "locked" };
    }
  }
  return out;
}

const initialBase = {
  lang: "en" as Lang,
  a11y: { textScale: 0, contrast: false, dyslexia: false, reduceMotion: false },
  loggedIn: false,
  babyName: "",
  forms: {},
  manualEntry: {},
  consents: [] as ConsentGrant[],
  docs: SEED_DOCS,
  usage: {} as Record<string, string[]>,
  steps: initSteps(),
  events: [] as TimelineItem[],
  toasts: [] as Toast[],
  seenHandoffs: [] as string[],
  selectedCourse: "",
  a11yOpen: false,
  help: null,
  snapSeed: null,
  activeProfile: "demo" as "demo" | "fresh",
  savedProfiles: {} as { demo?: ProfileSnapshot; fresh?: ProfileSnapshot },
  freshMeta: null as FreshMeta | null,
  citizenName: "Priya Sharma",
  citizenPhone: "9999999999",
};

function addUsage(usage: Record<string, string[]>, docIds: string[], serviceId: string) {
  const next = { ...usage };
  for (const d of docIds) {
    if (!d) continue;
    const list = next[d] ?? [];
    if (!list.includes(serviceId)) next[d] = [...list, serviceId];
  }
  return next;
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialBase,

      setLang: (lang) => set({ lang }),
      setA11y: (p) => set((s) => ({ a11y: { ...s.a11y, ...p } })),
      login: () =>
        set((s) => ({
          loggedIn: true,
          events:
            s.events.length === 0
              ? [
                  {
                    id: `e${eventSeq++}`,
                    at: nowIso(),
                    kind: "info",
                    title: {
                      en: `Welcome, ${s.citizenName} — DigiLocker linked with ${s.docs.length} verified document${s.docs.length === 1 ? "" : "s"}.`,
                      hi: `स्वागत है, ${s.citizenName} — डिजिलॉकर जुड़ा, ${s.docs.length} सत्यापित दस्तावेज़।`,
                    },
                  },
                ]
              : s.events,
        })),
      logout: () => set({ loggedIn: false }),
      setBabyName: (babyName) => set({ babyName }),

      setForm: (key, values) =>
        set((s) => ({
          forms: { ...s.forms, [key]: { ...(s.forms[key] ?? {}), ...values } },
        })),

      grantConsent: (serviceId, docIds) =>
        set((s) => {
          const exp = new Date();
          exp.setFullYear(exp.getFullYear() + 1);
          const fresh = docIds
            .filter(
              (d) => !s.consents.some((c) => c.docId === d && c.serviceId === serviceId)
            )
            .map<ConsentGrant>((docId) => ({
              docId,
              serviceId,
              purpose: {
                en: "Verify identity & address for this service only",
                hi: "केवल इस सेवा हेतु पहचान व पता सत्यापन",
              },
              grantedAt: nowIso(),
              expiresAt: exp.toISOString(),
            }));
          return { consents: [...s.consents, ...fresh] };
        }),

      denyConsent: (key) => set((s) => ({ manualEntry: { ...s.manualEntry, [key]: true } })),

      revokeDoc: (docId) =>
        set((s) => ({
          consents: s.consents.map((c) =>
            c.docId === docId && !c.revokedAt ? { ...c, revokedAt: nowIso() } : c
          ),
        })),

      beginStep: (jid, order) =>
        set((s) => {
          const key = `${jid}:${order}`;
          const cur = s.steps[key];
          if (!cur || cur.status !== "not_started") return s;
          return { steps: { ...s.steps, [key]: { status: "in_progress", at: nowIso() } } };
        }),

      completeStep: (jid, order, opts) =>
        set((s) => {
          const key = `${jid}:${order}`;
          const journey = JOURNEY_LOOKUP[jid];
          const step = journey?.steps.find((st) => st.order === order);
          const service = SERVICE_LOOKUP[step?.serviceId ?? ""];
          const finalStatus = opts?.finalStatus ?? "approved";
          let docs = s.docs;
          if (step?.producesDocId && !docs.some((d) => d.id === step.producesDocId)) {
            const produced = PRODUCED_LOOKUP[step.producesDocId];
            if (produced) docs = [...docs, produced];
          }
          const usage = addUsage(s.usage, opts?.usedDocIds ?? [], step?.serviceId ?? "");
          const stepsNext = { ...s.steps, [key]: { status: finalStatus, at: nowIso() } };
          const n = journey?.steps.length ?? 0;
          if (order < n && stepsNext[`${jid}:${order + 1}`]?.status === "locked") {
            stepsNext[`${jid}:${order + 1}`] = { status: "not_started", at: nowIso() };
          }
          const event: TimelineItem = {
            id: `e${eventSeq++}`,
            at: nowIso(),
            kind:
              finalStatus === "external_pending"
                ? "pending"
                : finalStatus === "approved"
                ? "success"
                : "info",
            title:
              opts?.detail ??
              service?.name ??
              { en: "Application updated", hi: "आवेदन अपडेट हुआ" },
            journeyId: jid,
            reminderDays: finalStatus === "external_pending" ? (opts?.reminderDays ?? 7) : undefined,
          };
          return { docs, usage, steps: stepsNext, events: [event, ...s.events] };
        }),

      pushEvent: (e) =>
        set((s) => ({ events: [{ id: `e${eventSeq++}`, at: nowIso(), ...e }, ...s.events] })),

      toast: (text) => {
        const id = toastSeq++;
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text }] }));
        setTimeout(() => get().dismissToast(id), 2600);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      markHandoffSeen: (key) =>
        set((s) =>
          s.seenHandoffs.includes(key) ? s : { seenHandoffs: [...s.seenHandoffs, key] }
        ),

      setSelectedCourse: (selectedCourse) => set({ selectedCourse }),

      setA11yOpen: (a11yOpen) => set({ a11yOpen }),
      openHelp: (help) => set({ help }),
      closeHelp: () => set({ help: null }),
      setSnapSeed: (jid, entities) =>
        set({ snapSeed: { jid, entities, confirmedAt: nowIso() } }),
      clearSnapSeed: () => set({ snapSeed: null }),

      switchProfile: (target) =>
        set((s) => {
          if (target === s.activeProfile) return s;
          const saved = { ...s.savedProfiles };
          saved[s.activeProfile] = {
            docs: s.docs,
            steps: s.steps,
            events: s.events,
            forms: s.forms,
            consents: s.consents,
            usage: s.usage,
            babyName: s.babyName,
            selectedCourse: s.selectedCourse,
            snapSeed: s.snapSeed,
            citizenName: s.citizenName,
            citizenPhone: s.citizenPhone,
          };
          const t = saved[target];
          const blank = {
            docs: [] as DocInstance[],
            steps: initSteps(),
            events: [] as TimelineItem[],
            forms: {} as Record<string, Record<string, string>>,
            consents: [] as ConsentGrant[],
            usage: {} as Record<string, string[]>,
            babyName: "",
            selectedCourse: "",
            snapSeed: null,
          };
          const load = t ?? blank;
          const name =
            target === "demo"
              ? t?.citizenName ?? "Priya Sharma"
              : t?.citizenName ?? s.freshMeta?.name ?? "";
          const phone =
            target === "demo"
              ? t?.citizenPhone ?? "9999999999"
              : t?.citizenPhone ?? s.freshMeta?.phone ?? "";
          return {
            savedProfiles: saved,
            activeProfile: target as "demo" | "fresh",
            docs: load.docs,
            steps: load.steps,
            events: load.events,
            forms: load.forms,
            consents: load.consents,
            usage: load.usage,
            babyName: load.babyName,
            selectedCourse: load.selectedCourse,
            snapSeed: load.snapSeed,
            citizenName: name,
            citizenPhone: phone,
            toasts: [],
          };
        }),

      createFreshAccount: (name, phone, mpin) =>
        set((s) => {          const saved = { ...s.savedProfiles };
          saved[s.activeProfile] = {
            docs: s.docs,
            steps: s.steps,
            events: s.events,
            forms: s.forms,
            consents: s.consents,
            usage: s.usage,
            babyName: s.babyName,
            selectedCourse: s.selectedCourse,
            snapSeed: s.snapSeed,
            citizenName: s.citizenName,
            citizenPhone: s.citizenPhone,
          };
          eventSeq = 1;
          return {
            savedProfiles: saved,
            freshMeta: { name, phone, mpin, createdAt: nowIso() },
            activeProfile: "fresh",
            docs: [],
            steps: initSteps(),
            events: [
              {
                id: `e${eventSeq++}`,
                at: nowIso(),
                kind: "info",
                title: {
                  en: `Welcome, ${name} — your account is ready. Link DigiLocker to pre-fill forms.`,
                  hi: `स्वागत है, ${name} — आपका खाता तैयार है। फ़ॉर्म पहले से भरने के लिए डिजिलॉकर लिंक करें।`,
                },
              },
            ],
            forms: {},
            manualEntry: {},
            consents: [],
            usage: {},
            babyName: "",
            selectedCourse: "",
            snapSeed: null,
            seenHandoffs: [],
            citizenName: name,
            citizenPhone: phone,
            loggedIn: true,
            toasts: [],
          };
        }),

      addPulledDoc: (doc) =>
        set((s) =>
          s.docs.some((d) => d.id === doc.id)
            ? s
            : {
                docs: [...s.docs, doc],
                events: [
                  {
                    id: `e${eventSeq++}`,
                    at: nowIso(),
                    kind: "info",
                    title: {
                      en: `DigiLocker pull · ${doc.type.en} verified`,
                      hi: `डिजिलॉकर पुल · ${doc.type.hi} सत्यापित`,
                    },
                  },
                  ...s.events,
                ],
              }
        ),

      resetJourney: (jid) =>
        set((s) => {
          const j = JOURNEY_LOOKUP[jid];
          if (!j) return s;
          const steps = { ...s.steps };
          steps[`${jid}:1`] = { status: "not_started", at: nowIso() };
          for (let o = 2; o <= j.steps.length; o++) {
            steps[`${jid}:${o}`] = { status: "locked", at: nowIso() };
          }
          return {
            steps,
            events: [
              {
                id: `e${eventSeq++}`,
                at: nowIso(),
                kind: "info",
                title: {
                  en: "New journey run started — past records stay in Documents & Timeline.",
                  hi: "नई यात्रा शुरू — पुराने रिकॉर्ड दस्तावेज़ व टाइमलाइन में सुरक्षित।",
                },
              },
              ...s.events,
            ],
          };
        }),

      resetAll: () => {
        eventSeq = 1;
        set({ ...initialBase, steps: initSteps() });
      },
    }),
    {
      name: "leo-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) =>
        ({
          lang: s.lang,
          a11y: s.a11y,
          loggedIn: s.loggedIn,
          babyName: s.babyName,
          forms: s.forms,
          manualEntry: s.manualEntry,
          consents: s.consents,
          docs: s.docs,
          usage: s.usage,
          steps: s.steps,
          events: s.events,
          seenHandoffs: s.seenHandoffs,
          selectedCourse: s.selectedCourse,
          snapSeed: s.snapSeed,
          activeProfile: s.activeProfile,
          savedProfiles: s.savedProfiles,
          freshMeta: s.freshMeta,
          citizenName: s.citizenName,
          citizenPhone: s.citizenPhone,
        }) as AppState,
    }
  )
);

import { JOURNEY_BY_ID as JOURNEY_LOOKUP, JOURNEYS } from "@/data/journeys";
import { PRODUCED_DOCS as PRODUCED_LOOKUP } from "@/data/documents";
import { SERVICE_BY_ID as SERVICE_LOOKUP } from "@/data/services";
