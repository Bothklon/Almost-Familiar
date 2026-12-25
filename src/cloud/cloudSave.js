/**
 * Supabase Cloud Save Client สำหรับ Almost Familiar (Pure Vanilla JS + native fetch)
 * - Zero external SDK / CDN dependencies (offline-first, no-build, PlayDeck-safe)
 * - ใช้ตาราง `game_saves` ร่วมกับ Bothklon-cloud แยกเกมด้วย `game_id = 'almost-familiar'`
 * - ใช้คีย์เซสชัน `bothklon_auth_v1` ร่วมกับเกมหอนี้มีเรื่อง (ล็อกอินครั้งเดียวใช้ได้ทั้งสองเกม)
 */

import { CLOUD_CONFIG } from './cloudConfig.js';
import { serializeState } from '../core/storage.js';

export const AUTH_STORAGE_KEY = 'bothklon_auth_v1';
export const CLOUD_TIMEOUT_MS = 9000;
export const KEEPALIVE_MAX_BYTES = 60000;
export const AUTO_SYNC_NIGHT_INTERVAL_MS = 45000;
export const AUTO_SYNC_HIDE_INTERVAL_MS = 30000;
export const MANUAL_SYNC_INTERVAL_MS = 10000;
export const CLOUD_NOT_CONFIGURED_MSG = 'ยังไม่เปิดเชื่อมต่อเซิร์ฟเวอร์เซฟออนไลน์ เล่นและบันทึกในเครื่องได้ตามปกติ';

function getSafeStorage(customStorage) {
  if (customStorage && typeof customStorage.getItem === 'function' && typeof customStorage.setItem === 'function') {
    return customStorage;
  }
  try {
    if (typeof localStorage !== 'undefined' && localStorage && typeof localStorage.getItem === 'function') {
      return localStorage;
    }
  } catch {}
  return null;
}

function getFetchImpl(customFetch) {
  if (typeof customFetch === 'function') return customFetch;
  if (typeof fetch === 'function') return fetch;
  return null;
}

function resolveConfig(overrideConfig) {
  const runtimeOverride = (typeof globalThis !== 'undefined' && globalThis.__AF_CLOUD_CONFIG_OVERRIDE__ && typeof globalThis.__AF_CLOUD_CONFIG_OVERRIDE__ === 'object')
    ? globalThis.__AF_CLOUD_CONFIG_OVERRIDE__
    : null;
  const src = (overrideConfig && typeof overrideConfig === 'object') ? overrideConfig : runtimeOverride;
  if (!src) return CLOUD_CONFIG;
  return {
    url: typeof src.url === 'string' ? src.url : CLOUD_CONFIG.url,
    publishableKey: typeof src.publishableKey === 'string' ? src.publishableKey : CLOUD_CONFIG.publishableKey,
    gameId: typeof src.gameId === 'string' && src.gameId ? src.gameId : CLOUD_CONFIG.gameId,
    appVersion: typeof src.appVersion === 'string' && src.appVersion ? src.appVersion : CLOUD_CONFIG.appVersion,
    maxSaveChars: Number.isFinite(Number(src.maxSaveChars)) && Number(src.maxSaveChars) > 0
      ? Math.floor(Number(src.maxSaveChars))
      : CLOUD_CONFIG.maxSaveChars,
  };
}

