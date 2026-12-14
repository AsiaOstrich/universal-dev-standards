// dev-platform#514 — 遙測上傳必須真的送達，而不是只被替身呼叫。
//
// 背景：telemetry-uploader.js 曾動態 import 舊名 @asiaostrich/telemetry-client，
// 該套件從未列在 cli/package.json，npm 安裝後 import 必失敗，錯誤被 catch 吞掉，
// 選擇開啟遙測的使用者什麼都沒送出。既有 telemetry-uploader.test.js 全用注入的
// mock uploader，所以這個缺陷全綠地通過了。
//
// 本檔不注入 uploader：走 hook wrapper 的 uploadTelemetry()（目前最接近產品入口的
// 匯出函式），讓真的 SDK 對本機假 HTTP 伺服器發請求，再讀回伺服器收到的內容。
// 每個測試自己建立自己的 config 與伺服器，可單獨執行。

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import http from 'node:http';
import { mkdirSync, writeFileSync, copyFileSync, rmSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { builtinModules } from 'node:module';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { uploadTelemetry } from '../../../../scripts/hooks/telemetry-wrapper.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const UPLOADER_SRC = join(HERE, '..', '..', '..', 'src', 'utils', 'telemetry-uploader.js');

const ENTRY = { standard_id: 'commit-message', hook_type: 'pre-commit', exitCode: 0, duration_ms: 85 };

function startFakeServer() {
  const received = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      received.push({
        method: req.method,
        url: req.url,
        apiKey: req.headers['x-api-key'],
        body: JSON.parse(body),
      });
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{"ok":true}');
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ received, server, url: `http://127.0.0.1:${server.address().port}/api/v1/ingest/telemetry` });
    });
  });
}

function writeOptInConfig(projectDir, serverUrl) {
  mkdirSync(join(projectDir, '.uds'), { recursive: true });
  writeFileSync(
    join(projectDir, '.uds', 'config.json'),
    JSON.stringify({ telemetryUpload: true, telemetryServer: serverUrl, telemetryApiKey: 'test-key-123' })
  );
}

describe('dev-platform#514: 遙測上傳端到端（真的 SDK → 本機假伺服器）', () => {
  let projectDir;
  let fake;

  beforeEach(async () => {
    projectDir = mkdtempSync(join(tmpdir(), 'uds-telemetry-delivery-'));
    fake = await startFakeServer();
  });

  afterEach(async () => {
    await new Promise((resolve) => fake.server.close(resolve));
    rmSync(projectDir, { recursive: true, force: true });
  });

  it('opt-in 後 uploadTelemetry 讓假伺服器收到一筆正確的上傳', async () => {
    writeOptInConfig(projectDir, fake.url);

    await uploadTelemetry(projectDir, ENTRY);

    expect(fake.received).toHaveLength(1);
    const [req] = fake.received;
    expect(req.method).toBe('POST');
    expect(req.url).toBe('/api/v1/ingest/telemetry');
    expect(req.apiKey).toBe('test-key-123');
    expect(req.body).toMatchObject({
      project: 'uds',
      event_type: 'pre-commit',
      standard_id: 'commit-message',
      pass: true,
      duration_ms: 85,
    });
    expect(req.body.user_id).toMatch(/^[0-9a-f]{16}$/);
  });

  it('沒有 opt-in 時假伺服器一筆都收不到', async () => {
    mkdirSync(join(projectDir, '.uds'), { recursive: true });
    writeFileSync(
      join(projectDir, '.uds', 'config.json'),
      JSON.stringify({ telemetryUpload: false, telemetryServer: fake.url, telemetryApiKey: 'test-key-123' })
    );

    await uploadTelemetry(projectDir, ENTRY);

    expect(fake.received).toHaveLength(0);
  });

  it('uploader 引用的每個外部套件都已列在 cli/package.json 的 dependencies', () => {
    // 為什麼需要這支：repo 根目錄 node_modules 曾裝著舊名 SDK，開發環境裡 import 舊名也能成功，
    // 上面那支端到端測試因此抓不到「發布到 npm 的 cli 沒列相依」。這支不依賴 node_modules 長什麼樣。
    const source = readFileSync(UPLOADER_SRC, 'utf-8');
    const pkg = JSON.parse(readFileSync(join(HERE, '..', '..', '..', 'package.json'), 'utf-8'));
    const specifiers = [...source.matchAll(/\b(?:import\s*\(\s*|from\s+)['"]([^'"]+)['"]/g)].map((m) => m[1]);
    const external = specifiers.filter((spec) => !spec.startsWith('.') && !spec.startsWith('node:') && !builtinModules.includes(spec));

    expect(external).toContain('asiaostrich-telemetry-client');
    for (const spec of external) {
      const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
      expect(Object.keys(pkg.dependencies ?? {}), `${name} 未列在 cli/package.json dependencies`).toContain(name);
    }
  });

  it('SDK 載入不到時：不送出、不丟錯，並在 stderr 印出明確警告', () => {
    // 把 uploader 複製到沒有 node_modules 的暫存目錄，用真的 Node 解析（不經 vite）執行，
    // 模擬「npm 安裝後找不到 SDK」。
    const isolatedDir = mkdtempSync(join(tmpdir(), 'uds-telemetry-nosdk-'));
    try {
      const isolatedCopy = join(isolatedDir, 'telemetry-uploader.js');
      copyFileSync(UPLOADER_SRC, isolatedCopy);
      writeOptInConfig(projectDir, fake.url);
      const driver = [
        'const m = await import(process.env.UPLOADER_URL);',
        `await m.uploadHookTelemetry(process.env.PROJECT_DIR, ${JSON.stringify(ENTRY)});`,
        "console.log('returned-normally');",
      ].join('\n');

      const result = spawnSync(process.execPath, ['--input-type=module', '-e', driver], {
        cwd: isolatedDir,
        encoding: 'utf-8',
        env: { ...process.env, NODE_PATH: '', UPLOADER_URL: pathToFileURL(isolatedCopy).href, PROJECT_DIR: projectDir },
      });

      expect(result.status).toBe(0);
      expect(result.stdout).toContain('returned-normally');
      expect(result.stderr).toContain('telemetry upload is enabled');
      expect(result.stderr).toContain('asiaostrich-telemetry-client');
      expect(fake.received).toHaveLength(0);
    } finally {
      rmSync(isolatedDir, { recursive: true, force: true });
    }
  });
});
