import { dayKey, grantBonus } from './progression.mjs';

export const bonusInfo = '看完视频可得 20 金币和青泉碎片 ×1，每日最多 3 次。';
// A completed advert is tied to this player's eligible result, never to the
// next flight. The display port owns provider timeout and completion checks.
export function createSupplies({ port, trip, prefs, save, current, visible, dev }) {
  let disposed = false,
    session = 0,
    busy = false,
    resume;
  function available(run) {
    if (
      dev ||
      disposed ||
      busy ||
      !port()?.available ||
      !run?.gain ||
      run.claimed ||
      run.practice ||
      run.race ||
      run.outstanding ||
      run.confirming
    )
      return false;
    const club = trip.club,
      w = club?.wallet ?? prefs.wallet;
    const at = club?.now() ?? Date.now();
    // Leave a full minute for playback and transport before server expiry.
    if (run.gain.bonusUntil && at + 60000 >= run.gain.bonusUntil) return false;
    return (
      !club?.pending &&
      (!club || (!!run.attempt && Number.isFinite(run.gain.bonusUntil))) &&
      (w.bonusDay !== dayKey(at) || w.bonusCount < 3)
    );
  }
  function show() {
    if (visible()) resume?.();
  }
  function cancel() {
    ++session;
    if (busy) port()?.cancel?.();
    resume?.();
  }
  async function watch(run) {
    if (!available(run) || !visible() || current() !== run) return '';
    const token = ++session,
      owner = trip.club;
    const valid = () => token === session && !disposed && current() === run && owner === trip.club;
    busy = true;
    try {
      const result = await port().offer({
        id: 'skybound-supplies',
        reward: { coins: 20, fragment: 'spring-0' },
      });
      if (!valid()) return '';
      if (!visible())
        await new Promise((resolve) => {
          resume = resolve;
          show();
        });
      if (!valid() || !visible()) return '';
      if (result?.status !== 'completed')
        return result?.status === 'dismissed' ? '未看完，未领取补给' : '暂时没有可用视频';
      run.claimed = true;
      if (owner) return await owner.order('bonus', run.attempt.runId);
      const msg = grantBonus(prefs.wallet, Date.now());
      return (await save()) ? msg : msg + ' · 仅本次有效';
    } catch (e) {
      if (run.claimed)
        return owner?.pending ? '补给回执待核对，请在竞逐页刷新' : e.message || '本次补给未能到账';
      return '视频暂不可用，请稍后再试';
    } finally {
      busy = false;
      resume = undefined;
    }
  }
  return {
    available,
    watch,
    cancel,
    show,
    get busy() {
      return busy;
    },
    dispose() {
      disposed = true;
      cancel();
      port()?.dispose?.();
    },
  };
}
