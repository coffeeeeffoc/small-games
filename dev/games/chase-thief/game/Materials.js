import * as cc from '../vendor/cocos/cc.js';
import { installMaterials as installUI } from './UiMaterials.js';

const CAMERA = [
  ['mat4', 'cc_matView'],
  ['mat4', 'cc_matViewInv'],
  ['mat4', 'cc_matProj'],
  ['mat4', 'cc_matProjInv'],
  ['mat4', 'cc_matViewProj'],
  ['mat4', 'cc_matViewProjInv'],
  ...[
    'cc_cameraPos',
    'cc_surfaceTransform',
    'cc_screenScale',
    'cc_exposure',
    'cc_mainLitDir',
    'cc_mainLitColor',
    'cc_ambientSky',
    'cc_ambientGround',
    'cc_fogColor',
    'cc_fogBase',
    'cc_fogAdd',
    'cc_nearFar',
    'cc_viewPort',
  ].map((n) => ['vec4', n]),
];
const LOCAL = [
  ['mat4', 'cc_matWorld'],
  ['mat4', 'cc_matWorldIT'],
  ...[
    'cc_lightingMapUVParam',
    'cc_localShadowBias',
    'cc_reflectionProbeData1',
    'cc_reflectionProbeData2',
    'cc_reflectionProbeBlendData1',
    'cc_reflectionProbeBlendData2',
  ].map((n) => ['vec4', n]),
];
function block(version, name, fields) {
  const lines = fields.map(([t, n]) => t + ' ' + n + ';').join('\n');
  return version === 3
    ? 'layout(std140) uniform ' + name + ' {\n' + lines + '\n};'
    : fields.map(([t, n]) => 'uniform ' + t + ' ' + n + ';').join('\n');
}
const textures = new Set(['city-facade', 'city-road', 'city-horizon', 'city-silhouette']);

