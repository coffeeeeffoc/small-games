import { decks, finishes } from './materials.ts';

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
const common = `
precision highp float;
uniform vec3 eye,forward,right,up;
uniform vec2 span;
uniform float clock,film;
float hash(vec2 p) { vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z); }
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
vec3 grade(vec3 c){
 c=max(vec3(0.),c);
 c=c*vec3(1.04,1.015,.98)-.013;
 if(film>.5)c=mix(c,c*vec3(.83,.77,.78)+vec3(.103,.044,.018),.85);
 if(film>1.5)c=mix(c,vec3(dot(c,vec3(.29,.59,.12)))*vec3(.91,1.,1.12),.8);
 return c;
}
`;
export const environment =
  common +
  `
varying vec2 uv;
uniform sampler2D sky,reflection;
uniform vec3 burst,lightColor;
uniform float mirror;
vec3 dusk(vec3 r){
 vec2 st=vec2(.5+.499*sin(atan(r.z,r.x)),clamp(.995-r.y*1.12,.02,1.));
 vec3 c=texture2D(sky,st).rgb;
 c=mix(c,c*vec3(.44,.6,.84),smoothstep(.46,.98,r.y));
 c+=lightColor*exp(-10.*length(r-normalize(burst-eye)))*.23;
 return c;
}
vec3 river(vec3 r){
 float range=(eye.y+2.5)/max(.00001,-r.y);
 vec2 p=eye.xz+r.xz*range;
 vec2 wave=p*vec2(.52,.85);
 float a=noise(wave*vec2(.72,1.)+vec2(clock*.66,clock*.34));
 float b=noise(p*vec2(2.06,3.18)-vec2(clock*1.08,clock*.58));
 float c=noise(p*vec2(3.3,5.5)+vec2(clock,clock*.6));
 float d=mix(b,a,.49);
 float swing=(b*.53+a*.38+c*.27-.59);
 float tilt=.035+.13*smoothstep(.002,.36,-r.y);
 vec2 off=vec2((d-.5)*.037,swing*tilt);
 vec2 base=.5+.5*uv;
 vec3 spec=texture2D(reflection,base+off).rgb;
 spec+=texture2D(reflection,base+off*.63+vec2(.0025,.006)).rgb*.62;
 spec+=texture2D(reflection,base+off*1.41+vec2(-.002,-.009)).rgb*.55;
 spec*=.46;
 float glimmer=pow(max(0.,d-.06),4.);
 vec3 water=vec3(.032,.114,.214)*(.61+d*.8);
 float farWater=smoothstep(290.,1960.,range);
 vec3 shade=water*.78+spec*spec*vec3(1.32,1.24,1.26)*(.17+1.24*d)+vec3(.85,.91,1.)*glimmer*.26;
 return mix(shade,vec3(.148,.202,.329),farWater);
}
void main(){
 vec3 ray=normalize(forward+uv.x*span.x*right+uv.y*span.y*up);
 vec3 col;
 if(mirror<.5&&ray.y<-.0003)col=river(ray);else col=dusk(ray);
 gl_FragColor=vec4(grade(col)*(1.-.055*dot(uv,uv)),1.);
}
`;
export const sceneVertex = `
precision highp float;
attribute vec3 pos,tint;
uniform float rotateScreen;
attribute vec2 coord;
attribute float material;
uniform vec3 eye,forward,right,up;
uniform vec2 span;
varying vec2 st;
varying vec3 rgb,point;
varying float kind,dist;
void main(){
 vec3 p=pos-eye;
 float d=dot(p,forward);
 gl_Position=vec4(dot(p,right)/span.x,dot(p,up)/span.y,d*1.000061-.324,d);
 if(rotateScreen>.5)gl_Position.xy=vec2(gl_Position.y,-gl_Position.x);
 st=coord;rgb=tint;kind=material;dist=d;point=pos;
}
`;
const surface =
  common +
  `
varying vec2 st;
varying vec3 rgb,point;
varying float kind,dist;
uniform sampler2D ground;
vec3 fog(vec3 c){
 float h=clamp((dist-80.)*.000167,0.,.45);
 return mix(c,vec3(.412,.405,.54),h);
}
`;
export const windows =
  surface +
  `
uniform sampler2D east,peace,customs,north,arcade,heritage;
void main(){
 vec3 c=rgb;
 if(kind<.5)c*=.84+.38*texture2D(ground,fract(st)).r;
 else if(kind<18.5)c=rgb;
 else if(kind<20.5)c*=texture2D(east,st).rgb;
 else if(kind<21.5)c*=texture2D(peace,st).rgb;
 else if(kind<22.5)c*=texture2D(customs,st).rgb;
 else if(kind<23.5)c*=texture2D(north,st).rgb;
 else if(kind<24.5)c*=texture2D(arcade,st).rgb;
 else c*=texture2D(heritage,st).rgb;
 // Fine sandstone joints are visible only on the nearest floors.
 if(kind>20.5&&kind<23.5&&dist<36.){
   vec2 p=vec2(point.x+point.z,point.y)*vec2(.86,1.84);
   p.x+=step(.5,fract(p.y*.5))*.5;
   vec2 q=abs(fract(p)-.5);
   float crack=smoothstep(.466,.5,max(q.x,q.y));
   c*=1.-.29*crack*(1.-smoothstep(8.,34.,dist));
   c*=.89+.26*texture2D(ground,fract(p*.125)).r;
 }
 gl_FragColor=vec4(grade(fog(c)),1.);
}
`;
export const sceneFragment =
  surface +
  `
uniform sampler2D walkers,boat,trees,traffic,portraits,signs,arcade;
${decks}
${finishes}
// Dry stone and asphalt use world-space albedo. Only river() reads the
// reflected skyline. A light pool stays under its lamp as the player turns.
vec3 pavement(float road,float lawn,float slope){
 vec2 p=point.xz;
 float range=length(point-eye);
 float close=1.-smoothstep(3.5,13.,range);
 float wide=texture2D(ground,p/4.7).r;
 float grit=texture2D(ground,p/.72).g;
 if(lawn>.5)return vec3(.079,.163,.109)*(.53+wide+grit*.21);
 if(road>.5){
    float aggregate=texture2D(ground,p.yx/.31).g;
    return rgb*vec3(.96,1.01,1.06)*(.68+wide*.34+grit*.31+aggregate*.34);
 }
 // Larger warm granite blocks on the mall, cooler running bond on the quay.
 float mall=step(.35,rgb.r)*(1.-slope);
 vec2 coursed=mix(p,vec2(dot(p,vec2(.954,-.30)),dot(p,vec2(.30,.954))),mall);
 vec2 grid=coursed/mix(vec2(.92,.48),vec2(1.06,.54),mall);
 float grain=texture2D(ground,grid/vec2(4.,8.)).r;
 grid.x+=.5*mod(floor(grid.y),2.);
 vec2 id=floor(grid);
 vec2 uv=fract(grid);
 vec2 edge=min(uv,1.-uv)*vec2(1.,.51);
 float joint=min(edge.x,edge.y);
 float variation=hash(id+vec2(.17,.6))-.5;
 float value=.47+grain*.74+max(.29,grit)*.33+max(.32,wide)*.16;
 float wear=grit-.45;
 float seam=joint+.003*wear;
 value+=variation*.205*(.27+.73*close)+wear*.39*close;
 value*=1.-close*.32*(1.-smoothstep(.001,.0105,seam));
 float bevel=1.-smoothstep(.001,.009,abs(seam-.011));
 float cut=edge.y<edge.x?1.-uv.y:uv.x;
 value+=close*.15*bevel*(cut-.25);
 value-=.072*(1.-smoothstep(.01,.15,seam))*(.43+grit)*close;
 vec3 c=rgb*mix(vec3(.83,.852,.89),vec3(.819,.865,.902),mall)*value;
 c+=vec3(.043,.022,.007)*mall*(wide+grit)*smoothstep(3.5,7.6,abs(st.x));
 if(slope>.5){
   float line=smoothstep(.81,1.,fract(point.y*5.4));
   c+=vec3(1.,.71,.46)*line*.18*(1.-smoothstep(9.,55.,range));
 }
 return c;
}
void main(){
 vec4 color=vec4(rgb,1.);
 if(kind<.5)color.rgb*=.82+.4*texture2D(ground,fract(st)).r;
 else if(kind<1.5)color*=texture2D(walkers,st);
 else if(kind<2.5)color*=texture2D(boat,st);
 else if(kind<3.5)color*=texture2D(trees,st);
 else if(kind<4.5)color.a=.724*(1.-smoothstep(.0,.5,length(st-.5)));
 else if(kind<5.5){float d=length(st-.5);color.a=1.23*exp(-d*10.)+.09*exp(-d*3.7);}
 else if(kind<6.5)color.rgb=rgb;
 else if(kind<7.5){gl_FragColor=vec4(rgb,exp(-18.*dot(st-.5,st-.5)));return;}
 else if(kind<8.5)color*=texture2D(traffic,st);
 else if(kind<11.5||kind>16.5&&kind<17.5)color.rgb=pavement(step(9.5,kind)*step(kind,10.5),step(10.5,kind)*step(kind,11.5),step(16.5,kind));
 else if(kind<12.5){
   float k=length(st-.5);
   float tex=texture2D(ground,point.xz/4.7).r;
   color.a=.35*exp(-k*k*18.)*(1.-smoothstep(.27,.5,k))*(.6+tex*.8);
 }else if(kind<13.5){
   float x=abs(fract(st.x*4.)-.5);
   float d=min(x,2.5*min(st.y,abs(st.y-.664)));
   if(d>.071&&dist<80.)discard;
   color.rgb=vec3(.084,.073,.079)+vec3(.28,.195,.12)*smoothstep(.01,.07,d);
   color.a=1.-.76*smoothstep(57.,95.,dist);
 }else if(kind<14.5)color*=texture2D(signs,st);
 else if(kind<15.5){
  vec2 q=(st-.5)*vec2(8.,1.5);
  color.a=exp(-dot(q,q)*3.)*.53;
 }else if(kind<16.5)color.a=.64;
 else if(kind>58.5)color.rgb=finish();
 else if(kind>57.5)color.rgb=roadPaint();
 else if(kind>56.5)color.rgb=boards();
 else if(kind>55.72)color.rgb=promenade(pavement(0.,0.,0.));
 else if(kind>54.5){
   vec2 d=st-.5;
   float along=smoothstep(.0,.24,st.y)*(1.-smoothstep(.65,1.,st.y));
   color.a=(kind-55.)*along*(1.-smoothstep(.06,.49,abs(d.x)));
 }else if(kind>53.5)color.rgb*=texture2D(portraits,st).rgb;
 else if(kind>52.5) {
   float side=st.x-.5;
   color.rgb*=1.05-side*(side*1.24+.15);
 } else if(kind>51.5) {
   float gap=abs(st.x-.5);
   if (gap<.11*st.y || gap>.47) discard;
 } else if(kind>50.5) {
   float edge=abs(st.x-.5);
   if(edge>mix(.176,.48,smoothstep(.24,.36,st.y)))discard;
   if(st.y<.24)color.rgb=vec3(.116,.088,.082);
 } else if(kind>27.){
   vec3 cloth=texture2D(walkers,st).rgb;
   float brightness=dot(cloth,vec3(.29,.59,.12));
   float quilt=step(37.,kind);
   float folds=brightness*(kind-27.-quilt*10.);
   color.rgb=rgb*clamp(.431+.524*folds,.45,1.16);
   if(quilt>.5){
     float rib=fract(st.y*34.+.045*cos(st.x*121.));
     color.rgb*=.91+.141*smoothstep(0.,.24,rib)*(1.-smoothstep(.49,1.,rib));
   }
   // Preserve the visible white shirt inside the denim jacket or blazer.
   vec3 shirt=vec3(.819,.816,.811)*brightness*clamp(max(rgb.r,max(rgb.g,rgb.b))*1.3+.51,.60,1.09);
   color.rgb=mix(color.rgb,shirt,smoothstep(1.73,2.33,folds)*smoothstep(.39,.697,brightness));
 }
 else if(kind>25.75){
   vec2 uv=st*vec2(.84,1.11);
   float weave=texture2D(ground,uv).g;
   color.rgb=mix(rgb,vec3(dot(rgb,vec3(.29,.57,.14))),.084)*(.82+.263*weave);
 }else if(kind>24.5){
   color.a=(kind-25.)*exp(-11.*dot(st-.5,st-.5))*(1.-smoothstep(.33,.5,length(st-.5)));
 }else if(kind>20.5){
   vec3 head=texture2D(portraits,st).rgb;
   vec3 side=texture2D(portraits,rgb.yz).rgb;
   float ghost=step(22.5,kind);
   float key=smoothstep(.54,1.23,rgb.r);
   vec3 balance=mix(vec3(.825,.917,1.113),vec3(1.128,1.027,.858),key);
   color.rgb=mix(head,side,clamp(kind-21.-2.*ghost,0.,1.))*rgb.r*balance;
   color.rgb+=key*key*vec3(.041,.023,.009);
   color.rgb*=mix(vec3(1.,.975,1.015),vec3(.82,1.23,1.36),ghost);
 }else if(kind>19.5){
   // Rivets along both edges of the trusses, expressed in metres. Fade
   // the high-frequency detail before it can shimmer at a distance.
   float edge=min(st.y,1.-st.y);
   vec2 p=vec2((fract(st.x*5.7)-.5)*.56,edge-.138);
   float near=1.-smoothstep(5.,23.,dist);
   float coat=texture2D(ground,fract(vec2(st.x,st.y*.23))).r;
   float stud=1.-smoothstep(.031,.069,length(p));
   float flange=step(edge,.061);
   color.rgb*=.87+.23*coat+near*(.42*flange-.47*step(abs(edge-.223),.015)+.26*step(edge,.229));
   color.rgb+=near*stud*(.025+p.y*-5.);
 }else if(kind>18.5){
   vec3 n=normalize(rgb),v=normalize(eye-point);
   vec3 r=reflect(-v,n);
   float skyLight=smoothstep(-.18,.34,r.y);
   float sun=pow(max(0.,dot(r,vec3(.438,.727,.529))),39.);
   float grain=texture2D(ground,fract(point.xz*.82+point.y*.43)).r;
   float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
   float strip=exp(-abs(r.y-.026)*8.)*(.8+.3*cos(r.x*19.));
   float ambient=clamp(.87+n.y*.46+.29*n.x+.21*n.z,.36,1.28);
   vec3 metal=vec3(st.x,st.y,st.y*.57)*ambient*(.69+.29*grain);
   color.rgb=metal+vec3(.092,.121,.178)*skyLight+vec3(.49,.32,.14)*(sun+strip*.33+rim*.43);
 }else if(kind>17.5)color*=texture2D(arcade,st);
 if(color.a<.019)discard;
 gl_FragColor=vec4(grade(fog(color.rgb)),color.a);
}
`;