function normalizeBaseUrl(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function isCloudConfigured(overrideConfig = null) {
  const cfg = resolveConfig(overrideConfig);
  const base = normalizeBaseUrl(cfg.url);
  const key = String(cfg.publishableKey || '').trim();
  return Boolean(base && /^https?:\/\//i.test(base) && key);
}

/** สรุปข้อมูลเซฟสั้นๆ สำหรับเปรียบเทียบ Local vs Cloud และเก็บลงคอลัมน์ของตาราง game_saves */
export function buildSavePreviewMeta(state, tapeMeta = null) {
  const night = Math.max(0, Math.floor(Number(state?.night) || 0));
  const endingsCount = Array.isArray(state?.endingsSeen) ? state.endingsSeen.length : 0;
  const runNumber = Math.max(1, Math.floor(Number(tapeMeta?.runNumber) || 1));
  const bestEndless = Math.max(0, Math.floor(Number(state?.bestEndlessNight) || 0));
  const label = night > 0
    ? `คืนที่ ${night} · ฉากจบ ${endingsCount}/5`
    : (state?.tutorialDone ? `ผ่านคืน 0 · ฉากจบ ${endingsCount}/5` : 'ยังไม่เริ่มกะ');
  return {
    label,
    night,
    endingsCount,
    runNumber,
    bestEndless,
    saveYear: runNumber,
    saveWeek: Math.max(1, night),
    dormName: label,
    cash: endingsCount,
    version: CLOUD_CONFIG.appVersion,
  };
}

export function isFreshLocalSave(state) {
  if (!state || typeof state !== 'object') return true;
  const night = Math.max(0, Math.floor(Number(state.night) || 0));
  const endings = Array.isArray(state.endingsSeen) ? state.endingsSeen.length : 0;
  return !state.resumePhase && !state.tutorialDone && !state.campaignCleared && night === 0 && endings === 0;
}

export function decideSaveConflict(localState, cloudRecord, tapeMeta = null) {
  const localMeta = buildSavePreviewMeta(localState, tapeMeta);
  if (!cloudRecord || typeof cloudRecord !== 'object' || !cloudRecord.save_code) {
    return {
      status: 'cloud_empty',
      recommended: 'upload_local',
      localMeta,
      cloudMeta: null,
    };
  }
  const cloudMeta = {
    label: String(cloudRecord.dorm_name || `คืนที่ ${Math.max(1, Number(cloudRecord.save_week) || 1)}`),
    night: Math.max(0, Math.floor(Number(cloudRecord.save_week) || 0)),
    runNumber: Math.max(1, Math.floor(Number(cloudRecord.save_year) || 1)),
    endingsCount: Math.max(0, Math.floor(Number(cloudRecord.cash) || 0)),
    version: String(cloudRecord.app_version || ''),
    updatedAt: typeof cloudRecord.updated_at === 'string' ? cloudRecord.updated_at : '',
  };
  const freshLocal = isFreshLocalSave(localState);
  return {
    status: 'conflict',
    recommended: freshLocal ? 'use_cloud' : 'choose',
    localMeta,
    cloudMeta,
  };
}

/** ถอดรหัส save_code จากคลาวด์กลับเป็นอ็อบเจกต์เซฟดิบ (รองรับทั้ง JSON ตรงและรูปแบบ AF1.) */
export function parseCloudSaveCode(saveCode) {
  if (typeof saveCode !== 'string' || !saveCode.trim()) return null;
  const raw = saveCode.trim();
  const jsonStr = raw.startsWith('AF1.') ? raw.slice(4) : raw;
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object') return null;
    // รองรับทั้งรูปแบบห่อ { state, tapeMeta } และรูปแบบ state ตรงๆ
    if (parsed.state && typeof parsed.state === 'object') {
      return { rawState: parsed.state, tapeMeta: parsed.tapeMeta ?? null };
    }
    return { rawState: parsed, tapeMeta: null };
  } catch {
    return null;
  }
}

export function encodeCloudSaveCode(state, tapeMeta = null) {
  const serialized = serializeState(state);
  if (!serialized) return null;
  try {
    const stateObj = JSON.parse(serialized);
    return `AF1.${JSON.stringify({ state: stateObj, tapeMeta: tapeMeta || null })}`;
  } catch {
    return null;
  }
}

export function translateCloudError(rawMsg = '', status = 0) {
  const s = String(rawMsg || '').toLowerCase();
  if (s.includes('not_configured') || s.includes('not configured')) return CLOUD_NOT_CONFIGURED_MSG;
  if (s.includes('save_too_large') || s.includes('max_save_chars')) {
    return 'ข้อมูลเซฟมีขนาดใหญ่เกินกำหนด ยังอัปขึ้นคลาวด์ไม่ได้';
  }
  if (s.includes('abort') || s.includes('timeout') || s.includes('timed out')) {
    return 'เชื่อมต่อเซิร์ฟเวอร์นานเกินกำหนด กรุณาลองใหม่ (เซฟในเครื่องยังปลอดภัย)';
  }
  if (s.includes('invalid login') || s.includes('invalid_credentials') || s.includes('invalid_grant')) {
    return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบแล้วลองใหม่';
  }
  if (s.includes('email not confirmed') || s.includes('email_not_confirmed')) {
    return 'ยังไม่ได้ยืนยันอีเมล กรุณาเปิดกล่องจดหมายเพื่อกดลิงก์ยืนยันก่อนเข้าสู่ระบบ';
  }
  if (s.includes('user already registered') || s.includes('already been registered') || s.includes('already exists') || s.includes('user_already_exists')) {
    return 'อีเมลนี้สมัครใช้งานไว้แล้ว กรุณากดเข้าสู่ระบบหรือกดลืมรหัสผ่าน';
  }
  if (s.includes('password should be at least') || s.includes('weak_password') || s.includes('at least 6')) {
    return 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
  }
  if (s.includes('unable to validate email') || s.includes('invalid email') || s.includes('email_address_invalid')) {
    return 'รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง';
  }
  if (s.includes('rate limit') || status === 429) {
    return 'ส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่';
  }
  if (status === 401 || s.includes('jwt expired') || s.includes('session_expired')) {
    return 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง';
  }
  if (s.includes('failed to fetch') || s.includes('network') || s.includes('offline') || s.includes('load failed')) {
    return 'เชื่อมต่อเน็ตไม่ได้ชั่วคราว ระบบยังบันทึกเซฟในเครื่องให้ตามปกติ';
  }
  if (status >= 500) {
    return 'เซิร์ฟเวอร์ขัดข้องชั่วคราว ระบบยังบันทึกเซฟในเครื่องให้ตามปกติ';
  }
  return 'เชื่อมต่อเซฟออนไลน์ไม่ได้ในขณะนี้ ระบบยังบันทึกเซฟในเครื่องให้ตามปกติ';
}

export function loadAuthSession(customStorage = null) {
  const store = getSafeStorage(customStorage);
  if (!store) return null;
  try {
    const raw = store.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const accessToken = typeof parsed.accessToken === 'string' ? parsed.accessToken : '';
    const refreshToken = typeof parsed.refreshToken === 'string' ? parsed.refreshToken : '';
    const userId = typeof parsed.userId === 'string' ? parsed.userId : '';
    if (!accessToken || !userId) return null;
    return {
      accessToken,
      refreshToken,
      userId,
      email: typeof parsed.email === 'string' ? parsed.email : '',
      expiresAt: Number.isFinite(Number(parsed.expiresAt)) ? Number(parsed.expiresAt) : 0,
    };
  } catch {
    return null;
  }
}

export function saveAuthSession(session, customStorage = null) {
  const store = getSafeStorage(customStorage);
  if (!store || !session || typeof session !== 'object') return false;
  try {
    store.setItem(AUTH_STORAGE_KEY, JSON.stringify({
      accessToken: String(session.accessToken || ''),
      refreshToken: String(session.refreshToken || ''),
      userId: String(session.userId || ''),
      email: String(session.email || ''),
      expiresAt: Number.isFinite(Number(session.expiresAt)) ? Number(session.expiresAt) : 0,
    }));
    return true;
  } catch {
    return false;
  }
}

export function clearAuthSession(customStorage = null) {
  const store = getSafeStorage(customStorage);
  if (!store) return;
  try { store.removeItem(AUTH_STORAGE_KEY); } catch {}
}

function parseSessionPayload(data, fallbackEmail = '', nowMs = Date.now()) {
  const src = data?.session && typeof data.session === 'object' ? data.session : data;
  const accessToken = typeof src?.access_token === 'string' ? src.access_token : '';
  const refreshToken = typeof src?.refresh_token === 'string' ? src.refresh_token : '';
  const userObj = src?.user || data?.user || null;
  const userId = typeof userObj?.id === 'string' ? userObj.id : '';
  if (!accessToken || !userId) return null;
  let expiresAt = nowMs + 3600 * 1000;
  if (Number.isFinite(Number(src?.expires_at)) && Number(src.expires_at) > 0) {
    const rawExp = Number(src.expires_at);
    expiresAt = rawExp > 1e12 ? rawExp : rawExp * 1000;
  } else if (Number.isFinite(Number(src?.expires_in)) && Number(src.expires_in) > 0) {
    expiresAt = nowMs + Number(src.expires_in) * 1000;
  }
  return {
    accessToken,
    refreshToken,
    userId,
    email: typeof userObj?.email === 'string' ? userObj.email : String(fallbackEmail || ''),
    expiresAt,
  };
}

async function fetchJsonWithTimeout(url, init = {}, opts = {}) {
  const fetchImpl = getFetchImpl(opts.fetchImpl);
  if (!fetchImpl) {
    return { ok: false, status: 0, data: null, errorCode: 'NETWORK', errorMessage: 'network unavailable' };
  }
  const timeoutMs = Number.isFinite(Number(opts.timeoutMs)) && Number(opts.timeoutMs) > 0
    ? Number(opts.timeoutMs)
    : CLOUD_TIMEOUT_MS;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timer = null;
  try {
    if (controller) timer = setTimeout(() => { try { controller.abort(); } catch {} }, timeoutMs);
    const fetchOpts = { ...init };
    if (controller && !fetchOpts.keepalive) fetchOpts.signal = controller.signal;
    const res = await fetchImpl(url, fetchOpts);
    const status = Number(res?.status || 0);
    let data = null;
    let rawText = '';
    try {
      rawText = typeof res?.text === 'function' ? await res.text() : '';
      if (rawText) { try { data = JSON.parse(rawText); } catch { data = null; } }
    } catch { data = null; }
    if (res?.ok) return { ok: true, status, data };
    const errRaw = data?.error_description || data?.msg || data?.message || data?.error || rawText || `HTTP ${status}`;
    return { ok: false, status, data, errorCode: data?.error_code || data?.code || `HTTP_${status}`, errorMessage: String(errRaw) };
  } catch (err) {
    const name = String(err?.name || '');
    const msg = name === 'AbortError' ? 'timeout' : String(err?.message || 'network error');
    return { ok: false, status: 0, data: null, errorCode: name === 'AbortError' ? 'TIMEOUT' : 'NETWORK', errorMessage: msg };
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

function validateEmailPassword(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง' };
  }
  if (cleanPass.length < 6) {
    return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' };
  }
  return { ok: true, email: cleanEmail, password: cleanPass };
}

export async function signUp(email, password, opts = {}) {
  const cfg = resolveConfig(opts.config);
  if (!isCloudConfigured(cfg)) return { ok: false, code: 'NOT_CONFIGURED', error: CLOUD_NOT_CONFIGURED_MSG };
  const check = validateEmailPassword(email, password);
  if (!check.ok) return { ok: false, code: 'INVALID_INPUT', error: check.error };
  const base = normalizeBaseUrl(cfg.url);
  const res = await fetchJsonWithTimeout(`${base}/auth/v1/signup`, {
    method: 'POST',
    headers: { apikey: cfg.publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: check.email, password: check.password }),
  }, opts);
  if (!res.ok) return { ok: false, code: res.errorCode, error: translateCloudError(res.errorMessage, res.status) };
  const nowMs = typeof opts.nowFn === 'function' ? opts.nowFn() : Date.now();
  const session = parseSessionPayload(res.data, check.email, nowMs);
  if (session) {
    saveAuthSession(session, opts.storage);
    return { ok: true, needsEmailConfirm: false, session, message: 'สมัครบัญชีและเข้าสู่ระบบเรียบร้อย' };
  }
  return { ok: true, needsEmailConfirm: true, session: null, message: 'สมัครบัญชีแล้ว กรุณาตรวจอีเมลเพื่อยืนยันก่อนเข้าสู่ระบบ' };
}

export async function signIn(email, password, opts = {}) {
  const cfg = resolveConfig(opts.config);
  if (!isCloudConfigured(cfg)) return { ok: false, code: 'NOT_CONFIGURED', error: CLOUD_NOT_CONFIGURED_MSG };
  const check = validateEmailPassword(email, password);
  if (!check.ok) return { ok: false, code: 'INVALID_INPUT', error: check.error };
  const base = normalizeBaseUrl(cfg.url);
  const res = await fetchJsonWithTimeout(`${base}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: cfg.publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: check.email, password: check.password }),
  }, opts);
  if (!res.ok) return { ok: false, code: res.errorCode, error: translateCloudError(res.errorMessage, res.status) };
  const nowMs = typeof opts.nowFn === 'function' ? opts.nowFn() : Date.now();
  const session = parseSessionPayload(res.data, check.email, nowMs);
  if (!session) return { ok: false, code: 'INVALID_SESSION', error: 'ไม่สามารถอ่านข้อมูลการเข้าสู่ระบบได้ กรุณาลองใหม่' };
  saveAuthSession(session, opts.storage);
  return { ok: true, session, message: 'เข้าสู่ระบบเรียบร้อย' };
}

export async function refreshSession(opts = {}) {
  const cfg = resolveConfig(opts.config);
  if (!isCloudConfigured(cfg)) return { ok: false, code: 'NOT_CONFIGURED', error: CLOUD_NOT_CONFIGURED_MSG };
  const current = opts.session || loadAuthSession(opts.storage);
  if (!current || !current.refreshToken) {
    clearAuthSession(opts.storage);
    return { ok: false, code: 'SESSION_EXPIRED', error: translateCloudError('session_expired', 401) };
  }
  const base = normalizeBaseUrl(cfg.url);
  const res = await fetchJsonWithTimeout(`${base}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: { apikey: cfg.publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: current.refreshToken }),
  }, opts);
  if (!res.ok) {
    if (res.status === 400 || res.status === 401) clearAuthSession(opts.storage);
    return { ok: false, code: 'SESSION_EXPIRED', error: translateCloudError(res.errorMessage, res.status || 401) };
  }
  const nowMs = typeof opts.nowFn === 'function' ? opts.nowFn() : Date.now();
  const nextSession = parseSessionPayload(res.data, current.email, nowMs);
  if (!nextSession) {
    clearAuthSession(opts.storage);
    return { ok: false, code: 'SESSION_EXPIRED', error: translateCloudError('session_expired', 401) };
  }
  saveAuthSession(nextSession, opts.storage);
  return { ok: true, session: nextSession };
}

