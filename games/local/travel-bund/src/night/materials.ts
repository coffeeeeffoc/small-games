// Coordinates for both materials are local metres. Light and texture stay
// anchored as the player turns. Use the existing ground sampler at different
// frequencies instead of adding an atlas or another texture unit.
export const decks = `
vec3 promenade(vec3 color){
  float edge=min(st.x,st.y);
  float close=1.-smoothstep(5.,21.,dist);
  float curb=abs(edge-.83);
  float course=1.-smoothstep(.125,.134,curb);
  float accent=1.-smoothstep(.007,.021,abs(curb-.093));
  float stain=texture2D(ground,point.zx*vec2(.37,1.65)).g;
  color*=1.-course*.26-.31*(1.-smoothstep(0.,.68,edge));
  color+=vec3(.122,.084,.05)*accent*(.22+.78*close);
  color+=vec3(.115,.068,.036)*(1.-smoothstep(0.,2.7,st.x))*(.42+stain);
  float post=abs(fract((point.z+.25*st.x)/2.4)-.5);
  color*=1.-.19*(1.-smoothstep(.018,.11,post))*(1.-smoothstep(.3,1.34,st.x));
  return color;
}
vec3 boards(){
  float row=floor(st.y/.09);
  float grain=fract(st.y/.09);
  float along=st.x+mod(row,3.)*1.2;
  float offset=fract(along/3.6);
  float end=min(offset,1.-offset)*3.6;
  float edge=min(grain,1.-grain);
  float close=1.-smoothstep(2.1,11.,dist);
  float band=hash(vec2(row,floor(along/3.6)));
  vec2 coord=vec2(st.x*.31,st.y*2.1+band);
  float wide=texture2D(ground,coord).r;
  float fiber=texture2D(ground,coord*vec2(2.,5.)+.037*wide).g;
  float timber=.64+.33*wide+.44*fiber+close*(band-.5)*.21;
  float joint=min(edge,end*10.);
  timber*=1.-close*.394*(1.-smoothstep(.009,.062,joint));
  timber+=close*.109*(1.-smoothstep(.012,.057,abs(grain-.081)));
  vec2 fastener=vec2(end-.033,(grain-.5)*.09);
  timber-=.58*close*(1.-smoothstep(.003,.0075,length(fastener)));
  float nearRail=min(st.y-.207,3.335-st.y);
  float girder=abs(fract((st.x-st.y*.51)/4.51+.5)-.5);
  float shadow=1.-smoothstep(.013,.092,girder);
  vec3 color=rgb*timber*vec3(.92,.981,1.14);
  color+=vec3(.341,.163,.048)*exp(-max(0.,st.y-.24)*1.94)*(1.-shadow*.67);
  color*=.59+.41*smoothstep(.012,.34,nearRail);
  return color*(1.-.15*shadow);
}
vec3 roadPaint(){
  vec2 p=point.xz;
  float grit=texture2D(ground,p.yx/.25).g;
  float wear=texture2D(ground,p/1.83).g;
  float edge=smoothstep(0.,.019,min(st.y,.5-st.y)+.044*(grit-.44));
  return mix(vec3(.104,.119,.15),rgb*(.39+grit*.63+wear*.31),edge*smoothstep(.16,.42,grit*.6+wear*.4));
}
`;

// Local UVs follow the object, including the moving hands and airborne
// clues. Far dials retain the dark cardinal indices but drop fine filigree.
export const finishes = `
float outline(float d, float w, float aa) {
  return 1.-smoothstep(w-aa,w+aa,abs(d));
}
vec3 enamel(float detail) {
  vec2 p=st*2.-1.;
  float radius=length(p);
  float angle=atan(p.x,p.y+.00001);
  vec2 uv=vec2(sin(angle),cos(angle));
  float fine=mod(angle+.05236,.10472)-.05236;
  float hour=mod(angle+.2617994,.5235988)-.2617994;
  float cardinal=mod(angle+.785398,1.570796)-.785398;
  float aa=.0048+.003*max(0.,dist-1.);
  float vignette=smoothstep(.58,1.,radius);
  float warmth=texture2D(ground,st*.41).r;
  vec3 face=vec3(.984,.869,.68)*(.944+.084*warmth-.156*vignette+.089*p.y);
  vec3 gold=vec3(.679,.404,.146)*(.85+.28*uv.x+.22*uv.y);
  vec3 ink=vec3(.134,.093,.079);
  float track=max(outline(radius-.869,.006,aa),outline(radius-.943,.008,aa));
  float minute=outline(fine,.008,aa)*outline(radius-.906,.039,aa);
  face=mix(face,ink,detail*max(track,minute));
  float mark=outline(hour,.028+.014*step(abs(cardinal),.09),aa)*outline(radius-.75,.088,aa);
  float shoulder=outline(hour,.056,aa)*outline(abs(radius-.75)-.083,.009,aa);
  float longTick=outline(hour,.031,aa)*outline(radius-.906,.038,aa);
  face=mix(face,ink,max(max(mark,shoulder*detail),longTick));
  float diamond=abs(cardinal*.62)+abs(radius-.551);
  float ornament=max(outline(diamond-.06,.013,aa),outline(abs(radius-.433)-.021,.007,aa));
  face=mix(face,gold,ornament*detail);
  float ring=outline(radius-.981,.025,aa);
  face=mix(face,ink,ring);
  return face+vec3(.099,.079,.044)*smoothstep(.54,.94,p.y-.27*p.x);
}
vec3 finish(){
  float detail=1.-smoothstep(3.,12.,dist);
  if(kind>60.5&&kind<61.5)return enamel(detail);
  float grain=texture2D(ground,st*vec2(1.17,1.42)).g;
  float fleck=texture2D(ground,st*vec2(6.71,4.27)).r;
  vec2 seam=abs(st-.5);
  float edge=max(seam.x,seam.y);
  if(kind<59.5){
    float gleam=sin(st.x*19.+st.y*1.6+dot(normalize(eye-point),vec3(1.2,1.5,2.)));
    return rgb*(.62+grain*.38+fleck*.32+gleam*.17)+vec3(.27,.17,.071)*smoothstep(.66,1.,gleam);
  }
  if(kind<60.5){
    vec3 leather=rgb*(.52+grain*.62+fleck*.46);
    float join=outline(edge-.474,.005,.004);
    float stitches=smoothstep(.38,.48,fract((st.x+st.y)*59.))*join;
    leather*=1.-.43*smoothstep(.465,.51,edge);
    leather+=vec3(.26,.177,.095)*detail*stitches;
    return leather+vec3(.055,.048,.044)*smoothstep(.416,.48,edge)*detail;
  }
  if(kind<62.5){
    float folds=cos(st.x*6.28318);
    float stripe=outline(st.y-.934,.007,.005)+outline(st.y-.959,.004,.004);
    vec3 cloth=rgb*(.69+.37*grain+.19*fleck-.112*folds);
    return mix(cloth,vec3(.907,.643,.371),stripe*.74*detail);
  }
  if(kind<63.5){
    float tread=abs(fract(st.y*7.5+seam.x*1.74)-.5);
    return rgb*(.76+.44*grain+.23*fleck-.69*step(tread,.119)*detail);
  }
  return rgb*(.67+.467*grain+.28*fleck);
}
`;
