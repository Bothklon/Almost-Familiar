import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CLOUD_CONFIG } from '../src/cloud/cloudConfig.js';
import {
  AUTH_STORAGE_KEY, createCloudAutoSyncController, decideSaveConflict, encodeCloudSaveCode,
  isCloudConfigured, parseCloudSaveCode
} from '../src/cloud/cloudSave.js';
import { createInitialState } from '../src/core/state.js';
import { ENDING, PHASE } from '../src/core/constants.js';

const roster = JSON.parse(fs.readFileSync(new URL('../data/roster_th.json', import.meta.url), 'utf8'));

test('Cloud Save config isolates Almost Familiar under Bothklon-cloud', () => {
  assert.equal(CLOUD_CONFIG.gameId, 'almost-familiar');
  assert.equal(AUTH_STORAGE_KEY, 'bothklon_auth_v1');
  assert.equal(isCloudConfigured(), true);
});

test('encodeCloudSaveCode and parseCloudSaveCode roundtrip state and tapeMeta', () => {
  const st = createInitialState(roster, 77);
  st.night = 6;
  st.resumePhase = PHASE.NIGHT_BRIEFING;
  st.endingsSeen = [ENDING.SURVIVED];
  const tapeMeta = { runNumber: 2, cracked: false, lastEnding: ENDING.SURVIVED };
  const code = encodeCloudSaveCode(st, tapeMeta);
  assert.ok(code && code.startsWith('AF1.'));
  const parsed = parseCloudSaveCode(code);
  assert.equal(parsed.rawState.night, 6);
  assert.deepEqual(parsed.rawState.endingsSeen, [ENDING.SURVIVED]);
  assert.equal(parsed.tapeMeta.runNumber, 2);
});

test('decideSaveConflict detects cloud_empty, fresh local -> use_cloud, and progress conflict -> choose', () => {
  const fresh = createInitialState(roster, 1);
  assert.equal(decideSaveConflict(fresh, null).status, 'cloud_empty');

  const cloudRec = { save_code: 'AF1.{}', save_week: 5, save_year: 2, dorm_name: 'คืนที่ 5 · ฉากจบ 1/5', cash: 1 };
  assert.equal(decideSaveConflict(fresh, cloudRec).recommended, 'use_cloud');

  const progressed = createInitialState(roster, 2);
  progressed.night = 3;
  progressed.resumePhase = PHASE.NIGHT_BRIEFING;
  assert.equal(decideSaveConflict(progressed, cloudRec).recommended, 'choose');
});

test('createCloudAutoSyncController enforces arming and throttling', () => {
  let now = 100000;
  const ctrl = createCloudAutoSyncController({ nowFn: () => now, nightIntervalMs: 45000, manualIntervalMs: 10000 });
  assert.equal(ctrl.canUpload('night_end').allowed, false);
  ctrl.arm();
  assert.equal(ctrl.canUpload('night_end').allowed, true);
  ctrl.beginUpload();
  assert.equal(ctrl.canUpload('manual').allowed, false);
  ctrl.finishUpload(true);
  assert.equal(ctrl.canUpload('manual').allowed, false);
  now += 11000;
  assert.equal(ctrl.canUpload('manual').allowed, true);
  assert.equal(ctrl.canUpload('night_end').allowed, false);
  now += 40000;
  assert.equal(ctrl.canUpload('night_end').allowed, true);
});

test('PWA assets: sw.js, manifest.json, and all 4 PNG icons exist', () => {
  assert.ok(fs.existsSync(new URL('../sw.js', import.meta.url)));
  const manifest = JSON.parse(fs.readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.ok(manifest.icons.some((i) => i.sizes === '192x192' && i.type === 'image/png'));
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));
  for (const name of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon-180.png']) {
    assert.ok(fs.existsSync(new URL(`../assets/icons/${name}`, import.meta.url)), name);
  }
});
