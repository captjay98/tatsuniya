// @target src/reader/load.ts
export const load = () => fetch('/data/tales/index.json').then((r) => r.json());
