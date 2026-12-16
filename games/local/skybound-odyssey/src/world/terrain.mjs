import { Ink, blend, shade } from './ink.mjs';
import { LENGTH, landscape, smooth } from '../content.mjs';

import { breaksFor } from '../flight.mjs';

const water = `
  vec3 sea(vec2 uv) {
    float a=grit(uv*.08+clock*.017);
    float b=grit(uv*.44+vec2(.027,-.052)*clock);
    vec3 water=tile(vec2(.5,0.),uv*.05+vec2(b*.071,a*.14-clock*.058));
    vec3 froth=tile(vec2(.5,0.),uv*.095+vec2(clock*.024,-clock*.017));
    water=mix(water*vec3(.46,.81,.99),froth,.29);
    float fire=smoothstep(.69,.82,.48*a+.52*b);
    float shine=smoothstep(.31,.83,normalize(-E).x+.34);
    return water+vec3(1.,.75,.48)*(fire*2.+.24)*shine;
  }`;
const effects = {
  snow: `
    float l=grit(vec2(x*.056,z*.044));
    float wind=texture2D(grain,vec2(x*.18,z*.01)).g;
    vec3 c=tile(vec2(0.,.5),vec2((x+.66*l)*.102,z*.044));
    float treeShadow=smoothstep(.53,.72,grit(vec2(x*.032+z*.054,z*.119))+.12*smoothstep(0.,8.,a));
    vec3 dusk=mix(vec3(1.12,.987,.906),vec3(.574,.702,.93),treeShadow*.79+l*.21);
    c=mix(c,vec3(.93,.965,1.),.32)*dusk*ink;
    c+=(wind-.48)*.13+smoothstep(.92,.97,texture2D(grain,tex*vec2(.042,.029)).b)*.5;
    c+=vec3(.09,.06,.045)*smoothstep(-3.,6.,x);
    float cutoff=smoothstep(117.,147.,z)*(1.-smoothstep(248.,272.,z));
    float road=1.-smoothstep(4.4,6.9,a+l*1.3);
    vec3 path=vec3(.396,.464,.568)*(.78+.54*grit(tex*.227));
    path+=vec3(.55,.396,.085)*(1.-smoothstep(.07,.15,abs(a-4.54)));
    path+=vec3(.54,.48,.43)*(1.-smoothstep(.08,.126,a))*step(3.,mod(z,6.));
    c=mix(c,path,cutoff*road*(1.-.69*smoothstep(.49,.69,grit(tex*.049))));
  `,
  bough: `
    float n=grit(vec2(x*.079,z*.049));
    vec2 uv=vec2((x+.34*sin(z*.25)+n*.59)*.23,z*.052);
    vec3 c=tile(vec2(.5),uv)*ink;
    float line=grit(uv*vec2(3.2,1.2));
    c*=.57+.25*n+.41*line;
    float canopy=grit(vec2(uv.x*.43,z*.108));
    c*=vec3(.55,.61,.78)+smoothstep(.31,.64,canopy)*vec3(.62,.59,.49);
    float moss=smoothstep(4.,6.3,a+2.5*(line-.4));
    c=mix(c,vec3(.34,.511,.064)*(.48+.98*line),moss*.92);
    vec3 snow=tile(vec2(0.,.5),vec2(x*.102,z*.044));
    float thaw=smoothstep(6.,15.,z+11.*n-9.*canopy+.39*a);
    c=mix(snow*vec3(.94,.95,1.),c,thaw);
  `,
  falls: `
    float n=grit(tex*.06);
    vec3 c=sea(tex)*vec3(.93,1.18,1.12)*ink;
    c=mix(c,vec3(.121,.387,.56),.49*smoothstep(.39,.71,grit(vec2(x*.02,z*.015))));
    c+=vec3(.71,.91,.87)*smoothstep(.62,.78,n+.17*grit(tex*.14));
    c=mix(c,mist,.27*smoothstep(.4,.69,n));
  `,
  meadow: `
    vec3 c=tile(vec2(0.),tex*.179);
    float n=grit(tex*.03);
    float brook=1.-smoothstep(2.1,3.2,abs(x-6.*sin(z*.032)+n*2.));
    c=mix(c,vec3(.91,.79,.37),.29*(1.-smoothstep(1.,4.6,a)));
    c*=ink*(.84+.26*n);
    c=mix(c,sea(tex)*1.17,brook);
    c+=vec3(.8,.88,.64)*(1.-smoothstep(0.,.2,abs(.56-brook)));
  `,
  rail: `
    float s=mod(z,28.);
    float t=abs(fract(x*.85)-.5);
    float stripes=max(1.-smoothstep(.006,.023,t),1.-smoothstep(.026,.09,abs(mod(s,4.)-2.)));
    vec3 copper=vec3(.184,.419,.475);
    vec3 c=mix(copper,vec3(.74,.39,.146),smoothstep(4.87,4.94,a));
    c+=vec3(.49,.37,.241)*(1.-smoothstep(.02,.089,abs(a-4.36)));
    c*=.86+.31*grit(vec2(x*.27,z*.06));
    c+=vec3(.59,.436,.27)*stripes*.43;
    c*=ink;
    c+=vec3(.49,.35,.27)*smoothstep(.87,.998,abs(sin(.51*x+.17*z)));
    c*=.22+.78*smoothstep(.11,.33,min(s,28.-s));
    c+=vec3(.81,.54,.21)*(1.-smoothstep(.02,.083,abs(min(s,28.-s)-.38)));
    if(z<70.){
      float row=floor(z*1.51);
      vec2 tileuv=vec2(x*1.72+.5*mod(row,2.),z*1.51);
      float line=fract(tileuv.x);
      float stain=grit(floor(tileuv)*.57);
      c=vec3(.84,.321,.121)*(.74+.74*stain)*ink;
      c*=.69+.45*sin(line*3.1416);
      c+=vec3(.41,.219,.142)*smoothstep(.56,.97,line);
      c*=.68+.32*smoothstep(0.,.29,fract(tileuv.y));
      c*=.73+.27*smoothstep(0.,.064,line);
      c+=vec3(.34,.248,.143)*(1.-smoothstep(.11,.17,a));
      vec3 ivy=tile(vec2(0.),tex*.179);
      c=mix(ivy,c,smoothstep(2.1,8.,z-12.*grit(tex*.12)+2.91));
    }else if(z<178.){
      float tie=fract(z*.779);
      vec3 wood=vec3(.59,.317,.171)*(.52+.79*grit(tex*vec2(.062,.752)));
      wood*=.52+.54*smoothstep(.03,.17,tie);
      wood+=vec3(.21,.173,.185)*smoothstep(.63,.68,tie);
      c=mix(wood,vec3(.165,.124,.178)*(.42+1.06*grit(tex*.87)),smoothstep(.67,.72,tie));
      float track=min(abs(a-1.77),abs(a-4.1));
      c*=.53+.47*smoothstep(.115,.32,track);
      c+=vec3(.74,.631,.54)*(1.-smoothstep(.079,.16,track));
      c+=vec3(.89,.573,.27)*(1.-smoothstep(.07,.167,length(vec2(track-.21,tie-.43))));
    }
  `,
  city: `
    float f=grit(tex*.07);
    vec3 c=vec3(.19,.205,.37)*(.96+f*.22)+vec3(.11,.14,.28)*pow(f,2.);
    c+=vec3(.63,.36,.16)*(1.-smoothstep(.044,.087,abs(a-2.44)))*step(3.,mod(z,8.));
    c+=vec3(.46,.93,1.21)*(1.-smoothstep(.049,.091,abs(a-5.47)));
    c+=vec3(.91,.129,.25)*(1.-smoothstep(.07,.165,abs(a-6.2)));
    c+=vec3(.1,.27,.374)*exp(-abs(a-5.47)*1.8);
    c+=vec3(.29,.104,.21)*smoothstep(.6,.85,grit(tex*vec2(.09,.04)));
    if(z<41.&&a<7.4){
      vec2 slab=fract(tex*vec2(.27,.34));
      c=vec3(.232,.197,.36)*(.71+.77*grit(tex*.223));
      c+=vec3(.15,.19,.31)*(1.-smoothstep(.009,.023,min(slab.x,slab.y)));
      c+=vec3(.1,.74,.79)*(1.-smoothstep(.038,.085,abs(a-5.6)));
    }
    if(z>103.&&z<143.&&a<6.4){
      float tread=fract((z-103.)*.571);
      c=vec3(.462,.326,.497)*(.82+.29*grit(tex*.027));
      c*=.42+.59*smoothstep(.04,.17,tread);
      c+=vec3(.664,.412,.138)*smoothstep(.895,.973,tread);
      c+=vec3(.312,.428,.513)*step(5.36,a);
    }
    if(z>303.){
      float foam=grit(tex*.094+clock*.067)+grit(tex*.153)*.36;
      float incoming=smoothstep(309.,327.,z+12.*(foam-.57)-1.27*a);
      c=mix(c,sea(tex)*vec3(.79,.94,1.),incoming);
      c+=vec3(.43,.59,.56)*smoothstep(.43,.86,foam)*incoming;
      c+=vec3(.44,.57,.65)*smoothstep(.12,.3,incoming)*(1.-smoothstep(.39,.82,incoming));
    }
    if(a>8.4)c*=.686;
    if(a>11.41&&a<11.6&&mod(z,6.)>2.)c+=vec3(.61,.497,.336);
    c*=ink;
  `,
  tide: `
    vec3 c=sea(tex)*ink;
    float foam=smoothstep(.48,.74,grit(vec2(x*.189+clock*.091,z*.117))+.13*sin(x*.71+z*.113+clock*2.));
    c+=vec3(.82,.91,.96)*foam*(.53+smoothstep(7.,12.,a)*.48);
    c+=vec3(.67,.58,.53)*smoothstep(321.,340.,z+foam*6.)*grit(tex*.143+vec2(clock*.052,0.));
  `,
  rift: `
    vec2 q=tex*.041;
    q+=.16*vec2(grit(q*.8+clock*.031),grit(q*1.85-clock*.048));
    vec3 magma=texture2D(grain,q).rgb;
    float fire=.81*magma.r+.20*grit(q*3.3-clock*.032);
    vec3 c=mix(vec3(.18,.069,.163),vec3(.862,.14,.079),smoothstep(.29,.52,fire));
    c=mix(c,vec3(1.4,.63,.068),smoothstep(.48,.58,fire));
    c+=vec3(1.24,.97,.6)*smoothstep(.617,.83,fire);
    c+=vec3(.42,.21,.064)*smoothstep(.58,.71,magma.g);
    c=mix(c*.89,vec3(.21,.111,.156),.76*smoothstep(.41,.75,grit(q*1.56-clock*.014)));
  `,
};
export function terrainPaint(paints, art) {
  const cache = {};
  return (key) => {
    if (cache[key]) return cache[key];
    const surface = paints.shader(
      `
      uniform sampler2D atlas;
      vec3 tile(vec2 slot,vec2 coord) {
        vec2 wrap=abs(fract(coord*.5)*2.-1.);
        return texture2D(atlas,slot+.007+wrap*.486).rgb;
      }
      ${water}
      void main() {
        float x=tex.x,z=tex.y,a=abs(x);
        ${effects[key]}
        if(${key === 'falls' || key === 'tide' ? 'true' : 'false'}){
          c=mix(c,mist,smoothstep(46.,146.,range)*.63);
        }
        gl_FragColor=vec4(haze(c),1.);
      }`,
      {},
      { atlas: { value: art.get('textures') } },
    );
    cache[key] = surface;
    return surface;
  };
}