function source(version        , name        ) {
  const textured = textures.has(name);
  const sample = version === 3 ? 'texture' : 'texture2D';
  const input = version === 3 ? 'in' : 'attribute';
  const vout = version === 3 ? 'out' : 'varying';
  const vin = version === 3 ? 'in' : 'varying';
  const vert = [
    'precision highp float;',
    block(version, 'CCCamera', CAMERA),
    block(version, 'CCLocal', LOCAL),
    input + ' vec3 a_position;',
    input + ' vec3 a_normal;',
    input + ' vec4 a_color;',
    input + ' vec2 a_texCoord;',
    vout + ' vec3 worldPos;',
    vout + ' vec3 worldNormal;',
    vout + ' vec4 tint;',
    vout + ' vec2 uv;',
    'void main(){vec4 p=cc_matWorld*vec4(a_position,1.0);worldPos=p.xyz;',
    'worldNormal=normalize(mat3(cc_matWorldIT)*a_normal);tint=a_color;uv=a_texCoord;',
    'gl_Position=cc_matViewProj*p;}',
  ].join('\n');
  // One warm key light, a cool sky fill and bounced light off the promenade.
  // Keep the three opaque surface families separate from the translucent shadows.
  const shading                         = {
    'city-horizon': `
      vec3 sky=${sample}(mainTexture,uv).rgb;
      c.rgb*=mix(sky,vec3(.035,.539,.841),smoothstep(.731,.79,uv.y));
    `,
    'city-silhouette': 'c.a*=' + sample + '(mainTexture,uv).a;',
    'city-shadow': '',
    'city-sea': `
      vec2 t=uv;
      float ripples=sin(t.y*12.7+sin(t.x*3.7+t.y*.56)*1.7);
      float trace=sin(t.y*21.3+t.x*2.+cos(t.x*2.58+t.y*5.5));
      float fleck=smoothstep(1.44,1.9,ripples+trace);
      vec3 coast=mix(vec3(.02,.75,.82),vec3(.045,.441,.788),smoothstep(7.,41.,dist));
      coast+=vec3(.034,.094,.086)*(.5+.5*ripples)+vec3(.73,.72,.60)*fleck;
      c.rgb*=mix(coast,vec3(.035,.539,.841),smoothstep(21.,66.,dist));
    `,
    'city-road': `
      vec2 tile=fract(vec2(uv.x/4.55+.379,-uv.y/5.15+.15));
      vec3 slab=${sample}(mainTexture,tile).rgb;
      float closeUp=1.0-smoothstep(11.,42.,dist);
      vec3 stone=mix(vec3(.88,.835,.78),slab,.22+.73*closeUp);
      c.rgb*=stone*vec3(1.05,1.116,1.19);
      float lit=smoothstep(-.19,.2,uv.x*.44+1.23+.61*sin(uv.y*.132+uv.x*.34)+.19*cos(uv.y*.54));
      c.rgb*=mix(vec3(.674,.768,.932),vec3(1.055,1.028,.987),lit);
      c.rgb+=vec3(.036,.038,.028)*lit*(1.-smoothstep(2.,23.,dist))*stone.r;
    `,
    'city-facade': `
      vec3 wall=${sample}(mainTexture,uv).rgb;
      float bloom=smoothstep(12.,52.,dist);
      vec2 dx=vec2(.00061,0.);
      vec2 dy=dx.yx;
      vec3 soft=(${sample}(mainTexture,uv+dx).rgb+${sample}(mainTexture,uv-dx).rgb
          +${sample}(mainTexture,uv+dy).rgb+${sample}(mainTexture,uv-dy).rgb)*.25;
      wall=mix(wall,soft,.24+bloom*.68);
      c.rgb*=mix(wall,vec3(dot(wall,vec3(.24,.64,.12))),.085+bloom*.16);
      float street=smoothstep(.0,.46,1.0-fract(uv.y*2.));
      float awning=smoothstep(.0,.086,abs(fract(uv.y*2.)-.665));
      float lit=smoothstep(-.35,.4,sun);
      c.rgb*=mix(vec3(.71,.82,.96),vec3(1.086,1.017,.946),lit)*(.82+.12*street+.06*awning);
    `,
    'city-athlete': `
      float rim=pow(clamp(1.-dot(n,eye),0.,1.),3.);
      float skin=step(.76,c.r)*step(c.b,.64)*step(.47,c.g);
      float hair=1.-smoothstep(.18,.30,max(c.r,c.b));
      float cloth=(1.-skin)*(1.-hair);
      float fold=sin(uv.y*43.+sin(uv.x*25.))*.012+sin((uv.x+uv.y)*117.)*.006;
      vec3 hemi=mix(vec3(.62,.61,.69),vec3(.76,.86,1.05),n.y*.5+.5);
      float light=smoothstep(-.09,.68,sun);
      vec3 warm=vec3(.35,.293,.19)*light+vec3(.095,.053,.022)*max(0.,-n.y);
      c.rgb*=hemi+warm+vec3(fold*cloth);
      c.rgb+=vec3(.97,.71,.44)*rim*(.09+.38*smoothstep(-.26,.66,sun));
      c.rgb+=vec3(.40,.63,1.)*rim*.24*max(0.,-n.x);
      c.rgb+=vec3(.99,.91,.81)*pow(spec,20.)*(.10+.09*hair);
      c.rgb+=vec3(.17,.17,.21)*hair*pow(max(0.,n.y*.89+.12),7.);
      c.rgb+=skin*vec3(.065,.019,.008)*max(0.,1.-abs(sun*3.));
    `,
    'city-hardware': `
      float gold=1.-step(.3,c.a);
      float wood=step(.48,c.a)*(1.-step(.61,c.a));
      float edge=pow(clamp(1.-abs(dot(n,eye)),0.,1.),4.);
      vec3 paint=c.rgb;
      float grain=sin(uv.y*59.+2.*sin(uv.x*9.3)+sin(uv.x*27.+uv.y*7.));
      paint*=1.+wood*.046*grain;
      paint*=vec3(.785,.824,.91)+n.y*vec3(.083,.107,.12)+smoothstep(-.15,.77,sun)*vec3(.446,.358,.218);
      paint+=vec3(.97,.94,.81)*((.16+.18*gold)*pow(spec,25.)+.104*edge)*(1.-wood*.84);
      paint+=vec3(.066,.036,.008)*max(sun,0.);
      float sheen=pow(max(0.,1.-abs(dot(n,eye)-.693)*5.),3.);
      c.rgb=mix(paint,c.rgb*vec3(1.03,.985,.865)+vec3(.23,.19,.10)*sheen+vec3(.36,.30,.16)*pow(spec,12.),gold);
      c.a=1.;
    `,
    'city-solid': `
      float fill=.5+.5*n.y;
      c.rgb*=mix(vec3(.57,.649,.79),vec3(.798,.853,.948),fill)+max(0.,sun)*vec3(.395,.318,.182);
      c.rgb+=pow(spec,18.)*vec3(.119,.094,.061);
    `,
  };
  const frag = [
    'precision highp float;',
    block(version, 'CCCamera', CAMERA),
    vin + ' vec3 worldPos;',
    vin + ' vec3 worldNormal;',
    vin + ' vec4 tint;',
    vin + ' vec2 uv;',
    textured ? 'uniform sampler2D mainTexture;' : '',
    version === 3 ? 'out vec4 fragColor;' : '',
    `void main(){
      vec4 c=tint;
      vec3 n=normalize(worldNormal);
      vec3 key=normalize(vec3(-.66,.874,.39));
      vec3 eye=normalize(cc_cameraPos.xyz-worldPos);
      float sun=dot(n,key);
      float spec=max(0.,dot(n,normalize(key+eye)));
      float dist=length(worldPos-cc_cameraPos.xyz);`,
    shading[name],
    name === 'city-horizon' || name === 'city-sea'
      ? ''
      : `
      float haze=smoothstep(13.,115.,dist);
      c.rgb=mix(c.rgb,vec3(.632,.832,.956),.83*haze);
    `,
    (version === 3 ? 'fragColor' : 'gl_FragColor') + '=c;}',
  ].join('\n');
  return { vert, frag };
}
let installed = false;
export function installMaterials(sourceWeb = true) {
  if (installed) return;
  installed = true;
  if (sourceWeb) installUI(cc);
  for (const [i, name] of [
    'city-solid',
    'city-facade',
    'city-road',
    'city-shadow',
    'city-athlete',
    'city-horizon',
    'city-hardware',
    'city-silhouette',
    'city-sea',
  ].entries()) {
    const textured = textures.has(name);
    const transparent = name === 'city-shadow' || name === 'city-silhouette';
    const program = 'chase/' + name;
    const effect = new cc.EffectAsset();
    effect.name = name;
    effect.techniques = [
      {
        passes: [
          {
            program,
            properties: textured ? { mainTexture: { value: 'white' } } : {},
            rasterizerState: { cullMode: cc.gfx.CullMode.NONE },
            depthStencilState: { depthTest: true, depthWrite: !transparent },
            blendState: {
              targets: [
                {
                  blend: transparent,
                  blendSrc: cc.gfx.BlendFactor.SRC_ALPHA,
                  blendDst: cc.gfx.BlendFactor.ONE_MINUS_SRC_ALPHA,
                },
              ],
            },
          },
        ],
      },
    ]       ;
    effect.shaders = [
      {
        name: program,
        hash: 8845520 + i,
        glsl3: source(3, name),
        glsl1: source(1, name),
        builtins: {
          globals: {
            blocks: [{ name: 'CCCamera', defines: [] }],
            samplerTextures: [],
            buffers: [],
            images: [],
          },
          locals: {
            blocks: [{ name: 'CCLocal', defines: [] }],
            samplerTextures: [],
            buffers: [],
            images: [],
          },
          statistics: {},
        },
        defines: [],
        attributes: [
          { name: 'a_position', format: cc.gfx.Format.RGB32F, location: 0, defines: [] },
          { name: 'a_normal', format: cc.gfx.Format.RGB32F, location: 1, defines: [] },
          { name: 'a_color', format: cc.gfx.Format.RGBA32F, location: 2, defines: [] },
          { name: 'a_texCoord', format: cc.gfx.Format.RG32F, location: 3, defines: [] },
        ],
        blocks: [],
        samplerTextures: textured
          ? [
              {
                name: 'mainTexture',
                binding: 0,
                type: cc.gfx.Type.SAMPLER2D,
                count: 1,
                stageFlags: cc.gfx.ShaderStageFlagBit.FRAGMENT,
              },
            ]
          : [],
        buffers: [],
        images: [],
        textures: [],
        samplers: [],
        subpassInputs: [],
      },
    ]       ;
    effect.onLoaded();
  }
}
export function material(name        , texture               ) {
  const m = new cc.Material();
  m.initialize({ effectName: name });
  if (texture) m.setProperty('mainTexture', texture);
  return m;
}
