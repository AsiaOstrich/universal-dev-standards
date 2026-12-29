/**
 * Did someone other than the author approve this pull request? Asked of GitHub, never of a file in the change:
 * an author can write "approved" in a file, and cannot write a review by somebody else.
 *
 * Three answers. "unknown" is not "no" and is never shown as "yes".
 */

import { readFileSync } from 'fs';

const PAGE = 100;
const MAX_PAGES = 10;
/** On a public repository anyone at all can press Approve; only these have a standing in the project. */
const STANDING = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);

/** The pull request a GitHub Actions run is about, or null. */
export function pullRequestFromEnv(env = process.env) {
  if (!env.GITHUB_EVENT_PATH || !env.GITHUB_REPOSITORY) return null;
  let event;
  try {
    event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf-8'));
  } catch {
    return null;
  }
  const pr = event?.pull_request;
  if (!pr?.number || !pr.base?.sha || !pr.head?.sha) return null;
  return { repo: env.GITHUB_REPOSITORY, number: pr.number, base: pr.base.sha, head: pr.head.sha, author: pr.user?.login || '' };
}

/**
 * Judge the reviews. Pure.
 * @returns {{ state: 'approved'|'not-approved', by: string[], why: string|null }}
 *   why: 'none' | 'author' | 'stale' | 'standing' | 'bot' — the nearest miss, so the reader knows what to do.
 */
export function judgeReviews({ reviews, authors, head }) {
  const mine = new Set(authors.filter(Boolean).map((a) => a.toLowerCase()));
  const latest = new Map();
  for (const r of reviews) {
    if (['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'].includes(r.state) && r.user?.login) latest.set(r.user.login, r);
  }
  const by = [];
  const misses = new Set();
  for (const [login, r] of latest) {
    if (r.state !== 'APPROVED') continue;
    if (mine.has(login.toLowerCase())) misses.add('author');
    else if (r.user.type === 'Bot') misses.add('bot');
    else if (!STANDING.has(r.author_association)) misses.add('standing');
    else if (r.commit_id !== head) misses.add('stale');
    else by.push(login);
  }
  if (by.length > 0) return { state: 'approved', by, why: null };
  return { state: 'not-approved', by: [], why: ['stale', 'standing', 'author', 'bot'].find((w) => misses.has(w)) || 'none' };
}

/** @returns {Promise<{ state: 'approved'|'not-approved'|'unknown', by: string[], why: string|null, error?: string }>} */
export async function readApproval(pr, env = process.env) {
  const unknown = (error) => ({ state: 'unknown', by: [], why: null, error });
  const token = env.GITHUB_TOKEN || env.GH_TOKEN;
  if (!token) return unknown('no GITHUB_TOKEN in the environment');
  const api = (env.GITHUB_API_URL || 'https://api.github.com').replace(/\/$/, '');
  const list = async (what) => {
    const all = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await fetch(`${api}/repos/${pr.repo}/pulls/${pr.number}/${what}?per_page=${PAGE}&page=${page}`, {
        headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'user-agent': 'universal-dev-standards' },
        signal: AbortSignal.timeout(15000)
      });
      if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${what}`);
      const rows = await res.json();
      if (!Array.isArray(rows)) throw new Error(`GitHub's answer for ${what} is not a list`);
      all.push(...rows);
      if (rows.length < PAGE) return all;
    }
    throw new Error(`more than ${PAGE * MAX_PAGES} ${what}`);
  };
  try {
    const [reviews, commits] = await Promise.all([list('reviews'), list('commits')]);
    return judgeReviews({ reviews, authors: [pr.author, ...commits.flatMap((c) => [c.author?.login, c.committer?.login])], head: pr.head });
  } catch (e) {
    return unknown(String(e?.cause?.code || e?.message || e));
  }
}