export async function signOut(opts = {}) {
  const cfg = resolveConfig(opts.config);
  const current = opts.session || loadAuthSession(opts.storage);
  if (isCloudConfigured(cfg) && current?.accessToken) {
    try {
      const base = normalizeBaseUrl(cfg.url);
      await fetchJsonWithTimeout(`${base}/auth/v1/logout`, {
        method: 'POST',
        headers: { apikey: cfg.publishableKey, Authorization: `Bearer ${current.accessToken}` },
      }, { ...opts, timeoutMs: 4000 });
    } catch {}
  }
  clearAuthSession(opts.storage);
  return { ok: true, message: 'ออกจากระบบแล้ว (เซฟในเครื่องยังคงอยู่ครบ)' };
}

export async function requestPasswordReset(email, opts = {}) {
  const cfg = resolveConfig(opts.config);
  if (!isCloudConfigured(cfg)) return { ok: false, code: 'NOT_CONFIGURED', error: CLOUD_NOT_CONFIGURED_MSG };
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, code: 'INVALID_INPUT', error: 'กรุณากรอกอีเมลให้ถูกต้องก่อนกดลืมรหัสผ่าน' };
  }
  const base = normalizeBaseUrl(cfg.url);
  const res = await fetchJsonWithTimeout(`${base}/auth/v1/recover`, {
    method: 'POST',
    headers: { apikey: cfg.publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cleanEmail }),
  }, opts);
  if (!res.ok) return { ok: false, code: res.errorCode, error: translateCloudError(res.errorMessage, res.status) };
  return { ok: true, message: 'ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมลแล้ว กรุณาตรวจกล่องจดหมาย' };
}

