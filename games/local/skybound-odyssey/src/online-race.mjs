import { roomClosed, playerChanged } from './cloud.mjs';
import { advanceTicks } from './flight.mjs';
import { INTRO_MS, raceTick, recover, replay, appendInput } from './protocol.mjs';

// A low-pass filter on absolute positions leaves a constant-speed opponent
// metres behind. Move both clocks first and damp only the remaining error.
// This disposable projection is never used as a checkpoint or for results.
export function predictRival(view, source, target, dt) {
  const { d, x, speed, time } = view;
  Object.assign(view, source);
  if (source.status !== 'playing') return;
  const delay = Math.max(0, (target - source.tick) / 120);
  const age = Math.min(0.42, delay);
  const next = Math.min(source.length, source.d + source.speed * age);
  const coast = Math.max(0, Math.min(dt + 1 / 120, source.time + age - time));
  const near = d + speed * coast;
  const f = 1 - Math.exp(-dt * 14);
  view.d = Math.min(source.length, Math.abs(next - near) > 24 ? next : near + (next - near) * f);
  view.x = x + (source.x + source.vx * Math.min(age, 0.1) - x) * f;
  view.time += age;
  view.air = Math.max(0, source.air - age * Math.min(1, source.speed / 26));
  view.phase = Math.max(0, source.phase - age);
}