export const cityDepth = (s) => -5.68 * smooth(136, 166, s) * smooth(285, 264, s);

export function floorHeight({ key, s, bank }, x) {
  const a = Math.abs(x);
  let h = x * bank;
  if (key === 'bough') h -= 0.016 * x * x * smooth(0, 18, s);
  if (key === 'rail')
    h -=
      (0.012 * x * x + (1 - smooth(51, 72, s)) * a * 0.27) * smooth(0, 21, s) * smooth(336, 309, s);
  if (key === 'tide') h += 0.045 * x * Math.cos(s * 0.089) * smooth(0, 16, s);
  if (key === 'snow' || key === 'meadow') {
    const rise = smooth(4.5, 14, a),
      crest = Math.sin(s * 0.04 + x * 0.26) * 0.8 + Math.cos(x * 0.31 - s * 0.068) * 0.76;
    let rim =
      key === 'meadow'
        ? 1 + x * 0.079
        : x > 0
          ? -2.2 - 0.27 * Math.max(0, x - 10)
          : 3.4 - 0.13 * Math.max(0, a - 10);
    if (key === 'snow') rim -= smooth(78, 101, s) * smooth(182, 145, s) * 4;
    h += rise * (rim + crest);
  }
  return h;
}
export function location(run, d, x = 0, above = 0) {
  const frame = landscape(run, d);
  return [frame.x + x, frame.y + floorHeight(frame, x) + above, -d];
}
function ridge(key, s, x, frame) {
  const a = Math.abs(x);
  let h = floorHeight(frame, x),
    col = 0xffffff;
  switch (key) {
    case 'snow': {
      h += smooth(7, 20, a) * 0.37 * Math.sin(x * 1.51 + s * 0.39);
      col = blend(0xffffff, 0x82a4eb, smooth(4, 10, a) * 0.43);
      break;
    }
    case 'bough': {
      h -= smooth(4.9, 7.6, a) * (2.44 + 0.31 * Math.sin(s * 0.24 + x));
      col = shade(0xffebd2, 1 - smooth(2.7, 7, a) * 0.46);
      break;
    }
    case 'meadow':
      col = blend(0xffffff, 0x679470, smooth(6, 24, a));
      break;
    case 'falls':
      h = -frame.y - 39 + Math.sin(s * 0.071 + x * 0.13) * 0.42;
      col = 0x9dbeb3;
      break;
    case 'rift':
      h = -0.55 * frame.y - 15.2 + Math.sin(s * 0.094 + x * 0.078) * 1.49;
      break;
    case 'tide': {
      h +=
        smooth(5, 12, a) *
        (1.4 * Math.sin(0.165 * x + 0.085 * s) + 0.86 * Math.sin(x * 0.45 + s * 0.086));
      col = blend(0xcaf2ff, 0x525fbb, smooth(5, 32, a));
      break;
    }
    case 'city':
      h += cityDepth(s);
      // A short flight of stairs has individual treads; the board slides on
      // the continuous tangent above them, keeping the camera smooth.
      if (s > 103 && s < 143 && a < 6.4) h -= ((s - 103) % 1.75) * 0.154;
      break;
    case 'rail':
      col = blend(0xfff7ec, 0x80767c, smooth(3.8, 5.91, a));
      break;
  }
  let inset = 0;
  if (key === 'snow' || key === 'meadow') {
    inset = smooth(308, LENGTH, s) * smooth(4, 15, a) * (7 + 3.1 * Math.cos(x));
    h -= inset * 0.58;
  }
  if (key === 'tide' && s > 316) h -= smooth(319, LENGTH, s) * smooth(5, 18, a) * 2.4;
  return [frame.x + x, frame.y + h, -(frame.n * LENGTH + s) + inset, col, x, s];
}
// Break the actual ski surface. A second, inset lip catches the sun and
// hanging shards give the far side a readable face when seen edge-on.
function rim(run, gap, key, stone, glow) {
  const sea = key === 'tide';
  const air = gap.thermal || sea || (key === 'city' && gap.d % LENGTH > 150);
  const dark = sea ? 0x16466b : key === 'bough' ? 0x391631 : key === 'meadow' ? 0x30305e : 0x323662;
  const ice =
    key === 'snow' ? 0xb5e6ff : key === 'meadow' ? 0xa7cf57 : key === 'bough' ? 0xff9240 : 0x8994bf;
  const far = gap.d + gap.width;
  for (const d of [gap.d, far]) {
    for (let i = -18; i < 18; i++) {
      const x = i * 0.5;
      const pt = (dx, h, z = 0) => location(run, d + z, x + dx, h);
      if (!air) {
        const depth = 1.19 + Math.sin(i * 37 + 3) * 0.63;
        const lip = 0.18 + Math.abs(Math.sin(i * 1.8)) * 0.62;
        const ridge = 1.38 + Math.sin(i * 0.76) * 0.61;
        const ledge = d === far ? -0.43 : 0.43;
        const rock = shade(dark, 0.87 + 0.31 * Math.sin(7 * i));
        stone.face(
          [pt(0, 0), pt(0.5, 0), pt(0.52, -11), pt(-0.02, -11)],
          [dark, dark, 0x17142e, 0x231531],
        );
        stone.face(
          [
            pt(0, 0),
            pt(0.5, 0),
            pt(0.53, -ridge * 1.4, ledge),
            pt(0.11, -ridge * 3.13, ledge * 0.54),
          ],
          [ice, shade(ice, 0.58), rock, shade(rock, 0.41)],
        );
        stone.face(
          [
            pt(0.43, -ridge, ledge),
            pt(0.56, 0),
            pt(0.71, -ridge * 3.41, ledge * 0.37),
            pt(0.17, -ridge * 5.15, ledge * 0.43),
          ],
          [shade(rock, 1.29), rock, shade(rock, 0.86), shade(rock, 0.38)],
        );
        stone.face(
          [
            pt(0, 0),
            pt(0.5, 0),
            pt(0.5, -lip, d === far ? -0.15 : 0.15),
            pt(0, -lip, d === far ? -0.18 : 0.18),
          ],
          [ice, ice, dark, dark],
        );
        stone.face(
          [pt(0, 0.035), pt(0.5, 0.045), pt(0.23, -depth, d === far ? -0.33 : 0.33)],
          [ice, key === 'snow' ? 0xfff3ef : ice, dark],
        );
      }
      if (Math.abs(x + 0.25) > 5.6) continue;
      glow.rod(pt(0, 0.066), pt(0.5, 0.066), 0.083, 0.083, d === far ? 0x80ffe5 : 0xff8529, 5);
      if (d === gap.d && i % 2 === 0)
        glow.rod(pt(0, 0.09, -0.52), pt(0.44, 0.09, -0.52), 0.072, 0.072, 0xffec99, 5);
    }
  }
  for (const side of [-1, 1]) {
    const at = (d, x, y) => location(run, d, x * side, y);
    for (const d of [gap.d, far]) {
      const color = d === far ? 0x75f6e9 : 0xffb349;
      const top = at(d, 5.4, 2.64);
      glow.rod(at(d, 5.4, -0.07), top, 0.043, 0.024, color, 6);
      glow.rod(top, at(d, 5.4, 3.01), 0.122, 0.008, 0xfff4b2, 6);
      for (let j = 0; j < 4; j++) {
        const vertex = (v, t) =>
          at(d + v * 2.53, 5.42 + Math.sin(v * 6) * 0.22, 2.56 - v * 0.38 - t);
        const t = j / 4,
          u = (j + 1) / 4;
        stone.face(
          [vertex(t, 0), vertex(u, 0), vertex(u, 0.74 * (1 - u)), vertex(t, 0.74 * (1 - t))],
          d === far ? 0x0ca1aa : 0xd92424,
        );
        glow.rod(vertex(t, 0), vertex(u, 0), 0.019, 0.019, color);
      }
    }
    // Both lines start on the useful jump interval and curve over the void.
    for (let i = 0; i < 26; i++) {
      const arc = (t) =>
        at(gap.d - 12 + t * (gap.width + 16), 4.5 - t * 0.55, 0.08 + 2.75 * 4 * t * (1 - t));
      glow.rod(arc(i / 26), arc((i + 1) / 26), 0.044, 0.044, i % 3 ? 0xffb836 : 0xfff6bc, 5);
    }
    for (let i = 0; i < 3; i++) {
      const d = gap.d - 6 - i * 5;
      const a = at(d, 0, 0.105),
        b = at(d - 1.6, 1.7, 0.105);
      glow.rod(a, b, 0.118, 0.118, 0xff9a0d, 5);
      glow.rod(at(d - 0.22, 0, 0.13), at(d - 1.82, 1.7, 0.13), 0.055, 0.055, 0xffefaf, 5);
    }
    if (air)
      for (let i = 0; i < 11; i++) {
        const p = i * 0.51;
        const d = gap.d + gap.width * 0.54;
        glow.rod(at(d, p, 0.12), at(d, p + 0.5, 0.12), 0.12, 0.12, 0xff6247, 6);
        for (let j = 0; j < 4; j++) {
          const arc = (k) =>
            at(d + Math.sin(k * 0.83 + p * 0.7), p + Math.cos(p + k * 1.5) * 0.26, 0.14 - 1.4 * k);
          glow.rod(arc(j), arc(j + 1), 0.046, 0.027, j ? 0xa896e1 : 0xff7554, 4);
        }
      }
  }
}

