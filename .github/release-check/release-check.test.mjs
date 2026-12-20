// Tests of release-check.sh, with gh mocked. Run: node --test .github/release-check/release-check.test.mjs
// The mock answers `gh api <path> [--jq <filter>]` from a table of paths: a path that is not in
// the table fails like a 404, and a filter is applied with jq, as gh applies it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const script = new URL('./release-check.sh', import.meta.url).pathname;
const REPO = 'o/r';
const MERGE = 'a'.repeat(64);
const HEAD = 'b'.repeat(64);

const mockGh = `#!/bin/sh
[ "$1" = api ] || exit 2
key=$(printf '%s' "$2" | tr '/.' '__')
file="$FIXTURES/$key.json"
[ -f "$file" ] || { echo "gh: Not Found (HTTP 404)" >&2; exit 1; }
if [ "$3" = --jq ]; then jq -r "$4" "$file"; else cat "$file"; fi
`;

function run(tag, paths) {
  const dir = mkdtempSync(join(tmpdir(), 'release-check-'));
  try {
    writeFileSync(join(dir, 'gh'), mockGh);
    chmodSync(join(dir, 'gh'), 0o755);
    for (const [path, body] of Object.entries(paths)) {
      writeFileSync(join(dir, path.replace(/[/.]/g, '_') + '.json'), JSON.stringify(body));
    }
    const r = spawnSync('sh', [script], {
      env: { PATH: `${dir}:${process.env.PATH}`, FIXTURES: dir, TAG: tag, REPO, GH_TOKEN: 'x' },
      encoding: 'utf8',
    });
    return { code: r.status, out: r.stdout + r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const branch = { name: 'main' };
const pr = (number, merge, base) => ({ number, merge_commit_sha: merge, base: { ref: base } });

test('the merge commit of a pull request into main passes', () => {
  const r = run('v0.42.0', {
    [`repos/${REPO}/commits/v0.42.0`]: { sha: MERGE },
    [`repos/${REPO}/branches/main`]: branch,
    [`repos/${REPO}/commits/${MERGE}/pulls`]: [pr(7, MERGE, 'main')],
    [`repos/${REPO}/compare/main...${MERGE}`]: { status: 'behind' },
  });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /v0\.42\.0 is the merge commit of pull request #7 into main\./);
});

test('the merge commit at the tip of main (identical) passes', () => {
  const r = run('v0.42.0', {
    [`repos/${REPO}/commits/v0.42.0`]: { sha: MERGE },
    [`repos/${REPO}/branches/main`]: branch,
    [`repos/${REPO}/commits/${MERGE}/pulls`]: [pr(7, MERGE, 'main')],
    [`repos/${REPO}/compare/main...${MERGE}`]: { status: 'identical' },
  });
  assert.equal(r.code, 0, r.out);
});

test('the head commit of a merged pull request fails, though it is in the history of main', () => {
  const r = run('v0.42.0', {
    [`repos/${REPO}/commits/v0.42.0`]: { sha: HEAD },
    [`repos/${REPO}/branches/main`]: branch,
    [`repos/${REPO}/commits/${HEAD}/pulls`]: [pr(7, MERGE, 'main')],
    [`repos/${REPO}/compare/main...${HEAD}`]: { status: 'behind' },
  });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /is not the merge commit of a pull request into main or main_v0\. Nothing is released\./);
});

test('a commit on an unmerged branch (diverged) fails', () => {
  const r = run('v0.42.0', {
    [`repos/${REPO}/commits/v0.42.0`]: { sha: HEAD },
    [`repos/${REPO}/branches/main`]: branch,
    [`repos/${REPO}/commits/${HEAD}/pulls`]: [],
    [`repos/${REPO}/compare/main...${HEAD}`]: { status: 'diverged' },
  });
  assert.equal(r.code, 1, r.out);
});

test('the merge commit of a pull request into another branch fails', () => {
  const r = run('v0.42.0', {
    [`repos/${REPO}/commits/v0.42.0`]: { sha: MERGE },
    [`repos/${REPO}/branches/main`]: branch,
    [`repos/${REPO}/commits/${MERGE}/pulls`]: [pr(7, MERGE, '0.x-releases')],
    [`repos/${REPO}/compare/main...${MERGE}`]: { status: 'diverged' },
  });
  assert.equal(r.code, 1, r.out);
});

test('a merge commit claimed by a pull request but not in the history of main fails', () => {
  const r = run('v0.42.0', {
    [`repos/${REPO}/commits/v0.42.0`]: { sha: MERGE },
    [`repos/${REPO}/branches/main`]: branch,
    [`repos/${REPO}/commits/${MERGE}/pulls`]: [pr(7, MERGE, 'main')],
    [`repos/${REPO}/compare/main...${MERGE}`]: { status: 'diverged' },
  });
  assert.equal(r.code, 1, r.out);
});

test('the merge commit of a pull request into main_vMAJOR passes for a tag vMAJOR.x.y', () => {
  const r = run('v1.2.3', {
    [`repos/${REPO}/commits/v1.2.3`]: { sha: MERGE },
    [`repos/${REPO}/branches/main`]: branch,
    [`repos/${REPO}/branches/main_v1`]: { name: 'main_v1' },
    [`repos/${REPO}/commits/${MERGE}/pulls`]: [pr(9, MERGE, 'main_v1')],
    [`repos/${REPO}/compare/main_v1...${MERGE}`]: { status: 'behind' },
  });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /pull request #9 into main_v1\./);
});

test('a merge into main_v1 does not release a tag of another major', () => {
  const r = run('v2.0.0', {
    [`repos/${REPO}/commits/v2.0.0`]: { sha: MERGE },
    [`repos/${REPO}/branches/main`]: branch,
    [`repos/${REPO}/branches/main_v1`]: { name: 'main_v1' },
    [`repos/${REPO}/commits/${MERGE}/pulls`]: [pr(9, MERGE, 'main_v1')],
    [`repos/${REPO}/compare/main...${MERGE}`]: { status: 'diverged' },
  });
  assert.equal(r.code, 1, r.out);
});

test('a tag that does not resolve fails and releases nothing', () => {
  const r = run('v9.9.9', { [`repos/${REPO}/branches/main`]: branch });
  assert.notEqual(r.code, 0, r.out);
});

test('the script is valid POSIX sh', () => {
  execFileSync('sh', ['-n', script]);
});
