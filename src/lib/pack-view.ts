// What the pack controls on a card or landing page show for a pack state (LIB-R6, LIB-R9.3). Pure. State is always text.
import { formatMB, stateLabel, type PackState } from "./packs";

export interface PackControlView {
  label: string;
  action: "download" | "remove" | null;
  actionText: string;
  busy: boolean;
  note: string;
}

export function packControlView(s: PackState): PackControlView {
  const label = stateLabel(s);
  const size = s.totalBytes ? ` (${formatMB(s.totalBytes)})` : "";
  const base = { label, busy: false, note: "" };
  switch (s.kind) {
    case "not-downloaded":
      return { ...base, action: "download", actionText: `Download${size}` };
    case "downloading":
      return { ...base, action: null, actionText: "", busy: true };
    case "ready":
      if (s.stale) return { ...base, action: "download", actionText: "Update download", note: "A corrected version of this tale is available." };
      return { ...base, action: "remove", actionText: "Remove download" };
    case "partial":
      return { ...base, action: "remove", actionText: "Remove download" };
    case "retry":
      return { ...base, action: "download", actionText: "Retry download" };
    case "no-space":
      return { ...base, action: "download", actionText: "Retry download", note: "Free some space on this device, then try again." };
  }
}