export function* ground({ run, group, key, base, mat, stone, glow, paint }) {
  const gaps = breaksFor(run, base / LENGTH);
  for (const gap of gaps) rim(run, gap, key, stone, glow);
  if (!effects[key]) return;
  const a = new Ink();
  const half = {
    bough: 7.7,
    rail: 5.94,
    city: 15.6,
    snow: 27,
    meadow: 65,
    rift: 80,
    falls: 166,
    tide: 134,
  }[key];
  const sections = key === 'rail' ? 18 : 38;
  const start = base === 0 ? -16 : 0;
  const end = base + LENGTH >= run.length ? LENGTH + 34 : LENGTH;
  let strips = 0;
  for (let s = start; s <= end; s += key === 'city' && s >= 100 && s < 144 ? 0.25 : 2) {
    if (++strips % 48 === 0) yield;
    const frame = landscape(run, base + s);
    frame.n = base / LENGTH;
    frame.s = s;
    frame.key = key;
    const cut =
      key !== 'tide' && gaps.some((g) => !g.thermal && base + s > g.d && base + s <= g.d + g.width);
    for (let i = 0; i <= sections; i++) {
      const t = (i / sections) * 2 - 1,
        x = half * (half > 18 ? 0.52 * t + 0.48 * t * t * t : t);
      const j = a.count;
      a.point(...ridge(key, s, x, frame));
      if (s > start && i && (!cut || Math.abs(x) > 8.5))
        a.quad(j - sections - 2, j - sections - 1, j, j - 1);
    }
  }
  a.attach(group, mat(key));
  if (key === 'snow') {
    for (const side of [-1, 1]) {
      const crags = new Ink();
      for (let i = 0; i <= LENGTH; i += 2) {
        const frame = landscape(run, base + i);
        frame.n = base / LENGTH;
        const [x, y, z] = ridge(key, i, side * half, frame);
        const shake = Math.sin(i * 0.66) * 1.32 + Math.sin(i * 0.165) * 3.35;
        const k = crags.count;
        crags.point(x, y, z, 0xffefed);
        crags.point(x + side * shake, y - 3.6 + shake * 0.62, z, 0x7c95bf);
        crags.point(x - side * 1.35, y - 15 + shake, z, 0x3b406a);
        crags.point(x - side * 12, y - 32 + shake * 2, z, 0x342b53);
        if (i) for (let j = 0; j < 3; j++) crags.quad(k + j - 4, k + j - 3, k + j + 1, k + j);
      }
      group.add(crags.mesh(paint.stone, true));
    }
  }
  if (key === 'bough') {
    // Rounded underside with fluted edges, growing directly into the flying trunk.
    for (const side of [-1, 1]) {
      for (let s = 0; s <= LENGTH; s += 3) {
        const p = location(run, base + s, 7.55 * side, -2.28);
        stone.point(...p, 0x89562e);
        stone.point(p[0] - 7.55 * side, p[1] - 5, p[2], 0x331932);
        const j = stone.count;
        if (s) stone.quad(j - 4, j - 3, j - 1, j - 2);
      }
    }
  }
  if (key === 'city' || key === 'rail') {
    for (const side of [-1, 1]) {
      yield;
      for (let s = 0; s <= LENGTH; s += 4) {
        let [x, y, z] = location(run, base + s, side * half);
        if (key === 'city') y += cityDepth(s);
        stone.point(x, y, z, 0x584152);
        stone.point(x, y - 2.7, z, 0x231d47);
        const j = stone.count;
        if (s) stone.quad(j - 4, j - 3, j - 1, j - 2);
        if (s !== LENGTH) {
          const p = location(
            run,
            base + s + 4,
            side * half,
            0.084 + (key === 'city' ? cityDepth(s + 4) : 0),
          );
          glow.rod([x, y + 0.084, z], p, 0.066, 0.066, key === 'city' ? 0xf9c6ff : 0xffc16b, 5);
        }
      }
    }
  }
  if (key === 'tide') {
    yield;
    barrel({ run, group, base, mat });
    const crest = new Ink();
    for (let i = 0; i <= 93; i++) {
      const t = i / 93,
        x = (t - 0.5) * 179;
      const [a, b, c] = location(run, base + LENGTH - 0.01, x);
      const p = crest.count;
      const depth = 0.7 + 0.4 * Math.cos(x * 0.92);
      for (let j = 0; j <= 8; j++) {
        const u = j / 8;
        crest.point(
          a,
          b - 0.043 - 22 * u * u,
          c - u * (4 + depth),
          blend(0xcef6ff, 0xff8a5a, u * u),
          x,
          LENGTH + u * 12,
        );
        const k = p + j;
        if (i && j) crest.quad(k - 10, k - 1, k, k - 9);
      }
    }
    crest.attach(group, mat('tide'));
  }
}
function barrel({ run, base, group, mat }) {
  const wave = new Ink();
  for (let i = 0; i <= 112; i++) {
    const s = 27 + i * 2,
      d = base + s;
    const profile = smooth(27, 116, s) * smooth(251, 195, s);
    const frame = landscape(run, d);
    for (let k = 0; k <= 28; k++) {
      const j = wave.count;
      const t = k / 28,
        angle = t * (0.55 + profile * 3.48);
      const radius = 12 + 0.45 * Math.sin(s * 0.16 + t * 4);
      const x = 6.33 + radius * Math.sin(angle);
      const y = radius * (1 - Math.cos(angle)) * (0.29 + profile * 0.62);
      const tint = blend(0x207e98, 0xddfffe, t ** 2);
      wave.point(
        frame.x + x,
        frame.y + y - 0.66 + Math.sin(s * 0.17 + t) * 0.49,
        -d,
        tint,
        7 + t * 27,
        s,
      );
      if (i && k) wave.quad(j - 30, j - 29, j, j - 1);
    }
  }
  wave.attach(group, mat('tide'));
}
