// The stores behind a dynamic import (conductor ruling under D39, 25 Nov 2026). storage.ts validates with the schema library (zod,
// about 25 KB gzipped); pages outside the reader (the shelf, the tale landing pages) reach it only through here, so the library is
// not part of their initial JS. Pinned by scripts/tests/no-schema-initial.test.mjs.
import type { Storage2 } from "./storage";

export const loadStorage = (): Promise<Storage2> => import("./storage").then((m) => m.browserStorage());
export const loadClearData = () => import("./clear-data");
