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
function source(version, textured, road, actor = false, skybox = false) {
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
  const frag = [
    'precision highp float;',
    block(version, 'CCCamera', CAMERA),
    vin + ' vec3 worldPos;',
    vin + ' vec3 worldNormal;',
    vin + ' vec4 tint;',
    vin + ' vec2 uv;',
    textured ? 'uniform sampler2D mainTexture;' : '',
    version === 3 ? 'out vec4 fragColor;' : '',
    'float noise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'void main(){vec4 c=tint;',
    textured ? 'c*=' + (version === 3 ? 'texture' : 'texture2D') + '(mainTexture,uv);' : '',
    road
      ? [
          'vec2 grid=vec2(uv.x*1.42+mod(floor(uv.y*1.8),2.0)*.5,uv.y*1.8);',
          'vec2 f=fract(grid);float grout=smoothstep(0.0,.025,f.x)*smoothstep(0.0,.03,f.y)*smoothstep(0.0,.025,1.0-f.x)*smoothstep(0.0,.03,1.0-f.y);',
          'float detail=1.0-smoothstep(18.0,70.0,length(worldPos-cc_cameraPos.xyz));',
          'c.rgb*=mix(.98,mix(.83,.925+noise(floor(grid))*.105,grout),detail);',
          'float shade=smoothstep(-.4,.84,uv.x*.49+.27+.44*sin(uv.y*.273+uv.x*.38));',
          'c.rgb*=mix(vec3(.77,.855,.98),vec3(1.),shade);',
        ].join('\n')
      : '',
    'vec3 n=normalize(worldNormal);float sun=dot(n,normalize(vec3(-.55,.76,-.31)));',
    actor
      ? [
          'vec3 view=normalize(cc_cameraPos.xyz-worldPos);',
          'float rim=pow(1.0-max(0.,dot(n,view)),3.);',
          'vec3 bounce=vec3(.74,.77,.87)+.12*n.y;',
          'float lightBand=smoothstep(-.02,.23,sun);',
          'c.rgb=c.rgb*(bounce+lightBand*vec3(.25,.215,.154))+.045*max(0.,sun);',
          'c.rgb+=vec3(.66,.71,.79)*rim*(.15+.46*smoothstep(-.15,.4,n.y));',
          'float shine=pow(max(0.,dot(n,normalize(view+vec3(-.48,.9,-.09)))),15.);',
          'c.rgb+=shine*vec3(.136,.121,.105);',
        ].join('\n')
      : skybox
        ? ''
        : textured
          ? 'c.rgb*=mix(vec3(.82,.9,1.02),vec3(1.045,1.02,.976),smoothstep(-.33,.44,sun));'
          : 'c.rgb*=vec3(.715,.767,.90)+.073*n.y+max(0.,sun)*vec3(.392,.323,.159);',
    skybox
      ? ''
      : [
          'float dist=length(worldPos-cc_cameraPos.xyz);',
          'float fog=smoothstep(34.,156.,dist);',
          'c.rgb=mix(c.rgb,vec3(.62,.855,1.),fog*.87);',
        ].join('\n'),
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
  ].entries()) {
    const textured = i === 1 || i === 5;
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
            depthStencilState: { depthTest: true, depthWrite: i !== 3 },
            blendState: {
              targets: [
                {
                  blend: i === 3,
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
        hash: 8845400 + i,
        glsl3: source(3, textured, i === 2, i === 4, i === 5),
        glsl1: source(1, textured, i === 2, i === 4, i === 5),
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