// Client-side prediction uses the very same integrator as the authority. The
// unacknowledged tail is bounded even after reconnecting from the background.
export function onlineRace(net, time) {
  const first = net.seat,
    { code, you } = first;
  const predicted = (r, seat) => recover(r.state.mode, r.state.seed, r.state.lanes[seat]);
  const run = predicted(first, you);
  const race = {
    mode: 'online',
    code,
    done: false,
    matched: !!first.quickMatch,
    countdown: 3,
    notice: '',
    latency: 0,
  };
  run.race = race;
  run.rival = predicted(first, 1 - you);
  let other = run.rival;
  let stopped = false,
    pending = false,
    uncertain = false,
    frames = [],
    lastSync = -Infinity;
  let epoch = 0,
    begin = run.tick,
    jump = false,
    skill = false,
    broken = 0,
    announced = null;
  const end = () => {
    stopped = true;
    if (net.driver === controller) net.driver = null;
  };
  const controller = { run, tick, stop: end };
  net.driver = controller;
  function interrupt(message, recoverable) {
    if (stopped) return;
    run.status = 'failed';
    run.reason = message;
    race.done = true;
    race.cancelled = true;
    race.reason = message;
    race.interrupted = true;
    race.countdown = 0;
    run.events.length = 0;
    end();
    if (recoverable) net.detach();
    else void net.forget().catch(() => {});
  }
  function accept(room, delay) {
    if (!room || stopped) return;
    const data = room.state;
    const fresh = room.serverNow - room.startedAt + Math.min(delay * 0.5, 70) - room.arrived;
    // Adjust small changes in transport time gradually to avoid uneven movement.
    epoch = Math.abs(fresh - epoch) > 140 ? fresh : epoch + (fresh - epoch) * 0.18;
    race.latency = delay;
    broken = 0;
    uncertain = false;
    if (data) {
      const mine = predicted(room, you),
        ack = mine.tick;
      other = predicted(room, 1 - you);
      other.name = room.players[1 - you]?.nickname || room.players[1 - you]?.name || '旅伴';
      if (room === first) run.rival = { ...other };
      if (ack < begin && mine.status === 'playing' && room.status === 'playing') {
        // A long outage discarded inputs up to begin. Keep later impulses on
        // their original ticks even if this snapshot predates that boundary.
        frames.unshift({ input: {}, ticks: begin - ack });
      }
      if (ack > begin) {
        let skip = ack - begin;
        while (frames.length && skip >= frames[0].ticks) skip -= frames.shift().ticks;
        if (skip && frames.length) {
          const { input, ticks } = frames[0];
          frames[0] = {
            ticks: ticks - skip,
            input: { steer: input.steer, throttle: input.throttle },
          };
        }
      }
      begin = ack;
      if (room.status === 'playing' && mine.status === 'playing') replay(mine, frames);
      // Keep the scene object stable, including race and camera state. Two
      // inputs can differ laterally or spend a skill at identical distance.
      // Never replay the audiovisual effects of an acknowledged action.
      Object.assign(run, mine);
    }
    if (room.status !== 'playing') {
      run.rival = other;
      race.done = true;
      race.cancelled = room.status !== 'finished';
      race.rating = room.results?.[you];
      if (run.status === 'playing') {
        run.status = 'failed';
        run.reason = '竞逐中止';
      }
      end();
      void net.refreshWallet().catch(() => {});
    }
  }
  async function sync() {
    pending = true;
    lastSync = time();
    let body;
    // Never mutate a frame already in flight; appendInput may coalesce a held direction.
    if (!uncertain && frames.length && net.seat.state.lanes[you].status === 'playing') {
      const batch = [];
      let ticks = 0;
      for (const frame of frames) {
        const use = Math.min(frame.ticks, 146 - ticks);
        batch.push({ input: frame.input, ticks: use });
        ticks += use;
        if (ticks >= 146 || batch.length >= 52) break;
      }
      body = { seq: net.seat.seq + 1, action: { start: begin, frames: batch } };
    }
    try {
      const r = await net.sync(code, body);
      accept(r, time() - lastSync);
    } catch (e) {
      if (stopped) return;
      // The other player's finish can win the race against our last
      // upload. The GET still contains both standings and their receipts.
      if ((roomClosed(e) && !(body && e.code === 'MATCH_CLOSED')) || playerChanged(e)) {
        interrupt(e.message, playerChanged(e));
        return;
      }
      // Lost replies may have committed. Read the authoritative tick and
      // sequence before deciding which (if any) inputs still need sending.
      uncertain = true;
      broken++;
    } finally {
      pending = false;
    }
  }
  function tick(command, dt) {
    if (stopped) return;
    if (uncertain && time() - net.syncedAt > 13000) {
      interrupt('连接中断 · 到竞逐页恢复房间', true);
      return;
    }
    const at = time(),
      elapsed = at + epoch,
      target = raceTick(elapsed);
    race.countdown = Math.min(3, Math.max(0, Math.ceil((INTRO_MS - elapsed) / 1000)));
    run.events.length = 0;
    if (!race.countdown && run.status === 'playing') {
      jump ||= !!command.jump;
      skill ||= !!command.skill;
      let count = target - run.tick;
      if (count > 0) {
        // No retroactive steering/jumps during a long inactive interval.
        if (count > 18) {
          const prev = run.tick;
          advanceTicks(run, {}, count - 10);
          if (run.tick > prev) appendInput(frames, {}, run.tick - prev);
          count = 10;
        }
        const input = { steer: command.steer || 0, throttle: command.throttle || 0, jump, skill };
        const prev = run.tick;
        advanceTicks(run, input, count);
        if (run.tick > prev) appendInput(frames, input, run.tick - prev);
        jump = skill = false;
      }
    }
    if (run.tick - begin > 280) {
      frames = [];
      begin = run.tick;
      uncertain = true;
    }
    if (announced !== race.countdown) {
      if (race.countdown || announced) run.events.push({ type: 'count', value: race.countdown });
      announced = race.countdown;
    }
    predictRival(run.rival, other, target, dt);
    const wait = uncertain
      ? Math.min(2000, Math.max(120, broken * 250))
      : race.countdown
        ? 440
        : run.status === 'playing' || frames.length
          ? 164
          : 420;
    if (!pending && at - lastSync >= wait) void sync();
    race.notice =
      uncertain || at - net.syncedAt > 2200
        ? '正在重新连接'
        : run.status !== 'playing'
          ? '等待旅伴抵达'
          : '';
  }
  accept(first, 0);
  return controller;
}
