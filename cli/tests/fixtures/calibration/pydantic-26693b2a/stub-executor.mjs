/**
 * A stand-in executor for tests: it calls no model. The "model" is a file of canned answers.
 *
 *   UDS_STUB_ANSWERS = path of a JSON file { "<model name>": { "<task id>": "<the answer text>" } }
 *   UDS_STUB_LOG     = (optional) path to append one line per call: what the stub was asked
 *
 * It uses the same shell as a real executor (`createAnswerFileExecutor`), so what the tests exercise is the real
 * path: the answer is written to answer.txt and the verifier of the question set reads it from there. A model or task
 * that has no canned answer makes the stub throw, which is recorded as "undeterminable" (the environment broke).
 */

import { appendFileSync, readFileSync } from 'fs';
import { createAnswerFileExecutor } from '../../../../scripts/lib/calibration-executor.mjs';

export function createExecutor() {
  return createAnswerFileExecutor({
    async ask({ prompt, model, taskId, rep }) {
      if (process.env.UDS_STUB_LOG) appendFileSync(process.env.UDS_STUB_LOG, `${JSON.stringify({ model, taskId, rep, prompt })}\n`);
      const text = JSON.parse(readFileSync(process.env.UDS_STUB_ANSWERS, 'utf8'))[model]?.[taskId];
      if (typeof text !== 'string') throw new Error(`the stub has no canned answer for ${model} / ${taskId}`);
      return { text, tokens: 100 };
    },
  });
}
