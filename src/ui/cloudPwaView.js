// หน้าต่างตั้งค่า Cloud Save (Bothklon-cloud) และติดตั้งลงมือถือ (PWA)
import { bigButton, choice, h, sheet } from './dom.js';

function formatTime(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function cloudSheet({ cloud, close, cloudActions }) {
  const { session, configured, busy, statusMsg, errorMsg, conflict, lastSyncedAt, emailDraft } = cloud;
  if (!configured) {
    return sheet({ title: 'เซฟออนไลน์ (Cloud Save)', onClose: close, cls: 'on-top' },
      h('p', { class: 'support-text' }, 'ยังไม่เปิดเชื่อมต่อเซิร์ฟเวอร์เซฟออนไลน์ เกมยังคงบันทึกเซฟในเครื่องให้ตามปกติ'),
      choice('ปิด', close));
  }

  if (session) {
    const syncedLabel = lastSyncedAt ? `ซิงก์ล่าสุด: ${formatTime(lastSyncedAt)}` : 'เชื่อมต่อบัญชีแล้ว (ยังไม่ได้ซิงก์รอบนี้)';
    return sheet({ title: 'เซฟออนไลน์ (Cloud Save)', onClose: close, cls: 'on-top' },
      h('div', { class: 'cloud-box' },
        h('p', { class: 'cloud-account' }, h('strong', {}, 'บัญชีที่เชื่อมต่อ: '), session.email || session.userId),
        h('p', { class: 'cloud-meta' }, syncedLabel)),
      statusMsg && h('p', { class: 'cloud-status', role: 'status' }, statusMsg),
      errorMsg && h('p', { class: 'cloud-err', role: 'alert' }, errorMsg),
      conflict && conflict.status === 'conflict' && h('div', { class: 'cloud-compare' },
        h('strong', {}, 'พบเซฟบนคลาวด์ — เลือกว่าจะใช้เซฟไหน'),
        h('p', {}, `• ในเครื่องนี้: ${conflict.localMeta?.label ?? '—'}`),
        h('p', {}, `• บนคลาวด์: ${conflict.cloudMeta?.label ?? '—'}${conflict.cloudMeta?.updatedAt ? ` (${formatTime(conflict.cloudMeta.updatedAt)})` : ''}`),
        h('div', { class: 'cloud-row' },
          h('button', {
            class: 'btn-open', type: 'button', disabled: busy,
            onclick: () => cloudActions.useCloud()
          }, 'ใช้เซฟบนคลาวด์'),
          h('button', {
            class: 'choice', type: 'button', disabled: busy,
            onclick: () => cloudActions.useLocal()
          }, 'ใช้เซฟเครื่องนี้'))),
      bigButton(busy ? 'กำลังซิงก์...' : '☁️ บันทึกขึ้นคลาวด์ตอนนี้', () => cloudActions.uploadManual(), {
        disabled: busy, style: 'width:100%;margin-bottom:10px'
      }),
      choice(busy ? 'กำลังตรวจสอบ...' : '⬇ ตรวจสอบ / ดึงเซฟจากคลาวด์', () => cloudActions.fetchManual(), { disabled: busy }),
      choice('ออกจากระบบ (เซฟในเครื่องยังอยู่)', () => cloudActions.signOut(), { disabled: busy }),
      choice('ปิด', close));
  }

  const emailInput = h('input', {
    class: 'cloud-input', type: 'email', name: 'email', autocomplete: 'email',
    placeholder: 'อีเมลของคุณ (เช่น name@email.com)', value: emailDraft || ''
  });
  const passInput = h('input', {
    class: 'cloud-input', type: 'password', name: 'password', autocomplete: 'current-password',
    placeholder: 'รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)'
  });
  emailInput.addEventListener('input', () => { cloud.emailDraft = emailInput.value; });

  return sheet({ title: 'เซฟออนไลน์ (Cloud Save)', onClose: close, cls: 'on-top' },
    h('p', { class: 'support-text' }, 'เข้าสู่ระบบเพื่อเก็บเซฟข้ามเครื่อง — ใช้บัญชีเดียวกับเกม "หอนี้มีเรื่อง (Full House)" ได้เลย'),
    statusMsg && h('p', { class: 'cloud-status', role: 'status' }, statusMsg),
    errorMsg && h('p', { class: 'cloud-err', role: 'alert' }, errorMsg),
    h('label', { class: 'cloud-label' }, 'อีเมล', emailInput),
    h('label', { class: 'cloud-label' }, 'รหัสผ่าน', passInput),
    bigButton(busy ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ', () => cloudActions.signIn(emailInput.value, passInput.value), {
      disabled: busy, style: 'width:100%;margin:10px 0 8px'
    }),
    choice(busy ? 'กำลังสมัคร...' : 'สมัครบัญชีใหม่ด้วยอีเมลนี้', () => cloudActions.signUp(emailInput.value, passInput.value), { disabled: busy }),
    choice('ลืมรหัสผ่าน (ส่งลิงก์รีเซ็ตทางอีเมล)', () => cloudActions.resetPassword(emailInput.value), { disabled: busy }),
    choice('ปิด', close));
}

