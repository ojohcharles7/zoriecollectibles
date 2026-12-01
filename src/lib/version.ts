/**
 * Version of the running deployment. Inlined at build time from next.config.ts
 * so a browser tab can compare it against the version currently served.
 */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "dev";
