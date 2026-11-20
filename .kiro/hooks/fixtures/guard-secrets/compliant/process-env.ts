// @target src/server/spitch.ts
const key = process.env.SPITCH_API_KEY;
export const headers = { Authorization: `Bearer ${key}` };
