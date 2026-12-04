import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const dataCode = fs.readFileSync(path.join(root, 'assets/js/data.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(dataCode, sandbox);

export const DATA = sandbox.window.A360_DATA;
export const ROOT = root;
export const SITE_URL = 'https://www.admission-360.com';
