// A single ray per pixel. The cylindrical east bank, the buildings across the
// road, the river mouth and paving use world coordinates shared with trail.mjs.
export const quadVertex = `
attribute vec2 pos;
uniform float rotateScreen;
varying vec2 uv;
void main(){uv=pos;gl_Position=vec4(rotateScreen>.5?vec2(pos.y,-pos.x):pos,0.,1.);}
`;
export const overlay = `
precision mediump float;
uniform sampler2D overlay;
varying vec2 uv;
void main(){gl_FragColor=texture2D(overlay,vec2(.5+.5*uv.x,.5-.5*uv.y));}
`;
export const environment = `
precision highp float;
varying vec2 uv;
uniform sampler2D east,north,south,customs,peace,ground,sky,roofs;
uniform vec3 eye,forward,right,up;
uniform vec2 span;
uniform float clock,film;
uniform vec3 ship,burst,lightColor;
float hash(vec2 p) { vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z); }
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
vec3 plate(vec3 dusk,vec3 color,vec2 at,float row,float feather){
 float ridge=texture2D(roofs,vec2(at.x,row)).r;
 // Keep small deviations like aerials and street lights in front of the clouds.
 float keep=smoothstep(.05,.19,color.r-color.b);
 float below=at.y-ridge;
 // Clean the small sky gaps through open ironwork and between roof details.
 if(row>.6){
  float gap=smoothstep(.036,.105,color.b-color.g)*smoothstep(-.02,.08,color.b-color.r);
  if(row<.8&&abs(at.x-.68)<.0014&&at.y<.135)gap*=.04;
  below-=gap*mix(.176,.047,step(.279,at.y));
 }else if(row<.2 && abs(at.x-.328)<.023 && at.y<.55){
  below-=smoothstep(.064,.157,color.b-color.g)*smoothstep(.034,.116,color.b-color.r)*.44;
 }
 float opacity=smoothstep(-feather,feather,below);
 return mix(dusk,color,max(opacity,keep*smoothstep(-.024,-.006,below)));
}
vec3 skyline(vec3 r, float rip){
 float h=max(.0001,length(r.xz));
 vec2 unit=r.xz/h;
 float alt=r.y/h;
 float t=dot(eye.xz,unit);
 float dist=sqrt(409600.-dot(eye.xz,eye.xz)+t*t)-t;
 vec2 p=eye.xz+unit*dist;
 float a=atan(p.y,p.x);
 float elevation=atan(alt);
 vec3 dusk=texture2D(sky,vec2(.5+dot(unit,vec2(.147,.421))+.073*unit.x*unit.y,.961-1.05*elevation+.059*unit.y-.026*unit.x)).rgb;
 dusk=mix(dusk,vec3(.046,.084,.223),smoothstep(.66,1.54,elevation));
 float turn=abs(a+.055);
 vec3 col=dusk;
 // Meet the banks in the gaps between towers, so a building never becomes translucent.
 float seam=a<0.?.951:.93;
 if(turn<seam+.009){
  vec2 e=vec2(.5+(a+.055)/2.02,.779-(eye.y+3.+alt*dist)/501.12);
  if(rip!=0.){e.x+=rip*.011;e.y=.779+.205*(1.-exp(min(0.,alt*5.)))+rip*.035;}
  col=plate(dusk,texture2D(east,e).rgb,e,.1,.006);
 }
 if(turn>seam-.009){
  vec3 side;
  if(a<0.){
   float reach=(-347.-eye.z)/min(-.001,unit.y);
   vec2 n=vec2((eye.x+unit.x*reach+120.)/288.,.744-(eye.y+3.+alt*reach)/115.2);
   // Continue only the low waterfront, never repeat the Pudong landmarks.
   if(n.x>.79)n.x=.79-.052*abs(sin(10.*(n.x-.79)));
   if(rip!=0.)n.y=.744+.247*(1.-exp(min(0.,alt*5.)))+rip*.036;
   n.x+=.01*rip;
   side=plate(dusk,texture2D(north,n).rgb,n,.3,.009);
  }else{
   vec2 u=vec2(.557+(a-1.53)/1.57+.012*rip,.778-alt*1.13);
   if(rip!=0.)u.y=.778+.21*(1.-exp(min(0.,alt*5.)))+rip*.03;
   side=plate(dusk,texture2D(south,u).rgb,u,.5,.045);
  }
  col=mix(col,side,smoothstep(seam-.009,seam+.009,turn));
 }
 if(unit.x<-.001){
  float d=(-106.-eye.x)/unit.x;
  float z=eye.z+unit.y*d;
  float x=(118.-z)/174.;
  float y=.975-(eye.y+2.+d*alt)/69.;
  vec3 facade;
  if(x<0.||x>2.){
   // Continue the adjoining lower wings beyond the playable promenade.
   float wing=x>2.?x-2.:-x;
   x=.996-abs(mod(wing+.127,.323)-.162);
  }
  if(x<1.){
   vec2 u=vec2(x,y);
   facade=plate(dusk,texture2D(customs,u).rgb,u,.7,.008);
  }else{
   vec2 u=vec2(x-1.,y);
   facade=plate(dusk,texture2D(peace,u).rgb,u,.9,.008);
  }
  float w=smoothstep(-348.,-345.,z)*(1.-smoothstep(328.,346.,z));
  col=mix(col,facade,w);
 }
 return col;
}
float falloff(vec2 p){return 1./(1.+dot(p,p));}
vec3 water(vec3 r){
 vec2 p=eye.xz-r.xz*(eye.y+3.)/r.y;
 float t=clock;
 vec2 f=vec2(dot(p,vec2(.62,.22)),dot(p,vec2(-.27,1.)));
 float a=atan(r.z,r.x);
 vec2 freq=vec2(a*42.,r.y*296.);
 float swell=noise(f*.29+vec2(t*.4,-t*.36));
 float chop=noise(freq+vec2(2.2*swell,t*2.2));
 float rip=((chop-.45)*.79+(swell-.5)*.42+(noise(freq*3.1-vec2(t*2.,t*3.))-.5)*.43)*smoothstep(.0,.068,-r.y);
 vec3 c=skyline(r,rip+.001);
 vec3 dark=vec3(.032,.088,.157);
 float fres=pow(1.+r.y,2.);
 c=mix(dark,c,.2+fres*.82);
 float ray=(ship.x-eye.x)/max(.001,r.x);
 float q=abs(eye.z+ray*r.z-ship.z+4.*rip);
 if(q<21.&&r.x>0.){
  float stripe=(1.-smoothstep(14.,21.,q))*exp(-max(.0,-r.y-.055)*13.);
  c=mix(c,vec3(.05,.04,.023),stripe*.68);
  c+=vec3(1.,.52,.112)*stripe*(.13+1.06*smoothstep(.035,.59,rip));
 }
 if(lightColor.x>0.){
  float slope=(burst.z-eye.z)/(burst.x-eye.x);
  float u=(r.z-r.x*slope+.092*rip)*6.;
  if(r.x>0.)c+=lightColor*falloff(vec2(u,-r.y*4.))*max(.0,rip+.13)*2.2;
 }
 return c*(.9+.53*rip)+vec3(.71,.83,1.)*smoothstep(.49,.65,rip)*.52;
}
vec3 pavement(vec3 r,vec2 p){
 float far=length(p-eye.xz);
 float stone=mix(texture2D(ground,fract(p/3.6)).r,.46,smoothstep(7.,27.,far));
 float speck=mix(texture2D(ground,fract(p/1.22)).g,.42,smoothstep(3.,18.,far));
 float shine=clamp(.96-stone+.18*speck,.35,.97);
 float rip=(stone-.43)*.056+(speck-.5)*.016;
 vec3 refl=skyline(vec3(r.x+rip*.51,abs(r.y)+rip,r.z),0.);
 vec2 foot=eye.xz+r.xz*(eye.y+3.74+7.*rip)/(-r.y);
 float light=falloff(vec2(p.x+.57,mod(p.y-89.,14.)-7.)*.5)+falloff(vec2(p.x+14.,mod(p.y-96.,14.)-7.)*.46);
 vec3 lamp=vec3(1.,.565,.215);
 vec3 base=(vec3(.12,.16,.235)+lamp*light*.74)*(.015+stone*1.16);
 vec2 streak=vec2(-r.z,r.x);
 vec2 left=vec2(foot.x+.57,mod(foot.y-89.,14.)-7.);
 vec2 rightSide=vec2(foot.x+14.,mod(foot.y-96.,14.)-7.);
 float spec=falloff(vec2(dot(left,streak)*2.7,dot(left,r.xz)*.38))+falloff(vec2(dot(rightSide,streak)*2.7,dot(rightSide,r.xz)*.38));
 spec*=(1.-smoothstep(22.,78.,far))*(.64+1.17*stone);
 vec3 c=mix(base,refl*.84,shine*(.043+.56*pow(1.+r.y,2.)))+lamp*spec*shine*1.46;
 float border=min(-p.x,p.x+15.);
 if(border<.46)c*=.60+.33*step(.37,border);
 if(p.x< -15.) {
  // Asphalt is much rougher than the promenade. Only a broken glimmer
  // remains on the road so reflected windows don't look like extra doors.
  float road=noise(p*vec2(.54,1.31));
  float lanes=smoothstep(24.,27.,-p.x)*(1.-smoothstep(52.,54.,-p.x));
  float puddle=.04+.14*road*road;
  float lampPool=falloff(vec2((p.x+54.)*.16,(mod(p.y+6.,24.)-12.)*.16));
  c=vec3(.094,.105,.122)*(.78+.37*stone-.34*lanes)+lamp*lampPool*.34+refl*puddle;
  c+=lamp*max(0.,-p.x-71.)*.0062;
  float line=min(abs(p.x+35.),abs(p.x+47.));
  if((line<.095&&mod(p.y,8.)<3.2)||abs(p.x+26.8)<.15||abs(p.x+52.4)<.15)c+=.14;
  if(abs(abs(p.x+41.)-.23)<.11)c+=lamp*.35;
 }
 float lines=1.-smoothstep(.001,.007+far*.001,min(abs(fract(p.x/.90)-.5),abs(fract(p.y/.45)-.5)));
 return c*(.76+.52*speck)*(1.-.37*lines*(1.-smoothstep(4.,20.,far)));
}
void main(){
 vec3 r=normalize(forward+uv.x*span.x*right+uv.y*span.y*up);
 vec3 c;
 if(r.y<-.0001){
  vec2 p=eye.xz-r.xz*eye.y/r.y;
  if(p.x<=0.&&p.x>=-106.&&p.y>=-209.&&p.y<345.)c=pavement(r,p);
  else if(p.x< -106.&&p.y>=-347.&&p.y<345.)c=skyline(r,0.);
  else c=water(r);
 }else c=skyline(r,0.);
 c=pow(max(c,vec3(0.)),vec3(1.08,1.1,1.18))*vec3(1.01,.982,.935);
 if(film>.5)c=mix(c,c*vec3(.72,.71,.79)+vec3(.105,.047,.018),.85);
 if(film>1.5)c=mix(c,vec3(dot(c,vec3(.29,.59,.12)))*vec3(.91,1.,1.12),.8);
 c*=1.-.105*dot(uv,uv);
 gl_FragColor=vec4(c,1.);
}
`;
export const sceneVertex = `
precision highp float;
attribute vec3 pos, tint;
uniform float rotateScreen;
attribute vec2 coord;
attribute float material;
uniform vec3 eye,forward,right,up;
uniform vec2 span;
varying vec2 st;
varying vec3 rgb;
varying float kind,dist;
void main(){
 vec3 p=pos-eye;
 float d=dot(p,forward);
 gl_Position=vec4(dot(p,right)/span.x,dot(p,up)/span.y,d*1.0002-.1,d);
 if(rotateScreen>.5)gl_Position.xy=vec2(gl_Position.y,-gl_Position.x);
 st=coord;rgb=tint;kind=material;dist=d;
}
`;
export const sceneFragment = `
precision mediump float;
varying vec2 st;
varying vec3 rgb;
varying float kind,dist;
uniform sampler2D figures,boat,trees,ground,traffic;
void main(){
 vec4 color=vec4(rgb,1.);
 if(kind<.5)color.rgb*=.80+.40*texture2D(ground,fract(st)).r;
 else if(kind<1.5) color*=texture2D(figures,st);
 else if(kind<2.5) color*=texture2D(boat,st);
 else if(kind<3.5) color*=texture2D(trees,st);
 else if(kind<4.5) color.a=.81*(1.-smoothstep(.0,.5,length(st-.5)));
 else if(kind<5.5){float d=length(st-.5);color.a=.72*exp(-d*10.)+.13*exp(-d*3.7);}
 else if(kind>7.5){color*=texture2D(traffic,st);color.a*=1.-smoothstep(99.,155.,dist);}
 else if(kind>6.5){gl_FragColor=vec4(rgb,exp(-18.*dot(st-.5,st-.5)));return;}
 if(color.a<.008)discard;
 color.rgb=mix(color.rgb,vec3(.27,.28,.36),smoothstep(32.,290.,dist)*.54);
 gl_FragColor=color;
}
`;