export function installGuideSheet({ pwa, close, triggerInstall }) {
  if (pwa.isStandalone) {
    return sheet({ title: 'ติดตั้งลงมือถือ', onClose: close, cls: 'on-top' },
      h('p', { class: 'cloud-status' }, '✓ แอปนี้ถูกติดตั้งและเปิดแบบเต็มจอบนเครื่องแล้วครับ'),
      h('p', { class: 'support-text' }, 'สามารถเปิดเล่นจากหน้าจอโฮมได้ทันที และรองรับการเล่นแบบออฟไลน์ด้วย'),
      choice('ปิด', close));
  }

  return sheet({ title: 'ติดตั้งลงมือถือ', onClose: close, cls: 'on-top' },
    h('p', { class: 'support-text' }, 'ติดตั้ง "หน้าคุ้นนะ แต่..." ไว้บนหน้าจอโฮมเพื่อเปิดเล่นเต็มจอ 9:16 ไม่มีแถบ URL บังปุ่ม และเล่นออฟไลน์ได้'),
    pwa.canPrompt && bigButton('📲 ติดตั้งแอปลงเครื่องทันที', triggerInstall, { style: 'width:100%;margin-bottom:12px' }),
    pwa.inAppBrowser && h('div', { class: 'cloud-compare' },
      h('strong', {}, `ตอนนี้เปิดอยู่ในแอป ${pwa.inAppBrowser}`),
      h('p', {}, 'ให้กดปุ่มมุมขวาบน แล้วเลือก "เปิดใน Safari" หรือ "เปิดใน Chrome" ก่อน จึงจะกดเพิ่มลงหน้าจอโฮมได้ครับ')),
    pwa.isIos
      ? h('ol', { class: 'install-steps' },
          h('li', {}, 'เปิดหน้านี้ในเบราว์เซอร์ Safari'),
          h('li', {}, 'แตะปุ่ม "แชร์" (สี่เหลี่ยมมีลูกศรชี้ขึ้นด้านล่างจอ)'),
          h('li', {}, 'เลื่อนลงมาแล้วแตะ "เพิ่มไปยังหน้าจอโฮม" (Add to Home Screen)'),
          h('li', {}, 'แตะ "เพิ่ม" — ไอคอนเกมจะขึ้นบนหน้าจอโฮมทันที'))
      : h('ol', { class: 'install-steps' },
          h('li', {}, 'เปิดหน้านี้ใน Chrome หรือ Edge บนมือถือ'),
          h('li', {}, 'แตะปุ่ม "ติดตั้งแอปลงเครื่องทันที" ด้านบน หรือแตะจุด 3 จุดมุมขวาบน'),
          h('li', {}, 'เลือก "ติดตั้งแอป" หรือ "เพิ่มลงหน้าจอหลัก" (Add to Home screen)')),
    choice('ปิด', close));
}
