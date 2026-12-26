import fs from 'node:fs';
import path from 'node:path';

/**
 * Checked at build time. A slot whose file is missing is left out of the live
 * site, and shown as a labelled placeholder while running `npm run dev`.
 */
export const hasMedia = (file: string) =>
  fs.existsSync(path.join(process.cwd(), 'public', 'media', file));

export const showEmptySlots = process.env.NODE_ENV === 'development';
