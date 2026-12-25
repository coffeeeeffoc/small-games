import { GardenLesson, LESSONS, SKILLS, GOOD } from './generated/core.js';
import { GOLD, CREAM, GardenView } from './GardenView';

const results: Record<string, string> = {
  walk: '进入射程后花枪自动开火',
  dash: '冲刺时短暂免伤',
  blast: '圆内爆破，命中后眩晕',
  gale: '刮起旋风，推开并减速',
  cart: '直线撞击，命中后眩晕',
  horse: '战马冲锋，敌人转身逃跑',
  laser: '光束贯穿，后续伤害提高',
};

export class LessonPanel {
  lesson?: GardenLesson;
  open(kind: string, reduced: boolean) {
    this.lesson = new GardenLesson(Math.max(0, LESSONS.indexOf(kind)), !reduced);
  }
  action(id: string, reduced: boolean) {
    const l = this.lesson!;
    if (id === 'replay' || id === 'try') l.restart(id === 'replay');
    else this.lesson = new GardenLesson(l.index + (id === 'previous-lesson' ? -1 : 1), !reduced);
  }
  draw(
    u: GardenView,
    aim: { x: number; y: number; index: number } | null,
    leftHanded: boolean,
    reduced: boolean,
    trail: string,
    skillHint: string,
  ) {
    const l = this.lesson!,
      { state: s, kind, mode } = l;
    const demo = mode === 'demo',
      done = mode === 'done',
      walk = kind === 'walk',
      dash = kind === 'dash';
    const ready = l.active && !l.acted;
    const skill = SKILLS[kind];
    const { w, h, battle: b, top, left, right } = u,
      edge = b.y + b.h,
      foot = h - u.bottom - 7;
    const cx = (w + left - right) / 2,
      width = Math.min(450, w - left - right - 6),
      ink = GOOD[u.scene].ink;
    u.reduced = reduced;
    u.trail = GOOD[trail];
    u.drawBattle(s, aim);
    u.box(u.ui, 0, 0, w, b.y, ink, 0);
    u.line(u.ui, 0, b.y - 1, w, b.y - 1, GOLD, 2);
    if (!u.landscape) u.box(u.ui, 0, edge, w, h - edge, ink, 0);
    u.badge('back', '退出演练', 'back', left + 24, top + 24, 23);
    const name = walk ? '走位射击' : dash ? '闪电冲刺' : skill.name;
    const label = demo ? '演示' : done ? '完成' : '练习';
    u.heading(label + ' · ' + name, cx - 14, top + 12, 17, w - left - right - 142);
    u.heading(
      l.index + 1 + ' / ' + LESSONS.length + '   本局不计成绩',
      cx - 14,
      top + 37,
      13,
      w - left - right - 142,
      GOLD,
    );
    u.button(
      'try',
      demo ? '我来试' : done ? '再练习' : '练习中',
      w - right - 39,
      top + 24,
      76,
      44,
      demo || done,
      !demo && !done,
      '',
      15,
    );

    const gap = 8,
      bw = (width - 2 * gap) / 3;
    const labels = ['上一招', '重播', '下一招'];
    ['previous-lesson', 'replay', 'next-lesson'].forEach((id, i) =>
      u.button(id, labels[i], cx + (i - 1) * (bw + gap), foot - 22, bw, 44, i === 2, false, '', 16),
    );
    const y = u.landscape ? top + 108 : (edge + foot - 48) / 2;
    const leftSide = leftHanded;
    const x = walk ? cx - 28 : leftSide ? left + 38 : w - right - 38;
    const message =
      skillHint ||
      (l.acted
        ? results[kind]
        : walk
          ? '滑动屏幕移动，松手停下'
          : dash
            ? '点闪电，向右冲出'
            : '按住技能，拖向芽怪松手');
    const txtWidth = walk
      ? Math.min(260, w - 44)
      : u.landscape
        ? Math.min(135, w * 0.23)
        : Math.min(290, w - left - right - 96);
    const tx = walk
      ? cx
      : u.landscape
        ? x + (leftSide ? 1 : -1) * Math.min(42, txtWidth * 0.32)
        : cx + (leftSide ? 40 : -40);
    const ty = walk && u.landscape ? foot - 83 : u.landscape ? y + 59 : y;
    u.box(u.ui, tx - txtWidth / 2, ty - 21, txtWidth, 42, ink, 15, 243);
    u.text(message, tx, ty, 15, CREAM, txtWidth - 8, 39);
    if (!walk)
      u.badge(
        dash ? 'dash' : 'skill:0',
        name,
        dash ? 'bolt' : kind,
        x,
        y,
        25,
        !ready && !demo,
        true,
      );
    if (skillHint && ready) u.skillFocus(x, y, true, s.time);
    if (demo && !l.acted && s.time > 0.21) {
      const t = Math.min(1, (s.time - 0.21) / 0.95);
      const startY = walk ? b.y + b.h * 0.63 : y;
      const p = walk ? { x: x + 56, y: startY } : dash ? { x, y } : u.world(l.target.x, l.target.y);
      const ax = x + (p.x - x) * t,
        ay = startY + (p.y - startY) * t;
      if (walk) u.line(u.glints, x, startY, ax, ay, GOLD, 4);
      u.circle(u.glints, ax, ay, 17, '#183941', 143);
      u.circle(u.glints, ax, ay, 13, CREAM, 195);
      u.circle(u.glints, ax, ay, 14, GOLD, 255, 2);
    }
  }
}
