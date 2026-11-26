// Layout of videos/<topic>/: editable/generated text lives in src/, validation images in validation/.
// Old videos without those folders keep working: every helper falls back to the video root.
import fs from 'node:fs';
import path from 'node:path';

export const hasSrc = (v: string) => fs.existsSync(path.join(v, 'src'));
export const srcDir = (v: string) => hasSrc(v) ? path.join(v, 'src') : v;
export const srcFile = (v: string, name: string) => path.join(srcDir(v), name);
export const outDir = (v: string) => {
  const d = hasSrc(v) ? path.join(v, 'validation') : v;
  if (hasSrc(v)) fs.mkdirSync(d, { recursive: true });
  return d;
};
export const outFile = (v: string, name: string) => path.join(outDir(v), name);
