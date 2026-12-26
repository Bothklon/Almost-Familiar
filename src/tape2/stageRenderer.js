/**
 * Tape 2 Stage Renderer & Performance Controller
 * นำเทคนิค 4 กลุ่มมาใช้จริงใน Vanilla JS / Layered SVG:
 * 1. Static Baking / Layer Caching — วาดฉากหลังร้านครั้งเดียว เก็บแคชจนกว่าธีม/ไฟฐานจะเปลี่ยน
 * 2. Occlusion Culling — ข้ามการเรนเดอร์เลเยอร์ที่ถูกบังมิด (เช่น ตอนก้มหลบใต้เคาน์เตอร์ หรือไฟดับสนิท)
 * 3. Event-Driven Dirty Rendering — วาดซ่อมเฉพาะเลเยอร์ที่ค่าเปลี่ยนจริง ไม่มีลูป 60fps เปล่าๆ
 * 4. CSS Containment & Stacked Billboards — แยกเลเยอร์ GPU ด้วย transform/opacity และ contain: layout paint style
 */

export const STAGE_LAYERS = Object.freeze([
  'backdrop',
  'lighting',
  'ghost',
  'customer',
  'tray',
  'pos',
  'fx'
]);

export const LAYER_CONTAINMENT = Object.freeze({
  staticBackdrop: Object.freeze({
    contain: 'layout paint style',
    willChange: 'auto'
  }),
  dynamicActive: Object.freeze({
    contain: 'layout style',
    willChange: 'transform, opacity',
    transform: 'translateZ(0)'
  }),
  dynamicIdle: Object.freeze({
    contain: 'layout style',
    willChange: 'auto'
  })
});

/**
 * คำนวณเลเยอร์ที่ควรถูกเรนเดอร์จริง (Occlusion & Visibility Culling)
 * - ก้มหลบใต้เคาน์เตอร์ (isDucking): บังฉากหลัง/ลูกค้า/ถาดของมิด -> ข้ามการวาดเลเยอร์ด้านบนทั้งหมด
 * - ไฟดับสนิท (isBlackout): ตัดฉากหลังที่มองไม่เห็น เหลือเฉพาะแสงจอ POS / ผี / เอฟเฟกต์
 * - เปิดหน้าต่างทับเต็มจอ (overlayOpen): พักเลเยอร์เอฟเฟกต์ที่อยู่ด้านหลัง
 */
export function computeVisibleLayers(sceneState = {}) {
  const isDucking = Boolean(sceneState.isDucking);
  const isBlackout = Boolean(sceneState.isBlackout);
  const hasGhost = Boolean(sceneState.hasGhost);
  const hasCustomer = Boolean(sceneState.hasCustomer);
  const overlayOpen = Boolean(sceneState.overlayOpen);

  if (isDucking) {
    return {
      backdrop: false,
      lighting: false,
      ghost: Boolean(hasGhost && sceneState.ghostProximity >= 3),
      customer: false,
      tray: false,
      pos: false,
      fx: !overlayOpen
    };
  }

  return {
    backdrop: !isBlackout,
    lighting: true,
    ghost: hasGhost,
    customer: hasCustomer && !isBlackout,
    tray: hasCustomer && !isBlackout,
    pos: true,
    fx: !overlayOpen
  };
}

/**
 * สร้างโครง Stacked / Layered Billboards สำหรับความลึกแบบ 2.5D (เช่น ผีคืบคลาน 3 ระยะ หรือชั้นแสง/ฝ้า)
 * คำนวณเฉพาะ transform (translate3d + scale) และ opacity เพื่อวิ่งบน GPU Compositor ล้วน ไม่กระตุ้น Layout Reflow
 */