async function runAuthedRequest(requestFn, opts = {}) {
  const cfg = resolveConfig(opts.config);
  if (!isCloudConfigured(cfg)) return { ok: false, code: 'NOT_CONFIGURED', error: CLOUD_NOT_CONFIGURED_MSG };
  let session = opts.session || loadAuthSession(opts.storage);
  if (!session || !session.accessToken) {
    return { ok: false, code: 'NOT_SIGNED_IN', error: 'ยังไม่ได้เข้าสู่ระบบเซฟออนไลน์' };
  }
  const nowMs = typeof opts.nowFn === 'function' ? opts.nowFn() : Date.now();
  if (session.expiresAt > 0 && (session.expiresAt - nowMs) < 60000 && session.refreshToken) {
    const refreshed = await refreshSession({ ...opts, session, config: cfg });
    if (refreshed.ok) session = refreshed.session;
    else if (refreshed.code === 'SESSION_EXPIRED') return refreshed;
  }
  let res = await requestFn(session, cfg);
  if (!res.ok && res.status === 401 && session.refreshToken) {
    const refreshed = await refreshSession({ ...opts, session, config: cfg });
    if (!refreshed.ok) return { ok: false, code: 'SESSION_EXPIRED', error: translateCloudError('session_expired', 401) };
    session = refreshed.session;
    res = await requestFn(session, cfg);
  }
  return { ...res, session };
}

