var Bu=Object.defineProperty;var zu=(i,t,e)=>t in i?Bu(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e;var Ui=(i,t,e)=>zu(i,typeof t!="symbol"?t+"":t,e);var Il=0,sc=1,Pl=2;var rc=1,Ll=2,Mn=3,Fn=0,Ve=1,cn=2,zn=0,gi=1,Mi=2,oc=3,ac=4,Dl=5,ei=100,Ul=101,Nl=102,Fl=103,Ol=104,Bl=200,zl=201,kl=202,Vl=203,Nr=204,Fr=205,Hl=206,Gl=207,Wl=208,Xl=209,ql=210,Yl=211,Zl=212,Jl=213,$l=214,po=0,mo=1,go=2,xi=3,xo=4,_o=5,vo=6,yo=7,cc=0,Kl=1,jl=2,kn=0,Ql=1,th=2,eh=3,nh=4,ih=5,sh=6,rh=7;var lc=300,bi=301,Si=302,Mo=303,bo=304,Zs=306,Ji=1e3,ti=1001,Or=1002,Xe=1003,oh=1004;var Js=1005;var Be=1006,So=1007;var bn=1008;var Sn=1009,hc=1010,uc=1011,ss=1012,wo=1013,ai=1014,wn=1015,rs=1016,To=1017,Eo=1018,os=1020,fc=35902,dc=35899,pc=1021,mc=1022,Ye=1023,$i=1026,as=1027,gc=1028,Ao=1029,xc=1030,Co=1031;var Ro=1033,$s=33776,Ks=33777,js=33778,Qs=33779,Io=35840,Po=35841,Lo=35842,Do=35843,Uo=36196,No=37492,Fo=37496,Oo=37808,Bo=37809,zo=37810,ko=37811,Vo=37812,Ho=37813,Go=37814,Wo=37815,Xo=37816,qo=37817,Yo=37818,Zo=37819,Jo=37820,$o=37821,Ko=36492,jo=36494,Qo=36495,ta=36283,ea=36284,na=36285,ia=36286;var bs=2300,Br=2301,Dr=2302,Ka=2400,ja=2401,Qa=2402;var ah=3200,ch=3201;var lh=0,hh=1,mn="",Qe="srgb",_i="srgb-linear",Ss="linear",ne="srgb";var mi=7680;var tc=519,uh=512,fh=513,dh=514,_c=515,ph=516,mh=517,gh=518,xh=519,ec=35044,vc=35048;var yc="300 es",pn=2e3,ws=2001;var On=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Pe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ta=Math.PI/180,zr=180/Math.PI;function tr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Pe[i&255]+Pe[i>>8&255]+Pe[i>>16&255]+Pe[i>>24&255]+"-"+Pe[t&255]+Pe[t>>8&255]+"-"+Pe[t>>16&15|64]+Pe[t>>24&255]+"-"+Pe[e&63|128]+Pe[e>>8&255]+"-"+Pe[e>>16&255]+Pe[e>>24&255]+Pe[n&255]+Pe[n>>8&255]+Pe[n>>16&255]+Pe[n>>24&255]).toLowerCase()}function Yt(i,t,e){return Math.max(t,Math.min(e,i))}function ku(i,t){return(i%t+t)%t}function Ea(i,t,e){return(1-e)*i+e*t}function ms(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function We(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var At=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Yt(this.x,t.x,e.x),this.y=Yt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Yt(this.x,t,e),this.y=Yt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Yt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Yt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},on=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=p,t[e+3]=x;return}if(u!==x||l!==f||c!==d||h!==p){let g=1-a,m=l*f+c*d+h*p+u*x,b=m>=0?1:-1,_=1-m*m;if(_>Number.EPSILON){let y=Math.sqrt(_),M=Math.atan2(y,m*b);g=Math.sin(g*M)/y,a=Math.sin(a*M)/y}let v=a*b;if(l=l*g+f*v,c=c*g+d*v,h=h*g+p*v,u=u*g+x*v,g===1-a){let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+h*u+l*d-c*f,t[e+1]=l*p+h*f+c*u-a*d,t[e+2]=c*p+h*d+a*f-l*u,t[e+3]=h*p-a*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),f=l(n/2),d=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Yt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(hl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(hl.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Yt(this.x,t.x,e.x),this.y=Yt(this.y,t.y,e.y),this.z=Yt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Yt(this.x,t,e),this.y=Yt(this.y,t,e),this.z=Yt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Yt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Aa.copy(this).projectOnVector(t),this.sub(Aa)}reflect(t){return this.sub(Aa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Yt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Aa=new N,hl=new on,zt=class i{constructor(t,e,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],x=s[0],g=s[3],m=s[6],b=s[1],_=s[4],v=s[7],y=s[2],M=s[5],T=s[8];return r[0]=o*x+a*b+l*y,r[3]=o*g+a*_+l*M,r[6]=o*m+a*v+l*T,r[1]=c*x+h*b+u*y,r[4]=c*g+h*_+u*M,r[7]=c*m+h*v+u*T,r[2]=f*x+d*b+p*y,r[5]=f*g+d*_+p*M,r[8]=f*m+d*v+p*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,p=e*u+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=u*x,t[1]=(s*c-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=f*x,t[4]=(h*e-s*l)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(n*l-c*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Ca.makeScale(t,e)),this}rotate(t){return this.premultiply(Ca.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ca.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ca=new zt;function Mc(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Ki(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function _h(){let i=Ki("canvas");return i.style.display="block",i}var ul={};function ji(i){i in ul||(ul[i]=!0,console.warn(i))}function vh(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var fl=new zt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),dl=new zt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Vu(){let i={enabled:!0,workingColorSpace:_i,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ne&&(s.r=Nn(s.r),s.g=Nn(s.g),s.b=Nn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ne&&(s.r=Zi(s.r),s.g=Zi(s.g),s.b=Zi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===mn?Ss:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return ji("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return ji("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[_i]:{primaries:t,whitePoint:n,transfer:Ss,toXYZ:fl,fromXYZ:dl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Qe},outputColorSpaceConfig:{drawingBufferColorSpace:Qe}},[Qe]:{primaries:t,whitePoint:n,transfer:ne,toXYZ:fl,fromXYZ:dl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Qe}}}),i}var Kt=Vu();function Nn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Zi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ni,kr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ni===void 0&&(Ni=Ki("canvas")),Ni.width=t.width,Ni.height=t.height;let s=Ni.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Ni}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ki("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Nn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Nn(e[n]/255)*255):e[n]=Nn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Hu=0,Qi=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Hu++}),this.uuid=tr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ra(s[o].image)):r.push(Ra(s[o]))}else r=Ra(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ra(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?kr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Gu=0,Ia=new N,ze=class i extends On{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ti,s=ti,r=Be,o=bn,a=Ye,l=Sn,c=i.DEFAULT_ANISOTROPY,h=mn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gu++}),this.uuid=tr(),this.name="",this.source=new Qi(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new At(0,0),this.repeat=new At(1,1),this.center=new At(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new zt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ia).x}get height(){return this.source.getSize(Ia).y}get depth(){return this.source.getSize(Ia).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==lc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ji:t.x=t.x-Math.floor(t.x);break;case ti:t.x=t.x<0?0:1;break;case Or:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ji:t.y=t.y-Math.floor(t.y);break;case ti:t.y=t.y<0?0:1;break;case Or:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};ze.DEFAULT_IMAGE=null;ze.DEFAULT_MAPPING=lc;ze.DEFAULT_ANISOTROPY=1;var _e=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,v=(d+1)/2,y=(m+1)/2,M=(h+f)/4,T=(u+x)/4,R=(p+g)/4;return _>v&&_>y?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=M/n,r=T/n):v>y?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=M/s,r=R/s):y<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(y),n=T/r,s=R/r),this.set(n,s,r,e),this}let b=Math.sqrt((g-p)*(g-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(b)<.001&&(b=1),this.x=(g-p)/b,this.y=(u-x)/b,this.z=(f-h)/b,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Yt(this.x,t.x,e.x),this.y=Yt(this.y,t.y,e.y),this.z=Yt(this.z,t.z,e.z),this.w=Yt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Yt(this.x,t,e),this.y=Yt(this.y,t,e),this.z=Yt(this.z,t,e),this.w=Yt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Yt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Vr=class extends On{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Be,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new _e(0,0,t,e),this.scissorTest=!1,this.viewport=new _e(0,0,t,e);let s={width:t,height:e,depth:n.depth},r=new ze(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:Be,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Qi(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},yn=class extends Vr{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ts=class extends ze{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Hr=class extends ze{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ni=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(un.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(un.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=un.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,un):un.fromBufferAttribute(r,o),un.applyMatrix4(t.matrixWorld),this.expandByPoint(un);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),fr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),fr.copy(n.boundingBox)),fr.applyMatrix4(t.matrixWorld),this.union(fr)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,un),un.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(gs),dr.subVectors(this.max,gs),Fi.subVectors(t.a,gs),Oi.subVectors(t.b,gs),Bi.subVectors(t.c,gs),Yn.subVectors(Oi,Fi),Zn.subVectors(Bi,Oi),ui.subVectors(Fi,Bi);let e=[0,-Yn.z,Yn.y,0,-Zn.z,Zn.y,0,-ui.z,ui.y,Yn.z,0,-Yn.x,Zn.z,0,-Zn.x,ui.z,0,-ui.x,-Yn.y,Yn.x,0,-Zn.y,Zn.x,0,-ui.y,ui.x,0];return!Pa(e,Fi,Oi,Bi,dr)||(e=[1,0,0,0,1,0,0,0,1],!Pa(e,Fi,Oi,Bi,dr))?!1:(pr.crossVectors(Yn,Zn),e=[pr.x,pr.y,pr.z],Pa(e,Fi,Oi,Bi,dr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,un).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(un).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(In[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),In[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),In[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),In[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),In[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),In[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),In[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),In[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(In),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},In=[new N,new N,new N,new N,new N,new N,new N,new N],un=new N,fr=new ni,Fi=new N,Oi=new N,Bi=new N,Yn=new N,Zn=new N,ui=new N,gs=new N,dr=new N,pr=new N,fi=new N;function Pa(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){fi.fromArray(i,r);let a=s.x*Math.abs(fi.x)+s.y*Math.abs(fi.y)+s.z*Math.abs(fi.z),l=t.dot(fi),c=e.dot(fi),h=n.dot(fi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Wu=new ni,xs=new N,La=new N,vi=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Wu.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;xs.subVectors(t,this.center);let e=xs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(xs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(La.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(xs.copy(t.center).add(La)),this.expandByPoint(xs.copy(t.center).sub(La))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Pn=new N,Da=new N,mr=new N,Jn=new N,Ua=new N,gr=new N,Na=new N,Es=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Pn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Pn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Pn.copy(this.origin).addScaledVector(this.direction,e),Pn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Da.copy(t).add(e).multiplyScalar(.5),mr.copy(e).sub(t).normalize(),Jn.copy(this.origin).sub(Da);let r=t.distanceTo(e)*.5,o=-this.direction.dot(mr),a=Jn.dot(this.direction),l=-Jn.dot(mr),c=Jn.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*l-a,f=o*a-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Da).addScaledVector(mr,f),d}intersectSphere(t,e){Pn.subVectors(t.center,this.origin);let n=Pn.dot(this.direction),s=Pn.dot(Pn)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Pn)!==null}intersectTriangle(t,e,n,s,r){Ua.subVectors(e,t),gr.subVectors(n,t),Na.crossVectors(Ua,gr);let o=this.direction.dot(Na),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Jn.subVectors(this.origin,t);let l=a*this.direction.dot(gr.crossVectors(Jn,gr));if(l<0)return null;let c=a*this.direction.dot(Ua.cross(Jn));if(c<0||l+c>o)return null;let h=-a*Jn.dot(Na);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},me=class i{constructor(t,e,n,s,r,o,a,l,c,h,u,f,d,p,x,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,u,f,d,p,x,g)}set(t,e,n,s,r,o,a,l,c,h,u,f,d,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/zi.setFromMatrixColumn(t,0).length(),r=1/zi.setFromMatrixColumn(t,1).length(),o=1/zi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,d=o*u,p=a*h,x=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+p*c,e[5]=f-x*c,e[9]=-a*l,e[2]=x-f*c,e[6]=p+d*c,e[10]=o*l}else if(t.order==="YXZ"){let f=l*h,d=l*u,p=c*h,x=c*u;e[0]=f+x*a,e[4]=p*a-d,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=x+f*a,e[10]=o*l}else if(t.order==="ZXY"){let f=l*h,d=l*u,p=c*h,x=c*u;e[0]=f-x*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=x-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let f=o*h,d=o*u,p=a*h,x=a*u;e[0]=l*h,e[4]=p*c-d,e[8]=f*c+x,e[1]=l*u,e[5]=x*c+f,e[9]=d*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let f=o*l,d=o*c,p=a*l,x=a*c;e[0]=l*h,e[4]=x-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-x*u}else if(t.order==="XZY"){let f=o*l,d=o*c,p=a*l,x=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+x,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Xu,t,qu)}lookAt(t,e,n){let s=this.elements;return Ke.subVectors(t,e),Ke.lengthSq()===0&&(Ke.z=1),Ke.normalize(),$n.crossVectors(n,Ke),$n.lengthSq()===0&&(Math.abs(n.z)===1?Ke.x+=1e-4:Ke.z+=1e-4,Ke.normalize(),$n.crossVectors(n,Ke)),$n.normalize(),xr.crossVectors(Ke,$n),s[0]=$n.x,s[4]=xr.x,s[8]=Ke.x,s[1]=$n.y,s[5]=xr.y,s[9]=Ke.y,s[2]=$n.z,s[6]=xr.z,s[10]=Ke.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],x=n[6],g=n[10],m=n[14],b=n[3],_=n[7],v=n[11],y=n[15],M=s[0],T=s[4],R=s[8],S=s[12],w=s[1],C=s[5],L=s[9],B=s[13],D=s[2],z=s[6],H=s[10],K=s[14],G=s[3],et=s[7],j=s[11],dt=s[15];return r[0]=o*M+a*w+l*D+c*G,r[4]=o*T+a*C+l*z+c*et,r[8]=o*R+a*L+l*H+c*j,r[12]=o*S+a*B+l*K+c*dt,r[1]=h*M+u*w+f*D+d*G,r[5]=h*T+u*C+f*z+d*et,r[9]=h*R+u*L+f*H+d*j,r[13]=h*S+u*B+f*K+d*dt,r[2]=p*M+x*w+g*D+m*G,r[6]=p*T+x*C+g*z+m*et,r[10]=p*R+x*L+g*H+m*j,r[14]=p*S+x*B+g*K+m*dt,r[3]=b*M+_*w+v*D+y*G,r[7]=b*T+_*C+v*z+y*et,r[11]=b*R+_*L+v*H+y*j,r[15]=b*S+_*B+v*K+y*dt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],x=t[7],g=t[11],m=t[15];return p*(+r*l*u-s*c*u-r*a*f+n*c*f+s*a*d-n*l*d)+x*(+e*l*d-e*c*f+r*o*f-s*o*d+s*c*h-r*l*h)+g*(+e*c*u-e*a*d-r*o*u+n*o*d+r*a*h-n*c*h)+m*(-s*a*h-e*l*u+e*a*f+s*o*u-n*o*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],x=t[13],g=t[14],m=t[15],b=u*g*c-x*f*c+x*l*d-a*g*d-u*l*m+a*f*m,_=p*f*c-h*g*c-p*l*d+o*g*d+h*l*m-o*f*m,v=h*x*c-p*u*c+p*a*d-o*x*d-h*a*m+o*u*m,y=p*u*l-h*x*l-p*a*f+o*x*f+h*a*g-o*u*g,M=e*b+n*_+s*v+r*y;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/M;return t[0]=b*T,t[1]=(x*f*r-u*g*r-x*s*d+n*g*d+u*s*m-n*f*m)*T,t[2]=(a*g*r-x*l*r+x*s*c-n*g*c-a*s*m+n*l*m)*T,t[3]=(u*l*r-a*f*r-u*s*c+n*f*c+a*s*d-n*l*d)*T,t[4]=_*T,t[5]=(h*g*r-p*f*r+p*s*d-e*g*d-h*s*m+e*f*m)*T,t[6]=(p*l*r-o*g*r-p*s*c+e*g*c+o*s*m-e*l*m)*T,t[7]=(o*f*r-h*l*r+h*s*c-e*f*c-o*s*d+e*l*d)*T,t[8]=v*T,t[9]=(p*u*r-h*x*r-p*n*d+e*x*d+h*n*m-e*u*m)*T,t[10]=(o*x*r-p*a*r+p*n*c-e*x*c-o*n*m+e*a*m)*T,t[11]=(h*a*r-o*u*r-h*n*c+e*u*c+o*n*d-e*a*d)*T,t[12]=y*T,t[13]=(h*x*s-p*u*s+p*n*f-e*x*f-h*n*g+e*u*g)*T,t[14]=(p*a*s-o*x*s-p*n*l+e*x*l+o*n*g-e*a*g)*T,t[15]=(o*u*s-h*a*s+h*n*l-e*u*l-o*n*f+e*a*f)*T,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,p=r*u,x=o*h,g=o*u,m=a*u,b=l*c,_=l*h,v=l*u,y=n.x,M=n.y,T=n.z;return s[0]=(1-(x+m))*y,s[1]=(d+v)*y,s[2]=(p-_)*y,s[3]=0,s[4]=(d-v)*M,s[5]=(1-(f+m))*M,s[6]=(g+b)*M,s[7]=0,s[8]=(p+_)*T,s[9]=(g-b)*T,s[10]=(1-(f+x))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=zi.set(s[0],s[1],s[2]).length(),o=zi.set(s[4],s[5],s[6]).length(),a=zi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],fn.copy(this);let c=1/r,h=1/o,u=1/a;return fn.elements[0]*=c,fn.elements[1]*=c,fn.elements[2]*=c,fn.elements[4]*=h,fn.elements[5]*=h,fn.elements[6]*=h,fn.elements[8]*=u,fn.elements[9]*=u,fn.elements[10]*=u,e.setFromRotationMatrix(fn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=pn,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-s),f=(e+t)/(e-t),d=(n+s)/(n-s),p,x;if(l)p=r/(o-r),x=o*r/(o-r);else if(a===pn)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===ws)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=pn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-s),f=-(e+t)/(e-t),d=-(n+s)/(n-s),p,x;if(l)p=1/(o-r),x=o/(o-r);else if(a===pn)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===ws)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},zi=new N,fn=new me,Xu=new N(0,0,0),qu=new N(1,1,1),$n=new N,xr=new N,Ke=new N,pl=new me,ml=new on,qe=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(Yt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Yt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Yt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Yt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Yt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Yt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return pl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(pl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ml.setFromEuler(this),this.setFromQuaternion(ml,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};qe.DEFAULT_ORDER="XYZ";var As=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Yu=0,gl=new N,ki=new on,Ln=new me,_r=new N,_s=new N,Zu=new N,Ju=new on,xl=new N(1,0,0),_l=new N(0,1,0),vl=new N(0,0,1),yl={type:"added"},$u={type:"removed"},Vi={type:"childadded",child:null},Fa={type:"childremoved",child:null},tn=class i extends On{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Yu++}),this.uuid=tr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new N,e=new qe,n=new on,s=new N(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new me},normalMatrix:{value:new zt}}),this.matrix=new me,this.matrixWorld=new me,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new As,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ki.setFromAxisAngle(t,e),this.quaternion.multiply(ki),this}rotateOnWorldAxis(t,e){return ki.setFromAxisAngle(t,e),this.quaternion.premultiply(ki),this}rotateX(t){return this.rotateOnAxis(xl,t)}rotateY(t){return this.rotateOnAxis(_l,t)}rotateZ(t){return this.rotateOnAxis(vl,t)}translateOnAxis(t,e){return gl.copy(t).applyQuaternion(this.quaternion),this.position.add(gl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(xl,t)}translateY(t){return this.translateOnAxis(_l,t)}translateZ(t){return this.translateOnAxis(vl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ln.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?_r.copy(t):_r.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),_s.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ln.lookAt(_s,_r,this.up):Ln.lookAt(_r,_s,this.up),this.quaternion.setFromRotationMatrix(Ln),s&&(Ln.extractRotation(s.matrixWorld),ki.setFromRotationMatrix(Ln),this.quaternion.premultiply(ki.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(yl),Vi.child=t,this.dispatchEvent(Vi),Vi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent($u),Fa.child=t,this.dispatchEvent(Fa),Fa.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ln.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ln.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ln),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(yl),Vi.child=t,this.dispatchEvent(Vi),Vi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,t,Zu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,Ju,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};tn.DEFAULT_UP=new N(0,1,0);tn.DEFAULT_MATRIX_AUTO_UPDATE=!0;tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var dn=new N,Dn=new N,Oa=new N,Un=new N,Hi=new N,Gi=new N,Ml=new N,Ba=new N,za=new N,ka=new N,Va=new _e,Ha=new _e,Ga=new _e,Qn=class i{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),dn.subVectors(t,e),s.cross(dn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){dn.subVectors(s,e),Dn.subVectors(n,e),Oa.subVectors(t,e);let o=dn.dot(dn),a=dn.dot(Dn),l=dn.dot(Oa),c=Dn.dot(Dn),h=Dn.dot(Oa),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-a*h)*f,p=(o*h-a*l)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Un)===null?!1:Un.x>=0&&Un.y>=0&&Un.x+Un.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Un)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Un.x),l.addScaledVector(o,Un.y),l.addScaledVector(a,Un.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Va.setScalar(0),Ha.setScalar(0),Ga.setScalar(0),Va.fromBufferAttribute(t,e),Ha.fromBufferAttribute(t,n),Ga.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Va,r.x),o.addScaledVector(Ha,r.y),o.addScaledVector(Ga,r.z),o}static isFrontFacing(t,e,n,s){return dn.subVectors(n,e),Dn.subVectors(t,e),dn.cross(Dn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return dn.subVectors(this.c,this.b),Dn.subVectors(this.a,this.b),dn.cross(Dn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Hi.subVectors(s,n),Gi.subVectors(r,n),Ba.subVectors(t,n);let l=Hi.dot(Ba),c=Gi.dot(Ba);if(l<=0&&c<=0)return e.copy(n);za.subVectors(t,s);let h=Hi.dot(za),u=Gi.dot(za);if(h>=0&&u<=h)return e.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(Hi,o);ka.subVectors(t,r);let d=Hi.dot(ka),p=Gi.dot(ka);if(p>=0&&d<=p)return e.copy(r);let x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(Gi,a);let g=h*p-d*u;if(g<=0&&u-h>=0&&d-p>=0)return Ml.subVectors(r,s),a=(u-h)/(u-h+(d-p)),e.copy(s).addScaledVector(Ml,a);let m=1/(g+x+f);return o=x*m,a=f*m,e.copy(n).addScaledVector(Hi,o).addScaledVector(Gi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},yh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Kn={h:0,s:0,l:0},vr={h:0,s:0,l:0};function Wa(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Qt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Qe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Kt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Kt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Kt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Kt.workingColorSpace){if(t=ku(t,1),e=Yt(e,0,1),n=Yt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Wa(o,r,t+1/3),this.g=Wa(o,r,t),this.b=Wa(o,r,t-1/3)}return Kt.colorSpaceToWorking(this,s),this}setStyle(t,e=Qe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Qe){let n=yh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Nn(t.r),this.g=Nn(t.g),this.b=Nn(t.b),this}copyLinearToSRGB(t){return this.r=Zi(t.r),this.g=Zi(t.g),this.b=Zi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Qe){return Kt.workingToColorSpace(Le.copy(this),t),Math.round(Yt(Le.r*255,0,255))*65536+Math.round(Yt(Le.g*255,0,255))*256+Math.round(Yt(Le.b*255,0,255))}getHexString(t=Qe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Kt.workingColorSpace){Kt.workingToColorSpace(Le.copy(this),e);let n=Le.r,s=Le.g,r=Le.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Kt.workingColorSpace){return Kt.workingToColorSpace(Le.copy(this),e),t.r=Le.r,t.g=Le.g,t.b=Le.b,t}getStyle(t=Qe){Kt.workingToColorSpace(Le.copy(this),t);let e=Le.r,n=Le.g,s=Le.b;return t!==Qe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Kn),this.setHSL(Kn.h+t,Kn.s+e,Kn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Kn),t.getHSL(vr);let n=Ea(Kn.h,vr.h,e),s=Ea(Kn.s,vr.s,e),r=Ea(Kn.l,vr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Le=new Qt;Qt.NAMES=yh;var Ku=0,ii=class extends On{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ku++}),this.uuid=tr(),this.name="",this.type="Material",this.blending=gi,this.side=Fn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Nr,this.blendDst=Fr,this.blendEquation=ei,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Qt(0,0,0),this.blendAlpha=0,this.depthFunc=xi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=tc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mi,this.stencilZFail=mi,this.stencilZPass=mi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==gi&&(n.blending=this.blending),this.side!==Fn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Nr&&(n.blendSrc=this.blendSrc),this.blendDst!==Fr&&(n.blendDst=this.blendDst),this.blendEquation!==ei&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==xi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==tc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==mi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==mi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==mi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Cs=class extends ii{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Qt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qe,this.combine=cc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var ye=new N,yr=new At,ju=0,Ae=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ju++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ec,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)yr.fromBufferAttribute(this,e),yr.applyMatrix3(t),this.setXY(e,yr.x,yr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix3(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix4(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyNormalMatrix(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.transformDirection(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ms(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=We(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ms(e,this.array)),e}setX(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ms(e,this.array)),e}setY(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ms(e,this.array)),e}setZ(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ms(e,this.array)),e}setW(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),n=We(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),n=We(n,this.array),s=We(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),n=We(n,this.array),s=We(s,this.array),r=We(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ec&&(t.usage=this.usage),t}};var Rs=class extends Ae{constructor(t,e,n){super(new Uint8Array(t),e,n)}};var Is=class extends Ae{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ps=class extends Ae{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ie=class extends Ae{constructor(t,e,n){super(new Float32Array(t),e,n)}},Qu=0,rn=new me,Xa=new tn,Wi=new N,je=new ni,vs=new ni,we=new N,Te=class i extends On{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Qu++}),this.uuid=tr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Mc(t)?Ps:Is)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new zt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return rn.makeRotationFromQuaternion(t),this.applyMatrix4(rn),this}rotateX(t){return rn.makeRotationX(t),this.applyMatrix4(rn),this}rotateY(t){return rn.makeRotationY(t),this.applyMatrix4(rn),this}rotateZ(t){return rn.makeRotationZ(t),this.applyMatrix4(rn),this}translate(t,e,n){return rn.makeTranslation(t,e,n),this.applyMatrix4(rn),this}scale(t,e,n){return rn.makeScale(t,e,n),this.applyMatrix4(rn),this}lookAt(t){return Xa.lookAt(t),Xa.updateMatrix(),this.applyMatrix4(Xa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Wi).negate(),this.translate(Wi.x,Wi.y,Wi.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ie(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ni);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];je.setFromBufferAttribute(r),this.morphTargetsRelative?(we.addVectors(this.boundingBox.min,je.min),this.boundingBox.expandByPoint(we),we.addVectors(this.boundingBox.max,je.max),this.boundingBox.expandByPoint(we)):(this.boundingBox.expandByPoint(je.min),this.boundingBox.expandByPoint(je.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new vi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let n=this.boundingSphere.center;if(je.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];vs.setFromBufferAttribute(a),this.morphTargetsRelative?(we.addVectors(je.min,vs.min),je.expandByPoint(we),we.addVectors(je.max,vs.max),je.expandByPoint(we)):(je.expandByPoint(vs.min),je.expandByPoint(vs.max))}je.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)we.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(we));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)we.fromBufferAttribute(a,c),l&&(Wi.fromBufferAttribute(t,c),we.add(Wi)),s=Math.max(s,n.distanceToSquared(we))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ae(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let R=0;R<n.count;R++)a[R]=new N,l[R]=new N;let c=new N,h=new N,u=new N,f=new At,d=new At,p=new At,x=new N,g=new N;function m(R,S,w){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,w),f.fromBufferAttribute(r,R),d.fromBufferAttribute(r,S),p.fromBufferAttribute(r,w),h.sub(c),u.sub(c),d.sub(f),p.sub(f);let C=1/(d.x*p.y-p.x*d.y);isFinite(C)&&(x.copy(h).multiplyScalar(p.y).addScaledVector(u,-d.y).multiplyScalar(C),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-p.x).multiplyScalar(C),a[R].add(x),a[S].add(x),a[w].add(x),l[R].add(g),l[S].add(g),l[w].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let R=0,S=b.length;R<S;++R){let w=b[R],C=w.start,L=w.count;for(let B=C,D=C+L;B<D;B+=3)m(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let _=new N,v=new N,y=new N,M=new N;function T(R){y.fromBufferAttribute(s,R),M.copy(y);let S=a[R];_.copy(S),_.sub(y.multiplyScalar(y.dot(S))).normalize(),v.crossVectors(M,S);let C=v.dot(l[R])<0?-1:1;o.setXYZW(R,_.x,_.y,_.z,C)}for(let R=0,S=b.length;R<S;++R){let w=b[R],C=w.start,L=w.count;for(let B=C,D=C+L;B<D;B+=3)T(t.getX(B+0)),T(t.getX(B+1)),T(t.getX(B+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ae(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new N,r=new N,o=new N,a=new N,l=new N,c=new N,h=new N,u=new N;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),x=t.getX(f+1),g=t.getX(f+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,g),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)we.fromBufferAttribute(t,e),we.normalize(),t.setXYZ(e,we.x,we.y,we.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let x=0,g=l.length;x<g;x++){a.isInterleavedBufferAttribute?d=l[x]*a.data.stride+a.offset:d=l[x]*h;for(let m=0;m<h;m++)f[p++]=c[d++]}return new Ae(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},bl=new me,di=new Es,Mr=new vi,Sl=new N,br=new N,Sr=new N,wr=new N,qa=new N,Tr=new N,wl=new N,Er=new N,Ee=class extends tn{constructor(t=new Te,e=new Cs){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Tr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(qa.fromBufferAttribute(u,t),o?Tr.addScaledVector(qa,h):Tr.addScaledVector(qa.sub(e),h))}e.add(Tr)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Mr.copy(n.boundingSphere),Mr.applyMatrix4(r),di.copy(t.ray).recast(t.near),!(Mr.containsPoint(di.origin)===!1&&(di.intersectSphere(Mr,Sl)===null||di.origin.distanceToSquared(Sl)>(t.far-t.near)**2))&&(bl.copy(r).invert(),di.copy(t.ray).applyMatrix4(bl),!(n.boundingBox!==null&&di.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,di)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=o[g.materialIndex],b=Math.max(g.start,d.start),_=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let v=b,y=_;v<y;v+=3){let M=a.getX(v),T=a.getX(v+1),R=a.getX(v+2);s=Ar(this,m,t,n,c,h,u,M,T,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let b=a.getX(g),_=a.getX(g+1),v=a.getX(g+2);s=Ar(this,o,t,n,c,h,u,b,_,v),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=o[g.materialIndex],b=Math.max(g.start,d.start),_=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let v=b,y=_;v<y;v+=3){let M=v,T=v+1,R=v+2;s=Ar(this,m,t,n,c,h,u,M,T,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let b=g,_=g+1,v=g+2;s=Ar(this,o,t,n,c,h,u,b,_,v),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function tf(i,t,e,n,s,r,o,a){let l;if(t.side===Ve?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Fn,a),l===null)return null;Er.copy(a),Er.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Er);return c<e.near||c>e.far?null:{distance:c,point:Er.clone(),object:i}}function Ar(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,br),i.getVertexPosition(l,Sr),i.getVertexPosition(c,wr);let h=tf(i,t,e,n,br,Sr,wr,wl);if(h){let u=new N;Qn.getBarycoord(wl,br,Sr,wr,u),s&&(h.uv=Qn.getInterpolatedAttribute(s,a,l,c,u,new At)),r&&(h.uv1=Qn.getInterpolatedAttribute(r,a,l,c,u,new At)),o&&(h.normal=Qn.getInterpolatedAttribute(o,a,l,c,u,new N),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new N,materialIndex:0};Qn.getNormal(br,Sr,wr,f.normal),h.face=f,h.barycoord=u}return h}var si=class i extends Te{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ie(c,3)),this.setAttribute("normal",new ie(h,3)),this.setAttribute("uv",new ie(u,2));function p(x,g,m,b,_,v,y,M,T,R,S){let w=v/T,C=y/R,L=v/2,B=y/2,D=M/2,z=T+1,H=R+1,K=0,G=0,et=new N;for(let j=0;j<H;j++){let dt=j*C-B;for(let Lt=0;Lt<z;Lt++){let Wt=Lt*w-L;et[x]=Wt*b,et[g]=dt*_,et[m]=D,c.push(et.x,et.y,et.z),et[x]=0,et[g]=0,et[m]=M>0?1:-1,h.push(et.x,et.y,et.z),u.push(Lt/T),u.push(1-j/R),K+=1}}for(let j=0;j<R;j++)for(let dt=0;dt<T;dt++){let Lt=f+dt+z*j,Wt=f+dt+z*(j+1),st=f+(dt+1)+z*(j+1),ut=f+(dt+1)+z*j;l.push(Lt,Wt,ut),l.push(Wt,st,ut),G+=6}a.addGroup(d,G,S),d+=G,f+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function wi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ue(i){let t={};for(let e=0;e<i.length;e++){let n=wi(i[e]);for(let s in n)t[s]=n[s]}return t}function ef(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function bc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Kt.workingColorSpace}var Mh={clone:wi,merge:Ue},nf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ke=class extends ii{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=nf,this.fragmentShader=sf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=wi(t.uniforms),this.uniformsGroups=ef(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Ls=class extends tn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new me,this.projectionMatrix=new me,this.projectionMatrixInverse=new me,this.coordinateSystem=pn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},jn=new N,Tl=new At,El=new At,De=class extends Ls{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=zr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ta*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return zr*2*Math.atan(Math.tan(Ta*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){jn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(jn.x,jn.y).multiplyScalar(-t/jn.z),jn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(jn.x,jn.y).multiplyScalar(-t/jn.z)}getViewSize(t,e){return this.getViewBounds(t,Tl,El),e.subVectors(El,Tl)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ta*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Xi=-90,qi=1,Gr=class extends tn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new De(Xi,qi,t,e);s.layers=this.layers,this.add(s);let r=new De(Xi,qi,t,e);r.layers=this.layers,this.add(r);let o=new De(Xi,qi,t,e);o.layers=this.layers,this.add(o);let a=new De(Xi,qi,t,e);a.layers=this.layers,this.add(a);let l=new De(Xi,qi,t,e);l.layers=this.layers,this.add(l);let c=new De(Xi,qi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===pn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ws)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ds=class extends ze{constructor(t=[],e=bi,n,s,r,o,a,l,c,h){super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Wr=class extends yn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Ds(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new si(5,5,5),r=new ke({name:"CubemapFromEquirect",uniforms:wi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ve,blending:zn});r.uniforms.tEquirect.value=e;let o=new Ee(s,r),a=e.minFilter;return e.minFilter===bn&&(e.minFilter=Be),new Gr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},ee=class extends tn{constructor(){super(),this.isGroup=!0,this.type="Group"}},rf={type:"move"},ts=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ee,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ee,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ee,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(rf)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new ee;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}};var Us=class extends tn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new qe,this.environmentIntensity=1,this.environmentRotation=new qe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Ns=class extends ze{constructor(t=null,e=1,n=1,s,r,o,a,l,c=Xe,h=Xe,u,f){super(null,o,a,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ya=new N,of=new N,af=new zt,vn=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Ya.subVectors(n,e).cross(of.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Ya),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||af.getNormalMatrix(t),s=this.coplanarPoint(Ya).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},pi=new vi,cf=new At(.5,.5),Cr=new N,Fs=class{constructor(t=new vn,e=new vn,n=new vn,s=new vn,r=new vn,o=new vn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=pn,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],g=r[10],m=r[11],b=r[12],_=r[13],v=r[14],y=r[15];if(s[0].setComponents(c-o,d-h,m-p,y-b).normalize(),s[1].setComponents(c+o,d+h,m+p,y+b).normalize(),s[2].setComponents(c+a,d+u,m+x,y+_).normalize(),s[3].setComponents(c-a,d-u,m-x,y-_).normalize(),n)s[4].setComponents(l,f,g,v).normalize(),s[5].setComponents(c-l,d-f,m-g,y-v).normalize();else if(s[4].setComponents(c-l,d-f,m-g,y-v).normalize(),e===pn)s[5].setComponents(c+l,d+f,m+g,y+v).normalize();else if(e===ws)s[5].setComponents(l,f,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),pi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),pi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(pi)}intersectsSprite(t){pi.center.set(0,0,0);let e=cf.distanceTo(t.center);return pi.radius=.7071067811865476+e,pi.applyMatrix4(t.matrixWorld),this.intersectsSphere(pi)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Cr.x=s.normal.x>0?t.max.x:t.min.x,Cr.y=s.normal.y>0?t.max.y:t.min.y,Cr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Cr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Xr=class extends ii{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Qt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Al=new me,nc=new Es,Rr=new vi,Ir=new N,Os=class extends tn{constructor(t=new Te,e=new Xr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Rr.copy(n.boundingSphere),Rr.applyMatrix4(s),Rr.radius+=r,t.ray.intersectsSphere(Rr)===!1)return;Al.copy(s).invert(),nc.copy(t.ray).applyMatrix4(Al);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let p=f,x=d;p<x;p++){let g=c.getX(p);Ir.fromBufferAttribute(u,g),Cl(Ir,g,l,s,t,e,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let p=f,x=d;p<x;p++)Ir.fromBufferAttribute(u,p),Cl(Ir,p,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Cl(i,t,e,n,s,r,o){let a=nc.distanceSqToPoint(i);if(a<e){let l=new N;nc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Bs=class extends ze{constructor(t,e,n=ai,s,r,o,a=Xe,l=Xe,c,h=$i,u=1){if(h!==$i&&h!==as)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Qi(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},zs=class extends ze{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var es=class i extends Te{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,x=[],g=n/2,m=0;b(),o===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new ie(u,3)),this.setAttribute("normal",new ie(f,3)),this.setAttribute("uv",new ie(d,2));function b(){let v=new N,y=new N,M=0,T=(e-t)/n;for(let R=0;R<=r;R++){let S=[],w=R/r,C=w*(e-t)+t;for(let L=0;L<=s;L++){let B=L/s,D=B*l+a,z=Math.sin(D),H=Math.cos(D);y.x=C*z,y.y=-w*n+g,y.z=C*H,u.push(y.x,y.y,y.z),v.set(z,T,H).normalize(),f.push(v.x,v.y,v.z),d.push(B,1-w),S.push(p++)}x.push(S)}for(let R=0;R<s;R++)for(let S=0;S<r;S++){let w=x[S][R],C=x[S+1][R],L=x[S+1][R+1],B=x[S][R+1];(t>0||S!==0)&&(h.push(w,C,B),M+=3),(e>0||S!==r-1)&&(h.push(C,L,B),M+=3)}c.addGroup(m,M,0),m+=M}function _(v){let y=p,M=new At,T=new N,R=0,S=v===!0?t:e,w=v===!0?1:-1;for(let L=1;L<=s;L++)u.push(0,g*w,0),f.push(0,w,0),d.push(.5,.5),p++;let C=p;for(let L=0;L<=s;L++){let D=L/s*l+a,z=Math.cos(D),H=Math.sin(D);T.x=S*H,T.y=g*w,T.z=S*z,u.push(T.x,T.y,T.z),f.push(0,w,0),M.x=z*.5+.5,M.y=H*.5*w+.5,d.push(M.x,M.y),p++}for(let L=0;L<s;L++){let B=y+L,D=C+L;v===!0?h.push(D,D+1,B):h.push(D+1,D,B),R+=3}c.addGroup(m,R,v===!0?1:2),m+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var qr=class i extends Te{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new ie(r,3)),this.setAttribute("normal",new ie(r.slice(),3)),this.setAttribute("uv",new ie(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(b){let _=new N,v=new N,y=new N;for(let M=0;M<e.length;M+=3)d(e[M+0],_),d(e[M+1],v),d(e[M+2],y),l(_,v,y,b)}function l(b,_,v,y){let M=y+1,T=[];for(let R=0;R<=M;R++){T[R]=[];let S=b.clone().lerp(v,R/M),w=_.clone().lerp(v,R/M),C=M-R;for(let L=0;L<=C;L++)L===0&&R===M?T[R][L]=S:T[R][L]=S.clone().lerp(w,L/C)}for(let R=0;R<M;R++)for(let S=0;S<2*(M-R)-1;S++){let w=Math.floor(S/2);S%2===0?(f(T[R][w+1]),f(T[R+1][w]),f(T[R][w])):(f(T[R][w+1]),f(T[R+1][w+1]),f(T[R+1][w]))}}function c(b){let _=new N;for(let v=0;v<r.length;v+=3)_.x=r[v+0],_.y=r[v+1],_.z=r[v+2],_.normalize().multiplyScalar(b),r[v+0]=_.x,r[v+1]=_.y,r[v+2]=_.z}function h(){let b=new N;for(let _=0;_<r.length;_+=3){b.x=r[_+0],b.y=r[_+1],b.z=r[_+2];let v=g(b)/2/Math.PI+.5,y=m(b)/Math.PI+.5;o.push(v,1-y)}p(),u()}function u(){for(let b=0;b<o.length;b+=6){let _=o[b+0],v=o[b+2],y=o[b+4],M=Math.max(_,v,y),T=Math.min(_,v,y);M>.9&&T<.1&&(_<.2&&(o[b+0]+=1),v<.2&&(o[b+2]+=1),y<.2&&(o[b+4]+=1))}}function f(b){r.push(b.x,b.y,b.z)}function d(b,_){let v=b*3;_.x=t[v+0],_.y=t[v+1],_.z=t[v+2]}function p(){let b=new N,_=new N,v=new N,y=new N,M=new At,T=new At,R=new At;for(let S=0,w=0;S<r.length;S+=9,w+=6){b.set(r[S+0],r[S+1],r[S+2]),_.set(r[S+3],r[S+4],r[S+5]),v.set(r[S+6],r[S+7],r[S+8]),M.set(o[w+0],o[w+1]),T.set(o[w+2],o[w+3]),R.set(o[w+4],o[w+5]),y.copy(b).add(_).add(v).divideScalar(3);let C=g(y);x(M,w+0,b,C),x(T,w+2,_,C),x(R,w+4,v,C)}}function x(b,_,v,y){y<0&&b.x===1&&(o[_]=b.x-1),v.x===0&&v.z===0&&(o[_]=y/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function m(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.details)}};var an=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new At:new N);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new N,s=[],r=[],o=[],a=new N,l=new me;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new N)}r[0]=new N,o[0]=new N;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(Yt(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,p))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(Yt(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],d*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ks=class extends an{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new At){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Yr=class extends ks{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Sc(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var Pr=new N,Za=new Sc,Ja=new Sc,$a=new Sc,ns=class extends an{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new N){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Pr.subVectors(s[0],s[1]).add(s[0]),c=Pr);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Pr.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Pr),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),Za.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,x,g),Ja.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,x,g),$a.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(Za.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Ja.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),$a.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Za.calc(l),Ja.calc(l),$a.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new N().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Rl(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function lf(i,t){let e=1-i;return e*e*t}function hf(i,t){return 2*(1-i)*i*t}function uf(i,t){return i*i*t}function ys(i,t,e,n){return lf(i,t)+hf(i,e)+uf(i,n)}function ff(i,t){let e=1-i;return e*e*e*t}function df(i,t){let e=1-i;return 3*e*e*i*t}function pf(i,t){return 3*(1-i)*i*i*t}function mf(i,t){return i*i*i*t}function Ms(i,t,e,n,s){return ff(i,t)+df(i,e)+pf(i,n)+mf(i,s)}var Zr=class extends an{constructor(t=new At,e=new At,n=new At,s=new At){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new At){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ms(t,s.x,r.x,o.x,a.x),Ms(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Jr=class extends an{constructor(t=new N,e=new N,n=new N,s=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new N){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ms(t,s.x,r.x,o.x,a.x),Ms(t,s.y,r.y,o.y,a.y),Ms(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},$r=class extends an{constructor(t=new At,e=new At){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new At){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new At){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Kr=class extends an{constructor(t=new N,e=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new N){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new N){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},jr=class extends an{constructor(t=new At,e=new At,n=new At){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new At){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(ys(t,s.x,r.x,o.x),ys(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Vs=class extends an{constructor(t=new N,e=new N,n=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new N){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(ys(t,s.x,r.x,o.x),ys(t,s.y,r.y,o.y),ys(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Qr=class extends an{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new At){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(Rl(a,l.x,c.x,h.x,u.x),Rl(a,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new At().fromArray(s))}return this}},gf=Object.freeze({__proto__:null,ArcCurve:Yr,CatmullRomCurve3:ns,CubicBezierCurve:Zr,CubicBezierCurve3:Jr,EllipseCurve:ks,LineCurve:$r,LineCurve3:Kr,QuadraticBezierCurve:jr,QuadraticBezierCurve3:Vs,SplineCurve:Qr});var Hs=class i extends qr{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Bn=class i extends Te{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,f=e/l,d=[],p=[],x=[],g=[];for(let m=0;m<h;m++){let b=m*f-o;for(let _=0;_<c;_++){let v=_*u-r;p.push(v,-b,0),x.push(0,0,1),g.push(_/a),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let b=0;b<a;b++){let _=b+c*m,v=b+c*(m+1),y=b+1+c*(m+1),M=b+1+c*m;d.push(_,v,M),d.push(v,y,M)}this.setIndex(d),this.setAttribute("position",new ie(p,3)),this.setAttribute("normal",new ie(x,3)),this.setAttribute("uv",new ie(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var Gs=class i extends Te{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new N,f=new N,d=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let b=[],_=m/n,v=0;m===0&&o===0?v=.5/e:m===n&&l===Math.PI&&(v=-.5/e);for(let y=0;y<=e;y++){let M=y/e;u.x=-t*Math.cos(s+M*r)*Math.sin(o+_*a),u.y=t*Math.cos(o+_*a),u.z=t*Math.sin(s+M*r)*Math.sin(o+_*a),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),g.push(M+v,1-_),b.push(c++)}h.push(b)}for(let m=0;m<n;m++)for(let b=0;b<e;b++){let _=h[m][b+1],v=h[m][b],y=h[m+1][b],M=h[m+1][b+1];(m!==0||o>0)&&d.push(_,v,M),(m!==n-1||l<Math.PI)&&d.push(v,y,M)}this.setIndex(d),this.setAttribute("position",new ie(p,3)),this.setAttribute("normal",new ie(x,3)),this.setAttribute("uv",new ie(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Ws=class i extends Te{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],l=[],c=[],h=new N,u=new N,f=new N;for(let d=0;d<=n;d++)for(let p=0;p<=s;p++){let x=p/s*r,g=d/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(x),u.y=(t+e*Math.cos(g))*Math.sin(x),u.z=e*Math.sin(g),a.push(u.x,u.y,u.z),h.x=t*Math.cos(x),h.y=t*Math.sin(x),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(p/s),c.push(d/n)}for(let d=1;d<=n;d++)for(let p=1;p<=s;p++){let x=(s+1)*d+p-1,g=(s+1)*(d-1)+p-1,m=(s+1)*(d-1)+p,b=(s+1)*d+p;o.push(x,g,b),o.push(g,m,b)}this.setIndex(o),this.setAttribute("position",new ie(a,3)),this.setAttribute("normal",new ie(l,3)),this.setAttribute("uv",new ie(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Xs=class i extends Te{constructor(t=new Vs(new N(-1,-1,0),new N(-1,1,0),new N(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new N,l=new N,c=new At,h=new N,u=[],f=[],d=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new ie(u,3)),this.setAttribute("normal",new ie(f,3)),this.setAttribute("uv",new ie(d,2));function x(){for(let _=0;_<e;_++)g(_);g(r===!1?e:0),b(),m()}function g(_){h=t.getPointAt(_/e,h);let v=o.normals[_],y=o.binormals[_];for(let M=0;M<=s;M++){let T=M/s*Math.PI*2,R=Math.sin(T),S=-Math.cos(T);l.x=S*v.x+R*y.x,l.y=S*v.y+R*y.y,l.z=S*v.z+R*y.z,l.normalize(),f.push(l.x,l.y,l.z),a.x=h.x+n*l.x,a.y=h.y+n*l.y,a.z=h.z+n*l.z,u.push(a.x,a.y,a.z)}}function m(){for(let _=1;_<=e;_++)for(let v=1;v<=s;v++){let y=(s+1)*(_-1)+(v-1),M=(s+1)*_+(v-1),T=(s+1)*_+v,R=(s+1)*(_-1)+v;p.push(y,M,R),p.push(M,T,R)}}function b(){for(let _=0;_<=e;_++)for(let v=0;v<=s;v++)c.x=_/e,c.y=v/s,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new gf[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var to=class extends ii{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ah,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},eo=class extends ii{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Lr(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function xf(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var yi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},no=class extends yi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ka,endingEnd:Ka}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case ja:r=t,a=2*e-n;break;case Qa:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ja:o=t,l=2*n-e;break;case Qa:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),x=p*p,g=x*p,m=-f*g+2*f*x-f*p,b=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*p+1,_=(-1-d)*g+(1.5+d)*x+.5*p,v=d*g-d*x;for(let y=0;y!==a;++y)r[y]=m*o[h+y]+b*o[c+y]+_*o[l+y]+v*o[u+y];return r}},io=class extends yi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},so=class extends yi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},en=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Lr(e,this.TimeBufferType),this.values=Lr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Lr(t.times,Array),values:Lr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new so(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new io(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new no(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case bs:e=this.InterpolantFactoryMethodDiscrete;break;case Br:e=this.InterpolantFactoryMethodLinear;break;case Dr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return bs;case this.InterpolantFactoryMethodLinear:return Br;case this.InterpolantFactoryMethodSmooth:return Dr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&xf(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Dr,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let x=e[u+p];if(x!==e[f+p]||x!==e[d+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};en.prototype.ValueTypeName="";en.prototype.TimeBufferType=Float32Array;en.prototype.ValueBufferType=Float32Array;en.prototype.DefaultInterpolation=Br;var ri=class extends en{constructor(t,e,n){super(t,e,n)}};ri.prototype.ValueTypeName="bool";ri.prototype.ValueBufferType=Array;ri.prototype.DefaultInterpolation=bs;ri.prototype.InterpolantFactoryMethodLinear=void 0;ri.prototype.InterpolantFactoryMethodSmooth=void 0;var ro=class extends en{constructor(t,e,n,s){super(t,e,n,s)}};ro.prototype.ValueTypeName="color";var oo=class extends en{constructor(t,e,n,s){super(t,e,n,s)}};oo.prototype.ValueTypeName="number";var ao=class extends yi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)on.slerpFlat(r,0,o,c-a,o,c,l);return r}},qs=class extends en{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new ao(this.times,this.values,this.getValueSize(),t)}};qs.prototype.ValueTypeName="quaternion";qs.prototype.InterpolantFactoryMethodSmooth=void 0;var oi=class extends en{constructor(t,e,n){super(t,e,n)}};oi.prototype.ValueTypeName="string";oi.prototype.ValueBufferType=Array;oi.prototype.DefaultInterpolation=bs;oi.prototype.InterpolantFactoryMethodLinear=void 0;oi.prototype.InterpolantFactoryMethodSmooth=void 0;var co=class extends en{constructor(t,e,n,s){super(t,e,n,s)}};co.prototype.ValueTypeName="vector";var Ur={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},lo=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},bh=new lo,is=class{constructor(t){this.manager=t!==void 0?t:bh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};is.DEFAULT_MATERIAL_NAME="__DEFAULT";var Yi=new WeakMap,ho=class extends is{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=Ur.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let u=Yi.get(o);u===void 0&&(u=[],Yi.set(o,u)),u.push({onLoad:e,onError:s})}return o}let a=Ki("img");function l(){h(),e&&e(this);let u=Yi.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}Yi.delete(this),r.manager.itemEnd(t)}function c(u){h(),s&&s(u),Ur.remove(`image:${t}`);let f=Yi.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}Yi.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Ur.add(`image:${t}`,a),r.manager.itemStart(t),a.src=t,a}};var Ys=class extends is{constructor(t){super(t)}load(t,e,n,s){let r=new ze,o=new ho(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}};var uo=class extends Ls{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var fo=class extends De{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var wc="\\[\\]\\.:\\/",_f=new RegExp("["+wc+"]","g"),Tc="[^"+wc+"]",vf="[^"+wc.replace("\\.","")+"]",yf=/((?:WC+[\/:])*)/.source.replace("WC",Tc),Mf=/(WCOD+)?/.source.replace("WCOD",vf),bf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Tc),Sf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Tc),wf=new RegExp("^"+yf+Mf+bf+Sf+"$"),Tf=["material","materials","bones","map"],ic=class{constructor(t,e,n){let s=n||he.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},he=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(_f,"")}static parseTrackName(t){let e=wf.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Tf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};he.Composite=ic;he.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};he.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};he.prototype.GetterByBindingType=[he.prototype._getValue_direct,he.prototype._getValue_array,he.prototype._getValue_arrayElement,he.prototype._getValue_toArray];he.prototype.SetterByBindingTypeAndVersioning=[[he.prototype._setValue_direct,he.prototype._setValue_direct_setNeedsUpdate,he.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[he.prototype._setValue_array,he.prototype._setValue_array_setNeedsUpdate,he.prototype._setValue_array_setMatrixWorldNeedsUpdate],[he.prototype._setValue_arrayElement,he.prototype._setValue_arrayElement_setNeedsUpdate,he.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[he.prototype._setValue_fromArray,he.prototype._setValue_fromArray_setNeedsUpdate,he.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ax=new Float32Array(1);function Ec(i,t,e,n){let s=Ef(n);switch(e){case pc:return i*t;case gc:return i*t/s.components*s.byteLength;case Ao:return i*t/s.components*s.byteLength;case xc:return i*t*2/s.components*s.byteLength;case Co:return i*t*2/s.components*s.byteLength;case mc:return i*t*3/s.components*s.byteLength;case Ye:return i*t*4/s.components*s.byteLength;case Ro:return i*t*4/s.components*s.byteLength;case $s:case Ks:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case js:case Qs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Po:case Do:return Math.max(i,16)*Math.max(t,8)/4;case Io:case Lo:return Math.max(i,8)*Math.max(t,8)/2;case Uo:case No:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Fo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Oo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Bo:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case zo:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ko:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Vo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ho:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Go:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Wo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Xo:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case qo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Yo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Zo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Jo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case $o:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Ko:case jo:case Qo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case ta:case ea:return Math.ceil(i/4)*Math.ceil(t/4)*8;case na:case ia:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Ef(i){switch(i){case Sn:case hc:return{byteLength:1,components:1};case ss:case uc:case rs:return{byteLength:2,components:1};case To:case Eo:return{byteLength:2,components:4};case ai:case wo:case wn:return{byteLength:4,components:1};case fc:case dc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function qh(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Cf(i){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],x=u[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let x=u[d];i.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Rf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,If=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Pf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Lf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Df=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Uf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Nf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ff=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Of=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Bf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,kf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Vf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Hf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Gf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Wf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Yf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Zf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Jf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$f=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Kf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,jf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Qf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,td=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,ed=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,nd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,id=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,sd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,rd="gl_FragColor = linearToOutputTexel( gl_FragColor );",od=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ad=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,cd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ld=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,hd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ud=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,dd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,pd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,md=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,xd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_d=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,vd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Md=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,bd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Sd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Td=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ed=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ad=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Cd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Rd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Id=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ld=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ud=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Nd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Fd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Od=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Bd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,kd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Vd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Hd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Gd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Xd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Yd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Zd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$d=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Kd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,jd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Qd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ep=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,np=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ip=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,sp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,op=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ap=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,cp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,lp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,up=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,fp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,dp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,pp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,mp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,gp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,xp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,_p=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,yp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Mp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,bp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Sp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ep=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ap=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Cp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ip=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Up=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Np=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Fp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Op=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Bp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Hp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Gp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Yp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Jp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$p=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Qp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,em=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,im=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,om=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,am=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,qt={alphahash_fragment:Rf,alphahash_pars_fragment:If,alphamap_fragment:Pf,alphamap_pars_fragment:Lf,alphatest_fragment:Df,alphatest_pars_fragment:Uf,aomap_fragment:Nf,aomap_pars_fragment:Ff,batching_pars_vertex:Of,batching_vertex:Bf,begin_vertex:zf,beginnormal_vertex:kf,bsdfs:Vf,iridescence_fragment:Hf,bumpmap_pars_fragment:Gf,clipping_planes_fragment:Wf,clipping_planes_pars_fragment:Xf,clipping_planes_pars_vertex:qf,clipping_planes_vertex:Yf,color_fragment:Zf,color_pars_fragment:Jf,color_pars_vertex:$f,color_vertex:Kf,common:jf,cube_uv_reflection_fragment:Qf,defaultnormal_vertex:td,displacementmap_pars_vertex:ed,displacementmap_vertex:nd,emissivemap_fragment:id,emissivemap_pars_fragment:sd,colorspace_fragment:rd,colorspace_pars_fragment:od,envmap_fragment:ad,envmap_common_pars_fragment:cd,envmap_pars_fragment:ld,envmap_pars_vertex:hd,envmap_physical_pars_fragment:Md,envmap_vertex:ud,fog_vertex:fd,fog_pars_vertex:dd,fog_fragment:pd,fog_pars_fragment:md,gradientmap_pars_fragment:gd,lightmap_pars_fragment:xd,lights_lambert_fragment:_d,lights_lambert_pars_fragment:vd,lights_pars_begin:yd,lights_toon_fragment:bd,lights_toon_pars_fragment:Sd,lights_phong_fragment:wd,lights_phong_pars_fragment:Td,lights_physical_fragment:Ed,lights_physical_pars_fragment:Ad,lights_fragment_begin:Cd,lights_fragment_maps:Rd,lights_fragment_end:Id,logdepthbuf_fragment:Pd,logdepthbuf_pars_fragment:Ld,logdepthbuf_pars_vertex:Dd,logdepthbuf_vertex:Ud,map_fragment:Nd,map_pars_fragment:Fd,map_particle_fragment:Od,map_particle_pars_fragment:Bd,metalnessmap_fragment:zd,metalnessmap_pars_fragment:kd,morphinstance_vertex:Vd,morphcolor_vertex:Hd,morphnormal_vertex:Gd,morphtarget_pars_vertex:Wd,morphtarget_vertex:Xd,normal_fragment_begin:qd,normal_fragment_maps:Yd,normal_pars_fragment:Zd,normal_pars_vertex:Jd,normal_vertex:$d,normalmap_pars_fragment:Kd,clearcoat_normal_fragment_begin:jd,clearcoat_normal_fragment_maps:Qd,clearcoat_pars_fragment:tp,iridescence_pars_fragment:ep,opaque_fragment:np,packing:ip,premultiplied_alpha_fragment:sp,project_vertex:rp,dithering_fragment:op,dithering_pars_fragment:ap,roughnessmap_fragment:cp,roughnessmap_pars_fragment:lp,shadowmap_pars_fragment:hp,shadowmap_pars_vertex:up,shadowmap_vertex:fp,shadowmask_pars_fragment:dp,skinbase_vertex:pp,skinning_pars_vertex:mp,skinning_vertex:gp,skinnormal_vertex:xp,specularmap_fragment:_p,specularmap_pars_fragment:vp,tonemapping_fragment:yp,tonemapping_pars_fragment:Mp,transmission_fragment:bp,transmission_pars_fragment:Sp,uv_pars_fragment:wp,uv_pars_vertex:Tp,uv_vertex:Ep,worldpos_vertex:Ap,background_vert:Cp,background_frag:Rp,backgroundCube_vert:Ip,backgroundCube_frag:Pp,cube_vert:Lp,cube_frag:Dp,depth_vert:Up,depth_frag:Np,distanceRGBA_vert:Fp,distanceRGBA_frag:Op,equirect_vert:Bp,equirect_frag:zp,linedashed_vert:kp,linedashed_frag:Vp,meshbasic_vert:Hp,meshbasic_frag:Gp,meshlambert_vert:Wp,meshlambert_frag:Xp,meshmatcap_vert:qp,meshmatcap_frag:Yp,meshnormal_vert:Zp,meshnormal_frag:Jp,meshphong_vert:$p,meshphong_frag:Kp,meshphysical_vert:jp,meshphysical_frag:Qp,meshtoon_vert:tm,meshtoon_frag:em,points_vert:nm,points_frag:im,shadow_vert:sm,shadow_frag:rm,sprite_vert:om,sprite_frag:am},at={common:{diffuse:{value:new Qt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new zt},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new zt}},envmap:{envMap:{value:null},envMapRotation:{value:new zt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new zt},normalScale:{value:new At(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Qt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Qt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0},uvTransform:{value:new zt}},sprite:{diffuse:{value:new Qt(16777215)},opacity:{value:1},center:{value:new At(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new zt},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0}}},Tn={basic:{uniforms:Ue([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.fog]),vertexShader:qt.meshbasic_vert,fragmentShader:qt.meshbasic_frag},lambert:{uniforms:Ue([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new Qt(0)}}]),vertexShader:qt.meshlambert_vert,fragmentShader:qt.meshlambert_frag},phong:{uniforms:Ue([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new Qt(0)},specular:{value:new Qt(1118481)},shininess:{value:30}}]),vertexShader:qt.meshphong_vert,fragmentShader:qt.meshphong_frag},standard:{uniforms:Ue([at.common,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.roughnessmap,at.metalnessmap,at.fog,at.lights,{emissive:{value:new Qt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:qt.meshphysical_vert,fragmentShader:qt.meshphysical_frag},toon:{uniforms:Ue([at.common,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.gradientmap,at.fog,at.lights,{emissive:{value:new Qt(0)}}]),vertexShader:qt.meshtoon_vert,fragmentShader:qt.meshtoon_frag},matcap:{uniforms:Ue([at.common,at.bumpmap,at.normalmap,at.displacementmap,at.fog,{matcap:{value:null}}]),vertexShader:qt.meshmatcap_vert,fragmentShader:qt.meshmatcap_frag},points:{uniforms:Ue([at.points,at.fog]),vertexShader:qt.points_vert,fragmentShader:qt.points_frag},dashed:{uniforms:Ue([at.common,at.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:qt.linedashed_vert,fragmentShader:qt.linedashed_frag},depth:{uniforms:Ue([at.common,at.displacementmap]),vertexShader:qt.depth_vert,fragmentShader:qt.depth_frag},normal:{uniforms:Ue([at.common,at.bumpmap,at.normalmap,at.displacementmap,{opacity:{value:1}}]),vertexShader:qt.meshnormal_vert,fragmentShader:qt.meshnormal_frag},sprite:{uniforms:Ue([at.sprite,at.fog]),vertexShader:qt.sprite_vert,fragmentShader:qt.sprite_frag},background:{uniforms:{uvTransform:{value:new zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:qt.background_vert,fragmentShader:qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new zt}},vertexShader:qt.backgroundCube_vert,fragmentShader:qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:qt.cube_vert,fragmentShader:qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:qt.equirect_vert,fragmentShader:qt.equirect_frag},distanceRGBA:{uniforms:Ue([at.common,at.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:qt.distanceRGBA_vert,fragmentShader:qt.distanceRGBA_frag},shadow:{uniforms:Ue([at.lights,at.fog,{color:{value:new Qt(0)},opacity:{value:1}}]),vertexShader:qt.shadow_vert,fragmentShader:qt.shadow_frag}};Tn.physical={uniforms:Ue([Tn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new zt},clearcoatNormalScale:{value:new At(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new zt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new zt},sheen:{value:0},sheenColor:{value:new Qt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new zt},transmissionSamplerSize:{value:new At},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new zt},attenuationDistance:{value:0},attenuationColor:{value:new Qt(0)},specularColor:{value:new Qt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new zt},anisotropyVector:{value:new At},anisotropyMap:{value:null},anisotropyMapTransform:{value:new zt}}]),vertexShader:qt.meshphysical_vert,fragmentShader:qt.meshphysical_frag};var sa={r:0,b:0,g:0},Ti=new qe,cm=new me;function lm(i,t,e,n,s,r,o){let a=new Qt(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function p(_){let v=_.isScene===!0?_.background:null;return v&&v.isTexture&&(v=(_.backgroundBlurriness>0?e:t).get(v)),v}function x(_){let v=!1,y=p(_);y===null?m(a,l):y&&y.isColor&&(m(y,1),v=!0);let M=i.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,o):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(_,v){let y=p(v);y&&(y.isCubeTexture||y.mapping===Zs)?(h===void 0&&(h=new Ee(new si(1,1,1),new ke({name:"BackgroundCubeMaterial",uniforms:wi(Tn.backgroundCube.uniforms),vertexShader:Tn.backgroundCube.vertexShader,fragmentShader:Tn.backgroundCube.fragmentShader,side:Ve,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(M,T,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Ti.copy(v.backgroundRotation),Ti.x*=-1,Ti.y*=-1,Ti.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Ti.y*=-1,Ti.z*=-1),h.material.uniforms.envMap.value=y,h.material.uniforms.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(cm.makeRotationFromEuler(Ti)),h.material.toneMapped=Kt.getTransfer(y.colorSpace)!==ne,(u!==y||f!==y.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=y,f=y.version,d=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new Ee(new Bn(2,2),new ke({name:"BackgroundMaterial",uniforms:wi(Tn.background.uniforms),vertexShader:Tn.background.vertexShader,fragmentShader:Tn.background.fragmentShader,side:Fn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=Kt.getTransfer(y.colorSpace)!==ne,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||f!==y.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=y,f=y.version,d=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function m(_,v){_.getRGB(sa,bc(i)),n.buffers.color.setClear(sa.r,sa.g,sa.b,v,o)}function b(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,v=1){a.set(_),l=v,m(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,m(a,l)},render:x,addToRenderList:g,dispose:b}}function hm(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(w,C,L,B,D){let z=!1,H=u(B,L,C);r!==H&&(r=H,c(r.object)),z=d(w,B,L,D),z&&p(w,B,L,D),D!==null&&t.update(D,i.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,v(w,C,L,B),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(D).buffer))}function l(){return i.createVertexArray()}function c(w){return i.bindVertexArray(w)}function h(w){return i.deleteVertexArray(w)}function u(w,C,L){let B=L.wireframe===!0,D=n[w.id];D===void 0&&(D={},n[w.id]=D);let z=D[C.id];z===void 0&&(z={},D[C.id]=z);let H=z[B];return H===void 0&&(H=f(l()),z[B]=H),H}function f(w){let C=[],L=[],B=[];for(let D=0;D<e;D++)C[D]=0,L[D]=0,B[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:L,attributeDivisors:B,object:w,attributes:{},index:null}}function d(w,C,L,B){let D=r.attributes,z=C.attributes,H=0,K=L.getAttributes();for(let G in K)if(K[G].location>=0){let j=D[G],dt=z[G];if(dt===void 0&&(G==="instanceMatrix"&&w.instanceMatrix&&(dt=w.instanceMatrix),G==="instanceColor"&&w.instanceColor&&(dt=w.instanceColor)),j===void 0||j.attribute!==dt||dt&&j.data!==dt.data)return!0;H++}return r.attributesNum!==H||r.index!==B}function p(w,C,L,B){let D={},z=C.attributes,H=0,K=L.getAttributes();for(let G in K)if(K[G].location>=0){let j=z[G];j===void 0&&(G==="instanceMatrix"&&w.instanceMatrix&&(j=w.instanceMatrix),G==="instanceColor"&&w.instanceColor&&(j=w.instanceColor));let dt={};dt.attribute=j,j&&j.data&&(dt.data=j.data),D[G]=dt,H++}r.attributes=D,r.attributesNum=H,r.index=B}function x(){let w=r.newAttributes;for(let C=0,L=w.length;C<L;C++)w[C]=0}function g(w){m(w,0)}function m(w,C){let L=r.newAttributes,B=r.enabledAttributes,D=r.attributeDivisors;L[w]=1,B[w]===0&&(i.enableVertexAttribArray(w),B[w]=1),D[w]!==C&&(i.vertexAttribDivisor(w,C),D[w]=C)}function b(){let w=r.newAttributes,C=r.enabledAttributes;for(let L=0,B=C.length;L<B;L++)C[L]!==w[L]&&(i.disableVertexAttribArray(L),C[L]=0)}function _(w,C,L,B,D,z,H){H===!0?i.vertexAttribIPointer(w,C,L,D,z):i.vertexAttribPointer(w,C,L,B,D,z)}function v(w,C,L,B){x();let D=B.attributes,z=L.getAttributes(),H=C.defaultAttributeValues;for(let K in z){let G=z[K];if(G.location>=0){let et=D[K];if(et===void 0&&(K==="instanceMatrix"&&w.instanceMatrix&&(et=w.instanceMatrix),K==="instanceColor"&&w.instanceColor&&(et=w.instanceColor)),et!==void 0){let j=et.normalized,dt=et.itemSize,Lt=t.get(et);if(Lt===void 0)continue;let Wt=Lt.buffer,st=Lt.type,ut=Lt.bytesPerElement,X=st===i.INT||st===i.UNSIGNED_INT||et.gpuType===wo;if(et.isInterleavedBufferAttribute){let J=et.data,lt=J.stride,Bt=et.offset;if(J.isInstancedInterleavedBuffer){for(let Tt=0;Tt<G.locationSize;Tt++)m(G.location+Tt,J.meshPerAttribute);w.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Tt=0;Tt<G.locationSize;Tt++)g(G.location+Tt);i.bindBuffer(i.ARRAY_BUFFER,Wt);for(let Tt=0;Tt<G.locationSize;Tt++)_(G.location+Tt,dt/G.locationSize,st,j,lt*ut,(Bt+dt/G.locationSize*Tt)*ut,X)}else{if(et.isInstancedBufferAttribute){for(let J=0;J<G.locationSize;J++)m(G.location+J,et.meshPerAttribute);w.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=et.meshPerAttribute*et.count)}else for(let J=0;J<G.locationSize;J++)g(G.location+J);i.bindBuffer(i.ARRAY_BUFFER,Wt);for(let J=0;J<G.locationSize;J++)_(G.location+J,dt/G.locationSize,st,j,dt*ut,dt/G.locationSize*J*ut,X)}}else if(H!==void 0){let j=H[K];if(j!==void 0)switch(j.length){case 2:i.vertexAttrib2fv(G.location,j);break;case 3:i.vertexAttrib3fv(G.location,j);break;case 4:i.vertexAttrib4fv(G.location,j);break;default:i.vertexAttrib1fv(G.location,j)}}}}b()}function y(){R();for(let w in n){let C=n[w];for(let L in C){let B=C[L];for(let D in B)h(B[D].object),delete B[D];delete C[L]}delete n[w]}}function M(w){if(n[w.id]===void 0)return;let C=n[w.id];for(let L in C){let B=C[L];for(let D in B)h(B[D].object),delete B[D];delete C[L]}delete n[w.id]}function T(w){for(let C in n){let L=n[C];if(L[w.id]===void 0)continue;let B=L[w.id];for(let D in B)h(B[D].object),delete B[D];delete L[w.id]}}function R(){S(),o=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:S,dispose:y,releaseStatesOfGeometry:M,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:g,disableUnusedAttributes:b}}function um(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let p=0;p<u;p++)d+=h[p];e.update(d,n,1)}function l(c,h,u,f){if(u===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<c.length;p++)o(c[p],h[p],f[p]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let p=0;for(let x=0;x<u;x++)p+=h[x]*f[x];e.update(p,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function fm(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==Ye&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){let R=T===rs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Sn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==wn&&!R)}function l(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),y=p>0,M=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:_,maxFragmentUniforms:v,vertexTextures:y,maxSamples:M}}function dm(i){let t=this,e=null,n=0,s=!1,r=!1,o=new vn,a=new zt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,m=i.get(u);if(!s||p===null||p.length===0||r&&!g)r?h(null):c();else{let b=r?0:n,_=b*4,v=m.clippingState||null;l.value=v,v=h(p,f,_,d);for(let y=0;y!==_;++y)v[y]=e[y];m.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,p){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=d+x*4,b=f.matrixWorldInverse;a.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let _=0,v=d;_!==x;++_,v+=4)o.copy(u[_]).applyMatrix4(b,a),o.normal.toArray(g,v),g[v+3]=o.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function pm(i){let t=new WeakMap;function e(o,a){return a===Mo?o.mapping=bi:a===bo&&(o.mapping=Si),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Mo||a===bo)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new Wr(l.height);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var ls=4,Sh=[.125,.215,.35,.446,.526,.582],Ci=20,Ac=new uo,wh=new Qt,Cc=null,Rc=0,Ic=0,Pc=!1,Ai=(1+Math.sqrt(5))/2,cs=1/Ai,Th=[new N(-Ai,cs,0),new N(Ai,cs,0),new N(-cs,0,Ai),new N(cs,0,Ai),new N(0,Ai,-cs),new N(0,Ai,cs),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],mm=new N,aa=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=mm}=r;Cc=this._renderer.getRenderTarget(),Rc=this._renderer.getActiveCubeFace(),Ic=this._renderer.getActiveMipmapLevel(),Pc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ch(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ah(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Cc,Rc,Ic),this._renderer.xr.enabled=Pc,t.scissorTest=!1,ra(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===bi||t.mapping===Si?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Cc=this._renderer.getRenderTarget(),Rc=this._renderer.getActiveCubeFace(),Ic=this._renderer.getActiveMipmapLevel(),Pc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Be,minFilter:Be,generateMipmaps:!1,type:rs,format:Ye,colorSpace:_i,depthBuffer:!1},s=Eh(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Eh(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=gm(r)),this._blurMaterial=xm(r,t,e)}return s}_compileMaterial(t){let e=new Ee(this._lodPlanes[0],t);this._renderer.compile(e,Ac)}_sceneToCubeUV(t,e,n,s,r){let l=new De(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(wh),u.toneMapping=kn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let x=new Cs({name:"PMREM.Background",side:Ve,depthWrite:!1,depthTest:!1}),g=new Ee(new si,x),m=!1,b=t.background;b?b.isColor&&(x.color.copy(b),t.background=null,m=!0):(x.color.copy(wh),m=!0);for(let _=0;_<6;_++){let v=_%3;v===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[_],r.y,r.z)):v===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[_]));let y=this._cubeSize;ra(s,v*y,_>2?y:0,y,y),u.setRenderTarget(s),m&&u.render(g,l),u.render(t,l)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=d,u.autoClear=f,t.background=b}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===bi||t.mapping===Si;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ch()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ah());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Ee(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;ra(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,Ac)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Th[(s-r-1)%Th.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Ee(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Ci-1),x=r/p,g=isFinite(r)?1+Math.floor(h*x):Ci;g>Ci&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Ci}`);let m=[],b=0;for(let T=0;T<Ci;++T){let R=T/x,S=Math.exp(-R*R/2);m.push(S),T===0?b+=S:T<g&&(b+=2*S)}for(let T=0;T<m.length;T++)m[T]=m[T]/b;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=m,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:_}=this;f.dTheta.value=p,f.mipInt.value=_-n;let v=this._sizeLods[s],y=3*v*(s>_-ls?s-_+ls:0),M=4*(this._cubeSize-v);ra(e,y,M,3*v,2*v),l.setRenderTarget(e),l.render(u,Ac)}};function gm(i){let t=[],e=[],n=[],s=i,r=i-ls+1+Sh.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>i-ls?l=Sh[o-i+ls-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,p=6,x=3,g=2,m=1,b=new Float32Array(x*p*d),_=new Float32Array(g*p*d),v=new Float32Array(m*p*d);for(let M=0;M<d;M++){let T=M%3*2/3-1,R=M>2?0:-1,S=[T,R,0,T+2/3,R,0,T+2/3,R+1,0,T,R,0,T+2/3,R+1,0,T,R+1,0];b.set(S,x*p*M),_.set(f,g*p*M);let w=[M,M,M,M,M,M];v.set(w,m*p*M)}let y=new Te;y.setAttribute("position",new Ae(b,x)),y.setAttribute("uv",new Ae(_,g)),y.setAttribute("faceIndex",new Ae(v,m)),t.push(y),s>ls&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Eh(i,t,e){let n=new yn(i,t,e);return n.texture.mapping=Zs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ra(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function xm(i,t,e){let n=new Float32Array(Ci),s=new N(0,1,0);return new ke({name:"SphericalGaussianBlur",defines:{n:Ci,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Vc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:zn,depthTest:!1,depthWrite:!1})}function Ah(){return new ke({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Vc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:zn,depthTest:!1,depthWrite:!1})}function Ch(){return new ke({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Vc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:zn,depthTest:!1,depthWrite:!1})}function Vc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function _m(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===Mo||l===bo,h=l===bi||l===Si;if(c||h){let u=t.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new aa(i)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{let d=a.image;return c&&d&&d.height>0||h&&d&&s(d)?(e===null&&(e=new aa(i)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function vm(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ji("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function ym(i,t,e,n){let s={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let p in f.attributes)t.remove(f.attributes[p]);f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function l(u){let f=u.attributes;for(let d in f)t.update(f[d],i.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,p=u.attributes.position,x=0;if(d!==null){let b=d.array;x=d.version;for(let _=0,v=b.length;_<v;_+=3){let y=b[_+0],M=b[_+1],T=b[_+2];f.push(y,M,M,T,T,y)}}else if(p!==void 0){let b=p.array;x=p.version;for(let _=0,v=b.length/3-1;_<v;_+=3){let y=_+0,M=_+1,T=_+2;f.push(y,M,M,T,T,y)}}else return;let g=new(Mc(f)?Ps:Is)(f,1);g.version=x;let m=r.get(u);m&&t.remove(m),r.set(u,g)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function Mm(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function c(f,d,p){p!==0&&(i.drawElementsInstanced(n,d,r,f*o,p),e.update(d,n,p))}function h(f,d,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,p);let g=0;for(let m=0;m<p;m++)g+=d[m];e.update(g,n,1)}function u(f,d,p,x){if(p===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<f.length;m++)c(f[m]/o,d[m],x[m]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,x,0,p);let m=0;for(let b=0;b<p;b++)m+=d[b]*x[b];e.update(m,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function bm(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Sm(i,t,e){let n=new WeakMap,s=new _e;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let S=function(){T.dispose(),n.delete(a),a.removeEventListener("dispose",S)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],b=a.morphAttributes.color||[],_=0;d===!0&&(_=1),p===!0&&(_=2),x===!0&&(_=3);let v=a.attributes.position.count*_,y=1;v>t.maxTextureSize&&(y=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let M=new Float32Array(v*y*4*u),T=new Ts(M,v,y,u);T.type=wn,T.needsUpdate=!0;let R=_*4;for(let w=0;w<u;w++){let C=g[w],L=m[w],B=b[w],D=v*y*4*w;for(let z=0;z<C.count;z++){let H=z*R;d===!0&&(s.fromBufferAttribute(C,z),M[D+H+0]=s.x,M[D+H+1]=s.y,M[D+H+2]=s.z,M[D+H+3]=0),p===!0&&(s.fromBufferAttribute(L,z),M[D+H+4]=s.x,M[D+H+5]=s.y,M[D+H+6]=s.z,M[D+H+7]=0),x===!0&&(s.fromBufferAttribute(B,z),M[D+H+8]=s.x,M[D+H+9]=s.y,M[D+H+10]=s.z,M[D+H+11]=B.itemSize===4?s.w:1)}}f={count:u,texture:T,size:new At(v,y)},n.set(a,f),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function wm(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var Yh=new ze,Rh=new Bs(1,1),Zh=new Ts,Jh=new Hr,$h=new Ds,Ih=[],Ph=[],Lh=new Float32Array(16),Dh=new Float32Array(9),Uh=new Float32Array(4);function us(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Ih[s];if(r===void 0&&(r=new Float32Array(s),Ih[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Me(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function be(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function la(i,t){let e=Ph[t];e===void 0&&(e=new Int32Array(t),Ph[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Tm(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Em(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;i.uniform2fv(this.addr,t),be(e,t)}}function Am(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Me(e,t))return;i.uniform3fv(this.addr,t),be(e,t)}}function Cm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;i.uniform4fv(this.addr,t),be(e,t)}}function Rm(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Me(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),be(e,t)}else{if(Me(e,n))return;Uh.set(n),i.uniformMatrix2fv(this.addr,!1,Uh),be(e,n)}}function Im(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Me(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),be(e,t)}else{if(Me(e,n))return;Dh.set(n),i.uniformMatrix3fv(this.addr,!1,Dh),be(e,n)}}function Pm(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Me(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),be(e,t)}else{if(Me(e,n))return;Lh.set(n),i.uniformMatrix4fv(this.addr,!1,Lh),be(e,n)}}function Lm(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Dm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;i.uniform2iv(this.addr,t),be(e,t)}}function Um(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Me(e,t))return;i.uniform3iv(this.addr,t),be(e,t)}}function Nm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;i.uniform4iv(this.addr,t),be(e,t)}}function Fm(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Om(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;i.uniform2uiv(this.addr,t),be(e,t)}}function Bm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Me(e,t))return;i.uniform3uiv(this.addr,t),be(e,t)}}function zm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;i.uniform4uiv(this.addr,t),be(e,t)}}function km(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Rh.compareFunction=_c,r=Rh):r=Yh,e.setTexture2D(t||r,s)}function Vm(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Jh,s)}function Hm(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||$h,s)}function Gm(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Zh,s)}function Wm(i){switch(i){case 5126:return Tm;case 35664:return Em;case 35665:return Am;case 35666:return Cm;case 35674:return Rm;case 35675:return Im;case 35676:return Pm;case 5124:case 35670:return Lm;case 35667:case 35671:return Dm;case 35668:case 35672:return Um;case 35669:case 35673:return Nm;case 5125:return Fm;case 36294:return Om;case 36295:return Bm;case 36296:return zm;case 35678:case 36198:case 36298:case 36306:case 35682:return km;case 35679:case 36299:case 36307:return Vm;case 35680:case 36300:case 36308:case 36293:return Hm;case 36289:case 36303:case 36311:case 36292:return Gm}}function Xm(i,t){i.uniform1fv(this.addr,t)}function qm(i,t){let e=us(t,this.size,2);i.uniform2fv(this.addr,e)}function Ym(i,t){let e=us(t,this.size,3);i.uniform3fv(this.addr,e)}function Zm(i,t){let e=us(t,this.size,4);i.uniform4fv(this.addr,e)}function Jm(i,t){let e=us(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function $m(i,t){let e=us(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Km(i,t){let e=us(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function jm(i,t){i.uniform1iv(this.addr,t)}function Qm(i,t){i.uniform2iv(this.addr,t)}function t0(i,t){i.uniform3iv(this.addr,t)}function e0(i,t){i.uniform4iv(this.addr,t)}function n0(i,t){i.uniform1uiv(this.addr,t)}function i0(i,t){i.uniform2uiv(this.addr,t)}function s0(i,t){i.uniform3uiv(this.addr,t)}function r0(i,t){i.uniform4uiv(this.addr,t)}function o0(i,t,e){let n=this.cache,s=t.length,r=la(e,s);Me(n,r)||(i.uniform1iv(this.addr,r),be(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Yh,r[o])}function a0(i,t,e){let n=this.cache,s=t.length,r=la(e,s);Me(n,r)||(i.uniform1iv(this.addr,r),be(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Jh,r[o])}function c0(i,t,e){let n=this.cache,s=t.length,r=la(e,s);Me(n,r)||(i.uniform1iv(this.addr,r),be(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||$h,r[o])}function l0(i,t,e){let n=this.cache,s=t.length,r=la(e,s);Me(n,r)||(i.uniform1iv(this.addr,r),be(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Zh,r[o])}function h0(i){switch(i){case 5126:return Xm;case 35664:return qm;case 35665:return Ym;case 35666:return Zm;case 35674:return Jm;case 35675:return $m;case 35676:return Km;case 5124:case 35670:return jm;case 35667:case 35671:return Qm;case 35668:case 35672:return t0;case 35669:case 35673:return e0;case 5125:return n0;case 36294:return i0;case 36295:return s0;case 36296:return r0;case 35678:case 36198:case 36298:case 36306:case 35682:return o0;case 35679:case 36299:case 36307:return a0;case 35680:case 36300:case 36308:case 36293:return c0;case 36289:case 36303:case 36311:case 36292:return l0}}var Dc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Wm(e.type)}},Uc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=h0(e.type)}},Nc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Lc=/(\w+)(\])?(\[|\.)?/g;function Nh(i,t){i.seq.push(t),i.map[t.id]=t}function u0(i,t,e){let n=i.name,s=n.length;for(Lc.lastIndex=0;;){let r=Lc.exec(n),o=Lc.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Nh(e,c===void 0?new Dc(a,i,t):new Uc(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Nc(a),Nh(e,u)),e=u}}}var hs=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);u0(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Fh(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var f0=37297,d0=0;function p0(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Oh=new zt;function m0(i){Kt._getMatrix(Oh,Kt.workingColorSpace,i);let t=`mat3( ${Oh.elements.map(e=>e.toFixed(4))} )`;switch(Kt.getTransfer(i)){case Ss:return[t,"LinearTransferOETF"];case ne:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Bh(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+p0(i.getShaderSource(t),a)}else return r}function g0(i,t){let e=m0(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function x0(i,t){let e;switch(t){case Ql:e="Linear";break;case th:e="Reinhard";break;case eh:e="Cineon";break;case nh:e="ACESFilmic";break;case sh:e="AgX";break;case rh:e="Neutral";break;case ih:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var oa=new N;function _0(){Kt.getLuminanceCoefficients(oa);let i=oa.x.toFixed(4),t=oa.y.toFixed(4),e=oa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function v0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(er).join(`
`)}function y0(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function M0(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function er(i){return i!==""}function zh(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function kh(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var b0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fc(i){return i.replace(b0,w0)}var S0=new Map;function w0(i,t){let e=qt[t];if(e===void 0){let n=S0.get(t);if(n!==void 0)e=qt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Fc(e)}var T0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Vh(i){return i.replace(T0,E0)}function E0(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Hh(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function A0(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===rc?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Ll?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Mn&&(t="SHADOWMAP_TYPE_VSM"),t}function C0(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case bi:case Si:t="ENVMAP_TYPE_CUBE";break;case Zs:t="ENVMAP_TYPE_CUBE_UV";break}return t}function R0(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Si&&(t="ENVMAP_MODE_REFRACTION"),t}function I0(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case cc:t="ENVMAP_BLENDING_MULTIPLY";break;case Kl:t="ENVMAP_BLENDING_MIX";break;case jl:t="ENVMAP_BLENDING_ADD";break}return t}function P0(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function L0(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=A0(e),c=C0(e),h=R0(e),u=I0(e),f=P0(e),d=v0(e),p=y0(r),x=s.createProgram(),g,m,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(er).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(er).join(`
`),m.length>0&&(m+=`
`)):(g=[Hh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(er).join(`
`),m=[Hh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==kn?"#define TONE_MAPPING":"",e.toneMapping!==kn?qt.tonemapping_pars_fragment:"",e.toneMapping!==kn?x0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",qt.colorspace_pars_fragment,g0("linearToOutputTexel",e.outputColorSpace),_0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(er).join(`
`)),o=Fc(o),o=zh(o,e),o=kh(o,e),a=Fc(a),a=zh(a,e),a=kh(a,e),o=Vh(o),a=Vh(a),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===yc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===yc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=b+g+o,v=b+m+a,y=Fh(s,s.VERTEX_SHADER,_),M=Fh(s,s.FRAGMENT_SHADER,v);s.attachShader(x,y),s.attachShader(x,M),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function T(C){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(x)||"",B=s.getShaderInfoLog(y)||"",D=s.getShaderInfoLog(M)||"",z=L.trim(),H=B.trim(),K=D.trim(),G=!0,et=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,y,M);else{let j=Bh(s,y,"vertex"),dt=Bh(s,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+z+`
`+j+`
`+dt)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(H===""||K==="")&&(et=!1);et&&(C.diagnostics={runnable:G,programLog:z,vertexShader:{log:H,prefix:g},fragmentShader:{log:K,prefix:m}})}s.deleteShader(y),s.deleteShader(M),R=new hs(s,x),S=M0(s,x)}let R;this.getUniforms=function(){return R===void 0&&T(this),R};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let w=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(x,f0)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=d0++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=y,this.fragmentShader=M,this}var D0=0,Oc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Bc(t),e.set(t,n)),n}},Bc=class{constructor(t){this.id=D0++,this.code=t,this.usedTimes=0}};function U0(i,t,e,n,s,r,o){let a=new As,l=new Oc,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(S){return c.add(S),S===0?"uv":`uv${S}`}function g(S,w,C,L,B){let D=L.fog,z=B.geometry,H=S.isMeshStandardMaterial?L.environment:null,K=(S.isMeshStandardMaterial?e:t).get(S.envMap||H),G=K&&K.mapping===Zs?K.image.height:null,et=p[S.type];S.precision!==null&&(d=s.getMaxPrecision(S.precision),d!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",d,"instead."));let j=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,dt=j!==void 0?j.length:0,Lt=0;z.morphAttributes.position!==void 0&&(Lt=1),z.morphAttributes.normal!==void 0&&(Lt=2),z.morphAttributes.color!==void 0&&(Lt=3);let Wt,st,ut,X;if(et){let te=Tn[et];Wt=te.vertexShader,st=te.fragmentShader}else Wt=S.vertexShader,st=S.fragmentShader,l.update(S),ut=l.getVertexShaderID(S),X=l.getFragmentShaderID(S);let J=i.getRenderTarget(),lt=i.state.buffers.depth.getReversed(),Bt=B.isInstancedMesh===!0,Tt=B.isBatchedMesh===!0,Jt=!!S.map,Ie=!!S.matcap,P=!!K,ue=!!S.aoMap,Vt=!!S.lightMap,Ut=!!S.bumpMap,vt=!!S.normalMap,fe=!!S.displacementMap,yt=!!S.emissiveMap,Xt=!!S.metalnessMap,Se=!!S.roughnessMap,ve=S.anisotropy>0,I=S.clearcoat>0,E=S.dispersion>0,k=S.iridescence>0,Y=S.sheen>0,$=S.transmission>0,q=ve&&!!S.anisotropyMap,wt=I&&!!S.clearcoatMap,rt=I&&!!S.clearcoatNormalMap,Mt=I&&!!S.clearcoatRoughnessMap,bt=k&&!!S.iridescenceMap,nt=k&&!!S.iridescenceThicknessMap,ft=Y&&!!S.sheenColorMap,Dt=Y&&!!S.sheenRoughnessMap,St=!!S.specularMap,ct=!!S.specularColorMap,Ht=!!S.specularIntensityMap,U=$&&!!S.transmissionMap,it=$&&!!S.thicknessMap,ot=!!S.gradientMap,mt=!!S.alphaMap,Q=S.alphaTest>0,Z=!!S.alphaHash,_t=!!S.extensions,kt=kn;S.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(kt=i.toneMapping);let oe={shaderID:et,shaderType:S.type,shaderName:S.name,vertexShader:Wt,fragmentShader:st,defines:S.defines,customVertexShaderID:ut,customFragmentShaderID:X,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:d,batching:Tt,batchingColor:Tt&&B._colorsTexture!==null,instancing:Bt,instancingColor:Bt&&B.instanceColor!==null,instancingMorph:Bt&&B.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:J===null?i.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:_i,alphaToCoverage:!!S.alphaToCoverage,map:Jt,matcap:Ie,envMap:P,envMapMode:P&&K.mapping,envMapCubeUVHeight:G,aoMap:ue,lightMap:Vt,bumpMap:Ut,normalMap:vt,displacementMap:f&&fe,emissiveMap:yt,normalMapObjectSpace:vt&&S.normalMapType===hh,normalMapTangentSpace:vt&&S.normalMapType===lh,metalnessMap:Xt,roughnessMap:Se,anisotropy:ve,anisotropyMap:q,clearcoat:I,clearcoatMap:wt,clearcoatNormalMap:rt,clearcoatRoughnessMap:Mt,dispersion:E,iridescence:k,iridescenceMap:bt,iridescenceThicknessMap:nt,sheen:Y,sheenColorMap:ft,sheenRoughnessMap:Dt,specularMap:St,specularColorMap:ct,specularIntensityMap:Ht,transmission:$,transmissionMap:U,thicknessMap:it,gradientMap:ot,opaque:S.transparent===!1&&S.blending===gi&&S.alphaToCoverage===!1,alphaMap:mt,alphaTest:Q,alphaHash:Z,combine:S.combine,mapUv:Jt&&x(S.map.channel),aoMapUv:ue&&x(S.aoMap.channel),lightMapUv:Vt&&x(S.lightMap.channel),bumpMapUv:Ut&&x(S.bumpMap.channel),normalMapUv:vt&&x(S.normalMap.channel),displacementMapUv:fe&&x(S.displacementMap.channel),emissiveMapUv:yt&&x(S.emissiveMap.channel),metalnessMapUv:Xt&&x(S.metalnessMap.channel),roughnessMapUv:Se&&x(S.roughnessMap.channel),anisotropyMapUv:q&&x(S.anisotropyMap.channel),clearcoatMapUv:wt&&x(S.clearcoatMap.channel),clearcoatNormalMapUv:rt&&x(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Mt&&x(S.clearcoatRoughnessMap.channel),iridescenceMapUv:bt&&x(S.iridescenceMap.channel),iridescenceThicknessMapUv:nt&&x(S.iridescenceThicknessMap.channel),sheenColorMapUv:ft&&x(S.sheenColorMap.channel),sheenRoughnessMapUv:Dt&&x(S.sheenRoughnessMap.channel),specularMapUv:St&&x(S.specularMap.channel),specularColorMapUv:ct&&x(S.specularColorMap.channel),specularIntensityMapUv:Ht&&x(S.specularIntensityMap.channel),transmissionMapUv:U&&x(S.transmissionMap.channel),thicknessMapUv:it&&x(S.thicknessMap.channel),alphaMapUv:mt&&x(S.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(vt||ve),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!z.attributes.uv&&(Jt||mt),fog:!!D,useFog:S.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:S.flatShading===!0&&S.wireframe===!1,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:lt,skinning:B.isSkinnedMesh===!0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:dt,morphTextureStride:Lt,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:kt,decodeVideoTexture:Jt&&S.map.isVideoTexture===!0&&Kt.getTransfer(S.map.colorSpace)===ne,decodeVideoTextureEmissive:yt&&S.emissiveMap.isVideoTexture===!0&&Kt.getTransfer(S.emissiveMap.colorSpace)===ne,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===cn,flipSided:S.side===Ve,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:_t&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(_t&&S.extensions.multiDraw===!0||Tt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return oe.vertexUv1s=c.has(1),oe.vertexUv2s=c.has(2),oe.vertexUv3s=c.has(3),c.clear(),oe}function m(S){let w=[];if(S.shaderID?w.push(S.shaderID):(w.push(S.customVertexShaderID),w.push(S.customFragmentShaderID)),S.defines!==void 0)for(let C in S.defines)w.push(C),w.push(S.defines[C]);return S.isRawShaderMaterial===!1&&(b(w,S),_(w,S),w.push(i.outputColorSpace)),w.push(S.customProgramCacheKey),w.join()}function b(S,w){S.push(w.precision),S.push(w.outputColorSpace),S.push(w.envMapMode),S.push(w.envMapCubeUVHeight),S.push(w.mapUv),S.push(w.alphaMapUv),S.push(w.lightMapUv),S.push(w.aoMapUv),S.push(w.bumpMapUv),S.push(w.normalMapUv),S.push(w.displacementMapUv),S.push(w.emissiveMapUv),S.push(w.metalnessMapUv),S.push(w.roughnessMapUv),S.push(w.anisotropyMapUv),S.push(w.clearcoatMapUv),S.push(w.clearcoatNormalMapUv),S.push(w.clearcoatRoughnessMapUv),S.push(w.iridescenceMapUv),S.push(w.iridescenceThicknessMapUv),S.push(w.sheenColorMapUv),S.push(w.sheenRoughnessMapUv),S.push(w.specularMapUv),S.push(w.specularColorMapUv),S.push(w.specularIntensityMapUv),S.push(w.transmissionMapUv),S.push(w.thicknessMapUv),S.push(w.combine),S.push(w.fogExp2),S.push(w.sizeAttenuation),S.push(w.morphTargetsCount),S.push(w.morphAttributeCount),S.push(w.numDirLights),S.push(w.numPointLights),S.push(w.numSpotLights),S.push(w.numSpotLightMaps),S.push(w.numHemiLights),S.push(w.numRectAreaLights),S.push(w.numDirLightShadows),S.push(w.numPointLightShadows),S.push(w.numSpotLightShadows),S.push(w.numSpotLightShadowsWithMaps),S.push(w.numLightProbes),S.push(w.shadowMapType),S.push(w.toneMapping),S.push(w.numClippingPlanes),S.push(w.numClipIntersection),S.push(w.depthPacking)}function _(S,w){a.disableAll(),w.supportsVertexTextures&&a.enable(0),w.instancing&&a.enable(1),w.instancingColor&&a.enable(2),w.instancingMorph&&a.enable(3),w.matcap&&a.enable(4),w.envMap&&a.enable(5),w.normalMapObjectSpace&&a.enable(6),w.normalMapTangentSpace&&a.enable(7),w.clearcoat&&a.enable(8),w.iridescence&&a.enable(9),w.alphaTest&&a.enable(10),w.vertexColors&&a.enable(11),w.vertexAlphas&&a.enable(12),w.vertexUv1s&&a.enable(13),w.vertexUv2s&&a.enable(14),w.vertexUv3s&&a.enable(15),w.vertexTangents&&a.enable(16),w.anisotropy&&a.enable(17),w.alphaHash&&a.enable(18),w.batching&&a.enable(19),w.dispersion&&a.enable(20),w.batchingColor&&a.enable(21),w.gradientMap&&a.enable(22),S.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),S.push(a.mask)}function v(S){let w=p[S.type],C;if(w){let L=Tn[w];C=Mh.clone(L.uniforms)}else C=S.uniforms;return C}function y(S,w){let C;for(let L=0,B=h.length;L<B;L++){let D=h[L];if(D.cacheKey===w){C=D,++C.usedTimes;break}}return C===void 0&&(C=new L0(i,w,S,r),h.push(C)),C}function M(S){if(--S.usedTimes===0){let w=h.indexOf(S);h[w]=h[h.length-1],h.pop(),S.destroy()}}function T(S){l.remove(S)}function R(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:v,acquireProgram:y,releaseProgram:M,releaseShaderCache:T,programs:h,dispose:R}}function N0(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function F0(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Gh(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Wh(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,f,d,p,x,g){let m=i[t];return m===void 0?(m={id:u.id,object:u,geometry:f,material:d,groupOrder:p,renderOrder:u.renderOrder,z:x,group:g},i[t]=m):(m.id=u.id,m.object=u,m.geometry=f,m.material=d,m.groupOrder=p,m.renderOrder=u.renderOrder,m.z=x,m.group=g),t++,m}function a(u,f,d,p,x,g){let m=o(u,f,d,p,x,g);d.transmission>0?n.push(m):d.transparent===!0?s.push(m):e.push(m)}function l(u,f,d,p,x,g){let m=o(u,f,d,p,x,g);d.transmission>0?n.unshift(m):d.transparent===!0?s.unshift(m):e.unshift(m)}function c(u,f){e.length>1&&e.sort(u||F0),n.length>1&&n.sort(f||Gh),s.length>1&&s.sort(f||Gh)}function h(){for(let u=t,f=i.length;u<f;u++){let d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function O0(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Wh,i.set(n,[o])):s>=r.length?(o=new Wh,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function B0(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new Qt};break;case"SpotLight":e={position:new N,direction:new N,color:new Qt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Qt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Qt,groundColor:new Qt};break;case"RectAreaLight":e={color:new Qt,position:new N,halfWidth:new N,halfHeight:new N};break}return i[t.id]=e,e}}}function z0(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new At,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var k0=0;function V0(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function H0(i){let t=new B0,e=z0(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new N);let s=new N,r=new me,o=new me;function a(c){let h=0,u=0,f=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let d=0,p=0,x=0,g=0,m=0,b=0,_=0,v=0,y=0,M=0,T=0;c.sort(V0);for(let S=0,w=c.length;S<w;S++){let C=c[S],L=C.color,B=C.intensity,D=C.distance,z=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=L.r*B,u+=L.g*B,f+=L.b*B;else if(C.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(C.sh.coefficients[H],B);T++}else if(C.isDirectionalLight){let H=t.get(C);if(H.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let K=C.shadow,G=e.get(C);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,n.directionalShadow[d]=G,n.directionalShadowMap[d]=z,n.directionalShadowMatrix[d]=C.shadow.matrix,b++}n.directional[d]=H,d++}else if(C.isSpotLight){let H=t.get(C);H.position.setFromMatrixPosition(C.matrixWorld),H.color.copy(L).multiplyScalar(B),H.distance=D,H.coneCos=Math.cos(C.angle),H.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),H.decay=C.decay,n.spot[x]=H;let K=C.shadow;if(C.map&&(n.spotLightMap[y]=C.map,y++,K.updateMatrices(C),C.castShadow&&M++),n.spotLightMatrix[x]=K.matrix,C.castShadow){let G=e.get(C);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,n.spotShadow[x]=G,n.spotShadowMap[x]=z,v++}x++}else if(C.isRectAreaLight){let H=t.get(C);H.color.copy(L).multiplyScalar(B),H.halfWidth.set(C.width*.5,0,0),H.halfHeight.set(0,C.height*.5,0),n.rectArea[g]=H,g++}else if(C.isPointLight){let H=t.get(C);if(H.color.copy(C.color).multiplyScalar(C.intensity),H.distance=C.distance,H.decay=C.decay,C.castShadow){let K=C.shadow,G=e.get(C);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,G.shadowCameraNear=K.camera.near,G.shadowCameraFar=K.camera.far,n.pointShadow[p]=G,n.pointShadowMap[p]=z,n.pointShadowMatrix[p]=C.shadow.matrix,_++}n.point[p]=H,p++}else if(C.isHemisphereLight){let H=t.get(C);H.skyColor.copy(C.color).multiplyScalar(B),H.groundColor.copy(C.groundColor).multiplyScalar(B),n.hemi[m]=H,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=at.LTC_FLOAT_1,n.rectAreaLTC2=at.LTC_FLOAT_2):(n.rectAreaLTC1=at.LTC_HALF_1,n.rectAreaLTC2=at.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let R=n.hash;(R.directionalLength!==d||R.pointLength!==p||R.spotLength!==x||R.rectAreaLength!==g||R.hemiLength!==m||R.numDirectionalShadows!==b||R.numPointShadows!==_||R.numSpotShadows!==v||R.numSpotMaps!==y||R.numLightProbes!==T)&&(n.directional.length=d,n.spot.length=x,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=v+y-M,n.spotLightMap.length=y,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=T,R.directionalLength=d,R.pointLength=p,R.spotLength=x,R.rectAreaLength=g,R.hemiLength=m,R.numDirectionalShadows=b,R.numPointShadows=_,R.numSpotShadows=v,R.numSpotMaps=y,R.numLightProbes=T,n.version=k0++)}function l(c,h){let u=0,f=0,d=0,p=0,x=0,g=h.matrixWorldInverse;for(let m=0,b=c.length;m<b;m++){let _=c[m];if(_.isDirectionalLight){let v=n.directional[u];v.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(g),u++}else if(_.isSpotLight){let v=n.spot[d];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(g),d++}else if(_.isRectAreaLight){let v=n.rectArea[p];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(g),o.identity(),r.copy(_.matrixWorld),r.premultiply(g),o.extractRotation(r),v.halfWidth.set(_.width*.5,0,0),v.halfHeight.set(0,_.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),p++}else if(_.isPointLight){let v=n.point[f];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(g),f++}else if(_.isHemisphereLight){let v=n.hemi[x];v.direction.setFromMatrixPosition(_.matrixWorld),v.direction.transformDirection(g),x++}}}return{setup:a,setupView:l,state:n}}function Xh(i){let t=new H0(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function G0(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Xh(i),t.set(s,[a])):r>=o.length?(a=new Xh(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var W0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,X0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function q0(i,t,e){let n=new Fs,s=new At,r=new At,o=new _e,a=new to({depthPacking:ch}),l=new eo,c={},h=e.maxTextureSize,u={[Fn]:Ve,[Ve]:Fn,[cn]:cn},f=new ke({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new At},radius:{value:4}},vertexShader:W0,fragmentShader:X0}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Te;p.setAttribute("position",new Ae(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Ee(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=rc;let m=this.type;this.render=function(M,T,R){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;let S=i.getRenderTarget(),w=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),L=i.state;L.setBlending(zn),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let B=m!==Mn&&this.type===Mn,D=m===Mn&&this.type!==Mn;for(let z=0,H=M.length;z<H;z++){let K=M[z],G=K.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let et=G.getFrameExtents();if(s.multiply(et),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/et.x),s.x=r.x*et.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/et.y),s.y=r.y*et.y,G.mapSize.y=r.y)),G.map===null||B===!0||D===!0){let dt=this.type!==Mn?{minFilter:Xe,magFilter:Xe}:{};G.map!==null&&G.map.dispose(),G.map=new yn(s.x,s.y,dt),G.map.texture.name=K.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();let j=G.getViewportCount();for(let dt=0;dt<j;dt++){let Lt=G.getViewport(dt);o.set(r.x*Lt.x,r.y*Lt.y,r.x*Lt.z,r.y*Lt.w),L.viewport(o),G.updateMatrices(K,dt),n=G.getFrustum(),v(T,R,G.camera,K,this.type)}G.isPointLightShadow!==!0&&this.type===Mn&&b(G,R),G.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(S,w,C)};function b(M,T){let R=t.update(x);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,d.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new yn(s.x,s.y)),f.uniforms.shadow_pass.value=M.map.texture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(T,null,R,f,x,null),d.uniforms.shadow_pass.value=M.mapPass.texture,d.uniforms.resolution.value=M.mapSize,d.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(T,null,R,d,x,null)}function _(M,T,R,S){let w=null,C=R.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(C!==void 0)w=C;else if(w=R.isPointLight===!0?l:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let L=w.uuid,B=T.uuid,D=c[L];D===void 0&&(D={},c[L]=D);let z=D[B];z===void 0&&(z=w.clone(),D[B]=z,T.addEventListener("dispose",y)),w=z}if(w.visible=T.visible,w.wireframe=T.wireframe,S===Mn?w.side=T.shadowSide!==null?T.shadowSide:T.side:w.side=T.shadowSide!==null?T.shadowSide:u[T.side],w.alphaMap=T.alphaMap,w.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,w.map=T.map,w.clipShadows=T.clipShadows,w.clippingPlanes=T.clippingPlanes,w.clipIntersection=T.clipIntersection,w.displacementMap=T.displacementMap,w.displacementScale=T.displacementScale,w.displacementBias=T.displacementBias,w.wireframeLinewidth=T.wireframeLinewidth,w.linewidth=T.linewidth,R.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let L=i.properties.get(w);L.light=R}return w}function v(M,T,R,S,w){if(M.visible===!1)return;if(M.layers.test(T.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&w===Mn)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,M.matrixWorld);let B=t.update(M),D=M.material;if(Array.isArray(D)){let z=B.groups;for(let H=0,K=z.length;H<K;H++){let G=z[H],et=D[G.materialIndex];if(et&&et.visible){let j=_(M,et,S,w);M.onBeforeShadow(i,M,T,R,B,j,G),i.renderBufferDirect(R,null,B,j,M,G),M.onAfterShadow(i,M,T,R,B,j,G)}}}else if(D.visible){let z=_(M,D,S,w);M.onBeforeShadow(i,M,T,R,B,z,null),i.renderBufferDirect(R,null,B,z,M,null),M.onAfterShadow(i,M,T,R,B,z,null)}}let L=M.children;for(let B=0,D=L.length;B<D;B++)v(L[B],T,R,S,w)}function y(M){M.target.removeEventListener("dispose",y);for(let R in c){let S=c[R],w=M.target.uuid;w in S&&(S[w].dispose(),delete S[w])}}}var Y0={[po]:mo,[go]:vo,[xo]:yo,[xi]:_o,[mo]:po,[vo]:go,[yo]:xo,[_o]:xi};function Z0(i,t){function e(){let U=!1,it=new _e,ot=null,mt=new _e(0,0,0,0);return{setMask:function(Q){ot!==Q&&!U&&(i.colorMask(Q,Q,Q,Q),ot=Q)},setLocked:function(Q){U=Q},setClear:function(Q,Z,_t,kt,oe){oe===!0&&(Q*=kt,Z*=kt,_t*=kt),it.set(Q,Z,_t,kt),mt.equals(it)===!1&&(i.clearColor(Q,Z,_t,kt),mt.copy(it))},reset:function(){U=!1,ot=null,mt.set(-1,0,0,0)}}}function n(){let U=!1,it=!1,ot=null,mt=null,Q=null;return{setReversed:function(Z){if(it!==Z){let _t=t.get("EXT_clip_control");Z?_t.clipControlEXT(_t.LOWER_LEFT_EXT,_t.ZERO_TO_ONE_EXT):_t.clipControlEXT(_t.LOWER_LEFT_EXT,_t.NEGATIVE_ONE_TO_ONE_EXT),it=Z;let kt=Q;Q=null,this.setClear(kt)}},getReversed:function(){return it},setTest:function(Z){Z?J(i.DEPTH_TEST):lt(i.DEPTH_TEST)},setMask:function(Z){ot!==Z&&!U&&(i.depthMask(Z),ot=Z)},setFunc:function(Z){if(it&&(Z=Y0[Z]),mt!==Z){switch(Z){case po:i.depthFunc(i.NEVER);break;case mo:i.depthFunc(i.ALWAYS);break;case go:i.depthFunc(i.LESS);break;case xi:i.depthFunc(i.LEQUAL);break;case xo:i.depthFunc(i.EQUAL);break;case _o:i.depthFunc(i.GEQUAL);break;case vo:i.depthFunc(i.GREATER);break;case yo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}mt=Z}},setLocked:function(Z){U=Z},setClear:function(Z){Q!==Z&&(it&&(Z=1-Z),i.clearDepth(Z),Q=Z)},reset:function(){U=!1,ot=null,mt=null,Q=null,it=!1}}}function s(){let U=!1,it=null,ot=null,mt=null,Q=null,Z=null,_t=null,kt=null,oe=null;return{setTest:function(te){U||(te?J(i.STENCIL_TEST):lt(i.STENCIL_TEST))},setMask:function(te){it!==te&&!U&&(i.stencilMask(te),it=te)},setFunc:function(te,Rn,_n){(ot!==te||mt!==Rn||Q!==_n)&&(i.stencilFunc(te,Rn,_n),ot=te,mt=Rn,Q=_n)},setOp:function(te,Rn,_n){(Z!==te||_t!==Rn||kt!==_n)&&(i.stencilOp(te,Rn,_n),Z=te,_t=Rn,kt=_n)},setLocked:function(te){U=te},setClear:function(te){oe!==te&&(i.clearStencil(te),oe=te)},reset:function(){U=!1,it=null,ot=null,mt=null,Q=null,Z=null,_t=null,kt=null,oe=null}}}let r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,d=[],p=null,x=!1,g=null,m=null,b=null,_=null,v=null,y=null,M=null,T=new Qt(0,0,0),R=0,S=!1,w=null,C=null,L=null,B=null,D=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,K=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(G)[1]),H=K>=1):G.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),H=K>=2);let et=null,j={},dt=i.getParameter(i.SCISSOR_BOX),Lt=i.getParameter(i.VIEWPORT),Wt=new _e().fromArray(dt),st=new _e().fromArray(Lt);function ut(U,it,ot,mt){let Q=new Uint8Array(4),Z=i.createTexture();i.bindTexture(U,Z),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let _t=0;_t<ot;_t++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(it,0,i.RGBA,1,1,mt,0,i.RGBA,i.UNSIGNED_BYTE,Q):i.texImage2D(it+_t,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Q);return Z}let X={};X[i.TEXTURE_2D]=ut(i.TEXTURE_2D,i.TEXTURE_2D,1),X[i.TEXTURE_CUBE_MAP]=ut(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[i.TEXTURE_2D_ARRAY]=ut(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),X[i.TEXTURE_3D]=ut(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),J(i.DEPTH_TEST),o.setFunc(xi),Ut(!1),vt(sc),J(i.CULL_FACE),ue(zn);function J(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function lt(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function Bt(U,it){return u[U]!==it?(i.bindFramebuffer(U,it),u[U]=it,U===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=it),U===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=it),!0):!1}function Tt(U,it){let ot=d,mt=!1;if(U){ot=f.get(it),ot===void 0&&(ot=[],f.set(it,ot));let Q=U.textures;if(ot.length!==Q.length||ot[0]!==i.COLOR_ATTACHMENT0){for(let Z=0,_t=Q.length;Z<_t;Z++)ot[Z]=i.COLOR_ATTACHMENT0+Z;ot.length=Q.length,mt=!0}}else ot[0]!==i.BACK&&(ot[0]=i.BACK,mt=!0);mt&&i.drawBuffers(ot)}function Jt(U){return p!==U?(i.useProgram(U),p=U,!0):!1}let Ie={[ei]:i.FUNC_ADD,[Ul]:i.FUNC_SUBTRACT,[Nl]:i.FUNC_REVERSE_SUBTRACT};Ie[Fl]=i.MIN,Ie[Ol]=i.MAX;let P={[Bl]:i.ZERO,[zl]:i.ONE,[kl]:i.SRC_COLOR,[Nr]:i.SRC_ALPHA,[ql]:i.SRC_ALPHA_SATURATE,[Wl]:i.DST_COLOR,[Hl]:i.DST_ALPHA,[Vl]:i.ONE_MINUS_SRC_COLOR,[Fr]:i.ONE_MINUS_SRC_ALPHA,[Xl]:i.ONE_MINUS_DST_COLOR,[Gl]:i.ONE_MINUS_DST_ALPHA,[Yl]:i.CONSTANT_COLOR,[Zl]:i.ONE_MINUS_CONSTANT_COLOR,[Jl]:i.CONSTANT_ALPHA,[$l]:i.ONE_MINUS_CONSTANT_ALPHA};function ue(U,it,ot,mt,Q,Z,_t,kt,oe,te){if(U===zn){x===!0&&(lt(i.BLEND),x=!1);return}if(x===!1&&(J(i.BLEND),x=!0),U!==Dl){if(U!==g||te!==S){if((m!==ei||v!==ei)&&(i.blendEquation(i.FUNC_ADD),m=ei,v=ei),te)switch(U){case gi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mi:i.blendFunc(i.ONE,i.ONE);break;case oc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ac:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case gi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case oc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ac:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}b=null,_=null,y=null,M=null,T.set(0,0,0),R=0,g=U,S=te}return}Q=Q||it,Z=Z||ot,_t=_t||mt,(it!==m||Q!==v)&&(i.blendEquationSeparate(Ie[it],Ie[Q]),m=it,v=Q),(ot!==b||mt!==_||Z!==y||_t!==M)&&(i.blendFuncSeparate(P[ot],P[mt],P[Z],P[_t]),b=ot,_=mt,y=Z,M=_t),(kt.equals(T)===!1||oe!==R)&&(i.blendColor(kt.r,kt.g,kt.b,oe),T.copy(kt),R=oe),g=U,S=!1}function Vt(U,it){U.side===cn?lt(i.CULL_FACE):J(i.CULL_FACE);let ot=U.side===Ve;it&&(ot=!ot),Ut(ot),U.blending===gi&&U.transparent===!1?ue(zn):ue(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let mt=U.stencilWrite;a.setTest(mt),mt&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),yt(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?J(i.SAMPLE_ALPHA_TO_COVERAGE):lt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ut(U){w!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),w=U)}function vt(U){U!==Il?(J(i.CULL_FACE),U!==C&&(U===sc?i.cullFace(i.BACK):U===Pl?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):lt(i.CULL_FACE),C=U}function fe(U){U!==L&&(H&&i.lineWidth(U),L=U)}function yt(U,it,ot){U?(J(i.POLYGON_OFFSET_FILL),(B!==it||D!==ot)&&(i.polygonOffset(it,ot),B=it,D=ot)):lt(i.POLYGON_OFFSET_FILL)}function Xt(U){U?J(i.SCISSOR_TEST):lt(i.SCISSOR_TEST)}function Se(U){U===void 0&&(U=i.TEXTURE0+z-1),et!==U&&(i.activeTexture(U),et=U)}function ve(U,it,ot){ot===void 0&&(et===null?ot=i.TEXTURE0+z-1:ot=et);let mt=j[ot];mt===void 0&&(mt={type:void 0,texture:void 0},j[ot]=mt),(mt.type!==U||mt.texture!==it)&&(et!==ot&&(i.activeTexture(ot),et=ot),i.bindTexture(U,it||X[U]),mt.type=U,mt.texture=it)}function I(){let U=j[et];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function E(){try{i.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function k(){try{i.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Y(){try{i.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $(){try{i.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function q(){try{i.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function wt(){try{i.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function rt(){try{i.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Mt(){try{i.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function bt(){try{i.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function nt(){try{i.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ft(U){Wt.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),Wt.copy(U))}function Dt(U){st.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),st.copy(U))}function St(U,it){let ot=c.get(it);ot===void 0&&(ot=new WeakMap,c.set(it,ot));let mt=ot.get(U);mt===void 0&&(mt=i.getUniformBlockIndex(it,U.name),ot.set(U,mt))}function ct(U,it){let mt=c.get(it).get(U);l.get(it)!==mt&&(i.uniformBlockBinding(it,mt,U.__bindingPointIndex),l.set(it,mt))}function Ht(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},et=null,j={},u={},f=new WeakMap,d=[],p=null,x=!1,g=null,m=null,b=null,_=null,v=null,y=null,M=null,T=new Qt(0,0,0),R=0,S=!1,w=null,C=null,L=null,B=null,D=null,Wt.set(0,0,i.canvas.width,i.canvas.height),st.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:J,disable:lt,bindFramebuffer:Bt,drawBuffers:Tt,useProgram:Jt,setBlending:ue,setMaterial:Vt,setFlipSided:Ut,setCullFace:vt,setLineWidth:fe,setPolygonOffset:yt,setScissorTest:Xt,activeTexture:Se,bindTexture:ve,unbindTexture:I,compressedTexImage2D:E,compressedTexImage3D:k,texImage2D:bt,texImage3D:nt,updateUBOMapping:St,uniformBlockBinding:ct,texStorage2D:rt,texStorage3D:Mt,texSubImage2D:Y,texSubImage3D:$,compressedTexSubImage2D:q,compressedTexSubImage3D:wt,scissor:ft,viewport:Dt,reset:Ht}}function J0(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new At,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(I,E){return d?new OffscreenCanvas(I,E):Ki("canvas")}function x(I,E,k){let Y=1,$=ve(I);if(($.width>k||$.height>k)&&(Y=k/Math.max($.width,$.height)),Y<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let q=Math.floor(Y*$.width),wt=Math.floor(Y*$.height);u===void 0&&(u=p(q,wt));let rt=E?p(q,wt):u;return rt.width=q,rt.height=wt,rt.getContext("2d").drawImage(I,0,0,q,wt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+q+"x"+wt+")."),rt}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),I;return I}function g(I){return I.generateMipmaps}function m(I){i.generateMipmap(I)}function b(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(I,E,k,Y,$=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let q=E;if(E===i.RED&&(k===i.FLOAT&&(q=i.R32F),k===i.HALF_FLOAT&&(q=i.R16F),k===i.UNSIGNED_BYTE&&(q=i.R8)),E===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&(q=i.R8UI),k===i.UNSIGNED_SHORT&&(q=i.R16UI),k===i.UNSIGNED_INT&&(q=i.R32UI),k===i.BYTE&&(q=i.R8I),k===i.SHORT&&(q=i.R16I),k===i.INT&&(q=i.R32I)),E===i.RG&&(k===i.FLOAT&&(q=i.RG32F),k===i.HALF_FLOAT&&(q=i.RG16F),k===i.UNSIGNED_BYTE&&(q=i.RG8)),E===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&(q=i.RG8UI),k===i.UNSIGNED_SHORT&&(q=i.RG16UI),k===i.UNSIGNED_INT&&(q=i.RG32UI),k===i.BYTE&&(q=i.RG8I),k===i.SHORT&&(q=i.RG16I),k===i.INT&&(q=i.RG32I)),E===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&(q=i.RGB8UI),k===i.UNSIGNED_SHORT&&(q=i.RGB16UI),k===i.UNSIGNED_INT&&(q=i.RGB32UI),k===i.BYTE&&(q=i.RGB8I),k===i.SHORT&&(q=i.RGB16I),k===i.INT&&(q=i.RGB32I)),E===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&(q=i.RGBA8UI),k===i.UNSIGNED_SHORT&&(q=i.RGBA16UI),k===i.UNSIGNED_INT&&(q=i.RGBA32UI),k===i.BYTE&&(q=i.RGBA8I),k===i.SHORT&&(q=i.RGBA16I),k===i.INT&&(q=i.RGBA32I)),E===i.RGB&&(k===i.UNSIGNED_INT_5_9_9_9_REV&&(q=i.RGB9_E5),k===i.UNSIGNED_INT_10F_11F_11F_REV&&(q=i.R11F_G11F_B10F)),E===i.RGBA){let wt=$?Ss:Kt.getTransfer(Y);k===i.FLOAT&&(q=i.RGBA32F),k===i.HALF_FLOAT&&(q=i.RGBA16F),k===i.UNSIGNED_BYTE&&(q=wt===ne?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT_4_4_4_4&&(q=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&(q=i.RGB5_A1)}return(q===i.R16F||q===i.R32F||q===i.RG16F||q===i.RG32F||q===i.RGBA16F||q===i.RGBA32F)&&t.get("EXT_color_buffer_float"),q}function v(I,E){let k;return I?E===null||E===ai||E===os?k=i.DEPTH24_STENCIL8:E===wn?k=i.DEPTH32F_STENCIL8:E===ss&&(k=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===ai||E===os?k=i.DEPTH_COMPONENT24:E===wn?k=i.DEPTH_COMPONENT32F:E===ss&&(k=i.DEPTH_COMPONENT16),k}function y(I,E){return g(I)===!0||I.isFramebufferTexture&&I.minFilter!==Xe&&I.minFilter!==Be?Math.log2(Math.max(E.width,E.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?E.mipmaps.length:1}function M(I){let E=I.target;E.removeEventListener("dispose",M),R(E),E.isVideoTexture&&h.delete(E)}function T(I){let E=I.target;E.removeEventListener("dispose",T),w(E)}function R(I){let E=n.get(I);if(E.__webglInit===void 0)return;let k=I.source,Y=f.get(k);if(Y){let $=Y[E.__cacheKey];$.usedTimes--,$.usedTimes===0&&S(I),Object.keys(Y).length===0&&f.delete(k)}n.remove(I)}function S(I){let E=n.get(I);i.deleteTexture(E.__webglTexture);let k=I.source,Y=f.get(k);delete Y[E.__cacheKey],o.memory.textures--}function w(I){let E=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(E.__webglFramebuffer[Y]))for(let $=0;$<E.__webglFramebuffer[Y].length;$++)i.deleteFramebuffer(E.__webglFramebuffer[Y][$]);else i.deleteFramebuffer(E.__webglFramebuffer[Y]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[Y])}else{if(Array.isArray(E.__webglFramebuffer))for(let Y=0;Y<E.__webglFramebuffer.length;Y++)i.deleteFramebuffer(E.__webglFramebuffer[Y]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let Y=0;Y<E.__webglColorRenderbuffer.length;Y++)E.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[Y]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let k=I.textures;for(let Y=0,$=k.length;Y<$;Y++){let q=n.get(k[Y]);q.__webglTexture&&(i.deleteTexture(q.__webglTexture),o.memory.textures--),n.remove(k[Y])}n.remove(I)}let C=0;function L(){C=0}function B(){let I=C;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),C+=1,I}function D(I){let E=[];return E.push(I.wrapS),E.push(I.wrapT),E.push(I.wrapR||0),E.push(I.magFilter),E.push(I.minFilter),E.push(I.anisotropy),E.push(I.internalFormat),E.push(I.format),E.push(I.type),E.push(I.generateMipmaps),E.push(I.premultiplyAlpha),E.push(I.flipY),E.push(I.unpackAlignment),E.push(I.colorSpace),E.join()}function z(I,E){let k=n.get(I);if(I.isVideoTexture&&Xt(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&k.__version!==I.version){let Y=I.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(k,I,E);return}}else I.isExternalTexture&&(k.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+E)}function H(I,E){let k=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&k.__version!==I.version){X(k,I,E);return}e.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+E)}function K(I,E){let k=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&k.__version!==I.version){X(k,I,E);return}e.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+E)}function G(I,E){let k=n.get(I);if(I.version>0&&k.__version!==I.version){J(k,I,E);return}e.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+E)}let et={[Ji]:i.REPEAT,[ti]:i.CLAMP_TO_EDGE,[Or]:i.MIRRORED_REPEAT},j={[Xe]:i.NEAREST,[oh]:i.NEAREST_MIPMAP_NEAREST,[Js]:i.NEAREST_MIPMAP_LINEAR,[Be]:i.LINEAR,[So]:i.LINEAR_MIPMAP_NEAREST,[bn]:i.LINEAR_MIPMAP_LINEAR},dt={[uh]:i.NEVER,[xh]:i.ALWAYS,[fh]:i.LESS,[_c]:i.LEQUAL,[dh]:i.EQUAL,[gh]:i.GEQUAL,[ph]:i.GREATER,[mh]:i.NOTEQUAL};function Lt(I,E){if(E.type===wn&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===Be||E.magFilter===So||E.magFilter===Js||E.magFilter===bn||E.minFilter===Be||E.minFilter===So||E.minFilter===Js||E.minFilter===bn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,et[E.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,et[E.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,et[E.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,j[E.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,j[E.minFilter]),E.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,dt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Xe||E.minFilter!==Js&&E.minFilter!==bn||E.type===wn&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let k=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function Wt(I,E){let k=!1;I.__webglInit===void 0&&(I.__webglInit=!0,E.addEventListener("dispose",M));let Y=E.source,$=f.get(Y);$===void 0&&($={},f.set(Y,$));let q=D(E);if(q!==I.__cacheKey){$[q]===void 0&&($[q]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,k=!0),$[q].usedTimes++;let wt=$[I.__cacheKey];wt!==void 0&&($[I.__cacheKey].usedTimes--,wt.usedTimes===0&&S(E)),I.__cacheKey=q,I.__webglTexture=$[q].texture}return k}function st(I,E,k){return Math.floor(Math.floor(I/k)/E)}function ut(I,E,k,Y){let q=I.updateRanges;if(q.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,k,Y,E.data);else{q.sort((nt,ft)=>nt.start-ft.start);let wt=0;for(let nt=1;nt<q.length;nt++){let ft=q[wt],Dt=q[nt],St=ft.start+ft.count,ct=st(Dt.start,E.width,4),Ht=st(ft.start,E.width,4);Dt.start<=St+1&&ct===Ht&&st(Dt.start+Dt.count-1,E.width,4)===ct?ft.count=Math.max(ft.count,Dt.start+Dt.count-ft.start):(++wt,q[wt]=Dt)}q.length=wt+1;let rt=i.getParameter(i.UNPACK_ROW_LENGTH),Mt=i.getParameter(i.UNPACK_SKIP_PIXELS),bt=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let nt=0,ft=q.length;nt<ft;nt++){let Dt=q[nt],St=Math.floor(Dt.start/4),ct=Math.ceil(Dt.count/4),Ht=St%E.width,U=Math.floor(St/E.width),it=ct,ot=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ht),i.pixelStorei(i.UNPACK_SKIP_ROWS,U),e.texSubImage2D(i.TEXTURE_2D,0,Ht,U,it,ot,k,Y,E.data)}I.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,rt),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Mt),i.pixelStorei(i.UNPACK_SKIP_ROWS,bt)}}function X(I,E,k){let Y=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(Y=i.TEXTURE_3D);let $=Wt(I,E),q=E.source;e.bindTexture(Y,I.__webglTexture,i.TEXTURE0+k);let wt=n.get(q);if(q.version!==wt.__version||$===!0){e.activeTexture(i.TEXTURE0+k);let rt=Kt.getPrimaries(Kt.workingColorSpace),Mt=E.colorSpace===mn?null:Kt.getPrimaries(E.colorSpace),bt=E.colorSpace===mn||rt===Mt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);let nt=x(E.image,!1,s.maxTextureSize);nt=Se(E,nt);let ft=r.convert(E.format,E.colorSpace),Dt=r.convert(E.type),St=_(E.internalFormat,ft,Dt,E.colorSpace,E.isVideoTexture);Lt(Y,E);let ct,Ht=E.mipmaps,U=E.isVideoTexture!==!0,it=wt.__version===void 0||$===!0,ot=q.dataReady,mt=y(E,nt);if(E.isDepthTexture)St=v(E.format===as,E.type),it&&(U?e.texStorage2D(i.TEXTURE_2D,1,St,nt.width,nt.height):e.texImage2D(i.TEXTURE_2D,0,St,nt.width,nt.height,0,ft,Dt,null));else if(E.isDataTexture)if(Ht.length>0){U&&it&&e.texStorage2D(i.TEXTURE_2D,mt,St,Ht[0].width,Ht[0].height);for(let Q=0,Z=Ht.length;Q<Z;Q++)ct=Ht[Q],U?ot&&e.texSubImage2D(i.TEXTURE_2D,Q,0,0,ct.width,ct.height,ft,Dt,ct.data):e.texImage2D(i.TEXTURE_2D,Q,St,ct.width,ct.height,0,ft,Dt,ct.data);E.generateMipmaps=!1}else U?(it&&e.texStorage2D(i.TEXTURE_2D,mt,St,nt.width,nt.height),ot&&ut(E,nt,ft,Dt)):e.texImage2D(i.TEXTURE_2D,0,St,nt.width,nt.height,0,ft,Dt,nt.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){U&&it&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,St,Ht[0].width,Ht[0].height,nt.depth);for(let Q=0,Z=Ht.length;Q<Z;Q++)if(ct=Ht[Q],E.format!==Ye)if(ft!==null)if(U){if(ot)if(E.layerUpdates.size>0){let _t=Ec(ct.width,ct.height,E.format,E.type);for(let kt of E.layerUpdates){let oe=ct.data.subarray(kt*_t/ct.data.BYTES_PER_ELEMENT,(kt+1)*_t/ct.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,kt,ct.width,ct.height,1,ft,oe)}E.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,0,ct.width,ct.height,nt.depth,ft,ct.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Q,St,ct.width,ct.height,nt.depth,0,ct.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else U?ot&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,0,ct.width,ct.height,nt.depth,ft,Dt,ct.data):e.texImage3D(i.TEXTURE_2D_ARRAY,Q,St,ct.width,ct.height,nt.depth,0,ft,Dt,ct.data)}else{U&&it&&e.texStorage2D(i.TEXTURE_2D,mt,St,Ht[0].width,Ht[0].height);for(let Q=0,Z=Ht.length;Q<Z;Q++)ct=Ht[Q],E.format!==Ye?ft!==null?U?ot&&e.compressedTexSubImage2D(i.TEXTURE_2D,Q,0,0,ct.width,ct.height,ft,ct.data):e.compressedTexImage2D(i.TEXTURE_2D,Q,St,ct.width,ct.height,0,ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):U?ot&&e.texSubImage2D(i.TEXTURE_2D,Q,0,0,ct.width,ct.height,ft,Dt,ct.data):e.texImage2D(i.TEXTURE_2D,Q,St,ct.width,ct.height,0,ft,Dt,ct.data)}else if(E.isDataArrayTexture)if(U){if(it&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,St,nt.width,nt.height,nt.depth),ot)if(E.layerUpdates.size>0){let Q=Ec(nt.width,nt.height,E.format,E.type);for(let Z of E.layerUpdates){let _t=nt.data.subarray(Z*Q/nt.data.BYTES_PER_ELEMENT,(Z+1)*Q/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Z,nt.width,nt.height,1,ft,Dt,_t)}E.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,ft,Dt,nt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,St,nt.width,nt.height,nt.depth,0,ft,Dt,nt.data);else if(E.isData3DTexture)U?(it&&e.texStorage3D(i.TEXTURE_3D,mt,St,nt.width,nt.height,nt.depth),ot&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,ft,Dt,nt.data)):e.texImage3D(i.TEXTURE_3D,0,St,nt.width,nt.height,nt.depth,0,ft,Dt,nt.data);else if(E.isFramebufferTexture){if(it)if(U)e.texStorage2D(i.TEXTURE_2D,mt,St,nt.width,nt.height);else{let Q=nt.width,Z=nt.height;for(let _t=0;_t<mt;_t++)e.texImage2D(i.TEXTURE_2D,_t,St,Q,Z,0,ft,Dt,null),Q>>=1,Z>>=1}}else if(Ht.length>0){if(U&&it){let Q=ve(Ht[0]);e.texStorage2D(i.TEXTURE_2D,mt,St,Q.width,Q.height)}for(let Q=0,Z=Ht.length;Q<Z;Q++)ct=Ht[Q],U?ot&&e.texSubImage2D(i.TEXTURE_2D,Q,0,0,ft,Dt,ct):e.texImage2D(i.TEXTURE_2D,Q,St,ft,Dt,ct);E.generateMipmaps=!1}else if(U){if(it){let Q=ve(nt);e.texStorage2D(i.TEXTURE_2D,mt,St,Q.width,Q.height)}ot&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ft,Dt,nt)}else e.texImage2D(i.TEXTURE_2D,0,St,ft,Dt,nt);g(E)&&m(Y),wt.__version=q.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function J(I,E,k){if(E.image.length!==6)return;let Y=Wt(I,E),$=E.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+k);let q=n.get($);if($.version!==q.__version||Y===!0){e.activeTexture(i.TEXTURE0+k);let wt=Kt.getPrimaries(Kt.workingColorSpace),rt=E.colorSpace===mn?null:Kt.getPrimaries(E.colorSpace),Mt=E.colorSpace===mn||wt===rt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt);let bt=E.isCompressedTexture||E.image[0].isCompressedTexture,nt=E.image[0]&&E.image[0].isDataTexture,ft=[];for(let Z=0;Z<6;Z++)!bt&&!nt?ft[Z]=x(E.image[Z],!0,s.maxCubemapSize):ft[Z]=nt?E.image[Z].image:E.image[Z],ft[Z]=Se(E,ft[Z]);let Dt=ft[0],St=r.convert(E.format,E.colorSpace),ct=r.convert(E.type),Ht=_(E.internalFormat,St,ct,E.colorSpace),U=E.isVideoTexture!==!0,it=q.__version===void 0||Y===!0,ot=$.dataReady,mt=y(E,Dt);Lt(i.TEXTURE_CUBE_MAP,E);let Q;if(bt){U&&it&&e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,Ht,Dt.width,Dt.height);for(let Z=0;Z<6;Z++){Q=ft[Z].mipmaps;for(let _t=0;_t<Q.length;_t++){let kt=Q[_t];E.format!==Ye?St!==null?U?ot&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,_t,0,0,kt.width,kt.height,St,kt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,_t,Ht,kt.width,kt.height,0,kt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,_t,0,0,kt.width,kt.height,St,ct,kt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,_t,Ht,kt.width,kt.height,0,St,ct,kt.data)}}}else{if(Q=E.mipmaps,U&&it){Q.length>0&&mt++;let Z=ve(ft[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,Ht,Z.width,Z.height)}for(let Z=0;Z<6;Z++)if(nt){U?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,ft[Z].width,ft[Z].height,St,ct,ft[Z].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Ht,ft[Z].width,ft[Z].height,0,St,ct,ft[Z].data);for(let _t=0;_t<Q.length;_t++){let oe=Q[_t].image[Z].image;U?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,_t+1,0,0,oe.width,oe.height,St,ct,oe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,_t+1,Ht,oe.width,oe.height,0,St,ct,oe.data)}}else{U?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,St,ct,ft[Z]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Ht,St,ct,ft[Z]);for(let _t=0;_t<Q.length;_t++){let kt=Q[_t];U?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,_t+1,0,0,St,ct,kt.image[Z]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,_t+1,Ht,St,ct,kt.image[Z])}}}g(E)&&m(i.TEXTURE_CUBE_MAP),q.__version=$.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function lt(I,E,k,Y,$,q){let wt=r.convert(k.format,k.colorSpace),rt=r.convert(k.type),Mt=_(k.internalFormat,wt,rt,k.colorSpace),bt=n.get(E),nt=n.get(k);if(nt.__renderTarget=E,!bt.__hasExternalTextures){let ft=Math.max(1,E.width>>q),Dt=Math.max(1,E.height>>q);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?e.texImage3D($,q,Mt,ft,Dt,E.depth,0,wt,rt,null):e.texImage2D($,q,Mt,ft,Dt,0,wt,rt,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),yt(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,$,nt.__webglTexture,0,fe(E)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,$,nt.__webglTexture,q),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Bt(I,E,k){if(i.bindRenderbuffer(i.RENDERBUFFER,I),E.depthBuffer){let Y=E.depthTexture,$=Y&&Y.isDepthTexture?Y.type:null,q=v(E.stencilBuffer,$),wt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,rt=fe(E);yt(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt,q,E.width,E.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt,q,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,q,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,wt,i.RENDERBUFFER,I)}else{let Y=E.textures;for(let $=0;$<Y.length;$++){let q=Y[$],wt=r.convert(q.format,q.colorSpace),rt=r.convert(q.type),Mt=_(q.internalFormat,wt,rt,q.colorSpace),bt=fe(E);k&&yt(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,bt,Mt,E.width,E.height):yt(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,bt,Mt,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Mt,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Tt(I,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Y=n.get(E.depthTexture);Y.__renderTarget=E,(!Y.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),z(E.depthTexture,0);let $=Y.__webglTexture,q=fe(E);if(E.depthTexture.format===$i)yt(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,$,0);else if(E.depthTexture.format===as)yt(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,$,0);else throw new Error("Unknown depthTexture format")}function Jt(I){let E=n.get(I),k=I.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==I.depthTexture){let Y=I.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),Y){let $=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,Y.removeEventListener("dispose",$)};Y.addEventListener("dispose",$),E.__depthDisposeCallback=$}E.__boundDepthTexture=Y}if(I.depthTexture&&!E.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");let Y=I.texture.mipmaps;Y&&Y.length>0?Tt(E.__webglFramebuffer[0],I):Tt(E.__webglFramebuffer,I)}else if(k){E.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[Y]),E.__webglDepthbuffer[Y]===void 0)E.__webglDepthbuffer[Y]=i.createRenderbuffer(),Bt(E.__webglDepthbuffer[Y],I,!1);else{let $=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,q=E.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,q),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,q)}}else{let Y=I.texture.mipmaps;if(Y&&Y.length>0?e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),Bt(E.__webglDepthbuffer,I,!1);else{let $=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,q=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,q),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,q)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ie(I,E,k){let Y=n.get(I);E!==void 0&&lt(Y.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&Jt(I)}function P(I){let E=I.texture,k=n.get(I),Y=n.get(E);I.addEventListener("dispose",T);let $=I.textures,q=I.isWebGLCubeRenderTarget===!0,wt=$.length>1;if(wt||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=E.version,o.memory.textures++),q){k.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(E.mipmaps&&E.mipmaps.length>0){k.__webglFramebuffer[rt]=[];for(let Mt=0;Mt<E.mipmaps.length;Mt++)k.__webglFramebuffer[rt][Mt]=i.createFramebuffer()}else k.__webglFramebuffer[rt]=i.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){k.__webglFramebuffer=[];for(let rt=0;rt<E.mipmaps.length;rt++)k.__webglFramebuffer[rt]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(wt)for(let rt=0,Mt=$.length;rt<Mt;rt++){let bt=n.get($[rt]);bt.__webglTexture===void 0&&(bt.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&yt(I)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let rt=0;rt<$.length;rt++){let Mt=$[rt];k.__webglColorRenderbuffer[rt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[rt]);let bt=r.convert(Mt.format,Mt.colorSpace),nt=r.convert(Mt.type),ft=_(Mt.internalFormat,bt,nt,Mt.colorSpace,I.isXRRenderTarget===!0),Dt=fe(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Dt,ft,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+rt,i.RENDERBUFFER,k.__webglColorRenderbuffer[rt])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),Bt(k.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(q){e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),Lt(i.TEXTURE_CUBE_MAP,E);for(let rt=0;rt<6;rt++)if(E.mipmaps&&E.mipmaps.length>0)for(let Mt=0;Mt<E.mipmaps.length;Mt++)lt(k.__webglFramebuffer[rt][Mt],I,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Mt);else lt(k.__webglFramebuffer[rt],I,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);g(E)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(wt){for(let rt=0,Mt=$.length;rt<Mt;rt++){let bt=$[rt],nt=n.get(bt),ft=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ft=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ft,nt.__webglTexture),Lt(ft,bt),lt(k.__webglFramebuffer,I,bt,i.COLOR_ATTACHMENT0+rt,ft,0),g(bt)&&m(ft)}e.unbindTexture()}else{let rt=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(rt=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(rt,Y.__webglTexture),Lt(rt,E),E.mipmaps&&E.mipmaps.length>0)for(let Mt=0;Mt<E.mipmaps.length;Mt++)lt(k.__webglFramebuffer[Mt],I,E,i.COLOR_ATTACHMENT0,rt,Mt);else lt(k.__webglFramebuffer,I,E,i.COLOR_ATTACHMENT0,rt,0);g(E)&&m(rt),e.unbindTexture()}I.depthBuffer&&Jt(I)}function ue(I){let E=I.textures;for(let k=0,Y=E.length;k<Y;k++){let $=E[k];if(g($)){let q=b(I),wt=n.get($).__webglTexture;e.bindTexture(q,wt),m(q),e.unbindTexture()}}}let Vt=[],Ut=[];function vt(I){if(I.samples>0){if(yt(I)===!1){let E=I.textures,k=I.width,Y=I.height,$=i.COLOR_BUFFER_BIT,q=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,wt=n.get(I),rt=E.length>1;if(rt)for(let bt=0;bt<E.length;bt++)e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,wt.__webglMultisampledFramebuffer);let Mt=I.texture.mipmaps;Mt&&Mt.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,wt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,wt.__webglFramebuffer);for(let bt=0;bt<E.length;bt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),rt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,wt.__webglColorRenderbuffer[bt]);let nt=n.get(E[bt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,nt,0)}i.blitFramebuffer(0,0,k,Y,0,0,k,Y,$,i.NEAREST),l===!0&&(Vt.length=0,Ut.length=0,Vt.push(i.COLOR_ATTACHMENT0+bt),I.depthBuffer&&I.resolveDepthBuffer===!1&&(Vt.push(q),Ut.push(q),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Ut)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Vt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),rt)for(let bt=0;bt<E.length;bt++){e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,wt.__webglColorRenderbuffer[bt]);let nt=n.get(E[bt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,wt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,nt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,wt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&l){let E=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function fe(I){return Math.min(s.maxSamples,I.samples)}function yt(I){let E=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Xt(I){let E=o.render.frame;h.get(I)!==E&&(h.set(I,E),I.update())}function Se(I,E){let k=I.colorSpace,Y=I.format,$=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||k!==_i&&k!==mn&&(Kt.getTransfer(k)===ne?(Y!==Ye||$!==Sn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),E}function ve(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=B,this.resetTextureUnits=L,this.setTexture2D=z,this.setTexture2DArray=H,this.setTexture3D=K,this.setTextureCube=G,this.rebindTextures=Ie,this.setupRenderTarget=P,this.updateRenderTargetMipmap=ue,this.updateMultisampleRenderTarget=vt,this.setupDepthRenderbuffer=Jt,this.setupFrameBufferTexture=lt,this.useMultisampledRTT=yt}function $0(i,t){function e(n,s=mn){let r,o=Kt.getTransfer(s);if(n===Sn)return i.UNSIGNED_BYTE;if(n===To)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Eo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===fc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===dc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===hc)return i.BYTE;if(n===uc)return i.SHORT;if(n===ss)return i.UNSIGNED_SHORT;if(n===wo)return i.INT;if(n===ai)return i.UNSIGNED_INT;if(n===wn)return i.FLOAT;if(n===rs)return i.HALF_FLOAT;if(n===pc)return i.ALPHA;if(n===mc)return i.RGB;if(n===Ye)return i.RGBA;if(n===$i)return i.DEPTH_COMPONENT;if(n===as)return i.DEPTH_STENCIL;if(n===gc)return i.RED;if(n===Ao)return i.RED_INTEGER;if(n===xc)return i.RG;if(n===Co)return i.RG_INTEGER;if(n===Ro)return i.RGBA_INTEGER;if(n===$s||n===Ks||n===js||n===Qs)if(o===ne)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===$s)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ks)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===js)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Qs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===$s)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ks)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===js)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Qs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Io||n===Po||n===Lo||n===Do)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Io)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Po)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Lo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Do)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Uo||n===No||n===Fo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Uo||n===No)return o===ne?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Fo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Oo||n===Bo||n===zo||n===ko||n===Vo||n===Ho||n===Go||n===Wo||n===Xo||n===qo||n===Yo||n===Zo||n===Jo||n===$o)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Oo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Bo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===zo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ko)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Vo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ho)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Go)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===qo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Yo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Zo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Jo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$o)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ko||n===jo||n===Qo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ko)return o===ne?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===jo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Qo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ta||n===ea||n===na||n===ia)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===ta)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ea)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===na)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ia)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===os?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var K0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,j0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,zc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new zs(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new ke({vertexShader:K0,fragmentShader:j0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ee(new Bn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},kc=class extends On{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",g=new zc,m={},b=e.getContextAttributes(),_=null,v=null,y=[],M=[],T=new At,R=null,S=new De;S.viewport=new _e;let w=new De;w.viewport=new _e;let C=[S,w],L=new fo,B=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let J=y[X];return J===void 0&&(J=new ts,y[X]=J),J.getTargetRaySpace()},this.getControllerGrip=function(X){let J=y[X];return J===void 0&&(J=new ts,y[X]=J),J.getGripSpace()},this.getHand=function(X){let J=y[X];return J===void 0&&(J=new ts,y[X]=J),J.getHandSpace()};function z(X){let J=M.indexOf(X.inputSource);if(J===-1)return;let lt=y[J];lt!==void 0&&(lt.update(X.inputSource,X.frame,c||o),lt.dispatchEvent({type:X.type,data:X.inputSource}))}function H(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",K);for(let X=0;X<y.length;X++){let J=M[X];J!==null&&(M[X]=null,y[X].disconnect(J))}B=null,D=null,g.reset();for(let X in m)delete m[X];t.setRenderTarget(_),d=null,f=null,u=null,s=null,v=null,ut.stop(),n.isPresenting=!1,t.setPixelRatio(R),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(_=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",H),s.addEventListener("inputsourceschange",K),b.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(T),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let lt=null,Bt=null,Tt=null;b.depth&&(Tt=b.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,lt=b.stencil?as:$i,Bt=b.stencil?os:ai);let Jt={colorFormat:e.RGBA8,depthFormat:Tt,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Jt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),v=new yn(f.textureWidth,f.textureHeight,{format:Ye,type:Sn,depthTexture:new Bs(f.textureWidth,f.textureHeight,Bt,void 0,void 0,void 0,void 0,void 0,void 0,lt),stencilBuffer:b.stencil,colorSpace:t.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let lt={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,lt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new yn(d.framebufferWidth,d.framebufferHeight,{format:Ye,type:Sn,colorSpace:t.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ut.setContext(s),ut.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function K(X){for(let J=0;J<X.removed.length;J++){let lt=X.removed[J],Bt=M.indexOf(lt);Bt>=0&&(M[Bt]=null,y[Bt].disconnect(lt))}for(let J=0;J<X.added.length;J++){let lt=X.added[J],Bt=M.indexOf(lt);if(Bt===-1){for(let Jt=0;Jt<y.length;Jt++)if(Jt>=M.length){M.push(lt),Bt=Jt;break}else if(M[Jt]===null){M[Jt]=lt,Bt=Jt;break}if(Bt===-1)break}let Tt=y[Bt];Tt&&Tt.connect(lt)}}let G=new N,et=new N;function j(X,J,lt){G.setFromMatrixPosition(J.matrixWorld),et.setFromMatrixPosition(lt.matrixWorld);let Bt=G.distanceTo(et),Tt=J.projectionMatrix.elements,Jt=lt.projectionMatrix.elements,Ie=Tt[14]/(Tt[10]-1),P=Tt[14]/(Tt[10]+1),ue=(Tt[9]+1)/Tt[5],Vt=(Tt[9]-1)/Tt[5],Ut=(Tt[8]-1)/Tt[0],vt=(Jt[8]+1)/Jt[0],fe=Ie*Ut,yt=Ie*vt,Xt=Bt/(-Ut+vt),Se=Xt*-Ut;if(J.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Se),X.translateZ(Xt),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),Tt[10]===-1)X.projectionMatrix.copy(J.projectionMatrix),X.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{let ve=Ie+Xt,I=P+Xt,E=fe-Se,k=yt+(Bt-Se),Y=ue*P/I*ve,$=Vt*P/I*ve;X.projectionMatrix.makePerspective(E,k,Y,$,ve,I),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function dt(X,J){J===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(J.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let J=X.near,lt=X.far;g.texture!==null&&(g.depthNear>0&&(J=g.depthNear),g.depthFar>0&&(lt=g.depthFar)),L.near=w.near=S.near=J,L.far=w.far=S.far=lt,(B!==L.near||D!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),B=L.near,D=L.far),L.layers.mask=X.layers.mask|6,S.layers.mask=L.layers.mask&3,w.layers.mask=L.layers.mask&5;let Bt=X.parent,Tt=L.cameras;dt(L,Bt);for(let Jt=0;Jt<Tt.length;Jt++)dt(Tt[Jt],Bt);Tt.length===2?j(L,S,w):L.projectionMatrix.copy(S.projectionMatrix),Lt(X,L,Bt)};function Lt(X,J,lt){lt===null?X.matrix.copy(J.matrixWorld):(X.matrix.copy(lt.matrixWorld),X.matrix.invert(),X.matrix.multiply(J.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(J.projectionMatrix),X.projectionMatrixInverse.copy(J.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=zr*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(X){l=X,f!==null&&(f.fixedFoveation=X),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=X)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(L)},this.getCameraTexture=function(X){return m[X]};let Wt=null;function st(X,J){if(h=J.getViewerPose(c||o),p=J,h!==null){let lt=h.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let Bt=!1;lt.length!==L.cameras.length&&(L.cameras.length=0,Bt=!0);for(let P=0;P<lt.length;P++){let ue=lt[P],Vt=null;if(d!==null)Vt=d.getViewport(ue);else{let vt=u.getViewSubImage(f,ue);Vt=vt.viewport,P===0&&(t.setRenderTargetTextures(v,vt.colorTexture,vt.depthStencilTexture),t.setRenderTarget(v))}let Ut=C[P];Ut===void 0&&(Ut=new De,Ut.layers.enable(P),Ut.viewport=new _e,C[P]=Ut),Ut.matrix.fromArray(ue.transform.matrix),Ut.matrix.decompose(Ut.position,Ut.quaternion,Ut.scale),Ut.projectionMatrix.fromArray(ue.projectionMatrix),Ut.projectionMatrixInverse.copy(Ut.projectionMatrix).invert(),Ut.viewport.set(Vt.x,Vt.y,Vt.width,Vt.height),P===0&&(L.matrix.copy(Ut.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Bt===!0&&L.cameras.push(Ut)}let Tt=s.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let P=u.getDepthInformation(lt[0]);P&&P.isValid&&P.texture&&g.init(P,s.renderState)}if(Tt&&Tt.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let P=0;P<lt.length;P++){let ue=lt[P].camera;if(ue){let Vt=m[ue];Vt||(Vt=new zs,m[ue]=Vt);let Ut=u.getCameraImage(ue);Vt.sourceTexture=Ut}}}}for(let lt=0;lt<y.length;lt++){let Bt=M[lt],Tt=y[lt];Bt!==null&&Tt!==void 0&&Tt.update(Bt,J,c||o)}Wt&&Wt(X,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),p=null}let ut=new qh;ut.setAnimationLoop(st),this.setAnimationLoop=function(X){Wt=X},this.dispose=function(){}}},Ei=new qe,Q0=new me;function tg(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,bc(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,b,_,v){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&d(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?l(g,m,b,_):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Ve&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Ve&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=t.get(m),_=b.envMap,v=b.envMapRotation;_&&(g.envMap.value=_,Ei.copy(v),Ei.x*=-1,Ei.y*=-1,Ei.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Ei.y*=-1,Ei.z*=-1),g.envMapRotation.value.setFromMatrix4(Q0.makeRotationFromEuler(Ei)),g.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,b,_){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=_*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,b){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ve&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let b=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function eg(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,_){let v=_.program;n.uniformBlockBinding(b,v)}function c(b,_){let v=s[b.id];v===void 0&&(p(b),v=h(b),s[b.id]=v,b.addEventListener("dispose",g));let y=_.program;n.updateUBOMapping(b,y);let M=t.render.frame;r[b.id]!==M&&(f(b),r[b.id]=M)}function h(b){let _=u();b.__bindingPointIndex=_;let v=i.createBuffer(),y=b.__size,M=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,y,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,v),v}function u(){for(let b=0;b<a;b++)if(o.indexOf(b)===-1)return o.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(b){let _=s[b.id],v=b.uniforms,y=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let M=0,T=v.length;M<T;M++){let R=Array.isArray(v[M])?v[M]:[v[M]];for(let S=0,w=R.length;S<w;S++){let C=R[S];if(d(C,M,S,y)===!0){let L=C.__offset,B=Array.isArray(C.value)?C.value:[C.value],D=0;for(let z=0;z<B.length;z++){let H=B[z],K=x(H);typeof H=="number"||typeof H=="boolean"?(C.__data[0]=H,i.bufferSubData(i.UNIFORM_BUFFER,L+D,C.__data)):H.isMatrix3?(C.__data[0]=H.elements[0],C.__data[1]=H.elements[1],C.__data[2]=H.elements[2],C.__data[3]=0,C.__data[4]=H.elements[3],C.__data[5]=H.elements[4],C.__data[6]=H.elements[5],C.__data[7]=0,C.__data[8]=H.elements[6],C.__data[9]=H.elements[7],C.__data[10]=H.elements[8],C.__data[11]=0):(H.toArray(C.__data,D),D+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(b,_,v,y){let M=b.value,T=_+"_"+v;if(y[T]===void 0)return typeof M=="number"||typeof M=="boolean"?y[T]=M:y[T]=M.clone(),!0;{let R=y[T];if(typeof M=="number"||typeof M=="boolean"){if(R!==M)return y[T]=M,!0}else if(R.equals(M)===!1)return R.copy(M),!0}return!1}function p(b){let _=b.uniforms,v=0,y=16;for(let T=0,R=_.length;T<R;T++){let S=Array.isArray(_[T])?_[T]:[_[T]];for(let w=0,C=S.length;w<C;w++){let L=S[w],B=Array.isArray(L.value)?L.value:[L.value];for(let D=0,z=B.length;D<z;D++){let H=B[D],K=x(H),G=v%y,et=G%K.boundary,j=G+et;v+=et,j!==0&&y-j<K.storage&&(v+=y-j),L.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=v,v+=K.storage}}}let M=v%y;return M>0&&(v+=y-M),b.__size=v,b.__cache={},this}function x(b){let _={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(_.boundary=4,_.storage=4):b.isVector2?(_.boundary=8,_.storage=8):b.isVector3||b.isColor?(_.boundary=16,_.storage=12):b.isVector4?(_.boundary=16,_.storage=16):b.isMatrix3?(_.boundary=48,_.storage=48):b.isMatrix4?(_.boundary=64,_.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),_}function g(b){let _=b.target;_.removeEventListener("dispose",g);let v=o.indexOf(_.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function m(){for(let b in s)i.deleteBuffer(s[b]);o=[],s={},r={}}return{bind:l,update:c,dispose:m}}var ca=class{constructor(t={}){let{canvas:e=_h(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;let p=new Uint32Array(4),x=new Int32Array(4),g=null,m=null,b=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,y=!1;this._outputColorSpace=Qe;let M=0,T=0,R=null,S=-1,w=null,C=new _e,L=new _e,B=null,D=new Qt(0),z=0,H=e.width,K=e.height,G=1,et=null,j=null,dt=new _e(0,0,H,K),Lt=new _e(0,0,H,K),Wt=!1,st=new Fs,ut=!1,X=!1,J=new me,lt=new N,Bt=new _e,Tt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Jt=!1;function Ie(){return R===null?G:1}let P=n;function ue(A,F){return e.getContext(A,F)}try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",ot,!1),e.addEventListener("webglcontextrestored",mt,!1),e.addEventListener("webglcontextcreationerror",Q,!1),P===null){let F="webgl2";if(P=ue(F,A),P===null)throw ue(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let Vt,Ut,vt,fe,yt,Xt,Se,ve,I,E,k,Y,$,q,wt,rt,Mt,bt,nt,ft,Dt,St,ct,Ht;function U(){Vt=new vm(P),Vt.init(),St=new $0(P,Vt),Ut=new fm(P,Vt,t,St),vt=new Z0(P,Vt),Ut.reversedDepthBuffer&&f&&vt.buffers.depth.setReversed(!0),fe=new bm(P),yt=new N0,Xt=new J0(P,Vt,vt,yt,Ut,St,fe),Se=new pm(v),ve=new _m(v),I=new Cf(P),ct=new hm(P,I),E=new ym(P,I,fe,ct),k=new wm(P,E,I,fe),nt=new Sm(P,Ut,Xt),rt=new dm(yt),Y=new U0(v,Se,ve,Vt,Ut,ct,rt),$=new tg(v,yt),q=new O0,wt=new G0(Vt),bt=new lm(v,Se,ve,vt,k,d,l),Mt=new q0(v,k,Ut),Ht=new eg(P,fe,Ut,vt),ft=new um(P,Vt,fe),Dt=new Mm(P,Vt,fe),fe.programs=Y.programs,v.capabilities=Ut,v.extensions=Vt,v.properties=yt,v.renderLists=q,v.shadowMap=Mt,v.state=vt,v.info=fe}U();let it=new kc(v,P);this.xr=it,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let A=Vt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Vt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(A){A!==void 0&&(G=A,this.setSize(H,K,!1))},this.getSize=function(A){return A.set(H,K)},this.setSize=function(A,F,V=!0){if(it.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=A,K=F,e.width=Math.floor(A*G),e.height=Math.floor(F*G),V===!0&&(e.style.width=A+"px",e.style.height=F+"px"),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(H*G,K*G).floor()},this.setDrawingBufferSize=function(A,F,V){H=A,K=F,G=V,e.width=Math.floor(A*V),e.height=Math.floor(F*V),this.setViewport(0,0,A,F)},this.getCurrentViewport=function(A){return A.copy(C)},this.getViewport=function(A){return A.copy(dt)},this.setViewport=function(A,F,V,W){A.isVector4?dt.set(A.x,A.y,A.z,A.w):dt.set(A,F,V,W),vt.viewport(C.copy(dt).multiplyScalar(G).round())},this.getScissor=function(A){return A.copy(Lt)},this.setScissor=function(A,F,V,W){A.isVector4?Lt.set(A.x,A.y,A.z,A.w):Lt.set(A,F,V,W),vt.scissor(L.copy(Lt).multiplyScalar(G).round())},this.getScissorTest=function(){return Wt},this.setScissorTest=function(A){vt.setScissorTest(Wt=A)},this.setOpaqueSort=function(A){et=A},this.setTransparentSort=function(A){j=A},this.getClearColor=function(A){return A.copy(bt.getClearColor())},this.setClearColor=function(){bt.setClearColor(...arguments)},this.getClearAlpha=function(){return bt.getClearAlpha()},this.setClearAlpha=function(){bt.setClearAlpha(...arguments)},this.clear=function(A=!0,F=!0,V=!0){let W=0;if(A){let O=!1;if(R!==null){let tt=R.texture.format;O=tt===Ro||tt===Co||tt===Ao}if(O){let tt=R.texture.type,ht=tt===Sn||tt===ai||tt===ss||tt===os||tt===To||tt===Eo,xt=bt.getClearColor(),pt=bt.getClearAlpha(),Pt=xt.r,Nt=xt.g,Ct=xt.b;ht?(p[0]=Pt,p[1]=Nt,p[2]=Ct,p[3]=pt,P.clearBufferuiv(P.COLOR,0,p)):(x[0]=Pt,x[1]=Nt,x[2]=Ct,x[3]=pt,P.clearBufferiv(P.COLOR,0,x))}else W|=P.COLOR_BUFFER_BIT}F&&(W|=P.DEPTH_BUFFER_BIT),V&&(W|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ot,!1),e.removeEventListener("webglcontextrestored",mt,!1),e.removeEventListener("webglcontextcreationerror",Q,!1),bt.dispose(),q.dispose(),wt.dispose(),yt.dispose(),Se.dispose(),ve.dispose(),k.dispose(),ct.dispose(),Ht.dispose(),Y.dispose(),it.dispose(),it.removeEventListener("sessionstart",_n),it.removeEventListener("sessionend",sl),li.stop()};function ot(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function mt(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;let A=fe.autoReset,F=Mt.enabled,V=Mt.autoUpdate,W=Mt.needsUpdate,O=Mt.type;U(),fe.autoReset=A,Mt.enabled=F,Mt.autoUpdate=V,Mt.needsUpdate=W,Mt.type=O}function Q(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Z(A){let F=A.target;F.removeEventListener("dispose",Z),_t(F)}function _t(A){kt(A),yt.remove(A)}function kt(A){let F=yt.get(A).programs;F!==void 0&&(F.forEach(function(V){Y.releaseProgram(V)}),A.isShaderMaterial&&Y.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,V,W,O,tt){F===null&&(F=Tt);let ht=O.isMesh&&O.matrixWorld.determinant()<0,xt=Lu(A,F,V,W,O);vt.setMaterial(W,ht);let pt=V.index,Pt=1;if(W.wireframe===!0){if(pt=E.getWireframeAttribute(V),pt===void 0)return;Pt=2}let Nt=V.drawRange,Ct=V.attributes.position,Zt=Nt.start*Pt,se=(Nt.start+Nt.count)*Pt;tt!==null&&(Zt=Math.max(Zt,tt.start*Pt),se=Math.min(se,(tt.start+tt.count)*Pt)),pt!==null?(Zt=Math.max(Zt,0),se=Math.min(se,pt.count)):Ct!=null&&(Zt=Math.max(Zt,0),se=Math.min(se,Ct.count));let xe=se-Zt;if(xe<0||xe===1/0)return;ct.setup(O,W,xt,V,pt);let le,re=ft;if(pt!==null&&(le=I.get(pt),re=Dt,re.setIndex(le)),O.isMesh)W.wireframe===!0?(vt.setLineWidth(W.wireframeLinewidth*Ie()),re.setMode(P.LINES)):re.setMode(P.TRIANGLES);else if(O.isLine){let Rt=W.linewidth;Rt===void 0&&(Rt=1),vt.setLineWidth(Rt*Ie()),O.isLineSegments?re.setMode(P.LINES):O.isLineLoop?re.setMode(P.LINE_LOOP):re.setMode(P.LINE_STRIP)}else O.isPoints?re.setMode(P.POINTS):O.isSprite&&re.setMode(P.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)ji("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),re.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Vt.get("WEBGL_multi_draw"))re.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Rt=O._multiDrawStarts,de=O._multiDrawCounts,jt=O._multiDrawCount,Je=pt?I.get(pt).bytesPerElement:1,Di=yt.get(W).currentProgram.getUniforms();for(let $e=0;$e<jt;$e++)Di.setValue(P,"_gl_DrawID",$e),re.render(Rt[$e]/Je,de[$e])}else if(O.isInstancedMesh)re.renderInstances(Zt,xe,O.count);else if(V.isInstancedBufferGeometry){let Rt=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,de=Math.min(V.instanceCount,Rt);re.renderInstances(Zt,xe,de)}else re.render(Zt,xe)};function oe(A,F,V){A.transparent===!0&&A.side===cn&&A.forceSinglePass===!1?(A.side=Ve,A.needsUpdate=!0,ur(A,F,V),A.side=Fn,A.needsUpdate=!0,ur(A,F,V),A.side=cn):ur(A,F,V)}this.compile=function(A,F,V=null){V===null&&(V=A),m=wt.get(V),m.init(F),_.push(m),V.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),A!==V&&A.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),m.setupLights();let W=new Set;return A.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let tt=O.material;if(tt)if(Array.isArray(tt))for(let ht=0;ht<tt.length;ht++){let xt=tt[ht];oe(xt,V,O),W.add(xt)}else oe(tt,V,O),W.add(tt)}),m=_.pop(),W},this.compileAsync=function(A,F,V=null){let W=this.compile(A,F,V);return new Promise(O=>{function tt(){if(W.forEach(function(ht){yt.get(ht).currentProgram.isReady()&&W.delete(ht)}),W.size===0){O(A);return}setTimeout(tt,10)}Vt.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let te=null;function Rn(A){te&&te(A)}function _n(){li.stop()}function sl(){li.start()}let li=new qh;li.setAnimationLoop(Rn),typeof self<"u"&&li.setContext(self),this.setAnimationLoop=function(A){te=A,it.setAnimationLoop(A),A===null?li.stop():li.start()},it.addEventListener("sessionstart",_n),it.addEventListener("sessionend",sl),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(it.cameraAutoUpdate===!0&&it.updateCamera(F),F=it.getCamera()),A.isScene===!0&&A.onBeforeRender(v,A,F,R),m=wt.get(A,_.length),m.init(F),_.push(m),J.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),st.setFromProjectionMatrix(J,pn,F.reversedDepth),X=this.localClippingEnabled,ut=rt.init(this.clippingPlanes,X),g=q.get(A,b.length),g.init(),b.push(g),it.enabled===!0&&it.isPresenting===!0){let tt=v.xr.getDepthSensingMesh();tt!==null&&Sa(tt,F,-1/0,v.sortObjects)}Sa(A,F,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(et,j),Jt=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,Jt&&bt.addToRenderList(g,A),this.info.render.frame++,ut===!0&&rt.beginShadows();let V=m.state.shadowsArray;Mt.render(V,A,F),ut===!0&&rt.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=g.opaque,O=g.transmissive;if(m.setupLights(),F.isArrayCamera){let tt=F.cameras;if(O.length>0)for(let ht=0,xt=tt.length;ht<xt;ht++){let pt=tt[ht];ol(W,O,A,pt)}Jt&&bt.render(A);for(let ht=0,xt=tt.length;ht<xt;ht++){let pt=tt[ht];rl(g,A,pt,pt.viewport)}}else O.length>0&&ol(W,O,A,F),Jt&&bt.render(A),rl(g,A,F);R!==null&&T===0&&(Xt.updateMultisampleRenderTarget(R),Xt.updateRenderTargetMipmap(R)),A.isScene===!0&&A.onAfterRender(v,A,F),ct.resetDefaultState(),S=-1,w=null,_.pop(),_.length>0?(m=_[_.length-1],ut===!0&&rt.setGlobalState(v.clippingPlanes,m.state.camera)):m=null,b.pop(),b.length>0?g=b[b.length-1]:g=null};function Sa(A,F,V,W){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)V=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)m.pushLight(A),A.castShadow&&m.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||st.intersectsSprite(A)){W&&Bt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(J);let ht=k.update(A),xt=A.material;xt.visible&&g.push(A,ht,xt,V,Bt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||st.intersectsObject(A))){let ht=k.update(A),xt=A.material;if(W&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Bt.copy(A.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),Bt.copy(ht.boundingSphere.center)),Bt.applyMatrix4(A.matrixWorld).applyMatrix4(J)),Array.isArray(xt)){let pt=ht.groups;for(let Pt=0,Nt=pt.length;Pt<Nt;Pt++){let Ct=pt[Pt],Zt=xt[Ct.materialIndex];Zt&&Zt.visible&&g.push(A,ht,Zt,V,Bt.z,Ct)}}else xt.visible&&g.push(A,ht,xt,V,Bt.z,null)}}let tt=A.children;for(let ht=0,xt=tt.length;ht<xt;ht++)Sa(tt[ht],F,V,W)}function rl(A,F,V,W){let O=A.opaque,tt=A.transmissive,ht=A.transparent;m.setupLightsView(V),ut===!0&&rt.setGlobalState(v.clippingPlanes,V),W&&vt.viewport(C.copy(W)),O.length>0&&hr(O,F,V),tt.length>0&&hr(tt,F,V),ht.length>0&&hr(ht,F,V),vt.buffers.depth.setTest(!0),vt.buffers.depth.setMask(!0),vt.buffers.color.setMask(!0),vt.setPolygonOffset(!1)}function ol(A,F,V,W){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[W.id]===void 0&&(m.state.transmissionRenderTarget[W.id]=new yn(1,1,{generateMipmaps:!0,type:Vt.has("EXT_color_buffer_half_float")||Vt.has("EXT_color_buffer_float")?rs:Sn,minFilter:bn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Kt.workingColorSpace}));let tt=m.state.transmissionRenderTarget[W.id],ht=W.viewport||C;tt.setSize(ht.z*v.transmissionResolutionScale,ht.w*v.transmissionResolutionScale);let xt=v.getRenderTarget(),pt=v.getActiveCubeFace(),Pt=v.getActiveMipmapLevel();v.setRenderTarget(tt),v.getClearColor(D),z=v.getClearAlpha(),z<1&&v.setClearColor(16777215,.5),v.clear(),Jt&&bt.render(V);let Nt=v.toneMapping;v.toneMapping=kn;let Ct=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),m.setupLightsView(W),ut===!0&&rt.setGlobalState(v.clippingPlanes,W),hr(A,V,W),Xt.updateMultisampleRenderTarget(tt),Xt.updateRenderTargetMipmap(tt),Vt.has("WEBGL_multisampled_render_to_texture")===!1){let Zt=!1;for(let se=0,xe=F.length;se<xe;se++){let le=F[se],re=le.object,Rt=le.geometry,de=le.material,jt=le.group;if(de.side===cn&&re.layers.test(W.layers)){let Je=de.side;de.side=Ve,de.needsUpdate=!0,al(re,V,W,Rt,de,jt),de.side=Je,de.needsUpdate=!0,Zt=!0}}Zt===!0&&(Xt.updateMultisampleRenderTarget(tt),Xt.updateRenderTargetMipmap(tt))}v.setRenderTarget(xt,pt,Pt),v.setClearColor(D,z),Ct!==void 0&&(W.viewport=Ct),v.toneMapping=Nt}function hr(A,F,V){let W=F.isScene===!0?F.overrideMaterial:null;for(let O=0,tt=A.length;O<tt;O++){let ht=A[O],xt=ht.object,pt=ht.geometry,Pt=ht.group,Nt=ht.material;Nt.allowOverride===!0&&W!==null&&(Nt=W),xt.layers.test(V.layers)&&al(xt,F,V,pt,Nt,Pt)}}function al(A,F,V,W,O,tt){A.onBeforeRender(v,F,V,W,O,tt),A.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),O.onBeforeRender(v,F,V,W,A,tt),O.transparent===!0&&O.side===cn&&O.forceSinglePass===!1?(O.side=Ve,O.needsUpdate=!0,v.renderBufferDirect(V,F,W,O,A,tt),O.side=Fn,O.needsUpdate=!0,v.renderBufferDirect(V,F,W,O,A,tt),O.side=cn):v.renderBufferDirect(V,F,W,O,A,tt),A.onAfterRender(v,F,V,W,O,tt)}function ur(A,F,V){F.isScene!==!0&&(F=Tt);let W=yt.get(A),O=m.state.lights,tt=m.state.shadowsArray,ht=O.state.version,xt=Y.getParameters(A,O.state,tt,F,V),pt=Y.getProgramCacheKey(xt),Pt=W.programs;W.environment=A.isMeshStandardMaterial?F.environment:null,W.fog=F.fog,W.envMap=(A.isMeshStandardMaterial?ve:Se).get(A.envMap||W.environment),W.envMapRotation=W.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Pt===void 0&&(A.addEventListener("dispose",Z),Pt=new Map,W.programs=Pt);let Nt=Pt.get(pt);if(Nt!==void 0){if(W.currentProgram===Nt&&W.lightsStateVersion===ht)return ll(A,xt),Nt}else xt.uniforms=Y.getUniforms(A),A.onBeforeCompile(xt,v),Nt=Y.acquireProgram(xt,pt),Pt.set(pt,Nt),W.uniforms=xt.uniforms;let Ct=W.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Ct.clippingPlanes=rt.uniform),ll(A,xt),W.needsLights=Uu(A),W.lightsStateVersion=ht,W.needsLights&&(Ct.ambientLightColor.value=O.state.ambient,Ct.lightProbe.value=O.state.probe,Ct.directionalLights.value=O.state.directional,Ct.directionalLightShadows.value=O.state.directionalShadow,Ct.spotLights.value=O.state.spot,Ct.spotLightShadows.value=O.state.spotShadow,Ct.rectAreaLights.value=O.state.rectArea,Ct.ltc_1.value=O.state.rectAreaLTC1,Ct.ltc_2.value=O.state.rectAreaLTC2,Ct.pointLights.value=O.state.point,Ct.pointLightShadows.value=O.state.pointShadow,Ct.hemisphereLights.value=O.state.hemi,Ct.directionalShadowMap.value=O.state.directionalShadowMap,Ct.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Ct.spotShadowMap.value=O.state.spotShadowMap,Ct.spotLightMatrix.value=O.state.spotLightMatrix,Ct.spotLightMap.value=O.state.spotLightMap,Ct.pointShadowMap.value=O.state.pointShadowMap,Ct.pointShadowMatrix.value=O.state.pointShadowMatrix),W.currentProgram=Nt,W.uniformsList=null,Nt}function cl(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=hs.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function ll(A,F){let V=yt.get(A);V.outputColorSpace=F.outputColorSpace,V.batching=F.batching,V.batchingColor=F.batchingColor,V.instancing=F.instancing,V.instancingColor=F.instancingColor,V.instancingMorph=F.instancingMorph,V.skinning=F.skinning,V.morphTargets=F.morphTargets,V.morphNormals=F.morphNormals,V.morphColors=F.morphColors,V.morphTargetsCount=F.morphTargetsCount,V.numClippingPlanes=F.numClippingPlanes,V.numIntersection=F.numClipIntersection,V.vertexAlphas=F.vertexAlphas,V.vertexTangents=F.vertexTangents,V.toneMapping=F.toneMapping}function Lu(A,F,V,W,O){F.isScene!==!0&&(F=Tt),Xt.resetTextureUnits();let tt=F.fog,ht=W.isMeshStandardMaterial?F.environment:null,xt=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:_i,pt=(W.isMeshStandardMaterial?ve:Se).get(W.envMap||ht),Pt=W.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Nt=!!V.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Ct=!!V.morphAttributes.position,Zt=!!V.morphAttributes.normal,se=!!V.morphAttributes.color,xe=kn;W.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(xe=v.toneMapping);let le=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,re=le!==void 0?le.length:0,Rt=yt.get(W),de=m.state.lights;if(ut===!0&&(X===!0||A!==w)){let Oe=A===w&&W.id===S;rt.setState(W,A,Oe)}let jt=!1;W.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==de.state.version||Rt.outputColorSpace!==xt||O.isBatchedMesh&&Rt.batching===!1||!O.isBatchedMesh&&Rt.batching===!0||O.isBatchedMesh&&Rt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Rt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Rt.instancing===!1||!O.isInstancedMesh&&Rt.instancing===!0||O.isSkinnedMesh&&Rt.skinning===!1||!O.isSkinnedMesh&&Rt.skinning===!0||O.isInstancedMesh&&Rt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Rt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Rt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Rt.instancingMorph===!1&&O.morphTexture!==null||Rt.envMap!==pt||W.fog===!0&&Rt.fog!==tt||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==rt.numPlanes||Rt.numIntersection!==rt.numIntersection)||Rt.vertexAlphas!==Pt||Rt.vertexTangents!==Nt||Rt.morphTargets!==Ct||Rt.morphNormals!==Zt||Rt.morphColors!==se||Rt.toneMapping!==xe||Rt.morphTargetsCount!==re)&&(jt=!0):(jt=!0,Rt.__version=W.version);let Je=Rt.currentProgram;jt===!0&&(Je=ur(W,F,O));let Di=!1,$e=!1,ps=!1,pe=Je.getUniforms(),nn=Rt.uniforms;if(vt.useProgram(Je.program)&&(Di=!0,$e=!0,ps=!0),W.id!==S&&(S=W.id,$e=!0),Di||w!==A){vt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),pe.setValue(P,"projectionMatrix",A.projectionMatrix),pe.setValue(P,"viewMatrix",A.matrixWorldInverse);let Ge=pe.map.cameraPosition;Ge!==void 0&&Ge.setValue(P,lt.setFromMatrixPosition(A.matrixWorld)),Ut.logarithmicDepthBuffer&&pe.setValue(P,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&pe.setValue(P,"isOrthographic",A.isOrthographicCamera===!0),w!==A&&(w=A,$e=!0,ps=!0)}if(O.isSkinnedMesh){pe.setOptional(P,O,"bindMatrix"),pe.setOptional(P,O,"bindMatrixInverse");let Oe=O.skeleton;Oe&&(Oe.boneTexture===null&&Oe.computeBoneTexture(),pe.setValue(P,"boneTexture",Oe.boneTexture,Xt))}O.isBatchedMesh&&(pe.setOptional(P,O,"batchingTexture"),pe.setValue(P,"batchingTexture",O._matricesTexture,Xt),pe.setOptional(P,O,"batchingIdTexture"),pe.setValue(P,"batchingIdTexture",O._indirectTexture,Xt),pe.setOptional(P,O,"batchingColorTexture"),O._colorsTexture!==null&&pe.setValue(P,"batchingColorTexture",O._colorsTexture,Xt));let sn=V.morphAttributes;if((sn.position!==void 0||sn.normal!==void 0||sn.color!==void 0)&&nt.update(O,V,Je),($e||Rt.receiveShadow!==O.receiveShadow)&&(Rt.receiveShadow=O.receiveShadow,pe.setValue(P,"receiveShadow",O.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(nn.envMap.value=pt,nn.flipEnvMap.value=pt.isCubeTexture&&pt.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&F.environment!==null&&(nn.envMapIntensity.value=F.environmentIntensity),$e&&(pe.setValue(P,"toneMappingExposure",v.toneMappingExposure),Rt.needsLights&&Du(nn,ps),tt&&W.fog===!0&&$.refreshFogUniforms(nn,tt),$.refreshMaterialUniforms(nn,W,G,K,m.state.transmissionRenderTarget[A.id]),hs.upload(P,cl(Rt),nn,Xt)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(hs.upload(P,cl(Rt),nn,Xt),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&pe.setValue(P,"center",O.center),pe.setValue(P,"modelViewMatrix",O.modelViewMatrix),pe.setValue(P,"normalMatrix",O.normalMatrix),pe.setValue(P,"modelMatrix",O.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let Oe=W.uniformsGroups;for(let Ge=0,wa=Oe.length;Ge<wa;Ge++){let hi=Oe[Ge];Ht.update(hi,Je),Ht.bind(hi,Je)}}return Je}function Du(A,F){A.ambientLightColor.needsUpdate=F,A.lightProbe.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function Uu(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(A,F,V){let W=yt.get(A);W.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),yt.get(A.texture).__webglTexture=F,yt.get(A.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:V,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,F){let V=yt.get(A);V.__webglFramebuffer=F,V.__useDefaultFramebuffer=F===void 0};let Nu=P.createFramebuffer();this.setRenderTarget=function(A,F=0,V=0){R=A,M=F,T=V;let W=!0,O=null,tt=!1,ht=!1;if(A){let pt=yt.get(A);if(pt.__useDefaultFramebuffer!==void 0)vt.bindFramebuffer(P.FRAMEBUFFER,null),W=!1;else if(pt.__webglFramebuffer===void 0)Xt.setupRenderTarget(A);else if(pt.__hasExternalTextures)Xt.rebindTextures(A,yt.get(A.texture).__webglTexture,yt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Ct=A.depthTexture;if(pt.__boundDepthTexture!==Ct){if(Ct!==null&&yt.has(Ct)&&(A.width!==Ct.image.width||A.height!==Ct.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Xt.setupDepthRenderbuffer(A)}}let Pt=A.texture;(Pt.isData3DTexture||Pt.isDataArrayTexture||Pt.isCompressedArrayTexture)&&(ht=!0);let Nt=yt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Nt[F])?O=Nt[F][V]:O=Nt[F],tt=!0):A.samples>0&&Xt.useMultisampledRTT(A)===!1?O=yt.get(A).__webglMultisampledFramebuffer:Array.isArray(Nt)?O=Nt[V]:O=Nt,C.copy(A.viewport),L.copy(A.scissor),B=A.scissorTest}else C.copy(dt).multiplyScalar(G).floor(),L.copy(Lt).multiplyScalar(G).floor(),B=Wt;if(V!==0&&(O=Nu),vt.bindFramebuffer(P.FRAMEBUFFER,O)&&W&&vt.drawBuffers(A,O),vt.viewport(C),vt.scissor(L),vt.setScissorTest(B),tt){let pt=yt.get(A.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+F,pt.__webglTexture,V)}else if(ht){let pt=F;for(let Pt=0;Pt<A.textures.length;Pt++){let Nt=yt.get(A.textures[Pt]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+Pt,Nt.__webglTexture,V,pt)}}else if(A!==null&&V!==0){let pt=yt.get(A.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,pt.__webglTexture,V)}S=-1},this.readRenderTargetPixels=function(A,F,V,W,O,tt,ht,xt=0){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let pt=yt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ht!==void 0&&(pt=pt[ht]),pt){vt.bindFramebuffer(P.FRAMEBUFFER,pt);try{let Pt=A.textures[xt],Nt=Pt.format,Ct=Pt.type;if(!Ut.textureFormatReadable(Nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ut.textureTypeReadable(Ct)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-W&&V>=0&&V<=A.height-O&&(A.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+xt),P.readPixels(F,V,W,O,St.convert(Nt),St.convert(Ct),tt))}finally{let Pt=R!==null?yt.get(R).__webglFramebuffer:null;vt.bindFramebuffer(P.FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(A,F,V,W,O,tt,ht,xt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let pt=yt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ht!==void 0&&(pt=pt[ht]),pt)if(F>=0&&F<=A.width-W&&V>=0&&V<=A.height-O){vt.bindFramebuffer(P.FRAMEBUFFER,pt);let Pt=A.textures[xt],Nt=Pt.format,Ct=Pt.type;if(!Ut.textureFormatReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ut.textureTypeReadable(Ct))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Zt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Zt),P.bufferData(P.PIXEL_PACK_BUFFER,tt.byteLength,P.STREAM_READ),A.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+xt),P.readPixels(F,V,W,O,St.convert(Nt),St.convert(Ct),0);let se=R!==null?yt.get(R).__webglFramebuffer:null;vt.bindFramebuffer(P.FRAMEBUFFER,se);let xe=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await vh(P,xe,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Zt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,tt),P.deleteBuffer(Zt),P.deleteSync(xe),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,F=null,V=0){let W=Math.pow(2,-V),O=Math.floor(A.image.width*W),tt=Math.floor(A.image.height*W),ht=F!==null?F.x:0,xt=F!==null?F.y:0;Xt.setTexture2D(A,0),P.copyTexSubImage2D(P.TEXTURE_2D,V,0,0,ht,xt,O,tt),vt.unbindTexture()};let Fu=P.createFramebuffer(),Ou=P.createFramebuffer();this.copyTextureToTexture=function(A,F,V=null,W=null,O=0,tt=null){tt===null&&(O!==0?(ji("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),tt=O,O=0):tt=0);let ht,xt,pt,Pt,Nt,Ct,Zt,se,xe,le=A.isCompressedTexture?A.mipmaps[tt]:A.image;if(V!==null)ht=V.max.x-V.min.x,xt=V.max.y-V.min.y,pt=V.isBox3?V.max.z-V.min.z:1,Pt=V.min.x,Nt=V.min.y,Ct=V.isBox3?V.min.z:0;else{let sn=Math.pow(2,-O);ht=Math.floor(le.width*sn),xt=Math.floor(le.height*sn),A.isDataArrayTexture?pt=le.depth:A.isData3DTexture?pt=Math.floor(le.depth*sn):pt=1,Pt=0,Nt=0,Ct=0}W!==null?(Zt=W.x,se=W.y,xe=W.z):(Zt=0,se=0,xe=0);let re=St.convert(F.format),Rt=St.convert(F.type),de;F.isData3DTexture?(Xt.setTexture3D(F,0),de=P.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Xt.setTexture2DArray(F,0),de=P.TEXTURE_2D_ARRAY):(Xt.setTexture2D(F,0),de=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,F.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,F.unpackAlignment);let jt=P.getParameter(P.UNPACK_ROW_LENGTH),Je=P.getParameter(P.UNPACK_IMAGE_HEIGHT),Di=P.getParameter(P.UNPACK_SKIP_PIXELS),$e=P.getParameter(P.UNPACK_SKIP_ROWS),ps=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,le.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,le.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Pt),P.pixelStorei(P.UNPACK_SKIP_ROWS,Nt),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Ct);let pe=A.isDataArrayTexture||A.isData3DTexture,nn=F.isDataArrayTexture||F.isData3DTexture;if(A.isDepthTexture){let sn=yt.get(A),Oe=yt.get(F),Ge=yt.get(sn.__renderTarget),wa=yt.get(Oe.__renderTarget);vt.bindFramebuffer(P.READ_FRAMEBUFFER,Ge.__webglFramebuffer),vt.bindFramebuffer(P.DRAW_FRAMEBUFFER,wa.__webglFramebuffer);for(let hi=0;hi<pt;hi++)pe&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,yt.get(A).__webglTexture,O,Ct+hi),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,yt.get(F).__webglTexture,tt,xe+hi)),P.blitFramebuffer(Pt,Nt,ht,xt,Zt,se,ht,xt,P.DEPTH_BUFFER_BIT,P.NEAREST);vt.bindFramebuffer(P.READ_FRAMEBUFFER,null),vt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(O!==0||A.isRenderTargetTexture||yt.has(A)){let sn=yt.get(A),Oe=yt.get(F);vt.bindFramebuffer(P.READ_FRAMEBUFFER,Fu),vt.bindFramebuffer(P.DRAW_FRAMEBUFFER,Ou);for(let Ge=0;Ge<pt;Ge++)pe?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,sn.__webglTexture,O,Ct+Ge):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,sn.__webglTexture,O),nn?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Oe.__webglTexture,tt,xe+Ge):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Oe.__webglTexture,tt),O!==0?P.blitFramebuffer(Pt,Nt,ht,xt,Zt,se,ht,xt,P.COLOR_BUFFER_BIT,P.NEAREST):nn?P.copyTexSubImage3D(de,tt,Zt,se,xe+Ge,Pt,Nt,ht,xt):P.copyTexSubImage2D(de,tt,Zt,se,Pt,Nt,ht,xt);vt.bindFramebuffer(P.READ_FRAMEBUFFER,null),vt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else nn?A.isDataTexture||A.isData3DTexture?P.texSubImage3D(de,tt,Zt,se,xe,ht,xt,pt,re,Rt,le.data):F.isCompressedArrayTexture?P.compressedTexSubImage3D(de,tt,Zt,se,xe,ht,xt,pt,re,le.data):P.texSubImage3D(de,tt,Zt,se,xe,ht,xt,pt,re,Rt,le):A.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,tt,Zt,se,ht,xt,re,Rt,le.data):A.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,tt,Zt,se,le.width,le.height,re,le.data):P.texSubImage2D(P.TEXTURE_2D,tt,Zt,se,ht,xt,re,Rt,le);P.pixelStorei(P.UNPACK_ROW_LENGTH,jt),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,Je),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Di),P.pixelStorei(P.UNPACK_SKIP_ROWS,$e),P.pixelStorei(P.UNPACK_SKIP_IMAGES,ps),tt===0&&F.generateMipmaps&&P.generateMipmap(de),vt.unbindTexture()},this.initRenderTarget=function(A){yt.get(A).__webglFramebuffer===void 0&&Xt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Xt.setTextureCube(A,0):A.isData3DTexture?Xt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Xt.setTexture2DArray(A,0):Xt.setTexture2D(A,0),vt.unbindTexture()},this.resetState=function(){M=0,T=0,R=null,vt.reset(),ct.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return pn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Kt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Kt._getUnpackColorSpace()}};var ha=.008333333333333333,ir={board:{name:"\u6ED1\u677F",response:10,lateral:9.5,wind:0},glider:{name:"\u6ED1\u7FD4\u7FFC",response:6.2,lateral:9,wind:.76},surf:{name:"\u51B2\u6D6A\u677F",response:5.5,lateral:9.9,wind:.45}},Ce={snow:{name:"\u96EA\u5CAD\u6668\u66E6",vehicle:"board",fog:"#ffebdc",ambient:"#b8c9ff",sun:"#ffdfaf",dust:"#ffffff",x:[0,10,0,-15,-2,7,0],y:[0,-8,-13,-19,-11,-10,0],leaps:[[108,148,3.4],[242,299,7.8],[322,347,1.68]]},bough:{name:"\u4E07\u5E74\u4E4B\u679D",vehicle:"board",fog:"#ffe4b2",ambient:"#bfbeec",sun:"#ffce81",dust:"#ffb641",x:[0,-8,-18,0,13,1,0],y:[0,7,0,-10,-3,6,0],leaps:[[88,125,3],[178,232,5.3],[295,348,8]]},falls:{name:"\u60AC\u7011\u5343\u91CD",vehicle:"glider",fog:"#bcfff2",ambient:"#99e6f2",sun:"#fff5c3",dust:"#bdffff",x:[0,8,14,-5,-17,-6,0],y:[0,-12,-26,-28,-20,-6,0],leaps:[]},cloud:{name:"\u98CE\u66B4\u4E4B\u773C",vehicle:"glider",fog:"#ffeedf",ambient:"#becbff",sun:"#fff2cc",dust:"#ffffed",x:[0,-8,-20,1,19,6,0],y:[0,6,15,2,-11,-6,0],leaps:[]},meadow:{name:"\u539F\u91CE\u6765\u4FE1",vehicle:"board",fog:"#ffefc4",ambient:"#c3d6ee",sun:"#fff0b5",dust:"#fff996",x:[0,9,0,-16,-15,2,0],y:[0,3,-5,-8,-2,3,0],leaps:[[39,81,3.5],[151,195,5.3],[262,309,6.1],[314,351,3.77]]},rail:{name:"\u65E5\u843D\u5217\u8F66",vehicle:"board",fog:"#ffe0bf",ambient:"#acbfe2",sun:"#ffd38f",dust:"#ffdc8c",x:[0,-4,-13,-8,6,7,0],y:[0,-3,0,4,-1,-1,0],leaps:[[48,89,3.1],[153,190,4.7],[245,287,4],[315,350,2.71]]},city:{name:"\u9713\u8679\u5929\u9645",vehicle:"board",fog:"#d3bef2",ambient:"#a1b8ff",sun:"#ffbd97",dust:"#ff92db",x:[0,2,15,8,-10,-7,0],y:[0,2,10,2,-6,-8,0],leaps:[[39,87,5.7],[132,191,8.2],[198,215,1.63],[225,241,1.52],[248,305,8.6],[319,351,3.8]]},tide:{name:"\u6F6E\u6C50\u4E4B\u5DC5",vehicle:"surf",fog:"#ffe6cd",ambient:"#88cbff",sun:"#ffd695",dust:"#abffff",x:[0,-12,-6,11,19,2,0],y:[0,-5,1,6,-1,6,0],leaps:[[63,97,3.4],[174,229,6.2],[272,313,4.7]]},rift:{name:"\u7194\u5FC3\u88C2\u8C37",vehicle:"glider",fog:"#ff8968",ambient:"#da95cd",sun:"#ffb278",dust:"#ff9b39",x:[0,7,22,9,-13,-4,0],y:[0,-10,-16,-10,-16,-9,0],leaps:[]},orbit:{name:"\u661F\u6D77\u5F7C\u5CB8",vehicle:"glider",fog:"#41498d",ambient:"#8d99ef",sun:"#ffd2a4",dust:"#b4e6ff",x:[0,-9,-19,-9,9,5,0],y:[0,9,18,11,8,4,0],leaps:[]}},Ri=Object.keys(Ce),ci=[{id:"dream",name:"\u65E0\u754C\u4E4B\u65C5",scenes:Ri,cover:"snow",unlock:null,hearts:0},{id:"snowline",name:"\u96EA\u5CAD\u5929\u8DEF",scenes:["snow","bough","falls"],cover:"snow",unlock:null,hearts:3},{id:"cloudpass",name:"\u7FE0\u7011\u4E91\u8C37",scenes:["falls","cloud","meadow","rail"],cover:"falls",unlock:"snowline",hearts:2},{id:"wavecrest",name:"\u91D1\u6F6E\u6D77\u57CE",scenes:["rail","city","tide","rift","orbit"],cover:"rail",unlock:"cloudpass",hearts:2},{id:"endless",name:"\u65E0\u5C3D\u661F\u6D77",scenes:Ri,cover:"orbit",unlock:null,hearts:3}],ua=i=>ci.find(t=>t.id===i),Gt=(i,t,e)=>Math.min(e,Math.max(t,i)),gn=(i,t,e)=>i+(t-i)*e;function Ft(i,t,e){let n=Gt((e-i)/(t-i),0,1);return n*n*(3-2*n)}function En(i){let t=i|0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function ng(i=ci,t=Ce){let e=new Set;for(let[n,s]of Object.entries(t)){if(!Object.hasOwn(ir,s.vehicle)||!s.name||!s.leaps)throw Error("Invalid landscape: "+n);for(let r of[s.x,s.y])if(r.length!==7||r[0]!==0||r[6]!==0||!r.every(Number.isFinite))throw Error("Bad spline: "+n);for(let[r,o,a]of s.leaps)if(!(0<=r&&r<o&&o<356&&a>0&&a<12))throw Error("Bad jump: "+n)}for(let n of i){if(!n.id||e.has(n.id)||n.unlock!==null&&!e.has(n.unlock))throw Error("Bad unlock: "+n.id);if(!n.scenes.length||![n.cover,...n.scenes].every(s=>Object.hasOwn(t,s)))throw Error("Bad route: "+n.id);if(!Number.isInteger(n.hearts)||n.hearts<0||n.hearts>3)throw Error("Bad chances");e.add(n.id)}}ng();function nr(i,t){let e=Gt(Math.floor(t),0,5),n=t-e,s=i[e],r=i[e+1],o=e===0?0:(r-i[e-1])/2,a=e===5?0:(i[e+2]-s)/2;return((2*(s-r)+o+a)*n+3*(r-s)-2*o-a)*n*n+o*n+s}function ln(i,t){let e=i.route.scenes;return t<=0?e[0]:t<e.length?e[t]:i.route.id!=="endless"?e[e.length-1]:e[t%e.length]}function ae(i,t){let e=Math.floor(t/336),n=t-e*336,s=ln(i,e),r=Ce[s],o=6*n/336,a=i.route.id==="endless"&&Math.floor(e/Ri.length)%2?-1:1,l=nr(r.x,o)*a,c=nr(r.y,o),h=Gt((nr(r.x,Math.min(6,o+.37))+nr(r.x,Math.max(0,o-.37))-2*nr(r.x,o))*a*.014,-.125,.125)*Ft(0,24,n)*Ft(336,312,n);return{x:l,y:c,bank:h,n:e,s:n,key:s}}function Hn(i,t){let e=Math.floor(t/336);for(let n=Math.max(e-1,0);n<=e;n++)for(let[s,r,o]of Ce[ln(i,n)].leaps){let a=(t-n*336-s)/(r-s);if(a>=0&&a<=1)return 4*o*a*(1-a)}return 0}var Hc=i=>Ft(92,134,i)*Ft(237,197,i);function fa(i,t){let e=Math.max(0,Math.floor(t/336)),n=t-e*336,s=a=>+(Ce[ln(i,a)].vehicle==="glider"),r=n<336/2?e:e+1,o=gn(s(r-1),s(r),Ft(-25,18,t-r*336));return ln(i,e)==="cloud"?o*(1-Hc(n)):o}var Ot=(i=0,t=0,e=0)=>new N(i,t,e),ce=2*Math.PI,Xc=i=>typeof i=="number"?i:parseInt(i.replace("#",""),16);function Ne(i){let t=Xc(i);return Ot((t>>16&255)/255,(t>>8&255)/255,(t&255)/255)}function ge(i,t){let e=Xc(i);return Gt((e>>16&255)*t,0,255)<<16|Gt((e>>8&255)*t,0,255)<<8|Gt((e&255)*t,0,255)}function Re(i,t,e){let n=Ne(i).lerp(Ne(t),Gt(e,0,1)).multiplyScalar(255);return n.x<<16|n.y<<8|n.z}var ig=new si,sg=new Gs(1,14,10),Gc=new Map,rg=new Hs(1,0),og=Ot(0,1,0),Ii=Ot(),da=Ot(),Wc=new me,pa=new on,Kh=new zt,Et=class{constructor(){Ui(this,"positions",[]);Ui(this,"colors",[]);Ui(this,"indices",[]);Ui(this,"uvs",[]);Ui(this,"normals",[])}get count(){return this.positions.length/3}point(t,e,n,s,r=0,o=0,a=0,l=1,c=0){let h=Xc(s);this.positions.push(t,e,n),this.colors.push(h>>16&255,h>>8&255,h&255),this.normals.push(a,l,c),this.uvs.push(r,o)}quad(t,e,n,s){this.indices.push(t,e,n,n,s,t)}face(t,e,n=!1){let s=this.count,r=t.map(a=>Ot(...a)),o=r[1].clone().sub(r[0]).cross(r[2].clone().sub(r[0])).normalize();n&&o.negate();for(let a=0;a<t.length;a++)this.point(...t[a],Array.isArray(e)?e[a]:e,a===1||a===2?1:0,a>1?1:0,o.x,o.y,o.z);for(let a=1;a<t.length-1;a++)this.indices.push(s,s+a,s+a+1)}add(t,e,n,s,r){let o=this.count,{position:a,normal:l,uv:c}=t.attributes;Array.isArray(r)?pa.setFromEuler(new qe(...r)):r?pa.copy(r):pa.identity(),Wc.compose(Ot(...e),pa,Ot(...n)),Kh.getNormalMatrix(Wc);for(let h=0;h<a.count;h++){Ii.fromBufferAttribute(a,h).applyMatrix4(Wc),da.fromBufferAttribute(l,h).applyMatrix3(Kh).normalize();let u=typeof s=="function"?s(Ii.x,Ii.y,Ii.z,h):s;this.point(Ii.x,Ii.y,Ii.z,u,c?.getX(h)??0,c?.getY(h)??0,da.x,da.y,da.z)}if(t.index)for(let h of t.index.array)this.indices.push(o+h);else for(let h=0;h<a.count;h++)this.indices.push(o+h)}box(t,e,n,s){this.add(ig,t,e,n,s)}ball(t,e,n,s){this.add(sg,t,e,n,s)}rock(t,e,n,s){this.add(rg,t,e,n,s)}rod(t,e,n,s,r,o=8){let a=Ot(...t),l=Ot(...e),c=l.clone().sub(a),h=c.length();if(h<1e-5)return;let u=new on().setFromUnitVectors(og,c.normalize()),f=a.lerp(l,.5).toArray();if(n===s&&n>0)Gc.has(o)||Gc.set(o,new es(1,1,1,o)),this.add(Gc.get(o),f,[n,h,n],r,u);else{let d=new es(s,n,h,o);this.add(d,f,[1,1,1],r,u),d.dispose()}}ring(t,e,n,s,r=[0,0,0],o=40,a=ce){let l=new Ws(e,n,6,o,a);this.add(l,t,[1,1,1],s,r),l.dispose()}tube(t,e,n,s=16,r=6){let o=new ns(t.map(l=>Ot(...l))),a=new Xs(o,s,e,r,!1);this.add(a,[0,0,0],[1,1,1],n),a.dispose()}loft(t,e=24,n=0){let s=this.count;for(let r=0;r<t.length;r++){let[o,a,l,c,h,u]=t[r],f=t[Math.max(0,r-1)],d=t[Math.min(t.length-1,r+1)];for(let p=0;p<e;p++){let x=p*ce/e,g=Math.cos(x),m=Math.sin(x),b=(Math.sin(x*5+r*.7)+Math.sin(x*8-r*.2))*.5,_=1+n*b,v=Ot(-c*m,0,h*g),M=Ot(d[0]-f[0]+(d[3]-f[3])*g,d[1]-f[1],d[2]-f[2]+(d[4]-f[4])*m).cross(v).normalize();if(this.point(o+c*g*_,a,l+h*m*_,ge(u,1+n*b*1.7),p/e,r/t.length,M.x,M.y,M.z),r){let T=s+(r-1)*e,R=T+(p+1)%e;this.quad(T+p,T+p+e,R+e,R)}}}}mesh(t,e=!1){let n=new Te;return n.setAttribute("position",new ie(this.positions,3)),n.setAttribute("color",new Rs(this.colors,3,!0)),n.setAttribute("uv",new ie(this.uvs,2)),n.setIndex(this.indices),e?n.computeVertexNormals():n.setAttribute("normal",new ie(this.normals,3)),n.computeBoundingSphere(),new Ee(n,t)}attach(t,e){let n=this.mesh(e);return t.add(n),n}};function ag(){let t=new Uint8Array(262144),e=En(1919),n=[4,8,16,32,64,128].map(a=>({size:a,values:Float32Array.from({length:a*a},e)})),s=a=>a*a*(3-2*a);function r(a,l,c){let{size:h,values:u}=a,f=l*h/256,d=c*h/256,p=Math.floor(f),x=Math.floor(d),g=s(f-p),m=s(d-x),b=(p+1)%h,_=(x+1)%h;return(u[x*h+p]*(1-g)+u[x*h+b]*g)*(1-m)+(u[_*h+p]*(1-g)+u[_*h+b]*g)*m}for(let a=0;a<256;a++)for(let l=0;l<256;l++){let c=(l*256+a)*4,h=0,u=0;for(let f=0;f<n.length;f++){let d=r(n[f],a,l);h+=d*(.42*Math.pow(.61,f)),u+=Math.abs(d-.5)}t[c]=Math.min(255,h*248),t[c+1]=u*77,t[c+2]=e()*255,t[c+3]=255}let o=new Ns(t,256,256,Ye);return o.wrapS=o.wrapT=Ji,o.magFilter=Be,o.minFilter=bn,o.generateMipmaps=!0,o.needsUpdate=!0,o}var cg=`
  attribute vec3 color;
  varying vec3 ink,world,N,E;
  varying vec2 tex;
  varying float range;
  void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    world=(modelMatrix*vec4(position,1.)).xyz;
    N=normalize(normalMatrix*normal);
    E=-pos.xyz;
    tex=uv;ink=color;
    range=-pos.z;
    gl_Position=projectionMatrix*pos;
  }
`,lg=`
  varying vec3 ink,world,N,E;
  varying vec2 tex;
  varying float range;
  uniform vec3 mist,lightColor,shadowColor;
  uniform sampler2D grain;
  uniform float clock;
  uniform sampler2D skyA,skyB;
  uniform vec2 viewport,skyOffset;
  uniform float skyRoll,skyZoom,skyBlend;
  vec3 distant(){
    vec2 uv=gl_FragCoord.xy/viewport-.5;
    float aspect=viewport.x/viewport.y;
    uv.x*=aspect;
    float s=sin(skyRoll),c=cos(skyRoll);
    uv=mat2(c,s,-s,c)*uv;
    uv=uv/vec2(2.,1.)*min(.82,1.66/aspect)*skyZoom+vec2(.5)+skyOffset;
    return mix(texture2D(skyA,uv).rgb,texture2D(skyB,uv).rgb,skyBlend);
  }
  float grit(vec2 coord){return texture2D(grain,coord).r;}
  vec3 haze(vec3 c) {
    float amount=smoothstep(7.,182.,range);
    vec3 outColor=mix(c,mist,.66*amount);
    if(range>92.)outColor=mix(outColor,distant(),smoothstep(92.,182.,range));
    return outColor;
  }
  vec3 lit(vec3 paint,vec3 n,float rim) {
    vec3 eye=normalize(E);
    float d=dot(n,normalize(vec3(.68,.78,-.46)));
    float border=pow(max(0.,1.-abs(dot(eye,n))),3.);
    float sky=dot(n,vec3(0.,.95,.31))*.5+.5;
    vec3 shade=mix(shadowColor*.84,vec3(1.),.32+sky*.4);
    vec3 body=paint*mix(shade*.82,lightColor*1.13,smoothstep(-.3,.72,d));
    body+=vec3(.045,.036,.072)*(1.-sky);
    return body+lightColor*border*rim*smoothstep(-.38,.55,d)+vec3(.05,.03,.05)*border;
  }
`;function jh(){let i={skyA:{value:null},skyB:{value:null},skyOffset:{value:new At},skyRoll:{value:0},skyZoom:{value:1},skyBlend:{value:0},viewport:{value:new At},clock:{value:0},mist:{value:Ne("#ffefe2")},lightColor:{value:Ne("#ffdfb0")},shadowColor:{value:Ne("#bac7ec")},grain:{value:ag()}},t=[];function e(o,a={},l={}){let c=new ke({uniforms:{...i,...l},side:cn,vertexShader:cg,fragmentShader:a.vertexShader?o:lg+o,...a});return t.push(c),c}let n=e(`
    void main(){
      vec3 c=lit(ink,normalize(N),.64);
      c+=vec3(1.,.79,.3)*pow(max(0.,dot(reflect(normalize(-E),normalize(N)),normalize(vec3(.7,.74,.22)))),18.)*.17;
      gl_FragColor=vec4(haze(c),1.);
    }`),s=e(`
    void main(){
      vec2 uv=vec2(world.x*.25+world.z*.17,world.y*.11);
      float grainy=grit(uv)+.4*grit(uv*4.)+.27*grit(uv*12.);
      vec3 c=lit(ink,normalize(N),.20)*(.677+.389*grainy);
      gl_FragColor=vec4(haze(c),1.);
    }`),r=e("void main(){gl_FragColor=vec4(haze(ink),1.);}");return{uniforms:i,shader:e,porcelain:n,stone:s,clear:r,dispose(){for(let o of t)o.dispose();i.grain.value.dispose()}}}function qc(i){i.traverse(t=>t.geometry?.dispose()),i.removeFromParent()}var sr=2700376,Gn=7552555,Pi=16757071,An=16767619,Yc=15348513,Wn=[-1,1];function hg(i){i.loft([[0,.39,.03,.21,.17,9576743],[0,.46,.025,.34,.33,12919845],[0,.59,-.01,.405,.38,15943713],[0,.73,-.03,.375,.34,16201761],[0,.84,-.02,.31,.31,14951445],[0,.93,-.02,.205,.21,16532001],[0,.971,-.04,.002,.002,16739627]],36,.045);for(let t of Wn)i.loft([[.2*t,.754,-.005,.17,.16,11540765],[.244*t,.859,.012,.142,.117,15809309],[.3*t,1.015,.035,.079,.064,16735778],[.321*t,1.05,.046,.058,.047,7741737],[.354*t,1.139,.062,.005,.005,3282738]],16),i.tube([[t*.17,.87,.231],[t*.246,.835,.216],[t*.34,.735,.129],[t*.383,.585,.023]],.008,11212060),i.tube([[t*.225,.882,.126],[t*.283,.993,.113],[t*.338,1.096,.091]],.008,16750928);i.tube([[0,.455,.353],[0,.63,.377],[0,.87,.26],[0,.958,.078],[0,.967,-.063]],.008,12001568),i.tube([[.015,.46,.348],[.015,.636,.371],[.015,.87,.265],[.015,.964,.078]],.005,16745305);for(let t of Wn){let e=[[.022*t,.486,.362],[.105*t,.501,.349],[.217*t,.536,.289],[.308*t,.587,.239],[.36*t,.638,.139]];i.tube(e,.008,10491680,20,5);for(let n=0;n<4;n++){let s=Ot(...e[n]),r=Ot(...e[n+1]);for(let o of[.1,.63]){let a=s.clone().lerp(r,o),l=s.clone().lerp(r,o+.21);a.y+=.016,l.y+=.016,a.z+=.01,l.z+=.01,i.rod(a.toArray(),l.toArray(),.005,.005,16752216,4)}}}i.loft([[0,.304,0,.235,.228,11551001],[0,.353,.02,.33,.29,16755750],[0,.393,.016,.324,.279,An],[0,.448,0,.295,.257,16758311],[0,.49,.01,.26,.26,16771223]],32,.043)}function ug(i){for(let t of Wn)i.tube([[.15*t,.294,.01],[.21*t,.252,.123],[.22*t,.195,.206],[.188*t,.073,.216],[.156*t,-.069,.188]],.032,Gn),i.box([t*.189,.1,.247],[.059,.08,.02],An);i.loft([[0,-.131,.222,.132,.094,4268852],[0,-.086,.23,.222,.127,7290154],[0,.142,.223,.204,.135,11361578],[0,.196,.215,.183,.105,15241022],[0,.227,.202,.01,.01,7356720]],16),i.box([0,.12,.342],[.338,.134,.041],9126947,[.11,0,0]),i.box([0,.052,.342],[.333,.011,.049],An),i.box([0,.085,.368],[.046,.239,.015],Gn),i.box([0,.074,.386],[.061,.054,.018],Pi),i.box([0,.074,.397],[.033,.029,.015],Gn),i.rod([0,-.041,.352],[0,-.041,.408],.13,.13,11427099,32),i.rod([0,-.041,.409],[0,-.041,.413],.11,.11,16772549,32),i.ring([0,-.041,.412],.119,.011,Pi);for(let t=0;t<8;t++){let e=t*ce/8;i.box([.092*Math.cos(e),-.041+.092*Math.sin(e),.417],[.021,.006,.004],Gn,[0,0,e])}for(let t of Wn)i.rod([0,-.041,.419],[t*.036,t*.084-.041,.419],.027,.001,t<0?2765662:15875110,4);i.ball([0,-.041,.432],[.018,.018,.018],An)}function fg(i,t){let e=new Et;e.loft([[0,-.29,0,.27,.217,1055030],[0,-.264,0,.301,.221,Pi],[0,-.247,0,.316,.229,sr],[0,-.117,0,.227,.178,2568791],[0,-.08,0,.212,.184,Gn],[0,-.025,0,.212,.17,4269626],[0,.01,0,.23,.176,10951462],[0,.245,0,.32,.175,Yc],[0,.349,0,.18,.16,15546399]],22,.04),ug(e),hg(e);let n=e.attach(i,t),s=Wn.map(r=>{let o=new Et,a=[.26*r,-.177,.077],l=[.478*r,-.31,-.066];o.ball([0,0,0],[.125,.128,.125],Yc),o.rod([0,0,0],a,.12,.09,Yc,14),o.ball(a,[.093,.097,.094],11871010),o.rod(a,l,.078,.057,sr,12);for(let h of[.06,.12,.77,.84]){let u=Ot(...a).lerp(Ot(...l),h),f=Ot(...a).lerp(Ot(...l),h+.045),d=h>.65?.069:.093;o.rod(u.toArray(),f.toArray(),d,d,Pi)}o.ball(l,[.082,.065,.058],3743530);for(let h=0;h<4;h++){let u=[l[0]+.072*r,l[1]-.042,l[2]+(h-1.4)*.029];o.rod(u,[u[0]+(.063-.006*h)*r,u[1]-.061,u[2]],.017,.011,Gn)}o.rod([l[0],l[1]-.015,l[2]-.024],[l[0]+.025*r,l[1]-.07,l[2]-.087],.032,.017,Gn);let c=o.attach(n,t);return c.position.set(.246*r,.224,0),c});return{chest:n,arms:s}}function dg(i,t){return Wn.map(e=>{let n=new Et,s=[.065,.106,e*.393];n.ball([0,.12,0],[.12,.093,.18],4137771),n.ball([-.052,.068,0],[.203,.053,.116],1710384),n.ball([-.066,.096,0],[.19,.031,.115],Pi),n.ball([-.096,.14,0],[.153,.079,.111],Gn),n.rod([0,.112,0],[0,.302,0],.119,.129,Gn,12),n.rod([0,.242,0],[0,.273,0],.131,.134,An,12),n.box([-.009,.254,.132],[.068,.058,.023],14452028);let r=n.attach(i,t);r.position.set(s[0],.035,s[2]),r.rotation.y=-e*.25;let o=[0,1].map(c=>{let h=new Et;return h.loft([[0,0,0,.106,.107,sr],[0,.14,0,.145,.129,3884389],[0,.34,0,.126,.128,1975623],[0,.66,0,.148,.142,3159636],[0,.85,0,.145,.137,3883879],[0,1,0,c?.118:.15,.12,sr]],14,.04),h.attach(i,t)}),a=new Et;a.ball([0,0,0],[.143,.169,.153],sr);let l=a.attach(i,t);return(c,h)=>{let u=Ot(-.18-.26*(.75-c),.494+(c-.7)*.58,e*.391);l.position.copy(u);let f=[Ot(.069,.274,s[2]),u,Ot(h,c,e*.113)];for(let d=0;d<2;d++){let p=f[d+1].clone().sub(f[d]);o[d].position.copy(f[d]),o[d].scale.y=p.length(),o[d].quaternion.setFromUnitVectors(Ot(0,1,0),p.normalize())}}})}function pg(i,t){let e=new Et,n=[],s=42;for(let r=0;r<=s;r++){let o=r*ce/s,a=.367*Math.cos(o),l=1.238*Math.sin(o),c=.151*Math.pow(l/1.24,6);if(n.push([a,c,l]),e.point(a,c,l,An),e.point(.945*a,c+.008,.965*l,16772266),e.point(.89*a,c+.011,.93*l,1672590),e.point(0,.013,0,612216),e.point(a,c-.067,l,11755801,0,0,a,0,l/3),e.point(a*.95,c-.111,l*.99,410729,0,0,0,-1,0),e.point(0,-.09,0,4503990,0,0,0,-1,0),r)for(let[h,u]of[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6]]){let f=(r-1)*7;e.quad(f+h,f+u,f+7+u,f+7+h)}}e.tube(n,.015,An,58);for(let r of Wn){let o=Array.from({length:22},(a,l)=>{let c=l/21,h=c*ce*1.25,u=(1-c)*.16,f=(.827+Math.sin(h)*u)*r;return[Math.cos(h)*u,.041+.161*(f/1.24)**6,f]});e.tube(o,.014,An,27),e.tube([[.28*r,.042,.51],[.18*r,.065,.81],[.07*r,.129,1.074]],.012,Pi)}e.attach(i,t)}function mg(i,t,e){let n=new Et;for(let s=0;s<7;s++){let r=s/7,o=[.18*e,.035,-.62+r*.84],a=[e*(2.5-r*1.32),.397-r*.34,.58+r*.82],l=[a[0]-.38*e,a[1]-.06,a[2]+.141],c=[o[0],o[1],o[2]+.49],h=Ot(...o).lerp(Ot(...a),.63).toArray(),u=Ot(...c).lerp(Ot(...l),.63).toArray(),f=[h[0],h[1]+.05,h[2]+.04];n.face([o,f,u,c],[1275278,3326660,16772015,1331307],e<0),n.face([f,a,l,u],[2201259,16773562,16760925,2279362],e<0),n.rod(o,a,.026,.011,Pi,6),n.rod(a,l,.027,.009,An,5)}return n.tube([[.15*e,.05,-.81],[.77*e,.21,-.57],[1.66*e,.341,-.06],[2.5*e,.397,.58]],.039,An),n.face([[.15*e,.05,-.81],[.77*e,.21,-.57],[1.66*e,.341,-.06],[2.5*e,.397,.58],[.18*e,.035,-.48]],16767630),n.attach(i,t)}function gg(i){return i.shader(`
    float stitch(float dist,float width) {
      float aa=max(fwidth(dist)*.68,.0015);
      return 1.-smoothstep(width-aa,width+aa,abs(dist));
    }
    void main() {
      bool scarf=tex.x>1.5;
      float u=tex.x-(scarf?2.:0.), v=tex.y;
      float edge=min(min(v,1.-v),1.-u);
      vec3 n=normalize(N);
      n*=dot(n,E)<0.?-1.:1.;
      float thread=grit(tex*vec2(1.7,2.3));
      float sheen=pow(max(0.,dot(n,normalize(vec3(.31,.81,.41)))),8.);
      float outline=stitch(edge-.029,.012)+.81*stitch(edge-.073,.005);
      vec3 baseInk=ink*(.82+thread*.32+sheen*.14);
      if(scarf){
        baseInk=mix(baseInk,vec3(1.,.56,.06),.52*stitch(v-.29-.15*sin(u*12.),.048));
        outline+=.7*stitch(v-.61-.18*sin(u*10.),.023);
      } else {
        vec2 p=vec2(abs(v-.5), (u-.664)*1.27);
        float radius=length(p);
        float border=stitch(radius-.17,.009)+stitch(radius-.202,.004);
        float star=min(p.x,abs(p.y))+.283*max(p.x,abs(p.y));
        float points=stitch(star,.058);
        vec2 side=p-vec2(.293,.006);
        float feather=stitch(side.y+.11*cos(side.x*11.+.58),.018)*smoothstep(.16,.265,p.x)*(1.-smoothstep(.33,.407,p.x));
        feather+=stitch(side.y+.11*cos(side.x*11.+.58)-.061,.01)*smoothstep(.17,.256,p.x)*(1.-smoothstep(.27,.39,p.x));
        outline+=max(border,points)+feather;
        float grain=stitch(abs(v-.5)-.396,.011)*smoothstep(.24,.50,sin(u*112.));
        outline+=grain;
        baseInk*=.86+.14*smoothstep(.12,.75,u);
      }
      vec3 metallic=mix(vec3(.99,.56,.16),vec3(1.,.945,.61),clamp(sheen+thread*.96,0.,1.));
      vec3 silk=lit(baseInk,n,.58);
      if(scarf) silk+=vec3(.19,.111,.039);
      vec3 c=mix(silk,metallic,clamp(outline,0.,1.));
      gl_FragColor=vec4(c,1.);
    }`)}function Qh(i,t,e){let n=new Et,s=28,r=10;for(let l=0;l<=s;l++)for(let c=0;c<=r;c++){let h=l*(r+1)+c,u=e?c<4?16756771:16767568:c<4?11997730:14559518;n.point(0,0,0,ge(u,.94+.08*Math.cos(c*1.1+l*.23)),l/s+(e?2:0),c/r),l&&c&&n.quad(h-r-2,h-1,h,h-r-1)}let o=n.attach(i,t);o.frustumCulled=!1;let a=o.geometry.attributes.position;return a.setUsage(vc),(l,c,h)=>{for(let u=0;u<=s;u++){let f=u/s,d=Math.min(1,f*4),p=f*8-l*7-h*.08,x=(Math.sin(p)*.083+Math.sin(p*.51+.5)*.064)*d,g=(e?-.203:.198)+f*((e?-2.31:.02)-c*.51)+x,m=(e?.397:-.021)+f*(e?.105:-.389)+Math.sin(p-1.6)*(e?.162:.113)*d,b=.137+f*(e?.843:1.147),_=(e?.18+.014*Math.sin(p):.436+f*.367)*(1-.18*f**10);for(let v=0;v<=r;v++){let y=v/r-.5,M=Math.sin(y*6+p)*.037+.013*Math.sin(y*13+p*1.6),T=f**7*(1-Math.abs(y)*2);a.setXYZ(u*(r+1)+v,g+y*_*(e?.58:1)+(e?.16*T:0),m+M+y*_*(e?.89:.27*Math.sin(p))+.04*T,b+y*_*(e?.39:.09)-(e?.045:.14)*T)}}a.needsUpdate=!0,o.geometry.computeVertexNormals()}}function tu(i){let t=new ee,e=new ee;t.add(e);let n=i.shader(`
    void main(){
      vec3 n=normalize(N);
      float fleck=grit(tex*vec2(3.1,2.1));
      float brush=grit(tex*vec2(9.4,3.8));
      vec3 color=lit(ink,n,.61)*(.79+.31*fleck+.126*brush);
      float gloss=pow(max(0.,dot(reflect(normalize(-E),n),normalize(vec3(.7,.74,.22)))),18.);
      color+=vec3(1.,.78,.35)*gloss*(.092+.18*ink.g);
      gl_FragColor=vec4(haze(color),1.);
    }`);pg(e,n);let s=dg(e,n),{chest:r,arms:o}=fg(e,n),a=gg(i),l=Qh(r,a,!1),c=Qh(r,a,!0),h=Wn.map(f=>mg(t,n,f));function u({time:f,d,vx:p,braking:x,hit:g},m,b,_,v){let y=Gt(p/10,-1,1),M=Gt(b/3,0,1),T=v?0:Math.sin(f*5.2)*.018,R=.69+T+m*.045-M*.108-_*.164+(x?.079:0)-Math.abs(y)*.088,S=.1+y*.118;e.rotation.set(.022+M*.076,gn(-.412,-.09,m)-y*.19,-y*.206+M*.108),r.position.set(S,R+.135,.023),r.rotation.set(-.298-M*.147,.659-.28*m,.216-y*.293+g*.18);for(let w=0;w<2;w++){s[w](R,S);let C=Wn[w];o[w].rotation.set(-.174*C+y*.3,.17+C*.21+M*.187,C*(.075+.28*m+.41*M)+y*.369);let L=h[w];L.visible=m>.005,L.scale.set(m,m,m),L.rotation.z=C*(.05+T*2)-y*.26,L.rotation.x=x?.24:0}c(f,y,d),l(f,y,d)}return{root:t,pose:u}}var xg=`
  vec3 sea(vec2 uv) {
    float a=grit(uv*.08+clock*.017);
    float b=grit(uv*.44+vec2(.027,-.052)*clock);
    vec3 water=tile(vec2(.5,0.),uv*.05+vec2(b*.071,a*.14-clock*.058));
    vec3 froth=tile(vec2(.5,0.),uv*.095+vec2(clock*.024,-clock*.017));
    water=mix(water*vec3(.46,.81,.99),froth,.29);
    float fire=smoothstep(.69,.82,.48*a+.52*b);
    float shine=smoothstep(.31,.83,normalize(-E).x+.34);
    return water+vec3(1.,.75,.48)*(fire*2.+.24)*shine;
  }`,eu={snow:`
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
  `,bough:`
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
  `,falls:`
    float n=grit(tex*.06);
    vec3 c=sea(tex)*vec3(.93,1.18,1.12)*ink;
    c=mix(c,vec3(.121,.387,.56),.49*smoothstep(.39,.71,grit(vec2(x*.02,z*.015))));
    c+=vec3(.71,.91,.87)*smoothstep(.62,.78,n+.17*grit(tex*.14));
    c=mix(c,mist,.27*smoothstep(.4,.69,n));
  `,meadow:`
    vec3 c=tile(vec2(0.),tex*.179);
    float n=grit(tex*.03);
    float brook=1.-smoothstep(2.1,3.2,abs(x-6.*sin(z*.032)+n*2.));
    c=mix(c,vec3(.91,.79,.37),.29*(1.-smoothstep(1.,4.6,a)));
    c*=ink*(.84+.26*n);
    c=mix(c,sea(tex)*1.17,brook);
    c+=vec3(.8,.88,.64)*(1.-smoothstep(0.,.2,abs(.56-brook)));
  `,rail:`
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
  `,city:`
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
  `,tide:`
    vec3 c=sea(tex)*ink;
    float foam=smoothstep(.48,.74,grit(vec2(x*.189+clock*.091,z*.117))+.13*sin(x*.71+z*.113+clock*2.));
    c+=vec3(.82,.91,.96)*foam*(.53+smoothstep(7.,12.,a)*.48);
    c+=vec3(.67,.58,.53)*smoothstep(321.,340.,z+foam*6.)*grit(tex*.143+vec2(clock*.052,0.));
  `,rift:`
    vec2 q=tex*.041;
    q+=.16*vec2(grit(q*.8+clock*.031),grit(q*1.85-clock*.048));
    vec3 magma=texture2D(grain,q).rgb;
    float fire=.81*magma.r+.20*grit(q*3.3-clock*.032);
    vec3 c=mix(vec3(.18,.069,.163),vec3(.862,.14,.079),smoothstep(.29,.52,fire));
    c=mix(c,vec3(1.4,.63,.068),smoothstep(.48,.58,fire));
    c+=vec3(1.24,.97,.6)*smoothstep(.617,.83,fire);
    c+=vec3(.42,.21,.064)*smoothstep(.58,.71,magma.g);
    c=mix(c*.89,vec3(.21,.111,.156),.76*smoothstep(.41,.75,grit(q*1.56-clock*.014)));
  `};function nu(i,t){let e={};return n=>{if(e[n])return e[n];let s=i.shader(`
      uniform sampler2D atlas;
      vec3 tile(vec2 slot,vec2 coord) {
        vec2 wrap=abs(fract(coord*.5)*2.-1.);
        return texture2D(atlas,slot+.007+wrap*.486).rgb;
      }
      ${xg}
      void main() {
        float x=tex.x,z=tex.y,a=abs(x);
        ${eu[n]}
        if(${n==="falls"||n==="tide"?"true":"false"}){
          c=mix(c,mist,smoothstep(46.,146.,range)*.63);
        }
        gl_FragColor=vec4(haze(c),1.);
      }`,{},{atlas:{value:t.get("textures")}});return e[n]=s,s}}var rr=i=>-5.68*Ft(136,166,i)*Ft(285,264,i);function iu({key:i,s:t,bank:e},n){let s=Math.abs(n),r=n*e;if(i==="bough"&&(r-=.016*n*n*Ft(0,18,t)),i==="rail"&&(r-=(.012*n*n+(1-Ft(51,72,t))*s*.27)*Ft(0,21,t)*Ft(336,309,t)),i==="tide"&&(r+=.045*n*Math.cos(t*.089)*Ft(0,16,t)),i==="snow"||i==="meadow"){let o=Ft(4.5,14,s),a=Math.sin(t*.04+n*.26)*.8+Math.cos(n*.31-t*.068)*.76,l=i==="meadow"?1+n*.079:n>0?-2.2-.27*Math.max(0,n-10):3.4-.13*Math.max(0,s-10);i==="snow"&&(l-=Ft(78,101,t)*Ft(182,145,t)*4),r+=o*(l+a)}return r}function $t(i,t,e=0,n=0){let s=ae(i,t);return[s.x+e,s.y+iu(s,e)+n,-t]}function _g(i,t,e,n){let s=Math.abs(e),r=iu(n,e),o=16777215;switch(i){case"snow":{r+=Ft(7,20,s)*.37*Math.sin(e*1.51+t*.39),o=Re(16777215,8561899,Ft(4,10,s)*.43);break}case"bough":{r-=Ft(4.9,7.6,s)*(2.44+.31*Math.sin(t*.24+e)),o=ge(16772050,1-Ft(2.7,7,s)*.46);break}case"meadow":o=Re(16777215,6788208,Ft(6,24,s));break;case"falls":r=-n.y-39+Math.sin(t*.071+e*.13)*.42,o=10337971;break;case"rift":r=-.55*n.y-15.2+Math.sin(t*.094+e*.078)*1.49;break;case"tide":{r+=Ft(5,12,s)*(1.4*Math.sin(.165*e+.085*t)+.86*Math.sin(e*.45+t*.086)),o=Re(13300479,5398459,Ft(5,32,s));break}case"city":r+=rr(t),t>103&&t<143&&s<6.4&&(r-=(t-103)%1.75*.154);break;case"rail":o=Re(16775148,8418940,Ft(3.8,5.91,s));break}let a=0;return(i==="snow"||i==="meadow")&&(a=Ft(308,336,t)*Ft(4,15,s)*(7+3.1*Math.cos(e)),r-=a*.58),i==="tide"&&t>316&&(r-=Ft(319,336,t)*Ft(5,18,s)*2.4),[n.x+e,n.y+r,-(n.n*336+t)+a,o,e,t]}function*su({run:i,group:t,key:e,base:n,mat:s,stone:r,glow:o}){if(!eu[e])return;let a=new Et,l={bough:7.7,rail:5.94,city:15.6,snow:27,meadow:65,rift:80,falls:166,tide:134}[e],c=e==="rail"?18:38,h=n===0?-16:0,u=n+336>=i.length?370:336,f=0;for(let d=h;d<=u;d+=e==="city"&&d>=100&&d<144?.25:2){++f%48===0&&(yield);let p=ae(i,n+d);p.n=n/336,p.s=d,p.key=e;for(let x=0;x<=c;x++){let g=x/c*2-1,m=l*(l>18?.52*g+.48*g*g*g:g),b=a.count;a.point(..._g(e,d,m,p)),d>h&&x&&a.quad(b-c-2,b-c-1,b,b-1)}}if(a.attach(t,s(e)),e==="bough")for(let d of[-1,1])for(let p=0;p<=336;p+=3){let x=$t(i,n+p,7.55*d,-2.28);r.point(...x,9000494),r.point(x[0]-7.55*d,x[1]-5,x[2],3348786);let g=r.count;p&&r.quad(g-4,g-3,g-1,g-2)}if(e==="city"||e==="rail")for(let d of[-1,1]){yield;for(let p=0;p<=336;p+=4){let[x,g,m]=$t(i,n+p,d*l);e==="city"&&(g+=rr(p)),r.point(x,g,m,5783890),r.point(x,g-2.7,m,2301255);let b=r.count;if(p&&r.quad(b-4,b-3,b-1,b-2),p!==336){let _=$t(i,n+p+4,d*l,.084+(e==="city"?rr(p+4):0));o.rod([x,g+.084,m],_,.066,.066,e==="city"?16369407:16761195,5)}}}if(e==="tide"){yield,vg({run:i,group:t,base:n,mat:s});let d=new Et;for(let p=0;p<=93;p++){let x=p/93,g=(x-.5)*179,[m,b,_]=$t(i,n+336-.01,g),v=d.count,y=.7+.4*Math.cos(g*.92);for(let M=0;M<=8;M++){let T=M/8;d.point(m,b-.043-22*T*T,_-T*(4+y),Re(13563647,16747098,T*T),g,336+T*12);let R=v+M;p&&M&&d.quad(R-10,R-1,R,R-9)}}d.attach(t,s("tide"))}}function vg({run:i,base:t,group:e,mat:n}){let s=new Et;for(let r=0;r<=112;r++){let o=27+r*2,a=t+o,l=Ft(27,116,o)*Ft(251,195,o),c=ae(i,a);for(let h=0;h<=28;h++){let u=s.count,f=h/28,d=f*(.55+l*3.48),p=12+.45*Math.sin(o*.16+f*4),x=6.33+p*Math.sin(d),g=p*(1-Math.cos(d))*(.29+l*.62),m=Re(2129560,14548990,f**2);s.point(c.x+x,c.y+g-.66+Math.sin(o*.17+f)*.49,-a,m,7+f*27,o),r&&h&&s.quad(u-30,u-29,u,u-1)}}s.attach(e,n("tide"))}function ru(){let i=new De(54,2,.075,218),t=new qe,e=0,n=0,s=0,r=0,o=0;function a(){e=n=s=r=o=0}function l(c,h,u){let f=c.d,d=ae(c,f),p=Hn(c,f),x=fa(c,f),g=ae(c,f-3),m=ae(c,f+3),b=ae(c,f+17),_=(m.x-g.x)/6,v=(m.y-g.y)/6,y=Math.atan(_),M=Math.atan(v),T=Gt(Math.atan(d.bank)-c.vx*.019,-.37,.37),R=Ot(...$t(c,f,c.x,.146+p+x*(.043*Math.sin(c.time*3.9)+.215))),S=u?0:Ft(0,1.65,p),w=S?Math.atan((Hn(c,f+1)-Hn(c,f-1))*.5):0,C=Ft(2.4,7,p)*(1-x)*S;t.set(M+w*.56*S,-y-C*.36,T+C*.125,"YXZ"),e=Math.max(0,e-5.2*h),c.events.some(ut=>ut.type==="land")&&(e=1);let L=u?.17:1,B=(b.x-d.x)/17-_,D=Gt(B*.52+c.vx*.0088,-.13,.13)*L;n=gn(n,D,1-Math.exp(-h*5)),s=gn(s,Gt((c.speed-29)/21,0,1),1-Math.exp(-h*3.72));let z=c.watch&&!u,H={snow:-.12,bough:.14,falls:-.33,cloud:.27,meadow:-.22,rail:.18,city:-.21,tide:.32,rift:.16,orbit:-.31}[d.key],K=Ft(4,80,d.s)*Ft(328,240,d.s),G=z?H*K*Math.sin(c.d*.015):0;r=gn(r,G,1-Math.exp(-h*4)),o=gn(o,z?K:0,1-Math.exp(-h*3.4));let et=y+B*.32+r,j=Gt((b.y-d.y)/17*.82,-.225,.26),dt=5.86+.31*Ft(2.7,5.4,Math.abs(c.x))+x*.66+p*.072+s*.29+o*(1.05+Math.sin(c.d*.034)*.49),Lt=2.91+x*.32+p*.108+o*(.432+.29*Math.cos(c.d*.041)),Wt=(Math.sin(c.time*3.3)*.037+e*.061)*L;i.position.set(R.x-Math.sin(et)*dt-c.x*.261,R.y+Lt-Math.sin(j)*dt+Wt,R.z+Math.cos(et)*dt);let st=j-.199-p*.0125-.013*x;return i.rotation.set(st,-et,n,"YXZ"),i.fov=54+L*(s*7+x*1.24)+Gt((1.68-i.aspect)*16,0,11),i.updateProjectionMatrix(),{current:d,wing:x,jump:p,pos:R,rotation:t,slope:M,roll:T,landing:e,cameraYaw:et,pitch:st,bank:n,boost:s}}return{camera:i,reset:a,track:l}}function ou(i,t){let e=new Ys,n=new Map,s=new Map,r=!1;function o(c,h=!1){if(n.has(c))return n.get(c);let u={brush:h};return u.promise=e.loadAsync("./art/"+(h?"brushes":"vistas")+"/"+c+".webp").then(f=>{if(r||n.get(c)!==u){f.dispose();return}return f.colorSpace=mn,f.anisotropy=Math.min(4,i.capabilities.getMaxAnisotropy()),h||(f.generateMipmaps=!1,f.minFilter=Be),u.map=f,i.initTexture(f),s.delete(c),t?.(c),f}).catch(f=>{throw n.get(c)===u&&(n.delete(c),s.set(c,performance.now()+3500)),f}),n.set(c,u),u}let a=["foliage","islands","port","silk","textures"];return{ready:c=>Promise.all([...a.map(h=>o(h,!0).promise),o(c).promise]),get:c=>n.get(c)?.map,request(c){!r&&!n.has(c)&&performance.now()>=(s.get(c)??0)&&o(c).promise.catch(()=>{})},keep(c,h,u){if(!(!n.has(h)||!n.get(h).map))for(let[f,d]of n)d.brush||f===c||f===h||f===u||(d.map?.dispose(),n.delete(f))},clear(){r=!0;for(let c of n.values())c.map?.dispose();n.clear()}}}function au(i,t,e){let{skyA:n,skyB:s,skyOffset:r,skyRoll:o,skyZoom:a,skyBlend:l}=t.uniforms,c={a:n,b:s,offset:r,roll:o,zoom:a,blend:l,aspect:{value:2}},h=new Ee(new Bn(2,2),new ke({depthWrite:!1,depthTest:!1,uniforms:c,vertexShader:`varying vec2 coord;
      void main(){coord=uv-.5;gl_Position=vec4(position.xy,1.,1.);}`,fragmentShader:`varying vec2 coord;
      uniform sampler2D a,b;
      uniform float blend,roll,aspect,zoom;
      uniform vec2 offset;
      void main(){
        vec2 uv=coord*vec2(aspect,1.);
        float s=sin(roll),c=cos(roll);
        uv=mat2(c,s,-s,c)*uv;
        uv=uv/vec2(2.,1.)*min(.82,1.66/aspect)*zoom+vec2(.5)+offset;
        vec3 sky=mix(texture2D(a,uv).rgb,texture2D(b,uv).rgb,blend);
        gl_FragColor=vec4(sky,1.);
      }`}));h.frustumCulled=!1,h.renderOrder=-999,i.add(h);let u={};for(let p of["foliage","islands","port","silk"]){let x=p==="silk";u[p]=t.shader(`
      uniform sampler2D sheet;
      void main(){
        vec4 c=texture2D(sheet,tex);
        float fade=smoothstep(0.3,4.4,range)*(1.-smoothstep(131.,199.,range));
        float alpha=c.a*fade;
        ${x?"if(alpha<.018)discard;":"if(alpha<.38) discard;"}
        gl_FragColor=vec4(haze(c.rgb*ink), ${x?"alpha*.84":"1."});
      }`,{transparent:x,depthWrite:!x},{sheet:{value:null}})}function f(p,x,g,m,b,_){let v=p.d,y=Math.min(Math.floor((v+52)/336),Math.ceil(p.length/336)-1),M=ln(p,y+1),T=ln(p,y),R=ln(p,y-1),S=Ft(-52,26,v-y*336),{lightColor:w,shadowColor:C,mist:L,clock:B}=t.uniforms,D=Ce[R],z=Ce[T];B.value=p.time,w.value.copy(Ne(D.sun)).lerp(Ne(z.sun),S),C.value.copy(Ne(D.ambient)).lerp(Ne(z.ambient),S),L.value.copy(Ne(D.fog)).lerp(Ne(z.fog),S),e.request(T),y*336+336<p.length&&e.request(M),c.a.value=e.get(R)??e.get(p.key)??e.get(T)??c.a.value,c.b.value=e.get(T)??c.a.value,e.keep(R,T,M),c.blend.value=S,c.aspect.value=x,c.roll.value=b*.76,c.offset.value.set(Gt(g*.102,-.06,.06),Gt(-m*.14,-.065,.063)),c.zoom.value=.965+_*.035}function d(){for(let[p,x]of Object.entries(u))x.uniforms.sheet.value=e.get(p)}return{update:f,bind:d,atlasMaterials:u,dispose:()=>h.material.dispose()}}var ma=class{constructor(t,e){this.group=t,this.materials=e,this.batches=new Map}put(t,e,n,s,r,o,a,l=0,c=!1,h=16777215){let u=t+"-"+Math.floor(r/56);this.batches.has(u)||this.batches.set(u,{a:new Et,sheet:t});let f=this.batches.get(u).a,d=f.count,p=e%2*.5,x=e>1?0:.5,g=Math.cos(l)*o,m=Math.sin(l)*o;for(let[b,_]of[[0,0],[1,0],[1,1],[0,1]])f.point(n+(b-.5)*g,s+(_-.5)*a,-r+(b-.5)*m,h,p+.003+(c?1-b:b)*.494,x+.004+_*.492);f.quad(d,d+1,d+2,d+3)}finish(){for(let{a:t,sheet:e}of this.batches.values())t.attach(this.group,this.materials[e]);this.batches.clear()}};var ga=[-1,1],cu=[16763466,16770977,15956530,16729433,16777215];function yg({stone:i,glow:t,run:e},n,s,r=16){let o=$t(e,n,s*7,.04),a=$t(e,n+r,s*8.5,.05);for(let u of[o,a]){let[f,d,p]=u;i.rod(u,[f,d+4.3,p],.116,.082,9261356),i.rod([f,d+3.9,p],[f,d+4.09,p],.119,.13,16368468),t.rod([f,d+4.3,p],[f,d+4.62,p],.126,.012,16764790)}let l=Ot(...o),c=Ot(...a);function h(u){let f=l.clone().lerp(c,u);return f.y+=3.81-Math.sin(Math.PI*u)*1.24,f}i.tube([h(0).toArray(),h(.45).toArray(),h(1).toArray()],.034,4203575,12,4);for(let u=0;u<11;u++){let f=h((u+.11)/11),d=h((u+.93)/11),p=f.clone().lerp(d,.6);p.y-=.89,p.x+=Math.sin(u*4)*.27;let x=[15747111,15576882,2914708,16771797][u%4];i.face([f.toArray(),d.toArray(),p.toArray()],[x,x,ge(x,.61)])}}function Zc({run:i,stone:t,glow:e},n,s,r,o=!1){let{x:a,y:l}=ae(i,n),c=-n,h=l+s,u=o?7046257:9404527,f=o?13031320:16772041,d=r/2;for(let p of[-1,0,1]){let x;for(let g=0;g<=22;g++){let m=g/22,b=m*Math.PI,_=p*(r+3)+d*Math.cos(b),v=a+_,y=h+d*Math.sin(b),M=t.count,T=ge(u,1.06-.2*m);if(t.point(v,y,c+1.6,ge(T,.8)),t.point(v,h+d+1.66,c+1.6,T),t.point(v,y,c-1.6,2303808),g&&(t.quad(x,x+1,M+1,M),t.quad(x,M,M+2,x+2)),x=M,g!==22){let R=(g+.5)*Math.PI/22;t.box([a+p*(r+3)+(d+.302)*Math.cos(R),h+(d+.302)*Math.sin(R),c+1.68],[.69,d*.142,.18],ge(f,.72+.12*Math.cos(g*31)),[0,0,R])}}}for(let p of ga)for(let x of[d,d*3+3]){let g=a+(x+1.5)*p;t.box([g,h-11,c],[3.06,22,3.13],ge(u,.8)),t.box([g,h+d*.5+.72,c],[3.1,d+1.71,3.16],u);for(let m=0;m<5;m++)t.box([g,h-m*2.62,c+1.57],[3.04,.098,.16],ge(f,.78));t.box([g,h-.38,c],[3.82,.94,3.76],f),t.box([g,h+d+2.19,c],[.79,1.34,.79],10704688),e.ball([g,h+d+3,c],[.48,.62,.48],16760141)}for(let p=-16;p<=16;p++){let x=a+p*(r*3+12)/33;t.box([x,h+d+2.5,c],[.34,1.08,.38],f),p%4===0&&(t.rod([x,h+d+2.24,c],[x,h+d+3.86,c],.187,.132,9583385),t.face([[x,h+d+3.8,c],[x+1.459,h+d+3.67,c],[x,h+d+3.019,c]],14956055))}t.box([a,h+d+3.07,c],[r*3+12,.173,.45],11100468),t.box([a,h+d+1.6,c],[r*3+12,.5,3.7],f),t.box([a,h+d+2,c],[r*3+12,.38,3.45],o?8297781:u)}function Mg({art:i,run:t,key:e,rng:n,base:s}){let r={snow:0,bough:1,falls:2,cloud:3,meadow:3};for(let o=7;o<336;o+=22){let a=s+o,{x:l,y:c}=ae(t,a),h=n()<.5?-1:1;if(e in r&&o%3!==0){let u=16+29*n(),f=u*(.95+.49*n());i.put("islands",r[e],l+h*(26+u*.48+25*n()),c+f*(n()-.64),a,u,f,h*.25,n()<.5)}if(e!=="orbit"&&e!=="rift"){let u=38+46*n(),f=e==="cloud"?3:0;i.put("silk",e==="falls"?2:Math.floor(n()*2),l-h*(u*.45+11),c-9-18*n()+f,a,u,u*(.4+n()*.34),-h*.32)}}}function Jc(i,t,e,n,s,r,o,a){let l=a==="snow",c=a==="rift",h=12,u=l?[[-1,1.18],[-.16,1],[.32,.94],[.42,.98],[.6,.83],[.76,.42],[.82,.012]]:c?[[-1,1.63],[-.51,1.13],[-.29,.77],[-.18,.85],[-.043,.71],[.016,.636],[.089,.48],[.178,.09]]:[[-1,1.23],[-.72,.86],[-.58,.95],[-.22,.82],[-.142,.98],[.018,.93],[.078,.73],[.111,.07]],f=Array.from({length:h},()=>t()*.42+.78),d=l?[3164019,4675460,6978457,13557500,14804223,16774133,16774373]:c?[16756228,14961413,6492464,3739700,2561845,4728389,6627897,10434102]:[2440282,1130322,4286306,2701402,5533802,6452291,7509029,11712069];for(let p=0;p<u.length;p++){let[x,g]=u[p];for(let m=0;m<h;m++){let b=i.count,v=m*ce/h+.05*(t()-.5),y=f[m]*(.93+t()*.139),M=Math.cos(v),T=Math.sin(v),R=p>=u.length-3?.83:.19;if(i.point(e+r*(M*g*y+(c?(x+.24)*Math.sin(s)*1.47:0)),n+o*(x+(y-1)*(c?.39:.132)),-s+r*g*T*y,ge(d[p],.69+y*.32+t()*.135),0,0,M,R,T),p){let S=m===0?b+h-1:b-1;i.quad(S-h,b-h,b,S)}}}}function bg(i){let{run:t,base:e,rng:n,art:s,stone:r}=i;for(let o of ga)for(let a=-4;a<336;a+=4+n()*5){let l=e+a,c=3.71+n()*7.6,h=o*(7+c*.31+n()*10),[u,f]=$t(t,l,h);if(s.put("foliage",n()<.3?1:0,u,f+c*.47-.74,l,c,c*1.21,o*(n()*.7+.06),n()<.5,o<0?13952255:16775152),o<0||n()<.27){let d=.48+n()*1.83;Jc(r,n,u,f-.32,l,d*1.51,d,"snow")}if(a%17<6){let[d,p]=$t(t,l,o*6.92);s.put("foliage",0,d,p+1.944,l,3.75,5.2,.25*o)}}for(let[o,a]of[[12,-1],[54,1],[116,-1],[202,1],[277,-1]])yg(i,e+o,a);Zc(i,e+94,3.1,20),Zc(i,e+298,8.6,21)}function*Sg(i){let{run:t,base:e,rng:n,art:s,stone:r,glow:o}=i,a=0;for(let l=2;l<336;l+=9+n()*9){++a%4===0&&(yield);let c=e+l,h=n()<.5?-1:1,{x:u,y:f}=ae(t,c),d=19+22*n();s.put("foliage",2,u-h*(d*.44+6),f+d*(n()*.5-.23),c,d,d,.27*h,n()<.5);let p=[u+h*2,f-4,-c],x=[u+h*10,f-1.8,-c-3],g=[u+h*(14+n()*6),f+7,-c-7];if(r.rod(p,x,2.72,1.22,8736813,12),r.rod(x,g,1.38,.39,7946534,12),s.put("foliage",2,g[0],g[1]+2,c+7,d*.63,d*.54,-h*.43),n()>.37){let m=u+h*15;r.rod([m,f-38,-c],[m+h*2,f+33,-c],4.5,2.71,7553582,15);for(let v=0;v<6;v++){let y=v*1.047;r.tube([[m+4.5*Math.cos(y),f-26,-c+4.71*Math.sin(y)],[m+3.62*Math.cos(y+.37),f-3,-c+3.62*Math.sin(y+.37)],[m+2.81*Math.cos(y+.54),f+21,-c+2.81*Math.sin(y+.54)]],.302,v%2?8737583:5255473,9,5)}let b=u+h*6;r.rod([m,f+12,-c],[b,f+16,-c+2],1.88,.53,7619884),s.put("foliage",2,b,f+22,c-2,24,17,.12);let _=f+5+n()*3;r.rod([b,f+16,-c+2],[b,_,-c+2],.036,.036,15700785,4),o.ball([b,_,-c+2],[.53,.667,.53],16751399);for(let v of[-.61,.61])r.rod([b,_+v-.08,-c+2],[b,_+v+.08,-c+2],.28,.28,9381393,8);r.rod([b,_-.64,-c+2],[b,_-1.518,-c+2],.11,.062,15739926,5)}}for(let l=0;l<448;l++){let c=e+n()*336,h=n(),u=(h<.5?-1:1)*(4+n()*2.6),f=$t(t,c,u,.14),d=cu[l%4];r.face([f,[f[0]+.22,f[1]+.11,f[2]-.08],[f[0]+.122,f[1],f[2]+.27]],d)}}function wg({run:i,group:t,paint:e,stone:n,art:s,base:r,rng:o},a){let l=new Et;for(let c of ga)for(let h=0;h<7;h++){let u=r+13+h*48+(c===1?18:0),{x:f,y:d}=ae(i,u),p=10+o()*16,x=f+c*(16+p*.41+o()*8),g=d+(o()-.64)*23;s.put("islands",2,x,g+1,u,p+9,p*1.35,.16*c,h%2===0);let m=u-p*.153;Jc(n,o,x+c*p*.16,g-1,u,p*.33,59,"falls"),s.put("foliage",3,x+c*3,g+5,u-3,p*.64,p*.71,c*.57,h%2===0),s.put("islands",2,x+c*p*.17,g-5,u-p*.186,p*.863,p*1.458,c*.31,h%2===0),s.put("silk",2,x-c*.14*p,g-28,u-12,p*2.46,p*1.61,c*.36);let b=l.count;for(let[_,v]of[[0,0],[1,0],[1,1],[0,1]]){let y=(1-v)*2.38;l.point(x+(_-.5)*(p*.42+y)-c*(.176*p+y),g+3-(1-v)*42,-m+p*.18+y,16777215,_,v)}l.quad(b,b+1,b+2,b+3),s.put("silk",2,x-c*.28*p,g-19,u-9,p*1.71,p*.83,c*.5)}l.attach(t,a),Zc({run:i,stone:n,glow:n},r+197,6.7,22,!0)}function lu(i){return i.shader(`
    void main(){
      float strand=grit(tex*vec2(1.9,2.62)+vec2(.0,-clock*.69));
      float speed=grit(tex*vec2(6.82,.721)+vec2(.0,clock*.5));
      float alpha=smoothstep(.04,.27,tex.y)*(1.-smoothstep(.79,1.,tex.y));
      alpha*=smoothstep(.0,.11,min(tex.x,1.-tex.x));
      vec3 c=mix(vec3(.12,.69,.79),vec3(1.,1.,1.),smoothstep(.22,.93,strand+.46*speed));
      gl_FragColor=vec4(haze(c),alpha*(.61+speed*.31));
    }
  `,{transparent:!0,depthWrite:!1})}function Tg({run:i,base:t,rng:e,art:n,stone:s,group:r,paint:o,mat:a}){if(t>0){let l=new Et;for(let h=-65;h<=65;h+=2){let[u,f,d]=$t(i,t,h),p=l.count;if(l.point(u,f-.051,d-.25,Math.abs(h+1)<3?6214622:6527286),l.point(u,f-.41-e()*.64,d+.47,4683839),l.point(u,f-4-e()*4,d+.3+e(),3429192),l.point(u,f-21-e()*8,d-9,1913934),p)for(let x=p;x<p+3;x++)l.quad(x-4,x,x+1,x-3);Math.abs(h)%8===1&&n.put("silk",1,u,f-5,t-4,31,15,.12)}l.attach(r,o.stone);let c=new Et;for(let h=0;h<=18;h++){let u=h/18;for(let f=0;f<=12;f++){let d=f/12-.5,p=c.count,x=-.94+d*(5.23+u*2.64);c.point(x,-u*u*15+.043,-t+.11+3.91*u,Re(4574719,1131123,u),x,h*.56),h&&f&&c.quad(p-14,p-13,p,p-1)}}c.attach(r,a("falls"))}for(let l=0;l<44;l++){let c=t+e()*336,h=l%2?1:-1,f=((h<0?c-t>22&&c-t<123||c-t>238:c-t>142&&c-t<248)?24+e()*12:11+e()*20)*h,[d,p]=$t(i,c,f),x=4+e()*12;n.put("foliage",3,d,p+x*.372,c,x,x*(.93+e()*.35),e()*.5-.25,e()<.5)}for(let l=0;l<2400;l++){let c=t+e()*336,h=(5.53+e()*10)*(l%2?1:-1),[u,f,d]=$t(i,c,h,-.033),p=.19+e()*.68,x=Re(2580531,16771415,e());if(s.face([[u-.18,f,d],[u+.092,f,d-.22],[u-.32,f+p,d-.15]],[3172664,7313702,x]),l%2===0){let g=cu[l%5];s.face([[u-.18,f+p*.76,d],[u+.046,f+p,d+.03],[u-.12,f+p+.15,d],[u-.29,f+p+.12,d-.062]],g)}}}function*Eg({base:i,run:t,key:e,art:n,stone:s,glow:r,rng:o}){let a=e==="city";for(let l of ga)for(let c=0;c<23;c++){c%8===0&&(yield);let h=c*15,u=i+h,{x:f,y:d}=ae(t,u),p=7+o()*14,x=(a?24:12)+o()*(a?39:25),g=f+l*((a?20:17)+p*.44+o()*10),m=d+x*(o()-.57);if(a&&c===0){let b=s.count;for(let _ of[6,16])s.point(f+l*_,d+.043,-u,12355991),s.point(f+l*_,d-2.77,-u,3679057);s.quad(b,b+2,b+3,b+1),s.box([f+l*11,d-13,-u-1],[3.74,22,3.8],2169157),r.box([f+l*11,d-.19,-u+.06],[10,.126,.128],9298428)}if(a||c%4===1){let b=g+l*p*.32,_=a?Re(1384259,5522793,o()):16759938;s.box([b,m-29,-u],[p,58,10],_),s.box([b,m-1.16,-u],[p+1,1,11],a?7108269:14447431);for(let y of[-1,1])r.box([b+p*.48*y,m-14,-u+5.052],[.123,27,.148],a?10026239:16767362);let v=a?[16750398,16770737,2074086,5525404]:[6631218,16772497];for(let y=0;y<11;y++)for(let M=1;M<6;M++){let T=b+(M/6-.5)*p,R=m-3.5-y*2.2,S=-u+5.052,w=p*.044,C=v[Math.floor(o()*v.length)],L=r.count;r.point(T-w,R-.63,S,C),r.point(T+w,R-.63,S,C),r.point(T+w,R+.63,S,C),r.point(T-w,R+.63,S,C),r.quad(L,L+1,L+2,L+3)}}if(n.put("port",a?3:c%5===1?0:1,g-l*(a?1:1.4),m-(a?8:5),u-6,p*(a?1.57:1.38),x,.37*l,c%2===0),a){let b=g-l,_=m-8-x*.481;s.box([b,_-27,-u+5.31],[p*1.43,54,7.2],1909574),s.box([b,_,-u+5.31],[p*1.51,1.17,7.88],7301509),r.box([b,_+.521,-u+9.27],[p*1.52,.134,.11],16764060);for(let v=-3;v<=3;v++)r.box([b+v*p*.214,_-16,-u+8.99],[.11,31,.081],v%2?4409234:15051632)}if(c%9===(l>0?4:0)&&n.put("port",2,f-l*24,d+11,u+5,19,12,-.42*l,l===1),!a){let[b,_]=$t(t,u,l*5.88);s.box([b,_+.09,-u],[.24,.26,.73],16758344)}}}function Ag({run:i,base:t,art:e,stone:n,rng:s}){for(let r=0;r<12;r++){let o=t+r*27,{x:a,y:l}=ae(i,o),c=12+s()*20;if(e.put("silk",3,a-15-c*.58,l+.81,o,c,c*.81,.35),r%3===0){let h=a-(17+s()*13);n.rock([h,l-1,-o],[3,3.52,3],2373204),n.rod([h,l+1,-o],[h,l+12,-o],.127,.1,5580086),n.face([[h,l+12,-o],[h-4,l+3.5,-o],[h+.43,l+3,-o]],16771517)}}}function Cg({run:i,base:t,stone:e,glow:n,rng:s,art:r}){for(let o=0;o<16;o++){let a=(o-7.5)*5.1,l=t+1.3+Math.cos(o*3.1)*4;r.put("silk",2,a,-6.18+.59*Math.abs(a%3.7),l,23,14,.22*Math.sin(o),o%2===0,16766131)}for(let o=0;o<142;o++){let a=t+s()*336,{x:l,y:c}=ae(i,a),h=o%2?1:-1,u=2.4+s()*6,f=c-6+Math.pow(s(),2)*24,d=l+h*(11+u+s()*22);if(Jc(e,s,d,f,a,u,39,"rift"),o%3===0){let p=d-h*u*.821,x=[[p+h*1.42,f,-a],[p,f-1.84,-a-1.7],[p+h*.37,f-4,-a],[p-h*1.42,c-13.7,-a-.54]];n.tube(x,.091,16742930,9,4);for(let g=0;g<8;g++){let m=1.17+g*.193,b=d-h*(u+Math.sin(g*4)*1.1),_=c-11+g*.7;e.rock([b,_,-a+.56*g],[m,m*2.3,m*1.2],ge(5775673,.73+g*.08),[g*.143,g,g*.093])}r.put("silk",2,d,c-7,a-2,15,7,.16,h<0,16733472)}}}function*hu(i,t){switch(Mg(i),i.key){case"snow":bg(i);break;case"bough":yield*Sg(i);break;case"falls":wg(i,t);break;case"meadow":Tg(i);break;case"rail":case"city":yield*Eg(i);break;case"tide":Ag(i);break;case"rift":Cg(i);break}}var Rg=`
  void main(){
    vec2 q=tex*2.-1.;
    float l=length(q);
    float a=pow(max(0.,1.-l),2.);
    gl_FragColor=vec4(ink,a*.77);
  }`,Kc={transparent:!0,depthWrite:!1,blending:Mi};function xa(i,t,e,n=0,s=0,r=0){let o=i.count;for(let[a,l]of[[0,0],[1,0],[1,1],[0,1]])i.point(n+(a-.5)*t,s+(l-.5)*t,r,e,a,l);i.quad(o,o+1,o+2,o+3)}function $c(i,t,e,n=4,s=0,r=0){let o=e?[16775644,16753951,16770423,16774326]:[16730148,10752819,15076645,3739703];for(let a=0;a<n*2;a++){let l=u=>{let f=u*ce/(n*2),d=u%2?t*.278:t;return[s+d*Math.cos(f),r+d*Math.sin(f)*1.27,0]},c=l(a),h=l(a+1);i.face([c,h,[s,r,t*.244]],[o[a%4],o[a%4],e?16777215:16750361]),e&&i.rod(c,h,t*.028,t*.028,12869901,4),i.face([c,h,[s,r,-t*.244]],[o[a%4],o[a%4],e?16777215:16734278])}}function Ig(i,t,e){let n=new Et,s=new Et,r=new ee;if(i==="star")$c(n,.526,!0),s.ring([0,0,0],.356,.012,16756291,[0,0,.41],16,ce*.79),xa(s,2.18,16157197);else if(i==="shard"){for(let[o,a]of[[-.53,.87],[0,1.49],[.55,.81]]){let l=Ot(o,a*.74-.61,0),c=Ot(o*1.38,a*1.72-.58,0);for(let h=0;h<6;h++){let u=f=>l.clone().add(Ot(.46*Math.cos(f*ce/6),0,.44*Math.sin(f*ce/6))).toArray();n.face([u(h),u(h+1),c.toArray()],[3937597,h%2?10753074:6624314,16726297]),n.face([u(h),u(h+1),[o*.87,-.73,0]],[15931681,7148854,3411765]),h%2===0&&n.rod(u(h),c.toArray(),.032,.012,16748072,4)}}n.ring([0,-.638,0],1.21,.047,16724770,[1.57,0,0]),xa(s,5.1,15670282);for(let o of[-1,1])n.rod([0,2.44,0],[o*.45,1.927,0],.072,.062,16724757,6)}else{let o=i==="red"?16728861:16761424;for(let a of[-1,1]){let l=a<0?Math.PI:0;n.ring([0,0,0],2.28,.049,o,[0,0,l+.085],32,Math.PI-.17),n.ring([0,0,0],2.42,.017,16772009,[0,0,l+.201],28,Math.PI-.402),$c(n,.347,!0,4,a*2.36,0),xa(s,1.62,o,a*2.36);for(let c=0;c<13;c++){let h=l+.234+c*.221,u=c%3===0?2.66:2.52;n.rod([2.412*Math.cos(h),2.412*Math.sin(h),0],[u*Math.cos(h),u*Math.sin(h),0],.024,.019,o,4)}if(i==="red")for(let c of[.63,.12])n.rod([a*.65,c,0],[0,c-.32,0],.077,.08,16729885,6)}$c(n,.468,!0,4,0,2.41),xa(s,2.11,o,0,2.41,0),s.ring([0,0,0],2.28,.141,o)}return n.attach(r,t.clear),s.attach(r,e),r}function Pg(i,t){let e=t.shader(Rg,Kc),n={},s={};for(let o of["star","shard","ring","red"])n[o]=Ig(o,t,e),s[o]=[];function r(o){let a={star:0,ring:0,shard:0,red:0};for(let l of o.items){if(l.passed||l.d>o.d+139)continue;let c=l.type==="gate"?o.speed>25?"red":"ring":l.type,h=a[c]++;if(!s[c][h]){let m=n[c].clone();i.add(m),s[c].push(m)}let u=s[c][h];u.visible=!0;let f=l.d-o.d,d=c==="star",p=d?.86+.12*Math.sin(o.time*3+l.d):c==="shard"?.769:1.43,x=Hn(o,l.d);u.position.fromArray($t(o,l.d,l.x,x+p+.104)),u.rotation.set(0,Math.sin(o.time*1.7+l.d)*.175,d?Math.sin(l.d*4+o.time*2)*.183:0);let g=Ft(139,99,f)*(d?Gt(.97+f*.012,1,1.75):1);u.scale.setScalar(g)}for(let l of Object.keys(s))for(let c=a[l];c<s[l].length;c++)s[l][c].visible=!1}return{update:r,dispose(){for(let o of Object.values(n))o.traverse(a=>a.geometry?.dispose())}}}var Li=32;function Lg(i,t){let e=[],n=t.shader(`
    void main(){
      float w=pow(1.-abs(2.*tex.x-1.),1.6);
      float streak=grit(vec2(tex.x*4.1,tex.y*1.7-clock*.9));
      gl_FragColor=vec4(ink,w*(1.-tex.y)*(.16+.38*streak));
    }`,Kc);for(let r of[-1,1,0]){let o=new Et;for(let l=0;l<=Li;l++){let c=o.count,h=r===0?16218386:16768909;o.point(0,0,0,h,0,l/Li),o.point(0,0,0,h,1,l/Li),l&&o.quad(c-2,c-1,c+1,c)}let a=o.attach(i,n);a.frustumCulled=!1,e.push({offset:r,mesh:a,p:a.geometry.attributes.position})}let s=[];return(r,o,a,l)=>{(!s.length||s[0].d>r.d||s[0].d+16<r.d)&&(s.length=0),(!s.length||s[0].d+.22<r.d)&&s.unshift({pos:o.clone(),lean:l,d:r.d,wing:a}),s.length>Li+1&&(s.length=Li+1);for(let{offset:c,p:h}of e){for(let u=0;u<=Li;u++){let f=u/Li,d=u===0?{pos:o,wing:a,lean:l}:s[Math.min(s.length-1,u-1)],p=c*(.217+d.wing*2.176),x=(c===0?.438:.089)*(1+f*.41+(r.boost?.51:0)),g=d.pos,m=g.x+p-.176+Math.sin(r.time*5+f*9)*f*.14,b=g.y+.104+p*d.lean+d.wing*Math.abs(c)*.28+.043*Math.sin(f*9),_=g.z+(d.wing&&c?.52:.563);h.setXYZ(u*2,m-x,b,_),h.setXYZ(u*2+1,m+x,b,_)}h.needsUpdate=!0}}}function Dg(i,t){let s=En(1702),r=Array.from({length:680},()=>({x:0,y:0,z:0,v:Ot(),color:Ot(),age:0,life:0,size:0})),o=360,a=new Te,l=new Float32Array(680*3),c=new Float32Array(680*4);a.setAttribute("position",new Ae(l,3)),a.setAttribute("shine",new Ae(c,4));let h=t.shader(`
    varying vec4 tint;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float r=length(p);
      float a=pow(clamp(1.-r,0.,1.),2.);
      float star=max(0.,1.-min(abs(p.x),abs(p.y))*17.);
      gl_FragColor=vec4(tint.rgb,(a*1.8+star*.47*(1.-r))*.76);
    }`,{...Kc,vertexShader:`
      attribute vec4 shine;
      uniform float height;
      varying vec4 tint;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(height*shine.a/max(1.,-mv.z),0.,42.);
        tint=shine;
      }`},{height:{value:600}}),u=new Os(a,h);u.frustumCulled=!1,i.add(u);function f(d,p,x,g,m,b){for(let _=0;_<p;_++){let v=r[o++];o===680&&(o=360),v.x=d.x+(s()-.5)*x,v.y=d.y+.111,v.z=d.z+.528,v.v.set((s()-.5)*b,s()*b*.69,-(1.9+s()*7)),v.life=.17+s()*.53,v.age=0,v.size=m*(.6+s()*.88),v.color.copy(g)}}return(d,p,x,g,m,b)=>{h.uniforms.height.value=g;let _=Ne(Ce[d.key].dust),v=Ne(16757034);if(!m){f(p,Math.min(10,Math.ceil(x*(d.boost?148:76))),.56,v,.124,3.4),b<.15&&(d.key==="snow"||d.key==="meadow"||d.key==="tide")&&f(p,Math.ceil(x*165),1.28,_,.16,4.96);for(let y of d.events)(y.type==="star"||y.type==="skim"||y.type==="ring")&&f(p.clone().add(Ot(0,.73,-.61)),y.type==="star"?12:47,.54,v,.193,8.7),(y.type==="hit"||y.type==="land")&&f(p,63,.64,y.type==="hit"?Ne(16726040):_,.262,10.7)}for(let y=0;y<680;y++){let M=r[y];y<360?((!M.life||M.z>p.z+2||M.z<p.z-83)&&(M.x=p.x+(s()-.5)*52,M.y=p.y-4+s()*22,M.z=p.z-(M.life?63+s()*18:s()*78),M.color.copy(_),M.size=.031+s()*.185,M.life=1),M.x+=.68*x*Math.sin(y+d.time),M.y+=x*(d.key==="rift"?4:d.key==="orbit"?.04:-1.63)):M.age<M.life&&(M.age+=x,M.x+=M.v.x*x,M.y+=M.v.y*x,M.z+=M.v.z*x,M.v.y-=x*10);let T=y<360?!m||y<83:M.age<M.life;l[3*y]=M.x,l[3*y+1]=M.y,l[3*y+2]=T?M.z:p.z+30,c.set([M.color.x,M.color.y,M.color.z,M.size*(1-M.age/(M.life||1))],4*y)}a.attributes.position.needsUpdate=!0,a.attributes.shine.needsUpdate=!0}}function uu(i,t){let e=Pg(i,t),n=Lg(i,t),s=Dg(i,t),r=new Ee(new Bn(3.66,4.71),t.shader(`
    uniform float strength;
    void main(){
      float t=length(tex-.5)*2.;
      gl_FragColor=vec4(.03,.05,.20,.67*strength*pow(max(0.,1.-t),1.85));
    }`,{transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2},{strength:{value:1}}));return i.add(r),{update(o,a,l,c,h,u,f,d,p){e.update(o),n(o,l,h,c),s(o,l,a,u,f,h);let x=o.key==="city"&&o.d%336>147&&o.d%336<282;r.visible=h<.98&&!x,r.position.fromArray($t(o,o.d,o.x,.104)),r.material.uniforms.strength.value=(1-h)*Gt(1-p*.19,0,1),r.rotation.set(-Math.PI/2+d,0,0),r.rotateY(.01)},dispose:()=>e.dispose()}}var hn=[-1,1],Ze=16758350,He=1515835,ar=12338729,_a=544862,va=16771213;function jc(i,t,e,n,s,r=!1){let o=$t(t,e-2,n,s),a=$t(t,e+2,n,s);i.position.fromArray($t(t,e,n,s)),i.rotation.set((r?-1:1)*Math.atan2(a[1]-o[1],4),-Math.atan2(a[0]-o[0],4)+(r?Math.PI:0),0,"YXZ")}function fu(i,t){let e=new ee,n=new Et,s=new Et;n.box([0,1.55,0],[4.28,.57,13],He),n.box([0,1.77,0],[4.46,.24,13.2],ar),n.box([0,1.92,0],[4.51,.128,13.27],Ze);for(let l of hn){for(let c of[-4.8,-2.4,2.4,4.8]){let h=l*1.91;n.rod([h-.25,.99,c],[h+.25,.99,c],1.01,1.01,He,14),n.rod([h,.99,c],[h+l*.28,.99,c],.881,.881,ar,14),n.rod([h,.99,c],[h+l*.327,.99,c],.39,.39,Ze)}n.box([l*2.29,.72,0],[.11,.18,9.85],Ze),s.box([l*1.69,1.37,6.53],[.54,.42,.11],va)}let r=t?-2:6.3,o=(r-6.3)/2,a=r+6.3;n.box([0,3.54,o],[4.12,3.31,a],t?ar:_a),n.box([0,4.033,o],[4.17,1.72,a+.028],Ze),n.box([0,5.31,o],[4.57,.23,a+.33],He),n.rod([0,5.26,o-a*.5],[0,5.26,o+a*.5],1.38,1.38,_a,16);for(let l of hn){for(let c=-5.28;c<r;c+=2.06)n.box([l*2.103,4.07,c],[.064,1.53,1.83],He),s.box([l*2.141,4.07,c],[.041,1.27,1.55],va),n.box([l*2.18,4.07,c],[.08,1.35,.092],_a);for(let c of[r+.045,-6.34])s.box([l*1.071,4.12,c],[1.41,1.27,.065],va)}if(t){n.rod([0,3.36,-2.05],[0,3.36,6.27],1.64,1.64,_a,24);for(let l of[-1.91,.16,2.23,4.29,6.11])n.rod([0,3.36,l],[0,3.36,l+.137],1.69,1.69,Ze,24);n.rod([0,3.36,6.23],[0,3.36,6.58],1.56,1.43,He,24),n.ring([0,3.36,6.59],1.22,.093,Ze),n.rod([0,3.36,6.52],[0,3.36,6.714],.57,.61,Ze,12),s.ball([0,3.36,6.711],[.49,.49,.21],16775084),n.ball([0,4.71,.39],[.71,1.4,.71],Ze),n.rod([0,4.74,4.39],[0,6.79,4.39],.69,.557,He,14),n.rod([0,6.58,4.39],[0,7.46,4.39],.543,1.071,ar,14),n.rod([0,7.46,4.39],[0,7.61,4.39],1.13,1.13,Ze,14);for(let l=-5;l<=5;l++)n.rod([l*.347,1.67,6.574],[l*.42,.46,7.54],.081,.11,ar,5);for(let l of hn)n.rod([l*1.69,3.51,-2],[l*1.69,3.51,6.4],.126,.126,Ze)}return n.attach(e,i.porcelain),s.attach(e,i.clear),e}function*Ug({group:i,paint:t,run:e,base:n,stone:s,glow:r}){for(let h of hn)for(let u=0;u<336;u+=3){u%84===0&&(yield);let f=n+u,d=h*11.51,p=(g,m,b=0)=>$t(e,f+b,d+g,-3.7+m),x=(g,m,b,_)=>{s.face([p(g-m,b),p(g+m,b),p(g+m,b,3),p(g-m,b,3)],_)};x(0,2.78,-.32,5978431);for(let g=0;g<3;g++)s.face([p(-2.47,-.183,g),p(2.47,-.183,g),p(2.47,-.183,g+.477),p(-2.47,-.183,g+.477)],10246192);for(let g of hn)x(g*1.93,.161,0,Ze),s.face([p(g*2.78,-.33),p(g*2.78,-2.1),p(g*2.78,-2.1,3),p(g*2.78,-.33,3)],4796731),u%18===0&&s.box(p(g*1.32,-10),[.69,17,.96],5648441)}yield;let a=fu(t,!0);yield;let l=fu(t,!1),c=hn.map((h,u)=>{let f=Array.from({length:6},(b,_)=>(_?l:a).clone());i.add(...f);let d=new ee;i.add(d);let p=t.steam??(t.steam=t.shader(`
      void main(){
        vec2 uv=tex-.5;
        float eddy=grit(world.xy*.146+uv*.52-vec2(clock*.013,clock*.126));
        float opacity=1.-smoothstep(.18,.49,length(uv)+(eddy-.43)*.48);
        gl_FragColor=vec4(haze(mix(mist,vec3(.941,.862,.807),eddy)),opacity*.68);
      }`,{transparent:!0,depthWrite:!1})),x=new Et;x.face([[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]],16777215);let g=x.mesh(p),m=Array.from({length:10},()=>g.clone());return d.add(...m),(b,_)=>{let v=u?184+b*.21:193-b*.62;for(let y=0;y<f.length;y++){let M=v+(u?-1:1)*y*13.7,T=f[y];T.visible=M>0&&M<331&&M-b>-14&&M-b<169,T.visible&&jc(T,e,n+M,h*11.51,-3.68,!!u)}if(d.visible=v-b>-43&&v-b<140,d.visible)for(let y=0;y<m.length;y++){let M=(y*.1+_*.66)%1,T=n+v+(u?1:-1)*(4.4-M*22),R=$t(e,T,h*11.51+Math.sin(M*6)*1.17,4.12+M*10.2);m[y].position.fromArray(R),m[y].scale.setScalar((3.32+15*M)*(1-Ft(.64,1,M)))}}});for(let h=3;h<69;h+=12)for(let u of hn){let[f,d,p]=$t(e,n+h,u*5.61),x=1.17+h%7*.37;s.box([f,d+x*.5-.37,p],[1.19,x+1,1.42],12144178),s.box([f,d+x+.02,p],[1.48,.36,1.72],6043443),r.box([f,d+x-.49,p+.732],[.76,.42,.081],va)}for(let h=74;h<=174;h+=5){let u=n+h;for(let f of hn){let d=(p,x)=>$t(e,u+x,p*f,.069);for(let p of[1.77,4.1])s.face([d(p-.097,0),d(p+.097,0),d(p+.097,5),d(p-.097,5)],Ze)}}return h=>{for(let u of c)u(h.d-n,h.time)}}function Ng(i,t){let e=new ee,n=new Et,s=new Et,r=new Et,o=13752554;function a(c,h){for(let f=0;f<h.length;f++){let[d,p,x,g,m]=h[f];for(let b=0;b<16;b++){let _=b*ce/16,v=Math.cos(_),y=Math.sin(_),M=C=>Math.abs(C)<.001?0:Math.sign(C)*Math.pow(Math.abs(C),.307),T=Math.sign(v)*Math.pow(Math.abs(v),2.3),R=Math.sign(y)*Math.pow(Math.abs(y),2.3),S=f===0?-.5:f===h.length-1?.99:f===h.length-2?.45:.09,w=c.count;if(c.point(p*M(v),d,x+g*M(y),m,0,0,T,S,R),f){let C=b===0?w+16-1:w-1;c.quad(C-16,w-16,w,C)}}}}a(n,[[.271,.966,0,2.119,He],[.389,1.065,0,2.223,He],[.429,1.076,0,2.266,o],[.47,1.079,0,2.261,ge(t,.61)],[.571,1.121,0,2.297,t],[.876,1.13,0,2.296,t],[.968,1.115,0,2.251,ge(t,.89)],[1.034,1.071,-.021,2.203,t],[1.107,1.031,-.018,1.722,t],[1.15,.127,-.01,.121,t]]),a(r,[[1.073,1.029,.136,1.624,1517384],[1.219,1.016,.146,1.53,2048612],[1.617,.94,.17,1.132,3164021],[1.66,.915,.161,1.05,5736098]]),a(n,[[1.603,.959,.17,1.146,3679826],[1.646,.944,.17,1.136,o],[1.694,.941,.159,1.079,t],[1.743,.87,.157,1.022,t],[1.784,.691,.146,.929,t],[1.79,.082,.13,.11,t]]);for(let c of hn){for(let h of[-1.416,1.411]){let u=c*1.143;n.rod([u*.775,.391,h],[u,.391,h],.402,.402,1052193,12),n.rod([u,.391,h],[u*1.018,.391,h],.276,.276,o,12),n.rod([u*1.018,.391,h],[u*1.019,.391,h],.183,.183,He,10),s.rod([u*1.019,.391,h],[u*1.024,.391,h],.069,.069,9238271,8)}n.rod([c*.892,1.648,-.839],[c*.993,1.061,-1.324],.043,.067,t,5),n.rod([c*.913,1.648,1.19],[c*.993,1.064,1.609],.058,.143,t,5),n.rod([c*.952,1.651,0],[c*1.044,1.046,0],.057,.07,He,4),n.box([c*1.121,.805,.142],[.017,.029,3.72],o),n.ball([c*1.113,1.225,-.994],[.235,.093,.15],t),n.box([c*.694,.76,2.213],[.72,.198,.165],He);for(let h=0;h<3;h++)s.box([c*(.476+h*.177),.747,2.31-h*.012],[.135,.129,.066],h===2?16750884:16720428);n.box([c*.736,.779,-2.215],[.618,.255,.22],He),s.box([c*.748,.816,-2.326],[.553,.106,.039],10550015),n.box([c*.857,1.75,.169],[.036,.029,1.723],o)}n.box([0,.683,2.303],[.516,.217,.057],3486547),s.box([0,.692,2.339],[.43,.166,.032],16765850),n.box([0,.604,-2.275],[.96,.3,.124],He);for(let c of[-2.35,2.35])s.box([0,.496,c],[1.6,.028,.032],16749639);let l=i.autoGlass??(i.autoGlass=i.shader(`
    void main(){
      vec3 reflection=distant()*vec3(.52,.65,.86);
      float glint=.46+.34*sin(world.x*.67-world.z*.081+N.y*5.2);
      vec3 c=mix(ink,reflection,.44+glint*.44)+vec3(.1,.168,.252)*glint;
      gl_FragColor=vec4(haze(c),1.);
    }`));return n.attach(e,i.porcelain),s.attach(e,i.clear),r.attach(e,l),e}function*Fg({run:i,base:t,group:e,paint:n,stone:s,glow:r}){let o=[];for(let h of[16726585,16755999,3964125,5961195,15627946])o.push(Ng(n,h)),yield;let a=[];for(let h of hn){for(let u=0;u<11;u++){let f=o[(u+(h>0?0:3))%5].clone();e.add(f),f.scale.setScalar(1.64),a.push({side:h,obj:f,x:h*(u%2?10.04:13.14),start:u*36.461+(h>0?-87:38)})}for(let u=0;u<336;u+=21){let[f,d,p]=$t(i,t+u,h*15.2,-2.4);s.box([f,d+3.6,p],[.23,9.1,.231],5470356),s.rod([f,d+8,p],[f-h*3,d+9,p],.18,.11,8624837,5),r.box([f-h*3,d+8.94,p],[1.46,.211,.61],16756600)}}let l=[1,0,3].map(h=>{let u=o[h].clone();return u.scale.set(4.68,3.09,4.97),e.add(u),u}),c=[194,220,245].map(h=>{let u=i.items.find(f=>f.type==="star"&&Math.abs(f.d-t-h)<=6);return{s:h,x:(u?.x??0)*.54}});for(let h=0;h<22;h++){let u=t+107+h*1.447;for(let f of hn){let d=$t(i,u,f*6.4,-.13),p=$t(i,u+1.49,f*6.4,-.13);s.face([d,p,[p[0],p[1]-.67,p[2]],[d[0],d[1]-.67,d[2]]],12352399)}}return h=>{let u=h.d-t;for(let{side:f,obj:d,x:p,start:x}of a){let g=x+u*(f>0?.47:-.392);if(d.visible=g-u>-9&&g-u<144&&g>=4&&g<=332,d.visible){let m=rr(g);jc(d,i,t+g,p,m-.019,f<0)}}for(let f=0;f<l.length;f++){let d=l[f],p=c[f],x=t+p.s+(u-p.s)*.124;d.visible=u>32&&u<269,d.visible&&jc(d,i,x,p.x,-5.675)}}}function Og({group:i,run:t,base:e,paint:n,art:s}){let r=new Et,o=16306586,a=10306091,l=1520724;r.rod([0,0,-9.2],[0,0,3],.824,2,o,21),r.rod([0,0,2],[0,0,5.73],2.06,1.62,o,21),r.rod([0,0,5.53],[0,0,6.07],1.7,1.48,a,21),r.rod([0,0,6.04],[0,0,6.51],1.48,1.32,He,21),r.ball([0,1.46,2.61],[1.55,1.348,2.141],l),r.ball([0,1.798,2.25],[1.61,1.087,1.09],a),r.ball([0,0,6.67],[.67,.67,.68],Ze);for(let u of hn){r.rod([0,.093,6.72],[u*2.51,u*2.972,6.94],.191,.367,He,7),r.rod([u*2.31,u*2.81,6.94],[u*2.649,u*3.124,6.96],.399,.247,Ze,7),r.box([u*3.151,.1,-8.39],[6.28,.27,2.37],a,[0,u*.26,0]);let f=u>0?-.24:.146;r.box([u*5.22,.32,1.26],[10.28,.513,3.58],o,[0,u*.147,f]),r.box([u*8.61,.32+f*u*3.39,.76],[1.7,.58,3.63],a,[0,u*.147,f]);for(let d=0;d<5;d++){let p=.63-d*1.519;r.ball([u*(1.64+.099*p),.571,p],[.14,.393,.428],l)}}r.face([[0,0,-10],[0,4.84,-10],[0,5.08,-9.26],[0,0,-5.26]],a),r.box([0,3.426,-9.3],[.207,.38,1.77],o),r.rod([0,0,-6.25],[0,0,-5.48],1.217,1.299,a,21);let c=r.attach(i,n.stone),h=$t(t,e+289,-16,.55);c.position.fromArray(h),c.rotation.set(-.08,.95,-.28),c.scale.setScalar(1.39);for(let u=0;u<4;u++)s.put("foliage",3,h[0]-12+u*3,h[1]+2,e+294,14,12,u*.12)}function*du(i){if(i.key==="rail")return yield*Ug(i);if(i.key==="city")return yield*Fg(i);i.key==="meadow"&&Og(i)}var xn=[-1,1];function fs(i,t,e,n=18){let s=Ot(1,0,0);for(let r=0;r<t.length;r++){let[o,a,l,c,h]=t[r],u=t[Math.max(r-1,0)],f=t[Math.min(t.length-1,r+1)],d=Ot(...f).sub(Ot(...u)).normalize(),p=d.clone().cross(s).normalize();s=p.clone().cross(d).normalize();let x=(f[3]-u[3])/Math.max(.01,Ot(...f).distanceTo(Ot(...u)));for(let g=0;g<n;g++){let m=g*ce/n,b=Math.cos(m),_=Math.sin(m),v=Ot(o,a,l).addScaledVector(s,b*c).addScaledVector(p,_*h),y=s.clone().multiplyScalar(b).addScaledVector(p,_).addScaledVector(d,-x).normalize(),M=i.count;if(i.point(...v.toArray(),e(r,g,b,_),g/n,r/(t.length-1),...y.toArray()),r){let T=g===0?M+n-1:M-1;i.quad(T-n,M-n,M,T)}}}}function Qc(i,t,e,n,s,r){for(let o of xn)i.ball([o*t,e,n],[s*.631,s,s*1.08],3152675),i.ball([o*(t+s*.29),e,n-.01],[s*.634,s*.77,s*.85],r),i.ball([o*(t+s*.57),e,n-s*.19],[s*.462,s*.655,s*.523],1052969),i.ball([o*(t+s),e+s*.35,n-s*.27],[s*.12,s*.166,s*.166],16775150)}function*Bg({group:i,paint:t,base:e,run:n}){let s=new ee;i.add(s);let r=new Et;fs(r,[[0,1,-9,.03,.03],[0,1.51,-8.52,.8,.92],[0,1.54,-7.45,1.27,1.41],[0,1.16,-6.7,1.51,1.6],[0,.67,-5.63,1.91,1.73],[0,.2,-4.28,2.58,2.1],[0,0,-2.1,3.2,2.34],[0,0,.2,3.33,2.44],[0,.04,2.41,2.6,1.85],[0,.23,4.64,1.07,.95],[0,.3,6,.21,.32]],(a,l,c,h)=>a<5?Re(12683870,16775124,(h+1)*.49):Re(4596024,10048809,(h+1)*.5),26),Qc(r,1.22,1.89,-7.84,.24,16759880),fs(r,[[0,1.04,-10.1,.018,.012],[0,1.612,-9.92,.219,.32],[0,1.685,-9.37,.51,.52],[0,1.46,-8.34,.87,.69]],()=>15903286);for(let a=0;a<11;a++){let l=(a-5)/5;r.ball([l*1.76,.37,7.04-Math.abs(l)*.62],[.64,.19,3.87],a%2?16769189:16773068,[.049,l*.397,0])}for(let a=0;a<9;a++){a%3===0&&(yield);let l=a/9;for(let c=-5;c<=5;c++){let h=c/5,u=-4.39+l*7.78,f=2.85-.97*Math.abs(l-.58),d=h*f,p=2.22-.71*Math.abs(l-.61)-.94*h*h,x=Re(12018982,5841706,(a%2?.25:.35)+Math.abs(h)*.49);r.ball([d,p,u],[.39,.22,1.13],x,[.05+l*.199,.15*h,-.43*h])}}r.attach(s,t.porcelain);let o=[];for(let a of xn){yield;let l=new Et;for(let c=0;c<3;c++)for(let h=0;h<20;h++){let u=h/19,f=(1.68+u*(11.1-c*1.12))*a,d=f+a*(.78+5.41*u*u)*(1-.22*c),p=-3.1+Math.pow(u-.48,2)*4,x=p+(8.21-2.66*c)*(1-.22*u*u)+.29*Math.sin(h*6.7),g=1.14+.46*c+.21*Math.sin(u*4),m=g+.7*u*u-.56,_=ge(c===2?14451769:c===1?9193768:6566467,.86+.19*Math.cos(h*3)),v=[f,g+.149,p-.22],y=[d,m,x],M=[(f+d)*.5+a*.22,(g+m)*.5+.081,(p+x)*.5];for(let T of xn){let R=a*T*(.58+u*.29),S=[f+R,g,p],w=[M[0]+R,M[1]-.117,M[2]],C=[d+R*.67,m-.17,x-.71];l.face([v,M,w,S],[_,_,ge(_,.64),_],T*a>0),l.face([M,y,C,w],[_,c===0?3152430:16759126,ge(_,.77),_],T*a>0)}l.rod(M,y,.041,.003,c===0?9920849:16764027,4)}l.ball([a*6,.77,-1.18],[6.78,.912,2.37],9390629,[0,-a*.024,.046*a]),o.push(l.attach(s,t.porcelain))}return(a,l,c)=>{let h=a.d-e;if(s.visible=h>-70&&h<308,!s.visible)return;let u=Hc(h),f=32*(1-Ft(20,131,h))+Ft(198,302,h)*67,d=ae(n,a.d+f),p=Ft(198,302,h),x=(1-Ft(11,136,h))*21-p*32,g=Math.sin(a.time*1.21);s.position.set(d.x+x,d.y-2.52+u*.02+(1-u)*(-4.23+g*3+p*21),-a.d-f),s.rotation.y=.18+p*.58,s.rotation.z=(1-u)*(.17*g+.27*p);for(let m=0;m<2;m++)o[m].rotation.z=xn[m]*(.12+g*(c?.05:.16))*(1-u*.78)}}function zg({group:i,paint:t,base:e,run:n,rng:s,key:r}){let o=new Et,l=r==="tide"||r==="falls"?16775407:3355726;o.ball([0,0,0],[.131,.136,.514],l),o.rod([0,.066,-.36],[0,.02,-.737],.1,.002,16764491,5),o.face([[0,0,.123],[-.22,.092,.71],[.22,.092,.71]],l);let c=new Et;c.face([[0,0,-.24],[.38,.22,-.34],[1.31,.14,.231],[.54,.189,.152],[0,0,.177]],[l,l,5259352,l,l]);let h=new ee;o.attach(h,t.porcelain);let u=c.attach(h,t.porcelain),f=u.clone();f.scale.x=-1,h.add(f);let d=r==="cloud"?21:10,p=[];for(let x=0;x<d;x++){let g=h.clone();g.scale.setScalar(.48+s()*.826);let m=x%2===0?-1:1;p.push({bird:g,offset:(x+2)*1.637*m,phase:s()*ce,level:s()*3.5}),i.add(g)}return x=>{let g=x.d-e,m=e+(r==="tide"?112:r==="cloud"?51:68)+g*.657,b=ae(n,m);for(let _=0;_<d;_++){let{bird:v,phase:y,offset:M,level:T}=p[_],R=m-Math.abs(M)*.57;if(v.visible=R-x.d>-4&&R-x.d<152,!v.visible)continue;let S=x.time+y;v.position.set(b.x+M+Math.sin(g*.017)*3.3,b.y+T+Math.cos(S*.841)*1.13+3.24,-R),v.rotation.set(.064,Math.sin(g*.021+y*.31)*.42,.203*Math.sin(S));let w=.217+.51*Math.cos(S*4.66);v.children[1].rotation.z=w,v.children[2].rotation.z=-w}}}function pu({group:i,run:t,base:e,paint:n},s,r,o){let a=new ee;i.add(a);let l=new Et,c=new Et,h=(d,p,x,g)=>g<-.56?13876079:Re(2316373,6199661,(g+1)*.42+Math.sin(d*4+p*3.25)*.118);fs(l,[[0,3.2,-3.11,.24,.29],[0,3.31,-2.44,1.41,1.66],[0,3.16,-.51,1.88,2.074],[0,3.24,1.1,1.91,1.95],[0,3.24,2.45,1.51,1.4],[0,3.38,3.98,.92,.85],[0,3.29,6.14,.45,.41],[0,3.01,9,.204,.192],[0,3.72,11.3,.031,.032]],h);for(let d of xn)for(let p of xn){let x=d*1.844,g=d===p?.49:-.24;l.ball([p*1.11,2.85,x],[.83,1.33,.888],4355930),l.rod([p*1.11,3.01,x],[p*1.125,1.06,x+g],.77,.441,4550483,12),l.rod([p*1.125,1.16,x+g],[p*1.15,.17,x+g*.71],.443,.491,4021066,12),l.ball([p*1.15,.219,x+g*.71],[.513,.23,.556],3957073);for(let m=-1;m<=1;m++)l.ball([p*1.15+m*.19,.181,x+g*.71-.45],[.112,.154,.212],15517044)}l.attach(a,n.stone),fs(c,[[0,8.26,-4.36,.017,.041],[0,8.37,-4.12,.349,.231],[0,8.41,-3.72,.377,.271],[0,8.59,-3.23,.546,.567],[0,8.53,-2.78,.484,.494],[0,8.14,-2.58,.358,.38],[0,7.53,-2.52,.37,.385],[0,5.76,-2.1,.432,.494],[0,3.94,-1.82,.513,.56],[0,2.43,-1.43,.626,.63],[0,1.06,-.69,.924,.906],[0,0,0,1,1.15]],h),Qc(c,.542,8.66,-3.29,.118,16761924);for(let d of xn)c.ball([.24*d,8.462,-4.1],[.056,.05,.062],2569536),c.tube([[.25*d,8.277,-4.28],[.384*d,8.285,-3.85],[.45*d,8.319,-3.51]],.018,3096648,8);let u=c.attach(a,n.porcelain);u.position.set(0,3.11,-2.22);let f=$t(t,e+s,r*12.5,-.61);return a.position.fromArray(f),a.rotation.y=r*1.164,a.scale.setScalar(o),d=>{let p=d.time*.67+r;u.rotation.x=Math.sin(p)*.187-.18,u.rotation.z=Math.sin(p*.72)*.09}}function kg({group:i,run:t,base:e,paint:n}){let s=new ee,r=new Et;i.add(s);let o=16221979,a=16772549,l=3349033;fs(r,[[0,.891,-1.32,.13,.18],[0,.98,-1.05,.386,.46],[0,.926,-.646,.38,.487],[0,.88,.097,.277,.327],[0,.89,.63,.371,.416],[0,.91,.88,.167,.246]],(u,f,d,p)=>p<-.52?a:o),r.ball([0,1.156,-1.28],[.38,.363,.369],o);for(let u of xn){r.ball([u*.23,1.437,-1.187],[.134,.128,.086],l),r.ball([u*.101,1.107,-1.56],[.156,.141,.161],a),r.ball([u*.22,1.253,-1.53],[.041,.047,.042],l);for(let f=0;f<10;f++){let d=-.931+f*.172,p=.32+.07*Math.sin(f*1.053),x=[[u*.064,1.33,d],[u*p*.82,1.228,d+.021],[u*(p+.049),.95,d-.021],[u*(p+.038),.751,d+.12]];r.tube(x,.042,l,6,4)}for(let f=0;f<3;f++)r.rod([u*.338,1.27-f*.078,-1.44],[u*.399,1.39-f*.098,-1.269],.018,.034,l,4)}r.ball([0,1.19,-1.68],[.086,.051,.074],l),r.tube([[0,1,.73],[.163,1.34,1.1],[.38,1.26,1.65],[.501,1.49,1.92]],.078,o),r.ball([.501,1.49,1.92],[.096,.112,.107],l);let c=r.attach(s,n.porcelain),h=[];for(let u of xn)for(let f of xn){let d=new Et;d.ball([0,-.101,0],[.137,.344,.223],o),d.rod([0,-.319,0],[0,-.86,.18*f],.123,.083,o),d.ball([0,-.872,.18*f-.061],[.116,.09,.178],a);let p=d.attach(c,n.porcelain);p.position.set(u*.234,1.061,f*.67-.131),h.push(p)}return s.scale.setScalar(2.11),u=>{let f=u.d-e;if(s.visible=f>12&&f<272,!s.visible)return;let d=e+45+f*.8,p=u.time*10,x=$t(t,d,7.8+.91*Math.sin(f*.039),-.24);s.position.fromArray(x),c.position.y=.17*Math.sin(2*p),c.rotation.x=.113*Math.sin(p);for(let g=0;g<h.length;g++)h[g].rotation.x=.72*Math.cos(p+g*1.756)}}function Vg({group:i,run:t,base:e,paint:n}){let s=new ee,r=new Et;i.add(s),fs(r,[[0,.1,-8.6,.4,.52],[0,.18,-8.26,1.632,1.41],[0,0,-7.3,2.11,2.02],[0,0,-5.1,2.43,2.396],[0,0,-2.12,2.07,2.22],[0,0,1.628,1.42,1.398],[0,.412,4.084,.778,.72],[0,.913,6.69,.496,.331],[0,1.037,7.24,.251,.072]],(o,a,l,c)=>c<-.18?10738134:Re(555654,1196392,c),28),Qc(r,2.35,.018,-5.116,.174,3649511);for(let o of xn){r.ball([o*2.169,1.031,7.51],[2.73,.226,1.21],807007,[.16,-o*.5,.211*o]),r.ball([o*3.25,-.43,-1.13],[.845,.295,3.6],3638928,[.12,.62*o,0]);for(let a=0;a<7;a++)r.tube([[o*.39,-1,-8.4],[o*(.42+a*.233),-(1.95-a*.13),-7.25],[o*(.58+a*.285),-(2.47-a*.19),-5.01],[o*(.44+a*.27),-(2.21-a*.122),-2.05]],.041,5868953);for(let a=0;a<21;a++){let l=-5.8+a*.411;r.ball([o*(2-.091*l),.67+.322*Math.sin(a*3.4),l],[.087,.106,.133],12840945)}}return r.attach(s,n.porcelain),s.scale.setScalar(1.26),o=>{let a=o.d-e,l=e+106+a*.642,{x:c,y:h}=ae(t,l),u=Gt((a-102)/201,0,1);s.position.set(c-20+8*u,h-10+20*Math.sin(u*Math.PI),-l),s.rotation.set(1.01*Math.cos(u*Math.PI),.36,-.38-u*.86)}}function*mu(i){let t=[];return["snow","falls","cloud","tide"].includes(i.key)&&t.push(zg(i)),i.key==="cloud"&&t.push(yield*Bg(i)),i.key==="meadow"&&(t.push(pu(i,99,-1,1.22)),yield,t.push(pu(i,214,1,1.18)),yield,t.push(kg(i))),i.key==="tide"&&t.push(Vg(i)),t}function Hg({group:i,run:t,paint:e,base:n,stone:s,glow:r,rng:o}){let a=new Et,l=new Et,c=n+226,{x:h,y:u}=ae(t,c),f=9545677,d=15392989,p=2374508;for(let g of[13.72,15.8,19.22])a.ring([0,0,0],g,g===15.8?1.64:.21,d,[0,0,0],72),l.ring([0,0,1.11],g+.044,.086,6605311,[0,0,0],72);l.ring([0,0,1.6],15.8,.137,6414335,[0,0,0],72);for(let g=0;g<28;g++){let m=g*ce/28,b=(v,y=0,M=0)=>[v*Math.cos(m)-y*Math.sin(m),v*Math.sin(m)+y*Math.cos(m),M],_=[0,0,m];if(a.box(b(15.8),[4.4,1.41,3.9],g%2?f:p,_),a.rod(b(13),b(19.65),.361,.39,f,8),l.box(b(15.8,0,2.02),[2.54,.32,.11],g%4?5625599:16744542,_),g%7===0){a.rod(b(15.55),b(70),.94,.91,f);for(let v of[-1,1])for(let y=0;y<8;y++){let M=24+y*6,T=v*7;a.box(b(M,T),[5.69,11,.76],f,_),a.box(b(M,T,.45),[5.31,10.6,.19],1915272,_);for(let R=0;R<5;R++)l.box(b(M,T-4+R*2,.55),[5.27,.1,.032],5337789,_)}}}let x=new ee;i.add(x),a.attach(x,e.stone),l.attach(x,e.clear),x.position.set(h,u+1.68,-c);for(let g=0;g<73;g++){let m=n+o()*336,b=g%2?1:-1,{x:_,y:v}=ae(t,m),y=_+b*(12+o()*54),M=v+(o()-.45)*46,T=.45+o()*5;s.rock([y,M,-m],[T,T*(.71+o()*.6),T*1.2],g%2?6639209:8817074,[m,.54,T]),g%3===0&&s.rock([y+b*T*.45,M+.25*T,-m+.35*T],[T*.38,T*.96,T],g%2?8278119:6510977,[m,T,.46])}return g=>{x.rotation.z=.29+g.time*.118}}function Gg({group:i,run:t,base:e,paint:n,rng:s,key:r}){let o=r==="rift",a=[],l=n.plume??(n.plume=n.shader(`
    void main(){
      float u=tex.x*2.-1.,v=tex.y;
      float cloud=grit(vec2(u*.57,v*2.4-clock*.77));
      float edge=smoothstep(.19,.94,cloud*.58+.68*(1.-abs(u)));
      float a=pow(max(0.,1.-abs(u)),1.8)*(1.-v);
      vec3 c=ink*(edge+.13+smoothstep(.8,1.,1.-abs(u))*.386);
      gl_FragColor=vec4(c,a*(1.-smoothstep(71.,173.,range)));
    }`,{blending:Mi,transparent:!0,depthWrite:!1}));for(let c=0;c<(o?11:13);c++){let h=new Et,u=new Et,f=c%2?1:-1,d=!o&&c%3===0,p=d?9956863:16760171,x=o?.44+s()*.81:.51+s()*1.63,g=new ee;i.add(g),h.rock([0,0,0],[.86,.928,1],o?16744756:d?14020607:16767651,[0,s(),1.7]);for(let v=0;v<10;v++){let y=ce*v/10,M=[Math.cos(y)*.742,Math.sin(y)*.741,.637];h.rock(M,[.37,.37,.54],ge(o?8532811:6767457,.7+s()*.65),[v,1.6,-v])}h.attach(g,n.porcelain);for(let v=0;v<5;v++){let y=v/4,M=(o?4.4:20.2)*(.74+.51*s()),T=[(o?.69:1.03)*f*M,M*(.39+y*.56),-M*(.68+y*.48)],R=v===1?5:1.6,S=u.count;u.point(1.18,-1.04*f,0,16767650,0,0),u.point(-1.18,1.04*f,0,16775662,1,0),u.point(T[0]-R,T[1]+R*f,T[2],p,1,1),u.point(T[0]+R,T[1]-R*f,T[2],d?4553714:16731172,0,1),u.quad(S,S+1,S+2,S+3)}u.attach(g,l);let m=36+c*(o?29:23),b=e+m,_=ae(t,b);a.push({m:g,lead:m,d:b,frame:_,size:x,side:f,offset:9+s()*21,rise:s()*11})}return c=>{for(let{m:h,d:u,lead:f,frame:d,size:p,side:x,offset:g,rise:m}of a){let _=(c.d-e-f+23)/87,v=d.x+x*(g+Math.max(0,-_)*33),y=d.y+(o?-15+(m+11)*Math.sin(Math.PI*Gt(_+.32,0,1)):m-5-_*22);h.position.set(v,y,-u+_*(o?3:13)),h.scale.setScalar(p*(.82+.19*Math.sin(c.time*5+f))),h.visible=_>-1.45&&_<.61&&(!o||_>-.32)}}}function Wg({run:i,group:t,base:e,paint:n}){let s=new Et,r=new Et,o=e+336+9;for(let l=0;l<3;l++){let c=9+l*.677,h=l===1?16768380:16751680;s.ring([0,0,0],c,l===1?.083:.039,h,[0,0,0],96);for(let u=0;u<36;u++){let f=ce*u/36,d=Math.cos(f),p=Math.sin(f);if(l===1&&s.rod([d*(c-.286),p*(c-.286),0],[d*(c+.29),p*(c+.29),0],.041,.041,16768410,4),l===2&&u%3===0){let x=[d*c,p*c,0],g=(m,b)=>[m*d-p*b,m*p+d*b,0];for(let m of[-1,1])r.face([g(8.42,0),g(c,.428*m),x],[16762474,16762726,16777215]),r.face([x,g(c,.428*m),g(u%9===0?14.36:12.23,0)],[16777215,16760394,16767582])}}}let a=new ee;return s.attach(a,n.clear),r.attach(a,n.clear),a.position.set(0,1.15,-o),t.add(a),l=>{a.rotation.z=l.time*.13%ce}}function*Xg({run:i,group:t,base:e,paint:n,rng:s}){let r=n.funnel??(n.funnel=n.shader(`
    void main(){
      float u=tex.x,t=tex.y;
      vec2 st=vec2(u+t*2.4-clock*.063,t*3.52);
      float bulk=grit(st+vec2(clock*.037,t*.55));
      float eddies=grit(vec2(u*2.+t*3.68-clock*.178,bulk*.37+t*9.));
      float streaks=grit(vec2(u*3.+t*1.7-clock*.113,t*23.+bulk*.89));
      float veil=smoothstep(.25,.62,.47*bulk+.34*eddies+.23*streaks);
      float rim=abs(dot(normalize(N),normalize(E)));
      float lit=clamp(.43+.46*N.x+.62*(streaks-.33),0.,1.);
      vec3 c=mix(vec3(.229,.336,.635),vec3(1.,.914,.86),lit);
      c+=vec3(.2,.192,.152)*smoothstep(.44,.78,.61*streaks+.39*eddies);
      float alpha=(.07+.82*veil)*smoothstep(.021,.55,rim)*smoothstep(0.,.18,t)*(1.-smoothstep(.79,1.,t));
      gl_FragColor=vec4(haze(c),alpha*ink.r);
    }`,{transparent:!0,depthWrite:!1})),o=[],a;for(let[l,c]of[[99,-1],[219,1]]){let h=e+l,{x:u,y:f}=ae(i,h),d=new Et,p=new Et,x=(m,b,_)=>{let v=ce*m,y=(2.13+Math.pow(b,2.97)*31.72)*_,M=.67*Math.cos(b*19.54+v*3)+.31*Math.sin(b*59+v*5);return[(y+M)*Math.cos(v)+2.83*Math.sin(b*7.3),b*76-39,(y+M)*Math.sin(v)+1.72*Math.sin(b*11.6)]};if(!a)for(let m of[.82,1,1.31]){yield;for(let b=0;b<=70;b++)for(let _=0;_<=48;_++){let v=b/70,y=_/48,M=d.count;d.point(...x(y,v,m),m===1?16777215:m<1?13553358:10132122,y,v,Math.cos(y*ce),-.63*v*v,Math.sin(y*ce)),b&&_&&d.quad(M-50,M-49,M,M-1)}}yield;for(let m=0;m<236;m++){let b=.12+s()*.76,_=s(),v=1.1+.99*s(),y=x(_,b,v),M=x(_+.003,b+.009,v+.027),T=x(_+.007+s()*.05,b+.004,v);p.face([y,M,T],[10650301,m%4?16772043:15960864,14019839])}let g=new ee;t.add(g),a||(a=d.mesh(r)),g.add(a.clone()),p.attach(g,n.clear),g.position.set(u+c*24,f,-h),o.push(g)}return(l,c,h)=>o.forEach((u,f)=>{u.rotation.y+=c*(f?1.32:1.52)*(h?.25:1)})}function*gu(i){let t=yield*mu(i);yield;let e=yield*du(i);return e&&t.push(e),(i.key==="orbit"||i.key==="rift")&&t.push(Gg(i)),i.key==="orbit"&&(yield,t.push(Hg(i)),i.base+336>=i.run.length&&t.push(Wg(i))),i.key==="cloud"&&t.push(yield*Xg(i)),(...n)=>t.forEach(s=>s(...n))}function xu(i){let t=new ca({canvas:i,antialias:!0,alpha:!1,powerPreference:"high-performance"});t.setClearColor(2703449);let e=new Us,n=ru(),{camera:s}=n,r=jh(),o=ou(t),a=au(e,r,o),l=tu(r),c=lu(r),h=uu(e,r),u=nu(r,o);e.add(l.root);let f=0,d=0,p=1,x=1,g=0,m=0,b,_=new Map;function v(C,L){f=C,d=L,p=Math.min(devicePixelRatio||1,2,Math.sqrt(237e4/(f*d)))*x,s.aspect=f/d,s.updateProjectionMatrix(),t.setSize(Math.max(2,Math.round(f*p)),Math.max(2,Math.round(d*p)),!1)}function y(C){let L=_.get(C);L&&(L.tasks?.return(),qc(L.group),_.delete(C))}function*M(C,L){let D={key:ln(b,C),base:C*336,group:L,run:b,mat:u,paint:r,rng:En((C+1)*1477^b.seed),stone:new Et,glow:new Et,art:new ma(L,a.atlasMaterials)};yield*su(D),yield,yield*hu(D,c),yield;let z=yield*gu(D);return yield,D.art.finish(),D.stone.count&&D.stone.attach(L,r.stone),yield,D.glow.count&&D.glow.attach(L,r.clear),z}function T(C,L){if(C*336>=b.length)return;let B=_.get(C);if(!B){let D=new ee;B={group:D,tasks:M(C,D)},_.set(C,B)}if(B.tasks)do{let D=B.tasks.next();if(D.done){B.update=D.value,B.tasks=null,e.add(B.group);return}}while(--L>0)}async function R(C){await o.ready(C),a.bind()}function S(C){for(let L of _.keys())y(L);b=C,n.reset(),g=m=0,T(0,1/0)}function w(C,L){let{current:B,wing:D,jump:z,pos:H,rotation:K,slope:G,roll:et,landing:j,cameraYaw:dt,pitch:Lt,bank:Wt,boost:st}=n.track(b,C,L);B.s>25&&(y(b.index-1),T(b.index+1,B.s>=100?1/0:Math.ceil(20*C)));for(let ut of _.values())ut.update?.(b,C,L);if(l.root.position.copy(H),l.root.rotation.copy(K),l.pose(b,D,z,j,L),r.uniforms.viewport.value.set(i.width,i.height),a.update(b,s.aspect,dt,Lt,Wt,st),h.update(b,C,H,et,D,i.height,L,G,z),t.render(e,s),C>0&&C<.119&&b.time>1&&(m+=C,g++,g>=90)){let ut=x;m>3.42?x=Math.max(.68,x-.12):m<1.67&&(x=Math.min(1,x+.06)),ut!==x&&v(f,d),g=m=0}}return{prepare:R,start:S,resize:v,draw:w,stats(){let{render:C,memory:L}=t.info;return{calls:C.calls,triangles:C.triangles,geometries:L.geometries,textures:L.textures,landscapes:_.size,preparing:[..._.values()].some(B=>B.tasks),pixels:[i.width,i.height]}},dispose(){for(let C of _.keys())y(C);qc(e),o.clear(),h.dispose(),a.dispose(),r.dispose(),t.dispose()}}}function tl(i,t){let e=t*336,n=En(i.seed^Math.imul(t+1,2654435761)),s=n()<.5?-1:1,r=[0,s*2.4,s*(-2.4-n()*.9),s*(2.2+n()*.9),s*(-1.7-n()),s*1.2,0],o=[0,66,127,183,234,274,336],a=u=>{let f=o.findIndex(p=>p>=u);if(f<=0)return 0;let d=(u-o[f-1])/(o[f]-o[f-1]);return gn(r[f-1],r[f],d*d*(3-2*d))},l=[],c=i.route.hearts>0,h=c?Math.min(3,t+(i.route.id==="snowline"?0:1)):0;for(let u=32;u<307;u+=12)c&&Math.abs(u-274)<18||l.push({type:"star",x:a(u),d:e+u,r:1.35});for(let u of[127,...h>=2?[183]:[],234]){let f=a(u)-Math.sign(a(u))*(2.52+n()*.4);l.push({type:"shard",x:f,d:e+u,r:1.18+h*.055})}return c?l.push({type:"gate",x:a(274),d:e+274,r:2.1}):l.push({type:"ring",x:a(274),d:e+274,r:2.05}),l.sort((u,f)=>u.d-f.d)}function _u(i,t,{watch:e=!1,practice:n=!1,scene:s=0}={}){let r=ua(i);if(!r)throw Error("Unknown flight");if(!Number.isInteger(s)||s<0||s>=r.scenes.length||s>0&&(!n||i!=="dream"))throw Error("Invalid practice start");let o=s?{...r,scenes:r.scenes.slice(s)}:r,a={route:o,scene:s,seed:t>>>0,watch:e,practice:e||n,length:i==="endless"?1/0:o.scenes.length*336,status:"playing",reason:"",time:0,remainder:0,index:0,key:o.scenes[0],x:0,vx:0,d:0,speed:24,braking:!1,edge:0,hearts:o.hearts,boost:0,hit:0,stars:0,streak:0,bestStreak:0,points:0,rings:0,dodges:0,items:[],events:[],settled:!1};return a.items=tl(a,0),a.length>336&&a.items.push(...tl(a,1)),a}var ds=i=>Math.floor(i.d)+i.points;function Xn(i,t,e){i.events.push({type:t,value:e,x:i.x,d:i.d,time:i.time})}function vu(i){i.watch&&(i.watch=!1,Xn(i,"takeover"))}function el(i){return i.items.find(t=>t.type==="gate"&&!t.passed&&t.d-i.d<76&&t.d>=i.d)}function qg(i){let t=i.items.find(r=>r.d>i.d+6&&r.type!=="shard"),e=el(i),n=t?.x??0;return{steer:Gt((n-i.x-i.vx*.072)*.9,-1,1),throttle:e?-1:.2+.32*Math.sin(i.d*.022)}}function Ma(i,t){i.hit>0||(i.hit=1,i.streak=i.boost=0,i.speed=Math.max(13,i.speed*.56),i.route.hearts&&--i.hearts===0&&(i.status="failed",i.reason=t),Xn(i,"hit",t))}function Yg(i,t){let e=Math.abs(t.x-i.x);t.type==="star"?e<=t.r?(i.stars++,i.bestStreak=Math.max(i.bestStreak,++i.streak),i.points+=10+Math.min(i.streak,15)*2,Xn(i,"star",i.streak),i.streak%6===0&&(i.boost=2.05,Xn(i,"rush",i.streak))):i.streak=0:t.type==="shard"?e<t.r?Ma(i,"\u649E\u4E0A\u4E86\u8D64\u6676"):e<t.r+1.12&&(i.dodges++,i.points+=75,Xn(i,"skim")):t.type==="gate"&&e>t.r?Ma(i,"\u9519\u8FC7\u4E86\u91D1\u95E8"):t.type==="gate"&&i.speed>25?Ma(i,"\u901A\u8FC7\u91D1\u95E8\u65F6\u8D85\u8FC7 90 km/h"):e<=t.r&&(i.points+=120,i.rings++,i.boost=2,Xn(i,"ring"))}function Zg(i,t,e){let{steer:n=0,throttle:s=0}=i.watch?qg(i):t,r=ir[Ce[i.key].vehicle];i.time+=e,i.hit=Math.max(0,i.hit-e),i.boost=Math.max(0,i.boost-e);let a=r.wind*Math.sin(i.d*.049+i.seed%11)+Gt(n,-1,1)*r.lateral,l=i.hit>.45&&Math.abs(i.x)>5.1*.75;if(i.vx+=((l?-Math.sign(i.x)*8:a)-i.vx)*(1-Math.exp(-e*r.response)),i.x=Gt(i.x+i.vx*e,-5.1-.4,5.1+.4),Math.abs(i.x)>5.1?(i.edge+=e,i.edge>.47&&(Ma(i,"\u6ED1\u51FA\u4E86\u822A\u7EBF"),i.vx=-Math.sign(i.x)*7,i.edge=0)):i.edge=0,i.status!=="playing")return;let c=Gt(s,-1,1),h=30+(i.route.id==="endless"?Math.min(6,i.index*.35):0);i.braking=c<-.2;let u=c<0?gn(h,14,-c):h+c*13+Math.min(1,i.boost*2)*9;i.speed+=(u-i.speed)*(1-Math.exp(-e*(i.braking?5.2:i.hit?1.4:2.35)));let f=i.d;i.d=Math.min(i.length,i.d+i.speed*e);for(let d of i.items)if(!(d.passed||d.d>i.d)&&(d.passed=!0,Yg(i,d),i.status!=="playing"))return;if(i.d>=i.length){i.status="complete",Xn(i,"complete");return}f<336*(i.index+1)&&i.d>=336*(i.index+1)&&(i.index++,i.key=ln(i,i.index),i.items=i.items.filter(d=>!d.passed),(i.index+1)*336<i.length&&i.items.push(...tl(i,i.index+1)),Xn(i,"landscape",i.key)),Hn(i,f)>0&&Hn(i,i.d)===0&&Xn(i,"land")}function yu(i,t,e){if(i.events.length=0,!(i.status!=="playing"||!Number.isFinite(e)))for(i.remainder+=Gt(e,0,.12);i.remainder>=ha&&i.status==="playing";)Zg(i,t,ha),i.remainder-=ha}var cr=i=>Number.isSafeInteger(i)&&i>=0?i:0;function Jg(i,t=!1){let e=i??{},n=[],s={};for(let r of ci)r.id!=="endless"&&Array.isArray(e.completed)&&e.completed.includes(r.id)&&(!r.unlock||n.includes(r.unlock))&&n.push(r.id),s[r.id]=cr(e.records?.[r.id]);return{version:2,completed:n,records:s,bestDistance:cr(e.bestDistance),bestScore:cr(e.bestScore),runs:cr(e.runs),music:e.music!==!1,sound:e.sound!==!1,motion:e.motion===!0,tilt:e.tilt===!0,reduced:typeof e.reduced=="boolean"?e.reduced:t,seen:cr(e.seen),throttleTilt:e.throttleTilt!==!1}}var nl=(i,t)=>!t.unlock||i.completed.includes(t.unlock);function Mu(i,t){if(t.settled||t.practice||t.status==="playing"||!nl(i,t.route))return!1;t.settled=!0;let e=t.route.id;return i.runs++,i.bestDistance=Math.max(i.bestDistance,Math.floor(t.d)),i.bestScore=Math.max(i.bestScore,ds(t)),t.newRecord=ds(t)>i.records[e],i.records[e]=Math.max(i.records[e],ds(t)),t.status==="complete"&&e!=="endless"&&!i.completed.includes(e)&&i.completed.push(e),!0}function ba(i){return ci.find(t=>t.unlock===i.route.id)??(i.route.id==="wavecrest"?ua("endless"):null)}function $g(){return new Promise((i,t)=>{let e=indexedDB.open("skybound-odyssey",1),n=!1,s=setTimeout(()=>{n=!0,t(Error("\u5B58\u6863\u8BFB\u53D6\u8D85\u65F6"))},3e3);e.onupgradeneeded=()=>e.result.createObjectStore("saves"),e.onerror=()=>{clearTimeout(s),t(e.error)},e.onblocked=()=>{n=!0,clearTimeout(s),t(Error("\u8BF7\u5173\u95ED\u5176\u5B83\u7A97\u53E3\u518D\u8BFB\u53D6\u5B58\u6863"))},e.onsuccess=()=>{clearTimeout(s);let r=e.result;if(n)return r.close();r.onversionchange=()=>r.close(),i(r)}})}function bu(){let i;async function t(e,n,s){let r=await(i??(i=$g()));return new Promise((o,a)=>{let l=n!==void 0,c=r.transaction("saves",l?"readwrite":"readonly"),h=c.objectStore("saves"),u=h.get(e),f,d=!1;u.onsuccess=()=>{if(f=u.result??null,!!l){if(s!==void 0&&(f?.version??null)!==s){d=!0,c.abort();return}f={version:String(Number(f?.version??0)+1),value:n},h.put(f,e)}},c.oncomplete=()=>o(f),c.onabort=()=>a(d?Error("\u53E6\u4E00\u7A97\u53E3\u5DF2\u66F4\u65B0\u5B58\u6863"):c.error)})}return{storage:{async read(e){let n=await t(e);if(n!==null)return n;let s=JSON.parse(localStorage.getItem("skybound-odyssey:host:"+e)??"null");if(s===null)return null;if(!s.value||s.value.version!==1)throw Error("\u65E0\u6CD5\u8BC6\u522B\u65E7\u5B58\u6863");return{version:null,value:s.value}},write:t},close(){i?.then(e=>e.close(),()=>{})}}}async function Su(i,t,e){let n=null,s=!1,r=Promise.resolve(),o=()=>{s=!0,t("\u672C\u673A\u5B58\u6863\u4E0D\u53EF\u7528\uFF0C\u8FDB\u5EA6\u4EC5\u4FDD\u7559\u5230\u5173\u95ED\u9875\u9762")};try{if(n=await i.storage.read("progress"),n&&![1,2].includes(n.value?.version))throw Error("Unknown save")}catch{n=null,o()}let a=Jg(n?.value,e);function l(){let c=JSON.parse(JSON.stringify(a));return r=r.then(async()=>{s||(n=await i.storage.write("progress",c,n?.version??null))}).catch(o),r}return{progress:a,save:l,close:()=>r.then(()=>i.close?.())}}var qn=Math.PI/180;function Kg(i,t,e){let n=Math.sin(t*qn)*Math.cos(i*qn),s=Math.sin(i*qn),r=Math.cos(t*qn)*Math.cos(i*qn),o=Math.cos(e*qn),a=Math.sin(e*qn);return{roll:Math.asin(Gt(n*o+s*a,-1,1))/qn,pitch:Math.atan2(s*o-n*a,r)/qn}}function wu(i,t){let e=(i+540)%360-180;return Math.sign(e)*Gt((Math.abs(e)-2.2)/(t-2.2),0,1)}function jg(i,t){return{steer:wu(t.roll-i.roll,17),throttle:wu(i.pitch-t.pitch,19)}}function Qg(i,t,e,n){let s=(t-i.left)/i.width,r=(e-i.top)/i.height;return n?{x:r,y:1-s}:{x:s,y:r}}function Tu(i,t,e){function n(){let s=Math.max(innerWidth,1),r=Math.max(innerHeight,1),o=r>s,[a,l]=o?[r,s]:[s,r];i.dataset.rotated=String(o),i.dataset.tablet=String(a/l<1.67),i.style.width=a+"px",i.style.height=l+"px",i.style.setProperty("--u",Math.min(a/844,l/390)+"px"),t(a,l)}window.addEventListener("resize",n,{signal:e}),window.visualViewport?.addEventListener("resize",n,{signal:e}),screen.orientation?.addEventListener("change",n,{signal:e}),n()}function Eu(i,t,{active:e,takeOver:n,notice:s,changed:r,signal:o}){let a=i.querySelector("#surface"),l=new Set,c=new Map,h=(D,z,H)=>D.addEventListener(z,H,{signal:o}),u=D=>Qg(i.getBoundingClientRect(),D.clientX,D.clientY,i.dataset.rotated==="true"),f=new Set(["ArrowLeft","ArrowRight","KeyA","KeyD","KeyS","KeyW","ArrowDown","ArrowUp","Space"]);h(window,"keydown",D=>{!e()||!f.has(D.code)||D.altKey||D.ctrlKey||D.metaKey||(D.preventDefault(),D.repeat||(l.add(D.code),n()))}),h(window,"keyup",D=>l.delete(D.code)),h(a,"pointerdown",D=>{if(!e()||D.button!==0)return;D.preventDefault();let z=u(D);a.setPointerCapture(D.pointerId),c.set(D.pointerId,{origin:z,point:z}),n()}),h(a,"pointermove",D=>{let z=c.get(D.pointerId);z&&(z.point=u(D))});for(let D of["pointerup","pointercancel","lostpointercapture"])h(a,D,z=>c.delete(z.pointerId));let d=!1,p=!1,x=null,g=null,m=0,b=0,_,v=0,y={steer:0,throttle:0},M=()=>(screen.orientation?.angle??window.orientation??0)+(i.dataset.rotated==="true"?90:0);function T(){x=null,g=null,y.steer=y.throttle=0}function R(D){if(!p||!Number.isFinite(D.beta)||!Number.isFinite(D.gamma))return;let z=M();b!==z&&(b=z,T()),g=Kg(D.beta,D.gamma,b),m=performance.now(),x||(x=g,clearTimeout(_),d&&(d=!1,t.tilt=!0,r(),s("\u5DF2\u6821\u51C6 \xB7 \u5DE6\u53F3\u503E\u659C\u8F6C\u5411")))}function S(D){v++,clearTimeout(_),window.removeEventListener("deviceorientation",R),d=p=!1,T(),D&&(t.tilt=!1,r(),s(D))}async function w(){if(d||p)return;let D=++v;d=!0;try{let z=window.DeviceOrientationEvent;if(!z||!window.isSecureContext)return S("\u4F53\u611F\u9700\u652F\u6301\u4F20\u611F\u5668\u7684\u5B89\u5168\u9875\u9762\uFF0C\u4ECD\u53EF\u62D6\u52A8");let H=typeof z.requestPermission=="function"?await z.requestPermission():"granted";if(v!==D||o.aborted)return;if(H!=="granted")return S("\u672A\u53D6\u5F97\u4F53\u611F\u6743\u9650\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8");p=!0,T(),window.addEventListener("deviceorientation",R,{signal:o}),_=setTimeout(()=>{d&&S("\u672A\u6536\u5230\u4F53\u611F\u6570\u636E\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8")},2500)}catch{D===v&&S("\u65E0\u6CD5\u4F7F\u7528\u4F53\u611F\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8")}}function C(){l.clear();for(let D of c.keys())a.hasPointerCapture(D)&&a.releasePointerCapture(D);c.clear(),y.steer=y.throttle=0}h(window,"blur",C),o.addEventListener("abort",()=>{S(),C()},{once:!0});let L=(...D)=>Number(D.some(z=>l.has(z)));function B(D){let H=p&&x&&performance.now()-m<480&&M()===b?jg(x,g):{steer:0,throttle:0},K=1-Math.exp(-D*14);y.steer+=(H.steer-y.steer)*K,y.throttle+=(H.throttle-y.throttle)*K;let G=y.steer,et=t.throttleTilt?y.throttle:0;if(c.size){let j=0,dt=!1,Lt=0;for(let{origin:Wt,point:st}of c.values()){let ut=st.x-Wt.x,X=Wt.y-st.y;Math.abs(X)>.045&&(Lt=Gt(X*5,-1,1)),Math.abs(ut)>.018?(j+=Gt(ut*8,-1,1),dt=!0):Math.abs(X)<.045&&(Wt.x<.39||Wt.x>.61)&&(j+=Wt.x<.39?-1:1,dt=!0)}dt&&(G=Gt(j,-1,1)),Lt&&(et=Lt)}return l.size&&(G=L("ArrowRight","KeyD")-L("ArrowLeft","KeyA")||G,et=L("ArrowUp","KeyW")-L("ArrowDown","KeyS","Space")||et),{steer:G,throttle:et}}return{read:B,reset:C,calibrate:T,enable:w,stop:S,get ready(){return p&&!d},get pending(){return d}}}var Au=i=>440*Math.pow(2,(i-69)/12),Cu=[50,45,47,43,50,52,47,43,45,50],Ru=[0,7,9,12,14,19,21,24,26,28],tx=[[0,7,16,21],[0,7,14,19],[0,7,15,22],[0,7,16,21]];function ex(i){let t=(y,M)=>{let T=i.createGain();return T.gain.value=y,T.connect(M),T},e=i.createDynamicsCompressor();e.threshold.value=-17,e.ratio.value=4,e.connect(i.destination);let n=t(.79,e),s=t(.72,e);function r(y,M){if(!i.createStereoPanner)return y;let T=i.createStereoPanner();return T.pan.value=M,T.connect(y),T}let o=r(n,-.28),a=r(n,.31),l=[r(s,-.34),r(s,.34)],c=i.createDelay(2);c.delayTime.value=.368;let h=t(.28,c);c.connect(h),c.connect(t(.26,n));function u(y,M,T,R,S,w="sine",C=.012,L=0,B=!1){let D=i.createOscillator(),z=t(0,y);D.type=w,D.frequency.setValueAtTime(Au(T),M),L&&D.frequency.exponentialRampToValueAtTime(Au(T+L),M+S),z.gain.setValueAtTime(0,M),z.gain.linearRampToValueAtTime(R,M+C),z.gain.exponentialRampToValueAtTime(7e-5,M+S),D.connect(z),B&&z.connect(h),D.start(M),D.stop(M+S+.05)}let f=i.createBuffer(1,i.sampleRate*3,i.sampleRate),d=f.getChannelData(0),p=En(7602);for(let y=0;y<d.length;y++)d[y]=p()*2-1;function x(y,M,T,R){let S=i.createBufferSource(),w=i.createBiquadFilter(),C=t(T,y);return S.buffer=f,S.loop=!0,S.connect(w),w.connect(C),w.frequency.value=R,w.type="lowpass",w.Q.value=.45,S.start(M),{src:S,filter:w,volume:C}}let g=x(s,0,0,300);function m(y,M,T,R=850){let S=x(s,y,0,R);S.volume.gain.setValueAtTime(0,y),S.volume.gain.linearRampToValueAtTime(M,y+T*.19),S.volume.gain.exponentialRampToValueAtTime(1e-4,y+T),S.filter.frequency.setValueAtTime(R,y),S.filter.frequency.exponentialRampToValueAtTime(R*.24,y+T),S.src.stop(y+T+.03)}function b(y,M,T){g.volume.gain.setTargetAtTime(M===0?0:.017+.119*Gt((M-14)/37,0,1),y,.111),g.filter.frequency.setTargetAtTime(180+M*15+T*304,y,.17)}function _(y,M,T){let R=Math.floor(M/8)%4,S=M%8,w=Cu[T%10]+[0,-5,-3,-7][R],C=tx[R];if(!S){for(let z of C)u(n,y,w+z,.048,3.26,"sine",.43);u(n,y,w-12,.087,2.34,"triangle",.116)}if([0,3,5].includes(S)){let z=[[16,19,21],[19,16,14],[16,12,9],[7,9,14]],H=Cu[T%10]+z[R][S===0?0:S===3?1:2];u(a,y,H,.06,S===0?1.78:1.29,"triangle",.103,.06,!0),u(a,y,H+12,.014,.88,"sine",.19,-.05)}let L=[0,12,12,12,0,12,12,12][S],B=w+C[[0,1,2,1,1,2,3,1][S]]+L,D=T===6||T===8;(S!==7||T%2)&&u(o,y,B,.038+(S%4===0?.022:0),1.27,"sine",.013,0,!0),(M%16===5||M%16===10)&&T!==8&&u(n,y,B+12,.029,1.72,"sine",.21),D&&S%2===0&&u(n,y,42,.092,.33,"sine",.011,-20)}function v(y,M){switch(y.type){case"tap":u(s,M,78,.047,.156),u(s,M+.035,85,.039,.221);break;case"star":{let T=66+Ru[(y.value-1)%Ru.length],R=l[y.x<0?0:1];u(R,M,T,.041,.43),u(R,M,T+12,.011,.218);break}case"land":m(M,.38,.427,680),u(s,M,45,.129,.226,"sine",.011,-12);break;case"hit":m(M,.47,.53,1150),u(s,M,57,.103,.49,"triangle",.015,-24);break;case"skim":m(M,.29,.477,2450);break;case"ring":case"landscape":case"rush":case"complete":{let T=y.type==="complete",R=T||y.type==="landscape";if(m(M,.146,R?1.8:.56,1460),y.type==="landscape"){if(y.value==="rail"){for(let w of[68,73,77])u(l[0],M+1.12,w,.032,1.68,"sine",.12,-1.3,!0),u(l[0],M+1.79,w,.019,1.21,"sine",.12,-2.2,!0);m(M+1.16,.17,2.24,2290)}if(["tide","falls","cloud"].includes(y.value)&&(m(M+.57,.29,3.12,1827),m(M+4.44,.29,2.86,1143)),["rift","cloud","orbit"].includes(y.value)&&u(s,M+.36,41,.138,2.24,"sine",.23,-12),["meadow","bough"].includes(y.value))for(let w=0;w<4;w++)u(l[w%2],M+1.22+w*.15,91+w%2*3,.024,.226,"sine",.043,6)}(R?[62,69,74,78,81,86]:[76,81,88]).forEach((w,C)=>u(s,M+C*(R?.133:.077),w,R?.063:.033,R?1.68:.76));break}}}return{beat:_,travel:b,cue:v,set(y){n.gain.setTargetAtTime(y.music?.79:0,i.currentTime,.022),s.gain.setTargetAtTime(y.sound?.72:0,i.currentTime,.022)}}}function Iu(i){let t,e,n=0,s=0,r=0;function o(){if(!(!i.sound&&!i.music&&!t))try{t||(t=new AudioContext,e=ex(t),e.set(i)),t.state!=="running"&&t.resume().catch(()=>{})}catch{e=null}}return{awake:o,tap(){o(),e&&e.cue({type:"tap"},t.currentTime)},start(){o(),s=t?.currentTime??0,n=0,r=-1},update(){o(),e?.set(i)},step(a,l){if(!e)return;let c=t.currentTime;for(s<c-.1&&(s=c);s<c+.116;)e.beat(s,n++,Ri.indexOf(a.key)),s+=.298;r<c-.07&&(e.travel(c,a.speed,l),r=c);for(let h of a.events)e.cue(h,c)},finish(){e&&e.travel(t.currentTime,0,0)},pause(){t&&t.state==="running"&&t.suspend().catch(()=>{})},dispose(){t&&t.state!=="closed"&&t.close().catch(()=>{})}}}var gt=i=>document.getElementById(i),Cn=i=>Array.from(document.querySelectorAll(i));function lr(i){let t="http://www.w3.org/2000/svg",e=document.createElementNS(t,"svg");e.setAttribute("aria-hidden","true"),e.classList.add("ico");let n=document.createElementNS(t,"use");return n.setAttribute("href","#i-"+i),e.append(n),e}function Fe(i,t){i.textContent!==t&&(i.textContent=t)}function il(i,t=""){let e=document.createElement("span");return e.className=i,e.textContent=t,e}var nx=[[["tilt","\u503E\u659C\u8F6C\u5411","\u70B9\u4F53\u611F\u56FE\u6807\uFF0C\u81EA\u7136\u6A2A\u63E1\u624B\u673A\u3002\u5DE6\u53F3\u503E\u659C\u8F6C\u5411\uFF0C\u524D\u538B\u52A0\u901F\uFF0C\u540E\u4EF0\u51CF\u901F\u3002"],["drag","\u6ED1\u52A8\u63A7\u901F","\u62D6\u52A8\u6216\u6309\u4F4F\u753B\u9762\u4E24\u4FA7\u8F6C\u5411\u3002\u4E0A\u6ED1\u52A0\u901F\uFF0C\u4E0B\u6ED1\u51CF\u901F\u3002\u677E\u5F00\u6062\u590D\u5DE1\u822A\u3002"],["compass","\u8FFD\u7740\u661F\u5149\u8D70","\u9760\u8FD1\u661F\u5149\u81EA\u52A8\u6536\u96C6\u3002\u952E\u76D8\u7528\u65B9\u5411\u952E\u6216 WASD\uFF0C\u7A7A\u683C\u51CF\u901F\uFF0CEsc \u6682\u505C\u3002"]],[["compass","\u8FDE\u661F\u8FFD\u98CE","\u6BCF\u8FDE\u6536 6 \u9897\u661F\u5C31\u4F1A\u63D0\u901F\u3002\u64E6\u8FC7\u8D64\u6676\u80FD\u52A0\u5206\uFF0C\u649E\u4E0A\u4F1A\u51CF\u901F\u5E76\u4E2D\u65AD\u8FDE\u51FB\u3002"],["wind","\u987A\u98CE\u5C55\u7FFC","\u51FA\u5D16\u65F6\u6ED1\u677F\u81EA\u52A8\u5C55\u7FFC\u3002\u7A7A\u4E2D\u6709\u6A2A\u98CE\uFF0C\u843D\u4E0A\u6D6A\u5C16\u540E\u8981\u63D0\u65E9\u56DE\u6B63\u3002"],["calm","\u63A7\u5236\u8FB9\u754C","\u753B\u9762\u8FB9\u7F18\u53D8\u7EA2\u65F6\u5F80\u56DE\u8F6C\u3002\u65E0\u754C\u4E4B\u65C5\u5931\u8BEF\u4F1A\u81EA\u52A8\u56DE\u7A33\uFF0C\u53EF\u4EE5\u4E00\u8DEF\u6ED1\u5230\u7EC8\u70B9\u3002"]],[["map","\u822A\u7EBF\u6311\u6218","\u4F9D\u6B21\u5B8C\u6210\u4E09\u6761\u6311\u6218\u3002\u907F\u5F00\u8D64\u6676\uFF0C\u91D1\u95E8\u524D\u6536\u901F\u81F3 90 km/h \u4EE5\u5185\u518D\u7A7F\u8FC7\u3002"],["retry","\u518D\u8BD5\u4E00\u6B21","\u83F1\u5F62\u662F\u5269\u4F59\u673A\u4F1A\u3002\u649E\u51FB\u3001\u8D8A\u754C\u3001\u9519\u8FC7\u91D1\u95E8\u6216\u8D85\u901F\u4F1A\u6263\u9664\u4E00\u6B21\u3002\u91CD\u8BD5\u6CBF\u7528\u539F\u8DEF\u7EBF\u3002"],["film","\u89C2\u8D4F\u4E0E\u63A5\u7BA1","\u89C2\u8D4F\u4F1A\u81EA\u52A8\u98DE\u884C\u3002\u89E6\u6478\u6216\u6309\u65B9\u5411\u952E\u5373\u53EF\u63A5\u7BA1\uFF0C\u8FD9\u4E00\u7A0B\u4E0D\u8BB0\u6210\u7EE9\u3002"]]];function Pu(i,t){let e,n,s=()=>i.reduced;for(let _ of Cn("[data-icon]"))_.prepend(lr(_.dataset.icon));for(let _ of Cn(".specks"))for(let v=0;v<36;v++){let y=document.createElement("i");y.style.cssText="top:"+(v*73%93+6)+"%;left:"+(v*19%98+1)+"%;animation-delay:-"+v*.71%7+"s",_.append(y)}function r(_,v=2.7){clearTimeout(e),Fe(gt("notice"),_),gt("notice").hidden=!_,_&&(e=setTimeout(()=>{gt("notice").hidden=!0},v*1e3))}function o(){for(let v of Cn("[data-choice]"))v.setAttribute("role","switch"),v.setAttribute("aria-checked",String(i[v.dataset.choice]));let _=gt("tilt-home");_.setAttribute("aria-pressed",String(i.tilt)),_.setAttribute("aria-label",i.tilt?"\u5173\u95ED\u4F53\u611F":"\u5F00\u542F\u4F53\u611F"),_.title=i.tilt?"\u5173\u95ED\u4F53\u611F":"\u5F00\u542F\u4F53\u611F",Fe(_.querySelector(".label"),i.tilt?"\u4F53\u611F\u5DF2\u5F00":"\u5F00\u542F\u4F53\u611F"),gt("calibrate").disabled=!i.tilt,gt("game").dataset.reduced=String(s())}function a(_){let v=gt("tickets");v.replaceChildren();for(let y of ci.slice(1)){let M=document.createElement("button"),T=nl(i,y),R=i.records[y.id],S=ci.find(L=>L.id===y.unlock),w=document.createElement("strong"),C=document.createElement("small");w.textContent=y.name,M.className="ticket",M.dataset.locked=String(!T),M.dataset.route=y.id,M.style.setProperty("--view",'url("./art/vistas/'+y.cover+'.webp")'),M.style.setProperty("--pan",{snow:"18%",falls:"13%",rail:"10%",orbit:"14%"}[y.cover]),C.textContent=T?R?"\u6700\u4F73 "+R:y.id==="endless"?"\u65E0\u9650\u822A\u7A0B":y.scenes.length+" \u5883 \xB7 "+y.hearts+" \u6B21\u673A\u4F1A":"\u5148\u8FC7"+S.name,T||C.prepend(lr("lock")),M.append(w,C),M.addEventListener("click",()=>T?_(y.id):r("\u5B8C\u6210\u300C"+S.name+"\u300D\u540E\u5F00\u653E")),v.append(M)}}function l(_){gt("lessons").replaceChildren();for(let[v,y,M]of nx[_]){let T=document.createElement("div");T.className="lesson";let R=document.createElement("h2"),S=document.createElement("p");R.textContent=y,S.textContent=M;let w=_===0?il("tutorial-img "+v):v==="compass"?il("trinket lesson-star"):lr(v);T.append(w,R,S),gt("lessons").append(T)}for(let v of Cn("[data-page]"))v.setAttribute("aria-pressed",String(Number(v.dataset.page)===_))}for(let _ of Cn("[data-page]"))_.addEventListener("click",()=>l(Number(_.dataset.page)),{signal:t});let c=-1,h=-1,u=0,f=0;function d(_){_&&(clearTimeout(n),Fe(gt("effect"),_),gt("effect").classList.remove("show"),gt("effect").offsetWidth,gt("effect").classList.add("show"),n=setTimeout(()=>gt("effect").classList.remove("show"),990))}function p(_){c=h=-1,f=u=0,delete gt("tutorial").dataset.step,gt("effect").classList.remove("show"),gt("stops").replaceChildren();for(let v=0;v<=_.route.scenes.length;v++){let y=document.createElement("i");y.style.left=v/_.route.scenes.length*100+"%",gt("stops").append(y)}gt("tutorial").hidden=!0,Fe(gt("alert"),""),Fe(gt("mode"),_.watch?"\u89C2\u8D4F \xB7 \u8F7B\u89E6\u63A5\u7BA1":_.practice?"\u8BD5\u73A9 \xB7 \u4E0D\u8BB0\u6210\u7EE9":"")}function x(_,v){let y=0,M="";_.practice||(!(i.seen&1)&&_.time<5?(y=1,M=i.tilt?"\u5DE6\u53F3\u503E\u659C\uFF0C\u8DDF\u968F\u661F\u5149":"\u5DE6\u53F3\u62D6\u52A8\uFF0C\u8DDF\u968F\u661F\u5149",Math.abs(v.steer)>.13&&f++):!(i.seen&2)&&_.time>=5&&_.time<10?(y=2,M=i.tilt&&i.throttleTilt?"\u524D\u538B\u52A0\u901F\uFF0C\u540E\u4EF0\u51CF\u901F":"\u4E0A\u6ED1\u52A0\u901F\uFF0C\u4E0B\u6ED1\u51CF\u901F",Math.abs(v.throttle)>.16&&f++):!(i.seen&4)&&_.time>=10&&_.time<15?(y=4,M="\u8FDE\u6536 6 \u661F\u8FFD\u98CE\uFF0C\u907F\u5F00\u8D64\u6676"):!(i.seen&8)&&_.route.hearts&&_.time<6&&(y=8,M="\u91D1\u95E8\u524D\u51CF\u901F\u81F3 90 km/h \u4EE5\u5185"));let T=gt("tutorial");return T.hidden=!M,M&&(Fe(T.firstElementChild,M),T.dataset.step!==String(y)&&(T.dataset.step=String(y),f=0,u=_.time),f>6&&_.time-u>.95||_.time-u>3.75)?(f=0,y):0}let g=gt("speed").querySelector("b");function m(_,v){let y=gt("game");if(h!==_.hearts){h=_.hearts;let S=gt("hearts");S.replaceChildren();for(let w=0;w<_.route.hearts;w++){let C=document.createElement("i");w>=h&&(C.className="lost"),S.append(C)}S.setAttribute("aria-label","\u5269\u4F59\u673A\u4F1A "+h)}c!==_.index&&(c=_.index,Fe(gt("stage"),Ce[_.key].name),Array.from(gt("stops").children).forEach((S,w)=>S.classList.toggle("on",w<=c%_.route.scenes.length))),y.dataset.cinema=String(_.watch&&_.time>3.6);let M=gt("level");M.hidden=!i.tilt||_.watch,M.hidden||(M.firstElementChild.style.left=50+45*(v.steer||0)+"%");let T=_.status==="complete"?"100%":_.d%(_.route.scenes.length*336)/(_.route.scenes.length*336)*100+"%";gt("needle").style.left=T,gt("filled").style.width=T,y.dataset.distance=Math.floor(_.d),y.dataset.x=_.x.toFixed(2),y.style.setProperty("--rush",String(Math.max(0,Math.min(1,(_.speed-24)/23)))),y.dataset.edge=String(Math.abs(_.x)>4.49),Fe(gt("stars"),String(_.stars)),Fe(gt("distance"),Math.floor(_.d).toLocaleString("en-US")),Fe(gt("combo"),_.streak>=3?"\xD7"+_.streak:""),Fe(g,String(Math.round(_.speed*3.6)));let R=el(_);Fe(gt("alert"),_.edge>0?"\u5411\u4E2D\u95F4\u8F6C":R?_.speed>25?"\u51CF\u901F\u81F3 90 km/h":"\u5BF9\u51C6\u91D1\u95E8":"");for(let S of _.events){if(_.watch)break;S.type==="takeover"&&(Fe(gt("mode"),"\u81EA\u7531\u6ED1\u884C \xB7 \u4E0D\u8BB0\u6210\u7EE9"),d("\u5DF2\u63A5\u7BA1")),S.type==="rush"&&S.value<=18&&d("\u8FFD\u98CE \xD7"+S.value),S.type==="landscape"&&d(ir[Ce[S.value].vehicle].name),S.type==="hit"&&d(S.value),S.type==="ring"&&d("\u7A7F\u73AF +120"),S.type==="skim"&&d("\u64E6\u8EAB +75"),S.type==="star"&&!s()&&gt("stars").animate&&gt("stars").animate([{transform:"scale(1.2)",color:"#ffdc79"},{transform:"scale(1)"}],{duration:204})}return x(_,v)}function b(_){let v=_.status==="complete";gt("result-screen").classList.toggle("lost",!v),Fe(gt("ending"),v?_.route.id==="dream"?"\u98DE\u8D8A\u661F\u6D77":"\u822A\u7EBF\u5B8C\u6210":"\u6298\u7FFC\u60DC\u522B"),Fe(gt("reason"),v?_.practice?"\u89C2\u8D4F\u4E0E\u8BD5\u73A9\u4E0D\u8BA1\u5165\u7EAA\u5F55":(_.newRecord?"\u65B0\u7EAA\u5F55 ":"\u5F97\u5206 ")+ds(_)+"\u3000\u6700\u4F73\u8FDE\u661F "+_.bestStreak:_.reason);let y=Math.floor(_.time);gt("elapsed").replaceChildren(lr("time"),"\u7528\u65F6 "+Math.floor(y/60)+":"+String(y%60).padStart(2,"0")),gt("count").replaceChildren(il("spark"),"\u661F\u5149 "+_.stars),gt("travelled").replaceChildren(lr("peak"),"\u91CC\u7A0B "+Math.floor(_.d).toLocaleString("en-US")+" m"),gt("next").hidden=!v||!ba(_)||_.practice,gt("reroll").hidden=!gt("next").hidden||_.practice,Fe(gt("retry"),_.practice&&_.route.id==="dream"?"\u4EB2\u81EA\u6ED1\u884C":"\u518D\u98DE\u4E00\u6B21")}return t.addEventListener("abort",()=>{clearTimeout(e),clearTimeout(n)}),o(),{begin:p,settings:o,routes:a,guide:l,hud:m,result:b,notify:r}}var ix=()=>crypto.getRandomValues(new Uint32Array(1))[0],sx="skybound-odyssey";async function rx(i=bu()){let t=gt("game"),e="",n=new AbortController,{signal:s}=n,r=(st,ut,X)=>st.addEventListener(ut,X,{signal:s}),o="loading",a,l=0,c=0,h="home",u=!1,f,d,p,x=0,g=[],m=Cn("#game > section"),b=st=>{console.error(st),o="loading",t.dataset.screen="loading";for(let ut of m)ut.hidden=ut.id!=="loading-screen";gt("loading-label").textContent="\u672A\u80FD\u8F7D\u5165\u98DE\u884C\u573A\u666F\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u548C\u6D4F\u89C8\u5668\u7684 WebGL 2 \u652F\u6301",gt("reload").hidden=!1};r(gt("reload"),"click",()=>location.reload()),Tu(t,(st,ut)=>{d=st,p=ut,f?.resize(st,ut),a&&o==="pause"&&f.draw(0,!0)},s);let _="",v,y=await Su(i,st=>{_=st,v?.notify(st)},matchMedia("(prefers-reduced-motion: reduce)").matches),M=y.progress;v=Pu(M,s);let T=Iu(M),R=()=>({screen:o,stage:a?.key,route:a?.route.id,d:a?.d,x:a?.x,vx:a?.vx,speed:a?.speed,stars:a?.stars,streak:a?.streak,hearts:a?.hearts,status:a?.status,seed:a?.seed,practice:a?.practice,watch:a?.watch,progress:JSON.parse(JSON.stringify(M)),render:f?.stats()}),S=Eu(t,M,{active:()=>o==="play",signal:s,notice:v.notify,changed:()=>{v.settings(),y.save()},takeOver(){a?.watch&&(a.events.length=0,vu(a),M.tilt&&!S.ready&&S.enable(),v.hud(a,{}),a.events.length=0)}});function w(st){S.reset(),v.notify(""),o=st;let ut=o==="home"?"home":"playing";o!=="loading"&&e!==ut&&window.parent!==window&&location.origin!=="null"&&(e=ut,window.parent.postMessage({type:"small-games:display-state",gameId:sx,screen:ut},location.origin));for(let lt of m)lt.hidden=lt.id!==o+"-screen";t.dataset.screen=o,o==="routes"&&v.routes(lt=>D(lt)),o==="help"&&v.guide(0),o==="settings"&&v.settings(),o==="home"&&(h="home",a=void 0,t.dataset.edge="false",_&&v.notify(_));let J=gt(o+"-screen").querySelector("button:not([hidden]):not([disabled])");o==="play"?gt("surface").focus({preventScroll:!0}):o==="home"?gt("start-game").focus({preventScroll:!0}):J?.focus({preventScroll:!0})}function C(){if(o==="loading"){u=!0;return}o==="play"&&(cancelAnimationFrame(l),w("pause"),T.pause())}function L(){o!=="pause"||document.hidden||(w("play"),c=performance.now(),T.awake(),l=requestAnimationFrame(H))}function B(){x++,cancelAnimationFrame(l),T.pause(),w("home")}async function D(st="dream",ut={}){if(o==="loading"||o==="play"||s.aborted)return;let X=++x;u=!1,M.tilt&&!S.ready&&!ut.watch&&S.enable(),T.awake();let J=_u(st,ut.seed??ix(),ut);w("loading");try{if(await f.prepare(J.key),X!==x||s.aborted)return;a=J,f.start(a),v.begin(a),f.draw(0,M.reduced),v.hud(a,{}),w("play"),T.start(),c=performance.now(),l=requestAnimationFrame(H),(u||document.hidden)&&C()}catch(lt){b(lt)}}function z(){return D(a.route.id,{seed:a.seed,watch:a.watch,practice:a.practice,scene:a.scene})}function H(st){if(o!=="play"||s.aborted)return;let ut=Math.min(.1,Math.max(0,(st-c)/1e3));c=st;let X=S.read(ut);yu(a,X,ut),f.draw(ut,M.reduced),T.step(a,fa(a,a.d));let J=v.hud(a,X);if(J&&(M.seen|=J,y.save()),M.motion&&navigator.vibrate&&(a.events.some(lt=>lt.type==="hit")?navigator.vibrate(44):a.events.some(lt=>["land","rush","ring"].includes(lt.type))&&navigator.vibrate(16)),a.status!=="playing"){Mu(M,a)&&y.save(),T.finish(),v.result(a),w("result");return}l=requestAnimationFrame(H)}function K(st){h=o,w(st)}function G(){o==="settings"||o==="help"?w(h):o==="play"?C():o==="pause"?L():o!=="loading"&&B()}function et(){M.tilt||S.pending?S.stop("\u5DF2\u5207\u6362\u5230\u89E6\u5C4F\u63A7\u5236"):(v.notify("\u81EA\u7136\u6A2A\u63E1\u624B\u673A\uFF0C\u4FDD\u6301\u8212\u9002\u89D2\u5EA6"),S.enable())}let j=(st,ut)=>r(gt(st),"click",ut);j("start-game",()=>D()),j("routes-button",()=>w("routes")),j("tilt-home",et),j("watch",()=>D("dream",{watch:!0,seed:1049})),j("settings-button",()=>K("settings")),j("help-button",()=>K("help"));let dt=gt("pause-button");r(dt,"pointerup",st=>{st.pointerType!=="touch"||o!=="play"||dt.contains(document.elementFromPoint(st.clientX,st.clientY))&&C()}),j("pause-button",C),j("resume-game",L),j("pause-retry",z),j("next",()=>D(ba(a).id)),j("retry",()=>a.practice&&a.route.id==="dream"?D("dream",{seed:a.seed}):z()),j("reroll",()=>D(a.route.id)),j("calibrate",()=>{S.calibrate(),v.notify("\u4FDD\u6301\u5F53\u524D\u63E1\u59FF\uFF0C\u91C7\u96C6\u65B0\u7684\u4E2D\u5FC3\u4F4D\u7F6E")}),j("tutorial",()=>{M.seen=15,gt("tutorial").hidden=!0,y.save()}),j("relearn",()=>{M.seen=0,y.save(),v.notify("\u4E0B\u4E00\u6B21\u6ED1\u884C\u65F6\u4F1A\u91CD\u65B0\u63D0\u793A")});for(let st of Cn("[data-back]"))r(st,"click",G);for(let st of Cn("[data-go]"))r(st,"click",()=>st.dataset.go==="home"?B():K(st.dataset.go));for(let st of Cn("[data-choice]"))r(st,"click",()=>{let ut=st.dataset.choice;if(ut==="tilt"){et();return}M[ut]=!M[ut],v.settings(),y.save(),(ut==="sound"||ut==="music")&&(T.update(),M.sound&&T.tap(),h==="pause"&&T.pause()),ut==="motion"&&M.motion&&(navigator.vibrate?.(25)||v.notify("\u5F53\u524D\u8BBE\u5907\u4E0D\u652F\u6301\u632F\u52A8")),ut==="throttleTilt"&&!M.tilt&&v.notify("\u5F00\u542F\u4F53\u611F\u540E\u751F\u6548\uFF0C\u4ECD\u53EF\u4E0A\u4E0B\u62D6\u52A8\u8C03\u901F")});r(t,"click",st=>{st.target.closest("button")&&!["play","pause","loading"].includes(o)&&h!=="pause"&&T.tap()}),r(window,"pointerdown",()=>{t.dataset.keyboard="false"}),r(window,"keydown",st=>{st.key==="Tab"&&(t.dataset.keyboard="true"),!st.repeat&&(st.key==="Escape"?(st.preventDefault(),G()):st.key==="Enter"&&o==="home"&&document.activeElement===document.body&&D())}),r(window,"blur",C),r(document,"visibilitychange",()=>{document.hidden&&(C(),T.pause())});function Lt(){if(!s.aborted){x++,n.abort(),cancelAnimationFrame(l);for(let st of g)st();f?.dispose(),T.dispose(),y.close()}}r(window,"pagehide",st=>st.persisted?C():Lt()),r(gt("world"),"webglcontextlost",st=>{st.preventDefault(),C(),v.notify("\u56FE\u5F62\u670D\u52A1\u4E2D\u65AD\uFF0C\u6062\u590D\u540E\u53EF\u7EE7\u7EED")}),r(gt("world"),"webglcontextrestored",()=>{a&&f.draw(0,!0),v.notify("\u753B\u9762\u5DF2\u6062\u590D")});let Wt=window.SmallGamesDev;Wt?.isEnabled()&&(g.push(Wt.registerSnapshot(R)),g.push(Wt.registerActions(Ri.map((st,ut)=>({id:"fly-"+st,label:"\u8BD5\u73A9 \xB7 "+Ce[st].name,dismiss:!0,async run(){o==="play"&&C(),await D("dream",{practice:!0,seed:1049,scene:ut}),requestAnimationFrame(()=>{o==="play"&&!s.aborted&&gt("surface").focus({preventScroll:!0})})}})))));try{f=xu(gt("world")),f.resize(d,p),await f.prepare("snow"),s.aborted||w("home")}catch(st){b(st)}return{dispose:Lt}}rx();export{rx as mountSkybound};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
