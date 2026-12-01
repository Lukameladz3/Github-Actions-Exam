// "Build" step for the pipeline.
// Copies the static app into ./dist and stamps it with build metadata.
// In CI the dist/ folder is uploaded as an artifact by the build job and
// downloaded by every test job: this is how we transfer artifacts between jobs.

const fs = require('node:fs');
const path = require('node:path');
const pkg = require('../package.json');

const SRC = path.resolve(__dirname, '..', 'app');
const OUT = path.resolve(__dirname, '..', 'dist');

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });

// GITHUB_SHA / GITHUB_RUN_NUMBER / GITHUB_REF_NAME are default env variables
// that GitHub Actions sets on every runner. Locally they are undefined.
const buildInfo = {
  version: pkg.version,
  commit: (process.env.GITHUB_SHA || 'local').slice(0, 7),
  branch: process.env.GITHUB_REF_NAME || 'local',
  runNumber: process.env.GITHUB_RUN_NUMBER || '0',
  builtAt: new Date().toISOString(),
};

fs.writeFileSync(path.join(OUT, 'build-info.json'), JSON.stringify(buildInfo, null, 2));

const files = fs.readdirSync(OUT);
console.log(`Build complete: ${files.length} files written to dist/`);
console.log(JSON.stringify(buildInfo, null, 2));
