'use strict';

const { spawn } = require('child_process');
const fs = require('fs');

/** Open a file (usually the review report) in the default browser — cross-platform. */
function openFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return { ok: false, message: `file not found: ${filePath}` };
  }
  const cmd = process.platform === 'win32' ? 'start' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['', filePath] : [filePath];
  try {
    const child = spawn(cmd, args, { detached: true, stdio: 'ignore', shell: process.platform === 'win32' });
    child.unref();
    return { ok: true, message: `opened ${filePath}` };
  } catch (err) {
    return { ok: false, message: String((err && err.message) || err) };
  }
}

module.exports = { openFile };
