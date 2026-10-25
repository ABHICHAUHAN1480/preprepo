import { fileURLToPath } from 'node:url';
// src/ and dist/ are both immediate children of server/. Never depend on cwd.
export const serverRoot=fileURLToPath(new URL('../',import.meta.url));
export const resourceRoot=fileURLToPath(new URL('../resources/',import.meta.url));
export const contentRoot=fileURLToPath(new URL('../content/',import.meta.url));
