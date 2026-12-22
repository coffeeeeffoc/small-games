import { bearing, focus, places, spawn } from './trail.mjs';

// The physical cues refer to this game's compressed walking route. Sources for
// dates, addresses and tower heights are in docs/design/night-walk/README.md.
export const landmarks = {
  pearl: [
    0,
    '黄浦江东岸',
    '468 米',
    '东方明珠广播电视塔高 468 米。从外滩望过去，一大一小两颗亮球最先跳进眼里。',
    '把塔尖收进画面，下方留一点江面，等灯船经过。',
  ],
  customs: [
    1,
    '中山东一路 13 号',
    '1927 年',
    '今天这座海关大楼在 1927 年建成。这里更早的关署却是中式建筑，模样和钟楼大不相同。',
    '面对钟楼向左转，能把十二号的穹顶一起拍进来。',
  ],
  dome: [
    2,
    '中山东一路 12 号',
    '1923 年',
    '这座大楼在 1923 年建成。街面上长长的柱廊和中央的穹顶，是辨认它的两条线索。',
    '试着让路灯落在画面边缘，穹顶和柱廊居中。',
  ],
  peace: [
    3,
    '中山东一路 20 号',
    '1929 年',
    '绿色尖顶下是沙逊大厦。1929 年，华懋饭店在这里开业。沿南京东路走到江边，就会遇见它。',
    '找出尖顶和天空的分界线，用两倍焦距收进窗灯。',
  ],
  bridge: [
    4,
    '苏州河口',
    '1907 年',
    '这里曾经架着木桥。1907 年建成的外白渡桥改用钢桁架，把苏州河两岸连在一起。',
    '先看桥上一个个三角形，再把镜头压低，拍水里的金线。',
  ],
  hotel: [
    4,
    '北苏州路 20 号',
    '1934 年',
    '上海大厦原名百老汇大厦，1934 年竣工。它在苏州河北岸，和外滩隔着外白渡桥。',
    '把桥放在右边，楼顶层层退后的轮廓留在左边。',
  ],
  financial: [
    0,
    '浦东陆家嘴',
    '492 米',
    '上海环球金融中心高 492 米。楼顶透出的一小块天空，让人从江对岸也能一眼认出它。',
    '让梯形开口落在准星里，再退回一倍看两侧的邻居。',
  ],
  tower: [
    0,
    '浦东陆家嘴',
    '632 米',
    '上海中心大厦高 632 米。从黄浦江边仰望，楼身像一条盘旋向上的玻璃丝带。',
    '抬高镜头，看看相邻三栋摩天楼的顶部各像什么。',
  ],
  jinmao: [
    0,
    '浦东陆家嘴',
    '420.5 米',
    '金茂大厦高 420.5 米。它比相邻的两座高楼更矮，越向上越细，像一座层层收起的宝塔。',
    '顺着它向右看，先找开窗，再找扭转的塔身。',
  ],
};
const all = Object.keys(places);
export function subject(cam, time) {
  let best,
    quality = -1;
  for (const id of all) {
    const f = focus(cam, id, time);
    if (f.hit && f.quality > quality) {
      best = id;
      quality = f.quality;
    }
  }
  return best;
}
export function vantage(id) {
  const cam = spawn(landmarks[id][0]);
  const { yaw, pitch } = bearing(cam, id);
  return { ...cam, yaw, pitch };
}
export function validPose(p) {
  return (
    p &&
    [p.x, p.z, p.yaw, p.pitch, p.zoom].every(Number.isFinite) &&
    p.x >= -13.65 &&
    p.x <= -0.62 &&
    p.z >= -208.25 &&
    p.z <= 94 &&
    Math.abs(p.yaw) <= Math.PI &&
    p.pitch >= -0.77 &&
    p.pitch <= 1.18 &&
    p.zoom >= 1 &&
    p.zoom <= 3
  );
}
