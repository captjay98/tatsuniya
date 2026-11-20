// @target src/reader/load.ts
export const load = () => fetch('https://api.example.com/tales.json').then((r) => r.json());