export async function fetchCloudSave(opts = {}) {
  const res = await runAuthedRequest(async (session, cfg) => {
    const base = normalizeBaseUrl(cfg.url);
    const gameIdEnc = encodeURIComponent(cfg.gameId);
    const url = `${base}/rest/v1/game_saves?game_id=eq.${gameIdEnc}&select=save_code,app_version,save_year,save_week,dorm_name,cash,updated_at&limit=1`;
    return fetchJsonWithTimeout(url, {
      method: 'GET',
      headers: {
        apikey: cfg.publishableKey,
        Authorization: `Bearer ${session.accessToken}`,
        Accept: 'application/json',
      },
    }, opts);
  }, opts);
  if (!res.ok) {
    return { ok: false, code: res.code || res.errorCode || 'FETCH_FAILED', error: res.error || translateCloudError(res.errorMessage, res.status) };
  }
  const rows = Array.isArray(res.data) ? res.data : [];
  return { ok: true, record: rows[0] || null, session: res.session };
}

const getUtf8ByteLength = (str) => (typeof TextEncoder === 'function' ? new TextEncoder().encode(String(str || '')).length : String(str || '').length);

export async function uploadCloudSave(state, opts = {}) {
  const cfg = resolveConfig(opts.config);
  if (!isCloudConfigured(cfg)) return { ok: false, code: 'NOT_CONFIGURED', error: CLOUD_NOT_CONFIGURED_MSG };
  const tapeMeta = opts.tapeMeta || null;
  const saveCode = encodeCloudSaveCode(state, tapeMeta);
  if (!saveCode) return { ok: false, code: 'INVALID_PAYLOAD', error: 'ไม่สามารถเตรียมข้อมูลเซฟสำหรับอัปโหลดได้' };
  if (saveCode.length > cfg.maxSaveChars) {
    return { ok: false, code: 'SAVE_TOO_LARGE', error: translateCloudError('save_too_large', 413) };
  }
  const meta = buildSavePreviewMeta(state, tapeMeta);
  const wantKeepalive = Boolean(opts.keepalive);
  const res = await runAuthedRequest(async (session, activeCfg) => {
    const base = normalizeBaseUrl(activeCfg.url);
    const url = `${base}/rest/v1/game_saves?on_conflict=user_id,game_id`;
    const bodyJson = JSON.stringify({
      user_id: session.userId,
      game_id: activeCfg.gameId,
      save_code: saveCode,
      app_version: activeCfg.appVersion,
      save_year: meta.saveYear,
      save_week: meta.saveWeek,
      dorm_name: meta.dormName,
      cash: meta.cash,
    });
    const useKeepalive = wantKeepalive && getUtf8ByteLength(bodyJson) < KEEPALIVE_MAX_BYTES;
    return fetchJsonWithTimeout(url, {
      method: 'POST',
      keepalive: useKeepalive,
      headers: {
        apikey: activeCfg.publishableKey,
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: bodyJson,
    }, opts);
  }, opts);
  if (!res.ok) {
    return { ok: false, code: res.code || res.errorCode || 'UPLOAD_FAILED', error: res.error || translateCloudError(res.errorMessage, res.status) };
  }
  const rows = Array.isArray(res.data) ? res.data : [];
  return { ok: true, record: rows[0] || null, session: res.session, message: 'บันทึกขึ้นคลาวด์เรียบร้อย' };
}

export async function deleteCloudSave(opts = {}) {
  const res = await runAuthedRequest(async (session, cfg) => {
    const base = normalizeBaseUrl(cfg.url);
    const url = `${base}/rest/v1/game_saves?user_id=eq.${encodeURIComponent(session.userId)}&game_id=eq.${encodeURIComponent(cfg.gameId)}`;
    return fetchJsonWithTimeout(url, {
      method: 'DELETE',
      headers: { apikey: cfg.publishableKey, Authorization: `Bearer ${session.accessToken}` },
    }, opts);
  }, opts);
  if (!res.ok) {
    return { ok: false, code: res.code || res.errorCode || 'DELETE_FAILED', error: res.error || translateCloudError(res.errorMessage, res.status) };
  }
  return { ok: true, message: 'ลบเซฟบนคลาวด์เรียบร้อย (เซฟในเครื่องยังคงอยู่)' };
}

export function createCloudAutoSyncController({
  nightIntervalMs = AUTO_SYNC_NIGHT_INTERVAL_MS,
  hideIntervalMs = AUTO_SYNC_HIDE_INTERVAL_MS,
  manualIntervalMs = MANUAL_SYNC_INTERVAL_MS,
  nowFn = () => Date.now(),
} = {}) {
  let armed = false;
  let dirty = false;
  let inFlight = false;
  let lastUploadTs = 0;
  let lastSyncedAt = '';

  return {
    isArmed: () => armed,
    isDirty: () => dirty,
    isInFlight: () => inFlight,
    getLastSyncedAt: () => lastSyncedAt,
    arm() { armed = true; },
    disarm() { armed = false; dirty = false; },
    markDirty() { dirty = true; },
    canUpload(reason = 'manual') {
      const now = nowFn();
      if (inFlight) return { allowed: false, reason: 'in_flight', waitSec: 1 };
      const elapsed = lastUploadTs > 0 ? (now - lastUploadTs) : Infinity;
      if (reason === 'manual') {
        if (elapsed < manualIntervalMs) {
          return { allowed: false, reason: 'throttled', waitSec: Math.max(1, Math.ceil((manualIntervalMs - elapsed) / 1000)) };
        }
        return { allowed: true, reason: 'ok', waitSec: 0 };
      }
      if (!armed) return { allowed: false, reason: 'not_armed', waitSec: 0 };
      if (reason === 'night_end') {
        if (elapsed < nightIntervalMs) return { allowed: false, reason: 'throttled', waitSec: Math.max(1, Math.ceil((nightIntervalMs - elapsed) / 1000)) };
        return { allowed: true, reason: 'ok', waitSec: 0 };
      }
      if (reason === 'hide') {
        if (!dirty) return { allowed: false, reason: 'no_changes', waitSec: 0 };
        if (elapsed < hideIntervalMs) return { allowed: false, reason: 'throttled', waitSec: Math.max(1, Math.ceil((hideIntervalMs - elapsed) / 1000)) };
        return { allowed: true, reason: 'ok', waitSec: 0 };
      }
      return { allowed: false, reason: 'unknown', waitSec: 0 };
    },
    beginUpload() { inFlight = true; },
    finishUpload(ok, syncedAtIso = '') {
      inFlight = false;
      if (ok) {
        const now = nowFn();
        lastUploadTs = now;
        dirty = false;
        lastSyncedAt = syncedAtIso || new Date(now).toISOString();
      }
    },
  };
}
