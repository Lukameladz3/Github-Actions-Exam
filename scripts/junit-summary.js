// Reads a JUnit XML report and:
//  1. prints a Markdown table (appended to $GITHUB_STEP_SUMMARY in CI, so it shows on the run page)
//  2. writes total/passed/failed/skipped to $GITHUB_OUTPUT (so later steps/jobs can use them)
//
// Usage: node scripts/junit-summary.js <path-to-junit.xml>

const fs = require('node:fs');

const file = process.argv[2] || 'results.xml';
if (!fs.existsSync(file)) {
  console.log(`No JUnit report found at ${file}`);
  process.exit(0);
}

const xml = fs.readFileSync(file, 'utf8');
// The root <testsuites> element carries the totals.
const root = xml.match(/<testsuites[^>]*>/);
const attr = (name) => Number((root && root[0].match(new RegExp(`${name}="(\\d+)"`)) || [0, 0])[1]);

const total = attr('tests');
const failed = attr('failures') + attr('errors');
const skipped = attr('skipped');
const passed = total - failed - skipped;
const status = failed > 0 ? 'FAILED' : 'PASSED';

const markdown = [
  `## Playwright test results: ${status}`,
  '',
  '| Total | Passed | Failed | Skipped |',
  '|------:|-------:|-------:|--------:|',
  `| ${total} | ${passed} | ${failed} | ${skipped} |`,
  '',
].join('\n');

console.log(markdown);

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + '\n');
}
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(
    process.env.GITHUB_OUTPUT,
    `total=${total}\npassed=${passed}\nfailed=${failed}\nskipped=${skipped}\n`,
  );
}
