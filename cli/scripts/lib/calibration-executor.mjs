/**
 * The part of an `eval:ablation` executor that does not depend on which model answers (XSPEC-500 R2).
 *
 * An executor is `{ run(ctx) }` (see `skill-ablation-eval.mjs`). For the calibration questions every executor does the
 * same things around the one step that differs, asking the model:
 *
 *   1. put the code the question is about into `ctx.workdir` (`pinnedRepoWorkspace`),
 *   2. ask the model the question with that folder as its workspace,
 *   3. write what it answered to `<workdir>/answer.txt`, which is where the verifier of the question set reads it.
 *
 * `createAnswerFileExecutor` does 1 and 3 and takes step 2 as a function, `ask`. This file contains NO model call: the
 * real `ask` (for example one that starts `claude -p`) is not written, because nothing is known about the shape of such
 * a call's output until it has been run once, and that run costs money and needs the user's approval. A stub `ask`
 * (`cli/tests/fixtures/calibration/pydantic-26693b2a/stub-executor.mjs`) stands in for it in tests.
 *
 * What a real `ask` must do:
 *   - receive `{ prompt, model, workdir, taskId, rep, timeoutSeconds, skill }`;
 *   - return `{ text, tokens?, timedOut? }`: `text` is the model's final answer as a string (an empty string is a real,
 *     failing answer), `tokens` the usage if it can be read, `timedOut: true` when it hit the time limit;
 *   - THROW when the environment broke (no network, the CLI is missing, a login expired, output that cannot be read).
 *     `eval:ablation` records a throw as "undeterminable", and `uds calibrate` then refuses to label the model: a broken
 *     run must never be scored as a wrong answer.
 */

import { spawnSync } from 'child_process';
import { writeFileSync } from 'fs';
import { join } from 'path';

/** The file the answer is written to; the verifier of the question set reads exactly this name. */
export const ANSWER_FILE = 'answer.txt';

/**
 * @param {Object} args
 * @param {(call: object) => Promise<{ text: string, tokens?: number, timedOut?: boolean }>} args.ask - asks the model
 * @param {((workdir: string) => Promise<void>|void)|null} [args.prepareWorkspace] - fills the workspace before the question
 */
export function createAnswerFileExecutor({ ask, prepareWorkspace = null }) {
  if (typeof ask !== 'function') throw new Error('createAnswerFileExecutor needs an ask(call) function');
  return {
    async run(ctx) {
      if (prepareWorkspace) await prepareWorkspace(ctx.workdir);
      const started = performance.now();
      const answer = await ask({
        prompt: ctx.prompt,
        model: ctx.model,
        workdir: ctx.workdir,
        taskId: ctx.taskId,
        rep: ctx.rep,
        timeoutSeconds: ctx.timeoutSeconds,
        skill: ctx.skill,
      });
      if (!answer || typeof answer.text !== 'string') {
        throw new Error(`ask() must return { text: string }, it returned ${JSON.stringify(answer)}`);
      }
      writeFileSync(join(ctx.workdir, ANSWER_FILE), answer.text); // wire:answer-file-written
      return {
        tokens: Number.isFinite(answer.tokens) ? answer.tokens : undefined,
        seconds: Math.round(performance.now() - started) / 1000,
        timedOut: answer.timedOut === true,
      };
    },
  };
}

/**
 * A `prepareWorkspace` that extracts `paths` of a git checkout at exactly `commit` into the workspace. A checkout at any
 * other commit is refused: key facts read from another version of the code would fail correct answers.
 *
 * @param {Object} args
 * @param {string} args.repoDir - a checkout of the library the questions are about
 * @param {string} args.commit - the full commit hash the questions are pinned to
 * @param {string[]} [args.paths] - what to extract (default `['pydantic']`, the package directory)
 */
export function pinnedRepoWorkspace({ repoDir, commit, paths = ['pydantic'] }) {
  return (workdir) => {
    const head = spawnSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
    if (head.error || head.status !== 0) throw new Error(`cannot read the commit of ${repoDir}: ${head.error?.message ?? head.stderr.trim()}`);
    if (head.stdout.trim() !== commit) throw new Error(`${repoDir} is at ${head.stdout.trim()}, the questions are pinned to ${commit}`);
    // core.autocrlf=false: the bytes of the commit, not CRLF from a Windows git's system config.
    const archive = spawnSync('git', ['-C', repoDir, '-c', 'core.autocrlf=false', 'archive', '--format=tar', commit, '--', ...paths], { maxBuffer: 256 * 1024 * 1024 });
    if (archive.error || archive.status !== 0) throw new Error(`git archive failed: ${archive.error?.message ?? String(archive.stderr).trim()}`);
    const extract = spawnSync('tar', ['-x', '-C', workdir], { input: archive.stdout });
    if (extract.error || extract.status !== 0) throw new Error(`tar could not extract the archive: ${extract.error?.message ?? String(extract.stderr).trim()}`);
  };
}