export function buildLayeredBillboardStack(layerCount, progress = 0, options = {}) {
  const count = Math.max(1, Math.min(8, Math.trunc(Number(layerCount) || 1)));
  const t = Math.max(0, Math.min(1, Number(progress) || 0));
  const baseScale = Number.isFinite(options.baseScale) ? options.baseScale : 0.72;
  const maxScale = Number.isFinite(options.maxScale) ? options.maxScale : 1.18;
  const spreadY = Number.isFinite(options.spreadY) ? options.spreadY : 14;
  const baseZ = Number.isFinite(options.baseZ) ? options.baseZ : 10;

  const planes = [];
  for (let i = 0; i < count; i += 1) {
    const depthRatio = count === 1 ? 1 : i / (count - 1);
    const scale = Number((baseScale + (maxScale - baseScale) * (0.35 * depthRatio + 0.65 * t)).toFixed(3));
    const offsetY = Number(((1 - depthRatio) * spreadY * (1 - t * 0.5)).toFixed(2));
    const opacity = Number(Math.min(1, 0.35 + depthRatio * 0.45 + t * 0.25).toFixed(3));

    planes.push({
      index: i,
      zIndex: baseZ + i,
      opacity,
      transform: `translate3d(0px, ${offsetY}px, 0px) scale(${scale})`,
      style: {
        contain: LAYER_CONTAINMENT.dynamicActive.contain,
        willChange: t > 0 && t < 1 ? 'transform, opacity' : 'auto',
        transform: `translate3d(0px, ${offsetY}px, 0px) scale(${scale})`,
        opacity,
        zIndex: baseZ + i
      }
    });
  }
  return planes;
}

/**
 * แคชฉากหลังนิ่ง (Static Baking / Zero-Rebake)
 * วาด SVG ฉากหลังเก็บไว้ตาม key (เช่น shiftTheme + coolerPower) จะไม่วาดใหม่จนกว่า key เปลี่ยนจริง
 */
export function createStaticLayerCache(maxEntries = 6) {
  const cache = new Map();
  const limit = Math.max(1, Math.trunc(Number(maxEntries) || 6));

  return {
    getOrBake(key, bakerFn) {
      if (cache.has(key)) {
        return { hit: true, content: cache.get(key) };
      }
      const content = typeof bakerFn === 'function' ? bakerFn() : '';
      if (cache.size >= limit) {
        const oldestKey = cache.keys().next().value;
        cache.delete(oldestKey);
      }
      cache.set(key, content);
      return { hit: false, content };
    },
    has(key) {
      return cache.has(key);
    },
    size() {
      return cache.size;
    },
    clear() {
      cache.clear();
    }
  };
}

/**
 * ตัวคุม Event-Driven Dirty Rendering
 * เปรียบเทียบ signature ของแต่ละเลเยอร์กับรอบก่อนหน้า + ผล Occlusion Culling
 * คืนรายชื่อเฉพาะเลเยอร์ที่ต้องอัปเดต DOM จริงๆ
 */
export function createStageDirtyTracker() {
  const prevSignatures = new Map();
  const prevVisibility = new Map();

  return {
    diff(layerSignatures = {}, sceneState = {}) {
      const visibility = computeVisibleLayers(sceneState);
      const dirtyLayers = [];
      const culledLayers = [];
      const visibilityChanged = [];

      for (const layer of STAGE_LAYERS) {
        const visible = Boolean(visibility[layer]);
        const wasVisible = prevVisibility.get(layer);

        if (wasVisible !== visible) {
          visibilityChanged.push({ layer, visible });
          prevVisibility.set(layer, visible);
        }

        if (!visible) {
          culledLayers.push(layer);
          continue;
        }

        const sig = layerSignatures[layer] ?? '';
        if (prevSignatures.get(layer) !== sig) {
          prevSignatures.set(layer, sig);
          dirtyLayers.push(layer);
        }
      }

      return {
        visibility,
        dirtyLayers,
        culledLayers,
        visibilityChanged,
        shouldRenderAny: dirtyLayers.length > 0 || visibilityChanged.length > 0
      };
    },
    invalidate(layer) {
      if (layer) {
        prevSignatures.delete(layer);
      } else {
        prevSignatures.clear();
        prevVisibility.clear();
      }
    }
  };
}
