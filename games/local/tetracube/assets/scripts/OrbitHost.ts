export type Vault = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  flush?(): Promise<void>;
  failed?: boolean;
};
export const native = (globalThis as any).wx;
export const browser = !native && typeof document !== 'undefined';
export function safeArea(w: number, h: number) {
  const out = { left: 0, right: 0, top: 0, bottom: 0 };
  if (browser) {
    const style = getComputedStyle(document.documentElement);
    for (const k of ['top', 'bottom', 'left', 'right'] as const)
      out[k] = parseFloat(style.getPropertyValue('--safe-' + k)) || 0;
  } else if (native) {
    try {
      const info = native.getWindowInfo?.() || native.getSystemInfoSync?.(),
        area = info?.safeArea,
        top = native.getMenuButtonBoundingClientRect?.().bottom || 0;
      const sx = w / (info?.windowWidth || w),
        sy = h / (info?.windowHeight || h);
      if (area) {
        out.left = Math.max(0, area.left * sx);
        out.right = Math.max(0, w - area.right * sx);
        out.bottom = Math.max(0, h - area.bottom * sy);
      }
      out.top = Math.max(top, area?.top || 0) * sy;
    } catch {}
  }
  return out;
}
export function invitations(callback: (code: string, level: number) => void) {
  type Invite = { game?: string; room?: string; level?: string };
  const inspect = (query?: Invite) => {
    if (!query || (query.game !== undefined && query.game !== 'tetracube')) return;
    if (query.room !== undefined) {
      if (query.level !== undefined || typeof query.room !== 'string') return;
      const code = query.room.toUpperCase();
      if (/^[A-F0-9]{12}$/.test(code)) callback(code, 0);
    } else if (/^(?:[1-9]|1[0-8])$/.test(String(query.level))) callback('', Number(query.level));
  };
  if (browser) {
    const q = new URLSearchParams(location.search);
    if (['game', 'room', 'level'].every((k) => q.getAll(k).length <= 1))
      inspect({
        game: q.get('game') ?? undefined,
        room: q.get('room') ?? undefined,
        level: q.get('level') ?? undefined,
      });
  }
  const show = (res: any) => inspect(res?.query);
  try {
    show(native?.getLaunchOptionsSync?.());
    native?.onShow?.(show);
  } catch {}
  return () => native?.offShow?.(show);
}
export async function shareInvite(code: string, level = 0, copy = false) {
  const title = code ? '星环对战，一起点亮五颗星' : '来挑战空间俄罗斯方块第 ' + level + ' 关';
  const query = 'game=tetracube&' + (code ? 'room=' + code : 'level=' + level);
  if (native?.shareAppMessage && !copy) {
    native.shareAppMessage({ title, query });
    return '已打开分享';
  }
  let value = code;
  if (!copy && browser) {
    const url = new URL(location.href);
    url.hash = '';
    url.search = query;
    value = url.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url: value });
        return '已打开分享';
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return '已取消分享';
    }
  }
  if (native?.setClipboardData)
    await new Promise<void>((resolve, reject) =>
      native.setClipboardData({ data: value, success: resolve, fail: reject }),
    );
  else if (browser && navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
  else return code ? '房号 ' + code : '当前平台暂不支持分享';
  return copy ? '房号已复制' : '邀请链接已复制';
}
export function askText(label: string, value = '', limit = 24, secret = false) {
  return new Promise<string | null>((resolve) => {
    if (native?.showModal) {
      native.showModal({
        title: label,
        editable: true,
        placeholderText: secret ? '仅用于本次加入' : value || label,
        success: (r: any) =>
          resolve(
            r.confirm
              ? String(r.content || '')
                  .trim()
                  .slice(0, limit)
              : null,
          ),
        fail: () => resolve(null),
      });
      return;
    }
    if (!browser) {
      resolve(null);
      return;
    }
    const box = document.createElement('dialog'),
      form = document.createElement('form'),
      input = document.createElement('input');
    box.style.cssText =
      'border:1px solid #80acff;color:white;background:#1c245e;border-radius:20px;padding:20px;width:min(72vw,340px);box-shadow:0 0 0 150vmax #060627bc;z-index:9999';
    form.style.cssText =
      'display:grid;grid-template-columns:1fr 1fr;gap:12px;font:bold 18px system-ui';
    const title = document.createElement('label');
    title.textContent = label;
    title.htmlFor = input.id = 'orbit-field';
    title.style.gridColumn = '1/3';
    input.style.cssText =
      'grid-column:1/3;min-width:0;color:white;font:16px system-ui;background:#11193e;border-radius:10px;padding:12px;border:1px solid #85c5ff';
    input.value = value;
    input.maxLength = limit;
    input.autocomplete = 'off';
    input.type = secret ? 'password' : 'text';
    const close = (v: string | null) => {
      box.remove();
      resolve(v);
    };
    form.append(title, input);
    for (const ok of [false, true]) {
      const b = document.createElement('button');
      b.type = ok ? 'submit' : 'button';
      b.textContent = ok ? '确定' : '取消';
      b.style.cssText =
        'height:46px;font:700 16px system-ui;border-radius:13px;border:none;' +
        (ok ? 'color:#54250e;background:#ffcd54' : 'color:white;background:#3f58aa');
      if (!ok) b.onclick = () => close(null);
      form.append(b);
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      close(input.value.trim());
    };
    box.oncancel = () => close(null);
    box.append(form);
    document.body.append(box);
    if (box.showModal) box.showModal();
    else box.setAttribute('open', '');
    input.focus();
    input.select();
  });
}
