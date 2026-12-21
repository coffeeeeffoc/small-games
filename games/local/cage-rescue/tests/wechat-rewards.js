// Required before the guest package installs its native ad bridge. No live ad is requested.
const outcomes = ['dismissed', 'failed', 'completed'];
let shows = 0,
  closes = 0;
wx.createRewardedVideoAd = ({ adUnitId }) => {
  if (adUnitId !== 'adunit-rescuefixture01') throw Error('Unexpected ad unit');
  let close, error;
  return {
    onClose(fn) {
      close = fn;
    },
    onError(fn) {
      error = fn;
    },
    offClose() {},
    offError() {},
    async destroy() {},
    async load() {},
    async show() {
      const outcome = outcomes[shows++];
      setTimeout(() => {
        if (outcome === 'failed') return error({ errMsg: 'fixture error' });
        const isEnded = outcome === 'completed';
        close({ isEnded });
        if (isEnded) {
          closes++;
          setTimeout(() => {
            closes++;
            close({ isEnded: true });
          }, 50);
        }
      }, 100);
    },
  };
};

module.exports = async function checkRewards({ notify, delay, get, until, shot, input, tap }) {
  if (!globalThis.SmallGamesRewardAds.available) throw Error('Guest bridge unavailable');
  await tap('start');
  await until((s) => !s.starting && s.screen === 'play', 'round', 20000);
  const [left, top, width, height] = get().control;
  function touch(x, y) {
    input('Start', x, y);
    input('End', x, y);
  }
  const steer = (x) => touch(left + (width * x) / 390, top + height / 2);
  // Break the two low bricks, then the middle cage. Miss each ball on purpose.
  for (const x of [116, 274, 195]) {
    steer(x);
    await until((s) => Math.abs(s.game.paddle.x - x) < 2, 'line up');
    touch(x, 260);
    const lives = get().game.lives;
    await tap('launch');
    steer(x < 195 ? 320 : 70);
    await until((s) => s.game.lives === lives - 1, 'miss');
  }
  const loss = await until((s) => s.screen === 'result', 'loss');
  const held = loss.game.people[0];
  if (loss.game.lossReason !== 'no-lives' || held?.status !== 'falling')
    throw Error('Expected an airborne rescue');
  await shot('empty');
  for (const [i, outcome] of outcomes.entries()) {
    await tap('revive');
    await until((s) => shows === i + 1 && !s.rewardBusy, outcome);
    await delay(300);
    const { screen, game } = get();
    await notify({ step: outcome, screen, lives: game.lives, used: game.usedRevive });
    if (outcome === 'completed') {
      if (
        closes !== 2 ||
        screen !== 'play' ||
        game.lives !== 1 ||
        !game.usedRevive ||
        !game.revivePrep
      )
        throw Error('Incorrect award after duplicate close');
    } else if (screen !== 'result' || game.usedRevive || game.lives !== 0)
      throw Error('Unexpected award on ' + outcome);
  }
  steer(195);
  await until((s) => Math.abs(s.game.paddle.x - 195) < 2, 'reposition');
  await delay(2500);
  await shot('credited');
  if (get().game.people[0].y !== held.y || shows !== 3) throw Error('Descent resumed too soon');
  await tap('launch');
  await until((s) => s.game.people[0].y > held.y, 'descent');
  await shot('resumed');
  await notify({ step: 'done', shows, closes });
};
