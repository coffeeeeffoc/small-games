var wp=Object.defineProperty;var Ep=(n,t,e)=>t in n?wp(n,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[t]=e;var xs=(n,t,e)=>Ep(n,typeof t!="symbol"?t+"":t,e);var be=[{id:"fox",name:"\u8D64\u72D0",role:"\u4E91\u9014\u90AE\u4F7F",skill:"\u9010\u65E5",cost:24,cd:7,detail:"\u5FA1\u98CE\u51B2\u523A 1.4 \u79D2\uFF0C\u8D8A\u8FC7\u65AD\u5D16\u5E76\u7A7F\u900F\u8D64\u6676\u3002",bonus:{},price:0,level:1,icon:0},{id:"hare",name:"\u96EA\u5154",role:"\u971C\u6708\u821E\u8005",skill:"\u8E0F\u6708",cost:15,cd:5,detail:"\u501F\u6708\u5149\u518D\u6B21\u8DC3\u8D77\uFF0C\u7A7A\u4E2D\u4E5F\u80FD\u7528\u3002\u8DF3\u8DC3\u6D88\u8017\u66F4\u4F4E\u3002",bonus:{jumpCost:-5,airTime:.12},price:160,level:4,icon:15},{id:"deer",name:"\u7075\u9E7F",role:"\u68EE\u4E4B\u5B88\u671B",skill:"\u56DE\u6625",cost:22,cd:10,detail:"\u6062\u590D 32 \u70B9\u751F\u547D\uFF0C\u63A5\u4E0B\u6765 3 \u79D2\u62B5\u5FA1\u78B0\u649E\u3002\u4ECD\u987B\u8DF3\u8FC7\u65AD\u5D16\u3002",bonus:{health:20,regen:.75},price:320,level:8,icon:3},{id:"cat",name:"\u591C\u732B",role:"\u661F\u6CB3\u65C5\u4EBA",skill:"\u661F\u9690",cost:30,cd:9,detail:"\u5316\u4F5C\u661F\u5F71 2.2 \u79D2\uFF0C\u65E0\u89C6\u65AD\u5D16\u548C\u78B0\u649E\uFF0C\u5438\u5F15\u8FDC\u5904\u661F\u5149\u3002",bonus:{energy:15,magnet:.25},price:500,level:12,icon:14}],Fc=[{id:"bracer",slot:"\u62A4\u81C2",name:"\u7FE1\u7FE0\u62A4\u81C2",icon:7,price:60,detail:"\u5E38\u9A7B\u51CF\u4F24 10%\uFF0C\u649E\u4E0A\u8D64\u6676\u65F6\u518D\u51CF 8%\u3002"},{id:"helmet",slot:"\u5934\u76D4",name:"\u98DE\u7FBD\u5934\u76D4",icon:6,price:100,detail:"\u5E38\u9A7B\u51CF\u4F24 12%\uFF0C\u649E\u95E8\u6216\u843D\u77F3\u518D\u51CF 10%\u3002"},{id:"angel",slot:"\u5B88\u62A4",name:"\u5B88\u62A4\u5929\u4F7F",icon:8,price:260,detail:"\u6BCF\u5C40\u53EF\u4ECE\u5760\u843D\u6216\u81F4\u547D\u4F24\u4E2D\u590D\u6D3B\u4E00\u6B21\uFF0C\u6062\u590D\u4E00\u534A\u751F\u547D\u3002"}],tn=[{id:"heart",name:"\u7EA2\u83B2",stat:"health",gain:6,icon:9},{id:"spring",name:"\u9752\u6CC9",stat:"regen",gain:.4,icon:3},{id:"ocean",name:"\u6CA7\u6D77",stat:"energy",gain:7,icon:10},{id:"wind",name:"\u6D41\u98CE",stat:"recharge",gain:1.5,icon:15},{id:"moon",name:"\u5F26\u6708",stat:"cooldown",gain:.04,icon:14},{id:"sun",name:"\u671D\u9633",stat:"armor",gain:.025,icon:13}],Vn=["\u5FAE\u5149","\u6D41\u8424","\u661F\u8F89","\u6708\u534E","\u65E5\u5195"],mo=[{name:"\u4E58\u98CE",color:"#ff9362",nodes:[["\u8F7B\u8EAB","jumpCost",-2,15],["\u6276\u6447","airTime",.06,6],["\u7834\u6653","sprint",2,0],["\u9010\u5149","cooldown",.06,13]]},{name:"\u957F\u751F",color:"#83f2c1",nodes:[["\u751F\u673A","health",8,9],["\u65B0\u82BD","regen",.5,3],["\u53F6\u7532","armor",.03,7],["\u7075\u6CC9","healOnRing",5,10]]},{name:"\u661F\u6F9C",color:"#96cdff",nodes:[["\u6F6E\u6C50","energy",10,10],["\u56DE\u54CD","recharge",2,2],["\u5F15\u661F","magnet",.12,13],["\u591C\u822A","starEnergy",.5,14]]}],Qn=mo.flatMap((n,t)=>n.nodes.map(([e,i,s,r],o)=>({id:"t"+t+o,name:e,tree:t,tier:o,stat:i,gain:s,icon:r,max:3}))),sr={health:"\u751F\u547D\u4E0A\u9650",energy:"\u80FD\u91CF\u4E0A\u9650",regen:"\u6BCF\u79D2\u56DE\u8840",recharge:"\u6BCF\u79D2\u56DE\u80FD",armor:"\u57FA\u7840\u51CF\u4F24",jumpCost:"\u8D77\u8DF3\u6D88\u8017",airTime:"\u6EDE\u7A7A\u65F6\u95F4",cooldown:"\u6280\u80FD\u51B7\u5374\u7F29\u51CF",sprint:"\u51B2\u523A\u901F\u5EA6",magnet:"\u5438\u661F\u8303\u56F4",healOnRing:"\u7A7F\u73AF\u56DE\u8840",starEnergy:"\u62FE\u661F\u56DE\u80FD"};function Gi(n,t,e=!1){let i=["armor","cooldown"].includes(n);return sr[n]+" "+(e&&t>0?"+":"")+Number((t*(i?100:1)).toFixed(2))+(i?"%":n==="airTime"?" \u79D2":n==="sprint"?" m/s":n==="magnet"?" m":"")}var Tp=[["moonboard","\u76AE\u80A4","\u6708\u767D\u6D41\u91D1",70,14,"\u6ED1\u677F\u8986\u4E0A\u6708\u767D\u91C9\uFF0C\u8863\u6446\u53D8\u6210\u94F6\u84DD\u8272\u3002"],["portrait","\u5934\u50CF","\u7EEF\u72D0\u9762\u5177",30,0,"\u5C06\u4E2A\u4EBA\u540D\u7247\u5934\u50CF\u6362\u6210\u7EEF\u72D0\u9762\u5177\u3002"],["laurel","\u88C5\u9970","\u6708\u6842\u51A0",45,3,"\u5934\u50CF\u5916\u88C5\u9970\u91D1\u8272\u661F\u6842\u3002"],["tea-stickers","\u8868\u60C5","\u98CE\u94C3\u5BC4\u8BED",20,12,"\u4E03\u5929\u5185\u53EF\u5728\u5927\u5385\u548C\u79C1\u4FE1\u53D1\u9001\u4E09\u79CD\u4E91\u7AEF\u8868\u60C5\u3002",7],["chime","\u97F3\u6548","\u7389\u94C3\u6E05\u97F3",45,10,"\u62FE\u661F\u65F6\u54CD\u8D77\u66F4\u9AD8\u7684\u6E05\u4EAE\u94C3\u97F3\u3002"],["ice-spark","\u7279\u6548","\u6674\u96EA\u6D41\u8424",50,2,"\u6ED1\u884C\u65F6\u62D6\u51FA\u51B0\u84DD\u95EA\u5149\u3002"],["night","\u4E3B\u9898","\u661F\u6D77\u591C\u822A",90,14,"\u591C\u7A7A\u7B3C\u7F69\u9A7F\u7AD9\u4E0E\u9996\u9875\uFF0C\u63A7\u4EF6\u70B9\u4EAE\u6708\u7D2B\u8272\u3002"],["jade","\u4E3B\u9898","\u9752\u5C9A\u4ED9\u5883",90,3,"\u9A7F\u7AD9\u548C\u9996\u9875\u6362\u4E0A\u53E0\u7011\u4E0E\u677E\u77F3\u9752\u3002"],["slide","\u8F6C\u573A","\u98CE\u5377\u5165\u753B",35,15,"\u7FFB\u9875\u65F6\u4ECE\u53F3\u4FA7\u6ED1\u5165\u3002"],["dissolve","\u8F6C\u573A","\u4E91\u96FE\u6E10\u663E",25,8,"\u7FFB\u9875\u65F6\u8BA9\u65B0\u573A\u666F\u6E10\u6E10\u663E\u73B0\u3002"]].map(([n,t,e,i,s,r,o])=>({id:n,slot:t,name:e,price:i,icon:s,detail:r,days:o})),Hi=[...Fc,...be.slice(1).map(n=>({...n,slot:"\u82F1\u96C4"})),...tn.map(n=>({...n,slot:"\u788E\u7247",price:20,name:n.name+"\u788E\u7247",detail:"\u83B7\u5F97 2 \u679A\u5FAE\u5149\u788E\u7247\u3002"+Gi(n.stat,n.gain,!0)})),...Tp],kc=n=>Hi.find(t=>t.id===n),Vh=864e5;function ti(n){return new Date(n+8*36e5).toISOString().slice(0,10)}function Ap(n){return ti(n-(new Date(n+8*36e5).getUTCDay()+6)%7*Vh)}var _s=n=>(n-1)*(60+n*10);function In(n){let t=1;for(;t<40&&n.xp>=_s(t+1);)t++;return t}var rr=n=>Math.min(24,In(n)+1)-Qn.reduce((t,e)=>t+(n.talents[e.id]||0),0),zn=(n,t)=>n.id+"-"+t,or=n=>be.find(t=>t.id===n.equipped.\u82F1\u96C4)??be[0];function en(n,t,e){if(t==="fox")return!0;let i=kc(t);return!!i&&(n.owned.includes(t)||i.level&&In(n)>=i.level)&&(!i.days||n.expires[t]>e)}function go(n,t){return Object.fromEntries(Object.entries(n.equipped).filter(([e,i])=>kc(i)?.slot===e&&en(n,i,t)))}function ir(){return{plays:0,clears:0,stars:0,jumps:0,metres:0,skills:0,claims:[]}}function zi(){return{version:1,balance:60,games:0,xp:0,owned:[],equipped:{},expires:{},receipts:[],lastSign:"",lastDraw:"",paidSpins:0,recentDraws:[],fragments:{"heart-0":3,"wind-0":1},sockets:[],talents:{},daily:ir(),weekly:ir(),career:ir(),clears:[],best:{},lastDay:"",week:"",bonusDay:"",bonusCount:0}}var Bi=n=>Number.isSafeInteger(n)&&n>=0;function Gh(n){if(!n||n.version!==1)return zi();let t=zi();for(let e of["balance","games","xp","paidSpins","bonusCount"])Bi(n[e])&&(t[e]=n[e]);for(let e of["lastDay","lastSign","lastDraw","week","bonusDay"])typeof n[e]=="string"&&(t[e]=n[e]);for(let e of["owned","receipts","clears"])Array.isArray(n[e])&&(t[e]=[...new Set(n[e].filter(i=>typeof i=="string"))]);for(let[e,i]of Object.entries(n.best??{}))Bi(i)&&/^[a-z]+$/.test(e)&&(t.best[e]=i);Array.isArray(n.recentDraws)&&(t.recentDraws=n.recentDraws.filter(e=>e&&Bi(e.index)&&e.index<8).slice(0,12));for(let e of Hi)e.days&&Bi(n.expires?.[e.id])&&(t.expires[e.id]=n.expires[e.id]),e.slot!=="\u788E\u7247"&&n.equipped?.[e.slot]===e.id&&en(t,e.id,0)&&(t.equipped[e.slot]=e.id);t.fragments={};for(let e of tn)for(let i=0;i<Vn.length;i++){let s=zn(e,i),r=n.fragments?.[s];Bi(r)&&r&&(t.fragments[s]=r),r&&t.fragments[s]&&n.sockets?.includes?.(s)&&t.sockets.length<3&&!t.sockets.some(o=>o.startsWith(e.id+"-"))&&t.sockets.push(s)}for(let e of Qn){let i=n.talents?.[e.id];Bi(i)&&i&&i<=e.max&&i<=rr(t)&&ar(t,e)&&(t.talents[e.id]=i)}for(let e of["daily","weekly","career"]){for(let i of Object.keys(t[e]))Bi(n[e]?.[i])&&i!=="claims"&&(t[e][i]=n[e][i]);Array.isArray(n[e]?.claims)&&(t[e].claims=n[e].claims.filter(i=>Wi.some(s=>s.id===i)))}return t}function Pn(n=zi()){let t=or(n),e=In(n),i={hero:t.id,health:100+2*(e-1),energy:100+Math.floor(e/2),regen:1.5,recharge:16,armor:0,jumpCost:18,airTime:1.02,cooldown:0,sprint:13,magnet:0,healOnRing:0,starEnergy:0,bracer:!!n.equipped.\u62A4\u81C2,helmet:!!n.equipped.\u5934\u76D4,angel:!!n.equipped.\u5B88\u62A4};i.helmet&&(i.armor+=.12),i.bracer&&(i.armor+=.1);for(let[s,r]of Object.entries(t.bonus))i[s]+=r;for(let s of Qn)i[s.stat]+=(n.talents[s.id]||0)*s.gain;for(let s of n.sockets){let[r,o]=s.split("-"),a=tn.find(h=>h.id===r);i[a.stat]+=(1+Number(o))*a.gain}return i}function ar(n,t){return!t.tier||(n.talents["t"+t.tree+(t.tier-1)]||0)>0}var Wi=[["daily","\u521D\u6B21\u542F\u7A0B","plays",1,15,"heart-0"],["daily","\u8E0F\u8FC7\u4E91\u9699","jumps",4,25,"wind-0"],["daily","\u661F\u5149\u6EE1\u888B","stars",30,35,"moon-0"],["weekly","\u98CE\u7684\u8DB3\u8FF9","metres",3500,80,"ocean-1"],["weekly","\u661F\u8F89\u7EC7\u68A6","skills",15,80,"sun-1"],["weekly","\u7A7F\u8D8A\u7FA4\u5C71","clears",5,120,"spring-2"],["career","\u5C0F\u5C0F\u90AE\u4F7F","stars",10,30,"ocean-0"],["career","\u4E58\u98CE\u8005","jumps",50,100,"moon-1"],["career","\u5341\u5883\u8FC7\u5BA2","metres",1e4,180,"wind-2"],["career","\u68A6\u5883\u5F15\u8DEF\u4EBA","clears",30,350,"heart-3"]].map(([n,t,e,i,s,r])=>({id:n+"-"+e,period:n,name:t,stat:e,target:i,coins:s,fragment:r})),Vi=[["15 \u91D1\u5E01",11,21,15],["\u7EA2\u83B2 \xB7 \u5FAE\u5149",9,16,"heart-0"],["35 \u91D1\u5E01",11,14,35],["\u6D41\u98CE \xB7 \u6D41\u8424",15,9,"wind-1"],["20 \u91D1\u5E01",11,20,20],["\u5F26\u6708 \xB7 \u6D41\u8424",14,8,"moon-1"],["100 \u91D1\u5E01",11,5,100],["\u6CA7\u6D77 \xB7 \u661F\u8F89",10,7,"ocean-2"]].map(([n,t,e,i])=>({name:n,icon:t,percent:e,reward:i})),vs=30,cr=3;function lr(n,t){let e=ti(t),i=Ap(t);return n.lastDay>e?!1:(n.lastDay!==e&&(n.daily=ir(),n.lastDay=e),n.week!==i&&(n.weekly=ir(),n.week=i),!0)}function yi(n,t,e=1){typeof t=="number"?n.balance+=t:n.fragments[t]=(n.fragments[t]||0)+e}function ys(n){let[t,e]=n.split("-");return tn.find(i=>i.id===t)?.name+" \xB7 "+Vn[e]}function Hh(n,t,e){if(t.practice||t.status==="playing"||!t.clearedGaps||!lr(n,e))return null;let i=t.status==="complete",s=t.route.id,r=i&&!n.clears.includes(s);r&&n.clears.push(s),n.best[s]=Math.max(n.best[s]||0,Math.floor(t.d)+t.points);let o=Math.min(95,4+Math.floor(t.stars/5)+Math.floor(t.d/140))+(r?60:i?12:0),a=Math.min(380,10+Math.floor(t.stars/2)+Math.floor(t.d/22))+(i?65:0),h=In(n);n.xp+=a,n.balance+=o,n.games++;let c=In(n);for(let u=h+1;u<=c;u++)n.balance+=30,yi(n,zn(tn[(u-2)%tn.length],Math.min(3,Math.floor(u/6))));let l=zn(tn[t.seed%tn.length],Math.min(2,Math.floor(t.d/1500)));(t.stars>=8||i)&&yi(n,l);for(let u of["daily","weekly","career"]){let f=n[u];f.plays++,f.clears+=Number(i),f.stars+=t.stars,f.metres+=Math.floor(t.d),f.jumps+=t.jumps,f.skills+=t.skills}return{coins:o+(c-h)*30,xp:a,level:c,levelUp:c>h,first:r,bonusUntil:e+9e5,fragment:t.stars>=8||i?l:null}}function Wh(n,t){return lr(n,t)?(n.bonusDay!==n.lastDay&&(n.bonusCount=0,n.bonusDay=n.lastDay),n.bonusCount>=3?"\u4ECA\u65E5\u8865\u7ED9\u5DF2\u9886\u5B8C":(n.bonusCount++,n.balance+=20,yi(n,"spring-0"),"\u8865\u7ED9\u5230\u8D26 \xB7 20 \u91D1\u5E01\u548C\u9752\u6CC9\u788E\u7247")):"\u8BF7\u68C0\u67E5\u65E5\u671F"}function qh(n,t,e,i,s=Math.random){if(!lr(n,i))return"\u8BF7\u68C0\u67E5\u65E5\u671F";let r=n.lastDay;if(t==="sign")return n.lastSign===r?"\u4ECA\u5929\u5DF2\u7ECF\u7B7E\u8FC7\u5230\u4E86":(n.lastSign=r,n.balance+=30,yi(n,"spring-0"),"\u7B7E\u5230\u6210\u529F \xB7 30 \u91D1\u5E01\u548C\u9752\u6CC9\u788E\u7247");if(t==="task"){let a=Wi.find(c=>c.id===e);if(!a)return"\u6CA1\u6709\u8FD9\u9879\u59D4\u6258";let h=n[a.period];return h.claims.includes(e)?"\u5956\u52B1\u5DF2\u9886\u53D6":h[a.stat]<a.target?"\u8FD8\u672A\u8FBE\u6210":(h.claims.push(e),n.balance+=a.coins,yi(n,a.fragment),"\u83B7\u5F97 "+a.coins+" \u91D1\u5E01\u548C"+ys(a.fragment))}if(t==="draw"||t==="drawPaid"){let a=t==="drawPaid";if(a!==(n.lastDraw===r))return a?"\u5148\u7528\u514D\u8D39\u6B21\u6570":"\u4ECA\u5929\u5DF2\u7ECF\u8F6C\u8FC7\u4E86";if(a&&n.paidSpins>=cr)return"\u4ECA\u65E5\u6B21\u6570\u5DF2\u7528\u5B8C";if(a&&n.balance<vs)return"\u91D1\u5E01\u4E0D\u8DB3";let h=s()*100,c=Vi.findIndex(u=>(h-=u.percent)<0);if(c<0)return"\u8BF7\u91CD\u8BD5";let l=Vi[c];return a&&(n.balance-=vs),n.lastDraw=r,n.paidSpins=a?n.paidSpins+1:0,n.lastPrize={index:c,day:r,paid:a,coins:typeof l.reward=="number"?l.reward:0,id:typeof l.reward=="string"?l.reward:""},n.recentDraws=[n.lastPrize,...n.recentDraws].slice(0,12),yi(n,l.reward),"\u83B7\u5F97 "+l.name}if(t==="learn"){let a=Qn.find(h=>h.id===e);return!a||!ar(n,a)?"\u5148\u70B9\u4EAE\u76F8\u90BB\u7684\u524D\u7F6E\u661F\u70B9":n.talents[e]>=a.max?"\u5DF2\u5347\u6EE1":rr(n)?(n.talents[e]=(n.talents[e]||0)+1,a.name+" \xB7 "+n.talents[e]+" \u7EA7"):"\u5347\u7EA7\u540E\u83B7\u5F97\u5929\u8D4B\u70B9\uFF0C\u6216\u514D\u8D39\u91CD\u7F6E"}if(t==="reset")return n.talents={},"\u5929\u8D4B\u70B9\u5DF2\u5168\u90E8\u8FD4\u8FD8";if(t==="socket"||t==="forge"){let a=tn.find(l=>Vn.some((u,f)=>zn(l,f)===e));if(!a||!n.fragments[e])return"\u8FD8\u6CA1\u6709\u8FD9\u679A\u788E\u7247";let h=n.sockets.includes(e);if(t==="forge"){let l=Number(e.split("-")[1]);if(l>=Vn.length-1)return"\u5DF2\u7ECF\u662F\u6700\u9AD8\u9636";if(n.fragments[e]<3)return"\u9700\u8981 3 \u679A\u540C\u540D\u540C\u9636\u788E\u7247";n.fragments[e]-=3;let u=zn(a,l+1);return yi(n,u),h&&(n.sockets[n.sockets.indexOf(e)]=u),"\u5408\u6210 "+ys(u)+(h?" \xB7 \u5DF2\u6362\u88C5":"")}if(h)return n.sockets=n.sockets.filter(l=>l!==e),"\u5DF2\u5378\u4E0B "+ys(e);let c=n.sockets.filter(l=>!l.startsWith(a.id+"-"));return c.length>=3?"\u5DF2\u9576\u6EE1\u4E09\u79CD\u7B26\u6587\uFF0C\u8BF7\u5148\u5378\u4E0B\u4E00\u679A":(n.sockets=[...c,e],"\u5DF2\u9576\u5D4C "+ys(e))}let o=kc(e);return o?t==="purchase"?en(n,e,i)?"\u5DF2\u7ECF\u62E5\u6709":n.balance<o.price?"\u91D1\u5E01\u4E0D\u8DB3":(n.balance-=o.price,o.slot==="\u788E\u7247"?yi(n,zn(o,0),2):(n.owned.includes(e)||n.owned.push(e),o.days&&(n.expires[e]=i+o.days*Vh)),"\u5DF2\u8D2D\u5165 "+o.name):o.slot==="\u788E\u7247"||!en(n,e,i)?"\u8BF7\u5148\u83B7\u53D6\u8BE5\u7269\u54C1":t==="equip"?(n.equipped[o.slot]=e,"\u5DF2\u88C5\u5907 "+o.name):t==="unequip"&&n.equipped[o.slot]===e?(delete n.equipped[o.slot],"\u5DF2\u5378\u4E0B "+o.name):"\u5F53\u524D\u65E0\u6CD5\u4F7F\u7528":"\u672A\u627E\u5230\u7269\u54C1"}function Xh(n,t,e,i){if(n.practice)return null;if(!(e&16)&&!n.clearedGaps){let s=n.items.find(r=>r.type==="gap"&&!r.passed);if(!(n.air>0&&s?.chimed))return[16,n.energy<n.stats.jumpCost?"\u677E\u5F00\u52A0\u901F\uFF0C\u56DE\u80FD\u518D\u8DF3":"\u7B49\u53CC\u94C3\u6216\u300C\u73B0\u5728\u8D77\u8DF3\u300D\u518D\u8DF3",!1]}return!(e&1)&&n.d<165?[1,i?"\u5DE6\u53F3\u503E\u659C\u907F\u6676":"\u5DE6\u53F3\u62D6\u52A8\u907F\u6676",Math.abs(t.steer)>.15]:!(e&32)&&n.d>150&&n.d<225?[32,"\u70B9\u5C0F\u5706\u5370\u65BD\u6280\u80FD",!!t.skill]:!(e&8)&&n.route.difficulty&&n.d>225&&n.d<275?[8,"\u4E0B\u6ED1\u51CF\u901F\u7A7F\u91D1\u95E8",n.braking]:!(e&2)&&n.d>280?[2,"\u4E0A\u6ED1\u52A0\u901F\uFF0C\u677E\u624B\u56DE\u80FD",Math.abs(t.throttle)>.18]:!(e&4)&&n.d>330?[4,"\u8FDE\u6536\u516D\u661F\uFF0C\u501F\u98CE\u63D0\u901F",n.streak>=6]:null}var Yh=[{id:"durable",label:"\u751F\u547D 350"},{id:"recharge",label:"\u56DE\u80FD 60"},{id:"quick",label:"\u51B7\u5374 1 \u79D2"}];function Jh(n){let t=n.wallet;t.xp=_s(40),t.balance=9999,t.owned=Hi.filter(e=>e.slot!=="\u788E\u7247").map(e=>e.id);for(let e of Hi)if(e.days&&(t.expires[e.id]=Date.now()+e.days*864e5),e.slot==="\u788E\u7247")for(let i=0;i<5;i++)t.fragments[e.id+"-"+i]=9;n.completed=["snowline","cloudpass","wavecrest","dream"]}function Zh(n,t){if(!t)return n;let e=be.find(i=>i.id===n.hero);return{...n,health:t.durable?350:n.health,recharge:t.recharge?60:n.recharge,cooldown:t.quick?Math.min(.86,1-1/e.cd):n.cooldown}}var Bc=[["music","\u97F3\u4E50"],["sound","\u97F3\u6548"],["motion","\u89E6\u611F"],["reduced","\u51CF\u5F31\u52A8\u6001"],["leftHand","\u5DE6\u624B\u64CD\u4F5C"],["tilt","\u4F53\u611F"],["sensitivity","\u8F6C\u5411"],["tint","\u8272\u8C03"]],$h={sensitivity:[.75,1,1.3],tint:["gold","sea","rose"]},Cp={sensitivity:["\u67D4\u548C","\u6807\u51C6","\u7075\u654F"],tint:["\u938F\u91D1","\u6D77\u84DD","\u6A31\u7C89"]};function Kh(n,t){let e=$h[t],i=n[t];return Bc.find(r=>r[0]===t)[1]+" \xB7 "+(e?Cp[t][e.indexOf(i)]:i?"\u5F00":"\u5173")}function jh(n,t){let e=$h[t];n[t]=e?e[(e.indexOf(n[t])+1)%e.length]:!n[t]}var Qh="\u770B\u5B8C\u89C6\u9891\u53EF\u5F97 20 \u91D1\u5E01\u548C\u9752\u6CC9\u788E\u7247 \xD71\uFF0C\u6BCF\u65E5\u6700\u591A 3 \u6B21\u3002";function tu({port:n,trip:t,prefs:e,save:i,current:s,visible:r,dev:o}){let a=!1,h=0,c=!1,l;function u(x){if(o||a||c||!n()?.available||!x?.gain||x.claimed||x.practice||x.race||x.outstanding||x.confirming)return!1;let p=t.club,g=p?.wallet??e.wallet,v=p?.now()??Date.now();return x.gain.bonusUntil&&v+6e4>=x.gain.bonusUntil?!1:!p?.pending&&(!p||!!x.attempt&&Number.isFinite(x.gain.bonusUntil))&&(g.bonusDay!==ti(v)||g.bonusCount<3)}function f(){r()&&l?.()}function d(){++h,c&&n()?.cancel?.(),l?.()}async function m(x){if(!u(x)||!r()||s()!==x)return"";let p=++h,g=t.club,v=()=>p===h&&!a&&s()===x&&g===t.club;c=!0;try{let M=await n().offer({id:"skybound-supplies",reward:{coins:20,fragment:"spring-0"}});if(!v()||(r()||await new Promise(b=>{l=b,f()}),!v()||!r()))return"";if(M?.status!=="completed")return M?.status==="dismissed"?"\u672A\u770B\u5B8C\uFF0C\u672A\u9886\u53D6\u8865\u7ED9":"\u6682\u65F6\u6CA1\u6709\u53EF\u7528\u89C6\u9891";if(x.claimed=!0,g)return await g.order("bonus",x.attempt.runId);let S=Wh(e.wallet,Date.now());return await i()?S:S+" \xB7 \u4EC5\u672C\u6B21\u6709\u6548"}catch(M){return x.claimed?g?.pending?"\u8865\u7ED9\u56DE\u6267\u5F85\u6838\u5BF9\uFF0C\u8BF7\u5728\u7ADE\u9010\u9875\u5237\u65B0":M.message||"\u672C\u6B21\u8865\u7ED9\u672A\u80FD\u5230\u8D26":"\u89C6\u9891\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"}finally{c=!1,l=void 0}}return{available:u,watch:m,cancel:d,show:f,get busy(){return c},dispose(){a=!0,d(),n()?.dispose?.()}}}(()=>{let n=globalThis;if(n.__createCompetitionIdentity)return;let t=new WeakMap,e={wechat:"wx",bilibili:"bl",douyin:"tt",kuaishou:"ks",taptap:"tap"},i=r=>Object.assign(new Error(r),{code:r}),s=r=>r?.userId||r?.playerId||null;n.__createCompetitionIdentity=({config:r,sdk:o,storage:a,request:h})=>{let c=Object.hasOwn(e,r.platform)?r.platform:"h5",l=r.platform&&!["h5","web-preview",...Object.keys(e)].includes(r.platform),u=(r.apiUrl||"/api/competition/v1").replace(/\/$/,""),f=u;try{f=new n.URL(u,n.location?.href).href.replace(/\/$/,"")}catch{}let d=`${f}|${c}|${r.appId||""}|${r.game||""}`,m=`competition-session-v3:${encodeURIComponent(d)}`,x=a||n,p=t.get(x);if(p||t.set(x,p=new Map),p.has(d))return p.get(d);let g=null,v,M=!1,S=!1,b=0,y,E,C=(V,q)=>V?.sessionId&&V.sessionId===q?.sessionId&&s(V)===s(q),w=V=>["guest","platform"].includes(V?.identityKind)&&V.game===r.game&&/^[a-f0-9-]{36}$/.test(V.sessionId||"")&&!!s(V)&&/^[a-f0-9]{64}$/.test(V.token||"")&&/^[a-f0-9]{64}$/.test(V.refreshToken||"")&&Number.isFinite(V.expiresAt)&&Number.isFinite(V.refreshExpiresAt),_=(V,q=0)=>w(V)&&V.expiresAt>Date.now()+q,A=()=>o?o.getStorageSync(m):a?.getItem(m),R=V=>o?o.setStorageSync(m,V):a?.setItem(m,V);n.addEventListener?.("storage",V=>{(V.key===m||V.key===null)&&(M=!1,S=!1)});function D(){if(S||!a&&!o)return{credential:g,revision:b};try{let V=A()||null;if(!M||V!==v){M=!0,v=V;let q;try{q=JSON.parse(V||"null")}catch{q=null}(q?.apiAuthority!==d||!w(q))&&(q=null),!C(g,q)&&(g||q)&&b++,g=q}}catch{}return{credential:g,revision:b}}function N(V,q=!1){let rt=v;if(!C(g,V)&&(g||V)&&b++,g=V?{...V,apiAuthority:d}:null,v=g?JSON.stringify(g):null,M=!0,a?.compareAndSet&&!q){let j=g;S=!0;let ot=a.compareAndSet(m,rt,v).then(yt=>{if(!yt)throw i("SESSION_CHANGED");return g===j&&(S=!1),j}).catch(yt=>{throw g===j&&(S=!1,M=!1,D()),yt});return E=ot,ot.finally(()=>{E===ot&&(E=void 0)}).catch(()=>{}),ot}try{q||R(v||""),S=!a&&!o}catch{S=!0}return g}function O(V){let q=V();return y=q,q.finally(()=>{y===q&&(y=null)}).catch(()=>{}),q}async function U(V,q,rt=!1){if(a?.refresh&&await a.refresh(),D().revision!==V.revision)throw i("SESSION_CHANGED");if(!_(q))throw i("SESSION_EXPIRED");if(rt&&!C(V.credential,q))throw i("SESSION_CHANGED");if(rt&&g.token!==V.credential.token){if(_(g))return g;throw i("SESSION_CHANGED")}if(rt&&(g.profileUpdatedAt||0)>(q.profileUpdatedAt||0))for(let j of k)q[j]=g[j];if(a?.compareAndSet){let j=D().revision;if(!await a.compareAndSet(m,v,JSON.stringify({...q,apiAuthority:d}))||b!==j)throw i("SESSION_CHANGED");return N(q,!0)}return N(q)}let k=["nickname","name","avatarId","avatarUrl","region","profileSource","profileUpdatedAt","avatarPolicy"],F={saved:()=>D().credential,authority:d,storageKey:m,assertCurrent(V){if(!C(D().credential,V))throw i("SESSION_CHANGED")},invalidate(V,q){let rt=D().credential;q?.code==="SESSION_EXPIRED"&&rt?.token===V?.token&&N({...rt,expiresAt:0})},acceptProfile(V,q){let rt=D().credential;if(F.assertCurrent(q),s(V)!==s(rt)||V.game!==r.game)throw i("SESSION_CHANGED");if((V.profileUpdatedAt||0)<(rt.profileUpdatedAt||0))return rt;let j={...rt};for(let ot of k)ot in V&&(j[ot]=V[ot]);return N(j)},async current(V){if(E&&await E,a?.flush&&!a.compareAndSet&&await a.flush(),a?.refresh&&await a.refresh(),l||c!=="h5"&&!o?.request)return Promise.reject(i("PLATFORM_LOGIN_UNAVAILABLE"));let q=D(),rt=q.credential;return V&&!C(rt,V)?Promise.reject(i("SESSION_CHANGED")):y||(_(rt,6e4)?Promise.resolve(rt):O(async()=>{try{let j=rt?.refreshToken?await h("/sessions/refresh",{refreshToken:rt.refreshToken},null):await h("/sessions/guest",{game:r.game},null);return U(q,j,!!rt?.refreshToken)}catch(j){let ot=D();if(ot.revision===q.revision&&ot.credential?.token!==rt?.token&&_(ot.credential))return ot.credential;throw j.code==="REFRESH_EXPIRED"&&ot.revision===q.revision&&N(null),j}}))},async logout(){let V=D().credential,q=N(null);b++,y=null,await q,a?.flush&&!a.compareAndSet&&await a.flush(),V&&await h("/sessions/logout",{},V)},async forOwner(V){F.assertCurrent(V);let q=await F.current(V);return F.assertCurrent(V),q},upgrade:async()=>{throw i("IDENTITY_UPGRADE_NOT_ALLOWED")},canSyncProfile:()=>!!(o?.getSetting&&o?.getUserInfo),async syncProfile(V){if(!F.canSyncProfile())throw i("PLATFORM_PROFILE_UNAVAILABLE");let q=await F.current();if(V&&s(q)!==V)throw i("SESSION_CHANGED");if(q.identityKind!=="platform")throw i("PLATFORM_PROFILE_UNAVAILABLE");let rt=D();if(rt.credential?.token!==q.token||s(rt.credential)!==s(q))throw i("SESSION_CHANGED");let j=(ht,At)=>{let ft;return new Promise((Et,J)=>{ft=setTimeout(()=>J(i("PLATFORM_PROFILE_UNAVAILABLE")),8e3),o[ht]({...At,success:P=>{clearTimeout(ft),Et(P)},fail:()=>{clearTimeout(ft),J(i("PLATFORM_PROFILE_UNAVAILABLE"))}})}).finally(()=>clearTimeout(ft))};if((await j("getSetting",{}))?.authSetting?.["scope.userInfo"]!==!0)throw i("PLATFORM_PROFILE_NOT_AUTHORIZED");let{userInfo:yt}=await j("getUserInfo",{withCredentials:!1});if(!yt||typeof yt.nickName!="string")throw i("PLATFORM_PROFILE_UNAVAILABLE");if(D().revision!==rt.revision)throw i("SESSION_CHANGED");let vt={};typeof yt.country=="string"&&yt.country.trim()&&(vt.country=yt.country),typeof yt.province=="string"&&yt.province.trim()&&(vt.province=yt.province);let Y="";try{let ht=new n.URL(yt.avatarUrl);ht.protocol==="https:"&&!ht.username&&!ht.password&&!ht.port&&!ht.hash&&q.avatarPolicy?.origins?.includes(ht.origin)&&![...ht.searchParams.keys()].some(At=>/token|secret|password|credential|session/i.test(At))&&(Y=ht.href)}catch{}let it=await h("/me",{nickname:yt.nickName,avatarUrl:Y,region:Object.keys(vt).length?vt:null,source:"user-authorized"},q);if(D().revision!==rt.revision)throw i("SESSION_CHANGED");return await F.acceptProfile(it,q),it}};return p.set(d,F),F}})();globalThis.__installCompetition=(n,t,e)=>{let i=globalThis,s=n||i.__COMPETITION_CONFIG__||{};if(i.__competition){if(i.__competition.config?.game!==s.game||i.__competition.config?.apiUrl!==s.apiUrl||["platform","appId","identityProvider"].some(y=>i.__competition.config?.[y]!==s[y]))throw Object.assign(new Error("IDENTITY_SCOPE_MISMATCH"),{code:"IDENTITY_SCOPE_MISMATCH"});return}let r={wechat:"wx",bilibili:"bl",douyin:"tt",kuaishou:"ks",taptap:"tap"},o=Object.hasOwn(r,s.platform),a=o?t||i[r[s.platform]]:null;if(o&&!a)throw new Error(`\u7F3A\u5C11 ${s.platform} \u539F\u751F SDK\uFF0C\u65E0\u6CD5\u542F\u52A8\u597D\u53CB\u6311\u6218\u3002`);let h=(s.apiUrl||"/api/competition/v1").replace(/\/$/,""),c=new WeakMap,l=(y,E=!1)=>{try{let C=new i.URL(y,i.location?.href);return["http:","https:"].includes(C.protocol)?E?C.origin:C.origin+C.pathname:"\u4E0D\u53EF\u7528"}catch{return"\u4E0D\u53EF\u7528"}},u=(y,E,C,w,_)=>(c.set(y,Object.freeze({pageOrigin:l(i.location?.href,!0),apiBase:l(h),stage:(C.startsWith("/sessions/")?"session_":"request_")+E,method:["GET","POST","OPTIONS"].includes(w)?w:"OTHER",headerNames:Object.freeze(["content-type",...Object.hasOwn(_,"authorization")||Object.hasOwn(_,"Authorization")?["authorization"]:[]])})),y),f={"cops-robbers":{version:"roles-initiative-duel-v2",modes:["escape","survival"]},"cops-robbers-realtime":{version:"street-roles-initiative-v3",modes:["classic","escape"]}},d=new Set;function m(y,E,C=!1){let w=f[y];if(w){if(E.version!==w.version||!Array.isArray(E.roles)||!["pursuer","runner"].every(_=>E.roles.includes(_))||C&&!w.modes.every(_=>E.modes?.some(A=>A.id===_))){d.delete(y);let _=new Error("\u597D\u53CB\u670D\u52A1\u6B63\u5728\u66F4\u65B0\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\uFF0C\u5355\u673A\u4ECD\u53EF\u73A9\u3002");throw _.code="RULE_VERSION_CHANGED",_}C&&d.add(y)}}let x,p;try{p=a||(e===void 0?i.localStorage:e)}catch{}let g={LOGIN_REQUIRED:"\u8054\u7F51\u8EAB\u4EFD\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",IDENTITY_EXPIRED:"\u6B64\u5165\u53E3\u7684\u8EAB\u4EFD\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u3002",IDENTITY_SCOPE_MISMATCH:"\u6B64\u51ED\u8BC1\u4EC5\u7528\u4E8E\u5BF9\u5E94\u6E38\u620F\uFF0C\u8BF7\u4ECE\u539F\u5165\u53E3\u8FDB\u5165\u3002",IDENTITY_MODE_UNSUPPORTED:"\u8054\u7F51\u670D\u52A1\u6B63\u5728\u66F4\u65B0\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",SESSION_EXPIRED:"\u8FDE\u63A5\u51ED\u8BC1\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u8BD5\u4EE5\u81EA\u52A8\u7EED\u671F\u3002",REFRESH_EXPIRED:"\u672C\u673A\u8EAB\u4EFD\u5DF2\u5931\u6548\uFF0C\u518D\u6B21\u8FDB\u5165\u8054\u7F51\u529F\u80FD\u4F1A\u5EFA\u7ACB\u65B0\u8EAB\u4EFD\u3002",SESSION_CHANGED:"\u73A9\u5BB6\u8EAB\u4EFD\u5DF2\u53D8\u5316\uFF0C\u8BF7\u8FD4\u56DE\u4E3B\u9875\u91CD\u65B0\u8FDB\u5165\u3002",IDENTITY_MIGRATION_REQUIRED:"\u68C0\u6D4B\u5230\u65E7\u8D26\u53F7\uFF0C\u8BF7\u4ECE\u539F\u670D\u52A1\u5165\u53E3\u6062\u590D\uFF1B\u4E0D\u4F1A\u81EA\u52A8\u6362\u53F7\u6216\u8F6C\u79FB\u6210\u7EE9\u3002",IDENTITY_ALREADY_BOUND:"\u6B64\u5E73\u53F0\u8D26\u53F7\u5DF2\u6709\u8EAB\u4EFD\uFF0C\u65E0\u6CD5\u81EA\u52A8\u5408\u5E76\u6E38\u5BA2\u6210\u7EE9\u3002",IDENTITY_UPGRADE_NOT_ALLOWED:"\u5F53\u524D\u8D26\u53F7\u4E0D\u80FD\u81EA\u52A8\u7ED1\u5B9A\u53E6\u4E00\u4E2A\u5E73\u53F0\u8EAB\u4EFD\u3002",PLATFORM_PROFILE_UNAVAILABLE:"\u5E73\u53F0\u8D44\u6599\u6682\u4E0D\u53EF\u7528\uFF0C\u73B0\u6709\u5934\u50CF\u6635\u79F0\u7EE7\u7EED\u4F7F\u7528\u3002",PLATFORM_PROFILE_NOT_AUTHORIZED:"\u5C1A\u672A\u6388\u6743\u5E73\u53F0\u8D44\u6599\uFF0C\u73B0\u6709\u5934\u50CF\u6635\u79F0\u7EE7\u7EED\u4F7F\u7528\u3002",PLATFORM_NOT_CONFIGURED:"\u6B64\u6E38\u620F\u7684\u5E73\u53F0\u767B\u5F55\u5C1A\u672A\u914D\u7F6E\u3002",PLATFORM_LOGIN_FAILED:"\u5E73\u53F0\u767B\u5F55\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u3002",PLATFORM_LOGIN_UNAVAILABLE:"\u6B64\u5E73\u53F0\u7684\u597D\u53CB\u6311\u6218\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002",ROOM_FULL:"\u623F\u95F4\u5DF2\u6EE1\u3002",INVITATION_EXPIRED:"\u9080\u8BF7\u5DF2\u8FC7\u671F\u6216\u6BD4\u8D5B\u5DF2\u5F00\u59CB\u3002",INVITATION_NOT_FOUND:"\u627E\u4E0D\u5230\u8FD9\u4E2A\u9080\u8BF7\uFF0C\u8BF7\u6838\u5BF9\u623F\u95F4\u7801\u3002",NOT_A_MEMBER:"\u4F60\u4E0D\u662F\u6B64\u623F\u95F4\u7684\u53C2\u8D5B\u8005\u3002",MATCH_CLOSED:"\u672C\u5C40\u5DF2\u7ED3\u675F\u3002",ILLEGAL_ACTION:"\u6B64\u64CD\u4F5C\u4E0D\u7B26\u5408\u5F53\u524D\u89C4\u5219\uFF0C\u8BF7\u5237\u65B0\u5C40\u9762\u3002",SEQUENCE_CONFLICT:"\u64CD\u4F5C\u987A\u5E8F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u8BD5\u3002",WRONG_GAME:"\u8FD9\u4E2A\u623F\u95F4\u5C5E\u4E8E\u53E6\u4E00\u6B3E\u6E38\u620F\uFF0C\u5C1A\u672A\u52A0\u5165\u3002",INVALID_ROLE:"\u8BF7\u9009\u62E9\u672C\u6E38\u620F\u652F\u6301\u7684\u89D2\u8272\u3002",INVALID_MODE:"\u8BF7\u9009\u62E9\u672C\u6E38\u620F\u652F\u6301\u7684\u5BF9\u6218\u6A21\u5F0F\u3002",RULE_VERSION_CHANGED:"\u6E38\u620F\u89C4\u5219\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u9000\u51FA\u65E7\u623F\u95F4\u540E\u91CD\u65B0\u5F00\u5C40\u3002",HOST_ONLY:"\u5F00\u5C40\u987A\u5E8F\u7531\u623F\u4E3B\u8BBE\u7F6E\uFF0C\u53CC\u65B9\u786E\u8BA4\u540E\u51C6\u5907\u3002",INVALID_INPUT:"\u8BF7\u68C0\u67E5\u8F93\u5165\uFF1B\u6635\u79F0\u4E3A 2\u201316 \u4E2A\u4E2D\u82F1\u6587\u5B57\u3001\u6570\u5B57\u3001\u7A7A\u683C\u6216 \xB7 _ -\u3002",RATE_LIMITED:"\u64CD\u4F5C\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",SERVICE_UNAVAILABLE:"\u5168\u7AD9\u670D\u52A1\u6682\u4E0D\u53EF\u7528\uFF0C\u5F53\u524D\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\u3002"};async function v(y,E={},C=x?.saved()){let w={"content-type":"application/json",...E.headers||{}};C?.token&&(w.authorization=`Bearer ${C.token}`);let _=E.method||(E.body?"POST":"GET"),A,R,D="transport";try{if(a){let N=await new Promise((O,U)=>a.request({url:h+y,method:_,header:w,data:typeof E.body=="string"?JSON.parse(E.body):E.body,timeout:8e3,success:O,fail:U}));A=N.statusCode,R=N.data}else{let N=await fetch(h+y,{...E,method:_,headers:w,credentials:"omit",redirect:"error",signal:AbortSignal.timeout(8e3)});A=N.status,D="response",R=await N.json()}}catch{let N=new Error("\u7F51\u7EDC\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u8BD5\uFF1B\u6210\u7EE9\u5C1A\u672A\u5F97\u5230\u670D\u52A1\u7AEF\u786E\u8BA4\u3002");throw N.code="SERVICE_UNAVAILABLE",u(N,D,y,_,w)}if(A<200||A>=300){let N=new Error(g[R?.error]||`\u670D\u52A1\u672A\u63A5\u53D7\u8BF7\u6C42 (${A})`);throw N.code=R?.error,u(N,"http",y,_,w)}return R}x=i.__createCompetitionIdentity({config:s,sdk:a,storage:p,request:(y,E,C)=>v(y,E===void 0?{}:{body:JSON.stringify(E)},C)}),p?.compareAndSet&&x.saved();let M=y=>{throw g[y.code]&&(y.message=g[y.code]),y},S=()=>x.current().catch(M),b=new Map;i.__competition={identityMode:"persistent",roomStorage:null,async logout(){b.clear(),d.clear();try{p?.removeItem?.(`competition-room:${s.game}`)}catch{}await x.logout()},connectionInfo:y=>c.get(y)||null,session:S,upgrade:y=>x.upgrade(y).catch(M),canSyncProfile:()=>x.canSyncProfile(),syncProfile:y=>x.syncProfile(y).catch(M),get avatarPolicy(){return x.saved()?.avatarPolicy},async request(y,E,C){let w=await S(),_=U=>{if(x.assertCurrent(U),!C)return;let k=x.saved();if((U.userId||U.playerId)!==C||(k?.userId||k?.playerId)!==C||k.token!==U.token){let F=new Error(g.SESSION_CHANGED);throw F.code="SESSION_CHANGED",F}};_(w);let A=y.match(/^\/rooms\/([A-F0-9]{12})(?:\/|$)/)?.[1],R=A&&b.has(A)?await x.forOwner(b.get(A)):w,D=y.startsWith("/rooms")&&!y.endsWith("/leave"),N=s.game||(E?.body?JSON.parse(E.body).game:void 0);if(D&&f[N]&&!d.has(N)){let U=await v("/boards/"+N,{},R).catch(k=>{throw x.invalidate(R,k),k});_(R),m(N,U,!0)}_(R);let O=await v(y,E,R).catch(U=>{if(x.invalidate(R,U),y.endsWith("/leave")&&U.code==="RULE_VERSION_CHANGED")return{obsolete:!0};throw U});if(_(R),y.startsWith("/boards/")&&m(y.slice(8),O,!0),D&&m(O.game,O),O.code&&Array.isArray(O.players))for(b.set(O.code,R);b.size>8;)b.delete(b.keys().next().value);if(A&&y.endsWith("/leave")&&b.delete(A),y==="/me"&&O.userId){let U=await x.acceptProfile(O,R);for(let k of["nickname","name","avatarUrl","region","profileSource","profileUpdatedAt"])O[k]=U[k]}return O},config:s}};var eu={wechat:"wx",bilibili:"bl",douyin:"tt",kuaishou:"ks",taptap:"tap"},ie=(n,t="\u6392\u884C\u699C\u6682\u4E0D\u53EF\u7528\uFF0C\u672C\u5730\u6311\u6218\u4ECD\u53EF\u7EE7\u7EED\u3002")=>Object.assign(new Error(t),{code:n});function nu({gameId:n,ruleVersion:t,multiplayerVersion:e=t,storage:i,onRequest:s,sessionOwner:r}){if(!/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/.test(n))throw ie("INVALID_GAME");let o={...globalThis.__COMPETITION_CONFIG__,game:n};if(globalThis.__COMPETITION_CONFIG__?.game&&globalThis.__COMPETITION_CONFIG__.game!==n)throw ie("IDENTITY_SCOPE_MISMATCH");let a=globalThis[eu[o.platform]],h=(o.apiUrl||"/api/competition/v1").replace(/\/$/,""),c="/games/"+encodeURIComponent(n),l=new Map,u=new Map,f=new Map,d=new Map,m,x=i;if(!x&&n==="night-overwatch"&&!Object.hasOwn(eu,o.platform)&&(x=globalThis.__nightStorage,!x))throw ie("STORAGE_UNAVAILABLE","Night storage is not initialized");if(!x)try{x=a||globalThis.localStorage}catch{}let p=globalThis.__createCompetitionIdentity({config:o,sdk:a,storage:x,request:g});async function g(_,A,R){let D={"content-type":"application/json"};if(n==="night-overwatch"&&o.release?.buildId){if(typeof o.release.buildId!="string"||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(o.release.buildId))throw ie("INVALID_BUILD");D["X-Game-Build"]=o.release.buildId}n==="vibeJam-myself-nullrange"&&t==="nullrange-dogfight-v2"&&(D["X-Game-Build"]=t),R?.token&&(D.authorization="Bearer "+R.token);let N;try{if(a){let O=await new Promise((U,k)=>a.request({url:h+_,method:A===void 0?"GET":"POST",header:D,data:A,timeout:8e3,success:U,fail:k}));N={status:O.statusCode,data:O.data}}else{let O=await fetch(h+_,{method:A===void 0?"GET":"POST",headers:D,...A===void 0?{}:{body:JSON.stringify(A)},credentials:"omit",redirect:"error",signal:AbortSignal.timeout(8e3)});N={status:O.status,data:await O.json()}}}catch{throw ie("SERVICE_UNAVAILABLE")}if(N.status<200||N.status>=300)throw ie(N.data?.error||"SERVICE_UNAVAILABLE");return N.data}async function v(_,A,R){R||(R=await p.current());let D=r?.();if(D&&R.playerId!==D)throw ie("IDENTITY_CHANGED");x?.refresh&&await x.refresh(),p.assertCurrent(R);let N=await g(_,A,R).catch(O=>{throw p.invalidate(R,O),M(_,A===void 0?"GET":"POST",R.playerId,O.code||"SERVICE_UNAVAILABLE"),O});return x?.refresh&&await x.refresh(),p.assertCurrent(R),M(_,A===void 0?"GET":"POST",R.playerId),N}function M(_,A,R,D){if(!(n!=="night-overwatch"||_===c||!s))try{s({path:_,method:A,playerId:R,...D?{error:D}:{}})}catch{}}async function S(_){let A=l.get(_);if(!A)throw ie("SESSION_EXPIRED");return p.forOwner(A)}function b(_,A){if(_)for(u.set(_,{...A});u.size>8;)u.delete(u.keys().next().value)}async function y(_,A,R){let D=f.get(_),N=(d.get(_)||0)+(A==="connect"?1:0);A==="connect"&&d.set(_,N),R!==void 0&&D&&!["connect","spectate"].includes(A)&&(R={...R,leaseId:D});let O=A?"/"+A:D?"?leaseId="+encodeURIComponent(D):"",U=u.has(_)?await p.forOwner(u.get(_)):await p.current(),k=await v(`${c}/rooms/${encodeURIComponent(_)}${O}`,R,U);return k.leaseId&&(d.get(_)||0)===N&&f.set(_,k.leaseId),A==="leave"?(u.delete(_),m=void 0):b(_,U),A==="rematch"&&b(k.rematch,U),k}async function E(_,A){let R=A.switchFrom?.code,D=R&&u.has(R)?await p.forOwner(u.get(R)):_==="/join"&&u.has(A.code)?await p.forOwner(u.get(A.code)):await p.current(),N=await v(c+"/rooms"+_,A,D);return R&&(u.delete(R),f.delete(R),m=void 0),b(N.code,D),N.leaseId&&f.set(N.code,N.leaseId),N}async function C(_,A){let R=await p.current();if(A&&R.playerId!==A)throw ie("IDENTITY_CHANGED");let D=await v(c+"/development/assets",_,R);if((await p.current()).playerId!==R.playerId||D.playerId!==R.playerId)throw ie("IDENTITY_CHANGED");return D}async function w(_,A,R){if(n!=="night-overwatch")throw ie("GAME_UNAVAILABLE");let D=await p.current();if(R&&D.playerId!==R)throw ie("IDENTITY_CHANGED");let N=await v(c+"/chat"+_,A,D);if((await p.current()).playerId!==D.playerId)throw ie("IDENTITY_CHANGED");return N}return{config:o,ruleVersion:t,authority:p.authority,legacyGuestAuthority:p.legacyGuestAuthority,savedOwner(){let _=p.saved();return _?{playerId:_.playerId||_.userId}:null},session:()=>p.current(),logout(){return l.clear(),u.clear(),f.clear(),d.clear(),m=void 0,p.logout()},metadata:()=>v(c),adjustDevelopmentAssets:C,profile:_=>v("/me",_),async updateProfile(_){let A=await p.current(),R=await v("/me",_,A);return await p.acceptProfile(R,A),R},async club(_,A,R){if(!["lobby","friends","messages","presence","wallet","rankings","emotes"].includes(_))throw ie("INVALID_OPERATION");let D=await p.current();if(!R||D.playerId!==R)throw ie("IDENTITY_CHANGED");let N=_==="lobby"?"":"/"+_;if(_==="rankings"&&(N+="?"+Object.entries(A).map(([O,U])=>encodeURIComponent(O)+"="+encodeURIComponent(String(U))).join("&"),A=void 0),_==="emotes"){if(!/^[A-F0-9]{12}$/.test(A?.code))throw ie("INVALID_ROOM");N="/rooms/"+A.code+"/emotes",A=A.message}return v(c+"/club"+N,A,D)},listRooms:()=>v(c+"/rooms"),history:({cursor:_}={})=>v(c+"/history"+(_?"?cursor="+encodeURIComponent(_):"")),createRoom:(_={})=>E("",_),async match(_){let A=m?await p.forOwner(m):await p.current();m={...A};let R=n==="skybound-odyssey"||n==="ashfall-front"||n==="vibeJam-myself-nullrange"||n==="chase-thief"||n==="travel-bund"?{mode:_?.mode,version:e,..._?.recover?{recover:!0}:{}}:{},D=await v(c+"/match",R,A);return b(D.code,A),D.leaseId&&f.set(D.code,D.leaseId),D},joinRoom:({code:_,password:A,createdAt:R,switchFrom:D})=>{let N=f.get(D);return D&&!N?Promise.reject(ie("STALE_LEASE")):E("/join",{code:_,...A?{password:A}:{},...R?{createdAt:R}:{},...D?{switchFrom:{code:D,leaseId:N}}:{}})},spectateRoom:({code:_,password:A})=>y(_,"spectate",A?{password:A}:{}),connectRoom:({code:_})=>y(_,"connect",{}),getRoom:({code:_})=>y(_,"",void 0),roomAction({code:_,operation:A,body:R={}}){return["ready","leave","rematch","actions","role","initiative"].includes(A)?y(_,A,R):Promise.reject(ie("INVALID_OPERATION"))},identity:async()=>(await v(c)).identity,async nightPresence(_,A={}){if(n!=="night-overwatch")throw ie("GAME_UNAVAILABLE");let R=await p.current();if(_&&R.playerId!==_)throw ie("IDENTITY_CHANGED");let D=await v(c+"/presence",A,R);if((await p.current()).playerId!==R.playerId)throw ie("IDENTITY_CHANGED");return D},async nightSocial(_,A){if(n!=="night-overwatch")throw ie("GAME_UNAVAILABLE");let R=await p.current();if(A&&R.playerId!==A)throw ie("IDENTITY_CHANGED");let D=await v(c+"/social",_,R);if((await p.current()).playerId!==R.playerId)throw ie("IDENTITY_CHANGED");return D},nightChat:({cursor:_,waitMs:A=0,direct:R=!1,peer:D,before:N}={},O)=>w("?"+Object.entries({..._?{cursor:_}:{},waitMs:String(A),...R?{direct:"1"}:{},...D?{peer:D}:{},...N?{before:N}:{}}).map(([U,k])=>`${encodeURIComponent(U)}=${encodeURIComponent(k)}`).join("&"),void 0,O),sendNightChat:(_,A)=>w("?direct=1",_,A),reportNightChat:(_,A)=>w("/report",_,A),async nightAssets(_){if(n!=="night-overwatch")throw ie("GAME_UNAVAILABLE");let A=await p.current();if(_&&A.playerId!==_)throw ie("IDENTITY_CHANGED");let R=await v(c+"/assets",void 0,A);if(R.playerId!==A.playerId)throw ie("IDENTITY_CHANGED");return R},async nightAssetCommand(_,A){if(n!=="night-overwatch")throw ie("GAME_UNAVAILABLE");if(_.kind==="dev-adjust")return C({requestId:_.requestId,deltas:{coins:_.coinsDelta??0,xp:_.xpDelta??0}},A);let R=await p.current();if(A&&R.playerId!==A)throw ie("IDENTITY_CHANGED");let D=await v(c+"/assets",_,R);if((await p.current()).playerId!==R.playerId||D.playerId!==R.playerId)throw ie("IDENTITY_CHANGED");return D},listBoards:async()=>(await v(c)).boards,leaderboard:({boardId:_,ruleVersion:A})=>v(c+"/leaderboards/"+encodeURIComponent(_)+(A?"?ruleVersion="+encodeURIComponent(A):"")),async startRun({mode:_,levelId:A,requestId:R,playerId:D,offline:N,version:O=t}){if(typeof O!="string"||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(O)||n!=="night-overwatch"&&O!==t)throw ie("RULE_VERSION_CHANGED");let U=await p.current();if(D&&U.playerId!==D)throw ie("IDENTITY_CHANGED");let k=await v(c+"/runs",{board:_,version:O,...A?{levelId:A}:{},...R?{requestId:R}:{},...N?{offline:N}:{}},U);if(k?.version!==O)throw ie("RULE_VERSION_CHANGED");for(l.set(k.id,{...U});l.size>4;)l.delete(l.keys().next().value);return{...k,playerId:U.playerId}},async getRun({runId:_,playerId:A,version:R=t}){if(n!=="night-overwatch"&&R!==t)throw ie("RULE_VERSION_CHANGED");let D=await p.current();if(D.playerId!==A)throw ie("IDENTITY_CHANGED");let N=await v(`${c}/runs/${encodeURIComponent(_)}`,void 0,D);if(N.game!==n||!N.settlement&&N.version!==R&&!(n==="night-overwatch"&&N.status==="finished"))throw ie("RULE_VERSION_CHANGED");return l.set(_,{...D}),N},resumeRun:async({runId:_})=>v(`${c}/runs/${encodeURIComponent(_)}/resume`,{},await S(_)),appendFrames:async({runId:_,seq:A,frames:R})=>v(`${c}/runs/${encodeURIComponent(_)}/actions`,{seq:A,frames:R},await S(_)),finishRun:async({runId:_,seq:A})=>v(`${c}/runs/${encodeURIComponent(_)}/finish`,{seq:A},await S(_)),async cancelRun({runId:_,playerId:A}){let R=A?await p.current():await S(_);if(A&&R.playerId!==A)throw ie("IDENTITY_CHANGED");return v(`${c}/runs/${encodeURIComponent(_)}/cancel`,{},R)},discardRun(_){l.delete(_)}}}var xo=.008333333333333333,ur={board:{name:"\u6ED1\u677F",response:10,lateral:9.5,wind:0},glider:{name:"\u6ED1\u7FD4\u7FFC",response:6.2,lateral:9,wind:.76},surf:{name:"\u51B2\u6D6A\u677F",response:5.5,lateral:9.9,wind:.45}},Re={snow:{name:"\u96EA\u5CAD\u6668\u66E6",vehicle:"board",fog:"#ffebdc",ambient:"#b8c9ff",sun:"#ffdfaf",dust:"#ffffff",x:[0,10,0,-15,-2,7,0],y:[0,-8,-13,-19,-11,-10,0],leaps:[[110,148,3.4],[242,299,7.8],[322,347,1.68]]},bough:{name:"\u4E07\u5E74\u4E4B\u679D",vehicle:"board",fog:"#ffe4b2",ambient:"#bfbeec",sun:"#ffce81",dust:"#ffb641",x:[0,-8,-18,0,13,1,0],y:[0,7,0,-10,-3,6,0],leaps:[[88,125,3],[178,232,5.3],[295,348,8]]},falls:{name:"\u60AC\u7011\u5343\u91CD",vehicle:"glider",fog:"#bcfff2",ambient:"#99e6f2",sun:"#fff5c3",dust:"#bdffff",x:[0,8,14,-5,-17,-6,0],y:[0,-12,-26,-28,-20,-6,0],leaps:[]},cloud:{name:"\u98CE\u66B4\u4E4B\u773C",vehicle:"glider",fog:"#ffeedf",ambient:"#becbff",sun:"#fff2cc",dust:"#ffffed",x:[0,-8,-20,1,19,6,0],y:[0,6,15,2,-11,-6,0],leaps:[]},meadow:{name:"\u539F\u91CE\u6765\u4FE1",vehicle:"board",fog:"#ffefc4",ambient:"#c3d6ee",sun:"#fff0b5",dust:"#fff996",x:[0,9,0,-16,-15,2,0],y:[0,3,-5,-8,-2,3,0],leaps:[[39,81,3.5],[151,195,5.3],[262,309,6.1],[314,351,3.77]]},rail:{name:"\u65E5\u843D\u5217\u8F66",vehicle:"board",fog:"#ffe0bf",ambient:"#acbfe2",sun:"#ffd38f",dust:"#ffdc8c",x:[0,-4,-13,-8,6,7,0],y:[0,-3,0,4,-1,-1,0],leaps:[[48,89,3.1],[153,190,4.7],[245,287,4],[315,350,2.71]]},city:{name:"\u9713\u8679\u5929\u9645",vehicle:"board",fog:"#d3bef2",ambient:"#a1b8ff",sun:"#ffbd97",dust:"#ff92db",x:[0,2,15,8,-10,-7,0],y:[0,2,10,2,-6,-8,0],leaps:[[39,87,5.7],[132,191,8.2],[198,215,1.63],[225,241,1.52],[248,305,8.6],[319,351,3.8]]},tide:{name:"\u6F6E\u6C50\u4E4B\u5DC5",vehicle:"surf",fog:"#ffe6cd",ambient:"#88cbff",sun:"#ffd695",dust:"#abffff",x:[0,-12,-6,11,19,2,0],y:[0,-5,1,6,-1,6,0],leaps:[[63,97,3.4],[174,229,6.2],[272,313,4.7]]},rift:{name:"\u7194\u5FC3\u88C2\u8C37",vehicle:"glider",fog:"#ff8968",ambient:"#da95cd",sun:"#ffb278",dust:"#ff9b39",x:[0,7,22,9,-13,-4,0],y:[0,-10,-16,-10,-16,-9,0],leaps:[]},orbit:{name:"\u661F\u6D77\u5F7C\u5CB8",vehicle:"glider",fog:"#41498d",ambient:"#8d99ef",sun:"#ffd2a4",dust:"#b4e6ff",x:[0,-9,-19,-9,9,5,0],y:[0,9,18,11,8,4,0],leaps:[]}},qi=Object.keys(Re),ze=[{id:"dream",name:"\u65E0\u754C\u4E4B\u65C5",scenes:qi,cover:"snow",unlock:null,difficulty:0},{id:"snowline",name:"\u96EA\u5CAD\u5929\u8DEF",scenes:["snow","bough","falls"],cover:"snow",unlock:null,difficulty:1},{id:"cloudpass",name:"\u7FE0\u7011\u4E91\u8C37",scenes:["falls","cloud","meadow","rail"],cover:"falls",unlock:"snowline",difficulty:2},{id:"wavecrest",name:"\u91D1\u6F6E\u6D77\u57CE",scenes:["rail","city","tide","rift","orbit"],cover:"rail",unlock:"cloudpass",difficulty:3},{id:"endless",name:"\u65E0\u5C3D\u661F\u6D77",scenes:qi,cover:"orbit",unlock:null,difficulty:1}],zc={snow:[92,198],bough:[66,152],falls:[94,194],cloud:[78,184],meadow:[102,212],rail:[104,214],city:[100,216],tide:[106,148],rift:[74,198],orbit:[98,178]},Ve=n=>ze.find(t=>t.id===n),Jt=(n,t,e)=>Math.min(e,Math.max(t,n)),Mn=(n,t,e)=>n+(t-n)*e;function zt(n,t,e){let i=Jt((e-n)/(t-n),0,1);return i*i*(3-2*i)}function fn(n){let t=n|0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function Rp(n=ze,t=Re){let e=new Set;for(let[i,s]of Object.entries(t)){if(!Object.hasOwn(ur,s.vehicle)||!s.name||!s.leaps)throw Error("Invalid landscape: "+i);let r=zc[i];if(!r||r.some((o,a)=>!Number.isInteger(o/2)||o<54||o>245||a&&o-r[a-1]<42))throw Error("Unsafe gap: "+i);for(let o of[s.x,s.y])if(o.length!==7||o[0]!==0||o[6]!==0||!o.every(Number.isFinite))throw Error("Bad spline: "+i);for(let[o,a,h]of s.leaps)if(!(0<=o&&o<a&&a<356&&h>0&&h<12))throw Error("Bad jump: "+i)}for(let i of n){if(!i.id||e.has(i.id)||i.unlock!==null&&!e.has(i.unlock))throw Error("Bad unlock: "+i.id);if(!i.scenes.length||![i.cover,...i.scenes].every(s=>Object.hasOwn(t,s)))throw Error("Bad route: "+i.id);if(!Number.isInteger(i.difficulty)||i.difficulty<0||i.difficulty>3)throw Error("Bad difficulty");e.add(i.id)}}Rp();function hr(n,t){let e=Jt(Math.floor(t),0,5),i=t-e,s=n[e],r=n[e+1],o=e===0?0:(r-n[e-1])/2,a=e===5?0:(n[e+2]-s)/2;return((2*(s-r)+o+a)*i+3*(r-s)-2*o-a)*i*i+o*i+s}function un(n,t){let e=n.route.scenes;return t<=0?e[0]:t<e.length?e[t]:n.route.id!=="endless"?e[e.length-1]:e[t%e.length]}function ye(n,t){let e=Math.floor(t/336),i=t-e*336,s=un(n,e),r=Re[s],o=6*i/336,a=n.route.id==="endless"&&Math.floor(e/qi.length)%2?-1:1,h=hr(r.x,o)*a,c=hr(r.y,o),l=Jt((hr(r.x,Math.min(6,o+.37))+hr(r.x,Math.max(0,o-.37))-2*hr(r.x,o))*a*.014,-.125,.125)*zt(0,24,i)*zt(336,312,i);return{x:h,y:c,bank:l,n:e,s:i,key:s}}function ei(n,t){let e=Math.floor(t/336);for(let i=Math.max(e-1,0);i<=e;i++)for(let[s,r,o]of Re[un(n,i)].leaps){let a=(t-i*336-s)/(r-s);if(a>=0&&a<=1)return 4*o*a*(1-a)}return 0}var Vc=n=>zt(92,134,n)*zt(237,197,n);function yo(n,t){let e=Math.max(0,Math.floor(t/336)),i=t-e*336,s=a=>+(Re[un(n,a)].vehicle==="glider"),r=i<336/2?e:e+1,o=Mn(s(r-1),s(r),zt(-25,18,t-r*336));return un(n,e)==="cloud"?o*(1-Vc(i)):o}var ni="skybound-odyssey";function vo({game:n,room:t,route:e}={}){return n!==ni||!!t==!!e?null:typeof t=="string"&&/^[0-9A-F]{12}$/.test(t)?{room:t}:ze.some(i=>i.id===e)?{route:e}:null}function iu(n){if(n.length>2048)return null;let t=new URLSearchParams(n);return t.getAll("game").length!==1||t.getAll("room").length+t.getAll("route").length!==1?null:vo(Object.fromEntries(t))}function su(n){let t=vo({...n,game:ni});if(!t)throw Error("\u65E0\u6CD5\u5206\u4EAB\u8FD9\u6B21\u9080\u8BF7");return"game="+ni+(t.room?"&room="+t.room:"&route="+t.route)}function Xc(n,t){let e=un(n,t),i=Re[e].vehicle==="glider",s=fn(n.seed^Math.imul(t+5,9388753));return zc[e].map((r,o)=>({type:"gap",thermal:i,d:t*336+r+(t&&e!=="tide"?2*Math.floor(s()*3)-2:0),x:0,width:(t>2||n.route.difficulty>=2?10:8)+(o&&t>5?2:0)}))}function Ms(n,t){let e=t*336,i=fn(n.seed^Math.imul(t+1,2654435761)),s=i()<.5?-1:1,r=[0,s*2.4,s*(-2.4-i()*.9),s*(2.2+i()*.9),s*(-1.7-i()),s*1.2,0],o=[0,66,127,183,234,274,336],a=u=>{let f=o.findIndex(m=>m>=u);if(f<=0)return 0;let d=(u-o[f-1])/(o[f]-o[f-1]);return Mn(r[f-1],r[f],d*d*(3-2*d))},h=Xc(n,t),c=n.route.difficulty>0,l=c?Math.min(3,t+(n.route.id==="snowline"?0:1)):0;for(let u=32;u<307;u+=12)c&&Math.abs(u-274)<18||h.push({type:"star",x:a(u),d:e+u,r:1.35});for(let u of[127,234]){let f=a(u)-Math.sign(a(u))*(2.52+i()*.4),d=t+n.route.difficulty>=2&&u===127?"spire":u===234&&t>=3?"meteor":"shard";h.push({type:d,x:f,d:e+u,r:1.18+l*.055})}return c?h.push({type:"gate",x:a(274),d:e+274,r:2.1}):h.push({type:"ring",x:a(274),d:e+274,r:2.05}),h.sort((u,f)=>u.d-f.d)}function Xi(n,t,{watch:e=!1,practice:i=!1,scene:s=0,stats:r=Pn()}={}){let o=Ve(n);if(!o)throw Error("Unknown flight");if(!Number.isInteger(s)||s<0||s>=o.scenes.length||s>0&&(!i||n!=="dream"))throw Error("Invalid practice start");let a=s?{...o,scenes:o.scenes.slice(s)}:o,h={route:a,scene:s,seed:t>>>0,watch:e,practice:e||i,length:n==="endless"?1/0:a.scenes.length*336,status:"playing",reason:"",time:0,remainder:0,index:0,key:a.scenes[0],x:0,vx:0,d:0,speed:24,braking:!1,edge:0,stats:{...r},health:r.health,energy:r.energy,angel:r.angel,revived:!1,tick:0,air:0,airDuration:1,jumpPeak:0,phase:0,ward:0,buffer:0,cooldown:0,landedAt:-120,jumps:0,skills:0,clearedGaps:0,hurt:0,rest:0,sapped:!1,falling:!1,boost:0,hit:0,stars:0,streak:0,bestStreak:0,points:0,rings:0,dodges:0,items:[],events:[],settled:!1};return h.items=Ms(h,0),h.length>336&&h.items.push(...Ms(h,1)),h}var vi=n=>Math.floor(n.d)+n.points;function Ne(n,t,e){n.events.push({type:t,value:e,x:n.x,d:n.d,time:n.time})}function ou(n){n.watch&&(n.watch=!1,Ne(n,"takeover"))}function au(n,t=n.d){return n.items.find(e=>e.type==="gate"&&!e.passed&&e.d-t<68&&e.d>=t)}function cu(n){return n.items.find(t=>t.type==="gap"&&!t.passed)}var lu=.11,bs=26,Hc=30,Wc=2.35;function hu(n){return!n.phase&&n.air<=lu*Math.min(1,n.speed/bs)}function uu(n,t){let e=n.stats.airTime,i=bs*e,s=Math.max(bs,n.speed),r=au(n,t.d)?bs:Hc,o=r*e+(s-r)*(1-Math.exp(-Wc*e))/Wc;return(n.braking?i:Math.max(i,o))-t.width-1.5}function fu(n){let t=cu(n),e=Math.max(bs,n.speed);if(n.edge>0)return{label:"\u5411\u4E2D\u95F4\u8F6C",urgent:!0};let i=n.items.find(r=>!r.passed&&r.type!=="star"&&r.type!=="ring"&&r.d-n.d<n.speed*1.7+6);if(!i)return null;let s=i.d-n.d;if(i.type==="gap"){if(!hu(n)||s<0)return null;let r=uu(n,i),o=s<=r,a=i.thermal?"\u9006\u98CE":"\u65AD\u5D16",h=n.energy<n.stats.jumpCost,c=1-Jt((s-r)/Math.max(1,n.speed*1.7+6-r),0,1);return{label:h?"\u677E\u624B\u56DE\u80FD \xB7 \u51C6\u5907\u8D77\u8DF3":o?"\u73B0\u5728\u8D77\u8DF3":a+"  "+Math.ceil(s)+" m",urgent:o,jump:!0,progress:c}}return i.type==="gate"?{label:n.speed>25?"\u51CF\u901F\u81F3 90 km/h":"\u5BF9\u51C6\u91D1\u95E8"}:n.ward||n.phase||Math.abs(n.x-i.x)>i.r+.45||i.type==="shard"&&Mo(n)>2.15&&s<3.8||t&&t.d-n.d<e*.85&&i.type!=="spire"?null:{label:i.type==="meteor"?"\u843D\u661F \xB7 \u8FDC\u79BB\u7EA2\u5708":i.type==="spire"?"\u6676\u58C1 \xB7 \u4FA7\u8EAB\u7ED5\u5F00":"\u8D64\u6676 \xB7 \u8F6C\u5411\u6216\u8DF3\u8DC3"}}function Yc(n){let t=n.items.find(a=>a.d>n.d+6&&["star","gate","ring"].includes(a.type)),e=au(n),i=t?.x??0,s=Jt((i-n.x-n.vx*.072)*.9,-1,1),r=cu(n),o=!!r&&r.d-n.d<Math.min(12,Math.max(26,n.speed)*.38)&&r.d>n.d&&!n.air;return{steer:s,jump:o,throttle:e?-1:.2+.32*Math.sin(n.d*.022)}}function qc(n,t){if(n.streak=n.boost=0,n.health=0,n.angel){n.angel=!1,n.revived=!0,n.hurt=4,n.health=Math.ceil(n.stats.health*.5),n.energy=Math.max(36,n.energy),n.ward=2,n.phase=1,n.edge=n.vx=0,n.x=Jt(n.x,-3,3),Ne(n,"revive","\u5B88\u62A4\u5929\u4F7F \xB7 \u518D\u6B21\u542F\u7A0B");return}n.status="failed",n.reason=t,Ne(n,"fail",t)}function Gc(n,t,e){if(n.hit>0||n.phase>0||n.ward>0)return;let i=n.stats,s=i.armor+(e==="crystal"?i.bracer?.08:0:i.helmet?.1:0),r=Math.round((36+n.route.difficulty*4)*(1-Math.min(.65,s)));n.health=Math.max(0,n.health-r),n.hit=.95,n.hurt=4,n.streak=n.boost=0,n.speed=Math.max(13,n.speed*.56),Ne(n,"hit",t),n.events[n.events.length-1].amount=r,n.health||qc(n,t+" \xB7 \u751F\u547D\u8017\u5C3D")}function Mo(n){let t=n.air/n.airDuration;return 4*t*(1-t)*n.jumpPeak}function ru(n,t=!1){n.air=n.airDuration=n.stats.airTime+(t?.36:0),n.jumpPeak=t?5.4:3.3,n.jumps++,Ne(n,"jump",t)}function Ip(n,t){if(t.skill&&!n.cooldown){let e=be.find(i=>i.id===n.stats.hero);if(n.energy>=e.cost){switch(n.cooldown=e.cd*(1-n.stats.cooldown),n.skills++,n.energy-=e.cost,n.rest=.58,e.id){case"fox":n.phase=1.4,n.boost=1.4;break;case"hare":ru(n,!0);break;case"deer":n.health=Math.min(n.stats.health,n.health+32),n.ward=3;break;case"cat":n.phase=2.2;break}Ne(n,"skill",e.skill)}else Ne(n,"tired","\u80FD\u91CF\u4E0D\u8DB3 \xB7 \u677E\u624B\u6062\u590D")}t.jump&&n.air<=lu&&(n.buffer=.13),n.buffer&&!n.air&&(n.buffer=0,n.energy>=n.stats.jumpCost?(n.energy-=n.stats.jumpCost,n.rest=.5,ru(n)):Ne(n,"tired","\u80FD\u91CF\u4E0D\u8DB3 \xB7 \u677E\u624B\u6062\u590D"))}function Pp(n,t){let e=Math.abs(t.x-n.x),i=n.stats;if(t.type==="star")e<=t.r+i.magnet||n.phase>0&&i.hero==="cat"?(n.stars++,n.energy=Math.min(i.energy,n.energy+.8+i.starEnergy),n.bestStreak=Math.max(n.bestStreak,++n.streak),n.points+=10+Math.min(n.streak,15)*2,Ne(n,"star",n.streak),n.streak%6===0&&(n.boost=2.05,Ne(n,"rush",n.streak))):n.streak=0;else if(["shard","spire","meteor"].includes(t.type)){let s=t.type==="shard"&&Mo(n)>=2.15;e<t.r&&!s?Gc(n,t.type==="meteor"?"\u88AB\u843D\u661F\u51FB\u4E2D":t.type==="spire"?"\u649E\u4E0A\u4E86\u6676\u58C1":"\u649E\u4E0A\u4E86\u8D64\u6676",t.type==="meteor"?"meteor":"crystal"):e<t.r+1.12&&(n.dodges++,n.points+=75,Ne(n,"skim"))}else t.type==="gate"&&e>t.r?Gc(n,"\u9519\u8FC7\u4E86\u91D1\u95E8","gate"):t.type==="gate"&&n.speed>25?Gc(n,"\u901A\u8FC7\u91D1\u95E8\u65F6\u8D85\u8FC7 90 km/h","gate"):e<=t.r&&(n.points+=120,n.rings++,n.boost=2,n.health=Math.min(i.health,n.health+i.healOnRing),Ne(n,"ring"))}function Dp(n,t){let e=xo;n.watch&&(t=Yc(n));let{steer:i=0,throttle:s=0}=t,r=ur[Re[n.key].vehicle],o=n.stats;n.time=++n.tick*e;for(let p of Lp)n[p]>0&&(n[p]=Math.max(0,n[p]-e));n.air&&(n.air=Math.max(0,n.air-e*Math.min(1,n.speed/bs)),n.air||(n.landedAt=n.tick,Ne(n,"land"))),Ip(n,t),!n.hurt&&n.health<o.health&&(n.health=Math.min(o.health,n.health+e*o.regen)),!n.sapped&&n.energy<1&&(n.sapped=!0),n.energy>=25&&(n.sapped=!1);let a=Jt(s,-1,n.sapped?0:1);if(a>.55)n.energy=Math.max(0,n.energy-e*a*24),n.rest=.35;else if(!n.rest&&!n.air){let p=Math.abs(i)<.12&&Math.abs(s)<.16;n.energy=Math.min(o.energy,n.energy+e*o.recharge*(p?1:.58))}let c=r.wind*Math.sin(n.d*.049+n.seed%11),u=Jt((Math.abs(n.x)-5.1+.8)/.8,0,1)*(1-Math.abs(Jt(i,-1,1))),f=c+Jt(i,-1,1)*r.lateral-Math.sign(n.x)*u*3.8;if(n.vx+=(f-n.vx)*(1-Math.exp(-e*Mn(r.response,15,u))),n.x=Jt(n.x+n.vx*e,-5.1-.4,5.1+.4),Math.abs(n.x)>5.1?(n.edge+=e,n.edge>.38&&qc(n,"\u6ED1\u51FA\u4E86\u822A\u7EBF \xB7 \u63D0\u524D\u56DE\u8F6C")):n.edge=0,n.status!=="playing")return;let d=Hc+(n.route.id==="endless"?Math.min(6,n.index*.35):0);n.braking=a<-.2;let m=a<0?Mn(d,14,-a):d+a*o.sprint+Math.min(1,n.boost*2)*9;n.speed+=(m-n.speed)*(1-Math.exp(-e*(n.braking?5.2:n.hit?1.4:Wc)));let x=n.d;n.d=Math.min(n.length,n.d+n.speed*e);for(let p of n.items)if(!p.passed){if(p.d>n.d){p.type==="gap"&&!p.chimed&&hu(n)&&p.d-n.d<=Math.max(n.speed,Hc)*o.airTime&&p.d-n.d<=uu(n,p)&&(p.chimed=!0,Ne(n,"lift"));continue}if(p.type==="gap")if(!n.air&&!n.phase&&n.d<p.d+p.width-.8&&n.d-p.d>n.speed*.09){p.passed=!0,n.falling=!0;let g=n.tick-n.landedAt<44?"\u8D77\u8DF3\u592A\u65E9 \xB7 \u7B49\u53CC\u94C3\u518D\u8DF3":n.energy<o.jumpCost?"\u80FD\u91CF\u4E0D\u8DB3 \xB7 \u5D16\u524D\u677E\u5F00\u52A0\u901F":p.thermal?"\u88AB\u9006\u98CE\u5377\u843D \xB7 \u8D77\u8DF3\u501F\u529B":"\u5760\u5165\u4E91\u9699 \xB7 \u5728\u5D16\u524D\u8D77\u8DF3";qc(n,g),n.status==="playing"&&(n.falling=!1)}else n.d>=p.d+p.width&&(p.passed=!0,n.clearedGaps++,n.points+=55,Ne(n,"cross"));else p.passed=!0,Pp(n,p);if(n.status!=="playing")return}if(n.d>=n.length){n.status="complete",Ne(n,"complete");return}x<336*(n.index+1)&&n.d>=336*(n.index+1)&&(n.index++,n.key=un(n,n.index),n.items=n.items.filter(p=>!p.passed),(n.index+1)*336<n.length&&n.items.push(...Ms(n,n.index+1)),Ne(n,"landscape",n.key)),!n.air&&ei(n,x)>0&&ei(n,n.d)===0&&Ne(n,"land")}var Lp=["hit","boost","rest","hurt","ward","phase","cooldown","buffer"];function _i(n,t,e){let i={steer:t.steer,throttle:t.throttle};for(let s=0;s<e&&n.status==="playing";s++)Dp(n,s?i:t)}function du(n,t,e,i){if(n.events.length=0,n.status!=="playing"||!Number.isFinite(e))return;n.remainder+=Jt(e,0,.12);let s=Math.floor((n.remainder+1e-10)/xo);if(!s){n.pendingJump||(n.pendingJump=!!t.jump),n.pendingSkill||(n.pendingSkill=!!t.skill);return}let r={steer:t.steer||0,throttle:t.throttle||0,jump:!!(t.jump||n.pendingJump),skill:!!(t.skill||n.pendingSkill)};n.pendingJump=n.pendingSkill=!1;let o=n.tick;_i(n,r,s),n.remainder=Math.max(0,n.remainder-s*xo),i&&n.tick>o&&i(r,n.tick-o)}var Dn=["snowline","cloudpass","wavecrest"],So=["\u677E\u98CE","\u8E0F\u96EA","\u8FFD\u661F"];function wo(n){return{d:Math.floor(n.d),score:vi(n),tick:n.tick,status:n.status,reason:n.reason,withdrawn:!!n.withdrawn}}function Np(n,t){let e=n.status==="complete",i=t.status==="complete";return Math.sign(+!!t.withdrawn-+!!n.withdrawn||Number(e)-Number(i)||(e?t.tick-n.tick:n.d-t.d)||n.score-t.score)}function mu(n,t,e="bot",i=0,s=null){if(!Dn.includes(n)||!So[i])throw Error("\u8BF7\u9009\u62E9\u7ADE\u9010\u822A\u7EBF");let r=Xi(n,t,{practice:!0});return r.race={mode:e,level:i,first:s},e==="bot"&&(r.rival=Xi(n,t,{practice:!0}),r.rival.name=So[i]),r}function pu(n,t,e){for(;n.status==="playing"&&n.tick<e;){if(n.tick%6===0){let i=Yc(n),s=i.throttle===-1,r=n.seed%231*.17+n.d*.031;i.steer=Jt(i.steer+Math.cos(r)*[.34,.19,.05][t],-1,1),s||(i.throttle=[-.32,.01,.4][t]+Math.sin(r)*.14),n.command=i}_i(n,n.command,Math.min(e-n.tick,6-n.tick%6)),n.command.jump=!1,n.events.length=0}}function gu(n){n.race?.mode==="bot"&&(pu(n.rival,n.race.level,n.tick),n.status!=="playing"&&pu(n.rival,n.race.level,24e3))}function xu(n){let{first:t,mode:e}=n.race,i=wo(n);if(n.race.cancelled)return{title:"\u7ADE\u9010\u4E2D\u6B62",reason:n.race.reason||"\u623F\u95F4\u5DF2\u5173\u95ED\uFF0C\u672C\u5C40\u4E0D\u8BA1\u6392\u540D",detail:"\u5DF2\u6ED1\u884C "+i.d+" m"};if(e==="relay"&&!t)return{expression:0,title:"\u4EA4\u7ED9\u4E0B\u4E00\u4F4D\u65C5\u4EBA",reason:"\u4E00\u53F7\u65C5\u4EBA \xB7 "+i.d+" m\u3000\u5F97\u5206 "+i.score,pass:!0};let s=t??i,r=t?i:wo(n.rival),o=Np(s,r),a=n.rival?.name||"\u65C5\u4F34",h=Array.from(a).length>7?Array.from(a).slice(0,6).join("")+"\u2026":a,c=t?["\u4E00\u53F7\u65C5\u4EBA","\u4E8C\u53F7\u65C5\u4EBA"]:["\u4F60",h],l=u=>u.withdrawn?"\u4E2D\u9014\u9000\u51FA":u.status==="complete"?(u.tick/120).toFixed(2)+" \u79D2":u.d+" m";return{expression:o===0?0:o>0?1:2,title:o===0?"\u5E76\u80A9\u800C\u884C":c[o>0?0:1]+"\u80DC\u51FA",reason:c[0]+" "+l(s)+"\u3000\xB7\u3000"+c[1]+" "+l(r),detail:e==="online"?n.race.rating?.rated?"\u79EF\u5206 +"+n.race.rating.result.score+"\u3000\u91D1\u5E01 +10":n.race.rating?.reason||"\u672C\u5C40\u672A\u8BA1\u5206":"\u5F97\u5206 "+s.score+" / "+r.score+"\u3000"+Ve(n.route.id).name}}var fr="skybound-2",Jc=3e3;var yu=n=>Math.max(0,Math.floor((n-Jc)*.12)),Zc=["snowline","cloudpass","wavecrest","dream"];function vu(n,t){return{mode:n==="endless"?"endless":"campaign",levelId:t?n==="endless"?void 0:n:"journey-"+n}}function _u(n,t,e=0){for(let{input:i,ticks:s}of t)e<s&&(_i(n,e?{steer:i.steer,throttle:i.throttle}:i,s-e),n.events.length=0),e=Math.max(0,e-s);return n}function dr(n,t,e){let i=n[n.length-1];!t.jump&&!t.skill&&i&&i.input.steer===t.steer&&i.input.throttle===t.throttle&&i.ticks+e<=600?i.ticks+=e:n.push({input:{...t},ticks:e})}var Up=["tick","d","x","vx","speed","braking","edge","health","energy","air","airDuration","landedAt","jumpPeak","phase","ward","buffer","cooldown","jumps","skills","clearedGaps","hurt","rest","sapped","falling","boost","hit","stars","streak","bestStreak","points","rings","dodges","status","withdrawn","reason","index","key"];function bu(n,t,e){let i=Xi(n,t,{practice:!0});for(let s of Up)i[s]=e[s];i.time=i.tick/120,i.items=Ms(i,i.index),(i.index+1)*336<i.length&&i.items.push(...Ms(i,i.index+1));for(let s of i.items)s.type==="gap"&&(s.chimed=e.chimed.includes(s.d)),s.passed=s.d+(s.width||0)<=i.d;return i}var Op={LOGIN_REQUIRED:"\u8BF7\u91CD\u65B0\u8FDB\u5165\u6E38\u620F\u4EE5\u8FDE\u63A5\u65C5\u5386",INVALID_PASSWORD:"\u8BF7\u6838\u5BF9\u623F\u95F4\u53E3\u4EE4",INVALID_INPUT:"\u8BF7\u68C0\u67E5\u8F93\u5165\u5185\u5BB9",INVALID_LEVEL:"\u8BF7\u5148\u901A\u5173\u524D\u4E00\u6761\u822A\u7EBF",ROOM_FULL:"\u623F\u95F4\u5DF2\u6EE1",NOT_A_MEMBER:"\u4E0D\u5728\u8FD9\u4E2A\u623F\u95F4\u4E2D",MATCH_CLOSED:"\u672C\u5C40\u5DF2\u7ED3\u675F",INVITATION_EXPIRED:"\u9080\u8BF7\u5DF2\u8FC7\u671F\u6216\u6BD4\u8D5B\u5DF2\u5F00\u59CB",INVITATION_NOT_FOUND:"\u627E\u4E0D\u5230\u6B64\u623F\u95F4\uFF0C\u8BF7\u6838\u5BF9\u623F\u95F4\u7801",WRONG_GAME:"\u8FD9\u662F\u5176\u4ED6\u6E38\u620F\u7684\u623F\u95F4",ROOM_NOT_FOUND:"\u623F\u95F4\u5DF2\u5931\u6548",ROOM_NOT_JOINABLE:"\u623F\u95F4\u5DF2\u5173\u95ED",ROOM_NOT_AVAILABLE:"\u623F\u95F4\u5DF2\u5173\u95ED",MATCH_QUEUE_ONLY:"\u5339\u914D\u623F\u95F4\u4E0D\u80FD\u76F4\u63A5\u52A0\u5165",INVITATION_UNAVAILABLE:"\u6B64\u623F\u95F4\u6682\u65F6\u4E0D\u80FD\u9080\u8BF7\u65C5\u4F34",CHAT_RATE_LIMIT:"\u8BF7\u95F4\u9694 3 \u79D2\u518D\u53D1\u8A00",FRIEND_LIMIT:"\u597D\u53CB\u6570\u91CF\u5DF2\u8FBE\u4E0A\u9650",RECIPIENT_UNAVAILABLE:"\u65C5\u4EBA\u5DF2\u79BB\u7EBF\u6216\u4E0D\u53EF\u63A5\u6536\u6D88\u606F",RECIPIENT_OFFLINE:"\u65C5\u4EBA\u5DF2\u79BB\u7EBF\uFF0C\u53EF\u4EE5\u5148\u52A0\u597D\u53CB",NOT_FRIENDS:"\u9700\u5148\u6210\u4E3A\u597D\u53CB",RATE_LIMITED:"\u7A0D\u7B49\u7247\u523B\u518D\u8BD5\uFF0C\u53D1\u8A00\u9700\u95F4\u9694 3 \u79D2",SESSION_EXPIRED:"\u8EAB\u4EFD\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u8FDE\u63A5",REFRESH_EXPIRED:"\u672C\u673A\u8EAB\u4EFD\u5DF2\u5931\u6548\uFF0C\u91CD\u65B0\u8FDB\u5165\u5C06\u5EFA\u7ACB\u65B0\u8EAB\u4EFD",IDENTITY_CHANGED:"\u65C5\u4EBA\u8EAB\u4EFD\u5DF2\u6539\u53D8\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u6E38\u620F",SESSION_CHANGED:"\u8EAB\u4EFD\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u6E38\u620F",STORAGE_UNAVAILABLE:"\u8BBE\u5907\u6CA1\u6709\u4FDD\u5B58\u65C5\u5386\uFF0C\u8BF7\u68C0\u67E5\u53EF\u7528\u7A7A\u95F4",RULE_VERSION_CHANGED:"\u8BF7\u66F4\u65B0\u6E38\u620F\u540E\u518D\u8054\u7F51",SERVICE_UNAVAILABLE:"\u6682\u65F6\u672A\u8FDE\u63A5\u5230\u9A7F\u7AD9\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",GAME_UNAVAILABLE:"\u4E91\u7AEF\u65C5\u5386\u6682\u672A\u5F00\u653E",LEVEL_LOCKED:"\u8BF7\u5148\u5B8C\u6210\u524D\u4E00\u6761\u822A\u7EBF",REWARD_EXPIRED:"\u8FD9\u8D9F\u822A\u884C\u7684\u8865\u7ED9\u5DF2\u8FC7\u671F",ACTIVE_ROOM:"\u8BF7\u5148\u8FD4\u56DE\u4E0A\u6B21\u623F\u95F4",GAME_CANCELLED:"\u8FD9\u573A\u822A\u884C\u5DF2\u7531\u9A7F\u7AD9\u64A4\u9500",RUN_FINISHED:"\u8FD9\u8D9F\u822A\u884C\u5DF2\u7ED3\u675F\uFF0C\u672A\u4EA7\u751F\u5956\u52B1",RUN_CLOSED:"\u8FD9\u8D9F\u822A\u884C\u5DF2\u7ECF\u5173\u95ED",RUN_NOT_FOUND:"\u822A\u7A0B\u8BB0\u5F55\u5DF2\u8FC7\u671F",ILLEGAL_ACTION:"\u8FD9\u8D9F\u822A\u884C\u672A\u901A\u8FC7\u6838\u9A8C",RUN_AHEAD_OF_TIME:"\u822A\u884C\u65F6\u949F\u6B63\u5728\u6821\u51C6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",GAME_DISABLED:"\u4E91\u7AEF\u65C5\u5386\u6682\u672A\u5F00\u653E",RUN_EXPIRED:"\u672C\u6B21\u822A\u7A0B\u6838\u9A8C\u5DF2\u8FC7\u671F",SEQUENCE_CONFLICT:"\u6570\u636E\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u8FDE\u63A5"};function Ss(n){return!n?.code&&/[\u4e00-\u9fff]/u.test(n?.message)?n:Object.assign(Error(Op[n?.code]??"\u9A7F\u7AD9\u6682\u672A\u53D7\u7406\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5"),{code:n?.code})}function Mu(){return globalThis.crypto?.randomUUID?.()??"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,n=>{let t=Math.floor(Math.random()*16);return(n==="x"?t:t&3|8).toString(16)})}function Fp(n){let t,e=null;return{getItem(i){return t=i,e},async refresh(){t&&(e=(await n.read(t))?.value??null)},async compareAndSet(i,s,r){t=i;let o=await n.read(i);if(e=o?.value??null,e!==s)return!1;try{return await n.write(i,r,o?.version??null),e=r,!0}catch{if(await this.refresh(),e!==s)return!1;throw Object.assign(Error(),{code:"STORAGE_UNAVAILABLE"})}}}}var kp=["NOT_A_MEMBER","INVITATION_NOT_FOUND","ROOM_NOT_FOUND","WRONG_GAME","RULE_VERSION_CHANGED","GAME_CANCELLED","MATCH_CLOSED","ROOM_NOT_AVAILABLE"],pr=n=>kp.includes(n?.code),Eo=n=>["IDENTITY_CHANGED","SESSION_CHANGED","REFRESH_EXPIRED","LOGIN_REQUIRED","IDENTITY_SCOPE_MISMATCH"].includes(n?.code),Bp=n=>["RULE_VERSION_CHANGED","RUN_EXPIRED","RUN_NOT_FOUND","ILLEGAL_ACTION","RUN_CLOSED","RUN_FINISHED","GAME_CANCELLED","SEQUENCE_CONFLICT","WRONG_GAME"].includes(n?.code),Su=n=>["SERVICE_UNAVAILABLE","SESSION_EXPIRED","RATE_LIMITED","RUN_AHEAD_OF_TIME"].includes(n?.code),$c=n=>n&&!["playing","waiting"].includes(n.status),wu=n=>!!vo({game:ni,room:n});function zp(n,t,e){let i=Promise.resolve(),s="expedition/"+encodeURIComponent(t)+"/"+e,r={seat:null,mail:[],order:null,run:null,seen:0},o={};function a(l){if(!l)return{version:1,playerId:e};let u=l.value;if(u?.version!==1||u.playerId!==e)throw Error("\u4E91\u7AEF\u56DE\u6267\u65E0\u6CD5\u8BC6\u522B\uFF0C\u8BF7\u66F4\u65B0\u6E38\u620F");return u}async function h(){let l=a(await n.read(s));Object.assign(o,l),(wu(l.seat)||Dn.includes(l.seat?.match))&&(r.seat=l.seat),Array.isArray(l.mail)&&(r.mail=l.mail.slice(-300)),r.order=l.order??null,r.run=l.run??null,r.seen=l.seen||0}function c(l){let u=JSON.parse(JSON.stringify(r[l])),f=i.then(async()=>{for(let d=0;d<3;d++){let m=await n.read(s),x=a(m),p=u;if(l==="mail")p=[...new Set([...x.mail||[],...u])].slice(-300);else if(l==="seen")p=u?(x.seen||0)|u:0;else if(x[l]!=null&&JSON.stringify(x[l])!==JSON.stringify(o[l])&&JSON.stringify(x[l])!==JSON.stringify(u))throw Error("\u53E6\u4E00\u7A97\u53E3\u6709\u672A\u786E\u8BA4\u7684\u56DE\u6267\uFF0C\u8BF7\u5148\u5B8C\u6210\u8BE5\u64CD\u4F5C");try{await n.write(s,{...x,[l]:p},m?.version??null),o[l]=p;return}catch{if(d===2)throw Error("\u672C\u673A\u65E0\u6CD5\u4FDD\u5B58\u56DE\u6267\uFF0C\u8BF7\u68C0\u67E5\u53EF\u7528\u7A7A\u95F4")}}});return i=f.catch(()=>{}),f}return{data:r,read:h,write:c,flush:()=>i}}async function Eu({storage:n,sdk:t,time:e,change:i,notice:s,services:r}){let o=r??nu({gameId:ni,ruleVersion:fr,storage:t||Fp(n)});o.savedOwner();let a;try{({playerId:a}=await o.session())}catch(J){throw Ss(J)}let h=zp(n,o.authority,a);await h.read();let{data:c,write:l}=h,u=!1,f=0,d=0,m=0,x=0,p,g,v,M,S,b={playerId:a,wallet:null,mail:null,seat:null,rooms:[],fault:"",now:()=>Date.now()+x,get pending(){return!!(c.order||c.run)},get returning(){return!!c.seat&&!b.seat},detach(){++d,S?.stop(),S=null,b.seat=null,i()},get seen(){return c.seen},remember(J){c.seen=J,l("seen").catch(P=>s(P.message))},get unread(){return!!b.mail&&(b.mail.incoming.length>0||b.mail.inbox.some(J=>b.unseen(J))||b.mail.announcements.some(J=>b.unseen(J,!0)||b.claimable(J)))},get locked(){return p||v||g||M},unseen(J,P=!1){return(P||J.playerId!==a)&&!c.mail.includes((P?"a/":"m/")+J.id)},mark(J,P=!1){b.unseen(J,P)&&(c.mail=[...c.mail.slice(-299),(P?"a/":"m/")+J.id],i(),l("mail").catch(Q=>s(Q.message)))},claimable(J){return J.coins>0&&b.now()<J.compensation?.claimUntil&&!b.wallet.receipts.includes("bulletin:"+J.id)},messages:C,refreshWallet:_,recover:Et,order:R,rename:D,friend:N,send:O,list:k,board:F,create:J=>q(async()=>(await U(),o.createRoom(J))),join:(J,P)=>q(async()=>(await U(),o.joinRoom({code:J,password:P}))),match:J=>q(()=>rt(J)),ready:J=>q(()=>o.roomAction({code:b.seat.code,operation:"ready",body:{ready:J}}),!0),leave:yt,rematch:vt,refreshRoom:j,forget:ot,session:()=>a,start:Y,settle:ft,cancel:it,get driver(){return S},set driver(J){S=J},get roomStamp(){return d},get syncedAt(){return b.seat?.arrived??e()},async sync(J,P){if(p||u||b.seat?.code!==J)return null;let Q=d,$=await y(()=>P?o.roomAction({code:J,operation:"actions",body:P}):o.getRoom({code:J}));return Q!==d||J!==b.seat?.code||u?null:V($)},async close(){u=!0,S?.stop(),await h.flush()}};async function y(J){if(u)throw Error("\u822A\u7A0B\u5DF2\u5173\u95ED");try{if((await o.session()).playerId!==a)throw Object.assign(Error(),{code:"IDENTITY_CHANGED"});let P=await J();if(u||o.savedOwner()?.playerId!==a)throw Object.assign(Error(),{code:"IDENTITY_CHANGED"});return P}catch(P){throw Ss(P)}}let E=(J,P)=>y(()=>o.club(J,P,a));async function C(){let J=++m,P=await E("lobby");m!==J||P.me.id!==a||(b.mail=P,i())}function w(J){++f,x=J.serverNow-Date.now(),b.wallet=J.wallet,b.prize=J.prize,i()}async function _(){let J=++f,P=await E("wallet");J===f&&w(P)}async function A(){let J=c.order,P;try{P=await E("wallet",J)}catch(Q){throw!Su(Q)&&!Eo(Q)&&Q.code&&(c.order=null,await l("order").catch($=>s($.message))),Q}return w(P),c.order=null,await l("order").catch(Q=>s(Q.message)),P.message}async function R(J,P=""){if(M)throw Error("\u4E0A\u4E00\u4EFD\u56DE\u6267\u6B63\u5728\u8DEF\u4E0A");M=!0;try{if(c.order)return"\u4E0A\u6B21\u64CD\u4F5C\u5DF2\u786E\u8BA4 \xB7 "+await A();c.order={action:J,id:P,requestId:Mu()};try{await l("order")}catch(Q){throw c.order=null,Q}return await A()}finally{M=!1}}async function D(J){return await y(()=>o.updateProfile({nickname:J})),await C(),"\u5DF2\u66F4\u6362\u6635\u79F0"}async function N(J,P){return await E("friends",{action:J,playerId:P}),await C(),{request:"\u5DF2\u53D1\u51FA\u597D\u53CB\u7533\u8BF7",accept:"\u5DF2\u7ED3\u4E3A\u65C5\u4F34",decline:"\u5DF2\u5A49\u62D2",withdraw:"\u5DF2\u64A4\u56DE\u7533\u8BF7",remove:"\u5DF2\u89E3\u9664\u597D\u53CB\u5173\u7CFB"}[J]}async function O(J,P={}){await E("messages",{text:J,...P,requestId:Mu()}),await C()}async function U(){let{versions:J}=await o.metadata();if(J?.multiplayer!==fr)throw Ss({code:"RULE_VERSION_CHANGED"})}async function k(){b.rooms=(await y(()=>o.listRooms())).rooms.filter(J=>J.version===fr),i()}async function F(J){if(J.board!=="endless")return E("rankings",J);let P=await y(()=>o.leaderboard({boardId:"endless"})),Q=$=>({rank:$.rank,name:$.nickname||$.name,value:$.score,time:$.secondary});return{entries:P.top.map(Q),me:P.me?Q(P.me):null}}async function V(J){if(J.version!==fr)throw Ss({code:"RULE_VERSION_CHANGED"});if(J.game!==ni||J.players[J.you]?.id!==a)throw Ss({code:"NOT_A_MEMBER"});return++d,J.arrived=e(),b.seat=J,b.fault="",c.seat!==J.code&&(c.seat=J.code,await l("seat").catch(P=>s(P.message))),i(),J}async function q(J,P=!1){if(b.returning)throw Error("\u5148\u4ECE\u7ADE\u9010\u9875\u9762\u6062\u590D\u4E0A\u6B21\u623F\u95F4");if(p||!P&&b.seat&&!$c(b.seat))throw Error("\u8BF7\u5148\u8FD4\u56DE\u5DF2\u6709\u623F\u95F4\u6216\u9000\u51FA");p=!0,++d;try{return await V(await y(J))}finally{p=!1}}async function rt(J){if(!Dn.includes(J))throw Error("\u8BF7\u9009\u62E9\u7ADE\u9010\u822A\u7EBF");b.detach(),c.seat={match:J};try{await l("seat")}catch(P){throw c.seat=null,P}try{return await o.match({mode:J})}catch(P){if(Su(P)||!P.code)try{return await o.match({mode:J,recover:!0})}catch(Q){if(!pr(Q))throw Error("\u5339\u914D\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u56DE\u7ADE\u9010\u9875\u6062\u590D\u623F\u95F4")}throw await ot(),P}}async function j(){let J=c.seat;if(!J||p||v||S)return;let P=d;v=!0;try{let Q=await y(()=>typeof J=="object"?o.match({mode:J.match,recover:!0}):o.getRoom({code:J}));if(P===d&&c.seat===J)return await V(Q)}catch(Q){if(P!==d)return;throw pr(Q)&&(await ot(),typeof J=="object"&&(Q.message="\u5339\u914D\u5DF2\u7ED3\u675F\uFF0C\u53EF\u91CD\u65B0\u5339\u914D")),b.fault=Q.message,i(),Q}finally{v=!1}}async function ot(){c.seat=null,b.detach(),await l("seat").catch(J=>s(J.message))}async function yt(){if(p)return;p=!0,++d;let J=c.seat;try{if(typeof J=="object"&&J?.match)throw Error("\u8BF7\u5148\u6062\u590D\u5339\u914D\uFF0C\u518D\u53D6\u6D88\u6216\u9000\u51FA");if(J&&!$c(b.seat))try{await y(()=>o.roomAction({code:J,operation:"leave"}))}catch(P){if(!pr(P))throw P}await ot()}finally{p=!1}}async function vt(J){return q(async()=>{let P=b.seat;if(P.quickMatch)return rt(P.mode);await U();let Q=await o.roomAction({code:P.code,operation:"rematch"});if(!wu(Q.rematch))throw Error("\u672A\u80FD\u5EFA\u7ACB\u4E0B\u4E00\u7A0B");return o.joinRoom({code:Q.rematch,password:J})},!0)}async function Y(J,P){if(b.seat&&!$c(b.seat)||b.returning)throw Error("\u8BF7\u5148\u4ECE\u7ADE\u9010\u9875\u8FD4\u56DE\u4E0A\u6B21\u623F\u95F4\u6216\u9000\u51FA");await Et();let Q=await y(()=>o.startRun({playerId:a,...vu(J,P)})),$={runId:Q.id,seq:0,batches:[],ticks:0},tt=!1,st=!1,Tt=-1/0;async function ct(){if(!(tt||st||$.batches.length<2||e()-Tt<2e3)){Tt=e(),tt=!0;try{let Vt=$.seq+1;await y(()=>o.appendFrames({runId:Q.id,seq:Vt,frames:$.batches[0]})),st||($.seq=Vt,$.batches.shift())}catch{}finally{tt=!1}}}function _t(Vt,Gt){st||((!$.batches.length||$.ticks+Gt>1200||$.batches[$.batches.length-1].length>=540)&&($.batches.push([]),$.ticks=0),dr($.batches[$.batches.length-1],Vt,Gt),$.ticks+=Gt,$.batches.length>1&&ct())}return{seed:Q.seed,stats:Q.stats,fair:P,input:_t,runId:Q.id,log:$,stop(){st=!0}}}async function it(J){J&&(J.stop(),await y(()=>o.cancelRun({runId:J.runId,playerId:a})).catch(()=>{}),o.discardRun?.(J.runId))}async function ht(J){let{runId:P}=J;try{let Q=await y(()=>o.getRun({runId:P,playerId:a}));if(Q.status==="finished"&&!Q.settlement)throw Ss({code:"RUN_FINISHED"});let $=Q.settlement;if(!$){let tt=J.seq;for(let st of J.batches)tt++,await y(()=>o.appendFrames({runId:P,seq:tt,frames:st}));$=await y(()=>o.finishRun({runId:P,seq:tt}))}return await _().catch(()=>s("\u6210\u7EE9\u5DF2\u786E\u8BA4\uFF0C\u53EF\u5728\u7ADE\u9010\u9875\u5237\u65B0\u65C5\u5386")),c.run=null,await l("run").catch(tt=>s(tt.message)),o.discardRun?.(P),$}catch(Q){throw Bp(Q)&&(c.run=null,await l("run").catch($=>s($.message)),o.discardRun?.(P),Q.retired=!0),Q}}function At(){return g||(g=ht(c.run).finally(()=>{g=null})),g}async function ft(J){return J.stop(),c.run=J.log,await l("run").catch(()=>s("\u672C\u673A\u672A\u4FDD\u5B58\u822A\u7A0B\uFF0C\u786E\u8BA4\u524D\u8BF7\u4FDD\u6301\u6B64\u7A97\u53E3\u5F00\u542F")),At()}async function Et(){if(c.order&&!M){M=!0;try{s("\u4E0A\u6B21\u64CD\u4F5C \xB7 "+await A())}finally{M=!1}}if(c.run)try{return await At()}catch(J){if(!J.retired)throw J;s(J.message+" \xB7 \u53EF\u91CD\u65B0\u51FA\u53D1")}}return await Promise.all([_(),C()]),await Et().catch(J=>s(J.message)),c.seat&&await j().catch(J=>s(J.message)),b}var Vp={poses:"poses",skyport:"skyport",couriers:"couriers",relics:"relics",cover:"cover",night:"vistas/orbit",jade:"vistas/falls",dusk:"vistas/rail"};async function Cu(n,t=Vp){let e={};return await Promise.all(Object.entries(t).map(async([i,s])=>{e[i]=await n("./art/"+s+".webp")})),e}var jt="#fff5de",Xt="#ffdb89",fe="#8ff6ff",Kc="#322032",ii=Math.PI*2,Tu='KaiTi,STKaiti,"Kaiti SC","Songti SC","Noto Serif CJK SC",SimSun,serif',To='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',jc=[0,308,605,893,1246],Gp=[[0,323,630,941,1263],[0,310,636,955,1263],[0,316,641,928,1263],[0,325,615,948,1263]],Au={gold:["#283e68","#0b1938","#ffdb91","#c59053"],sea:["#146375","#063145","#91f3f6","#51bfce"],rose:["#763f62","#371c43","#ffd0ba","#f69098"],night:["#443074","#140f33","#ffdead","#bea0ff"],jade:["#1a6764","#062f40","#fff1a5","#74dabe"]};function Ru(n,t,{width:e,height:i,scale:s=1,safe:r={},tint:o="gold",pressed:a="",time:h=0,reduced:c=!1}){let l=n,u=[],{top:f=0,bottom:d=0,left:m=0,right:x=0}=r,p=Math.min((e-m-x)/844,(i-f-d)/396),g=m+(e-m-x-844*p)/2,v=f+(i-f-d-396*p)/2,M=-g/p,S=-v/p,b=e/p,y=i/p,C=((r.tap?.project(844,396,p,g,v).rightAt(824,2,62)??824)-255)/569,w=P=>255+(P-255)*C,_=Au[o]||Au.gold,A=c?0:h/1e3;l.setTransform(s*p,0,0,s*p,s*g,s*v),l.textBaseline="middle",l.lineJoin="round",l.lineCap="round";function R(P,Q,$,tt,st=0){if(l.beginPath(),!st){l.rect(P,Q,$,tt);return}st=Math.min($/2,tt/2,st),l.moveTo(P+st,Q),l.lineTo(P+$-st,Q),l.quadraticCurveTo(P+$,Q,P+$,Q+st),l.lineTo(P+$,Q+tt-st),l.quadraticCurveTo(P+$,Q+tt,P+$-st,Q+tt),l.lineTo(P+st,Q+tt),l.quadraticCurveTo(P,Q+tt,P,Q+tt-st),l.lineTo(P,Q+st),l.quadraticCurveTo(P,Q,P+st,Q),l.closePath()}function D(P,Q,$=1){P&&(l.fillStyle=P,l.fill()),Q&&(l.lineWidth=$,l.strokeStyle=Q,l.stroke())}function N(P,Q=6){l.shadowColor=P,l.shadowBlur=Q*s*p}function O(P,Q,$,tt,...st){let Tt=l.createLinearGradient(P,Q,$,tt);return st.forEach((ct,_t)=>Tt.addColorStop(_t/(st.length-1),ct)),Tt}function U(P,Q,$,tt,st="#ffeac785",Tt=1){l.beginPath(),l.moveTo(P,Q),l.lineTo($,tt),D(null,st,Tt)}function k(P,Q,$,tt,st,Tt=1){l.beginPath(),l.arc(P,Q,$,0,ii),D(tt,st,Tt)}function F(P,Q,$,tt=Xt,st=!0){l.save(),st&&N("#ffb748",$*1.5),l.beginPath();for(let Tt=0;Tt<8;Tt++){let ct=Tt%2?$*.23:$,_t=Tt*ii/8;Tt?l.lineTo(P+Math.cos(_t)*ct,Q+Math.sin(_t)*ct*1.23):l.moveTo(P+ct,Q)}l.closePath(),D(tt),l.restore()}function V(P,Q,$,tt=Xt){U(P-$/2,Q,P+$/2,Q,O(P-$/2,Q,P+$/2,Q,"#fff4c300",tt,"#fff4c300"),1.35),F(P,Q,4.5,tt)}function q(P,Q,$,tt=20,st=jt,Tt=800,ct="center",_t="bold"){l.save(),l.textAlign=ct,l.font=_t+" "+tt+"px "+(tt>=26?Tu:To),l.fillStyle=st,st!==Kc&&(N("#07142d",4),l.shadowOffsetY=1.4*p*s),l.fillText(String(P),Q,$,Tt),l.restore()}function rt(P,Q,$,tt,st,Tt=2,ct=jt,_t="left"){let Vt=[],Gt="";l.save(),l.font="bold "+tt+"px "+(tt>=26?Tu:To);for(let I of Array.from(String(P)))(I===`
`||Gt&&l.measureText(Gt+I).width>st)&&(Vt.push(Gt),Gt=""),I!==`
`&&(Gt+=I);Gt&&Vt.push(Gt),l.restore();for(let I=0;I<Math.min(Tt,Vt.length);I++)q(Vt.length>Tt&&I===Tt-1?Vt[I].slice(0,-1)+"\u2026":Vt[I],Q,$+I*tt*1.32,tt,ct,st,_t);return Vt.length}function j(P,Q,$,tt,st,Tt=0,ct=0,_t=1,Vt="cover",Gt=0){let I=t[P];if(!I?.width||!I.height)return;let T=I.width/_t,B=I.height/_t,K=(Vt==="cover"?Math.max:Math.min)(tt/T,st/B)/(1-Gt*2),at=Math.min(tt,T*K),X=Math.min(st,B*K);l.drawImage(I,Tt*T+(T-at/K)/2,ct*B+(B-X/K)/2,at/K,X/K,Q+(tt-at)/2,$+(st-X)/2,at,X)}function ot(P,Q,$,tt,st=!1){l.save(),st&&N("#ffc259",10);let Tt=P%4,ct=Math.floor(P/4),_t=Gp[ct],Vt=_t[Tt+1]-_t[Tt],Gt=jc[ct+1]-jc[ct],I=tt/Math.max(Vt,Gt);l.drawImage(t.relics,_t[Tt],jc[ct],Vt,Gt,Q-Vt*I/2,$-Gt*I/2,Vt*I,Gt*I),l.restore()}function yt(P,Q,$,tt,st=18,Tt=Xt){l.save(),R(Q-tt/2,$-tt/2,tt,tt,st),l.clip(),j("couriers",Q-tt/2,$-tt/2,tt,tt,P%2,Math.floor(P/2),2,"cover",.013),l.restore(),R(Q-tt/2,$-tt/2,tt,tt,st),D(null,Tt,2)}function vt(P,Q,$,tt,st){let Tt=t.poses;if(!Tt)return;let ct=Tt.width/4,_t=Tt.height/3,Vt=tt*_t/ct;l.drawImage(Tt,P*ct,st*_t,ct,_t,Q-tt/2,$-Vt/2,tt,Vt)}function Y(P){let Q=(P.x-g)/p+9,$=(P.y-v)/p+7,tt=Math.sin(A*3.7);F(Q+tt*2,$,9+tt*2,"#fff7af"),F(Q+11,$+5,3.7-tt,"#fffdf0")}function it(P="skyport",Q=.12){l.fillStyle="#091733",l.fillRect(M,S,b,y),j(P,M,S,b,y),l.fillStyle="rgba(7,16,49,"+Q+")",l.fillRect(M,S,b,y),l.fillStyle=O(0,S,0,S+y,"#081535cf","#10224c00","#06103900","#0a183b21","#041431c7"),l.fillRect(M,S,b,y);for(let $=0;$<45;$++){let tt=M+(($*971.5+3*Math.sin(A+$))%b+b)%b,st=S+y-($*72.3+A*(3+$%11))%y;l.save(),l.globalAlpha=.53+.35*Math.sin($+A*1.31),$%4?k(tt,st,1.4,"#ffdc91"):F(tt,st,2.4+$%4,"#fff1b4"),l.restore()}}function ht(P,Q,$,tt,st=.85,Tt=18){l.save(),l.globalAlpha*=st,R(P,Q,$,tt,Tt),D(O(P,Q,P+$*.6,Q+tt,_[0],_[1],"#091634"),_[2],1.3),l.restore()}function At(P,Q,$,tt,st,Tt,ct,_t=!1){if(_t)return;let Vt=Math.max(44,st*p),Gt=Math.max(44,Tt*p);u.push({id:P,title:Q,act:ct,x:p*$+g-Vt/2,y:p*tt+v-Gt/2,w:Vt,h:Gt})}function ft(P,Q,$,tt,st,Tt,ct={}){tt===33&&$>255&&C<1&&($=w($),st*=C);let{height:_t=50,primary:Vt=!1,selected:Gt=!1,disabled:I=!1,icon:T,small:B=!1,detail:K="",size:at=B?18:23,aria:X=Q}=ct,St=P===a;At(P,X,$,tt,st,Math.max(_t,57),Tt,I),l.save(),l.translate($,tt),St&&l.scale(.95,.95),I&&(l.globalAlpha*=.75);let pt=-st/2,Ct=-_t/2,It=Vt||Gt,ut=Wt=>{if(!Vt){R(pt+Wt,Ct+Wt,st-2*Wt,_t-2*Wt,_t*.5);return}let z=st/2-Wt,dt=z-Math.min(18,st*.15),xt=_t/2-Wt;l.beginPath(),l.moveTo(-z,0),l.lineTo(-dt,-xt),l.lineTo(dt,-xt),l.lineTo(z,0),l.lineTo(dt,xt),l.lineTo(-dt,xt),l.closePath()};ut(0),N(Gt?"#ffb74a":"#081125",7),D(It?O(0,Ct,0,-Ct,"#ffce82","#fffbea","#fff6e3","#eeb46e"):O(0,Ct,0,-Ct,_[0]+"ee",_[1]+"f5","#14274ae8"),"#532e13",3.7),l.shadowBlur=0,ut(0),D(null,I?"#b1b2b8":_[2],1.55),It&&(ut(3.2),D(null,"#ae622e",.95));let bt=T!==void 0,Dt=bt?Math.min(58,_t*.98,st*.28):0,Ut=bt?(Dt+8)/2:0,Mt=st-(Vt?38:26)-(bt?Dt+8:0);bt&&ot(T,pt+Dt/2+12,0,Dt,Gt),q(Q,Ut,K?-9:0,at,It?Kc:I?"#c3cad9":jt,Mt),K&&q(K,Ut,12,15,It?Kc:Xt,Mt),l.restore(),ct.dot&&k($+st/2-7,tt-_t/2+6,6.5,"#ff483b","#ffe397",1.4)}function Et(P,Q="\u8FD4\u56DE"){At("back",Q,44,33,66,60,P),k(44,33,a==="back"?18:21,"#091937ca",Xt,1.6),U(33,33,55,33,jt,2.2),U(33,33,41,25,jt,2.2),U(33,33,41,41,jt,2.2)}function J(P,Q,$,tt,st,Tt,ct){R(P,Q,$,tt,tt/2),D("#030e22b8",Xt,1.2),st>0&&(R(P+2,Q+2,Math.max(1,($-4)*Math.min(1,st)),tt-4,tt/2-2),D(O(P,Q,P+$,Q,Tt,ct)),F(P+2+($-4)*Math.min(1,st),Q+tt/2,tt*.53,"#fff9c2"))}return{c:l,art:t,hot:u,pressed:a,t:A,unit:p,headerX:w,fit:C,xmin:M,ymin:S,W:b,H:y,paint:D,shade:N,rect:R,grad:O,line:U,circle:k,star:F,rule:V,label:q,wrap:rt,picture:j,icon:ot,hero:yt,pose:vt,glint:Y,backdrop:it,panel:ht,hit:At,button:ft,back:Et,gauge:J}}var nn=n=>n&&["playing","waiting"].includes(n.status),mr=n=>n?.status==="waiting"&&!n.quickMatch&&n.players.length===1,Gn=n=>n.host.club;function bi(n){n.open("room")}function Iu(n,t){if(!/^[0-9A-F]{12}$/.test(t))return n.notify("\u8BF7\u8F93\u5165 12 \u4F4D\u623F\u95F4\u7801");n.go("invite",{code:t})}async function Hp(n){let t=Gn(n).seat,e;if(!(t.locked&&t.rematch&&(e=await n.host.ask("\u518D\u8D5B \xB7 \u539F\u623F\u95F4\u53E3\u4EE4","",64,!0),!e))){try{await Gn(n).rematch(e)}catch(i){if(i.code!=="INVALID_PASSWORD"||e)throw i;if(e=await n.host.ask("\u518D\u8D5B \xB7 \u539F\u623F\u95F4\u53E3\u4EE4","",64,!0),!e)return;await Gn(n).rematch(e)}bi(n)}}function Wp(n,t,e){let i=Gn(t),s=i.rooms,r=nn(i.seat);n.button("refresh","\u5237\u65B0",566,33,127,()=>i.list(),{small:!0}),n.button("create","\u521B\u5EFA\u623F\u95F4",130,99,195,()=>r?bi(t):t.go("create"),{primary:!0,size:20}),n.button("code","\u8F93\u5165\u623F\u95F4\u7801",358,99,213,async()=>{if(r)return bi(t);let a=await t.host.ask("\u623F\u95F4\u7801 \xB7 12 \u4F4D","",12);a&&Iu(t,a.toUpperCase())},{small:!0,icon:12}),n.button("rules","\u89C4\u5219",560,99,128,()=>t.go("rules"),{small:!0,icon:4}),r&&n.button("return","\u8FD4\u56DE\u623F\u95F4",729,99,162,()=>bi(t),{small:!0}),n.panel(31,135,782,126,.9);let o=t.paginate(n,Math.ceil(s.length/2));s.length||(n.icon(5,210,197,102,!0),n.label("\u6682\u65E0\u623F\u95F4\uFF0C\u53EF\u4EE5\u521B\u5EFA\u516C\u5F00\u623F",479,195,21,jt,494));for(let[a,h]of s.slice(o*2,o*2+2).entries()){let c=165+a*66,l=h.players[0];n.label(Ve(h.mode)?.name||"\u7ADE\u9010",59,c,21,Xt,142,"left"),n.label(l.nickname||l.name,213,c,19,jt,204,"left"),n.label(h.playerCount+"/"+h.capacity+" \xB7 "+h.code,555,c,17,fe,240);let u=h.players.some(f=>f.id===i.playerId);n.button("join"+a,u?"\u8FD4\u56DE":h.canJoin?"\u52A0\u5165":"\u5DF2\u6EE1",742,c,111,()=>u&&r?bi(t):Iu(t,h.code),{small:!0,height:43,disabled:!h.canJoin&&!u})}e.note=e.error||"\u53E3\u4EE4\u623F\u9700\u7528\u623F\u95F4\u7801\u52A0\u5165"}function qp(n,t,e){e.course??(e.course=0),n.panel(39,75,766,247,.91),n.label("\u9009\u62E9\u822A\u7EBF",78,118,21,Xt,126,"left"),Dn.forEach((i,s)=>n.button(i,Ve(i).name,300+187*s,118,174,()=>{e.course=s},{small:!0,selected:s===e.course})),n.label("\u623F\u95F4\u7C7B\u578B",78,192,21,Xt,126,"left"),n.button("public","\u516C\u5F00\u623F",337,192,225,()=>{e.private=!1,e.visitedType=!0},{selected:!e.private}),n.button("private","\u53E3\u4EE4\u623F",607,192,225,()=>{e.private=!0,e.visitedType=!0},{selected:e.private}),n.button("open","\u5EFA\u7ACB\u623F\u95F4",422,274,235,async()=>{let i={mode:Dn[e.course],visibility:e.private?"private":"public"};if(e.private){let s=await t.host.ask("\u8BBE\u7F6E\u53E3\u4EE4 \xB7 4 \u81F3 64 \u4F4D","",64,!0);if(s===null)return;if(s.length<4)return t.notify("\u53E3\u4EE4\u81F3\u5C11\u9700\u8981 4 \u4F4D");i.password=s}await Gn(t).create(i),bi(t)},{primary:!0}),e.note=e.private?"\u4EC5\u5206\u4EAB\u623F\u95F4\u7801\uFF0C\u53E3\u4EE4\u79C1\u4E0B\u544A\u77E5":"\u516C\u5F00\u623F\u53EF\u5728\u5927\u5385\u62DB\u52DF"}function Xp(n,t,e){let i=Gn(t);n.panel(109,76,626,247,.9),n.icon(12,197,164,116,!0),n.label("\u623F\u95F4\u7801 "+e.code,467,143,25,Xt,390),n.label("\u53CC\u65B9\u51C6\u5907\u540E\u542F\u7A0B",467,197,20,fe,398),n.button("join","\u786E\u8BA4\u52A0\u5165",422,275,253,async()=>{if(!i)return t.notify("\u8BF7\u5728\u8054\u7F51\u6E20\u9053\u5305\u4E2D\u6253\u5F00\u9080\u8BF7");if(nn(i.seat))return i.seat.code===e.code?bi(t):t.notify("\u5F53\u524D\u4ECD\u5728\u623F\u95F4\uFF0C\u8BF7\u5148\u9000\u51FA");try{await i.join(e.code)}catch(s){if(s.code!=="INVALID_PASSWORD")throw s;let r=await t.host.ask("\u8FD9\u95F4\u623F\u9700\u8981\u53E3\u4EE4","",64,!0);if(!r)return;await i.join(e.code,r)}bi(t)},{primary:!0}),e.note="\u5206\u4EAB\u94FE\u63A5\u4E0D\u4F1A\u9644\u5E26\u53E3\u4EE4"}function Qc(n){let t=Gn(n)?.seat;if(!t)return!1;let e=async()=>{await Gn(n).leave(),n.open("race")};return nn(t)?(n.confirm(t.quickMatch?"\u53D6\u6D88\u672C\u6B21\u5339\u914D":"\u9000\u51FA\u623F\u95F4","\u9000\u51FA\u540E\u672C\u6B21\u7ADE\u9010\u5C06\u7ED3\u675F\u3002",e,t.quickMatch?"\u53D6\u6D88\u5339\u914D":"\u786E\u8BA4\u9000\u51FA"),!0):(n.run(e),!0)}function Yp(n,t,e){let i=Gn(t),s=i.seat;if(!s){n.label("\u672C\u6B21\u623F\u95F4\u5DF2\u5173\u95ED",422,178,26);return}let r=s.status==="waiting",o=s.status==="playing",a=s.status==="finished",h=!!s.quickMatch,c=s.players[s.you].ready;mr(s)&&s.visibility==="public"&&!s.locked&&n.button("recruit","\u5927\u5385\u62DB\u52DF",396,33,151,()=>t.go("lobby"),{small:!0,icon:12}),n.button("rules","\u89C4\u5219",565,33,128,()=>t.go("rules"),{small:!0,icon:4}),n.panel(28,74,788,183,.89),n.label(Ve(s.mode).name,67,104,23,Xt,168,"left"),n.label(h?"\u968F\u673A\u5339\u914D":(s.locked?"\u53E3\u4EE4\u623F":s.visibility==="public"?"\u516C\u5F00\u623F":"\u597D\u53CB\u623F")+"   "+s.code,420,104,19,jt,358),n.label(r?h?"\u5BFB\u627E\u65C5\u4F34\u2026":"\u7B49\u5F85\u51C6\u5907":o?"\u5373\u5C06\u542F\u7A0B":a?"\u7ADE\u9010\u7ED3\u675F":"\u623F\u95F4\u5DF2\u5173\u95ED",781,104,19,fe,168,"right");for(let l=0;l<2;l++){let u=s.players[l],f=101+413*l,d=s.you===l;u?n.hero(d?0:1,f,185,95,13):n.icon(15,f,184,87),n.label(u?(d?"\u4F60 \xB7 ":"")+(u.nickname||u.name):"\u7B49\u5F85\u65C5\u4F34",f+67,161,21,jt,206,"left"),n.label(u?"\u7F16\u53F7 "+u.publicId:h?"\u914D\u5BF9\u540E\u81EA\u52A8\u5F00\u59CB":"\u5206\u4EAB\u94FE\u63A5\u6216\u7AD9\u5185\u9080\u8BF7",f+67,193,17,fe,204,"left"),u&&n.label(r?u.ready?"\u5DF2\u51C6\u5907":"\u672A\u51C6\u5907":a?"\u79EF\u5206 "+(s.results?.[l]?.rated?"+"+u.result.score:"\u4E0D\u8BA1"):"",f+67,225,18,Xt,202,"left")}n.star(422,179,14),n.button("leave",r&&h?"\u53D6\u6D88\u5339\u914D":nn(s)?"\u9000\u51FA\u623F\u95F4":"\u79BB\u5F00",124,297,178,()=>Qc(t),{small:!0}),mr(s)&&(n.button("share","\u5206\u4EAB\u94FE\u63A5",306,297,164,()=>t.host.share({room:s.code}),{small:!0,icon:12}),n.button("invite","\u9080\u8BF7\u65C5\u4F34",493,297,174,()=>t.go("people",{tab:"friends"}),{small:!0,icon:0})),r&&!h&&n.button("ready",c?"\u53D6\u6D88\u51C6\u5907":"\u51C6\u5907\u51FA\u53D1",703,297,217,()=>i.ready(!c),{primary:!c,selected:c}),nn(s)||n.button("rematch",h?"\u518D\u5339\u914D\u4E00\u6B21":"\u518D\u8D5B\u4E00\u7A0B",681,297,234,()=>Hp(t),{primary:!0}),r&&h&&n.label("\u81EA\u52A8\u914D\u5BF9 \xB7 \u5269\u4F59 "+Math.max(0,Math.ceil((s.deadline-i.now())/1e3))+" \u79D2",539,297,21,Xt,507),e.note=i.fault||(!h&&s.rematch?"\u5BF9\u624B\u9080\u8BF7\u518D\u8D5B":"\u7EDF\u4E00\u5C5E\u6027 \xB7 \u7ADE\u9010\u65E0\u6CD5\u6682\u505C")}var Jp=["progress","level-score","level-time","points","win-rate","endless"],Zp=["\u901A\u5173\u8FDB\u5EA6","\u822A\u7EBF\u5F97\u5206","\u6700\u77ED\u7528\u65F6","\u7ADE\u9010\u79EF\u5206","\u7ADE\u9010\u80DC\u7387","\u65E0\u5C3D\u5F97\u5206"];async function Ao(n,t){t.board??(t.board=0),t.level??(t.level=1),t.index=0;let e=Jp[t.board],i=t.request=(t.request||0)+1,s=t.board>=3?{board:e}:t.board?{board:e,mode:"campaign",level:t.level}:{board:e,mode:"campaign"};t.data=null,t.error=null;try{let r=await Gn(n).board(s);i===t.request&&(t.data=r)}catch(r){i===t.request&&(t.error=r.message)}n.changed()}function $p(n,t,e){let i=e.data,s=t.paginate(n,Math.ceil((i?.entries.length||0)/4),356,297);Zp.forEach((a,h)=>n.button("board"+h,a,94+131*h,99,122,()=>(e.board=h,Ao(t,e)),{small:!0,selected:e.board===h})),e.board===1||e.board===2?n.button("route",Ve(Zc[e.level-1]).name+"  \u203A",495,33,235,()=>(e.level=e.level%4+1,Ao(t,e)),{small:!0}):n.button("refresh","\u5237\u65B0",554,33,139,()=>Ao(t,e),{small:!0}),n.panel(44,134,756,125,.9);let r=a=>[a.value+" \u5173",a.value+" \u5206",(a.value/1e3).toFixed(3)+" \u79D2",a.value+" \u5206",a.value+"% ("+a.wins+"/"+a.played+")",a.value+" \u5206"][e.board];i?.entries?.length||n.label(e.error||(i?"\u6682\u65E0\u6838\u9A8C\u6210\u7EE9":"\u52A0\u8F7D\u699C\u5355\u2026"),422,199,22,jt,660),i?.entries.slice(s*4,s*4+4).forEach((a,h)=>{let c=153+h*29;n.label(a.rank,90,c,19,a.rank<=3?Xt:jt),n.label(a.name,141,c,18,jt,237,"left"),n.label(e.board===5?(a.time/1e3).toFixed(1)+" \u79D2":"\u7F16\u53F7 "+a.publicId,394,c,17,fe,185,"left"),n.label(r(a),761,c,19,Xt,187,"right")}),!s&&!(i?.entries?.length>4)&&n.label(i?.me?"\u6211\u7684\u6392\u540D\u3000"+i.me.rank+"\u3000\xB7\u3000"+r(i.me):"\u6211\u7684\u6392\u540D\u3000\u6682\u65E0",303,297,21,jt,463);let o=e.board===5?"endless":Zc[e.level-1];n.button("fair","\u516C\u5E73\u6311\u6218",687,297,218,()=>t.go("records",{index:ze.findIndex(a=>a.id===o),fair:!0}),{primary:!0,size:21}),e.note=i?.entries?.length>4&&i.me?"\u6211\u7684\u6392\u540D "+i.me.rank+" \xB7 "+r(i.me):""}var ws={titles:{rooms:"\u597D\u53CB\u623F\u95F4",room:"\u540C\u884C\u4E91\u821F",create:"\u521B\u5EFA\u623F\u95F4",invite:"\u540C\u884C\u9080\u8BF7",rankings:"\u6392\u884C\u699C"},hints:{rooms:["create","\u521B\u5EFA\u516C\u5F00\u623F\u6216\u53E3\u4EE4\u623F"],create:["private","\u53E3\u4EE4\u623F\u4EC5\u51ED\u53E3\u4EE4\u52A0\u5165"],invite:["join","\u786E\u8BA4\u52A0\u5165\uFF0C\u53E3\u4EE4\u623F\u9700\u53E6\u586B\u53E3\u4EE4"],room:["ready","\u53CC\u65B9\u51C6\u5907\u540E\u51FA\u53D1\uFF0C\u8D5B\u4E2D\u4E0D\u80FD\u6682\u505C"],queue:["leave","\u914D\u5BF9\u540E\u5012\u8BA1\u65F6\uFF0C\u7B49\u5F85\u65F6\u53EF\u53D6\u6D88"],rematch:["rematch","\u518D\u8D5B\u539F\u623F\u597D\u53CB\uFF0C\u5339\u914D\u5C40\u91CD\u65B0\u914D\u5BF9"],rankings:["board1","\u822A\u7EBF\u699C\u53EF\u5207\u6362\u5173\u5361"]},rooms:Wp,create:qp,invite:Xp,room:Yp,rankings:$p,refreshBoard:Ao};async function Pu(n,t,e){let i;try{return await Promise.race([n,new Promise(s=>{i=setTimeout(()=>{s(null),e&&n.then(e).catch(()=>{})},t)})])}finally{clearTimeout(i)}}function Du({prefs:n,storage:t,sdk:e,dev:i,time:s,save:r,notice:o,change:a,showRoom:h,launchRoom:c,page:l,isVisible:u}){let f=globalThis.__COMPETITION_CONFIG__,d=!i&&!!f?.competitionEnabled&&f.game===ni,m,x,p=!1,g=!1,v,M=!1,S=-1/0,b=-1/0,y=-1/0,E=()=>l()?.journal,C=async(U,k=!1)=>{if(!(!d||p)){if(m)await m.recover(),await Promise.all([m.messages(),m.refreshWallet(),m.refreshRoom()]),U||E()?.notify("\u65C5\u5386\u5DF2\u66F4\u65B0");else{x??(x=Eu({storage:t,sdk:e,time:s,change:a,notice:o}).finally(()=>{x=null}));let F=k?await Pu(x,2700):await x;if(!F)throw Error("\u4E91\u7AEF\u8FDE\u63A5\u8D85\u65F6");if(p){await F.close();return}m=F,b=y=s(),nn(m.seat)&&await h()}a(),U&&U!=="match"&&!nn(m.seat)&&E()?.go(U),U==="match"&&E()?.notify("\u5DF2\u8FDE\u63A5\uFF0C\u8BF7\u70B9\u968F\u673A\u5339\u914D"),A()}};function w(U,k){m&&(U==="rankings"&&ws.refreshBoard(E(),k),U==="rooms"&&m.list().catch(F=>{k.error=F.message,a()}),["race","lobby","people","inbox"].includes(U)&&(b=-1/0),["shop","tasks","wheel","profile"].includes(U)&&(y=-1/0),A())}async function _(){if(!m||M||!u()||m.driver||p)return;let U=E()?.active,k=["race","lobby","inbox","people","room","rooms","message","contact"].includes(U),F=s();if(!(F-b<(k?4200:36e3)&&F-y<6e4)){M=!0;try{F-b>=(k?4200:36e3)&&(b=F,await m.messages()),!m.locked&&F-y>=6e4&&(y=F,await m.refreshWallet())}catch(V){k&&E()?.notify(V.message)}finally{M=!1}}}function A(){if(!m||p||!u()||g||m.driver)return;let U=m.seat;if(U?.status==="playing"){g=!0,Promise.resolve(c(U)).catch(F=>o(F.message)).finally(()=>{g=!1});return}let k=s();U&&(U.status==="waiting"||!U.quickMatch&&!U.rematch&&E()?.active==="room")&&k-S>(U.status==="waiting"?750:3e3)&&(S=k,m.refreshRoom().then(F=>{F?.status==="playing"&&A()}).catch(()=>{})),_()}async function R(){if(d){v??(v=setInterval(A,285));try{await C(null,!0)}catch{o("\u4E91\u7AEF\u6682\u672A\u8FDE\u63A5 \xB7 \u6B63\u5728\u4F7F\u7528\u672C\u673A\u65C5\u5386\uFF0C\u53EF\u5230\u7ADE\u9010\u91CD\u8FDE")}}}async function D(U,k=!1){let F=m,V;try{V=await Pu(F.start(U,k),2200,q=>F.cancel(q))}catch(q){if(q.code!=="SERVICE_UNAVAILABLE"||k)throw q}if(!V&&k)throw Error("\u516C\u5E73\u6311\u6218\u9700\u8054\u7F51\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5");return V}function N(U){return Object.defineProperties(U,{wallet:{get:()=>m?.wallet??n.wallet},playerId:{get:()=>m?.playerId},nickname:{get:()=>m?.mail?.me.name??n.nickname},completed:{get:()=>m?.wallet.clears??n.completed},number:{get:()=>m?.mail?.me.publicId??"\u672C\u673A "+n.localId},now:{value:()=>m?.now()??Date.now()},networkEnabled:{value:d},club:{get:()=>m},purchase:{get:()=>m?.order},connect:{value:C},beforeBack:{value:k=>k==="room"&&Qc(E())},visit:{value:w},resetTutorial:{value:()=>{m?m.remember(0):n.seen=0,r()}},prefs:{value:n},save:{value:r},time:{value:s},asyncRename:{value:async k=>!k||/[\u0000-\u001f]/u.test(k)?"\u8BF7\u586B\u5199\u6635\u79F0":m?m.rename(k):(n.nickname=k,await r()?"\u5DF2\u66F4\u6362\u6635\u79F0":"\u5DF2\u66F4\u6362\u6635\u79F0 \xB7 \u4EC5\u672C\u6B21\u6709\u6548")}})}async function O(){p=!0,clearInterval(v),await m?.close()}return{bind:N,tick:A,init:R,close:O,connect:C,begin:D,get club(){return m},get enabled(){return d},get seen(){return m?.seen??n.seen},learn(U){m?m.remember(U):(n.seen=U,r())}}}function Kp(n,t,e,i){let{d:s,x:r,speed:o,time:a}=n;if(Object.assign(n,t),t.status!=="playing")return;let h=Math.max(0,(e-t.tick)/120),c=Math.min(.42,h),l=Math.min(t.length,t.d+t.speed*c),u=Math.max(0,Math.min(i+1/120,t.time+c-a)),f=s+o*u,d=1-Math.exp(-i*14);n.d=Math.min(t.length,Math.abs(l-f)>24?l:f+(l-f)*d),n.x=r+(t.x+t.vx*Math.min(c,.1)-r)*d,n.time+=c,n.air=Math.max(0,t.air-c*Math.min(1,t.speed/26)),n.phase=Math.max(0,t.phase-c)}function Lu(n,t){let e=n.seat,{code:i,you:s}=e,r=(_,A)=>bu(_.state.mode,_.state.seed,_.state.lanes[A]),o=r(e,s),a={mode:"online",code:i,done:!1,matched:!!e.quickMatch,countdown:3,notice:"",latency:0};o.race=a,o.rival=r(e,1-s);let h=o.rival,c=!1,l=!1,u=!1,f=[],d=-1/0,m=0,x=o.tick,p=!1,g=!1,v=0,M=null,S=()=>{c=!0,n.driver===b&&(n.driver=null)},b={run:o,tick:w,stop:S};n.driver=b;function y(_,A){c||(o.status="failed",o.reason=_,a.done=!0,a.cancelled=!0,a.reason=_,a.interrupted=!0,a.countdown=0,o.events.length=0,S(),A?n.detach():n.forget().catch(()=>{}))}function E(_,A){if(!_||c)return;let R=_.state,D=_.serverNow-_.startedAt+Math.min(A*.5,70)-_.arrived;if(m=Math.abs(D-m)>140?D:m+(D-m)*.18,a.latency=A,v=0,u=!1,R){let N=r(_,s),O=N.tick;if(h=r(_,1-s),h.name=_.players[1-s]?.nickname||_.players[1-s]?.name||"\u65C5\u4F34",_===e&&(o.rival={...h}),O<x&&N.status==="playing"&&_.status==="playing"&&f.unshift({input:{},ticks:x-O}),O>x){let U=O-x;for(;f.length&&U>=f[0].ticks;)U-=f.shift().ticks;if(U&&f.length){let{input:k,ticks:F}=f[0];f[0]={ticks:F-U,input:{steer:k.steer,throttle:k.throttle}}}}x=O,_.status==="playing"&&N.status==="playing"&&_u(N,f),Object.assign(o,N)}_.status!=="playing"&&(o.rival=h,a.done=!0,a.cancelled=_.status!=="finished",a.rating=_.results?.[s],o.status==="playing"&&(o.status="failed",o.reason="\u7ADE\u9010\u4E2D\u6B62"),S(),n.refreshWallet().catch(()=>{}))}async function C(){l=!0,d=t();let _;if(!u&&f.length&&n.seat.state.lanes[s].status==="playing"){let A=[],R=0;for(let D of f){let N=Math.min(D.ticks,146-R);if(A.push({input:D.input,ticks:N}),R+=N,R>=146||A.length>=52)break}_={seq:n.seat.seq+1,action:{start:x,frames:A}}}try{let A=await n.sync(i,_);E(A,t()-d)}catch(A){if(c)return;if(pr(A)&&!(_&&A.code==="MATCH_CLOSED")||Eo(A)){y(A.message,Eo(A));return}u=!0,v++}finally{l=!1}}function w(_,A){if(c)return;if(u&&t()-n.syncedAt>13e3){y("\u8FDE\u63A5\u4E2D\u65AD \xB7 \u5230\u7ADE\u9010\u9875\u6062\u590D\u623F\u95F4",!0);return}let R=t(),D=R+m,N=yu(D);if(a.countdown=Math.min(3,Math.max(0,Math.ceil((Jc-D)/1e3))),o.events.length=0,!a.countdown&&o.status==="playing"){p||(p=!!_.jump),g||(g=!!_.skill);let U=N-o.tick;if(U>0){if(U>18){let V=o.tick;_i(o,{},U-10),o.tick>V&&dr(f,{},o.tick-V),U=10}let k={steer:_.steer||0,throttle:_.throttle||0,jump:p,skill:g},F=o.tick;_i(o,k,U),o.tick>F&&dr(f,k,o.tick-F),p=g=!1}}o.tick-x>280&&(f=[],x=o.tick,u=!0),M!==a.countdown&&((a.countdown||M)&&o.events.push({type:"count",value:a.countdown}),M=a.countdown),Kp(o.rival,h,N,A);let O=u?Math.min(2e3,Math.max(120,v*250)):a.countdown?440:o.status==="playing"||f.length?164:420;!l&&R-d>=O&&C(),a.notice=u||R-n.syncedAt>2200?"\u6B63\u5728\u91CD\u65B0\u8FDE\u63A5":o.status!=="playing"?"\u7B49\u5F85\u65C5\u4F34\u62B5\u8FBE":""}return E(e,0),b}var jp={hub:[["records","\u67E5\u770B\u6210\u7EE9\u3001\u5206\u4EAB\u822A\u7EBF"]],profile:[["attributes","\u5BF9\u6BD4\u521D\u59CB\u5C5E\u6027\u4E0E\u914D\u88C5\u52A0\u6210"],["inventory","\u66F4\u6362\u5934\u50CF\u4E0E\u88C5\u9970"]],heroes:[["pose","\u8F7B\u89E6\u82F1\u96C4\u5207\u6362\u59FF\u6001"],["attributes","\u67E5\u770B\u82F1\u96C4\u5C5E\u6027\u4E0E\u914D\u88C5\u52A0\u6210"],["choose","\u5DF2\u62E5\u6709\u53EF\u51FA\u6218\uFF0C\u91D1\u5E01\u53EF\u63D0\u524D\u89E3\u9501"]],attributes:[["compare","\u5207\u6362\u521D\u59CB\u5C5E\u6027\u5BF9\u6BD4"],["guide","\u67E5\u770B\u6210\u957F\u4E0E\u7ADE\u9010\u89C4\u5219"]],gear:[["helmet","\u5934\u76D4\u51CF\u8F7B\u91D1\u95E8\u3001\u843D\u77F3\u4F24\u5BB3"],["angel","\u5B88\u62A4\u5929\u4F7F\u6BCF\u7A0B\u590D\u6D3B\u4E00\u6B21"]],runes:[["forge","3 \u679A\u540C\u540D\u540C\u9636\u788E\u7247\u5408\u6210\uFF0C\u4F69\u6234\u540C\u6B65\u5347\u9636"],["shop","\u96C6\u5E02\u3001\u59D4\u6258\u3001\u5347\u7EA7\u548C\u8F6C\u76D8\u53EF\u5F97\u788E\u7247"]],talents:[["reset","\u514D\u8D39\u91CD\u7F6E\uFF0C\u8FD4\u8FD8\u5168\u90E8\u70B9\u6570"]],tasks:[["weekly","\u5468\u4E00\u96F6\u70B9\u5237\u65B0\uFF0C\u63D0\u524D\u9886\u5956"],["career","\u65C5\u9014\u59D4\u6258\u957F\u671F\u6709\u6548\uFF0C\u4EC5\u9886\u4E00\u6B21"]],wheel:[["odds","\u67E5\u770B\u62BD\u53D6\u6982\u7387\uFF0C\u96F6\u70B9\u5237\u65B0\u6B21\u6570"]],shop:[["equip","\u786E\u8BA4\u8D2D\u4E70\u624D\u6263\u91D1\u5E01"],["cat4","\u8BD5\u542C\u94C3\u97F3\u3001\u9884\u89C8\u7279\u6548"],["cat5","\u9884\u89C8\u4E3B\u9898\u548C\u8F6C\u573A"]],inventory:[["switch","\u96C6\u5E02\u53EF\u8D2D\u88C5\u626E\u53CA\u788E\u7247"]],tune:[["leftHand","\u8D77\u8DF3\u4E0E\u6280\u80FD\u952E\u4E00\u540C\u6362\u8FB9"],["sensitivity","\u8C03\u6574\u8F6C\u5411\u7075\u654F\u5EA6"],["transitions","\u5173\u95ED\u8F6C\u573A\uFF0C\u51CF\u5C11\u52A8\u6001"],["resetGuide","\u6062\u590D\u672C\u65C5\u4EBA\u7684\u65B0\u624B\u63D0\u793A"]],records:[["mode","\u516C\u5E73\u6311\u6218\u6210\u7EE9\u6838\u9A8C\u540E\u4E0A\u699C"]],race:[["recover","\u65AD\u7EBF\u6BD4\u8D5B\u7EE7\u7EED\uFF0C\u53EF\u91CD\u63A5\u623F\u95F4"],["sync","\u540C\u6B65\u65C5\u5386\uFF0C\u4F18\u5148\u6838\u5BF9\u5F85\u786E\u8BA4\u6210\u7EE9"],["relay","\u540C\u673A\u8F6E\u6D41\uFF0C\u81EA\u52A8\u505C\u4E0B\u4EA4\u63A5"]],rooms:[["code","\u8F93\u5165\u623F\u95F4\u7801\uFF0C\u786E\u8BA4\u65F6\u53E6\u586B\u53E3\u4EE4"],["join0","\u67E5\u770B\u9080\u8BF7\uFF0C\u786E\u8BA4\u540E\u52A0\u5165"]],room:[["share","\u4EC5\u5206\u4EAB\u623F\u95F4\u7801\uFF0C\u53E3\u4EE4\u79C1\u4E0B\u544A\u77E5"],["recruit","\u5728\u5927\u5385\u62DB\u52DF\u5728\u7EBF\u65C5\u4F34"],["invite","\u6253\u5F00\u597D\u53CB\u540D\u7247\u53D1\u9080\u8BF7"],["leave","\u53EF\u9000\u51FA\u7B49\u5F85\u4E2D\u7684\u623F\u95F4"]],rankings:[["route","\u5207\u6362\u699C\u5355\u822A\u7EBF"],["fair","\u7EDF\u4E00\u5C5E\u6027\uFF0C\u6838\u9A8C\u6210\u7EE9\u540E\u4E0A\u699C"]],people:[["member0","\u6253\u5F00\u540D\u7247\u79C1\u4FE1\u6216\u9080\u8BF7"],["outgoing","\u6253\u5F00\u540D\u7247\u53EF\u64A4\u56DE\u7533\u8BF7"]],inbox:[["invites","\u67E5\u770B\u540C\u884C\u9080\u8BF7"],["bulletin","\u5E26\u5956\u52B1\u7684\u516C\u544A\u5728\u8865\u507F\u9875"],["requests","\u67E5\u770B\u6536\u5230\u7684\u597D\u53CB\u7533\u8BF7"]],message:[["join","\u67E5\u770B\u9080\u8BF7\uFF0C\u786E\u8BA4\u540E\u5165\u623F"]],lobby:[["stickers","\u88C5\u5907\u98CE\u94C3\u5BC4\u8BED\u53EF\u53D1\u8868\u60C5"]]};function Nu(n,t,e,i,s){let r=h=>i.find(c=>c.id===h),o=[];function a(h,c,l=t+"/"+h){let u=r(h);u&&!o.some(f=>f.control===u)&&o.push({key:l,control:u,text:c})}if(t==="create"&&n.private&&a("open","\u5EFA\u7ACB\u623F\u95F4\u65F6\u8BBE 4\u201364 \u4F4D\u53E3\u4EE4","create/password"),t==="create"&&!n.private&&n.visitedType&&a("open","\u516C\u5F00\u623F\u5217\u5165\u5217\u8868\uFF0C\u53EF\u5728\u5927\u5385\u62DB\u52DF","create/public"),t==="room"&&s?.seat?.players.length===1&&a("share","\u5206\u4EAB\u94FE\u63A5\u4E0D\u4F1A\u9644\u5E26\u53E3\u4EE4"),t==="lobby"&&s?.seat?.visibility==="public"&&s.seat.status==="waiting"&&!s.seat.locked&&!s.seat.quickMatch&&a("invite","\u786E\u8BA4\u540E\u53D1\u5E03\u81F3\u5927\u5385"),t==="contact"){let h=r("relation")?.title.split(" \xB7 ")[0];h&&a("relation",{\u6DFB\u52A0\u597D\u53CB:"\u5BF9\u65B9\u540C\u610F\u540E\u6210\u4E3A\u597D\u53CB",\u64A4\u56DE\u7533\u8BF7:"\u64A4\u56DE\u5F85\u56DE\u590D\u7533\u8BF7",\u540C\u610F\u7533\u8BF7:"\u540C\u610F\u6216\u5A49\u62D2\u597D\u53CB\u7533\u8BF7",\u89E3\u9664\u597D\u53CB:"\u786E\u8BA4\u540E\u89E3\u9664\u597D\u53CB"}[h],"contact/"+h),s?.seat?.status==="waiting"&&!s.seat.quickMatch&&a("invite","\u9080\u8BF7\u4E0D\u9644\u5E26\u623F\u95F4\u53E3\u4EE4"),a("write","\u53CC\u65B9\u53EF\u89C1\u7684\u79C1\u4FE1"),a("stickers","\u53D1\u9001\u5DF2\u88C5\u5907\u7684\u8868\u60C5")}if(t==="tasks"){let h=i.find(c=>c.title==="\u9886\u53D6");h&&a(h.id,"\u9886\u53D6\u91D1\u5E01\u53CA\u788E\u7247","tasks/reward")}t==="inventory"&&r("equip")?.title==="\u53BB\u9576\u5D4C"&&a("equip","\u9009\u62E9\u9636\u7EA7\u9576\u5D4C\u7B26\u6587","inventory/socket"),t==="wheel"&&r("spin")?.title?.includes("\u91D1\u5E01")&&a("spin","\u514D\u8D39\u6B21\u6570\u5DF2\u7528\u5B8C\uFF0C\u9700\u786E\u8BA4\u4ED8\u8D39","wheel/paid"),t==="shop"&&r("preview")?.title==="\u8BD5\u542C"&&a("preview","\u5F00\u542F\u97F3\u6548\u540E\u53EF\u8BD5\u542C\u62FE\u661F\u94C3\u97F3","shop/listen"),t==="gear"&&r("bracer")?.title==="\u7A7F\u6234"&&a("bracer","\u7A7F\u6234\u540E\u4E0B\u6B21\u542F\u7A0B\u751F\u6548","gear/wear"),e&&a(e[0],e[1],t);for(let[h,c]of jp[t]??[])a(h,c);return o}function Qp(n,t,e,i){let s=ti(t.now()),r=i.lastSign!==s||Wi.some(a=>i[a.period][a.stat]>=a.target&&!i[a.period].claims.includes(a.id));[["heroes","\u82F1\u96C4",0],["gear","\u88C5\u5907",1],["runes","\u7B26\u6587",2],["talents","\u5929\u8D4B",3,rr(i)>0],["tasks","\u59D4\u6258",4,r],["wheel","\u8F6C\u76D8",11,i.lastDraw!==s],["inventory","\u884C\u56CA",12],["shop","\u96C6\u5E02",5]].forEach(([a,h,c,l],u)=>{n.button(a,h,414+u%2*271,99+Math.floor(u/2)*66,248,()=>t.go(a),{height:55,size:26,icon:c,dot:l})}),n.button("records","\u822A\u7A0B\u624B\u8BB0",132,297,196,()=>t.go("records"),{icon:13,small:!0}),e.note=t.host.playerId?"\u4E91\u7AEF\u65C5\u5386":"\u672C\u673A\u65C5\u5386"}function t0(n,t){let e=["\u65C5\u4F34\u56FE\u9274","\u51CC\u7A7A","\u6B22\u5E86","\u60DC\u522B"],r=t.index;if(t.pose??(t.pose=0),!t.pose)n.hero(r,211,193,253,24);else{let o=["#ffad63","#93daff","#8effc9","#d6a7ff"][r];n.panel(85,67,253,253,.82,24);let{c:a}=n;a.save(),n.rect(85,67,253,253,24),a.clip(),a.globalAlpha*=.21,n.hero(r,211,193,253,24),a.restore();for(let l=0;l<2;l++)n.circle(211,184,95+l*8,null,o+"70",1);for(let l=0;l<14;l++){let u=l*Math.PI/7+.35*n.t,f=l%2?95:103;n.star(211+f*Math.cos(u),184+f*Math.sin(u),l%3?2:6,o)}let h=n.t*2,c=[0,5,4,1][t.pose]*Math.sin(h);n.pose(r,211,180+c,206,t.pose-1)}n.panel(128,274,166,35,.85,16),n.label("\u2039  "+e[t.pose]+"  \u203A",211,291,18,jt,146),n.hit("pose","\u5207\u6362\u52A8\u4F5C \xB7 "+e[t.pose],211,193,244,248,()=>{t.pose=(t.pose+1)%4})}function e0(n,t,e,i){let s=or(i);e.index??(e.index=be.indexOf(s));let r=be[e.index],o=en(i,r.id,t.now()),a=r.id===s.id,h=Pn({...i,equipped:{...i.equipped,\u82F1\u96C4:r.id}});n.button("trial","\u514D\u8D39\u8BD5\u73A9",527,33,185,()=>t.host.trial(r.id),{height:44,icon:15,small:!0}),t0(n,e);for(let[l,u]of be.entries()){let d=99+l*66;n.hero(l,45,d,52,12,l===e.index?fe:Xt),l===e.index&&n.star(69,d-22,8),n.hit(u.id,u.name+" \xB7 "+u.skill,45,d,70,64,()=>{e.index=l})}n.panel(361,68,460,187,.89),n.label(r.name,397,105,32,Xt,100,"left"),o||n.label("Lv."+r.level+" \u89E3\u9501",723,104,19,fe,145),n.rule(592,130,405),n.icon(r.icon,409,172,71,!0),n.label(r.skill+" \xB7 "+r.cost+" \u80FD\u91CF \xB7 "+Number((r.cd*(1-h.cooldown)).toFixed(1))+" \u79D2\u51B7\u5374",456,159,20,Xt,344,"left"),n.wrap(r.detail,456,190,18,340,2,jt),n.button("attributes","\u5C5E\u6027",433,297,143,()=>t.go("attributes",{hero:r.id}),{icon:13,small:!0});let c=()=>o?t.tx(r.id==="fox"?"unequip":"equip",r.id==="fox"?s.id:r.id):t.buy(r);n.button("choose",a?"\u51FA\u6218\u4E2D":o?"\u51FA\u6218":"\u89E3\u9501 \xB7 "+r.price,676,297,278,c,{primary:!0,disabled:a}),e.note="\u751F\u547D "+h.health+"\u3000\u80FD\u91CF "+h.energy+"\u3000\u8D77\u8DF3\u8017\u80FD "+h.jumpCost+"\u3000"+Gi("airTime",h.airTime)}function n0(n,t,e,i){Fc.forEach((s,r)=>{let o=154+r*268,a=en(i,s.id,t.now()),h=i.equipped[s.slot]===s.id;n.panel(o-124,72,248,251,.89),n.icon(s.icon,o,118,102,!0),n.label(s.name,o,174,22,Xt),n.wrap(s.detail,o,204,17,211,3,jt,"center"),n.button(s.id,a?h?"\u5378\u4E0B":"\u7A7F\u6234":s.price+" \u91D1\u5E01",o,286,187,()=>a?t.tx(h?"unequip":"equip",s.id):t.buy(s),{primary:!h,size:20}),h&&n.star(o+90,103,9,fe)}),n.button("attributes","\u67E5\u770B\u5C5E\u6027",529,33,166,()=>t.go("attributes"),{small:!0,height:42}),e.note="\u4EC5\u5355\u4EBA\u65C5\u5386\u751F\u6548"}function i0(n,t,e,i){let s=e.hero??or(i).id;n.button("guide","\u6210\u957F\u6307\u5357",414,33,134,()=>t.go("guide"),{height:43,small:!0});let r=Pn({...i,equipped:{...i.equipped,\u82F1\u96C4:s}}),o=be.findIndex(l=>l.id===s),a=Pn({...zi(),equipped:{\u82F1\u96C4:s}}),h=e.compare?Pn():a;n.hero(o,149,165,185,20),n.button("compare",e.compare?"\u5BF9\u6BD4\u521D\u59CB\u8D64\u72D0":"\u5BF9\u6BD4\u521D\u59CB"+be[o].name,149,294,215,()=>{e.compare=!e.compare},{small:!0,selected:!!e.compare}),n.panel(281,72,530,247,.91),Object.keys(sr).slice(e.extended?6:0,e.extended?12:6).forEach((l,u)=>{let f=305+u%2*250,d=101+Math.floor(u/2)*80,m=(p,g)=>Gi(l,p,g).slice(sr[l].length+1),x=r[l]-h[l];n.label(sr[l],f,d,18,jt,118,"left"),n.label(m(r[l]),f+221,d,22,fe,100,"right"),n.label("\u521D\u59CB "+m(h[l]),f,d+27,17,"#d0dcfa",132,"left"),n.label(x?m(x,!0):"\u2014",f+221,d+27,17,x?Xt:"#96a4c3",94,"right"),u<4&&n.rule(f+111,d+47,225)}),n.button("more",e.extended?"\u57FA\u7840\u5C5E\u6027":"\u6269\u5C55\u5C5E\u6027",566,33,144,()=>{e.extended=!e.extended},{small:!0,height:42}),e.note="\u8D64\u6676\u51CF\u4F24 "+Math.round((r.armor+Number(r.bracer)*.08)*100)+"%\u3000\u843D\u661F\u4E0E\u91D1\u95E8\u51CF\u4F24 "+Math.round((r.armor+Number(r.helmet)*.1)*100)+"%\u3000\u5B88\u62A4 "+Number(r.angel)+" \u6B21"}function s0(n,t,e,i){e.rune??(e.rune=0),e.rank??(e.rank=0);let s=tn[e.rune],r=zn(s,e.rank),o=i.fragments[r]||0,a=i.sockets.includes(r);tn.forEach((h,c)=>{let l=99+Math.floor(c/3)*174,u=100+c%3*67,f=i.sockets.some(d=>d.startsWith(h.id+"-"));n.button(h.id,h.name,l,u,156,()=>{e.rune=c,e.rank=Number(i.sockets.find(d=>d.startsWith(h.id+"-"))?.split("-")[1]||0)},{selected:c===e.rune,icon:h.icon,dot:f,small:!0})}),n.button("shop","\u8D2D\u5165\u788E\u7247",186,297,232,()=>t.go("shop",{category:2}),{icon:11,small:!0}),n.panel(366,68,455,255,.92),Vn.forEach((h,c)=>{let l=zn(s,c);n.button("grade"+c,h,419+c*87,109,78,()=>{e.rank=c},{selected:e.rank===c,size:17,height:58,detail:"\xD7 "+(i.fragments[l]||0)})}),n.icon(s.icon,460,205,106,!0),n.label(Vn[e.rank]+" \xB7 "+s.name+(a?"   \u5DF2\u9576\u5D4C":""),648,181,24,Xt,275),n.label(Gi(s.stat,s.gain*(e.rank+1),!0),648,222,22,fe),n.button("socket",a?"\u5378\u4E0B":"\u9576\u5D4C",487,283,182,()=>t.tx("socket",r),{primary:!0,disabled:!o}),n.button("forge","\u5408\u6210\u5347\u9636",697,283,185,()=>t.confirm("\u5408\u6210"+Vn[e.rank+1]+" \xB7 "+s.name,"\u6D88\u8017 3 \u679A"+Vn[e.rank]+"\u788E\u7247"+(a?"\uFF0C\u540C\u65F6\u66FF\u6362\u5DF2\u9576\u5D4C\u7684\u7B26\u6587\u3002":"\u3002"),async()=>{await t.tx("forge",r),t.wallet().fragments[zn(s,e.rank+1)]&&e.rank++},"\u5408\u6210",s.icon),{disabled:o<3||e.rank===Vn.length-1,size:20}),n.label("\u5DF2\u9576\u5D4C "+i.sockets.length+" / 3",522,33,21,Xt),e.note="\u540C\u79CD\u9650 1 \u679A \xB7 3 \u679A\u540C\u540D\u540C\u9636\u788E\u7247\u53EF\u5347\u9636"}function r0(n,t,e,i){e.node??(e.node=0);let{c:s}=n;n.rect(6,70,550,257,42),n.paint(n.grad(0,70,0,327,"#05153216","#05153282","#0719326b"));let r=Qn[e.node],o=rr(i);n.label("\u5929\u8D4B\u70B9 "+o,349,33,21,Xt),n.button("reset","\u514D\u8D39\u91CD\u7F6E",535,33,153,()=>t.confirm("\u91CD\u7F6E\u5929\u8D4B","\u8FD4\u8FD8\u6240\u6709\u5DF2\u5206\u914D\u7684\u5929\u8D4B\u70B9\u3002",()=>t.tx("reset"),"\u91CD\u7F6E",3),{height:42,small:!0}),n.panel(565,75,253,246,.9);let a=c=>({x:110+c.tier*126,y:115+c.tree*83+Math.sin(c.tier*5.2+c.tree*2)*11});s.save();for(let[c,l]of mo.entries()){let u=Qn.filter(f=>f.tree===c);n.label(l.name,40,115+c*83,20,l.color,56);for(let f of u.slice(1)){let d=a(u[f.tier-1]),m=a(f),x=ar(i,f);n.shade(l.color,x?12:2),s.beginPath(),s.moveTo(d.x,d.y),s.bezierCurveTo(d.x+42,d.y-35,m.x-40,m.y+29,m.x,m.y),n.paint(null,x?"#fff2c0":"#ffe8afd9",x?2.7:1.7),n.star((d.x+m.x)/2,(d.y+m.y)/2-2,x?6:3,x?Xt:"#b6b7bd")}}s.restore();for(let[c,l]of Qn.entries()){let{x:u,y:f}=a(l),d=mo[l.tree].color,m=e.node===c,x=i.talents[l.id]||0;s.save(),n.shade(d,x||m?18:2),n.circle(u,f,27,"#102040ec",x?d:m?Xt:"#aaabbe",2),m&&(n.circle(u,f,32,null,Xt),n.star(u+32*Math.cos(n.t),f+32*Math.sin(n.t),6)),s.restore(),n.icon(l.icon,u,f-3,42,m),n.label(l.name+" "+x,u,f+21,15,x?fe:jt,78),n.hit(l.id,l.name+" \xB7 "+x+" \u7EA7",u,f,89,66,()=>{e.node=c})}let h=i.talents[r.id]||0;n.icon(r.icon,690,118,82,!0),n.label(r.name+"  "+h+" / "+r.max,690,171,25,Xt),n.label(Gi(r.stat,Pn(i)[r.stat]),690,201,18,jt,230),n.label(h>=r.max?"\u5DF2\u8FBE\u4E0A\u9650":"\u5347\u7EA7\u540E "+Gi(r.stat,Pn(i)[r.stat]+r.gain),690,228,17,fe,231),n.button("learn",h>=r.max?"\u5DF2\u6EE1\u7EA7":h?"\u63D0\u5347":"\u70B9\u4EAE",690,273,203,()=>t.tx("learn",r.id),{primary:!0,disabled:h>=r.max}),e.note=ar(i,r)?o?"\u6BCF\u6B21\u5347\u7EA7\u6D88\u8017 1 \u5929\u8D4B\u70B9":"\u5347\u7EA7\u83B7\u5F97\u5929\u8D4B\u70B9 \xB7 \u4E0A\u9650 24":"\u9700\u5148\u70B9\u4EAE "+Qn[e.node-1].name}function o0(n,t,e,i){let s=or(i),r=In(i),o=_s(r),a=_s(r+1);n.panel(37,73,770,248,.88),n.hero(be.indexOf(s),157,197,205,20),i.equipped.\u5934\u50CF&&(n.circle(88,122,31,"#0d2748",Xt,2),n.icon(0,88,122,61)),i.equipped.\u88C5\u9970&&n.icon(3,227,121,76,!0),n.label(t.host.nickname||t.prefs.nickname,290,111,26,jt,265,"left"),n.button("rename","\u6539\u540D",710,107,134,()=>t.host.rename(),{small:!0,height:46}),n.label("\u7F16\u53F7  "+t.host.number,290,153,18,fe,466,"left"),n.label("Lv."+r,290,194,21,Xt,96,"left"),n.gauge(369,187,233,14,r===40?1:(i.xp-o)/(a-o),"#3cd1cb","#ffe189"),n.label(r===40?"\u6EE1\u7EA7":i.xp-o+" / "+(a-o),690,196,18,Xt,139),n.label("\u7D2F\u8BA1 "+i.games+" \u7A0B\u3000\u3000\u62FE\u661F "+i.career.stars+"\u3000\u3000\u91CC\u7A0B "+i.career.metres+" m",289,229,18,jt,470,"left"),n.button("attributes","\u67E5\u770B\u5C5E\u6027",396,279,211,()=>t.go("attributes"),{size:20}),n.button("inventory","\u66F4\u6362\u88C5\u626E",662,279,211,()=>t.go("inventory"),{size:20,icon:1});let h=be.find(c=>r<c.level&&!en(i,c.id,t.now()));e.note=h?"Lv."+h.level+" \u89E3\u9501 "+h.name:""}function a0(n,t,e){let i=[["\u5728\u4E91\u4E0A\u6ED1\u884C","\u5DE6\u53F3\u62D6\u52A8\u6216\u6309\u4F4F\u753B\u9762\u4E24\u4FA7\u8F6C\u5411\u3002\u4E0A\u6ED1\u51B2\u523A\uFF0C\u4E0B\u6ED1\u51CF\u901F\uFF0C\u677E\u624B\u5DE1\u822A\u3002","\u5D16\u524D\u53CC\u94C3\u54CD\u8D77\uFF0C\u70B9\u5927\u5706\u5370\u8D77\u8DF3\u3002\u5C0F\u5706\u5370\u65BD\u653E\u5F53\u524D\u65C5\u4F34\u7684\u6280\u80FD\u3002","\u7ED5\u5F00\u8D64\u6676\u3001\u6676\u58C1\u548C\u843D\u661F\u7EA2\u5708\u3002\u7A7F\u8FC7\u91D1\u95E8\u8981\u964D\u5230 90 km/h \u4EE5\u4E0B\u3002","\u89C2\u8D4F\u65F6\u8F7B\u89E6\u53EF\u63A5\u7BA1\uFF0C\u8FD9\u4E00\u5C40\u4E0D\u8BB0\u6210\u7EE9\u3002\u7ADE\u9010\u83DC\u5355\u91CC\u53EF\u770B\u53CC\u65B9\u89C4\u5219\u3002"],["\u6BCF\u6B21\u542F\u7A0B","\u57FA\u7840\u751F\u547D\u548C\u80FD\u91CF\u4E3A 100\u3002\u6BCF\u7EA7\u589E\u52A0 2 \u70B9\u751F\u547D\uFF0C\u6BCF\u4E24\u7EA7\u589E\u52A0 1 \u70B9\u80FD\u91CF\u3002\u6700\u9AD8 40 \u7EA7\u3002","\u53D7\u4F24\u540E 4 \u79D2\u5F00\u59CB\u56DE\u8840\uFF0C\u751F\u547D\u8017\u5C3D\u3001\u51B2\u51FA\u822A\u7EBF\u6216\u5760\u843D\u90FD\u4F1A\u7ED3\u675F\u3002","\u8D77\u8DF3\u6D88\u8017 18 \u70B9\uFF0C\u6301\u7EED\u51B2\u523A\u6BCF\u79D2\u6700\u591A\u6D88\u8017 24 \u70B9\u3002\u677E\u624B\u5DE1\u822A\u56DE\u80FD\u6700\u5FEB\u3002","\u8FDE\u6536\u516D\u661F\u6216\u7A7F\u73AF\u53EF\u77ED\u6682\u63D0\u901F\u3002\u4FDD\u62A4\u3001\u8FFD\u98CE\u548C\u6280\u80FD\u51B7\u5374\u5728\u4E0B\u4E00\u7A0B\u91CD\u7F6E\u3002"],["\u6536\u96C6\u4E0E\u6210\u957F","\u901A\u8FC7\u7B2C\u4E00\u9053\u65AD\u5D16\u540E\u7ED3\u7B97\u91D1\u5E01\u548C\u7ECF\u9A8C\u3002\u5347\u7EA7\u5F97\u788E\u7247\uFF0C\u9996\u901A\u6709\u989D\u5916\u91D1\u5E01\u3002","\u6BCF\u79CD\u7B26\u6587\u9009\u4E00\u9636\u9576\u5D4C\u3002\u7B7E\u5230\u3001\u59D4\u6258\u3001\u8F6C\u76D8\u3001\u5347\u7EA7\u3001\u6ED1\u884C\u548C\u96C6\u5E02\u90FD\u80FD\u5F97\u788E\u7247\u3002","\u521D\u59CB\u6709 2 \u70B9\u5929\u8D4B\uFF0C\u6BCF\u5347\u4E00\u7EA7\u589E\u52A0 1 \u70B9\uFF0C\u6700\u591A\u5206\u914D 24 \u70B9\u3002\u53EF\u514D\u8D39\u91CD\u7F6E\u3002","\u96C6\u5E02\u53EF\u63D0\u524D\u89E3\u9501\u65C5\u4F34\u3002\u82F1\u96C4\u6280\u80FD\u548C\u62A4\u5177\u4ECE\u4E0B\u6B21\u542F\u7A0B\u751F\u6548\u3002"],["\u516C\u5E73\u7ADE\u9010","\u5355\u4EBA\u65C5\u5386\u4F7F\u7528\u5F53\u524D\u65C5\u4F34\u548C\u6210\u957F\u914D\u88C5\uFF0C\u53EF\u89E3\u9501\u540E\u7EED\u6311\u6218\u3002","\u516C\u5E73\u6311\u6218\u91C7\u7528\u8D64\u72D0\u521D\u59CB\u5C5E\u6027\u3002\u4EC5\u670D\u52A1\u7AEF\u6838\u9A8C\u7684\u516C\u5E73\u6210\u7EE9\u8FDB\u6B63\u5F0F\u699C\u3002","\u4EBA\u673A\u3001\u53CC\u4EBA\u8F6E\u6D41\u3001\u597D\u53CB\u623F\u4E0E\u5339\u914D\u4E5F\u7528\u7EDF\u4E00\u5C5E\u6027\uFF0C\u88C5\u626E\u4E0D\u6539\u53D8\u89C4\u5219\u3002","\u89C2\u8D4F\u3001\u89D2\u8272\u8BD5\u73A9\u3001\u5F00\u53D1\u8BD5\u88C5\u4E0D\u8BA1\u5165\u65C5\u5386\u548C\u6392\u540D\u3002\u770B\u5E7F\u544A\u5E76\u975E\u6210\u957F\u6761\u4EF6\u3002"]],s=t.paginate(n,i.length),[r,...o]=i[s];n.panel(56,72,732,190,.91),n.label(r,422,100,23,Xt),o.forEach((a,h)=>n.label(a,422,140+h*31,18,jt,674))}var Uu={guide:a0,hub:Qp,heroes:e0,gear:n0,runes:s0,talents:r0,attributes:i0,profile:o0};var c0={daily:"\u6BCF\u65E5",weekly:"\u6BCF\u5468",career:"\u65C5\u9014"},l0={plays:"\u6ED1\u884C",jumps:"\u8D77\u8DF3",stars:"\u62FE\u661F",metres:"\u91CC\u7A0B",skills:"\u4F7F\u7528\u6280\u80FD",clears:"\u5B8C\u6210\u822A\u7EBF"};function h0(n,t,e,i){e.period??(e.period="daily");let s=i.lastSign===ti(t.now());n.button("sign",s?"\u5DF2\u7B7E\u5230":"\u7B7E\u5230 +30",532,33,192,()=>t.tx("sign"),{icon:11,small:!0,height:44,disabled:s}),Object.entries(c0).forEach(([r,o],a)=>{n.button(r,o+"\u59D4\u6258",109,106+a*88,172,()=>{e.period=r},{icon:[4,13,3][a],size:19,selected:e.period===r,dot:Wi.some(h=>h.period===r&&i[r][h.stat]>=h.target&&!i[r].claims.includes(h.id))})}),Wi.filter(r=>r.period===e.period).forEach((r,o)=>{let a=99+o*(e.period==="career"?66:83)+(e.period==="career"?0:15),h=i[e.period],c=h.claims.includes(r.id),l=Math.min(h[r.stat],r.target),u=l>=r.target;n.panel(210,a-30,613,60,.91,15),n.label(r.name,231,a-10,20,Xt,142,"left"),n.label(l0[r.stat]+" "+l+" / "+r.target,231,a+12,16,fe,183,"left"),n.icon(11,437,a,43),n.label("+"+r.coins,459,a,19,Xt,61,"left"),n.label(ys(r.fragment),581,a,17,jt,136),n.button(r.id,c?"\u5DF2\u9886\u53D6":u?"\u9886\u53D6":"\u672A\u8FBE\u6210",741,a,136,()=>t.tx("task",r.id),{primary:u&&!c,disabled:c||!u,small:!0,height:45})}),e.note="\u5317\u4EAC\u65F6\u95F4\u6BCF\u65E5\u3001\u5468\u4E00\u96F6\u70B9\u5237\u65B0 \xB7 \u672A\u9886\u5931\u6548\uFF0C\u65C5\u9014\u957F\u671F\u6709\u6548"}function u0(n,t,e,i,s){let{c:h}=n,c=i.lastDraw!==ti(t.now()),l=c?cr:Math.max(0,cr-i.paidSpins),u=t.spin,f=u?.end>s,d=f?1-(u.end-s)/u.duration:1,m=u?.index??i.recentDraws[0]?.index??0,x=(ii*4-m*ii/8)*(1-(1-d)**3);h.save(),n.shade("#ffc05b",17),n.circle(227,197,128,"#171e40",Xt,2),h.shadowBlur=0,n.circle(227,197,123,null,"#b37844",2);for(let g=0;g<8;g++){let v=x+g*ii/8-Math.PI/2;h.beginPath(),h.moveTo(227,197),h.arc(227,197,119,v-ii/16,v+ii/16),h.closePath(),n.paint(g%2?"#3c2b4d":"#203759","#e5b271",1.2);let M=227+Math.cos(v)*79,S=197+Math.sin(v)*79,b=Vi[g];n.icon(b.icon,M,S-3,54,g===m&&!f),n.label(b.name.split(" ")[0],M,S+20,15,jt,55);let y=v+ii/16;n.star(227+Math.cos(y)*125,197+Math.sin(y)*125,5)}n.circle(227,197,36,"#1d2853",Xt,2),n.circle(227,197,30,null,Xt,1),n.star(227,197,26,"#fff1be"),h.beginPath(),h.moveTo(227,94),h.lineTo(217,70),h.lineTo(237,70),h.closePath(),n.paint("#fff5b4","#c37937",2),h.restore(),n.panel(437,75,359,243,.89),n.label("\u4ECA\u65E5\u673A\u4F1A",616,111,26,jt),n.rule(616,142,293),n.label(f?"\u613F\u671B\u6B63\u5728\u98DE\u6765":i.recentDraws.length?"\u4E0A\u6B21\u83B7\u5F97 "+Vi[i.recentDraws[0].index].name:"\u91D1\u5E01 \xB7 \u7B26\u6587\u788E\u7247",616,175,20,Xt,310),n.label("\u514D\u8D39 "+Number(c)+" \u6B21 \xB7 \u91D1\u5E01 "+l+" \u6B21",616,211,18,fe);let p=async()=>{let g=i.recentDraws[0],v=await t.tx(c?"draw":"drawPaid"),M=t.host.club?.prize??t.wallet().recentDraws[0];M&&M!==g&&v.startsWith("\u83B7\u5F97")&&t.wheel(M.index,v)};n.button("spin",c?"\u514D\u8D39\u8F6C\u52A8":l?"\u8F6C\u52A8 \xB7 "+vs+" \u91D1\u5E01":"\u660E\u65E5\u518D\u6765",616,272,265,()=>c?p():t.confirm("\u518D\u8F6C\u4E00\u6B21","\u672C\u6B21\u6D88\u8017 "+vs+` \u91D1\u5E01\u3002
\u4ECA\u5929\u8FD8\u53EF\u7528\u91D1\u5E01\u8F6C `+l+" \u6B21\u3002",p,"\u8F6C\u52A8",11),{primary:!0,disabled:f||!c&&!l}),n.button("odds","\u56FE\u9274\u4E0E\u6982\u7387",537,33,180,()=>t.go("odds"),{height:43,small:!0}),e.note="\u5317\u4EAC\u65F6\u95F4\u96F6\u70B9\u5237\u65B0 \xB7 \u6BCF\u6B21 "+vs+" \u91D1\u5E01\uFF0C\u6700\u591A "+cr+" \u6B21"}function f0(n,t,e){n.button("history","\u62BD\u53D6\u8BB0\u5F55",536,33,169,()=>t.go("history"),{height:43,small:!0}),Vi.forEach((i,s)=>{let r=26+s%2*403,o=99+Math.floor(s/2)*66;n.panel(r,o-29,386,58,.91),n.icon(i.icon,r+46,o,58),n.label(i.name,r+95,o,21,jt,185,"left"),n.label(i.percent+"%",r+329,o,22,fe)}),e.note="\u72EC\u7ACB\u62BD\u53D6\uFF0C\u514D\u8D39\u4E0E\u91D1\u5E01\u540C\u6982\u7387 \xB7 \u788E\u7247\u6BCF\u4EFD 1 \u679A"}function d0(n,t,e,i){let s=t.paginate(n,Math.ceil(i.recentDraws.length/6));i.recentDraws.length||n.label("\u8F6C\u52A8\u661F\u76D8\uFF0C\u5199\u4E0B\u7B2C\u4E00\u4EFD\u5FC3\u613F",422,194,28),i.recentDraws.slice(s*6,s*6+6).forEach((r,o)=>{let a=Vi[r.index],h=26+o%2*403,c=99+Math.floor(o/2)*66;n.panel(h,c-29,385,58,.9),n.icon(a.icon,h+43,c,60),n.label(a.name,h+156,c,20,Xt,151),n.label(r.day.slice(5)+"  "+(r.paid?"\u91D1\u5E01":"\u514D\u8D39"),h+302,c,17,jt,145)}),e.note=""}var p0=[["\u82F1\u96C4",["\u82F1\u96C4"]],["\u62A4\u5177",["\u62A4\u81C2","\u5934\u76D4","\u5B88\u62A4"]],["\u788E\u7247",["\u788E\u7247"]],["\u88C5\u626E",["\u76AE\u80A4","\u88C5\u9970","\u5934\u50CF","\u8868\u60C5"]],["\u58F0\u5149",["\u7279\u6548","\u97F3\u6548"]],["\u4E3B\u9898",["\u4E3B\u9898","\u8F6C\u573A"]]];function m0(n,t,e,i){let o=be.findIndex(h=>h.id===e.id),a=t.preview===e.id;if(o>0)n.hero(o,636,155,107,21);else if(a&&e.slot==="\u4E3B\u9898")n.c.save(),n.rect(532,107,208,96,12),n.c.clip(),n.picture(e.id,532,107,208,96),n.c.restore();else if(a&&["\u76AE\u80A4","\u7279\u6548"].includes(e.slot)){n.c.save(),n.shade("#8beaff",15),n.line(552,183,678,137,fe,7),n.line(564,191,690,145,"#629df1",3),n.c.restore();for(let h=0;h<14;h++)n.star(705-(n.t*68+h*37)%143,155+23*Math.sin(h*1.93),2+h%5,fe);n.icon(e.icon,675,146,62,!0)}else a&&e.slot==="\u8868\u60C5"?(n.label("\u6F02\u4EAE\uFF01",588,144,25,fe),n.label("\u63A5\u62DB\uFF01",680,170,26,Xt)):a&&e.slot==="\u88C5\u9970"?(n.hero(0,636,155,90,45),n.icon(3,675,130,65,!0)):n.icon(e.icon,636,155,110,a)}function Ou(n,t,e,i){let s=e.id==="inventory",r=t.now();function o(M){return Hi.filter(S=>M.includes(S.slot)&&(!s||(S.slot==="\u788E\u7247"?Object.keys(i.fragments).some(b=>b.startsWith(S.id+"-")&&i.fragments[b]>0):en(i,S.id,r)||i.owned.includes(S.id))))}let a=p0.map(([M,S],b)=>({label:M,i:b,items:o(S)})).filter(M=>M.items.length);if(!a.length){n.label("\u7A7A\u7A7A\u7684\u884C\u56CA",422,168,29),n.button("switch","\u524D\u5F80\u96C6\u5E02",422,252,216,()=>t.go("shop"),{primary:!0});return}let h=a.find(M=>M.i===e.category)??a[0],c=h.items,l=c.find(M=>M.id===e.pick)??c[0];e.pick||(e.pick=l.id);let u=M=>Object.entries(i.fragments).filter(([S])=>S.startsWith(M.id+"-")).reduce((S,[,b])=>S+b,0);n.button("switch",s?"\u524D\u5F80\u96C6\u5E02":"\u6211\u7684\u884C\u56CA",525,33,172,()=>t.go(s?"shop":"inventory",{category:h.i,pick:l.id}),{icon:s?5:1,height:44,small:!0}),a.forEach(({label:M,i:S},b)=>{let y=Math.min(170,810/a.length);n.button("cat"+S,M,422+(b-(a.length-1)*.5)*y,99,y-12,()=>{e.category=S,e.pick=null,e.index=0,t.previewStyle("")},{selected:S===h.i,small:!0,height:45})});let f=Math.floor(c.indexOf(l)/3)*3;c.slice(f,f+3).forEach((M,S)=>{let b=i.equipped[M.slot]===M.id,y=en(i,M.id,r),E=M.days&&!y&&i.owned.includes(M.id);n.button(M.id,M.name,157,165+S*66,262,()=>{e.pick=M.id,t.previewStyle("")},{icon:M.icon,selected:M.id===l.id,size:20,height:56,detail:E?"\u5DF2\u5230\u671F":b?"\u5DF2\u88C5\u5907":y?"\u5DF2\u62E5\u6709":M.slot==="\u788E\u7247"&&s?"\u5171 "+u(M)+" \u679A":M.price+" \u91D1\u5E01"})}),c.length>3&&n.button("page",f?"\u4E0A\u9875":"\u4E0B\u9875",346,233,91,()=>{e.pick=c[f?0:3].id,t.previewStyle("")},{small:!0});let d=en(i,l.id,r),m=i.equipped[l.slot]===l.id,x=l.days?d?"\u8FD8\u5269 "+Math.ceil((i.expires[l.id]-r)/864e5)+" \u5929":"\u6709\u6548 "+l.days+" \u5929":l.level?l.level+" \u7EA7\u514D\u8D39":"";n.panel(408,136,410,189,.92),n.label(l.name,431,163,23,Xt,215,"left"),n.label(x||l.slot,790,163,17,fe,118,"right"),n.wrap(s&&l.slot==="\u788E\u7247"?"\u5171 "+u(l)+" \u679A \xB7 \u9576\u5D4C\u9875\u67E5\u770B\u5404\u9636\u52A0\u6210":l.detail,431,200,17,363,3),n.button("preview",t.preview===l.id?"\u6536\u8D77":l.slot==="\u97F3\u6548"?"\u8BD5\u542C":"\u9884\u89C8",504,285,140,()=>{if(l.slot==="\u97F3\u6548"){if(!t.prefs.sound)return t.notify("\u8BF7\u5728\u8BBE\u7F6E\u4E2D\u5F00\u542F\u97F3\u6548\u540E\u8BD5\u542C");t.host.play("star")}t.previewStyle(l.id)},{small:!0,selected:t.preview===l.id});let p=l.slot==="\u788E\u7247",g=d?m?"\u6062\u590D\u9ED8\u8BA4":"\u88C5\u5907":p&&s?"\u53BB\u9576\u5D4C":"\u8D2D\u4E70 \xB7 "+l.price,v=()=>d?t.tx(m?"unequip":"equip",l.id):p&&s?t.go("runes",{rune:tn.findIndex(M=>M.id===l.id)}):t.buy(l);n.button("equip",g,692,285,188,v,{primary:!0,size:19}),t.preview===l.id&&(n.c.fillStyle="#041228aa",n.c.fillRect(n.xmin,n.ymin+66,n.W,190-n.ymin),n.panel(191,77,466,174,.99),n.c.save(),n.c.translate(-203,0),m0(n,t,l,i),n.c.restore(),n.label("\u9884\u89C8 \xB7 "+l.name,421,228,21,Xt,339),n.hot.splice(0,n.hot.length,...n.hot.filter(M=>["back","preview","equip"].includes(M.id)))),e.note=d?m?"":"\u88C5\u5907\u540E\u4E0B\u4E00\u7A0B\u751F\u6548":s?"\u5230\u671F\u88C5\u626E\u53EF\u91CD\u65B0\u8D2D\u4E70":""}function g0(n,t,e){let{prefs:i,set:s}=t,r=(a,h)=>()=>s(a,h[(h.indexOf(i[a])+1)%h.length]);[["leftHand","\u64CD\u4F5C\u4FA7",i.leftHand?"\u5DE6\u624B":"\u53F3\u624B",r("leftHand",[!0,!1]),7],["sensitivity","\u8F6C\u5411\u7075\u654F\u5EA6",{.75:"\u67D4\u548C",1:"\u6807\u51C6",1.3:"\u7075\u654F"}[i.sensitivity],r("sensitivity",[.75,1,1.3]),13],["tint","\u8272\u8C03",{gold:"\u938F\u91D1",sea:"\u6D77\u84DD",rose:"\u6A31\u7C89"}[i.tint],r("tint",["gold","sea","rose"]),9],["transitions","\u8F6C\u573A",i.transitions?"\u5F00":"\u5173",r("transitions",[!0,!1]),15],["shop","\u4E3B\u9898\u4E0E\u8F6C\u573A","\u524D\u5F80\u96C6\u5E02",()=>t.go("shop",{category:5}),14],["resetGuide","\u65B0\u624B\u63D0\u793A","\u91CD\u65B0\u5B66\u4E60",()=>{let a=(t.host.playerId||"local")+"/";s("guides",i.guides.filter(h=>!h.startsWith(a))),t.host.resetTutorial(),t.notify("\u4E0B\u6B21\u8FDB\u5165\u76F8\u5E94\u9875\u9762\u548C\u6ED1\u884C\u65F6\u91CD\u65B0\u5F15\u5BFC")},4]].forEach(([a,h,c,l,u],f)=>n.button(a,h,248+f%2*347,110+Math.floor(f/2)*89,305,l,{icon:u,height:62,detail:c,size:21})),e.note=""}var Fu={tasks:h0,wheel:u0,odds:f0,history:d0,shop:Ou,inventory:Ou,tune:g0};var Hn=n=>n.host.club,Es=(n,t)=>Array.from(n).length>t?Array.from(n).slice(0,t-1).join("")+"\u2026":n,Co=n=>new Date(n+8*36e5).toISOString().slice(5,16).replace("T"," "),gr={hello:["\u9001\u4F60\u4E00\u6735\u4E91",9],praise:["\u98DE\u5F97\u597D\u6F02\u4EAE",3],taunt:["\u518D\u6765\u4E00\u5C40\u5427",15]},ku={online:"\u5728\u7EBF",friends:"\u597D\u53CB",incoming:"\u7533\u8BF7",outgoing:"\u5DF2\u53D1\u51FA",direct:"\u79C1\u4FE1",invites:"\u9080\u8BF7",bulletin:"\u516C\u544A",compensation:"\u8865\u507F"};function Bu(n,t,e,i){t.tab??(t.tab=e[0]);let s=792/e.length;e.forEach((r,o)=>n.button(r,ku[r],26+s*(o+.5),99,s-16,()=>{t.tab=r,t.index=0},{size:21,selected:t.tab===r,dot:i(r)}))}function tl(n,t){n.button("refresh","\u5237\u65B0",560,33,132,()=>Hn(t).messages(),{small:!0})}function zu(n,t,e){n.panel(72,140,700,119,.85),n.icon(e,199,199,98,!0),n.label(t,484,199,23,jt,463)}function x0(n,t,e){let i=Hn(t),s=i.mail;tl(n,t),Bu(n,e,["online","friends","incoming","outgoing"],a=>a==="incoming"&&s.incoming.length);let r=s[e.tab],o=t.paginate(n,Math.ceil(r.length/4));r.length||zu(n,{online:"\u6682\u65E0\u5176\u4ED6\u5728\u7EBF\u65C5\u4EBA",friends:"\u6682\u65E0\u597D\u53CB\uFF0C\u53BB\u5728\u7EBF\u540D\u518C\u6DFB\u52A0",incoming:"\u6682\u65E0\u597D\u53CB\u7533\u8BF7",outgoing:"\u6CA1\u6709\u5F85\u56DE\u590D\u7684\u7533\u8BF7"}[e.tab],0),r.slice(o*4,o*4+4).forEach((a,h)=>{n.button("member"+h,Es(a.name,13),222+400*(h%2),165+Math.floor(h/2)*66,373,()=>t.go("contact",{person:a}),{aria:a.name+" \xB7 \u7F16\u53F7 "+a.publicId,small:!0,detail:"\u7F16\u53F7 "+a.publicId,icon:h%2?14:15,height:55})}),e.note="\u5728\u7EBF "+s.onlineCount+" \xB7 \u597D\u53CB "+s.friends.length}async function Ro(n,t,e){let i=e?gr[e][0]:await n.host.ask(t?"\u5BC4\u7ED9 "+t.name:"\u7ED9\u5927\u5385\u7684\u65C5\u4EBA\u7559\u8A00","",120);i&&(await Hn(n).send(i,{...t?{recipientId:t.id}:{},...e?{sticker:e}:{}}),n.active==="stickers"&&n.back(),n.page()&&(n.page().index=0),n.notify("\u4FE1\u7B3A\u5DF2\u9001\u8FBE"))}function Vu(n,t){let e=Hn(n),i=e.seat;if(!mr(i))return n.notify("\u8BF7\u5148\u521B\u5EFA\u4E00\u95F4\u7B49\u5F85\u52A0\u5165\u7684\u597D\u53CB\u623F");if(!t&&(i.locked||i.visibility!=="public"))return n.notify("\u975E\u516C\u5F00\u623F\u8BF7\u5728\u597D\u53CB\u540D\u518C\u4E2D\u5355\u72EC\u9080\u8BF7");n.confirm(t?"\u9080\u8BF7 "+Es(t.name,10):"\u5728\u5927\u5385\u62DB\u52DF\u65C5\u4F34",Ve(i.mode).name+" \xB7 "+i.code+(i.locked?`
\u8BF7\u53E6\u5916\u544A\u77E5\u597D\u53CB\u53E3\u4EE4\u3002`:`
\u5BF9\u65B9\u53EF\u4ECE\u9080\u8BF7\u8FDB\u5165\u623F\u95F4\u3002`),async()=>{await e.send("\u6765\u300C"+Ve(i.mode).name+"\u300D\u4E00\u8D77\u6ED1\u884C\u5427\uFF01",{roomCode:i.code,...t?{recipientId:t.id}:{}}),n.notify("\u5DF2\u9001\u51FA\u9080\u8BF7")},"\u53D1\u9001\u9080\u8BF7",12)}function y0(n,t,e){let i=Hn(t),{person:s}=e,r=f=>i.mail[f].some(d=>d.id===s.id),o=r("incoming"),a=r("friends"),h=r("outgoing"),c=a?"remove":o?"accept":h?"withdraw":"request";async function l(f){let d=await i.friend(f,s.id);t.back(),t.notify(d)}n.panel(64,74,716,249,.89),n.icon(13,173,175,143,!0),n.label(Es(s.name,16),287,115,24,jt,403,"left"),n.label("\u7F16\u53F7\u3000"+s.publicId+"\u3000\xB7\u3000"+(r("online")?"\u5728\u7EBF":"\u79BB\u7EBF"),287,153,19,fe,428,"left"),n.label(a?"\u5DF2\u662F\u597D\u53CB":h?"\u7B49\u5F85\u5BF9\u65B9\u56DE\u590D":o?"\u60F3\u548C\u4F60\u6210\u4E3A\u597D\u53CB":"\u964C\u751F\u65C5\u4F34",287,192,20,Xt,401,"left");let u=(f,d,m,x,p)=>n.button(f,d,171+m*169,275,154,x,{size:19,...p});u("relation",{remove:"\u89E3\u9664\u597D\u53CB",accept:"\u540C\u610F\u7533\u8BF7",withdraw:"\u64A4\u56DE\u7533\u8BF7",request:"\u6DFB\u52A0\u597D\u53CB"}[c],0,()=>a?t.confirm("\u89E3\u9664\u597D\u53CB\u5173\u7CFB","\u4E0D\u518D\u5C06 "+Es(s.name,12)+" \u5217\u4E3A\u597D\u53CB\uFF1F",()=>l("remove"),"\u89E3\u9664"):l(c),{primary:o,aria:{remove:"\u89E3\u9664\u597D\u53CB",accept:"\u540C\u610F\u7533\u8BF7",withdraw:"\u64A4\u56DE\u7533\u8BF7",request:"\u6DFB\u52A0\u597D\u53CB"}[c]+" \xB7 \u7F16\u53F7 "+s.publicId}),o?u("decline","\u5A49\u62D2",1,()=>l("decline")):u("stickers","\u8868\u60C5",1,()=>t.go("stickers",{peer:s}),{icon:9}),u("write","\u5199\u79C1\u4FE1",2,()=>Ro(t,s),{icon:12}),u("invite","\u9080\u5165\u623F\u95F4",3,()=>Vu(t,s)),e.note="\u975E\u597D\u53CB\u4EC5\u5728\u7EBF\u65F6\u53EF\u79C1\u4FE1"}function v0(n,t,e){let i=t.style().\u8868\u60C5==="tea-stickers";n.panel(45,77,754,236,.89),Object.keys(gr).forEach((s,r)=>{let[o,a]=gr[s],h=188+r*233;n.icon(a,h,150,116,!0),n.button(s,o,h,253,207,()=>i?Ro(t,e.peer,s):t.go("inventory"),{small:!0})}),e.note=i?"\u53D1\u9001\u7ED9 "+(e.peer?e.peer.name:"\u5927\u5385"):"\u8868\u60C5\u9700\u8D2D\u4E70\u540E\u88C5\u5907"}function Gu(n,t,e,i,s=!1){let r=Hn(t),o=t.paginate(n,Math.ceil(i.length/2));i.length||zu(n,e.id==="lobby"?"\u6682\u65E0\u7559\u8A00":"\u6682\u65E0"+ku[e.tab],12),i.slice(o*2,o*2+2).forEach((a,h)=>{let c=r.playerId===a.playerId,l=s?a.title:(c?a.recipientId?"\u5BC4\u7ED9 "+a.recipientName:"\u6211":a.name)+"\u3000"+(a.roomCode?"\u540C\u884C\u9080\u8BF7":"")+Co(a.createdAt),u=r.unseen(a,s)||s&&r.claimable(a);n.button("message"+h,Es(l,32),422,165+66*h,756,()=>{r.mark(a,s),t.go(s?"bulletin":"message",{m:a})},{detail:Es(s?a.body:a.text,36),icon:s?4:a.roomCode?13:gr[a.sticker]?.[1]??12,dot:u,height:57,size:19})})}function _0(n,t,e){let i=Hn(t),s=i.seat;tl(n,t),n.button("write","\u5199\u7559\u8A00",130,99,192,()=>Ro(t),{primary:!0,size:21}),n.button("stickers","\u8868\u60C5",336,99,176,()=>t.go("stickers"),{small:!0,icon:9}),n.button("invite","\u53D1\u5E03\u9080\u8BF7",538,99,192,()=>Vu(t),{small:!0,icon:13}),n.button("people","\u5728\u7EBF "+i.mail.onlineCount,731,99,161,()=>t.go("people"),{small:!0}),Gu(n,t,e,i.mail.publicMessages),e.note=mr(s)&&!s.locked&&s.visibility==="public"?"\u516C\u5F00\u623F\u53EF\u5728\u6B64\u62DB\u52DF":"\u53D1\u8A00\u95F4\u9694 3 \u79D2 \xB7 \u52FF\u516C\u5F00\u4E2A\u4EBA\u8D44\u6599\u6216\u53E3\u4EE4"}function b0(n,t,e){let i=Hn(t),s=i.mail,r={direct:s.inbox.filter(h=>!h.roomCode),invites:s.inbox.filter(h=>h.roomCode),bulletin:s.announcements.filter(h=>!h.compensation),compensation:s.announcements.filter(h=>h.compensation)},o=h=>h==="bulletin"||h==="compensation",a=h=>r[h].some(c=>i.unseen(c,o(h))||h==="compensation"&&i.claimable(c));e.tab??(e.tab=Object.keys(r).find(a)||"direct"),tl(n,t),Bu(n,e,Object.keys(r),a),Gu(n,t,e,r[e.tab],o(e.tab)),s.incoming.length&&n.button("requests","\u597D\u53CB\u7533\u8BF7",697,297,188,()=>t.go("people",{tab:"incoming"}),{small:!0,dot:!0}),e.note=e.tab==="compensation"?"\u7559\u610F\u8865\u507F\u622A\u6B62\u65F6\u95F4\uFF08\u5317\u4EAC\u65F6\u95F4\uFF09":"\u5317\u4EAC\u65F6\u95F4 \xB7 \u7EA2\u70B9\u4E3A\u672A\u8BFB"}function M0(n,t,e){let{m:i}=e,r=Hn(t).playerId===i.playerId,o=r?i.recipientId?{id:i.recipientId,name:i.recipientName,publicId:i.recipientPublicId}:null:{id:i.playerId,name:i.name,publicId:i.publicId};n.panel(50,75,744,181,.93),n.icon(gr[i.sticker]?.[1]??12,111,135,89,!0),n.label((r?"\u6211":i.name)+(i.recipientId?"  \u2192  "+(r?i.recipientName:"\u6211"):"  \xB7  \u5927\u5385"),171,106,21,Xt,384,"left"),n.label(Co(i.createdAt),753,106,18,fe,192,"right"),n.wrap(i.text,172,142,18,588,5,jt),o&&(n.button("card","\u65C5\u4EBA\u540D\u7247",166,297,199,()=>t.go("contact",{person:o}),{small:!0,icon:0}),n.button("reply","\u56DE\u4FE1",402,297,197,()=>Ro(t,o),{small:!0,icon:12})),i.roomCode&&n.button("join","\u67E5\u770B\u9080\u8BF7",664,297,221,()=>t.go("invite",{code:i.roomCode}),{primary:!0}),e.note=i.roomCode?"\u623F\u95F4\u7801 "+i.roomCode:""}function S0(n,t,e){let i=Hn(t),s=i.mail.announcements.find(f=>f.id===e.m.id)??e.m,r=i.wallet.receipts.includes("bulletin:"+s.id),o=i.claimable(s);n.panel(38,73,768,186,.94);let a=Array.from(s.title+`
`+s.body),h=[""],c="",l=0;n.c.save(),n.c.font="bold 19px "+To;for(let f of a)(f===`
`||c&&n.c.measureText(c+f).width>688)&&(h[h.length-1]+=c+`
`,c="",++l===6&&(h.push(""),l=0)),f!==`
`&&(c+=f);h[h.length-1]+=c,n.c.restore();let u=t.paginate(n,h.length,238);n.wrap(h[u],78,105,19,692,6,jt),s.compensation&&n.button("claim",r?"\u5DF2\u9886\u53D6":o?"\u9886\u53D6 "+s.coins+" \u91D1\u5E01":"\u9886\u53D6\u5DF2\u622A\u6B62",644,297,264,async()=>{await t.tx("claim",s.id),await i.messages()},{primary:o,disabled:!o||r,size:21,icon:11}),e.note=s.compensation?"\u8865\u507F\u622A\u6B62\u81F3 "+Co(s.compensation.claimUntil)+"\uFF08\u5317\u4EAC\u65F6\u95F4\uFF09":"\u4E91\u4E0A\u9A7F\u7AD9 \xB7 "+Co(s.startsAt)}var Io={titles:{lobby:"\u6D88\u606F\u5927\u5385",people:"\u65C5\u4F34\u540D\u518C",contact:"\u65C5\u4EBA\u540D\u7247",stickers:"\u8868\u60C5\u7B3A",inbox:"\u4FE1\u7BB1",message:"\u4E91\u7AEF\u6765\u4FE1",bulletin:"\u9A7F\u7AD9\u516C\u544A"},hints:{lobby:["write","\u516C\u5F00\u7559\u8A00\uFF0C\u70B9\u9080\u8BF7\u67E5\u770B\u623F\u95F4"],people:["incoming","\u7533\u8BF7\u53EF\u63A5\u53D7\u6216\u5A49\u62D2\uFF0C\u5DF2\u53D1\u51FA\u53EF\u64A4\u56DE"],contact:["relation","\u540D\u7247\u4E2D\u7BA1\u7406\u597D\u53CB\u3001\u53D1\u9001\u79C1\u4FE1"],stickers:["hello","\u88C5\u5907\u8868\u60C5\u540E\u70B9\u540D\u5B57\u53D1\u9001"],inbox:["compensation","\u8865\u507F\u9875\u9886\u53D6\u9650\u65F6\u5956\u52B1"],message:["reply","\u56DE\u4FE1\u4EC5\u5BF9\u65B9\u53EF\u89C1\uFF0C\u9080\u8BF7\u9700\u786E\u8BA4"],bulletin:["claim","\u622A\u6B62\u524D\u53EF\u9886\u53D6\u4E00\u6B21\u8865\u507F"]},people:x0,contact:y0,stickers:v0,inbox:b0,lobby:_0,message:M0,bulletin:S0};function w0(n,t,e){let i=t.host.club;[["rival","\u6311\u6218\u98CE\u5F71",15],["relay","\u53CC\u4EBA\u8F6E\u6D41",7],["rooms","\u597D\u53CB\u623F\u95F4",5],["match","\u968F\u673A\u5339\u914D",13],["lobby","\u6D88\u606F\u5927\u5385",12],["people","\u65C5\u4F34\u540D\u518C",0],["inbox","\u4FE1\u7BB1",4],["rankings","\u6392\u884C\u699C",3]].forEach(([r,o,a],h)=>{n.button(r,o,162+296*(h%2),99+Math.floor(h/2)*66,266,()=>{if(h>=2&&!i)return t.host.networkEnabled?t.host.connect(r):t.notify("\u5F53\u524D\u4E3A\u672C\u673A\u65C5\u5386\uFF0C\u8054\u7F51\u7248\u53EF\u4F7F\u7528"+o);if((r==="rooms"||r==="match")&&nn(i?.seat))return t.go("room");if(r==="match")return t.go("match");t.go(r)},{icon:a,size:23,dot:r==="inbox"&&i?.unread})}),n.button("rules","\u7ADE\u9010\u89C4\u5219",703,297,204,()=>t.go("rules"),{icon:4,small:!0}),i?.returning&&n.button("recover","\u6062\u590D\u623F\u95F4",703,231,204,async()=>{await i.refreshRoom(),i.seat&&t.open("room")},{primary:!0,small:!0}),i?.seat&&n.button("return","\u8FD4\u56DE\u623F\u95F4",703,231,204,()=>t.go("room"),{primary:!0,small:!0}),i?.seat?.visibility==="public"&&!i.seat.quickMatch&&i.seat.status==="waiting"&&n.label("\u53EF\u5728\u5927\u5385\u53D1\u5E03\u9080\u8BF7",699,165,18,fe,211),t.host.networkEnabled&&n.button("sync",i?.pending?"\u6062\u590D\u56DE\u6267":i?"\u5237\u65B0\u65C5\u5386":"\u8FDE\u63A5\u9A7F\u7AD9",703,99,204,()=>t.host.connect(),{small:!0,icon:9,dot:i?.pending}),e.note=i?.returning?"\u65AD\u7EBF\u7ADE\u9010\u4ECD\u7EE7\u7EED\uFF0C\u8BF7\u6062\u590D\u623F\u95F4":i?"\u98CE\u5F71\u3001\u540C\u673A\u7ADE\u9010\u4E0D\u8BA1\u6392\u540D":t.host.networkEnabled?"\u8FDE\u63A5\u4E91\u7AEF\uFF0C\u672C\u673A\u65C5\u5386\u72EC\u7ACB\u4FDD\u5B58":"\u672C\u673A\u652F\u6301\u98CE\u5F71\u4E0E\u53CC\u4EBA\u8F6E\u6D41"}function el(n,t,e){e.course??(e.course=0),e.level??(e.level=0);let i=e.id==="rival",s=e.id==="match";n.panel(38,74,768,248,.88),Dn.forEach((r,o)=>{let a=Ve(r);n.button(r,a.name,178+o*244,122,215,()=>{e.course=o},{detail:a.scenes.length*336+" m",selected:e.course===o,height:61})}),i?So.forEach((r,o)=>{n.button("rival"+o,r,178+o*244,201,185,()=>{e.level=o},{icon:[15,2,14][o],selected:e.level===o})}):s?n.label("\u5339\u914D\u540E\u81EA\u52A8\u51FA\u53D1\uFF0C\u8D5B\u4E2D\u65E0\u6CD5\u6682\u505C",422,201,21,jt,718):n.label("\u4E24\u4F4D\u65C5\u4EBA\u4F9D\u6B21\u6311\u6218\u540C\u4E00\u822A\u7EBF",422,201,21,jt,703),s?n.button("confirm","\u5F00\u59CB\u5339\u914D",422,278,272,async()=>{try{await t.host.club.match(Dn[e.course]),t.open("room")}catch(r){throw t.host.club.returning&&t.open("race"),r}},{primary:!0}):n.button("start",i?"\u5F00\u59CB\u7ADE\u9010":"\u4E00\u53F7\u51FA\u53D1",422,278,272,()=>t.host.race(Dn[e.course],i?"bot":"relay",e.level),{primary:!0}),e.note=i?"\u677E\u98CE\u5165\u95E8 \xB7 \u8E0F\u96EA\u7A33\u5065 \xB7 \u8FFD\u661F\u9AD8\u901F":s?"":"\u4EA4\u63A5\u65F6\u6682\u505C\uFF0C\u70B9\u51FA\u53D1\u518D\u8BA1\u65F6"}function E0(n,t,e){n.panel(80,79,684,239,.93),["\u7EDF\u4E00\u4F7F\u7528\u521D\u59CB\u8D64\u72D0\uFF0C\u65E0\u6210\u957F\u5C5E\u6027\u52A0\u6210\u3002","\u5747\u62B5\u8FBE\u6BD4\u7528\u65F6\uFF0C\u5747\u672A\u62B5\u8FBE\u6BD4\u91CC\u7A0B\u3002","\u4ECD\u76F8\u540C\u6BD4\u5F97\u5206\uFF0C\u518D\u76F8\u540C\u5219\u5E73\u5C40\u3002","\u597D\u53CB\u623F\u3001\u5339\u914D\u4E0D\u80FD\u6682\u505C\uFF0C\u9000\u51FA\u53EF\u80FD\u5224\u8D1F\u3002"].forEach((i,s)=>{n.star(119,117+53*s,6),n.label(i,141,117+53*s,20,s===0?Xt:jt,598,"left")}),e.note="\u98CE\u5F71\u4E0E\u540C\u673A\u7ADE\u9010\u4E0D\u8BA1\u6B63\u5F0F\u65C5\u5386"}function T0(n,t,e,i){e.index??(e.index=0);let s=ze[e.index];t.host.club&&n.button("mode",e.fair?"\u516C\u5E73\u6311\u6218":"\u4F7F\u7528\u914D\u88C5",519,33,193,()=>{e.fair=!e.fair},{selected:!!e.fair,small:!0});let r=t.host.completed??t.prefs.completed,o=!s.unlock||r.includes(s.unlock);ze.forEach((a,h)=>n.button("route"+h,a.name,98+162*h,99,149,()=>{e.index=h},{selected:h===e.index,small:!0})),n.panel(65,139,714,181,.89),n.label(s.id==="endless"?"\u65E0\u9650\u822A\u7A0B":s.scenes.length+" \u5883 \xB7 "+s.scenes.length*336+" m",422,185,27,Xt,372),n.label(o?"\u6700\u4F73\u5F97\u5206 "+(i.best[s.id]||!t.host.club&&t.prefs.records[s.id]||0):"\u5148\u5B8C\u6210\u300C"+Ve(s.unlock).name+"\u300D",422,227,20,fe),n.button("share","\u5206\u4EAB\u822A\u7EBF",264,278,220,()=>t.host.share({route:s.id}),{icon:12,small:!0}),n.button("fly",o?e.fair?"\u516C\u5E73\u542F\u7A0B":"\u5F00\u59CB\u6ED1\u884C":"\u5C1A\u672A\u89E3\u9501",578,278,232,()=>t.host.fly(s.id,!!e.fair),{primary:!0,disabled:!o}),e.note=e.fair?"\u521D\u59CB\u8D64\u72D0 \xB7 \u6210\u7EE9\u6838\u9A8C\u540E\u4E0A\u699C":""}var Po={...Io,...ws,titles:{...Io.titles,...ws.titles,rival:"\u6311\u6218\u98CE\u5F71",relay:"\u53CC\u4EBA\u8F6E\u6D41",match:"\u968F\u673A\u5339\u914D"},hints:{...Io.hints,...ws.hints,match:["confirm","\u9009\u62E9\u822A\u7EBF\uFF0C\u5339\u914D\u540E\u5012\u8BA1\u65F6"],rival:["start","\u9009\u62E9\u822A\u7EBF\u53CA\u98CE\u5F71\u96BE\u5EA6"],relay:["start","\u4E00\u53F7\u5148\u51FA\u53D1\uFF0C\u4EA4\u63A5\u540E\u540C\u822A\u7EBF\u6311\u6218"]},race:w0,match:el,rival:el,relay:el,rules:E0,records:T0};var Hu={hub:"\u4E91\u4E0A\u9A7F\u7AD9",heroes:"\u82F1\u96C4",gear:"\u88C5\u5907",runes:"\u7B26\u6587",talents:"\u5929\u8D4B",attributes:"\u5C5E\u6027",guide:"\u6210\u957F\u6307\u5357",tasks:"\u59D4\u6258\u7C3F",wheel:"\u661F\u613F\u8F6C\u76D8",odds:"\u661F\u613F\u56FE\u9274",history:"\u661F\u613F\u8BB0\u5F55",shop:"\u4E91\u96C6\u5E02",inventory:"\u884C\u56CA",profile:"\u6211\u7684\u540D\u7247",tune:"\u64CD\u4F5C\u4E0E\u5916\u89C2",race:"\u7ADE\u9010",rules:"\u7ADE\u9010\u89C4\u5219",records:"\u65C5\u9014\u624B\u8BB0",...Po.titles},A0={hub:["heroes","\u9009\u62E9\u540C\u884C\u82F1\u96C4"],heroes:["trial","\u514D\u8D39\u4F53\u9A8C\u6280\u80FD\uFF0C\u9000\u51FA\u56DE\u5230\u6B64\u9875"],guide:["next","\u7FFB\u9875\u67E5\u770B\u66F4\u591A\u89C4\u5219"],gear:["bracer","\u62A4\u81C2\u51CF\u4F24\uFF0C\u8D2D\u4E70\u540E\u9700\u7A7F\u6234"],runes:["socket","\u9576\u5D4C\u751F\u6548\uFF0C3 \u679A\u540C\u540D\u540C\u9636\u788E\u7247\u53EF\u5347\u9636"],talents:["learn","\u70B9\u4EAE\u661F\u70B9\u89E3\u9501\u5206\u652F"],attributes:["more","\u67E5\u770B\u6269\u5C55\u5C5E\u6027"],tasks:["sign","\u7B7E\u5230\u9886\u91D1\u5E01\uFF0C\u59D4\u6258\u8FBE\u6210\u540E\u9886\u53D6"],wheel:["spin","\u6BCF\u5929\u514D\u8D39\u8F6C\u4E00\u6B21"],odds:["history","\u67E5\u770B\u6700\u8FD1\u5341\u4E8C\u6B21\u5956\u52B1"],history:["back","\u8BB0\u5F55\u542B\u514D\u8D39\u4E0E\u4ED8\u8D39\u62BD\u53D6"],shop:["preview","\u8D2D\u4E70\u524D\u53EF\u8BD5\u542C\u3001\u9884\u89C8"],inventory:["equip","\u518D\u70B9\u88C5\u5907\u53EF\u6062\u590D\u9ED8\u8BA4"],profile:["rename","\u6539\u540D\u4E0D\u4F1A\u6539\u53D8\u65C5\u4EBA\u7F16\u53F7"],tune:["tint","\u5207\u6362\u63A7\u4EF6\u8272\u8C03\uFF0C\u51CF\u5F31\u52A8\u6001\u65F6\u505C\u7528\u8F6C\u573A"],records:["share","\u9080\u8BF7\u670B\u53CB\u6311\u6218\u540C\u4E00\u822A\u7EBF"],race:["rival","\u4E0E\u98CE\u5F71\u7EC3\u4E60\u516C\u5E73\u7ADE\u9010"],rules:["back","\u4F18\u5148\u6BD4\u8F83\u8C01\u5148\u62B5\u8FBE\u7EC8\u70B9"],...Po.hints};function Wu(n){let{prefs:t}=n,e=[],i=null,s="",r=null,o=!1,a=null,h=[],c=0,l="",u=0,f=()=>e[e.length-1],d=()=>n.now?.()??Date.now(),m=()=>n.wallet??t.wallet,x=()=>go(m(),d()),p=[],g=0,v=j=>(n.playerId||"local")+"/"+j;function M(){if(f()?.id==="room"){let j=n.club?.seat;if(j?.status==="waiting"&&j.quickMatch)return"queue";if(j&&j.status!=="waiting")return"rematch"}return f()?.id}function S(j){let ot=p.filter(yt=>j==="skip"||yt.control.id===j).map(yt=>v(yt.key));ot.length&&(t.guides=[...t.guides,...ot].slice(-1e3),n.save())}function b(j=!1){j&&(c=n.time()),u++,n.change?.()}function y(j,ot=2300){r=j?{message:j,end:n.time()+ot}:null,b()}function E(j,ot={}){if(!Hu[j])throw Error("Unknown journal page "+j);r=i=null,l="",e.push({id:j,...ot}),n.visit?.(j,f()),b(!0)}function C(){if(i){i=null,b();return}if(l){F("");return}if(!n.beforeBack?.(f()?.id)){if(r=null,l="",e.pop(),!e.length){n.close();return}n.visit?.(f().id,f()),b(!0)}}function w(j="hub",ot={}){e=[],E(j,ot)}function _(j,ot,yt,vt="\u786E\u8BA4",Y=13){i={title:j,detail:ot,action:yt,yes:vt,icon:Y},b()}async function A(j){if(!o)try{let ot=j();ot?.then&&(o=!0,b(),await ot)}catch(ot){y(ot?.message||"\u6682\u65F6\u672A\u80FD\u5B8C\u6210\uFF0C\u7A0D\u540E\u518D\u8BD5",3800)}finally{o=!1,b()}}function R(j){if(o)return;let ot=h.find(yt=>yt.id===j);if(ot)return s="",l&&j==="equip"&&(l=""),i||S(j),!i&&j!=="skip"&&(r=null),n.tap?.(),A(ot.act)}function D(j){s!==j&&(s=j,b())}function N(j,ot){t[j]=ot,n.update?.(),b(),n.save()}async function O(j,ot){let yt=n.purchase?await n.purchase(j,ot):qh(m(),j,ot,d()),vt=n.purchase||await n.save();n.update?.();let Y=yt+(vt?"":" \xB7 \u4EC5\u672C\u6B21\u6709\u6548");return y(Y),yt}function U(j,ot){let yt=m();if(yt.balance<j.price){y("\u8FD8\u5DEE "+(j.price-yt.balance)+" \u91D1\u5E01\uFF0C\u5B8C\u6210\u59D4\u6258\u53EF\u83B7\u5F97");return}let vt=["\u5934\u76D4","\u62A4\u81C2","\u5B88\u62A4"].includes(j.slot),Y=j.days?" \xB7 \u6709\u6548 "+j.days+" \u5929":j.slot==="\u788E\u7247"?" \xB7 \u5FAE\u5149 \xD72":" \xB7 \u6C38\u4E45";_("\u8D2D\u5165\u300C"+j.name+"\u300D",j.price+" \u91D1\u5E01"+Y+(vt?" \xB7 \u4EC5\u5355\u4EBA\u65C5\u5386\u5C40":"")+`
\u8D2D\u4E70\u540E\u5269\u4F59 `+(yt.balance-j.price)+" \u91D1\u5E01",async()=>{let it=await O("purchase",j.id);(en(m(),j.id,d())||it.startsWith("\u5DF2\u8D2D\u5165"))&&ot?.()},"\u786E\u8BA4\u8D2D\u4E70",j.icon)}function k(j,ot,yt=422,vt=297){let Y=f(),it=Math.min(Y.index||0,Math.max(0,ot-1));if(ot<=1)return 0;let ht=At=>()=>{Y.index=(it+At+ot)%ot,b(!0)};return j.button("prev","\u4E0A\u4E00\u9875",yt-122,vt,118,ht(-1),{small:!0}),j.label(it+1+" / "+ot,yt,vt,19,Xt),j.button("next","\u4E0B\u4E00\u9875",yt+122,vt,118,ht(1),{small:!0}),it}function F(j){l=l===j?"":j,b(!0)}function V(j,ot){let yt=t.reduced?0:2070;a={index:j,end:n.time()+yt,duration:yt},r={message:ot,end:a.end+2800},n.play?.("ring"),b()}let q={open:w,go:E,back:C,notify:y,confirm:_,activate:R,hold:D,view:rt,tx:O,set:N,host:n,prefs:t,wallet:m,buy:U,now:d,changed:b,run:A,paginate:k,previewStyle:F,wheel:V,page:f,style:x,get offset(){return g},get spin(){return a},get preview(){return l},get rev(){return u},get busy(){return o},get hot(){return h},get active(){return f()?.id}};function rt(j,ot,yt){let vt=n.time(),Y=f();if(!Y)return[];let it=m();n.purchase||lr(it,d());let ht=x(),At=["night","jade"].includes(l)?l:ht.\u4E3B\u9898,ft=l==="slide"||l==="dissolve"?l:ht.\u8F6C\u573A,Et=Ru(j,ot,{...yt,tint:t.tint==="gold"?At:t.tint,pressed:s,time:vt,reduced:t.reduced}),{xmin:J,ymin:P,W:Q,H:$,button:tt,label:st,icon:Tt}=Et;if(Et.backdrop(Y.id==="talents"?"night":At||(Y.id==="race"?"dusk":"skyport"),Y.id==="hub"?.02:.15),j.save(),g=0,!i&&t.transitions&&!t.reduced&&ft&&c){let T=Math.max(0,Math.min(1,(vt-c)/300));if(ft==="slide"){let B=96*(1-T)**3;j.translate(B,0),g=B*Et.unit}j.globalAlpha=.15+.85*T}Et.back(C),st(Hu[Y.id],85,33,29,jt,Et.headerX(341)-85,"left"),Y.id==="hub"&&tt("profile","Lv."+In(it)+"  "+(n.nickname||t.nickname),498,33,231,()=>E("profile"),{small:!0,icon:0}),Et.panel(Et.headerX(665),13,159*Et.fit,40,.83,20),Tt(11,Et.headerX(690),32,42*Et.fit),st(it.balance,Et.headerX(758),33,22,jt,98*Et.fit),["room","invite"].includes(Y.id)||Et.hit("coins","\u91D1\u5E01 \xB7 \u524D\u5F80\u96C6\u5E02",Et.headerX(744),33,160*Et.fit,62,()=>Y.id!=="shop"&&E("shop")),(Uu[Y.id]??Fu[Y.id]??Po[Y.id])(Et,q,Y,it,vt),r&&vt>=r.end&&(r=null);let _t=a?.end>vt&&Y.id==="wheel",Vt=M();p=i||o||_t||r||l?[]:Nu(Y,Vt,A0[Vt],Et.hot,n.club).filter(T=>!t.guides.includes(v(T.key)));let Gt=p[0];Gt&&Et.glint(Gt.control);let I=o?"\u5904\u7406\u4E2D\u2026":_t?"\u661F\u76D8\u8F6C\u52A8\u4E2D\u2026":r?.message??Gt?.text??Y.note;if(I){let T=!o&&!_t&&!r&&Gt,B=Math.min(T?610:782,Math.max(148,Array.from(I).length*18+38)),K=T?355:422;(T||o||_t||r)&&Et.panel(K-B/2,344,B,38,.9,19),st(I,K,363,17,r?fe:jt,B-24),T&&tt("skip","\u8DF3\u8FC7",K+B/2+64,363,96,()=>{},{height:38,small:!0,aria:"\u8DF3\u8FC7\u63D0\u793A"})}return j.restore(),i&&(Et.hot.length=0,j.fillStyle="#051029b3",j.fillRect(J,P,Q,$),Et.panel(159,73,526,250,.98,24),Tt(i.icon,214,121,78,!0),st(i.title,453,120,27,jt,360),Et.rule(422,154,369),Et.wrap(i.detail,422,181,20,457,3,Xt,"center"),tt("cancel","\u53D6\u6D88",311,276,174,C),tt("confirm",i.yes,533,276,192,()=>{let T=i.action;return i=null,T()},{primary:!0})),h=Et.hot,h}return q}var xr=n=>Number.isSafeInteger(n)&&n>=0?n:0;function C0(n,t=!1){let e=n??{},i=[],s={};for(let r of ze)r.id!=="endless"&&Array.isArray(e.completed)&&e.completed.includes(r.id)&&(!r.unlock||i.includes(r.unlock))&&i.push(r.id),s[r.id]=xr(e.records?.[r.id]);return{version:3,localId:/^[A-F0-9]{10}$/.test(e.localId)?e.localId:"",wallet:Gh(e.wallet),nickname:typeof e.nickname=="string"?e.nickname.slice(0,16):"\u5C71\u95F4\u65C5\u4EBA",guides:Array.isArray(e.guides)?e.guides.filter(r=>typeof r=="string").slice(-1e3):[],tint:["gold","sea","rose"].includes(e.tint)?e.tint:"gold",transitions:e.transitions!==!1,leftHand:!!e.leftHand,sensitivity:[.75,1,1.3].includes(e.sensitivity)?e.sensitivity:1,completed:i,records:s,bestDistance:xr(e.bestDistance),bestScore:xr(e.bestScore),runs:xr(e.runs),music:e.music!==!1,sound:e.sound!==!1,motion:e.motion===!0,tilt:e.tilt===!0,reduced:typeof e.reduced=="boolean"?e.reduced:t,seen:xr(e.seen),throttleTilt:e.throttleTilt!==!1}}var nl=(n,t)=>!t.unlock||n.completed.includes(t.unlock);function qu(n,t,e=Date.now()){if(t.settled||t.practice||t.status==="playing"||!nl(n,t.route))return!1;t.settled=!0,t.online||(t.gain=Hh(n.wallet,t,e));let i=t.route.id;return n.runs++,n.bestDistance=Math.max(n.bestDistance,Math.floor(t.d)),n.bestScore=Math.max(n.bestScore,vi(t)),t.newRecord=vi(t)>n.records[i],n.records[i]=Math.max(n.records[i],vi(t)),t.status==="complete"&&i!=="endless"&&!n.completed.includes(i)&&n.completed.push(i),!0}function Do(n){return ze.find(t=>t.unlock===n.route.id)??(n.route.id==="wavecrest"?Ve("endless"):null)}function R0(){return new Promise((n,t)=>{let e=indexedDB.open("skybound-odyssey",1),i=!1,s=setTimeout(()=>{i=!0,t(Error("\u5B58\u6863\u8BFB\u53D6\u8D85\u65F6"))},3e3);e.onupgradeneeded=()=>e.result.createObjectStore("saves"),e.onerror=()=>{clearTimeout(s),t(e.error)},e.onblocked=()=>{i=!0,clearTimeout(s),t(Error("\u8BF7\u5173\u95ED\u5176\u5B83\u7A97\u53E3\u518D\u8BFB\u53D6\u5B58\u6863"))},e.onsuccess=()=>{clearTimeout(s);let r=e.result;if(i)return r.close();r.onversionchange=()=>r.close(),n(r)}})}function Xu(){let n;async function t(e,i,s){let r=await(n??(n=R0()));return new Promise((o,a)=>{let h=i!==void 0,c=r.transaction("saves",h?"readwrite":"readonly"),l=c.objectStore("saves"),u=l.get(e),f,d=!1;u.onsuccess=()=>{if(f=u.result??null,!!h){if(s!==void 0&&(f?.version??null)!==s){d=!0,c.abort();return}f={version:String(Number(f?.version??0)+1),value:i},l.put(f,e)}},c.oncomplete=()=>o(f),c.onabort=()=>a(d?Error("\u53E6\u4E00\u7A97\u53E3\u5DF2\u66F4\u65B0\u5B58\u6863"):c.error)})}return{storage:{async read(e){let i=await t(e);if(i!==null||e!=="progress")return i;let s=JSON.parse(localStorage.getItem("skybound-odyssey:host:"+e)??"null");if(s===null)return null;if(!s.value||s.value.version!==1)throw Error("\u65E0\u6CD5\u8BC6\u522B\u65E7\u5B58\u6863");return{version:null,value:s.value}},write:t},close(){n?.then(e=>e.close(),()=>{})}}}async function Yu(n,t,e,i="progress"){let s=null,r=!1,o=Promise.resolve(),a=()=>{r=!0,t("\u672C\u673A\u5B58\u6863\u4E0D\u53EF\u7528\uFF0C\u8FDB\u5EA6\u4EC5\u4FDD\u7559\u5230\u5173\u95ED\u9875\u9762")};try{if(s=await n.storage.read(i),s&&(![1,2,3].includes(s.value?.version)||s.value?.version===3&&s.value.wallet?.version!==1))throw Error("Unknown save")}catch{s=null,a()}let h=C0(s?.value,e);function c(){let l=JSON.parse(JSON.stringify(h));return o=o.then(async()=>r?!1:(s=await n.storage.write(i,l,s?.version??null),!0)).catch(a),o}return{progress:h,save:c,close:()=>o.then(()=>n.close?.())}}var Z=n=>document.getElementById(n),Sn=n=>Array.from(document.querySelectorAll(n));function yr(n){let t="http://www.w3.org/2000/svg",e=document.createElementNS(t,"svg");e.setAttribute("aria-hidden","true"),e.classList.add("ico");let i=document.createElementNS(t,"use");return i.setAttribute("href","#i-"+n),e.append(i),e}function ae(n,t){n.textContent!==t&&(n.textContent=t)}function il(n,t=""){let e=document.createElement("span");return e.className=n,e.textContent=t,e}var I0=[[["tilt","\u503E\u659C\u8F6C\u5411","\u5F00\u542F\u4F53\u611F\uFF0C\u6A2A\u63E1\u5DE6\u53F3\u503E\u659C\u3002\u524D\u538B\u52A0\u901F\uFF0C\u540E\u4EF0\u51CF\u901F\u3002"],["drag","\u6ED1\u52A8\u63A7\u901F","\u62D6\u52A8\u6216\u6309\u4F4F\u4E24\u4FA7\u8F6C\u5411\u3002\u4E0A\u6ED1\u52A0\u901F\uFF0C\u4E0B\u6ED1\u5239\u8F66\u3002"],["compass","\u8DE8\u8FC7\u4E91\u9699","\u53CC\u94C3\u54CD\u8D77\u65F6\u8D77\u8DF3\u3002\u952E\u76D8\uFF1A\u65B9\u5411\u952E\u3001\u7A7A\u683C\u8DF3\u3001K \u6280\u80FD\u3001Esc \u6682\u505C\u3002"]],[["compass","\u8FDE\u661F\u8FFD\u98CE","\u8FDE\u6536\u516D\u661F\u63D0\u901F\u3002\u64E6\u6676\u5F97\u5206\uFF0C\u78B0\u649E\u65AD\u8FDE\u51FB\u3002"],["wind","\u501F\u98CE\u5C55\u7FFC","\u8DF3\u8DC3\u3001\u52A0\u901F\u8017\u80FD\uFF0C\u677E\u624B\u56DE\u80FD\u3002\u5C0F\u5706\u5370\u65BD\u6280\u80FD\u3002"],["calm","\u770B\u6E05\u843D\u70B9","\u8D8A\u754C\u6216\u5760\u843D\u4F1A\u5931\u8D25\u3002\u9006\u98CE\u8D77\u8DF3\uFF0C\u7ED5\u5F00\u7EA2\u5708\u4E0E\u6676\u58C1\u3002"]],[["map","\u822A\u7EBF\u6311\u6218","\u4F9D\u6B21\u89E3\u9501\u822A\u7EBF\u3002\u91D1\u95E8\u524D\u51CF\u901F\u81F3 90 km/h \u4EE5\u5185\u3002"],["retry","\u518D\u6B21\u542F\u7A0B","4 \u79D2\u672A\u53D7\u4F24\u81EA\u52A8\u56DE\u8840\u3002\u62A4\u5177\u51CF\u4F24\uFF0C\u5929\u4F7F\u6BCF\u7A0B\u590D\u6D3B\u4E00\u6B21\u3002"],["film","\u89C2\u8D4F\u4E0E\u63A5\u7BA1","\u81EA\u52A8\u98DE\u884C\uFF0C\u8F7B\u89E6\u6216\u65B9\u5411\u952E\u63A5\u7BA1\uFF0C\u4E0D\u8BB0\u6210\u7EE9\u3002"]]];function Ju(n,t,e,i){let s,r,o,a=()=>n.reduced;for(let y of Sn("[data-icon]"))y.prepend(yr(y.dataset.icon));for(let y of Sn(".specks"))for(let E=0;E<36;E++){let C=document.createElement("i");C.style.cssText="top:"+(E*73%93+6)+"%;left:"+(E*19%98+1)+"%;animation-delay:-"+E*.71%7+"s",y.append(C)}function h(y,E=2.7){clearTimeout(s),ae(Z("notice"),y),Z("notice").hidden=!y,y&&(s=setTimeout(()=>{Z("notice").hidden=!0},E*1e3))}function c(y=n.wallet){Z("game").dataset.theme=y.equipped.\u4E3B\u9898||"",Z("game").dataset.tint=n.tint,Z("game").dataset.transition=n.transitions?y.equipped.\u8F6C\u573A||"default":"none",ae(Z("rank"),"Lv."+In(y));let E=be.find(_=>_.id===y.equipped.\u82F1\u96C4)??be[0],C=be.indexOf(E);Z("game").dataset.hero=E.id,Z("arrival").style.backgroundPosition=C*100/3+"% 0%";let w=Z("profile").firstElementChild;w.style.backgroundPosition=(C%2?92:7)+"% "+(C>1?92:6)+"%",w.classList.toggle("face",!y.equipped.\u5934\u50CF),y.equipped.\u5934\u50CF&&(w.style.backgroundPosition="0 0"),Z("profile").classList.toggle("laurel",!!y.equipped.\u88C5\u9970)}for(let[y]of Bc){let E=document.createElement("button");E.dataset.livePref=y,Z("live-tools").insertBefore(E,Z("return-live"))}function l(){for(let E of Sn("[data-live-pref]"))ae(E,Kh(n,E.dataset.livePref));for(let E of Sn("[data-choice]"))E.setAttribute("role","switch"),E.setAttribute("aria-checked",String(n[E.dataset.choice]));let y=Z("tilt-home");y.setAttribute("aria-pressed",String(n.tilt)),y.setAttribute("aria-label",n.tilt?"\u5173\u95ED\u4F53\u611F":"\u5F00\u542F\u4F53\u611F"),y.title=n.tilt?"\u5173\u95ED\u4F53\u611F":"\u5F00\u542F\u4F53\u611F",ae(y.querySelector(".label"),n.tilt?"\u4F53\u611F\u5F00":"\u4F53\u611F\u5173"),Z("calibrate").disabled=!n.tilt,Z("game").dataset.reduced=String(a())}function u(y,E){let C=Z("tickets");C.replaceChildren();for(let w of ze.slice(1)){let _=document.createElement("button"),A=nl(E?{completed:E.clears}:n,w),R=(E?.best??n.records)[w.id],D=ze.find(U=>U.id===w.unlock),N=document.createElement("strong"),O=document.createElement("small");N.textContent=w.name,_.className="ticket",_.dataset.locked=String(!A),_.dataset.route=w.id,_.style.setProperty("--view",'url("./art/vistas/'+w.cover+'.webp")'),_.style.setProperty("--pan",{snow:"18%",falls:"13%",rail:"10%",orbit:"14%"}[w.cover]),O.textContent=A?R?"\u6700\u4F73 "+R:w.id==="endless"?"\u65E0\u9650\u822A\u7A0B":w.scenes.length+" \u5883 \xB7 "+w.scenes.length*336+" m":"\u5148\u5B8C\u6210"+D.name,A||O.prepend(yr("lock")),_.append(N,O),_.addEventListener("click",()=>A?y(w.id):h("\u5B8C\u6210\u300C"+D.name+"\u300D\u540E\u5F00\u653E")),C.append(_)}}function f(y){Z("lessons").replaceChildren();for(let[E,C,w]of I0[y]){let _=document.createElement("div");_.className="lesson";let A=document.createElement("h2"),R=document.createElement("p");A.textContent=C,R.textContent=w;let D=y===0?il("tutorial-img "+E):E==="compass"?il("trinket lesson-star"):yr(E);_.append(D,A,R),Z("lessons").append(_)}for(let E of Sn("[data-page]"))E.setAttribute("aria-pressed",String(Number(E.dataset.page)===y))}for(let y of Sn("[data-page]"))y.addEventListener("click",()=>f(Number(y.dataset.page)),{signal:t});let d=-1,m,x=0;function p(y){y&&(clearTimeout(r),ae(Z("effect"),y),Z("effect").classList.remove("show"),Z("effect").offsetWidth,Z("effect").classList.add("show"),r=setTimeout(()=>Z("effect").classList.remove("show"),990))}function g(y){d=-1,x=0,Z("game").dataset.live=String(!!y.live),Z("live-tools").hidden=!0,Z("pause-button").setAttribute("aria-label",y.live?"\u7ADE\u9010\u8BBE\u7F6E":"\u6682\u505C");for(let C of Sn('[data-go="home"]'))C.classList.contains("circle")?C.setAttribute("aria-label",y.trial?"\u8FD4\u56DE\u82F1\u96C4":"\u8FD4\u56DE\u4E3B\u9875"):ae(C.lastChild,y.trial?"\u8FD4\u56DE\u82F1\u96C4":"\u8FD4\u56DE\u4E3B\u9875");Z("game").dataset.fall="false",m=be.find(C=>C.id===y.stats.hero),ae(Z("skill").querySelector("small"),m.skill),Z("skill").setAttribute("aria-label","\u82F1\u96C4\u6280\u80FD \xB7 "+m.skill),Z("skill").title=m.detail+" \u6D88\u8017 "+m.cost+" \u80FD\u91CF",Z("jump").title="\u8D77\u8DF3\u6D88\u8017 "+y.stats.jumpCost+" \u80FD\u91CF";let E={fox:15,hare:8,deer:9,cat:14}[m.id];Z("skill").firstElementChild.style.backgroundPosition=E%4*100/3+"% "+Math.floor(E/4)*100/3+"%",delete Z("tutorial").dataset.step,Z("effect").classList.remove("show"),Z("stops").replaceChildren();for(let C=0;C<=y.route.scenes.length;C++){let w=document.createElement("i");w.style.left=C/y.route.scenes.length*100+"%",Z("stops").append(w)}Z("tutorial").hidden=!0,ae(Z("alert"),""),ae(Z("mode"),y.race?y.race.mode==="relay"?y.race.first?"\u4E8C\u53F7\u65C5\u4EBA":"\u4E00\u53F7\u65C5\u4EBA":"\u7ADE\u9010":y.watch?"\u89C2\u8D4F \xB7 \u8F7B\u89E6\u63A5\u7BA1":y.offline?"\u65AD\u7EBF\u8BD5\u6ED1 \xB7 \u4E0D\u8BB0\u6210\u7EE9":y.practice?"\u8BD5\u73A9 \xB7 \u4E0D\u8BB0\u6210\u7EE9":y.attempt?.fair?"\u516C\u5E73\u6311\u6218":"")}function v(y,E){if(y.practice)return Z("tutorial").hidden=!0,Z("game").dataset.guiding="false",0;let C=Z("tutorial"),[w,_,A]=Xh(y,E,e.seen,n.tilt)||[];return C.hidden=!_,Z("game").dataset.guiding=String(!!_),_?(ae(C.firstElementChild,_),C.dataset.step!==String(w)&&(C.dataset.step=String(w),x=y.time),A||w!==16&&y.time-x>3.75?w:0):0}let M=Z("speed").querySelector("b");function S(y,E){let C=Z("game");if(C.dataset.watch=String(y.watch),Z("launch-count").hidden=!y.race?.countdown,y.live&&(ae(Z("launch-count"),String(y.race.countdown)),ae(Z("mode"),y.race.notice||"\u540C\u573A\u7ADE\u9010")),Z("rival").hidden=!y.rival,y.rival){let D=y.rival,N=Math.round(D.d-y.d);ae(Z("rival"),D.name+" \xB7 "+(D.status==="failed"?"\u6298\u7FFC":D.status==="complete"?"\u62B5\u8FBE":N===0?"\u5E76\u80A9":(N>0?"\u9886\u5148 ":"\u843D\u540E ")+Math.abs(N)+" m"))}C.dataset.lefty=String(n.leftHand),C.dataset.hurt=String(y.hit>.57),C.dataset.ward=String(y.ward>0||y.phase>0);let w=y.watch?null:fu(y);C.dataset.urgent=String(!!w?.jump&&!!w.urgent),Z("jump").style.setProperty("--ready",Math.round(360*(w?.progress??0))+"deg"),Z("skill").style.setProperty("--ready",Math.round(360*(y.cooldown?1-y.cooldown/(m.cd*(1-y.stats.cooldown)):0))+"deg");let _=Z("vitals").children;for(let[D,N]of["health","energy"].entries()){let O=Math.ceil(y[N]),U=_[D];(U.getAttribute("aria-valuenow")!==String(O)||U.getAttribute("aria-valuemax")!==String(y.stats[N]))&&(U.setAttribute("aria-valuenow",O),U.setAttribute("aria-valuemax",y.stats[N]),ae(U.lastElementChild,String(O)),U.firstElementChild.style.width=100*O/y.stats[N]+"%")}Z("guardian").hidden=!y.angel,Z("jump").classList.toggle("low",y.energy<y.stats.jumpCost),Z("skill").classList.toggle("low",y.energy<m.cost),ae(Z("skill").lastElementChild,y.cooldown?String(Math.ceil(y.cooldown)):""),d!==y.index&&(d=y.index,ae(Z("stage"),Re[y.key].name),Array.from(Z("stops").children).forEach((D,N)=>D.classList.toggle("on",N<=d%y.route.scenes.length))),C.dataset.cinema=String(y.watch&&y.time>3.6),Z("stage").style.opacity=String(y.d%336<86?1:0);let A=Z("level");A.hidden=!n.tilt||y.watch,A.hidden||(A.firstElementChild.style.left=50+45*(E.steer||0)+"%");let R=y.status==="complete"?"100%":y.d%(y.route.scenes.length*336)/(y.route.scenes.length*336)*100+"%";Z("needle").style.left=R,Z("filled").style.width=R,C.dataset.distance=Math.floor(y.d),C.dataset.x=y.x.toFixed(2),C.style.setProperty("--rush",String(Math.max(0,Math.min(1,(y.speed-24)/23)))),C.dataset.edge=String(Math.abs(y.x)>4.49),ae(Z("stars"),String(y.stars)),ae(Z("distance"),Math.floor(y.d).toLocaleString("en-US")),ae(Z("combo"),y.streak>=3?"\xD7"+y.streak:""),ae(M,String(Math.round(y.speed*3.6))),ae(Z("alert"),w?.label??"");for(let D of y.events){if(y.watch)break;D.type==="takeover"&&(ae(Z("mode"),"\u63A5\u7BA1 \xB7 \u4E0D\u8BB0\u6210\u7EE9"),p("\u5DF2\u63A5\u7BA1")),D.type==="rush"&&D.value<=18&&p("\u8FFD\u98CE \xD7"+D.value),D.type==="landscape"&&p(ur[Re[D.value].vehicle].name),D.type==="hit"&&p("\u2212"+D.amount+"  "+D.value),D.type==="cross"&&!y.race&&p("\u8D8A\u8FC7\u4E91\u9699  +55"),["skill","revive","tired"].includes(D.type)&&p(D.value),D.type==="ring"&&p("\u7A7F\u73AF +120"),D.type==="skim"&&p("\u64E6\u8EAB +75"),D.type==="star"&&!a()&&Z("stars").animate&&Z("stars").animate([{transform:"scale(1.2)",color:"#ffdc79"},{transform:"scale(1)"}],{duration:204})}return v(y,E)}function b(y){let E=y.status==="complete",C=be.findIndex(A=>A.id===y.stats.hero);Z("expression").style.backgroundPosition=C*100/3+"% "+(E?"50%":"100%"),Z("result-screen").classList.toggle("lost",!E),ae(Z("ending"),E?y.route.id==="dream"?"\u98DE\u8D8A\u661F\u6D77":"\u822A\u7EBF\u5B8C\u6210":"\u6298\u7FFC\u60DC\u522B"),ae(Z("reason"),E?y.practice?"\u89C2\u8D4F\u4E0E\u8BD5\u73A9\u4E0D\u8BA1\u5165\u7EAA\u5F55":(y.newRecord?"\u65B0\u7EAA\u5F55 ":"\u5F97\u5206 ")+vi(y)+"\u3000\u6700\u4F73\u8FDE\u661F "+y.bestStreak:y.reason);let w=y.gain;ae(Z("gains"),w?"+"+w.coins+" \u91D1\u5E01\u3000+"+w.xp+" \u7ECF\u9A8C"+(w.levelUp?"\u3000\u5347\u81F3 Lv."+w.level:"")+(w.fragment?"\u3000\u7B26\u6587\u788E\u7247 +1":""):""),clearTimeout(o),Z("supplies").hidden=!i.available(y),Z("supplies").hidden&&(y.reviewBonus=!1),Z("bonus-offer").hidden=!y.reviewBonus,Z("result-actions").hidden=!!y.reviewBonus,y.reviewBonus&&ae(Z("gains"),Qh),!Z("supplies").hidden&&w?.bonusUntil&&(o=setTimeout(()=>{Z("game").dataset.screen==="result"&&b(y)},Math.max(5,w.bonusUntil-6e4-(e.club?.now()??Date.now())+1)));for(let A of["next","retry","reroll"])Z(A).disabled=!!y.confirming||i.busy;Z("result-screen").querySelector("[data-go=home]").disabled=i.busy,y.offline&&ae(Z("gains"),"\u65AD\u7EBF\u8BD5\u6ED1\u4E0D\u8BA1\u6210\u7EE9 \xB7 \u91CD\u8BD5\u91CD\u8FDE"),i.busy&&ae(Z("gains"),"\u6B63\u5728\u7B49\u5F85\u64AD\u653E\u7ED3\u679C\u2026"),y.confirming?ae(Z("gains"),"\u6B63\u5728\u6838\u9A8C\u822A\u7A0B\u2026"):y.outstanding?ae(Z("gains"),y.retired?y.outstanding:"\u56DE\u6267\u5F85\u6838\u5BF9 \xB7 \u5728\u7ADE\u9010\u9875\u91CD\u8BD5"):y.ranked&&ae(Z("gains"),"\u5DF2\u4E0A\u699C\u3000"+Z("gains").textContent);let _=Math.floor(y.time);if(Z("elapsed").replaceChildren(yr("time"),"\u7528\u65F6 "+Math.floor(_/60)+":"+String(_%60).padStart(2,"0")),Z("count").replaceChildren(il("spark"),"\u661F\u5149 "+y.stars),Z("travelled").replaceChildren(yr("peak"),"\u91CC\u7A0B "+Math.floor(y.d).toLocaleString("en-US")+" m"),Z("next").hidden=!E||!Do(y)||y.practice,Z("reroll").hidden=!Z("next").hidden||y.practice,ae(Z("retry"),y.practice&&!y.offline&&y.route.id==="dream"?"\u4EB2\u81EA\u6ED1\u884C":"\u518D\u98DE\u4E00\u6B21"),y.race){let A=xu(y);Z("expression").style.backgroundPosition=C*100/3+"% "+(A.expression??2)*50+"%",ae(Z("ending"),A.title),ae(Z("reason"),A.reason),ae(Z("gains"),A.detail||"\u51C6\u5907\u597D\u540E\u518D\u51FA\u53D1"),ae(Z("retry"),y.live?y.race.interrupted?"\u8FD4\u56DE\u7ADE\u9010":"\u8FD4\u56DE\u623F\u95F4":A.pass?"\u4E8C\u53F7\u51FA\u53D1":"\u518D\u8D5B\u4E00\u6B21"),Z("next").hidden=Z("reroll").hidden=!0}}return t.addEventListener("abort",()=>{clearTimeout(s),clearTimeout(o),clearTimeout(r)}),l(),{begin:g,settings:l,routes:u,guide:f,hud:S,result:b,notify:h,profile:c}}function P0(n){return new Promise((t,e)=>{let i=new Image;i.onload=()=>t(i),i.onerror=()=>e(Error("\u672A\u80FD\u52A0\u8F7D\u9A7F\u7AD9\u753B\u5377")),i.src=window.skyboundImages?.[n]??n})}function Zu(n,t){let e=Z("lodge-buttons"),i=Z("lodge"),s=Z("lodge-screen"),r=i.getContext("2d",{alpha:!1}),o=0,a=0,h="",c,l,u,f=0,d=-1,m=Z("letter-form"),x=Z("letter"),p=(R,D,N)=>R.addEventListener(D,N,{signal:t}),g;function v(R,D="",N=16,O=!1){return g?Promise.resolve(null):(Z("letter-heading").textContent=R,x.value=D,x.type=O?"password":"text",x.maxLength=N,m.hidden=!1,e.inert=!0,x.focus(),x.select(),new Promise(U=>{g=U}))}function M(R){if(!g)return;m.hidden=!0,e.inert=!1,x.value="";let D=g;g=null,D(R)}p(m,"submit",R=>{R.preventDefault(),M(x.value.trim())}),p(Z("letter-cancel"),"click",()=>M(null));async function S(R){let D=location.origin+location.pathname+"?"+su(R);if(location.protocol==="file:")return b.notify("\u79BB\u7EBF\u6587\u4EF6\u4E0D\u80FD\u53D1\u9001\u94FE\u63A5");try{await navigator.clipboard.writeText(D),b.notify("\u5DF2\u590D\u5236\u9080\u8BF7\u94FE\u63A5")}catch{await v("\u590D\u5236\u9080\u8BF7\u94FE\u63A5",D,2048)}}let b=Wu(Object.assign(Object.create(n),{ask:v,share:S,async rename(){let R=await v("\u65C5\u4EBA\u7684\u540D\u5B57",n.nickname,16);R!==null&&b.notify(await n.asyncRename(R))}}));function y(){let R=s.clientWidth,D=s.clientHeight;if(!R||!D)return;let N=Math.min(devicePixelRatio||1,2,Math.sqrt(26e5/(R*D))),O=getComputedStyle(e);c={width:R,height:D,scale:N,safe:{tap:Z("game").dataset.rotated==="true"?void 0:window.SmallGamesTapViewport,top:parseFloat(O.paddingTop),bottom:parseFloat(O.paddingBottom),left:parseFloat(O.paddingLeft),right:parseFloat(O.paddingRight)}},i.width=Math.round(N*R),i.height=Math.round(N*D),h="",E()}function E(){if(!l||!c||s.hidden)return;d=b.rev;let R=b.view(r,l,c);e.style.transform=b.offset?"translateX("+b.offset+"px)":"",s.dataset.page=b.active||"",s.setAttribute("aria-busy",String(b.busy));let D=JSON.stringify(R.map(O=>[O.id,O.title,O.x,O.y,O.w,O.h]));if(D===h)return;h=D;let N=document.activeElement?.dataset?.act;e.replaceChildren(...R.map(({id:O,title:U,x:k,y:F,w:V,h:q})=>{let rt=document.createElement("button");return rt.dataset.act=O,rt.type="button",rt.setAttribute("aria-label",U),rt.style.cssText="left:"+k+"px;top:"+F+"px;width:"+V+"px;height:"+q+"px",rt})),N&&([...e.children].find(O=>O.dataset.act===N)||e.firstChild)?.focus({preventScroll:!0})}function C(R){t.aborted||s.hidden||((d!==b.rev||R-f>=(n.prefs.reduced?160:40)||R<f)&&(f=R,E()),o=requestAnimationFrame(C))}async function w(R,D={}){let N=++a;try{if(l??(l=await(u??(u=Cu(P0)))),t.aborted||N!==a)return;n.show(),b.open(R,D),y(),cancelAnimationFrame(o),o=requestAnimationFrame(C)}catch(O){u=null,n.warn(O.message)}}function _(){a++,M(null),cancelAnimationFrame(o)}function A(){if(g){M(null);return}b.busy||(b.back(),E())}p(e,"pointerdown",R=>{b.hold(R.target.dataset.act),E()});for(let R of["pointerup","pointercancel","pointerleave"])p(e,R,()=>{b.hold(""),E()});return p(e,"click",R=>{!R.target.dataset.act||g||(R.stopPropagation(),b.activate(R.target.dataset.act),E())}),t.addEventListener("abort",_,{once:!0}),{open:w,back:A,close:_,resize:y,journal:b,ask:v,share:S}}var xf=0,Fl=1,yf=2;var kl=1,vf=2,Xn=3,hi=0,je=1,An=2,pi=0,ji=1,yn=2,Bl=3,zl=4,_f=5,Ii=100,bf=101,Mf=102,Sf=103,wf=104,Ef=200,Tf=201,Af=202,Cf=203,na=204,ia=205,Rf=206,If=207,Pf=208,Df=209,Lf=210,Nf=211,Uf=212,Of=213,Ff=214,Na=0,Ua=1,Oa=2,Qi=3,Fa=4,ka=5,Ba=6,za=7,Vl=0,kf=1,Bf=2,mi=0,zf=1,Vf=2,Gf=3,Hf=4,Wf=5,qf=6,Xf=7;var Gl=300,rs=301,os=302,Va=303,Ga=304,$r=306,zs=1e3,Ri=1001,sa=1002,rn=1003,Yf=1004;var Kr=1005;var $e=1006,Ha=1007;var Yn=1008;var Jn=1009,Hl=1010,Wl=1011,Js=1012,Wa=1013,Oi=1014,Zn=1015,Zs=1016,qa=1017,Xa=1018,$s=1020,ql=35902,Xl=35899,Yl=1021,Jl=1022,an=1023,Vs=1026,Ks=1027,Zl=1028,Ya=1029,$l=1030,Ja=1031;var Za=1033,jr=33776,Qr=33777,to=33778,eo=33779,$a=35840,Ka=35841,ja=35842,Qa=35843,tc=36196,ec=37492,nc=37496,ic=37808,sc=37809,rc=37810,oc=37811,ac=37812,cc=37813,lc=37814,hc=37815,uc=37816,fc=37817,dc=37818,pc=37819,mc=37820,gc=37821,xc=36492,yc=36494,vc=36495,_c=36283,bc=36284,Mc=36285,Sc=36286;var Tr=2300,ra=2301,ta=2302,Il=2400,Pl=2401,Dl=2402;var Jf=3200,Zf=3201;var $f=0,Kf=1,Fn="",mn="srgb",ts="srgb-linear",Ar="linear",me="srgb";var Ki=7680;var Ll=519,jf=512,Qf=513,td=514,Kl=515,ed=516,nd=517,id=518,sd=519,Nl=35044,no=35048;var jl="300 es",On=2e3,Cr=2001;var ui=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},qe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var sl=Math.PI/180,oa=180/Math.PI;function io(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(qe[n&255]+qe[n>>8&255]+qe[n>>16&255]+qe[n>>24&255]+"-"+qe[t&255]+qe[t>>8&255]+"-"+qe[t>>16&15|64]+qe[t>>24&255]+"-"+qe[e&63|128]+qe[e>>8&255]+"-"+qe[e>>16&255]+qe[e>>24&255]+qe[i&255]+qe[i>>8&255]+qe[i>>16&255]+qe[i>>24&255]).toLowerCase()}function se(n,t,e){return Math.max(t,Math.min(e,n))}function D0(n,t){return(n%t+t)%t}function rl(n,t,e){return(1-e)*n+e*t}function vr(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function sn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Ht=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(se(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(se(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},En=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let h=i[s+0],c=i[s+1],l=i[s+2],u=i[s+3],f=r[o+0],d=r[o+1],m=r[o+2],x=r[o+3];if(a===0){t[e+0]=h,t[e+1]=c,t[e+2]=l,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=x;return}if(u!==x||h!==f||c!==d||l!==m){let p=1-a,g=h*f+c*d+l*m+u*x,v=g>=0?1:-1,M=1-g*g;if(M>Number.EPSILON){let b=Math.sqrt(M),y=Math.atan2(b,g*v);p=Math.sin(p*y)/b,a=Math.sin(a*y)/b}let S=a*v;if(h=h*p+f*S,c=c*p+d*S,l=l*p+m*S,u=u*p+x*S,p===1-a){let b=1/Math.sqrt(h*h+c*c+l*l+u*u);h*=b,c*=b,l*=b,u*=b}}t[e]=h,t[e+1]=c,t[e+2]=l,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,s,r,o){let a=i[s],h=i[s+1],c=i[s+2],l=i[s+3],u=r[o],f=r[o+1],d=r[o+2],m=r[o+3];return t[e]=a*m+l*u+h*d-c*f,t[e+1]=h*m+l*f+c*u-a*d,t[e+2]=c*m+l*d+a*f-h*u,t[e+3]=l*m-a*u-h*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,h=Math.sin,c=a(i/2),l=a(s/2),u=a(r/2),f=h(i/2),d=h(s/2),m=h(r/2);switch(o){case"XYZ":this._x=f*l*u+c*d*m,this._y=c*d*u-f*l*m,this._z=c*l*m+f*d*u,this._w=c*l*u-f*d*m;break;case"YXZ":this._x=f*l*u+c*d*m,this._y=c*d*u-f*l*m,this._z=c*l*m-f*d*u,this._w=c*l*u+f*d*m;break;case"ZXY":this._x=f*l*u-c*d*m,this._y=c*d*u+f*l*m,this._z=c*l*m+f*d*u,this._w=c*l*u-f*d*m;break;case"ZYX":this._x=f*l*u-c*d*m,this._y=c*d*u+f*l*m,this._z=c*l*m-f*d*u,this._w=c*l*u+f*d*m;break;case"YZX":this._x=f*l*u+c*d*m,this._y=c*d*u+f*l*m,this._z=c*l*m-f*d*u,this._w=c*l*u-f*d*m;break;case"XZY":this._x=f*l*u-c*d*m,this._y=c*d*u-f*l*m,this._z=c*l*m+f*d*u,this._w=c*l*u+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],h=e[9],c=e[2],l=e[6],u=e[10],f=i+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(l-h)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(i>a&&i>u){let d=2*Math.sqrt(1+i-a-u);this._w=(l-h)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-i-u);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(h+l)/d}else{let d=2*Math.sqrt(1+u-i-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(h+l)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(se(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,h=e._y,c=e._z,l=e._w;return this._x=i*l+o*a+s*c-r*h,this._y=s*l+o*h+r*a-i*c,this._z=r*l+o*c+i*h-s*a,this._w=o*l-i*a-s*h-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let h=1-a*a;if(h<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*i+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(h),l=Math.atan2(c,a),u=Math.sin((1-e)*l)/c,f=Math.sin(e*l)/c;return this._w=o*u+this._w*f,this._x=i*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion($u.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion($u.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,h=t.w,c=2*(o*s-a*i),l=2*(a*e-r*s),u=2*(r*i-o*e);return this.x=e+h*c+o*u-a*l,this.y=i+h*l+a*c-r*u,this.z=s+h*u+r*l-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(se(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,h=e.z;return this.x=s*h-r*a,this.y=r*o-i*h,this.z=i*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return ol.copy(this).projectOnVector(t),this.sub(ol)}reflect(t){return this.sub(ol.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(se(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ol=new G,$u=new En,Qt=class n{constructor(t,e,i,s,r,o,a,h,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,h,c)}set(t,e,i,s,r,o,a,h,c){let l=this.elements;return l[0]=t,l[1]=s,l[2]=a,l[3]=e,l[4]=r,l[5]=h,l[6]=i,l[7]=o,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],h=i[6],c=i[1],l=i[4],u=i[7],f=i[2],d=i[5],m=i[8],x=s[0],p=s[3],g=s[6],v=s[1],M=s[4],S=s[7],b=s[2],y=s[5],E=s[8];return r[0]=o*x+a*v+h*b,r[3]=o*p+a*M+h*y,r[6]=o*g+a*S+h*E,r[1]=c*x+l*v+u*b,r[4]=c*p+l*M+u*y,r[7]=c*g+l*S+u*E,r[2]=f*x+d*v+m*b,r[5]=f*p+d*M+m*y,r[8]=f*g+d*S+m*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],h=t[6],c=t[7],l=t[8];return e*o*l-e*a*c-i*r*l+i*a*h+s*r*c-s*o*h}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],h=t[6],c=t[7],l=t[8],u=l*o-a*c,f=a*h-l*r,d=c*r-o*h,m=e*u+i*f+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=u*x,t[1]=(s*c-l*i)*x,t[2]=(a*i-s*o)*x,t[3]=f*x,t[4]=(l*e-s*h)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(i*h-c*e)*x,t[8]=(o*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){let h=Math.cos(r),c=Math.sin(r);return this.set(i*h,i*c,-i*(h*o+c*a)+o+t,-s*c,s*h,-s*(-c*o+h*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(al.makeScale(t,e)),this}rotate(t){return this.premultiply(al.makeRotation(-t)),this}translate(t,e){return this.premultiply(al.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},al=new Qt;function Ql(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Gs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function rd(){let n=Gs("canvas");return n.style.display="block",n}var Ku={};function Hs(n){n in Ku||(Ku[n]=!0,console.warn(n))}function od(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var ju=new Qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Qu=new Qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function L0(){let n={enabled:!0,workingColorSpace:ts,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===me&&(s.r=li(s.r),s.g=li(s.g),s.b=li(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===me&&(s.r=Bs(s.r),s.g=Bs(s.g),s.b=Bs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fn?Ar:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Hs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Hs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ts]:{primaries:t,whitePoint:i,transfer:Ar,toXYZ:ju,fromXYZ:Qu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:mn},outputColorSpaceConfig:{drawingBufferColorSpace:mn}},[mn]:{primaries:t,whitePoint:i,transfer:me,toXYZ:ju,fromXYZ:Qu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:mn}}}),n}var ce=L0();function li(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Bs(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Ts,aa=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Ts===void 0&&(Ts=Gs("canvas")),Ts.width=t.width,Ts.height=t.height;let s=Ts.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Ts}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Gs("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=li(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(li(e[i]/255)*255):e[i]=li(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},N0=0,Ws=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:N0++}),this.uuid=io(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(cl(s[o].image)):r.push(cl(s[o]))}else r=cl(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function cl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?aa.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var U0=0,ll=new G,He=class n extends ui{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Ri,s=Ri,r=$e,o=Yn,a=an,h=Jn,c=n.DEFAULT_ANISOTROPY,l=Fn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:U0++}),this.uuid=io(),this.name="",this.source=new Ws(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=h,this.offset=new Ht(0,0),this.repeat=new Ht(1,1),this.center=new Ht(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=l,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(ll).x}get height(){return this.source.getSize(ll).y}get depth(){return this.source.getSize(ll).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Gl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case zs:t.x=t.x-Math.floor(t.x);break;case Ri:t.x=t.x<0?0:1;break;case sa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case zs:t.y=t.y-Math.floor(t.y);break;case Ri:t.y=t.y<0?0:1;break;case sa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};He.DEFAULT_IMAGE=null;He.DEFAULT_MAPPING=Gl;He.DEFAULT_ANISOTROPY=1;var Ce=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,h=t.elements,c=h[0],l=h[4],u=h[8],f=h[1],d=h[5],m=h[9],x=h[2],p=h[6],g=h[10];if(Math.abs(l-f)<.01&&Math.abs(u-x)<.01&&Math.abs(m-p)<.01){if(Math.abs(l+f)<.1&&Math.abs(u+x)<.1&&Math.abs(m+p)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,S=(d+1)/2,b=(g+1)/2,y=(l+f)/4,E=(u+x)/4,C=(m+p)/4;return M>S&&M>b?M<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(M),s=y/i,r=E/i):S>b?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=y/s,r=C/s):b<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),i=E/r,s=C/r),this.set(i,s,r,e),this}let v=Math.sqrt((p-m)*(p-m)+(u-x)*(u-x)+(f-l)*(f-l));return Math.abs(v)<.001&&(v=1),this.x=(p-m)/v,this.y=(u-x)/v,this.z=(f-l)/v,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this.w=se(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this.w=se(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(se(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ca=class extends ui{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:$e,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Ce(0,0,t,e),this.scissorTest=!1,this.viewport=new Ce(0,0,t,e);let s={width:t,height:e,depth:i.depth},r=new He(s);this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){let e={minFilter:$e,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ws(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},qn=class extends ca{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Rr=class extends He{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var la=class extends He{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Pi=class{constructor(t=new G(1/0,1/0,1/0),e=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Ln.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Ln.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Ln.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ln):Ln.fromBufferAttribute(r,o),Ln.applyMatrix4(t.matrixWorld),this.expandByPoint(Ln);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Lo.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Lo.copy(i.boundingBox)),Lo.applyMatrix4(t.matrixWorld),this.union(Lo)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ln),Ln.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(_r),No.subVectors(this.max,_r),As.subVectors(t.a,_r),Cs.subVectors(t.b,_r),Rs.subVectors(t.c,_r),Mi.subVectors(Cs,As),Si.subVectors(Rs,Cs),Yi.subVectors(As,Rs);let e=[0,-Mi.z,Mi.y,0,-Si.z,Si.y,0,-Yi.z,Yi.y,Mi.z,0,-Mi.x,Si.z,0,-Si.x,Yi.z,0,-Yi.x,-Mi.y,Mi.x,0,-Si.y,Si.x,0,-Yi.y,Yi.x,0];return!hl(e,As,Cs,Rs,No)||(e=[1,0,0,0,1,0,0,0,1],!hl(e,As,Cs,Rs,No))?!1:(Uo.crossVectors(Mi,Si),e=[Uo.x,Uo.y,Uo.z],hl(e,As,Cs,Rs,No))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ln).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ln).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(si[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),si[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),si[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),si[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),si[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),si[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),si[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),si[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(si),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},si=[new G,new G,new G,new G,new G,new G,new G,new G],Ln=new G,Lo=new Pi,As=new G,Cs=new G,Rs=new G,Mi=new G,Si=new G,Yi=new G,_r=new G,No=new G,Uo=new G,Ji=new G;function hl(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Ji.fromArray(n,r);let a=s.x*Math.abs(Ji.x)+s.y*Math.abs(Ji.y)+s.z*Math.abs(Ji.z),h=t.dot(Ji),c=e.dot(Ji),l=i.dot(Ji);if(Math.max(-Math.max(h,c,l),Math.min(h,c,l))>a)return!1}return!0}var O0=new Pi,br=new G,ul=new G,es=class{constructor(t=new G,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):O0.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;br.subVectors(t,this.center);let e=br.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(br,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ul.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(br.copy(t.center).add(ul)),this.expandByPoint(br.copy(t.center).sub(ul))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ri=new G,fl=new G,Oo=new G,wi=new G,dl=new G,Fo=new G,pl=new G,Ir=class{constructor(t=new G,e=new G(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ri)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ri.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ri.copy(this.origin).addScaledVector(this.direction,e),ri.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){fl.copy(t).add(e).multiplyScalar(.5),Oo.copy(e).sub(t).normalize(),wi.copy(this.origin).sub(fl);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Oo),a=wi.dot(this.direction),h=-wi.dot(Oo),c=wi.lengthSq(),l=Math.abs(1-o*o),u,f,d,m;if(l>0)if(u=o*h-a,f=o*a-h,m=r*l,u>=0)if(f>=-m)if(f<=m){let x=1/l;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*h)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*h)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*h)+c;else f<=-m?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-h),r),d=-u*u+f*(f+2*h)+c):f<=m?(u=0,f=Math.min(Math.max(-r,-h),r),d=f*(f+2*h)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-h),r),d=-u*u+f*(f+2*h)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*h)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(fl).addScaledVector(Oo,f),d}intersectSphere(t,e){ri.subVectors(t.center,this.origin);let i=ri.dot(this.direction),s=ri.dot(ri)-i*i,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,h=i+o;return h<0?null:a<0?this.at(h,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,h,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),l>=0?(r=(t.min.y-f.y)*l,o=(t.max.y-f.y)*l):(r=(t.max.y-f.y)*l,o=(t.min.y-f.y)*l),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,h=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,h=(t.min.z-f.z)*u),i>h||a>s)||((a>i||i!==i)&&(i=a),(h<s||s!==s)&&(s=h),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,ri)!==null}intersectTriangle(t,e,i,s,r){dl.subVectors(e,t),Fo.subVectors(i,t),pl.crossVectors(dl,Fo);let o=this.direction.dot(pl),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;wi.subVectors(this.origin,t);let h=a*this.direction.dot(Fo.crossVectors(wi,Fo));if(h<0)return null;let c=a*this.direction.dot(dl.cross(wi));if(c<0||h+c>o)return null;let l=-a*wi.dot(pl);return l<0?null:this.at(l/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ee=class n{constructor(t,e,i,s,r,o,a,h,c,l,u,f,d,m,x,p){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,h,c,l,u,f,d,m,x,p)}set(t,e,i,s,r,o,a,h,c,l,u,f,d,m,x,p){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=h,g[2]=c,g[6]=l,g[10]=u,g[14]=f,g[3]=d,g[7]=m,g[11]=x,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/Is.setFromMatrixColumn(t,0).length(),r=1/Is.setFromMatrixColumn(t,1).length(),o=1/Is.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),h=Math.cos(s),c=Math.sin(s),l=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*l,d=o*u,m=a*l,x=a*u;e[0]=h*l,e[4]=-h*u,e[8]=c,e[1]=d+m*c,e[5]=f-x*c,e[9]=-a*h,e[2]=x-f*c,e[6]=m+d*c,e[10]=o*h}else if(t.order==="YXZ"){let f=h*l,d=h*u,m=c*l,x=c*u;e[0]=f+x*a,e[4]=m*a-d,e[8]=o*c,e[1]=o*u,e[5]=o*l,e[9]=-a,e[2]=d*a-m,e[6]=x+f*a,e[10]=o*h}else if(t.order==="ZXY"){let f=h*l,d=h*u,m=c*l,x=c*u;e[0]=f-x*a,e[4]=-o*u,e[8]=m+d*a,e[1]=d+m*a,e[5]=o*l,e[9]=x-f*a,e[2]=-o*c,e[6]=a,e[10]=o*h}else if(t.order==="ZYX"){let f=o*l,d=o*u,m=a*l,x=a*u;e[0]=h*l,e[4]=m*c-d,e[8]=f*c+x,e[1]=h*u,e[5]=x*c+f,e[9]=d*c-m,e[2]=-c,e[6]=a*h,e[10]=o*h}else if(t.order==="YZX"){let f=o*h,d=o*c,m=a*h,x=a*c;e[0]=h*l,e[4]=x-f*u,e[8]=m*u+d,e[1]=u,e[5]=o*l,e[9]=-a*l,e[2]=-c*l,e[6]=d*u+m,e[10]=f-x*u}else if(t.order==="XZY"){let f=o*h,d=o*c,m=a*h,x=a*c;e[0]=h*l,e[4]=-u,e[8]=c*l,e[1]=f*u+x,e[5]=o*l,e[9]=d*u-m,e[2]=m*u-d,e[6]=a*l,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(F0,t,k0)}lookAt(t,e,i){let s=this.elements;return dn.subVectors(t,e),dn.lengthSq()===0&&(dn.z=1),dn.normalize(),Ei.crossVectors(i,dn),Ei.lengthSq()===0&&(Math.abs(i.z)===1?dn.x+=1e-4:dn.z+=1e-4,dn.normalize(),Ei.crossVectors(i,dn)),Ei.normalize(),ko.crossVectors(dn,Ei),s[0]=Ei.x,s[4]=ko.x,s[8]=dn.x,s[1]=Ei.y,s[5]=ko.y,s[9]=dn.y,s[2]=Ei.z,s[6]=ko.z,s[10]=dn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],h=i[8],c=i[12],l=i[1],u=i[5],f=i[9],d=i[13],m=i[2],x=i[6],p=i[10],g=i[14],v=i[3],M=i[7],S=i[11],b=i[15],y=s[0],E=s[4],C=s[8],w=s[12],_=s[1],A=s[5],R=s[9],D=s[13],N=s[2],O=s[6],U=s[10],k=s[14],F=s[3],V=s[7],q=s[11],rt=s[15];return r[0]=o*y+a*_+h*N+c*F,r[4]=o*E+a*A+h*O+c*V,r[8]=o*C+a*R+h*U+c*q,r[12]=o*w+a*D+h*k+c*rt,r[1]=l*y+u*_+f*N+d*F,r[5]=l*E+u*A+f*O+d*V,r[9]=l*C+u*R+f*U+d*q,r[13]=l*w+u*D+f*k+d*rt,r[2]=m*y+x*_+p*N+g*F,r[6]=m*E+x*A+p*O+g*V,r[10]=m*C+x*R+p*U+g*q,r[14]=m*w+x*D+p*k+g*rt,r[3]=v*y+M*_+S*N+b*F,r[7]=v*E+M*A+S*O+b*V,r[11]=v*C+M*R+S*U+b*q,r[15]=v*w+M*D+S*k+b*rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],h=t[9],c=t[13],l=t[2],u=t[6],f=t[10],d=t[14],m=t[3],x=t[7],p=t[11],g=t[15];return m*(+r*h*u-s*c*u-r*a*f+i*c*f+s*a*d-i*h*d)+x*(+e*h*d-e*c*f+r*o*f-s*o*d+s*c*l-r*h*l)+p*(+e*c*u-e*a*d-r*o*u+i*o*d+r*a*l-i*c*l)+g*(-s*a*l-e*h*u+e*a*f+s*o*u-i*o*f+i*h*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],h=t[6],c=t[7],l=t[8],u=t[9],f=t[10],d=t[11],m=t[12],x=t[13],p=t[14],g=t[15],v=u*p*c-x*f*c+x*h*d-a*p*d-u*h*g+a*f*g,M=m*f*c-l*p*c-m*h*d+o*p*d+l*h*g-o*f*g,S=l*x*c-m*u*c+m*a*d-o*x*d-l*a*g+o*u*g,b=m*u*h-l*x*h-m*a*f+o*x*f+l*a*p-o*u*p,y=e*v+i*M+s*S+r*b;if(y===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/y;return t[0]=v*E,t[1]=(x*f*r-u*p*r-x*s*d+i*p*d+u*s*g-i*f*g)*E,t[2]=(a*p*r-x*h*r+x*s*c-i*p*c-a*s*g+i*h*g)*E,t[3]=(u*h*r-a*f*r-u*s*c+i*f*c+a*s*d-i*h*d)*E,t[4]=M*E,t[5]=(l*p*r-m*f*r+m*s*d-e*p*d-l*s*g+e*f*g)*E,t[6]=(m*h*r-o*p*r-m*s*c+e*p*c+o*s*g-e*h*g)*E,t[7]=(o*f*r-l*h*r+l*s*c-e*f*c-o*s*d+e*h*d)*E,t[8]=S*E,t[9]=(m*u*r-l*x*r-m*i*d+e*x*d+l*i*g-e*u*g)*E,t[10]=(o*x*r-m*a*r+m*i*c-e*x*c-o*i*g+e*a*g)*E,t[11]=(l*a*r-o*u*r-l*i*c+e*u*c+o*i*d-e*a*d)*E,t[12]=b*E,t[13]=(l*x*s-m*u*s+m*i*f-e*x*f-l*i*p+e*u*p)*E,t[14]=(m*a*s-o*x*s-m*i*h+e*x*h+o*i*p-e*a*p)*E,t[15]=(o*u*s-l*a*s+l*i*h-e*u*h-o*i*f+e*a*f)*E,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,h=t.z,c=r*o,l=r*a;return this.set(c*o+i,c*a-s*h,c*h+s*a,0,c*a+s*h,l*a+i,l*h-s*o,0,c*h-s*a,l*h+s*o,r*h*h+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,o=e._y,a=e._z,h=e._w,c=r+r,l=o+o,u=a+a,f=r*c,d=r*l,m=r*u,x=o*l,p=o*u,g=a*u,v=h*c,M=h*l,S=h*u,b=i.x,y=i.y,E=i.z;return s[0]=(1-(x+g))*b,s[1]=(d+S)*b,s[2]=(m-M)*b,s[3]=0,s[4]=(d-S)*y,s[5]=(1-(f+g))*y,s[6]=(p+v)*y,s[7]=0,s[8]=(m+M)*E,s[9]=(p-v)*E,s[10]=(1-(f+x))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=Is.set(s[0],s[1],s[2]).length(),o=Is.set(s[4],s[5],s[6]).length(),a=Is.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Nn.copy(this);let c=1/r,l=1/o,u=1/a;return Nn.elements[0]*=c,Nn.elements[1]*=c,Nn.elements[2]*=c,Nn.elements[4]*=l,Nn.elements[5]*=l,Nn.elements[6]*=l,Nn.elements[8]*=u,Nn.elements[9]*=u,Nn.elements[10]*=u,e.setFromRotationMatrix(Nn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=On,h=!1){let c=this.elements,l=2*r/(e-t),u=2*r/(i-s),f=(e+t)/(e-t),d=(i+s)/(i-s),m,x;if(h)m=r/(o-r),x=o*r/(o-r);else if(a===On)m=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Cr)m=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=On,h=!1){let c=this.elements,l=2/(e-t),u=2/(i-s),f=-(e+t)/(e-t),d=-(i+s)/(i-s),m,x;if(h)m=1/(o-r),x=o/(o-r);else if(a===On)m=-2/(o-r),x=-(o+r)/(o-r);else if(a===Cr)m=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Is=new G,Nn=new Ee,F0=new G(0,0,0),k0=new G(1,1,1),Ei=new G,ko=new G,dn=new G,tf=new Ee,ef=new En,on=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],h=s[1],c=s[5],l=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(se(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-l,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-se(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(h,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(se(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(h,r));break;case"ZYX":this._y=Math.asin(-se(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(h,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(se(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-se(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-l,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return tf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(tf,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ef.setFromEuler(this),this.setFromQuaternion(ef,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};on.DEFAULT_ORDER="XYZ";var Pr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},B0=0,nf=new G,Ps=new En,oi=new Ee,Bo=new G,Mr=new G,z0=new G,V0=new En,sf=new G(1,0,0),rf=new G(0,1,0),of=new G(0,0,1),af={type:"added"},G0={type:"removed"},Ds={type:"childadded",child:null},ml={type:"childremoved",child:null},gn=class n extends ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:B0++}),this.uuid=io(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new G,e=new on,i=new En,s=new G(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ee},normalMatrix:{value:new Qt}}),this.matrix=new Ee,this.matrixWorld=new Ee,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Pr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ps.setFromAxisAngle(t,e),this.quaternion.multiply(Ps),this}rotateOnWorldAxis(t,e){return Ps.setFromAxisAngle(t,e),this.quaternion.premultiply(Ps),this}rotateX(t){return this.rotateOnAxis(sf,t)}rotateY(t){return this.rotateOnAxis(rf,t)}rotateZ(t){return this.rotateOnAxis(of,t)}translateOnAxis(t,e){return nf.copy(t).applyQuaternion(this.quaternion),this.position.add(nf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(sf,t)}translateY(t){return this.translateOnAxis(rf,t)}translateZ(t){return this.translateOnAxis(of,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(oi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Bo.copy(t):Bo.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Mr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?oi.lookAt(Mr,Bo,this.up):oi.lookAt(Bo,Mr,this.up),this.quaternion.setFromRotationMatrix(oi),s&&(oi.extractRotation(s.matrixWorld),Ps.setFromRotationMatrix(oi),this.quaternion.premultiply(Ps.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(af),Ds.child=t,this.dispatchEvent(Ds),Ds.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(G0),ml.child=t,this.dispatchEvent(ml),ml.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),oi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),oi.multiply(t.parent.matrixWorld)),t.applyMatrix4(oi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(af),Ds.child=t,this.dispatchEvent(Ds),Ds.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,t,z0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,V0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,h){return a[h.uuid]===void 0&&(a[h.uuid]=h.toJSON(t)),h.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let h=a.shapes;if(Array.isArray(h))for(let c=0,l=h.length;c<l;c++){let u=h[c];r(t.shapes,u)}else r(t.shapes,h)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let h=0,c=this.material.length;h<c;h++)a.push(r(t.materials,this.material[h]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let h=this.animations[a];s.animations.push(r(t.animations,h))}}if(e){let a=o(t.geometries),h=o(t.materials),c=o(t.textures),l=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),m=o(t.nodes);a.length>0&&(i.geometries=a),h.length>0&&(i.materials=h),c.length>0&&(i.textures=c),l.length>0&&(i.images=l),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),m.length>0&&(i.nodes=m)}return i.object=s,i;function o(a){let h=[];for(let c in a){let l=a[c];delete l.metadata,h.push(l)}return h}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};gn.DEFAULT_UP=new G(0,1,0);gn.DEFAULT_MATRIX_AUTO_UPDATE=!0;gn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Un=new G,ai=new G,gl=new G,ci=new G,Ls=new G,Ns=new G,cf=new G,xl=new G,yl=new G,vl=new G,_l=new Ce,bl=new Ce,Ml=new Ce,Ci=class n{constructor(t=new G,e=new G,i=new G){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Un.subVectors(t,e),s.cross(Un);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Un.subVectors(s,e),ai.subVectors(i,e),gl.subVectors(t,e);let o=Un.dot(Un),a=Un.dot(ai),h=Un.dot(gl),c=ai.dot(ai),l=ai.dot(gl),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*h-a*l)*f,m=(o*l-a*h)*f;return r.set(1-d-m,m,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,ci)===null?!1:ci.x>=0&&ci.y>=0&&ci.x+ci.y<=1}static getInterpolation(t,e,i,s,r,o,a,h){return this.getBarycoord(t,e,i,s,ci)===null?(h.x=0,h.y=0,"z"in h&&(h.z=0),"w"in h&&(h.w=0),null):(h.setScalar(0),h.addScaledVector(r,ci.x),h.addScaledVector(o,ci.y),h.addScaledVector(a,ci.z),h)}static getInterpolatedAttribute(t,e,i,s,r,o){return _l.setScalar(0),bl.setScalar(0),Ml.setScalar(0),_l.fromBufferAttribute(t,e),bl.fromBufferAttribute(t,i),Ml.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(_l,r.x),o.addScaledVector(bl,r.y),o.addScaledVector(Ml,r.z),o}static isFrontFacing(t,e,i,s){return Un.subVectors(i,e),ai.subVectors(t,e),Un.cross(ai).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Un.subVectors(this.c,this.b),ai.subVectors(this.a,this.b),Un.cross(ai).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,o,a;Ls.subVectors(s,i),Ns.subVectors(r,i),xl.subVectors(t,i);let h=Ls.dot(xl),c=Ns.dot(xl);if(h<=0&&c<=0)return e.copy(i);yl.subVectors(t,s);let l=Ls.dot(yl),u=Ns.dot(yl);if(l>=0&&u<=l)return e.copy(s);let f=h*u-l*c;if(f<=0&&h>=0&&l<=0)return o=h/(h-l),e.copy(i).addScaledVector(Ls,o);vl.subVectors(t,r);let d=Ls.dot(vl),m=Ns.dot(vl);if(m>=0&&d<=m)return e.copy(r);let x=d*c-h*m;if(x<=0&&c>=0&&m<=0)return a=c/(c-m),e.copy(i).addScaledVector(Ns,a);let p=l*m-d*u;if(p<=0&&u-l>=0&&d-m>=0)return cf.subVectors(r,s),a=(u-l)/(u-l+(d-m)),e.copy(s).addScaledVector(cf,a);let g=1/(p+x+f);return o=x*g,a=f*g,e.copy(i).addScaledVector(Ls,o).addScaledVector(Ns,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ad={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ti={h:0,s:0,l:0},zo={h:0,s:0,l:0};function Sl(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var ue=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=mn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=ce.workingColorSpace){return this.r=t,this.g=e,this.b=i,ce.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=ce.workingColorSpace){if(t=D0(t,1),e=se(e,0,1),i=se(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=Sl(o,r,t+1/3),this.g=Sl(o,r,t),this.b=Sl(o,r,t-1/3)}return ce.colorSpaceToWorking(this,s),this}setStyle(t,e=mn){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=mn){let i=ad[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=li(t.r),this.g=li(t.g),this.b=li(t.b),this}copyLinearToSRGB(t){return this.r=Bs(t.r),this.g=Bs(t.g),this.b=Bs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=mn){return ce.workingToColorSpace(Xe.copy(this),t),Math.round(se(Xe.r*255,0,255))*65536+Math.round(se(Xe.g*255,0,255))*256+Math.round(se(Xe.b*255,0,255))}getHexString(t=mn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.workingToColorSpace(Xe.copy(this),e);let i=Xe.r,s=Xe.g,r=Xe.b,o=Math.max(i,s,r),a=Math.min(i,s,r),h,c,l=(a+o)/2;if(a===o)h=0,c=0;else{let u=o-a;switch(c=l<=.5?u/(o+a):u/(2-o-a),o){case i:h=(s-r)/u+(s<r?6:0);break;case s:h=(r-i)/u+2;break;case r:h=(i-s)/u+4;break}h/=6}return t.h=h,t.s=c,t.l=l,t}getRGB(t,e=ce.workingColorSpace){return ce.workingToColorSpace(Xe.copy(this),e),t.r=Xe.r,t.g=Xe.g,t.b=Xe.b,t}getStyle(t=mn){ce.workingToColorSpace(Xe.copy(this),t);let e=Xe.r,i=Xe.g,s=Xe.b;return t!==mn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Ti),this.setHSL(Ti.h+t,Ti.s+e,Ti.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ti),t.getHSL(zo);let i=rl(Ti.h,zo.h,e),s=rl(Ti.s,zo.s,e),r=rl(Ti.l,zo.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Xe=new ue;ue.NAMES=ad;var H0=0,Di=class extends ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:H0++}),this.uuid=io(),this.name="",this.type="Material",this.blending=ji,this.side=hi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=na,this.blendDst=ia,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ue(0,0,0),this.blendAlpha=0,this.depthFunc=Qi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ll,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ki,this.stencilZFail=Ki,this.stencilZPass=Ki,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==ji&&(i.blending=this.blending),this.side!==hi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==na&&(i.blendSrc=this.blendSrc),this.blendDst!==ia&&(i.blendDst=this.blendDst),this.blendEquation!==Ii&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Qi&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ll&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ki&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Ki&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Ki&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let h=r[a];delete h.metadata,o.push(h)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Dr=class extends Di{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ue(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=Vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ie=new G,Vo=new Ht,W0=0,Ge=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:W0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Nl,this.updateRanges=[],this.gpuType=Zn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Vo.fromBufferAttribute(this,e),Vo.applyMatrix3(t),this.setXY(e,Vo.x,Vo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix3(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix4(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyNormalMatrix(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.transformDirection(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=vr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=sn(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=vr(e,this.array)),e}setX(t,e){return this.normalized&&(e=sn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=vr(e,this.array)),e}setY(t,e){return this.normalized&&(e=sn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=vr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=sn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=vr(e,this.array)),e}setW(t,e){return this.normalized&&(e=sn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=sn(e,this.array),i=sn(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=sn(e,this.array),i=sn(i,this.array),s=sn(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=sn(e,this.array),i=sn(i,this.array),s=sn(s,this.array),r=sn(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Nl&&(t.usage=this.usage),t}};var ns=class extends Ge{constructor(t,e,i){super(new Uint8Array(t),e,i)}};var Lr=class extends Ge{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Nr=class extends Ge{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var he=class extends Ge{constructor(t,e,i){super(new Float32Array(t),e,i)}},q0=0,wn=new Ee,wl=new gn,Us=new G,pn=new Pi,Sr=new Pi,Ue=new G,Pe=class n extends ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:q0++}),this.uuid=io(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ql(t)?Nr:Lr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Qt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return wn.makeRotationFromQuaternion(t),this.applyMatrix4(wn),this}rotateX(t){return wn.makeRotationX(t),this.applyMatrix4(wn),this}rotateY(t){return wn.makeRotationY(t),this.applyMatrix4(wn),this}rotateZ(t){return wn.makeRotationZ(t),this.applyMatrix4(wn),this}translate(t,e,i){return wn.makeTranslation(t,e,i),this.applyMatrix4(wn),this}scale(t,e,i){return wn.makeScale(t,e,i),this.applyMatrix4(wn),this}lookAt(t){return wl.lookAt(t),wl.updateMatrix(),this.applyMatrix4(wl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Us).negate(),this.translate(Us.x,Us.y,Us.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new he(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Pi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];pn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ue.addVectors(this.boundingBox.min,pn.min),this.boundingBox.expandByPoint(Ue),Ue.addVectors(this.boundingBox.max,pn.max),this.boundingBox.expandByPoint(Ue)):(this.boundingBox.expandByPoint(pn.min),this.boundingBox.expandByPoint(pn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new es);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(t){let i=this.boundingSphere.center;if(pn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Sr.setFromBufferAttribute(a),this.morphTargetsRelative?(Ue.addVectors(pn.min,Sr.min),pn.expandByPoint(Ue),Ue.addVectors(pn.max,Sr.max),pn.expandByPoint(Ue)):(pn.expandByPoint(Sr.min),pn.expandByPoint(Sr.max))}pn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Ue.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Ue));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],h=this.morphTargetsRelative;for(let c=0,l=a.count;c<l;c++)Ue.fromBufferAttribute(a,c),h&&(Us.fromBufferAttribute(t,c),Ue.add(Us)),s=Math.max(s,i.distanceToSquared(Ue))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ge(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],h=[];for(let C=0;C<i.count;C++)a[C]=new G,h[C]=new G;let c=new G,l=new G,u=new G,f=new Ht,d=new Ht,m=new Ht,x=new G,p=new G;function g(C,w,_){c.fromBufferAttribute(i,C),l.fromBufferAttribute(i,w),u.fromBufferAttribute(i,_),f.fromBufferAttribute(r,C),d.fromBufferAttribute(r,w),m.fromBufferAttribute(r,_),l.sub(c),u.sub(c),d.sub(f),m.sub(f);let A=1/(d.x*m.y-m.x*d.y);isFinite(A)&&(x.copy(l).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(A),p.copy(u).multiplyScalar(d.x).addScaledVector(l,-m.x).multiplyScalar(A),a[C].add(x),a[w].add(x),a[_].add(x),h[C].add(p),h[w].add(p),h[_].add(p))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let C=0,w=v.length;C<w;++C){let _=v[C],A=_.start,R=_.count;for(let D=A,N=A+R;D<N;D+=3)g(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let M=new G,S=new G,b=new G,y=new G;function E(C){b.fromBufferAttribute(s,C),y.copy(b);let w=a[C];M.copy(w),M.sub(b.multiplyScalar(b.dot(w))).normalize(),S.crossVectors(y,w);let A=S.dot(h[C])<0?-1:1;o.setXYZW(C,M.x,M.y,M.z,A)}for(let C=0,w=v.length;C<w;++C){let _=v[C],A=_.start,R=_.count;for(let D=A,N=A+R;D<N;D+=3)E(t.getX(D+0)),E(t.getX(D+1)),E(t.getX(D+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ge(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new G,r=new G,o=new G,a=new G,h=new G,c=new G,l=new G,u=new G;if(t)for(let f=0,d=t.count;f<d;f+=3){let m=t.getX(f+0),x=t.getX(f+1),p=t.getX(f+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,p),l.subVectors(o,r),u.subVectors(s,r),l.cross(u),a.fromBufferAttribute(i,m),h.fromBufferAttribute(i,x),c.fromBufferAttribute(i,p),a.add(l),h.add(l),c.add(l),i.setXYZ(m,a.x,a.y,a.z),i.setXYZ(x,h.x,h.y,h.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),l.subVectors(o,r),u.subVectors(s,r),l.cross(u),i.setXYZ(f+0,l.x,l.y,l.z),i.setXYZ(f+1,l.x,l.y,l.z),i.setXYZ(f+2,l.x,l.y,l.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ue.fromBufferAttribute(t,e),Ue.normalize(),t.setXYZ(e,Ue.x,Ue.y,Ue.z)}toNonIndexed(){function t(a,h){let c=a.array,l=a.itemSize,u=a.normalized,f=new c.constructor(h.length*l),d=0,m=0;for(let x=0,p=h.length;x<p;x++){a.isInterleavedBufferAttribute?d=h[x]*a.data.stride+a.offset:d=h[x]*l;for(let g=0;g<l;g++)f[m++]=c[d++]}return new Ge(f,l,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let a in s){let h=s[a],c=t(h,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let h=[],c=r[a];for(let l=0,u=c.length;l<u;l++){let f=c[l],d=t(f,i);h.push(d)}e.morphAttributes[a]=h}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,h=o.length;a<h;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let h=this.parameters;for(let c in h)h[c]!==void 0&&(t[c]=h[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let h in i){let c=i[h];t.data.attributes[h]=c.toJSON(t.data)}let s={},r=!1;for(let h in this.morphAttributes){let c=this.morphAttributes[h],l=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];l.push(d.toJSON(t.data))}l.length>0&&(s[h]=l,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let l=s[c];this.setAttribute(c,l.clone(e))}let r=t.morphAttributes;for(let c in r){let l=[],u=r[c];for(let f=0,d=u.length;f<d;f++)l.push(u[f].clone(e));this.morphAttributes[c]=l}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,l=o.length;c<l;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let h=t.boundingSphere;return h!==null&&(this.boundingSphere=h.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},lf=new Ee,Zi=new Ir,Go=new es,hf=new G,Ho=new G,Wo=new G,qo=new G,El=new G,Xo=new G,uf=new G,Yo=new G,Oe=class extends gn{constructor(t=new Pe,e=new Dr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Xo.set(0,0,0);for(let h=0,c=r.length;h<c;h++){let l=a[h],u=r[h];l!==0&&(El.fromBufferAttribute(u,t),o?Xo.addScaledVector(El,l):Xo.addScaledVector(El.sub(e),l))}e.add(Xo)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Go.copy(i.boundingSphere),Go.applyMatrix4(r),Zi.copy(t.ray).recast(t.near),!(Go.containsPoint(Zi.origin)===!1&&(Zi.intersectSphere(Go,hf)===null||Zi.origin.distanceToSquared(hf)>(t.far-t.near)**2))&&(lf.copy(r).invert(),Zi.copy(t.ray).applyMatrix4(lf),!(i.boundingBox!==null&&Zi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Zi)))}_computeIntersections(t,e,i){let s,r=this.geometry,o=this.material,a=r.index,h=r.attributes.position,c=r.attributes.uv,l=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,x=f.length;m<x;m++){let p=f[m],g=o[p.materialIndex],v=Math.max(p.start,d.start),M=Math.min(a.count,Math.min(p.start+p.count,d.start+d.count));for(let S=v,b=M;S<b;S+=3){let y=a.getX(S),E=a.getX(S+1),C=a.getX(S+2);s=Jo(this,g,t,i,c,l,u,y,E,C),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let p=m,g=x;p<g;p+=3){let v=a.getX(p),M=a.getX(p+1),S=a.getX(p+2);s=Jo(this,o,t,i,c,l,u,v,M,S),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(h!==void 0)if(Array.isArray(o))for(let m=0,x=f.length;m<x;m++){let p=f[m],g=o[p.materialIndex],v=Math.max(p.start,d.start),M=Math.min(h.count,Math.min(p.start+p.count,d.start+d.count));for(let S=v,b=M;S<b;S+=3){let y=S,E=S+1,C=S+2;s=Jo(this,g,t,i,c,l,u,y,E,C),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(h.count,d.start+d.count);for(let p=m,g=x;p<g;p+=3){let v=p,M=p+1,S=p+2;s=Jo(this,o,t,i,c,l,u,v,M,S),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function X0(n,t,e,i,s,r,o,a){let h;if(t.side===je?h=i.intersectTriangle(o,r,s,!0,a):h=i.intersectTriangle(s,r,o,t.side===hi,a),h===null)return null;Yo.copy(a),Yo.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Yo);return c<e.near||c>e.far?null:{distance:c,point:Yo.clone(),object:n}}function Jo(n,t,e,i,s,r,o,a,h,c){n.getVertexPosition(a,Ho),n.getVertexPosition(h,Wo),n.getVertexPosition(c,qo);let l=X0(n,t,e,i,Ho,Wo,qo,uf);if(l){let u=new G;Ci.getBarycoord(uf,Ho,Wo,qo,u),s&&(l.uv=Ci.getInterpolatedAttribute(s,a,h,c,u,new Ht)),r&&(l.uv1=Ci.getInterpolatedAttribute(r,a,h,c,u,new Ht)),o&&(l.normal=Ci.getInterpolatedAttribute(o,a,h,c,u,new G),l.normal.dot(i.direction)>0&&l.normal.multiplyScalar(-1));let f={a,b:h,c,normal:new G,materialIndex:0};Ci.getNormal(Ho,Wo,qo,f.normal),l.face=f,l.barycoord=u}return l}var Li=class n extends Pe{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let h=[],c=[],l=[],u=[],f=0,d=0;m("z","y","x",-1,-1,i,e,t,o,r,0),m("z","y","x",1,-1,i,e,-t,o,r,1),m("x","z","y",1,1,t,i,e,s,o,2),m("x","z","y",1,-1,t,i,-e,s,o,3),m("x","y","z",1,-1,t,e,i,s,r,4),m("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(h),this.setAttribute("position",new he(c,3)),this.setAttribute("normal",new he(l,3)),this.setAttribute("uv",new he(u,2));function m(x,p,g,v,M,S,b,y,E,C,w){let _=S/E,A=b/C,R=S/2,D=b/2,N=y/2,O=E+1,U=C+1,k=0,F=0,V=new G;for(let q=0;q<U;q++){let rt=q*A-D;for(let j=0;j<O;j++){let ot=j*_-R;V[x]=ot*v,V[p]=rt*M,V[g]=N,c.push(V.x,V.y,V.z),V[x]=0,V[p]=0,V[g]=y>0?1:-1,l.push(V.x,V.y,V.z),u.push(j/E),u.push(1-q/C),k+=1}}for(let q=0;q<C;q++)for(let rt=0;rt<E;rt++){let j=f+rt+O*q,ot=f+rt+O*(q+1),yt=f+(rt+1)+O*(q+1),vt=f+(rt+1)+O*q;h.push(j,ot,vt),h.push(ot,yt,vt),F+=6}a.addGroup(d,F,w),d+=F,f+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function as(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Je(n){let t={};for(let e=0;e<n.length;e++){let i=as(n[e]);for(let s in i)t[s]=i[s]}return t}function Y0(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function th(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}var cd={clone:as,merge:Je},J0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Z0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ke=class extends Di{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=J0,this.fragmentShader=Z0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=as(t.uniforms),this.uniformsGroups=Y0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Ur=class extends gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ee,this.projectionMatrix=new Ee,this.projectionMatrixInverse=new Ee,this.coordinateSystem=On,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ai=new G,ff=new Ht,df=new Ht,Ye=class extends Ur{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=oa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(sl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return oa*2*Math.atan(Math.tan(sl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Ai.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ai.x,Ai.y).multiplyScalar(-t/Ai.z),Ai.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ai.x,Ai.y).multiplyScalar(-t/Ai.z)}getViewSize(t,e){return this.getViewBounds(t,ff,df),e.subVectors(df,ff)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(sl*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let h=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/h,e-=o.offsetY*i/c,s*=o.width/h,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Os=-90,Fs=1,ha=class extends gn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ye(Os,Fs,t,e);s.layers=this.layers,this.add(s);let r=new Ye(Os,Fs,t,e);r.layers=this.layers,this.add(r);let o=new Ye(Os,Fs,t,e);o.layers=this.layers,this.add(o);let a=new Ye(Os,Fs,t,e);a.layers=this.layers,this.add(a);let h=new Ye(Os,Fs,t,e);h.layers=this.layers,this.add(h);let c=new Ye(Os,Fs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,h]=e;for(let c of e)this.remove(c);if(t===On)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),h.up.set(0,1,0),h.lookAt(0,0,-1);else if(t===Cr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),h.up.set(0,-1,0),h.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,h,c,l]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,h),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,s),t.render(e,l),t.setRenderTarget(u,f,d),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Or=class extends He{constructor(t=[],e=rs,i,s,r,o,a,h,c,l){super(t,e,i,s,r,o,a,h,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ua=class extends qn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Or(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Li(5,5,5),r=new Ke({name:"CubemapFromEquirect",uniforms:as(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:je,blending:pi});r.uniforms.tEquirect.value=e;let o=new Oe(s,r),a=e.minFilter;return e.minFilter===Yn&&(e.minFilter=$e),new ha(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}},de=class extends gn{constructor(){super(),this.isGroup=!0,this.type="Group"}},$0={type:"move"},qs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new de,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new de,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new de,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null,a=this._targetRay,h=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let p=e.getJointPose(x,i),g=this._getHandJoint(c,x);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let l=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=l.position.distanceTo(u.position),d=.02,m=.005;c.inputState.pinching&&f>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else h!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(h.matrix.fromArray(r.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,r.linearVelocity?(h.hasLinearVelocity=!0,h.linearVelocity.copy(r.linearVelocity)):h.hasLinearVelocity=!1,r.angularVelocity?(h.hasAngularVelocity=!0,h.angularVelocity.copy(r.angularVelocity)):h.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent($0)))}return a!==null&&(a.visible=s!==null),h!==null&&(h.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new de;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}};var Fr=class extends gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new on,this.environmentIntensity=1,this.environmentRotation=new on,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var kr=class extends He{constructor(t=null,e=1,i=1,s,r,o,a,h,c=rn,l=rn,u,f){super(null,o,a,h,c,l,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Tl=new G,K0=new G,j0=new Qt,Wn=class{constructor(t=new G(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Tl.subVectors(i,e).cross(K0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(Tl),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||j0.getNormalMatrix(t),s=this.coplanarPoint(Tl).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},$i=new es,Q0=new Ht(.5,.5),Zo=new G,Br=class{constructor(t=new Wn,e=new Wn,i=new Wn,s=new Wn,r=new Wn,o=new Wn){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=On,i=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],h=r[2],c=r[3],l=r[4],u=r[5],f=r[6],d=r[7],m=r[8],x=r[9],p=r[10],g=r[11],v=r[12],M=r[13],S=r[14],b=r[15];if(s[0].setComponents(c-o,d-l,g-m,b-v).normalize(),s[1].setComponents(c+o,d+l,g+m,b+v).normalize(),s[2].setComponents(c+a,d+u,g+x,b+M).normalize(),s[3].setComponents(c-a,d-u,g-x,b-M).normalize(),i)s[4].setComponents(h,f,p,S).normalize(),s[5].setComponents(c-h,d-f,g-p,b-S).normalize();else if(s[4].setComponents(c-h,d-f,g-p,b-S).normalize(),e===On)s[5].setComponents(c+h,d+f,g+p,b+S).normalize();else if(e===Cr)s[5].setComponents(h,f,p,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),$i.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),$i.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere($i)}intersectsSprite(t){$i.center.set(0,0,0);let e=Q0.distanceTo(t.center);return $i.radius=.7071067811865476+e,$i.applyMatrix4(t.matrixWorld),this.intersectsSphere($i)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(Zo.x=s.normal.x>0?t.max.x:t.min.x,Zo.y=s.normal.y>0?t.max.y:t.min.y,Zo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Zo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var fa=class extends Di{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ue(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},pf=new Ee,Ul=new Ir,$o=new es,Ko=new G,is=class extends gn{constructor(t=new Pe,e=new fa){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),$o.copy(i.boundingSphere),$o.applyMatrix4(s),$o.radius+=r,t.ray.intersectsSphere($o)===!1)return;pf.copy(s).invert(),Ul.copy(t.ray).applyMatrix4(pf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),h=a*a,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let m=f,x=d;m<x;m++){let p=c.getX(m);Ko.fromBufferAttribute(u,p),mf(Ko,p,h,s,t,e,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let m=f,x=d;m<x;m++)Ko.fromBufferAttribute(u,m),mf(Ko,m,h,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function mf(n,t,e,i,s,r,o){let a=Ul.distanceSqToPoint(n);if(a<e){let h=new G;Ul.closestPointToPoint(n,h),h.applyMatrix4(i);let c=s.ray.origin.distanceTo(h);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:h,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var zr=class extends He{constructor(t,e,i=Oi,s,r,o,a=rn,h=rn,c,l=Vs,u=1){if(l!==Vs&&l!==Ks)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,s,r,o,a,h,l,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ws(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Vr=class extends He{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var Xs=class n extends Pe{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,h=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:h};let c=this;s=Math.floor(s),r=Math.floor(r);let l=[],u=[],f=[],d=[],m=0,x=[],p=i/2,g=0;v(),o===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(l),this.setAttribute("position",new he(u,3)),this.setAttribute("normal",new he(f,3)),this.setAttribute("uv",new he(d,2));function v(){let S=new G,b=new G,y=0,E=(e-t)/i;for(let C=0;C<=r;C++){let w=[],_=C/r,A=_*(e-t)+t;for(let R=0;R<=s;R++){let D=R/s,N=D*h+a,O=Math.sin(N),U=Math.cos(N);b.x=A*O,b.y=-_*i+p,b.z=A*U,u.push(b.x,b.y,b.z),S.set(O,E,U).normalize(),f.push(S.x,S.y,S.z),d.push(D,1-_),w.push(m++)}x.push(w)}for(let C=0;C<s;C++)for(let w=0;w<r;w++){let _=x[w][C],A=x[w+1][C],R=x[w+1][C+1],D=x[w][C+1];(t>0||w!==0)&&(l.push(_,A,D),y+=3),(e>0||w!==r-1)&&(l.push(A,R,D),y+=3)}c.addGroup(g,y,0),g+=y}function M(S){let b=m,y=new Ht,E=new G,C=0,w=S===!0?t:e,_=S===!0?1:-1;for(let R=1;R<=s;R++)u.push(0,p*_,0),f.push(0,_,0),d.push(.5,.5),m++;let A=m;for(let R=0;R<=s;R++){let N=R/s*h+a,O=Math.cos(N),U=Math.sin(N);E.x=w*U,E.y=p*_,E.z=w*O,u.push(E.x,E.y,E.z),f.push(0,_,0),y.x=O*.5+.5,y.y=U*.5*_+.5,d.push(y.x,y.y),m++}for(let R=0;R<s;R++){let D=b+R,N=A+R;S===!0?l.push(N,N+1,D):l.push(N+1,N,D),C+=3}c.addGroup(g,C,S===!0?1:2),g+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var da=class n extends Pe{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};let r=[],o=[];a(s),c(i),l(),this.setAttribute("position",new he(r,3)),this.setAttribute("normal",new he(r.slice(),3)),this.setAttribute("uv",new he(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let M=new G,S=new G,b=new G;for(let y=0;y<e.length;y+=3)d(e[y+0],M),d(e[y+1],S),d(e[y+2],b),h(M,S,b,v)}function h(v,M,S,b){let y=b+1,E=[];for(let C=0;C<=y;C++){E[C]=[];let w=v.clone().lerp(S,C/y),_=M.clone().lerp(S,C/y),A=y-C;for(let R=0;R<=A;R++)R===0&&C===y?E[C][R]=w:E[C][R]=w.clone().lerp(_,R/A)}for(let C=0;C<y;C++)for(let w=0;w<2*(y-C)-1;w++){let _=Math.floor(w/2);w%2===0?(f(E[C][_+1]),f(E[C+1][_]),f(E[C][_])):(f(E[C][_+1]),f(E[C+1][_+1]),f(E[C+1][_]))}}function c(v){let M=new G;for(let S=0;S<r.length;S+=3)M.x=r[S+0],M.y=r[S+1],M.z=r[S+2],M.normalize().multiplyScalar(v),r[S+0]=M.x,r[S+1]=M.y,r[S+2]=M.z}function l(){let v=new G;for(let M=0;M<r.length;M+=3){v.x=r[M+0],v.y=r[M+1],v.z=r[M+2];let S=p(v)/2/Math.PI+.5,b=g(v)/Math.PI+.5;o.push(S,1-b)}m(),u()}function u(){for(let v=0;v<o.length;v+=6){let M=o[v+0],S=o[v+2],b=o[v+4],y=Math.max(M,S,b),E=Math.min(M,S,b);y>.9&&E<.1&&(M<.2&&(o[v+0]+=1),S<.2&&(o[v+2]+=1),b<.2&&(o[v+4]+=1))}}function f(v){r.push(v.x,v.y,v.z)}function d(v,M){let S=v*3;M.x=t[S+0],M.y=t[S+1],M.z=t[S+2]}function m(){let v=new G,M=new G,S=new G,b=new G,y=new Ht,E=new Ht,C=new Ht;for(let w=0,_=0;w<r.length;w+=9,_+=6){v.set(r[w+0],r[w+1],r[w+2]),M.set(r[w+3],r[w+4],r[w+5]),S.set(r[w+6],r[w+7],r[w+8]),y.set(o[_+0],o[_+1]),E.set(o[_+2],o[_+3]),C.set(o[_+4],o[_+5]),b.copy(v).add(M).add(S).divideScalar(3);let A=p(b);x(y,_+0,v,A),x(E,_+2,M,A),x(C,_+4,S,A)}}function x(v,M,S,b){b<0&&v.x===1&&(o[M]=v.x-1),S.x===0&&S.z===0&&(o[M]=b/2/Math.PI+.5)}function p(v){return Math.atan2(v.z,-v.x)}function g(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.vertices,t.indices,t.radius,t.details)}};var Tn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),s=0,r=i.length,o;e?o=e:o=t*i[r-1];let a=0,h=r-1,c;for(;a<=h;)if(s=Math.floor(a+(h-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)h=s-1;else{h=s;break}if(s=h,i[s]===o)return s/(r-1);let l=i[s],f=i[s+1]-l,d=(o-l)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),h=e||(o.isVector2?new Ht:new G);return h.copy(a).sub(o).normalize(),h}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new G,s=[],r=[],o=[],a=new G,h=new Ee;for(let d=0;d<=t;d++){let m=d/t;s[d]=this.getTangentAt(m,new G)}r[0]=new G,o[0]=new G;let c=Number.MAX_VALUE,l=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);l<=c&&(c=l,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let m=Math.acos(se(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(h.makeRotationAxis(a,m))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(se(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(h.makeRotationAxis(s[m],d*m)),o[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Gr=class extends Tn{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,h=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=h}getPoint(t,e=new Ht){let i=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,h=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let l=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=h-this.aX,d=c-this.aY;h=f*l-d*u+this.aX,c=f*u+d*l+this.aY}return i.set(h,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},pa=class extends Gr{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function eh(){let n=0,t=0,e=0,i=0;function s(r,o,a,h){n=r,t=a,e=-3*r+3*o-2*a-h,i=2*r-2*o+a+h}return{initCatmullRom:function(r,o,a,h,c){s(o,a,c*(a-r),c*(h-o))},initNonuniformCatmullRom:function(r,o,a,h,c,l,u){let f=(o-r)/c-(a-r)/(c+l)+(a-o)/l,d=(a-o)/l-(h-o)/(l+u)+(h-a)/u;f*=l,d*=l,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return n+t*r+e*o+i*a}}}var jo=new G,Al=new eh,Cl=new eh,Rl=new eh,fi=class extends Tn{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new G){let i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),h=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:h===0&&a===r-1&&(a=r-2,h=1);let c,l;this.closed||a>0?c=s[(a-1)%r]:(jo.subVectors(s[0],s[1]).add(s[0]),c=jo);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?l=s[(a+2)%r]:(jo.subVectors(s[r-1],s[r-2]).add(s[r-1]),l=jo),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),p=Math.pow(f.distanceToSquared(l),d);x<1e-4&&(x=1),m<1e-4&&(m=x),p<1e-4&&(p=x),Al.initNonuniformCatmullRom(c.x,u.x,f.x,l.x,m,x,p),Cl.initNonuniformCatmullRom(c.y,u.y,f.y,l.y,m,x,p),Rl.initNonuniformCatmullRom(c.z,u.z,f.z,l.z,m,x,p)}else this.curveType==="catmullrom"&&(Al.initCatmullRom(c.x,u.x,f.x,l.x,this.tension),Cl.initCatmullRom(c.y,u.y,f.y,l.y,this.tension),Rl.initCatmullRom(c.z,u.z,f.z,l.z,this.tension));return i.set(Al.calc(h),Cl.calc(h),Rl.calc(h)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new G().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function gf(n,t,e,i,s){let r=(i-t)*.5,o=(s-e)*.5,a=n*n,h=n*a;return(2*e-2*i+r+o)*h+(-3*e+3*i-2*r-o)*a+r*n+e}function tm(n,t){let e=1-n;return e*e*t}function em(n,t){return 2*(1-n)*n*t}function nm(n,t){return n*n*t}function wr(n,t,e,i){return tm(n,t)+em(n,e)+nm(n,i)}function im(n,t){let e=1-n;return e*e*e*t}function sm(n,t){let e=1-n;return 3*e*e*n*t}function rm(n,t){return 3*(1-n)*n*n*t}function om(n,t){return n*n*n*t}function Er(n,t,e,i,s){return im(n,t)+sm(n,e)+rm(n,i)+om(n,s)}var ma=class extends Tn{constructor(t=new Ht,e=new Ht,i=new Ht,s=new Ht){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new Ht){let i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Er(t,s.x,r.x,o.x,a.x),Er(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ga=class extends Tn{constructor(t=new G,e=new G,i=new G,s=new G){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new G){let i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Er(t,s.x,r.x,o.x,a.x),Er(t,s.y,r.y,o.y,a.y),Er(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},xa=class extends Tn{constructor(t=new Ht,e=new Ht){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Ht){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Ht){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ya=class extends Tn{constructor(t=new G,e=new G){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new G){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new G){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},va=class extends Tn{constructor(t=new Ht,e=new Ht,i=new Ht){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Ht){let i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(wr(t,s.x,r.x,o.x),wr(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Hr=class extends Tn{constructor(t=new G,e=new G,i=new G){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new G){let i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(wr(t,s.x,r.x,o.x),wr(t,s.y,r.y,o.y),wr(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},_a=class extends Tn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Ht){let i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,h=s[o===0?o:o-1],c=s[o],l=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return i.set(gf(a,h.x,c.x,l.x,u.x),gf(a,h.y,c.y,l.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new Ht().fromArray(s))}return this}},am=Object.freeze({__proto__:null,ArcCurve:pa,CatmullRomCurve3:fi,CubicBezierCurve:ma,CubicBezierCurve3:ga,EllipseCurve:Gr,LineCurve:xa,LineCurve3:ya,QuadraticBezierCurve:va,QuadraticBezierCurve3:Hr,SplineCurve:_a});var Wr=class n extends da{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new n(t.radius,t.detail)}};var di=class n extends Pe{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(i),h=Math.floor(s),c=a+1,l=h+1,u=t/a,f=e/h,d=[],m=[],x=[],p=[];for(let g=0;g<l;g++){let v=g*f-o;for(let M=0;M<c;M++){let S=M*u-r;m.push(S,-v,0),x.push(0,0,1),p.push(M/a),p.push(1-g/h)}}for(let g=0;g<h;g++)for(let v=0;v<a;v++){let M=v+c*g,S=v+c*(g+1),b=v+1+c*(g+1),y=v+1+c*g;d.push(M,S,y),d.push(S,b,y)}this.setIndex(d),this.setAttribute("position",new he(m,3)),this.setAttribute("normal",new he(x,3)),this.setAttribute("uv",new he(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var qr=class n extends Pe{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let h=Math.min(o+a,Math.PI),c=0,l=[],u=new G,f=new G,d=[],m=[],x=[],p=[];for(let g=0;g<=i;g++){let v=[],M=g/i,S=0;g===0&&o===0?S=.5/e:g===i&&h===Math.PI&&(S=-.5/e);for(let b=0;b<=e;b++){let y=b/e;u.x=-t*Math.cos(s+y*r)*Math.sin(o+M*a),u.y=t*Math.cos(o+M*a),u.z=t*Math.sin(s+y*r)*Math.sin(o+M*a),m.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),p.push(y+S,1-M),v.push(c++)}l.push(v)}for(let g=0;g<i;g++)for(let v=0;v<e;v++){let M=l[g][v+1],S=l[g][v],b=l[g+1][v],y=l[g+1][v+1];(g!==0||o>0)&&d.push(M,S,y),(g!==i-1||h<Math.PI)&&d.push(S,b,y)}this.setIndex(d),this.setAttribute("position",new he(m,3)),this.setAttribute("normal",new he(x,3)),this.setAttribute("uv",new he(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Xr=class n extends Pe{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let o=[],a=[],h=[],c=[],l=new G,u=new G,f=new G;for(let d=0;d<=i;d++)for(let m=0;m<=s;m++){let x=m/s*r,p=d/i*Math.PI*2;u.x=(t+e*Math.cos(p))*Math.cos(x),u.y=(t+e*Math.cos(p))*Math.sin(x),u.z=e*Math.sin(p),a.push(u.x,u.y,u.z),l.x=t*Math.cos(x),l.y=t*Math.sin(x),f.subVectors(u,l).normalize(),h.push(f.x,f.y,f.z),c.push(m/s),c.push(d/i)}for(let d=1;d<=i;d++)for(let m=1;m<=s;m++){let x=(s+1)*d+m-1,p=(s+1)*(d-1)+m-1,g=(s+1)*(d-1)+m,v=(s+1)*d+m;o.push(x,p,v),o.push(p,g,v)}this.setIndex(o),this.setAttribute("position",new he(a,3)),this.setAttribute("normal",new he(h,3)),this.setAttribute("uv",new he(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Yr=class n extends Pe{constructor(t=new Hr(new G(-1,-1,0),new G(-1,1,0),new G(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new G,h=new G,c=new Ht,l=new G,u=[],f=[],d=[],m=[];x(),this.setIndex(m),this.setAttribute("position",new he(u,3)),this.setAttribute("normal",new he(f,3)),this.setAttribute("uv",new he(d,2));function x(){for(let M=0;M<e;M++)p(M);p(r===!1?e:0),v(),g()}function p(M){l=t.getPointAt(M/e,l);let S=o.normals[M],b=o.binormals[M];for(let y=0;y<=s;y++){let E=y/s*Math.PI*2,C=Math.sin(E),w=-Math.cos(E);h.x=w*S.x+C*b.x,h.y=w*S.y+C*b.y,h.z=w*S.z+C*b.z,h.normalize(),f.push(h.x,h.y,h.z),a.x=l.x+i*h.x,a.y=l.y+i*h.y,a.z=l.z+i*h.z,u.push(a.x,a.y,a.z)}}function g(){for(let M=1;M<=e;M++)for(let S=1;S<=s;S++){let b=(s+1)*(M-1)+(S-1),y=(s+1)*M+(S-1),E=(s+1)*M+S,C=(s+1)*(M-1)+S;m.push(b,y,C),m.push(y,E,C)}}function v(){for(let M=0;M<=e;M++)for(let S=0;S<=s;S++)c.x=M/e,c.y=S/s,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new n(new am[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var ba=class extends Di{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Jf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Ma=class extends Di{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Qo(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function cm(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var ss=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=e[++i],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let h=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===h)break;if(s=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Sa=class extends ss{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Il,endingEnd:Il}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],h=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Pl:r=t,a=2*e-i;break;case Dl:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=i}if(h===void 0)switch(this.getSettings_().endingEnd){case Pl:o=t,h=2*i-e;break;case Dl:o=1,h=i+s[1]-s[0];break;default:o=t-1,h=e}let c=(i-e)*.5,l=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(h-i),this._offsetPrev=r*l,this._offsetNext=o*l}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,h=t*a,c=h-a,l=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(i-e)/(s-e),x=m*m,p=x*m,g=-f*p+2*f*x-f*m,v=(1+f)*p+(-1.5-2*f)*x+(-.5+f)*m+1,M=(-1-d)*p+(1.5+d)*x+.5*m,S=d*p-d*x;for(let b=0;b!==a;++b)r[b]=g*o[l+b]+v*o[c+b]+M*o[h+b]+S*o[u+b];return r}},wa=class extends ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,h=t*a,c=h-a,l=(i-e)/(s-e),u=1-l;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[h+f]*l;return r}},Ea=class extends ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},xn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Qo(e,this.TimeBufferType),this.values=Qo(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Qo(t.times,Array),values:Qo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ea(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new wa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Sa(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Tr:e=this.InterpolantFactoryMethodDiscrete;break;case ra:e=this.InterpolantFactoryMethodLinear;break;case ta:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Tr;case this.InterpolantFactoryMethodLinear:return ra;case this.InterpolantFactoryMethodSmooth:return ta}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let h=i[a];if(typeof h=="number"&&isNaN(h)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,h),t=!1;break}if(o!==null&&o>h){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,h,o),t=!1;break}o=h}if(s!==void 0&&cm(s))for(let a=0,h=s.length;a!==h;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===ta,r=t.length-1,o=1;for(let a=1;a<r;++a){let h=!1,c=t[a],l=t[a+1];if(c!==l&&(a!==1||c!==t[0]))if(s)h=!0;else{let u=a*i,f=u-i,d=u+i;for(let m=0;m!==i;++m){let x=e[u+m];if(x!==e[f+m]||x!==e[d+m]){h=!0;break}}}if(h){if(a!==o){t[o]=t[a];let u=a*i,f=o*i;for(let d=0;d!==i;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,h=o*i,c=0;c!==i;++c)e[h+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};xn.prototype.ValueTypeName="";xn.prototype.TimeBufferType=Float32Array;xn.prototype.ValueBufferType=Float32Array;xn.prototype.DefaultInterpolation=ra;var Ni=class extends xn{constructor(t,e,i){super(t,e,i)}};Ni.prototype.ValueTypeName="bool";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Tr;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var Ta=class extends xn{constructor(t,e,i,s){super(t,e,i,s)}};Ta.prototype.ValueTypeName="color";var Aa=class extends xn{constructor(t,e,i,s){super(t,e,i,s)}};Aa.prototype.ValueTypeName="number";var Ca=class extends ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,h=(i-e)/(s-e),c=t*a;for(let l=c+a;c!==l;c+=4)En.slerpFlat(r,0,o,c-a,o,c,h);return r}},Jr=class extends xn{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new Ca(this.times,this.values,this.getValueSize(),t)}};Jr.prototype.ValueTypeName="quaternion";Jr.prototype.InterpolantFactoryMethodSmooth=void 0;var Ui=class extends xn{constructor(t,e,i){super(t,e,i)}};Ui.prototype.ValueTypeName="string";Ui.prototype.ValueBufferType=Array;Ui.prototype.DefaultInterpolation=Tr;Ui.prototype.InterpolantFactoryMethodLinear=void 0;Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Ra=class extends xn{constructor(t,e,i,s){super(t,e,i,s)}};Ra.prototype.ValueTypeName="vector";var ea={enabled:!1,files:{},add:function(n,t){this.enabled!==!1&&(this.files[n]=t)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},Ia=class{constructor(t,e,i){let s=this,r=!1,o=0,a=0,h,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.abortController=new AbortController,this.itemStart=function(l){a++,r===!1&&s.onStart!==void 0&&s.onStart(l,o,a),r=!0},this.itemEnd=function(l){o++,s.onProgress!==void 0&&s.onProgress(l,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(l){s.onError!==void 0&&s.onError(l)},this.resolveURL=function(l){return h?h(l):l},this.setURLModifier=function(l){return h=l,this},this.addHandler=function(l,u){return c.push(l,u),this},this.removeHandler=function(l){let u=c.indexOf(l);return u!==-1&&c.splice(u,2),this},this.getHandler=function(l){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],m=c[u+1];if(d.global&&(d.lastIndex=0),d.test(l))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},ld=new Ia,Ys=class{constructor(t){this.manager=t!==void 0?t:ld,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Ys.DEFAULT_MATERIAL_NAME="__DEFAULT";var ks=new WeakMap,Pa=class extends Ys{constructor(t){super(t)}load(t,e,i,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=ea.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let u=ks.get(o);u===void 0&&(u=[],ks.set(o,u)),u.push({onLoad:e,onError:s})}return o}let a=Gs("img");function h(){l(),e&&e(this);let u=ks.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}ks.delete(this),r.manager.itemEnd(t)}function c(u){l(),s&&s(u),ea.remove(`image:${t}`);let f=ks.get(this)||[];for(let d=0;d<f.length;d++){let m=f[d];m.onError&&m.onError(u)}ks.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function l(){a.removeEventListener("load",h,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",h,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),ea.add(`image:${t}`,a),r.manager.itemStart(t),a.src=t,a}};var Zr=class extends Ys{constructor(t){super(t)}load(t,e,i,s){let r=new He,o=new Pa(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},i,s),r}};var Da=class extends Ur{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,o=i+t,a=s+e,h=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,l=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=l*this.view.offsetY,h=a-l*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,h,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var La=class extends Ye{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var nh="\\[\\]\\.:\\/",lm=new RegExp("["+nh+"]","g"),ih="[^"+nh+"]",hm="[^"+nh.replace("\\.","")+"]",um=/((?:WC+[\/:])*)/.source.replace("WC",ih),fm=/(WCOD+)?/.source.replace("WCOD",hm),dm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ih),pm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ih),mm=new RegExp("^"+um+fm+dm+pm+"$"),gm=["material","materials","bones","map"],Ol=class{constructor(t,e,i){let s=i||Me.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Me=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(lm,"")}static parseTrackName(t){let e=mm.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);gm.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let h=i(a.children);if(h)return h}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let l=0;l<t.length;l++)if(t[l].name===c){c=l;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let h=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}h=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(h=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(h=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[h],this.setValue=this.SetterByBindingTypeAndVersioning[h][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Me.Composite=Ol;Me.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Me.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Me.prototype.GetterByBindingType=[Me.prototype._getValue_direct,Me.prototype._getValue_array,Me.prototype._getValue_arrayElement,Me.prototype._getValue_toArray];Me.prototype.SetterByBindingTypeAndVersioning=[[Me.prototype._setValue_direct,Me.prototype._setValue_direct_setNeedsUpdate,Me.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_array,Me.prototype._setValue_array_setNeedsUpdate,Me.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_arrayElement,Me.prototype._setValue_arrayElement_setNeedsUpdate,Me.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_fromArray,Me.prototype._setValue_fromArray_setNeedsUpdate,Me.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Sb=new Float32Array(1);function sh(n,t,e,i){let s=xm(i);switch(e){case Yl:return n*t;case Zl:return n*t/s.components*s.byteLength;case Ya:return n*t/s.components*s.byteLength;case $l:return n*t*2/s.components*s.byteLength;case Ja:return n*t*2/s.components*s.byteLength;case Jl:return n*t*3/s.components*s.byteLength;case an:return n*t*4/s.components*s.byteLength;case Za:return n*t*4/s.components*s.byteLength;case jr:case Qr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case to:case eo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ka:case Qa:return Math.max(n,16)*Math.max(t,8)/4;case $a:case ja:return Math.max(n,8)*Math.max(t,8)/2;case tc:case ec:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case nc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case ic:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case sc:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case rc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case oc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case ac:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case cc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case lc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case hc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case uc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case fc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case dc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case pc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case mc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case gc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case xc:case yc:case vc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case _c:case bc:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Mc:case Sc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function xm(n){switch(n){case Jn:case Hl:return{byteLength:1,components:1};case Js:case Wl:case Zs:return{byteLength:2,components:1};case qa:case Xa:return{byteLength:2,components:4};case Oi:case Wa:case Zn:return{byteLength:4,components:1};case ql:case Xl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Ld(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function vm(n){let t=new WeakMap;function e(a,h){let c=a.array,l=a.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(h,f),n.bufferData(h,c,l),a.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,h,c){let l=h.array,u=h.updateRanges;if(n.bindBuffer(c,a),u.length===0)n.bufferSubData(c,0,l);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){let m=u[f],x=u[d];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){let x=u[d];n.bufferSubData(c,x.start*l.BYTES_PER_ELEMENT,l,x.start,x.count)}h.clearUpdateRanges()}h.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let h=t.get(a);h&&(n.deleteBuffer(h.buffer),t.delete(a))}function o(a,h){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let l=t.get(a);(!l||l.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,h));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,h),c.version=a.version}}return{get:s,remove:r,update:o}}var _m=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,bm=`#ifdef USE_ALPHAHASH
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
#endif`,Mm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Sm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Em=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Tm=`#ifdef USE_AOMAP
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
#endif`,Am=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cm=`#ifdef USE_BATCHING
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
#endif`,Rm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Im=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Pm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Dm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Lm=`#ifdef USE_IRIDESCENCE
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
#endif`,Nm=`#ifdef USE_BUMPMAP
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
#endif`,Um=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Om=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Fm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,km=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Bm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,zm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Vm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Gm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Hm=`#define PI 3.141592653589793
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
} // validated`,Wm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,qm=`vec3 transformedNormal = objectNormal;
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
#endif`,Xm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ym=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Jm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$m="gl_FragColor = linearToOutputTexel( gl_FragColor );",Km=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,jm=`#ifdef USE_ENVMAP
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
#endif`,Qm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,tg=`#ifdef USE_ENVMAP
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
#endif`,eg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ng=`#ifdef USE_ENVMAP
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
#endif`,ig=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,sg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,rg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,og=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ag=`#ifdef USE_GRADIENTMAP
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
}`,cg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,hg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ug=`uniform bool receiveShadow;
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
#endif`,fg=`#ifdef USE_ENVMAP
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
#endif`,dg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,pg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,mg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,gg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,xg=`PhysicalMaterial material;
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
#endif`,yg=`struct PhysicalMaterial {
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
}`,vg=`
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
#endif`,_g=`#if defined( RE_IndirectDiffuse )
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
#endif`,bg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Mg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Sg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,wg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Eg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Tg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ag=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Rg=`#if defined( USE_POINTS_UV )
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
#endif`,Ig=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Pg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Dg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Lg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ng=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ug=`#ifdef USE_MORPHTARGETS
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
#endif`,Og=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,kg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Bg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Gg=`#ifdef USE_NORMALMAP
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
#endif`,Hg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Wg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Xg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Yg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Jg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Zg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,$g=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Kg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,jg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Qg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,t1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,e1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,n1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,i1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,s1=`float getShadowMask() {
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
}`,r1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,o1=`#ifdef USE_SKINNING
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
#endif`,a1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,c1=`#ifdef USE_SKINNING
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
#endif`,l1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,h1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,u1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,f1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,d1=`#ifdef USE_TRANSMISSION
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
#endif`,p1=`#ifdef USE_TRANSMISSION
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
#endif`,m1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,g1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,x1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,y1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,v1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_1=`uniform sampler2D t2D;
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
}`,b1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,M1=`#ifdef ENVMAP_TYPE_CUBE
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
}`,S1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,w1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,E1=`#include <common>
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
}`,T1=`#if DEPTH_PACKING == 3200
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
}`,A1=`#define DISTANCE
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
}`,C1=`#define DISTANCE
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
}`,R1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,I1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,P1=`uniform float scale;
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
}`,D1=`uniform vec3 diffuse;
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
}`,L1=`#include <common>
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
}`,N1=`uniform vec3 diffuse;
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
}`,U1=`#define LAMBERT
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
}`,O1=`#define LAMBERT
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
}`,F1=`#define MATCAP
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
}`,k1=`#define MATCAP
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
}`,B1=`#define NORMAL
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
}`,z1=`#define NORMAL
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
}`,V1=`#define PHONG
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
}`,G1=`#define PHONG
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
}`,H1=`#define STANDARD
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
}`,W1=`#define STANDARD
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
}`,q1=`#define TOON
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
}`,X1=`#define TOON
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
}`,Y1=`uniform float size;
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
}`,J1=`uniform vec3 diffuse;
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
}`,Z1=`#include <common>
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
}`,$1=`uniform vec3 color;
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
}`,K1=`uniform float rotation;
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
}`,j1=`uniform vec3 diffuse;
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
}`,ee={alphahash_fragment:_m,alphahash_pars_fragment:bm,alphamap_fragment:Mm,alphamap_pars_fragment:Sm,alphatest_fragment:wm,alphatest_pars_fragment:Em,aomap_fragment:Tm,aomap_pars_fragment:Am,batching_pars_vertex:Cm,batching_vertex:Rm,begin_vertex:Im,beginnormal_vertex:Pm,bsdfs:Dm,iridescence_fragment:Lm,bumpmap_pars_fragment:Nm,clipping_planes_fragment:Um,clipping_planes_pars_fragment:Om,clipping_planes_pars_vertex:Fm,clipping_planes_vertex:km,color_fragment:Bm,color_pars_fragment:zm,color_pars_vertex:Vm,color_vertex:Gm,common:Hm,cube_uv_reflection_fragment:Wm,defaultnormal_vertex:qm,displacementmap_pars_vertex:Xm,displacementmap_vertex:Ym,emissivemap_fragment:Jm,emissivemap_pars_fragment:Zm,colorspace_fragment:$m,colorspace_pars_fragment:Km,envmap_fragment:jm,envmap_common_pars_fragment:Qm,envmap_pars_fragment:tg,envmap_pars_vertex:eg,envmap_physical_pars_fragment:fg,envmap_vertex:ng,fog_vertex:ig,fog_pars_vertex:sg,fog_fragment:rg,fog_pars_fragment:og,gradientmap_pars_fragment:ag,lightmap_pars_fragment:cg,lights_lambert_fragment:lg,lights_lambert_pars_fragment:hg,lights_pars_begin:ug,lights_toon_fragment:dg,lights_toon_pars_fragment:pg,lights_phong_fragment:mg,lights_phong_pars_fragment:gg,lights_physical_fragment:xg,lights_physical_pars_fragment:yg,lights_fragment_begin:vg,lights_fragment_maps:_g,lights_fragment_end:bg,logdepthbuf_fragment:Mg,logdepthbuf_pars_fragment:Sg,logdepthbuf_pars_vertex:wg,logdepthbuf_vertex:Eg,map_fragment:Tg,map_pars_fragment:Ag,map_particle_fragment:Cg,map_particle_pars_fragment:Rg,metalnessmap_fragment:Ig,metalnessmap_pars_fragment:Pg,morphinstance_vertex:Dg,morphcolor_vertex:Lg,morphnormal_vertex:Ng,morphtarget_pars_vertex:Ug,morphtarget_vertex:Og,normal_fragment_begin:Fg,normal_fragment_maps:kg,normal_pars_fragment:Bg,normal_pars_vertex:zg,normal_vertex:Vg,normalmap_pars_fragment:Gg,clearcoat_normal_fragment_begin:Hg,clearcoat_normal_fragment_maps:Wg,clearcoat_pars_fragment:qg,iridescence_pars_fragment:Xg,opaque_fragment:Yg,packing:Jg,premultiplied_alpha_fragment:Zg,project_vertex:$g,dithering_fragment:Kg,dithering_pars_fragment:jg,roughnessmap_fragment:Qg,roughnessmap_pars_fragment:t1,shadowmap_pars_fragment:e1,shadowmap_pars_vertex:n1,shadowmap_vertex:i1,shadowmask_pars_fragment:s1,skinbase_vertex:r1,skinning_pars_vertex:o1,skinning_vertex:a1,skinnormal_vertex:c1,specularmap_fragment:l1,specularmap_pars_fragment:h1,tonemapping_fragment:u1,tonemapping_pars_fragment:f1,transmission_fragment:d1,transmission_pars_fragment:p1,uv_pars_fragment:m1,uv_pars_vertex:g1,uv_vertex:x1,worldpos_vertex:y1,background_vert:v1,background_frag:_1,backgroundCube_vert:b1,backgroundCube_frag:M1,cube_vert:S1,cube_frag:w1,depth_vert:E1,depth_frag:T1,distanceRGBA_vert:A1,distanceRGBA_frag:C1,equirect_vert:R1,equirect_frag:I1,linedashed_vert:P1,linedashed_frag:D1,meshbasic_vert:L1,meshbasic_frag:N1,meshlambert_vert:U1,meshlambert_frag:O1,meshmatcap_vert:F1,meshmatcap_frag:k1,meshnormal_vert:B1,meshnormal_frag:z1,meshphong_vert:V1,meshphong_frag:G1,meshphysical_vert:H1,meshphysical_frag:W1,meshtoon_vert:q1,meshtoon_frag:X1,points_vert:Y1,points_frag:J1,shadow_vert:Z1,shadow_frag:$1,sprite_vert:K1,sprite_frag:j1},wt={common:{diffuse:{value:new ue(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qt}},envmap:{envMap:{value:null},envMapRotation:{value:new Qt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qt},normalScale:{value:new Ht(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ue(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ue(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0},uvTransform:{value:new Qt}},sprite:{diffuse:{value:new ue(16777215)},opacity:{value:1},center:{value:new Ht(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}}},$n={basic:{uniforms:Je([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.fog]),vertexShader:ee.meshbasic_vert,fragmentShader:ee.meshbasic_frag},lambert:{uniforms:Je([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,wt.lights,{emissive:{value:new ue(0)}}]),vertexShader:ee.meshlambert_vert,fragmentShader:ee.meshlambert_frag},phong:{uniforms:Je([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,wt.lights,{emissive:{value:new ue(0)},specular:{value:new ue(1118481)},shininess:{value:30}}]),vertexShader:ee.meshphong_vert,fragmentShader:ee.meshphong_frag},standard:{uniforms:Je([wt.common,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.roughnessmap,wt.metalnessmap,wt.fog,wt.lights,{emissive:{value:new ue(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag},toon:{uniforms:Je([wt.common,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.gradientmap,wt.fog,wt.lights,{emissive:{value:new ue(0)}}]),vertexShader:ee.meshtoon_vert,fragmentShader:ee.meshtoon_frag},matcap:{uniforms:Je([wt.common,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,{matcap:{value:null}}]),vertexShader:ee.meshmatcap_vert,fragmentShader:ee.meshmatcap_frag},points:{uniforms:Je([wt.points,wt.fog]),vertexShader:ee.points_vert,fragmentShader:ee.points_frag},dashed:{uniforms:Je([wt.common,wt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ee.linedashed_vert,fragmentShader:ee.linedashed_frag},depth:{uniforms:Je([wt.common,wt.displacementmap]),vertexShader:ee.depth_vert,fragmentShader:ee.depth_frag},normal:{uniforms:Je([wt.common,wt.bumpmap,wt.normalmap,wt.displacementmap,{opacity:{value:1}}]),vertexShader:ee.meshnormal_vert,fragmentShader:ee.meshnormal_frag},sprite:{uniforms:Je([wt.sprite,wt.fog]),vertexShader:ee.sprite_vert,fragmentShader:ee.sprite_frag},background:{uniforms:{uvTransform:{value:new Qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ee.background_vert,fragmentShader:ee.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qt}},vertexShader:ee.backgroundCube_vert,fragmentShader:ee.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ee.cube_vert,fragmentShader:ee.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ee.equirect_vert,fragmentShader:ee.equirect_frag},distanceRGBA:{uniforms:Je([wt.common,wt.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ee.distanceRGBA_vert,fragmentShader:ee.distanceRGBA_frag},shadow:{uniforms:Je([wt.lights,wt.fog,{color:{value:new ue(0)},opacity:{value:1}}]),vertexShader:ee.shadow_vert,fragmentShader:ee.shadow_frag}};$n.physical={uniforms:Je([$n.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qt},clearcoatNormalScale:{value:new Ht(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qt},sheen:{value:0},sheenColor:{value:new ue(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qt},transmissionSamplerSize:{value:new Ht},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qt},attenuationDistance:{value:0},attenuationColor:{value:new ue(0)},specularColor:{value:new ue(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qt},anisotropyVector:{value:new Ht},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qt}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag};var wc={r:0,b:0,g:0},cs=new on,Q1=new Ee;function tx(n,t,e,i,s,r,o){let a=new ue(0),h=r===!0?0:1,c,l,u=null,f=0,d=null;function m(M){let S=M.isScene===!0?M.background:null;return S&&S.isTexture&&(S=(M.backgroundBlurriness>0?e:t).get(S)),S}function x(M){let S=!1,b=m(M);b===null?g(a,h):b&&b.isColor&&(g(b,1),S=!0);let y=n.xr.getEnvironmentBlendMode();y==="additive"?i.buffers.color.setClear(0,0,0,1,o):y==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||S)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function p(M,S){let b=m(S);b&&(b.isCubeTexture||b.mapping===$r)?(l===void 0&&(l=new Oe(new Li(1,1,1),new Ke({name:"BackgroundCubeMaterial",uniforms:as($n.backgroundCube.uniforms),vertexShader:$n.backgroundCube.vertexShader,fragmentShader:$n.backgroundCube.fragmentShader,side:je,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(y,E,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(l)),cs.copy(S.backgroundRotation),cs.x*=-1,cs.y*=-1,cs.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(cs.y*=-1,cs.z*=-1),l.material.uniforms.envMap.value=b,l.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,l.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Q1.makeRotationFromEuler(cs)),l.material.toneMapped=ce.getTransfer(b.colorSpace)!==me,(u!==b||f!==b.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,u=b,f=b.version,d=n.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new Oe(new di(2,2),new Ke({name:"BackgroundMaterial",uniforms:as($n.background.uniforms),vertexShader:$n.background.vertexShader,fragmentShader:$n.background.fragmentShader,side:hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=ce.getTransfer(b.colorSpace)!==me,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||f!==b.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=b,f=b.version,d=n.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function g(M,S){M.getRGB(wc,th(n)),i.buffers.color.setClear(wc.r,wc.g,wc.b,S,o)}function v(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,S=1){a.set(M),h=S,g(a,h)},getClearAlpha:function(){return h},setClearAlpha:function(M){h=M,g(a,h)},render:x,addToRenderList:p,dispose:v}}function ex(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,o=!1;function a(_,A,R,D,N){let O=!1,U=u(D,R,A);r!==U&&(r=U,c(r.object)),O=d(_,D,R,N),O&&m(_,D,R,N),N!==null&&t.update(N,n.ELEMENT_ARRAY_BUFFER),(O||o)&&(o=!1,S(_,A,R,D),N!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function h(){return n.createVertexArray()}function c(_){return n.bindVertexArray(_)}function l(_){return n.deleteVertexArray(_)}function u(_,A,R){let D=R.wireframe===!0,N=i[_.id];N===void 0&&(N={},i[_.id]=N);let O=N[A.id];O===void 0&&(O={},N[A.id]=O);let U=O[D];return U===void 0&&(U=f(h()),O[D]=U),U}function f(_){let A=[],R=[],D=[];for(let N=0;N<e;N++)A[N]=0,R[N]=0,D[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:R,attributeDivisors:D,object:_,attributes:{},index:null}}function d(_,A,R,D){let N=r.attributes,O=A.attributes,U=0,k=R.getAttributes();for(let F in k)if(k[F].location>=0){let q=N[F],rt=O[F];if(rt===void 0&&(F==="instanceMatrix"&&_.instanceMatrix&&(rt=_.instanceMatrix),F==="instanceColor"&&_.instanceColor&&(rt=_.instanceColor)),q===void 0||q.attribute!==rt||rt&&q.data!==rt.data)return!0;U++}return r.attributesNum!==U||r.index!==D}function m(_,A,R,D){let N={},O=A.attributes,U=0,k=R.getAttributes();for(let F in k)if(k[F].location>=0){let q=O[F];q===void 0&&(F==="instanceMatrix"&&_.instanceMatrix&&(q=_.instanceMatrix),F==="instanceColor"&&_.instanceColor&&(q=_.instanceColor));let rt={};rt.attribute=q,q&&q.data&&(rt.data=q.data),N[F]=rt,U++}r.attributes=N,r.attributesNum=U,r.index=D}function x(){let _=r.newAttributes;for(let A=0,R=_.length;A<R;A++)_[A]=0}function p(_){g(_,0)}function g(_,A){let R=r.newAttributes,D=r.enabledAttributes,N=r.attributeDivisors;R[_]=1,D[_]===0&&(n.enableVertexAttribArray(_),D[_]=1),N[_]!==A&&(n.vertexAttribDivisor(_,A),N[_]=A)}function v(){let _=r.newAttributes,A=r.enabledAttributes;for(let R=0,D=A.length;R<D;R++)A[R]!==_[R]&&(n.disableVertexAttribArray(R),A[R]=0)}function M(_,A,R,D,N,O,U){U===!0?n.vertexAttribIPointer(_,A,R,N,O):n.vertexAttribPointer(_,A,R,D,N,O)}function S(_,A,R,D){x();let N=D.attributes,O=R.getAttributes(),U=A.defaultAttributeValues;for(let k in O){let F=O[k];if(F.location>=0){let V=N[k];if(V===void 0&&(k==="instanceMatrix"&&_.instanceMatrix&&(V=_.instanceMatrix),k==="instanceColor"&&_.instanceColor&&(V=_.instanceColor)),V!==void 0){let q=V.normalized,rt=V.itemSize,j=t.get(V);if(j===void 0)continue;let ot=j.buffer,yt=j.type,vt=j.bytesPerElement,Y=yt===n.INT||yt===n.UNSIGNED_INT||V.gpuType===Wa;if(V.isInterleavedBufferAttribute){let it=V.data,ht=it.stride,At=V.offset;if(it.isInstancedInterleavedBuffer){for(let ft=0;ft<F.locationSize;ft++)g(F.location+ft,it.meshPerAttribute);_.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let ft=0;ft<F.locationSize;ft++)p(F.location+ft);n.bindBuffer(n.ARRAY_BUFFER,ot);for(let ft=0;ft<F.locationSize;ft++)M(F.location+ft,rt/F.locationSize,yt,q,ht*vt,(At+rt/F.locationSize*ft)*vt,Y)}else{if(V.isInstancedBufferAttribute){for(let it=0;it<F.locationSize;it++)g(F.location+it,V.meshPerAttribute);_.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let it=0;it<F.locationSize;it++)p(F.location+it);n.bindBuffer(n.ARRAY_BUFFER,ot);for(let it=0;it<F.locationSize;it++)M(F.location+it,rt/F.locationSize,yt,q,rt*vt,rt/F.locationSize*it*vt,Y)}}else if(U!==void 0){let q=U[k];if(q!==void 0)switch(q.length){case 2:n.vertexAttrib2fv(F.location,q);break;case 3:n.vertexAttrib3fv(F.location,q);break;case 4:n.vertexAttrib4fv(F.location,q);break;default:n.vertexAttrib1fv(F.location,q)}}}}v()}function b(){C();for(let _ in i){let A=i[_];for(let R in A){let D=A[R];for(let N in D)l(D[N].object),delete D[N];delete A[R]}delete i[_]}}function y(_){if(i[_.id]===void 0)return;let A=i[_.id];for(let R in A){let D=A[R];for(let N in D)l(D[N].object),delete D[N];delete A[R]}delete i[_.id]}function E(_){for(let A in i){let R=i[A];if(R[_.id]===void 0)continue;let D=R[_.id];for(let N in D)l(D[N].object),delete D[N];delete R[_.id]}}function C(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:w,dispose:b,releaseStatesOfGeometry:y,releaseStatesOfProgram:E,initAttributes:x,enableAttribute:p,disableUnusedAttributes:v}}function nx(n,t,e){let i;function s(c){i=c}function r(c,l){n.drawArrays(i,c,l),e.update(l,i,1)}function o(c,l,u){u!==0&&(n.drawArraysInstanced(i,c,l,u),e.update(l,i,u))}function a(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,u);let d=0;for(let m=0;m<u;m++)d+=l[m];e.update(d,i,1)}function h(c,l,u,f){if(u===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<c.length;m++)o(c[m],l[m],f[m]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,l,0,f,0,u);let m=0;for(let x=0;x<u;x++)m+=l[x]*f[x];e.update(m,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=h}function ix(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let E=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(E){return!(E!==an&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let C=E===Zs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==Jn&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==Zn&&!C)}function h(E){if(E==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",l=h(c);l!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",l,"instead."),c=l);let u=e.logarithmicDepthBuffer===!0,f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),M=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),b=m>0,y=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:h,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:v,maxVaryings:M,maxFragmentUniforms:S,vertexTextures:b,maxSamples:y}}function sx(n){let t=this,e=null,i=0,s=!1,r=!1,o=new Wn,a=new Qt,h={value:null,needsUpdate:!1};this.uniform=h,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,l(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=l(u,f,0)},this.setState=function(u,f,d){let m=u.clippingPlanes,x=u.clipIntersection,p=u.clipShadows,g=n.get(u);if(!s||m===null||m.length===0||r&&!p)r?l(null):c();else{let v=r?0:i,M=v*4,S=g.clippingState||null;h.value=S,S=l(m,f,M,d);for(let b=0;b!==M;++b)S[b]=e[b];g.clippingState=S,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){h.value!==e&&(h.value=e,h.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function l(u,f,d,m){let x=u!==null?u.length:0,p=null;if(x!==0){if(p=h.value,m!==!0||p===null){let g=d+x*4,v=f.matrixWorldInverse;a.getNormalMatrix(v),(p===null||p.length<g)&&(p=new Float32Array(g));for(let M=0,S=d;M!==x;++M,S+=4)o.copy(u[M]).applyMatrix4(v,a),o.normal.toArray(p,S),p[S+3]=o.constant}h.value=p,h.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,p}}function rx(n){let t=new WeakMap;function e(o,a){return a===Va?o.mapping=rs:a===Ga&&(o.mapping=os),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===Va||a===Ga)if(t.has(o)){let h=t.get(o).texture;return e(h,o.mapping)}else{let h=o.image;if(h&&h.height>0){let c=new ua(h.height);return c.fromEquirectangularTexture(n,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let h=t.get(a);h!==void 0&&(t.delete(a),h.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Qs=4,hd=[.125,.215,.35,.446,.526,.582],us=20,rh=new Da,ud=new ue,oh=null,ah=0,ch=0,lh=!1,hs=(1+Math.sqrt(5))/2,js=1/hs,fd=[new G(-hs,js,0),new G(hs,js,0),new G(-js,0,hs),new G(js,0,hs),new G(0,hs,-js),new G(0,hs,js),new G(-1,1,-1),new G(1,1,-1),new G(-1,1,1),new G(1,1,1)],ox=new G,Ac=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100,r={}){let{size:o=256,position:a=ox}=r;oh=this._renderer.getRenderTarget(),ah=this._renderer.getActiveCubeFace(),ch=this._renderer.getActiveMipmapLevel(),lh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let h=this._allocateTargets();return h.depthBuffer=!0,this._sceneToCubeUV(t,i,s,h,a),e>0&&this._blur(h,0,0,e),this._applyPMREM(h),this._cleanup(h),h}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=md(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=pd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(oh,ah,ch),this._renderer.xr.enabled=lh,t.scissorTest=!1,Ec(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===rs||t.mapping===os?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),oh=this._renderer.getRenderTarget(),ah=this._renderer.getActiveCubeFace(),ch=this._renderer.getActiveMipmapLevel(),lh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:$e,minFilter:$e,generateMipmaps:!1,type:Zs,format:an,colorSpace:ts,depthBuffer:!1},s=dd(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=dd(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ax(r)),this._blurMaterial=cx(r,t,e)}return s}_compileMaterial(t){let e=new Oe(this._lodPlanes[0],t);this._renderer.compile(e,rh)}_sceneToCubeUV(t,e,i,s,r){let h=new Ye(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(ud),u.toneMapping=mi,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let x=new Dr({name:"PMREM.Background",side:je,depthWrite:!1,depthTest:!1}),p=new Oe(new Li,x),g=!1,v=t.background;v?v.isColor&&(x.color.copy(v),t.background=null,g=!0):(x.color.copy(ud),g=!0);for(let M=0;M<6;M++){let S=M%3;S===0?(h.up.set(0,c[M],0),h.position.set(r.x,r.y,r.z),h.lookAt(r.x+l[M],r.y,r.z)):S===1?(h.up.set(0,0,c[M]),h.position.set(r.x,r.y,r.z),h.lookAt(r.x,r.y+l[M],r.z)):(h.up.set(0,c[M],0),h.position.set(r.x,r.y,r.z),h.lookAt(r.x,r.y,r.z+l[M]));let b=this._cubeSize;Ec(s,S*b,M>2?b:0,b,b),u.setRenderTarget(s),g&&u.render(p,h),u.render(t,h)}p.geometry.dispose(),p.material.dispose(),u.toneMapping=d,u.autoClear=f,t.background=v}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===rs||t.mapping===os;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=md()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=pd());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Oe(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let h=this._cubeSize;Ec(e,0,0,3*h,2*h),i.setRenderTarget(e),i.render(o,rh)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=fd[(s-r-1)%fd.length];this._blur(t,r-1,r,o,a)}e.autoClear=i}_blur(t,e,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){let h=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let l=3,u=new Oe(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*us-1),x=r/m,p=isFinite(r)?1+Math.floor(l*x):us;p>us&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${us}`);let g=[],v=0;for(let E=0;E<us;++E){let C=E/x,w=Math.exp(-C*C/2);g.push(w),E===0?v+=w:E<p&&(v+=2*w)}for(let E=0;E<g.length;E++)g[E]=g[E]/v;f.envMap.value=t.texture,f.samples.value=p,f.weights.value=g,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:M}=this;f.dTheta.value=m,f.mipInt.value=M-i;let S=this._sizeLods[s],b=3*S*(s>M-Qs?s-M+Qs:0),y=4*(this._cubeSize-S);Ec(e,b,y,3*S,2*S),h.setRenderTarget(e),h.render(u,rh)}};function ax(n){let t=[],e=[],i=[],s=n,r=n-Qs+1+hd.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let h=1/a;o>n-Qs?h=hd[o-n+Qs-1]:o===0&&(h=0),i.push(h);let c=1/(a-2),l=-c,u=1+c,f=[l,l,u,l,u,u,l,l,u,u,l,u],d=6,m=6,x=3,p=2,g=1,v=new Float32Array(x*m*d),M=new Float32Array(p*m*d),S=new Float32Array(g*m*d);for(let y=0;y<d;y++){let E=y%3*2/3-1,C=y>2?0:-1,w=[E,C,0,E+2/3,C,0,E+2/3,C+1,0,E,C,0,E+2/3,C+1,0,E,C+1,0];v.set(w,x*m*y),M.set(f,p*m*y);let _=[y,y,y,y,y,y];S.set(_,g*m*y)}let b=new Pe;b.setAttribute("position",new Ge(v,x)),b.setAttribute("uv",new Ge(M,p)),b.setAttribute("faceIndex",new Ge(S,g)),t.push(b),s>Qs&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function dd(n,t,e){let i=new qn(n,t,e);return i.texture.mapping=$r,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ec(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function cx(n,t,e){let i=new Float32Array(us),s=new G(0,1,0);return new Ke({name:"SphericalGaussianBlur",defines:{n:us,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:vh(),fragmentShader:`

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
		`,blending:pi,depthTest:!1,depthWrite:!1})}function pd(){return new Ke({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:vh(),fragmentShader:`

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
		`,blending:pi,depthTest:!1,depthWrite:!1})}function md(){return new Ke({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:vh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function vh(){return`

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
	`}function lx(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){let h=a.mapping,c=h===Va||h===Ga,l=h===rs||h===os;if(c||l){let u=t.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new Ac(n)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{let d=a.image;return c&&d&&d.height>0||l&&d&&s(d)?(e===null&&(e=new Ac(n)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let h=0,c=6;for(let l=0;l<c;l++)a[l]!==void 0&&h++;return h===c}function r(a){let h=a.target;h.removeEventListener("dispose",r);let c=t.get(h);c!==void 0&&(t.delete(h),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function hx(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&Hs("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function ux(n,t,e,i){let s={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let m in f.attributes)t.remove(f.attributes[m]);f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function h(u){let f=u.attributes;for(let d in f)t.update(f[d],n.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,m=u.attributes.position,x=0;if(d!==null){let v=d.array;x=d.version;for(let M=0,S=v.length;M<S;M+=3){let b=v[M+0],y=v[M+1],E=v[M+2];f.push(b,y,y,E,E,b)}}else if(m!==void 0){let v=m.array;x=m.version;for(let M=0,S=v.length/3-1;M<S;M+=3){let b=M+0,y=M+1,E=M+2;f.push(b,y,y,E,E,b)}}else return;let p=new(Ql(f)?Nr:Lr)(f,1);p.version=x;let g=r.get(u);g&&t.remove(g),r.set(u,p)}function l(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:h,getWireframeAttribute:l}}function fx(n,t,e){let i;function s(f){i=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function h(f,d){n.drawElements(i,d,r,f*o),e.update(d,i,1)}function c(f,d,m){m!==0&&(n.drawElementsInstanced(i,d,r,f*o,m),e.update(d,i,m))}function l(f,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,f,0,m);let p=0;for(let g=0;g<m;g++)p+=d[g];e.update(p,i,1)}function u(f,d,m,x){if(m===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<f.length;g++)c(f[g]/o,d[g],x[g]);else{p.multiDrawElementsInstancedWEBGL(i,d,0,r,f,0,x,0,m);let g=0;for(let v=0;v<m;v++)g+=d[v]*x[v];e.update(g,i,1)}}this.setMode=s,this.setIndex=a,this.render=h,this.renderInstances=c,this.renderMultiDraw=l,this.renderMultiDrawInstances=u}function dx(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function px(n,t,e){let i=new WeakMap,s=new Ce;function r(o,a,h){let c=o.morphTargetInfluences,l=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=l!==void 0?l.length:0,f=i.get(a);if(f===void 0||f.count!==u){let w=function(){E.dispose(),i.delete(a),a.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],M=0;d===!0&&(M=1),m===!0&&(M=2),x===!0&&(M=3);let S=a.attributes.position.count*M,b=1;S>t.maxTextureSize&&(b=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);let y=new Float32Array(S*b*4*u),E=new Rr(y,S,b,u);E.type=Zn,E.needsUpdate=!0;let C=M*4;for(let _=0;_<u;_++){let A=p[_],R=g[_],D=v[_],N=S*b*4*_;for(let O=0;O<A.count;O++){let U=O*C;d===!0&&(s.fromBufferAttribute(A,O),y[N+U+0]=s.x,y[N+U+1]=s.y,y[N+U+2]=s.z,y[N+U+3]=0),m===!0&&(s.fromBufferAttribute(R,O),y[N+U+4]=s.x,y[N+U+5]=s.y,y[N+U+6]=s.z,y[N+U+7]=0),x===!0&&(s.fromBufferAttribute(D,O),y[N+U+8]=s.x,y[N+U+9]=s.y,y[N+U+10]=s.z,y[N+U+11]=D.itemSize===4?s.w:1)}}f={count:u,texture:E,size:new Ht(S,b)},i.set(a,f),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)h.getUniforms().setValue(n,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let m=a.morphTargetsRelative?1:1-d;h.getUniforms().setValue(n,"morphTargetBaseInfluence",m),h.getUniforms().setValue(n,"morphTargetInfluences",c)}h.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),h.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function mx(n,t,e,i){let s=new WeakMap;function r(h){let c=i.render.frame,l=h.geometry,u=t.get(h,l);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),h.isInstancedMesh&&(h.hasEventListener("dispose",a)===!1&&h.addEventListener("dispose",a),s.get(h)!==c&&(e.update(h.instanceMatrix,n.ARRAY_BUFFER),h.instanceColor!==null&&e.update(h.instanceColor,n.ARRAY_BUFFER),s.set(h,c))),h.isSkinnedMesh){let f=h.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function o(){s=new WeakMap}function a(h){let c=h.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var Nd=new He,gd=new zr(1,1),Ud=new Rr,Od=new la,Fd=new Or,xd=[],yd=[],vd=new Float32Array(16),_d=new Float32Array(9),bd=new Float32Array(4);function er(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=xd[s];if(r===void 0&&(r=new Float32Array(s),xd[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function De(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Le(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Rc(n,t){let e=yd[t];e===void 0&&(e=new Int32Array(t),yd[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function gx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function xx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2fv(this.addr,t),Le(e,t)}}function yx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(De(e,t))return;n.uniform3fv(this.addr,t),Le(e,t)}}function vx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4fv(this.addr,t),Le(e,t)}}function _x(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Le(e,t)}else{if(De(e,i))return;bd.set(i),n.uniformMatrix2fv(this.addr,!1,bd),Le(e,i)}}function bx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Le(e,t)}else{if(De(e,i))return;_d.set(i),n.uniformMatrix3fv(this.addr,!1,_d),Le(e,i)}}function Mx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Le(e,t)}else{if(De(e,i))return;vd.set(i),n.uniformMatrix4fv(this.addr,!1,vd),Le(e,i)}}function Sx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function wx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2iv(this.addr,t),Le(e,t)}}function Ex(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;n.uniform3iv(this.addr,t),Le(e,t)}}function Tx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4iv(this.addr,t),Le(e,t)}}function Ax(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function Cx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2uiv(this.addr,t),Le(e,t)}}function Rx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;n.uniform3uiv(this.addr,t),Le(e,t)}}function Ix(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4uiv(this.addr,t),Le(e,t)}}function Px(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(gd.compareFunction=Kl,r=gd):r=Nd,e.setTexture2D(t||r,s)}function Dx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Od,s)}function Lx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||Fd,s)}function Nx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Ud,s)}function Ux(n){switch(n){case 5126:return gx;case 35664:return xx;case 35665:return yx;case 35666:return vx;case 35674:return _x;case 35675:return bx;case 35676:return Mx;case 5124:case 35670:return Sx;case 35667:case 35671:return wx;case 35668:case 35672:return Ex;case 35669:case 35673:return Tx;case 5125:return Ax;case 36294:return Cx;case 36295:return Rx;case 36296:return Ix;case 35678:case 36198:case 36298:case 36306:case 35682:return Px;case 35679:case 36299:case 36307:return Dx;case 35680:case 36300:case 36308:case 36293:return Lx;case 36289:case 36303:case 36311:case 36292:return Nx}}function Ox(n,t){n.uniform1fv(this.addr,t)}function Fx(n,t){let e=er(t,this.size,2);n.uniform2fv(this.addr,e)}function kx(n,t){let e=er(t,this.size,3);n.uniform3fv(this.addr,e)}function Bx(n,t){let e=er(t,this.size,4);n.uniform4fv(this.addr,e)}function zx(n,t){let e=er(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Vx(n,t){let e=er(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Gx(n,t){let e=er(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Hx(n,t){n.uniform1iv(this.addr,t)}function Wx(n,t){n.uniform2iv(this.addr,t)}function qx(n,t){n.uniform3iv(this.addr,t)}function Xx(n,t){n.uniform4iv(this.addr,t)}function Yx(n,t){n.uniform1uiv(this.addr,t)}function Jx(n,t){n.uniform2uiv(this.addr,t)}function Zx(n,t){n.uniform3uiv(this.addr,t)}function $x(n,t){n.uniform4uiv(this.addr,t)}function Kx(n,t,e){let i=this.cache,s=t.length,r=Rc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Nd,r[o])}function jx(n,t,e){let i=this.cache,s=t.length,r=Rc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Od,r[o])}function Qx(n,t,e){let i=this.cache,s=t.length,r=Rc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Fd,r[o])}function ty(n,t,e){let i=this.cache,s=t.length,r=Rc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Ud,r[o])}function ey(n){switch(n){case 5126:return Ox;case 35664:return Fx;case 35665:return kx;case 35666:return Bx;case 35674:return zx;case 35675:return Vx;case 35676:return Gx;case 5124:case 35670:return Hx;case 35667:case 35671:return Wx;case 35668:case 35672:return qx;case 35669:case 35673:return Xx;case 5125:return Yx;case 36294:return Jx;case 36295:return Zx;case 36296:return $x;case 35678:case 36198:case 36298:case 36306:case 35682:return Kx;case 35679:case 36299:case 36307:return jx;case 35680:case 36300:case 36308:case 36293:return Qx;case 36289:case 36303:case 36311:case 36292:return ty}}var uh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Ux(e.type)}},fh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ey(e.type)}},dh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],i)}}},hh=/(\w+)(\])?(\[|\.)?/g;function Md(n,t){n.seq.push(t),n.map[t.id]=t}function ny(n,t,e){let i=n.name,s=i.length;for(hh.lastIndex=0;;){let r=hh.exec(i),o=hh.lastIndex,a=r[1],h=r[2]==="]",c=r[3];if(h&&(a=a|0),c===void 0||c==="["&&o+2===s){Md(e,c===void 0?new uh(a,n,t):new fh(a,n,t));break}else{let u=e.map[a];u===void 0&&(u=new dh(a),Md(e,u)),e=u}}}var tr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);ny(r,o,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],h=i[a.id];h.needsUpdate!==!1&&a.setValue(t,h.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&i.push(o)}return i}};function Sd(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var iy=37297,sy=0;function ry(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var wd=new Qt;function oy(n){ce._getMatrix(wd,ce.workingColorSpace,n);let t=`mat3( ${wd.elements.map(e=>e.toFixed(4))} )`;switch(ce.getTransfer(n)){case Ar:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Ed(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+ry(n.getShaderSource(t),a)}else return r}function ay(n,t){let e=oy(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function cy(n,t){let e;switch(t){case zf:e="Linear";break;case Vf:e="Reinhard";break;case Gf:e="Cineon";break;case Hf:e="ACESFilmic";break;case qf:e="AgX";break;case Xf:e="Neutral";break;case Wf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Tc=new G;function ly(){ce.getLuminanceCoefficients(Tc);let n=Tc.x.toFixed(4),t=Tc.y.toFixed(4),e=Tc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function hy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(so).join(`
`)}function uy(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function fy(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function so(n){return n!==""}function Td(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Ad(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var dy=/^[ \t]*#include +<([\w\d./]+)>/gm;function ph(n){return n.replace(dy,my)}var py=new Map;function my(n,t){let e=ee[t];if(e===void 0){let i=py.get(t);if(i!==void 0)e=ee[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return ph(e)}var gy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Cd(n){return n.replace(gy,xy)}function xy(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Rd(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function yy(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===kl?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===vf?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Xn&&(t="SHADOWMAP_TYPE_VSM"),t}function vy(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case rs:case os:t="ENVMAP_TYPE_CUBE";break;case $r:t="ENVMAP_TYPE_CUBE_UV";break}return t}function _y(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===os&&(t="ENVMAP_MODE_REFRACTION"),t}function by(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Vl:t="ENVMAP_BLENDING_MULTIPLY";break;case kf:t="ENVMAP_BLENDING_MIX";break;case Bf:t="ENVMAP_BLENDING_ADD";break}return t}function My(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Sy(n,t,e,i){let s=n.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,h=yy(e),c=vy(e),l=_y(e),u=by(e),f=My(e),d=hy(e),m=uy(r),x=s.createProgram(),p,g,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(so).join(`
`),p.length>0&&(p+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(so).join(`
`),g.length>0&&(g+=`
`)):(p=[Rd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+h:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(so).join(`
`),g=[Rd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+h:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==mi?"#define TONE_MAPPING":"",e.toneMapping!==mi?ee.tonemapping_pars_fragment:"",e.toneMapping!==mi?cy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ee.colorspace_pars_fragment,ay("linearToOutputTexel",e.outputColorSpace),ly(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(so).join(`
`)),o=ph(o),o=Td(o,e),o=Ad(o,e),a=ph(a),a=Td(a,e),a=Ad(a,e),o=Cd(o),a=Cd(a),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,p=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,g=["#define varying in",e.glslVersion===jl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===jl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let M=v+p+o,S=v+g+a,b=Sd(s,s.VERTEX_SHADER,M),y=Sd(s,s.FRAGMENT_SHADER,S);s.attachShader(x,b),s.attachShader(x,y),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function E(A){if(n.debug.checkShaderErrors){let R=s.getProgramInfoLog(x)||"",D=s.getShaderInfoLog(b)||"",N=s.getShaderInfoLog(y)||"",O=R.trim(),U=D.trim(),k=N.trim(),F=!0,V=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(F=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,b,y);else{let q=Ed(s,b,"vertex"),rt=Ed(s,y,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+O+`
`+q+`
`+rt)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(U===""||k==="")&&(V=!1);V&&(A.diagnostics={runnable:F,programLog:O,vertexShader:{log:U,prefix:p},fragmentShader:{log:k,prefix:g}})}s.deleteShader(b),s.deleteShader(y),C=new tr(s,x),w=fy(s,x)}let C;this.getUniforms=function(){return C===void 0&&E(this),C};let w;this.getAttributes=function(){return w===void 0&&E(this),w};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=s.getProgramParameter(x,iy)),_},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=sy++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=b,this.fragmentShader=y,this}var wy=0,mh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new gh(t),e.set(t,i)),i}},gh=class{constructor(t){this.id=wy++,this.code=t,this.usedTimes=0}};function Ey(n,t,e,i,s,r,o){let a=new Pr,h=new mh,c=new Set,l=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return c.add(w),w===0?"uv":`uv${w}`}function p(w,_,A,R,D){let N=R.fog,O=D.geometry,U=w.isMeshStandardMaterial?R.environment:null,k=(w.isMeshStandardMaterial?e:t).get(w.envMap||U),F=k&&k.mapping===$r?k.image.height:null,V=m[w.type];w.precision!==null&&(d=s.getMaxPrecision(w.precision),d!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",d,"instead."));let q=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,rt=q!==void 0?q.length:0,j=0;O.morphAttributes.position!==void 0&&(j=1),O.morphAttributes.normal!==void 0&&(j=2),O.morphAttributes.color!==void 0&&(j=3);let ot,yt,vt,Y;if(V){let pe=$n[V];ot=pe.vertexShader,yt=pe.fragmentShader}else ot=w.vertexShader,yt=w.fragmentShader,h.update(w),vt=h.getVertexShaderID(w),Y=h.getFragmentShaderID(w);let it=n.getRenderTarget(),ht=n.state.buffers.depth.getReversed(),At=D.isInstancedMesh===!0,ft=D.isBatchedMesh===!0,Et=!!w.map,J=!!w.matcap,P=!!k,Q=!!w.aoMap,$=!!w.lightMap,tt=!!w.bumpMap,st=!!w.normalMap,Tt=!!w.displacementMap,ct=!!w.emissiveMap,_t=!!w.metalnessMap,Vt=!!w.roughnessMap,Gt=w.anisotropy>0,I=w.clearcoat>0,T=w.dispersion>0,B=w.iridescence>0,K=w.sheen>0,at=w.transmission>0,X=Gt&&!!w.anisotropyMap,St=I&&!!w.clearcoatMap,pt=I&&!!w.clearcoatNormalMap,Ct=I&&!!w.clearcoatRoughnessMap,It=B&&!!w.iridescenceMap,ut=B&&!!w.iridescenceThicknessMap,bt=K&&!!w.sheenColorMap,Dt=K&&!!w.sheenRoughnessMap,Ut=!!w.specularMap,Mt=!!w.specularColorMap,Wt=!!w.specularIntensityMap,z=at&&!!w.transmissionMap,dt=at&&!!w.thicknessMap,xt=!!w.gradientMap,Ot=!!w.alphaMap,mt=w.alphaTest>0,lt=!!w.alphaHash,kt=!!w.extensions,te=mi;w.toneMapped&&(it===null||it.isXRRenderTarget===!0)&&(te=n.toneMapping);let ve={shaderID:V,shaderType:w.type,shaderName:w.name,vertexShader:ot,fragmentShader:yt,defines:w.defines,customVertexShaderID:vt,customFragmentShaderID:Y,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:d,batching:ft,batchingColor:ft&&D._colorsTexture!==null,instancing:At,instancingColor:At&&D.instanceColor!==null,instancingMorph:At&&D.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:it===null?n.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:ts,alphaToCoverage:!!w.alphaToCoverage,map:Et,matcap:J,envMap:P,envMapMode:P&&k.mapping,envMapCubeUVHeight:F,aoMap:Q,lightMap:$,bumpMap:tt,normalMap:st,displacementMap:f&&Tt,emissiveMap:ct,normalMapObjectSpace:st&&w.normalMapType===Kf,normalMapTangentSpace:st&&w.normalMapType===$f,metalnessMap:_t,roughnessMap:Vt,anisotropy:Gt,anisotropyMap:X,clearcoat:I,clearcoatMap:St,clearcoatNormalMap:pt,clearcoatRoughnessMap:Ct,dispersion:T,iridescence:B,iridescenceMap:It,iridescenceThicknessMap:ut,sheen:K,sheenColorMap:bt,sheenRoughnessMap:Dt,specularMap:Ut,specularColorMap:Mt,specularIntensityMap:Wt,transmission:at,transmissionMap:z,thicknessMap:dt,gradientMap:xt,opaque:w.transparent===!1&&w.blending===ji&&w.alphaToCoverage===!1,alphaMap:Ot,alphaTest:mt,alphaHash:lt,combine:w.combine,mapUv:Et&&x(w.map.channel),aoMapUv:Q&&x(w.aoMap.channel),lightMapUv:$&&x(w.lightMap.channel),bumpMapUv:tt&&x(w.bumpMap.channel),normalMapUv:st&&x(w.normalMap.channel),displacementMapUv:Tt&&x(w.displacementMap.channel),emissiveMapUv:ct&&x(w.emissiveMap.channel),metalnessMapUv:_t&&x(w.metalnessMap.channel),roughnessMapUv:Vt&&x(w.roughnessMap.channel),anisotropyMapUv:X&&x(w.anisotropyMap.channel),clearcoatMapUv:St&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:pt&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ct&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:It&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:ut&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:bt&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Dt&&x(w.sheenRoughnessMap.channel),specularMapUv:Ut&&x(w.specularMap.channel),specularColorMapUv:Mt&&x(w.specularColorMap.channel),specularIntensityMapUv:Wt&&x(w.specularIntensityMap.channel),transmissionMapUv:z&&x(w.transmissionMap.channel),thicknessMapUv:dt&&x(w.thicknessMap.channel),alphaMapUv:Ot&&x(w.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(st||Gt),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!O.attributes.uv&&(Et||Ot),fog:!!N,useFog:w.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ht,skinning:D.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:j,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:n.shadowMap.enabled&&A.length>0,shadowMapType:n.shadowMap.type,toneMapping:te,decodeVideoTexture:Et&&w.map.isVideoTexture===!0&&ce.getTransfer(w.map.colorSpace)===me,decodeVideoTextureEmissive:ct&&w.emissiveMap.isVideoTexture===!0&&ce.getTransfer(w.emissiveMap.colorSpace)===me,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===An,flipSided:w.side===je,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:kt&&w.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(kt&&w.extensions.multiDraw===!0||ft)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return ve.vertexUv1s=c.has(1),ve.vertexUv2s=c.has(2),ve.vertexUv3s=c.has(3),c.clear(),ve}function g(w){let _=[];if(w.shaderID?_.push(w.shaderID):(_.push(w.customVertexShaderID),_.push(w.customFragmentShaderID)),w.defines!==void 0)for(let A in w.defines)_.push(A),_.push(w.defines[A]);return w.isRawShaderMaterial===!1&&(v(_,w),M(_,w),_.push(n.outputColorSpace)),_.push(w.customProgramCacheKey),_.join()}function v(w,_){w.push(_.precision),w.push(_.outputColorSpace),w.push(_.envMapMode),w.push(_.envMapCubeUVHeight),w.push(_.mapUv),w.push(_.alphaMapUv),w.push(_.lightMapUv),w.push(_.aoMapUv),w.push(_.bumpMapUv),w.push(_.normalMapUv),w.push(_.displacementMapUv),w.push(_.emissiveMapUv),w.push(_.metalnessMapUv),w.push(_.roughnessMapUv),w.push(_.anisotropyMapUv),w.push(_.clearcoatMapUv),w.push(_.clearcoatNormalMapUv),w.push(_.clearcoatRoughnessMapUv),w.push(_.iridescenceMapUv),w.push(_.iridescenceThicknessMapUv),w.push(_.sheenColorMapUv),w.push(_.sheenRoughnessMapUv),w.push(_.specularMapUv),w.push(_.specularColorMapUv),w.push(_.specularIntensityMapUv),w.push(_.transmissionMapUv),w.push(_.thicknessMapUv),w.push(_.combine),w.push(_.fogExp2),w.push(_.sizeAttenuation),w.push(_.morphTargetsCount),w.push(_.morphAttributeCount),w.push(_.numDirLights),w.push(_.numPointLights),w.push(_.numSpotLights),w.push(_.numSpotLightMaps),w.push(_.numHemiLights),w.push(_.numRectAreaLights),w.push(_.numDirLightShadows),w.push(_.numPointLightShadows),w.push(_.numSpotLightShadows),w.push(_.numSpotLightShadowsWithMaps),w.push(_.numLightProbes),w.push(_.shadowMapType),w.push(_.toneMapping),w.push(_.numClippingPlanes),w.push(_.numClipIntersection),w.push(_.depthPacking)}function M(w,_){a.disableAll(),_.supportsVertexTextures&&a.enable(0),_.instancing&&a.enable(1),_.instancingColor&&a.enable(2),_.instancingMorph&&a.enable(3),_.matcap&&a.enable(4),_.envMap&&a.enable(5),_.normalMapObjectSpace&&a.enable(6),_.normalMapTangentSpace&&a.enable(7),_.clearcoat&&a.enable(8),_.iridescence&&a.enable(9),_.alphaTest&&a.enable(10),_.vertexColors&&a.enable(11),_.vertexAlphas&&a.enable(12),_.vertexUv1s&&a.enable(13),_.vertexUv2s&&a.enable(14),_.vertexUv3s&&a.enable(15),_.vertexTangents&&a.enable(16),_.anisotropy&&a.enable(17),_.alphaHash&&a.enable(18),_.batching&&a.enable(19),_.dispersion&&a.enable(20),_.batchingColor&&a.enable(21),_.gradientMap&&a.enable(22),w.push(a.mask),a.disableAll(),_.fog&&a.enable(0),_.useFog&&a.enable(1),_.flatShading&&a.enable(2),_.logarithmicDepthBuffer&&a.enable(3),_.reversedDepthBuffer&&a.enable(4),_.skinning&&a.enable(5),_.morphTargets&&a.enable(6),_.morphNormals&&a.enable(7),_.morphColors&&a.enable(8),_.premultipliedAlpha&&a.enable(9),_.shadowMapEnabled&&a.enable(10),_.doubleSided&&a.enable(11),_.flipSided&&a.enable(12),_.useDepthPacking&&a.enable(13),_.dithering&&a.enable(14),_.transmission&&a.enable(15),_.sheen&&a.enable(16),_.opaque&&a.enable(17),_.pointsUvs&&a.enable(18),_.decodeVideoTexture&&a.enable(19),_.decodeVideoTextureEmissive&&a.enable(20),_.alphaToCoverage&&a.enable(21),w.push(a.mask)}function S(w){let _=m[w.type],A;if(_){let R=$n[_];A=cd.clone(R.uniforms)}else A=w.uniforms;return A}function b(w,_){let A;for(let R=0,D=l.length;R<D;R++){let N=l[R];if(N.cacheKey===_){A=N,++A.usedTimes;break}}return A===void 0&&(A=new Sy(n,_,w,r),l.push(A)),A}function y(w){if(--w.usedTimes===0){let _=l.indexOf(w);l[_]=l[l.length-1],l.pop(),w.destroy()}}function E(w){h.remove(w)}function C(){h.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:S,acquireProgram:b,releaseProgram:y,releaseShaderCache:E,programs:l,dispose:C}}function Ty(){let n=new WeakMap;function t(o){return n.has(o)}function e(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,h){n.get(o)[a]=h}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function Ay(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Id(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Pd(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(u,f,d,m,x,p){let g=n[t];return g===void 0?(g={id:u.id,object:u,geometry:f,material:d,groupOrder:m,renderOrder:u.renderOrder,z:x,group:p},n[t]=g):(g.id=u.id,g.object=u,g.geometry=f,g.material=d,g.groupOrder=m,g.renderOrder=u.renderOrder,g.z=x,g.group=p),t++,g}function a(u,f,d,m,x,p){let g=o(u,f,d,m,x,p);d.transmission>0?i.push(g):d.transparent===!0?s.push(g):e.push(g)}function h(u,f,d,m,x,p){let g=o(u,f,d,m,x,p);d.transmission>0?i.unshift(g):d.transparent===!0?s.unshift(g):e.unshift(g)}function c(u,f){e.length>1&&e.sort(u||Ay),i.length>1&&i.sort(f||Id),s.length>1&&s.sort(f||Id)}function l(){for(let u=t,f=n.length;u<f;u++){let d=n[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:h,finish:l,sort:c}}function Cy(){let n=new WeakMap;function t(i,s){let r=n.get(i),o;return r===void 0?(o=new Pd,n.set(i,[o])):s>=r.length?(o=new Pd,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function Ry(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new G,color:new ue};break;case"SpotLight":e={position:new G,direction:new G,color:new ue,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new G,color:new ue,distance:0,decay:0};break;case"HemisphereLight":e={direction:new G,skyColor:new ue,groundColor:new ue};break;case"RectAreaLight":e={color:new ue,position:new G,halfWidth:new G,halfHeight:new G};break}return n[t.id]=e,e}}}function Iy(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var Py=0;function Dy(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Ly(n){let t=new Ry,e=Iy(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new G);let s=new G,r=new Ee,o=new Ee;function a(c){let l=0,u=0,f=0;for(let w=0;w<9;w++)i.probe[w].set(0,0,0);let d=0,m=0,x=0,p=0,g=0,v=0,M=0,S=0,b=0,y=0,E=0;c.sort(Dy);for(let w=0,_=c.length;w<_;w++){let A=c[w],R=A.color,D=A.intensity,N=A.distance,O=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)l+=R.r*D,u+=R.g*D,f+=R.b*D;else if(A.isLightProbe){for(let U=0;U<9;U++)i.probe[U].addScaledVector(A.sh.coefficients[U],D);E++}else if(A.isDirectionalLight){let U=t.get(A);if(U.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){let k=A.shadow,F=e.get(A);F.shadowIntensity=k.intensity,F.shadowBias=k.bias,F.shadowNormalBias=k.normalBias,F.shadowRadius=k.radius,F.shadowMapSize=k.mapSize,i.directionalShadow[d]=F,i.directionalShadowMap[d]=O,i.directionalShadowMatrix[d]=A.shadow.matrix,v++}i.directional[d]=U,d++}else if(A.isSpotLight){let U=t.get(A);U.position.setFromMatrixPosition(A.matrixWorld),U.color.copy(R).multiplyScalar(D),U.distance=N,U.coneCos=Math.cos(A.angle),U.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),U.decay=A.decay,i.spot[x]=U;let k=A.shadow;if(A.map&&(i.spotLightMap[b]=A.map,b++,k.updateMatrices(A),A.castShadow&&y++),i.spotLightMatrix[x]=k.matrix,A.castShadow){let F=e.get(A);F.shadowIntensity=k.intensity,F.shadowBias=k.bias,F.shadowNormalBias=k.normalBias,F.shadowRadius=k.radius,F.shadowMapSize=k.mapSize,i.spotShadow[x]=F,i.spotShadowMap[x]=O,S++}x++}else if(A.isRectAreaLight){let U=t.get(A);U.color.copy(R).multiplyScalar(D),U.halfWidth.set(A.width*.5,0,0),U.halfHeight.set(0,A.height*.5,0),i.rectArea[p]=U,p++}else if(A.isPointLight){let U=t.get(A);if(U.color.copy(A.color).multiplyScalar(A.intensity),U.distance=A.distance,U.decay=A.decay,A.castShadow){let k=A.shadow,F=e.get(A);F.shadowIntensity=k.intensity,F.shadowBias=k.bias,F.shadowNormalBias=k.normalBias,F.shadowRadius=k.radius,F.shadowMapSize=k.mapSize,F.shadowCameraNear=k.camera.near,F.shadowCameraFar=k.camera.far,i.pointShadow[m]=F,i.pointShadowMap[m]=O,i.pointShadowMatrix[m]=A.shadow.matrix,M++}i.point[m]=U,m++}else if(A.isHemisphereLight){let U=t.get(A);U.skyColor.copy(A.color).multiplyScalar(D),U.groundColor.copy(A.groundColor).multiplyScalar(D),i.hemi[g]=U,g++}}p>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=wt.LTC_FLOAT_1,i.rectAreaLTC2=wt.LTC_FLOAT_2):(i.rectAreaLTC1=wt.LTC_HALF_1,i.rectAreaLTC2=wt.LTC_HALF_2)),i.ambient[0]=l,i.ambient[1]=u,i.ambient[2]=f;let C=i.hash;(C.directionalLength!==d||C.pointLength!==m||C.spotLength!==x||C.rectAreaLength!==p||C.hemiLength!==g||C.numDirectionalShadows!==v||C.numPointShadows!==M||C.numSpotShadows!==S||C.numSpotMaps!==b||C.numLightProbes!==E)&&(i.directional.length=d,i.spot.length=x,i.rectArea.length=p,i.point.length=m,i.hemi.length=g,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=M,i.pointShadowMap.length=M,i.spotShadow.length=S,i.spotShadowMap.length=S,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=M,i.spotLightMatrix.length=S+b-y,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=y,i.numLightProbes=E,C.directionalLength=d,C.pointLength=m,C.spotLength=x,C.rectAreaLength=p,C.hemiLength=g,C.numDirectionalShadows=v,C.numPointShadows=M,C.numSpotShadows=S,C.numSpotMaps=b,C.numLightProbes=E,i.version=Py++)}function h(c,l){let u=0,f=0,d=0,m=0,x=0,p=l.matrixWorldInverse;for(let g=0,v=c.length;g<v;g++){let M=c[g];if(M.isDirectionalLight){let S=i.directional[u];S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(p),u++}else if(M.isSpotLight){let S=i.spot[d];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(p),S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(p),d++}else if(M.isRectAreaLight){let S=i.rectArea[m];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(p),o.identity(),r.copy(M.matrixWorld),r.premultiply(p),o.extractRotation(r),S.halfWidth.set(M.width*.5,0,0),S.halfHeight.set(0,M.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),m++}else if(M.isPointLight){let S=i.point[f];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(p),f++}else if(M.isHemisphereLight){let S=i.hemi[x];S.direction.setFromMatrixPosition(M.matrixWorld),S.direction.transformDirection(p),x++}}}return{setup:a,setupView:h,state:i}}function Dd(n){let t=new Ly(n),e=[],i=[];function s(l){c.camera=l,e.length=0,i.length=0}function r(l){e.push(l)}function o(l){i.push(l)}function a(){t.setup(e)}function h(l){t.setupView(e,l)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:h,pushLight:r,pushShadow:o}}function Ny(n){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Dd(n),t.set(s,[a])):r>=o.length?(a=new Dd(n),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var Uy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Oy=`uniform sampler2D shadow_pass;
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
}`;function Fy(n,t,e){let i=new Br,s=new Ht,r=new Ht,o=new Ce,a=new ba({depthPacking:Zf}),h=new Ma,c={},l=e.maxTextureSize,u={[hi]:je,[je]:hi,[An]:An},f=new Ke({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ht},radius:{value:4}},vertexShader:Uy,fragmentShader:Oy}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let m=new Pe;m.setAttribute("position",new Ge(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Oe(m,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=kl;let g=this.type;this.render=function(y,E,C){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||y.length===0)return;let w=n.getRenderTarget(),_=n.getActiveCubeFace(),A=n.getActiveMipmapLevel(),R=n.state;R.setBlending(pi),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);let D=g!==Xn&&this.type===Xn,N=g===Xn&&this.type!==Xn;for(let O=0,U=y.length;O<U;O++){let k=y[O],F=k.shadow;if(F===void 0){console.warn("THREE.WebGLShadowMap:",k,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let V=F.getFrameExtents();if(s.multiply(V),r.copy(F.mapSize),(s.x>l||s.y>l)&&(s.x>l&&(r.x=Math.floor(l/V.x),s.x=r.x*V.x,F.mapSize.x=r.x),s.y>l&&(r.y=Math.floor(l/V.y),s.y=r.y*V.y,F.mapSize.y=r.y)),F.map===null||D===!0||N===!0){let rt=this.type!==Xn?{minFilter:rn,magFilter:rn}:{};F.map!==null&&F.map.dispose(),F.map=new qn(s.x,s.y,rt),F.map.texture.name=k.name+".shadowMap",F.camera.updateProjectionMatrix()}n.setRenderTarget(F.map),n.clear();let q=F.getViewportCount();for(let rt=0;rt<q;rt++){let j=F.getViewport(rt);o.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),R.viewport(o),F.updateMatrices(k,rt),i=F.getFrustum(),S(E,C,F.camera,k,this.type)}F.isPointLightShadow!==!0&&this.type===Xn&&v(F,C),F.needsUpdate=!1}g=this.type,p.needsUpdate=!1,n.setRenderTarget(w,_,A)};function v(y,E){let C=t.update(x);f.defines.VSM_SAMPLES!==y.blurSamples&&(f.defines.VSM_SAMPLES=y.blurSamples,d.defines.VSM_SAMPLES=y.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),y.mapPass===null&&(y.mapPass=new qn(s.x,s.y)),f.uniforms.shadow_pass.value=y.map.texture,f.uniforms.resolution.value=y.mapSize,f.uniforms.radius.value=y.radius,n.setRenderTarget(y.mapPass),n.clear(),n.renderBufferDirect(E,null,C,f,x,null),d.uniforms.shadow_pass.value=y.mapPass.texture,d.uniforms.resolution.value=y.mapSize,d.uniforms.radius.value=y.radius,n.setRenderTarget(y.map),n.clear(),n.renderBufferDirect(E,null,C,d,x,null)}function M(y,E,C,w){let _=null,A=C.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(A!==void 0)_=A;else if(_=C.isPointLight===!0?h:a,n.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let R=_.uuid,D=E.uuid,N=c[R];N===void 0&&(N={},c[R]=N);let O=N[D];O===void 0&&(O=_.clone(),N[D]=O,E.addEventListener("dispose",b)),_=O}if(_.visible=E.visible,_.wireframe=E.wireframe,w===Xn?_.side=E.shadowSide!==null?E.shadowSide:E.side:_.side=E.shadowSide!==null?E.shadowSide:u[E.side],_.alphaMap=E.alphaMap,_.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,_.map=E.map,_.clipShadows=E.clipShadows,_.clippingPlanes=E.clippingPlanes,_.clipIntersection=E.clipIntersection,_.displacementMap=E.displacementMap,_.displacementScale=E.displacementScale,_.displacementBias=E.displacementBias,_.wireframeLinewidth=E.wireframeLinewidth,_.linewidth=E.linewidth,C.isPointLight===!0&&_.isMeshDistanceMaterial===!0){let R=n.properties.get(_);R.light=C}return _}function S(y,E,C,w,_){if(y.visible===!1)return;if(y.layers.test(E.layers)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&_===Xn)&&(!y.frustumCulled||i.intersectsObject(y))){y.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,y.matrixWorld);let D=t.update(y),N=y.material;if(Array.isArray(N)){let O=D.groups;for(let U=0,k=O.length;U<k;U++){let F=O[U],V=N[F.materialIndex];if(V&&V.visible){let q=M(y,V,w,_);y.onBeforeShadow(n,y,E,C,D,q,F),n.renderBufferDirect(C,null,D,q,y,F),y.onAfterShadow(n,y,E,C,D,q,F)}}}else if(N.visible){let O=M(y,N,w,_);y.onBeforeShadow(n,y,E,C,D,O,null),n.renderBufferDirect(C,null,D,O,y,null),y.onAfterShadow(n,y,E,C,D,O,null)}}let R=y.children;for(let D=0,N=R.length;D<N;D++)S(R[D],E,C,w,_)}function b(y){y.target.removeEventListener("dispose",b);for(let C in c){let w=c[C],_=y.target.uuid;_ in w&&(w[_].dispose(),delete w[_])}}}var ky={[Na]:Ua,[Oa]:Ba,[Fa]:za,[Qi]:ka,[Ua]:Na,[Ba]:Oa,[za]:Fa,[ka]:Qi};function By(n,t){function e(){let z=!1,dt=new Ce,xt=null,Ot=new Ce(0,0,0,0);return{setMask:function(mt){xt!==mt&&!z&&(n.colorMask(mt,mt,mt,mt),xt=mt)},setLocked:function(mt){z=mt},setClear:function(mt,lt,kt,te,ve){ve===!0&&(mt*=te,lt*=te,kt*=te),dt.set(mt,lt,kt,te),Ot.equals(dt)===!1&&(n.clearColor(mt,lt,kt,te),Ot.copy(dt))},reset:function(){z=!1,xt=null,Ot.set(-1,0,0,0)}}}function i(){let z=!1,dt=!1,xt=null,Ot=null,mt=null;return{setReversed:function(lt){if(dt!==lt){let kt=t.get("EXT_clip_control");lt?kt.clipControlEXT(kt.LOWER_LEFT_EXT,kt.ZERO_TO_ONE_EXT):kt.clipControlEXT(kt.LOWER_LEFT_EXT,kt.NEGATIVE_ONE_TO_ONE_EXT),dt=lt;let te=mt;mt=null,this.setClear(te)}},getReversed:function(){return dt},setTest:function(lt){lt?it(n.DEPTH_TEST):ht(n.DEPTH_TEST)},setMask:function(lt){xt!==lt&&!z&&(n.depthMask(lt),xt=lt)},setFunc:function(lt){if(dt&&(lt=ky[lt]),Ot!==lt){switch(lt){case Na:n.depthFunc(n.NEVER);break;case Ua:n.depthFunc(n.ALWAYS);break;case Oa:n.depthFunc(n.LESS);break;case Qi:n.depthFunc(n.LEQUAL);break;case Fa:n.depthFunc(n.EQUAL);break;case ka:n.depthFunc(n.GEQUAL);break;case Ba:n.depthFunc(n.GREATER);break;case za:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Ot=lt}},setLocked:function(lt){z=lt},setClear:function(lt){mt!==lt&&(dt&&(lt=1-lt),n.clearDepth(lt),mt=lt)},reset:function(){z=!1,xt=null,Ot=null,mt=null,dt=!1}}}function s(){let z=!1,dt=null,xt=null,Ot=null,mt=null,lt=null,kt=null,te=null,ve=null;return{setTest:function(pe){z||(pe?it(n.STENCIL_TEST):ht(n.STENCIL_TEST))},setMask:function(pe){dt!==pe&&!z&&(n.stencilMask(pe),dt=pe)},setFunc:function(pe,jn,Bn){(xt!==pe||Ot!==jn||mt!==Bn)&&(n.stencilFunc(pe,jn,Bn),xt=pe,Ot=jn,mt=Bn)},setOp:function(pe,jn,Bn){(lt!==pe||kt!==jn||te!==Bn)&&(n.stencilOp(pe,jn,Bn),lt=pe,kt=jn,te=Bn)},setLocked:function(pe){z=pe},setClear:function(pe){ve!==pe&&(n.clearStencil(pe),ve=pe)},reset:function(){z=!1,dt=null,xt=null,Ot=null,mt=null,lt=null,kt=null,te=null,ve=null}}}let r=new e,o=new i,a=new s,h=new WeakMap,c=new WeakMap,l={},u={},f=new WeakMap,d=[],m=null,x=!1,p=null,g=null,v=null,M=null,S=null,b=null,y=null,E=new ue(0,0,0),C=0,w=!1,_=null,A=null,R=null,D=null,N=null,O=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,k=0,F=n.getParameter(n.VERSION);F.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(F)[1]),U=k>=1):F.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),U=k>=2);let V=null,q={},rt=n.getParameter(n.SCISSOR_BOX),j=n.getParameter(n.VIEWPORT),ot=new Ce().fromArray(rt),yt=new Ce().fromArray(j);function vt(z,dt,xt,Ot){let mt=new Uint8Array(4),lt=n.createTexture();n.bindTexture(z,lt),n.texParameteri(z,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(z,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let kt=0;kt<xt;kt++)z===n.TEXTURE_3D||z===n.TEXTURE_2D_ARRAY?n.texImage3D(dt,0,n.RGBA,1,1,Ot,0,n.RGBA,n.UNSIGNED_BYTE,mt):n.texImage2D(dt+kt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,mt);return lt}let Y={};Y[n.TEXTURE_2D]=vt(n.TEXTURE_2D,n.TEXTURE_2D,1),Y[n.TEXTURE_CUBE_MAP]=vt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[n.TEXTURE_2D_ARRAY]=vt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Y[n.TEXTURE_3D]=vt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),it(n.DEPTH_TEST),o.setFunc(Qi),tt(!1),st(Fl),it(n.CULL_FACE),Q(pi);function it(z){l[z]!==!0&&(n.enable(z),l[z]=!0)}function ht(z){l[z]!==!1&&(n.disable(z),l[z]=!1)}function At(z,dt){return u[z]!==dt?(n.bindFramebuffer(z,dt),u[z]=dt,z===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=dt),z===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=dt),!0):!1}function ft(z,dt){let xt=d,Ot=!1;if(z){xt=f.get(dt),xt===void 0&&(xt=[],f.set(dt,xt));let mt=z.textures;if(xt.length!==mt.length||xt[0]!==n.COLOR_ATTACHMENT0){for(let lt=0,kt=mt.length;lt<kt;lt++)xt[lt]=n.COLOR_ATTACHMENT0+lt;xt.length=mt.length,Ot=!0}}else xt[0]!==n.BACK&&(xt[0]=n.BACK,Ot=!0);Ot&&n.drawBuffers(xt)}function Et(z){return m!==z?(n.useProgram(z),m=z,!0):!1}let J={[Ii]:n.FUNC_ADD,[bf]:n.FUNC_SUBTRACT,[Mf]:n.FUNC_REVERSE_SUBTRACT};J[Sf]=n.MIN,J[wf]=n.MAX;let P={[Ef]:n.ZERO,[Tf]:n.ONE,[Af]:n.SRC_COLOR,[na]:n.SRC_ALPHA,[Lf]:n.SRC_ALPHA_SATURATE,[Pf]:n.DST_COLOR,[Rf]:n.DST_ALPHA,[Cf]:n.ONE_MINUS_SRC_COLOR,[ia]:n.ONE_MINUS_SRC_ALPHA,[Df]:n.ONE_MINUS_DST_COLOR,[If]:n.ONE_MINUS_DST_ALPHA,[Nf]:n.CONSTANT_COLOR,[Uf]:n.ONE_MINUS_CONSTANT_COLOR,[Of]:n.CONSTANT_ALPHA,[Ff]:n.ONE_MINUS_CONSTANT_ALPHA};function Q(z,dt,xt,Ot,mt,lt,kt,te,ve,pe){if(z===pi){x===!0&&(ht(n.BLEND),x=!1);return}if(x===!1&&(it(n.BLEND),x=!0),z!==_f){if(z!==p||pe!==w){if((g!==Ii||S!==Ii)&&(n.blendEquation(n.FUNC_ADD),g=Ii,S=Ii),pe)switch(z){case ji:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case yn:n.blendFunc(n.ONE,n.ONE);break;case Bl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case zl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}else switch(z){case ji:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case yn:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Bl:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case zl:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}v=null,M=null,b=null,y=null,E.set(0,0,0),C=0,p=z,w=pe}return}mt=mt||dt,lt=lt||xt,kt=kt||Ot,(dt!==g||mt!==S)&&(n.blendEquationSeparate(J[dt],J[mt]),g=dt,S=mt),(xt!==v||Ot!==M||lt!==b||kt!==y)&&(n.blendFuncSeparate(P[xt],P[Ot],P[lt],P[kt]),v=xt,M=Ot,b=lt,y=kt),(te.equals(E)===!1||ve!==C)&&(n.blendColor(te.r,te.g,te.b,ve),E.copy(te),C=ve),p=z,w=!1}function $(z,dt){z.side===An?ht(n.CULL_FACE):it(n.CULL_FACE);let xt=z.side===je;dt&&(xt=!xt),tt(xt),z.blending===ji&&z.transparent===!1?Q(pi):Q(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),o.setFunc(z.depthFunc),o.setTest(z.depthTest),o.setMask(z.depthWrite),r.setMask(z.colorWrite);let Ot=z.stencilWrite;a.setTest(Ot),Ot&&(a.setMask(z.stencilWriteMask),a.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),a.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),ct(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?it(n.SAMPLE_ALPHA_TO_COVERAGE):ht(n.SAMPLE_ALPHA_TO_COVERAGE)}function tt(z){_!==z&&(z?n.frontFace(n.CW):n.frontFace(n.CCW),_=z)}function st(z){z!==xf?(it(n.CULL_FACE),z!==A&&(z===Fl?n.cullFace(n.BACK):z===yf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ht(n.CULL_FACE),A=z}function Tt(z){z!==R&&(U&&n.lineWidth(z),R=z)}function ct(z,dt,xt){z?(it(n.POLYGON_OFFSET_FILL),(D!==dt||N!==xt)&&(n.polygonOffset(dt,xt),D=dt,N=xt)):ht(n.POLYGON_OFFSET_FILL)}function _t(z){z?it(n.SCISSOR_TEST):ht(n.SCISSOR_TEST)}function Vt(z){z===void 0&&(z=n.TEXTURE0+O-1),V!==z&&(n.activeTexture(z),V=z)}function Gt(z,dt,xt){xt===void 0&&(V===null?xt=n.TEXTURE0+O-1:xt=V);let Ot=q[xt];Ot===void 0&&(Ot={type:void 0,texture:void 0},q[xt]=Ot),(Ot.type!==z||Ot.texture!==dt)&&(V!==xt&&(n.activeTexture(xt),V=xt),n.bindTexture(z,dt||Y[z]),Ot.type=z,Ot.texture=dt)}function I(){let z=q[V];z!==void 0&&z.type!==void 0&&(n.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function T(){try{n.compressedTexImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function B(){try{n.compressedTexImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function K(){try{n.texSubImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function at(){try{n.texSubImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function X(){try{n.compressedTexSubImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function St(){try{n.compressedTexSubImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function pt(){try{n.texStorage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Ct(){try{n.texStorage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function It(){try{n.texImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function ut(){try{n.texImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function bt(z){ot.equals(z)===!1&&(n.scissor(z.x,z.y,z.z,z.w),ot.copy(z))}function Dt(z){yt.equals(z)===!1&&(n.viewport(z.x,z.y,z.z,z.w),yt.copy(z))}function Ut(z,dt){let xt=c.get(dt);xt===void 0&&(xt=new WeakMap,c.set(dt,xt));let Ot=xt.get(z);Ot===void 0&&(Ot=n.getUniformBlockIndex(dt,z.name),xt.set(z,Ot))}function Mt(z,dt){let Ot=c.get(dt).get(z);h.get(dt)!==Ot&&(n.uniformBlockBinding(dt,Ot,z.__bindingPointIndex),h.set(dt,Ot))}function Wt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),l={},V=null,q={},u={},f=new WeakMap,d=[],m=null,x=!1,p=null,g=null,v=null,M=null,S=null,b=null,y=null,E=new ue(0,0,0),C=0,w=!1,_=null,A=null,R=null,D=null,N=null,ot.set(0,0,n.canvas.width,n.canvas.height),yt.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:it,disable:ht,bindFramebuffer:At,drawBuffers:ft,useProgram:Et,setBlending:Q,setMaterial:$,setFlipSided:tt,setCullFace:st,setLineWidth:Tt,setPolygonOffset:ct,setScissorTest:_t,activeTexture:Vt,bindTexture:Gt,unbindTexture:I,compressedTexImage2D:T,compressedTexImage3D:B,texImage2D:It,texImage3D:ut,updateUBOMapping:Ut,uniformBlockBinding:Mt,texStorage2D:pt,texStorage3D:Ct,texSubImage2D:K,texSubImage3D:at,compressedTexSubImage2D:X,compressedTexSubImage3D:St,scissor:bt,viewport:Dt,reset:Wt}}function zy(n,t,e,i,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,h=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ht,l=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(I,T){return d?new OffscreenCanvas(I,T):Gs("canvas")}function x(I,T,B){let K=1,at=Gt(I);if((at.width>B||at.height>B)&&(K=B/Math.max(at.width,at.height)),K<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let X=Math.floor(K*at.width),St=Math.floor(K*at.height);u===void 0&&(u=m(X,St));let pt=T?m(X,St):u;return pt.width=X,pt.height=St,pt.getContext("2d").drawImage(I,0,0,X,St),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+at.width+"x"+at.height+") to ("+X+"x"+St+")."),pt}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+at.width+"x"+at.height+")."),I;return I}function p(I){return I.generateMipmaps}function g(I){n.generateMipmap(I)}function v(I){return I.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?n.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function M(I,T,B,K,at=!1){if(I!==null){if(n[I]!==void 0)return n[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let X=T;if(T===n.RED&&(B===n.FLOAT&&(X=n.R32F),B===n.HALF_FLOAT&&(X=n.R16F),B===n.UNSIGNED_BYTE&&(X=n.R8)),T===n.RED_INTEGER&&(B===n.UNSIGNED_BYTE&&(X=n.R8UI),B===n.UNSIGNED_SHORT&&(X=n.R16UI),B===n.UNSIGNED_INT&&(X=n.R32UI),B===n.BYTE&&(X=n.R8I),B===n.SHORT&&(X=n.R16I),B===n.INT&&(X=n.R32I)),T===n.RG&&(B===n.FLOAT&&(X=n.RG32F),B===n.HALF_FLOAT&&(X=n.RG16F),B===n.UNSIGNED_BYTE&&(X=n.RG8)),T===n.RG_INTEGER&&(B===n.UNSIGNED_BYTE&&(X=n.RG8UI),B===n.UNSIGNED_SHORT&&(X=n.RG16UI),B===n.UNSIGNED_INT&&(X=n.RG32UI),B===n.BYTE&&(X=n.RG8I),B===n.SHORT&&(X=n.RG16I),B===n.INT&&(X=n.RG32I)),T===n.RGB_INTEGER&&(B===n.UNSIGNED_BYTE&&(X=n.RGB8UI),B===n.UNSIGNED_SHORT&&(X=n.RGB16UI),B===n.UNSIGNED_INT&&(X=n.RGB32UI),B===n.BYTE&&(X=n.RGB8I),B===n.SHORT&&(X=n.RGB16I),B===n.INT&&(X=n.RGB32I)),T===n.RGBA_INTEGER&&(B===n.UNSIGNED_BYTE&&(X=n.RGBA8UI),B===n.UNSIGNED_SHORT&&(X=n.RGBA16UI),B===n.UNSIGNED_INT&&(X=n.RGBA32UI),B===n.BYTE&&(X=n.RGBA8I),B===n.SHORT&&(X=n.RGBA16I),B===n.INT&&(X=n.RGBA32I)),T===n.RGB&&(B===n.UNSIGNED_INT_5_9_9_9_REV&&(X=n.RGB9_E5),B===n.UNSIGNED_INT_10F_11F_11F_REV&&(X=n.R11F_G11F_B10F)),T===n.RGBA){let St=at?Ar:ce.getTransfer(K);B===n.FLOAT&&(X=n.RGBA32F),B===n.HALF_FLOAT&&(X=n.RGBA16F),B===n.UNSIGNED_BYTE&&(X=St===me?n.SRGB8_ALPHA8:n.RGBA8),B===n.UNSIGNED_SHORT_4_4_4_4&&(X=n.RGBA4),B===n.UNSIGNED_SHORT_5_5_5_1&&(X=n.RGB5_A1)}return(X===n.R16F||X===n.R32F||X===n.RG16F||X===n.RG32F||X===n.RGBA16F||X===n.RGBA32F)&&t.get("EXT_color_buffer_float"),X}function S(I,T){let B;return I?T===null||T===Oi||T===$s?B=n.DEPTH24_STENCIL8:T===Zn?B=n.DEPTH32F_STENCIL8:T===Js&&(B=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Oi||T===$s?B=n.DEPTH_COMPONENT24:T===Zn?B=n.DEPTH_COMPONENT32F:T===Js&&(B=n.DEPTH_COMPONENT16),B}function b(I,T){return p(I)===!0||I.isFramebufferTexture&&I.minFilter!==rn&&I.minFilter!==$e?Math.log2(Math.max(T.width,T.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?T.mipmaps.length:1}function y(I){let T=I.target;T.removeEventListener("dispose",y),C(T),T.isVideoTexture&&l.delete(T)}function E(I){let T=I.target;T.removeEventListener("dispose",E),_(T)}function C(I){let T=i.get(I);if(T.__webglInit===void 0)return;let B=I.source,K=f.get(B);if(K){let at=K[T.__cacheKey];at.usedTimes--,at.usedTimes===0&&w(I),Object.keys(K).length===0&&f.delete(B)}i.remove(I)}function w(I){let T=i.get(I);n.deleteTexture(T.__webglTexture);let B=I.source,K=f.get(B);delete K[T.__cacheKey],o.memory.textures--}function _(I){let T=i.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),i.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(T.__webglFramebuffer[K]))for(let at=0;at<T.__webglFramebuffer[K].length;at++)n.deleteFramebuffer(T.__webglFramebuffer[K][at]);else n.deleteFramebuffer(T.__webglFramebuffer[K]);T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer[K])}else{if(Array.isArray(T.__webglFramebuffer))for(let K=0;K<T.__webglFramebuffer.length;K++)n.deleteFramebuffer(T.__webglFramebuffer[K]);else n.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&n.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let K=0;K<T.__webglColorRenderbuffer.length;K++)T.__webglColorRenderbuffer[K]&&n.deleteRenderbuffer(T.__webglColorRenderbuffer[K]);T.__webglDepthRenderbuffer&&n.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let B=I.textures;for(let K=0,at=B.length;K<at;K++){let X=i.get(B[K]);X.__webglTexture&&(n.deleteTexture(X.__webglTexture),o.memory.textures--),i.remove(B[K])}i.remove(I)}let A=0;function R(){A=0}function D(){let I=A;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),A+=1,I}function N(I){let T=[];return T.push(I.wrapS),T.push(I.wrapT),T.push(I.wrapR||0),T.push(I.magFilter),T.push(I.minFilter),T.push(I.anisotropy),T.push(I.internalFormat),T.push(I.format),T.push(I.type),T.push(I.generateMipmaps),T.push(I.premultiplyAlpha),T.push(I.flipY),T.push(I.unpackAlignment),T.push(I.colorSpace),T.join()}function O(I,T){let B=i.get(I);if(I.isVideoTexture&&_t(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&B.__version!==I.version){let K=I.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(B,I,T);return}}else I.isExternalTexture&&(B.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,B.__webglTexture,n.TEXTURE0+T)}function U(I,T){let B=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&B.__version!==I.version){Y(B,I,T);return}e.bindTexture(n.TEXTURE_2D_ARRAY,B.__webglTexture,n.TEXTURE0+T)}function k(I,T){let B=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&B.__version!==I.version){Y(B,I,T);return}e.bindTexture(n.TEXTURE_3D,B.__webglTexture,n.TEXTURE0+T)}function F(I,T){let B=i.get(I);if(I.version>0&&B.__version!==I.version){it(B,I,T);return}e.bindTexture(n.TEXTURE_CUBE_MAP,B.__webglTexture,n.TEXTURE0+T)}let V={[zs]:n.REPEAT,[Ri]:n.CLAMP_TO_EDGE,[sa]:n.MIRRORED_REPEAT},q={[rn]:n.NEAREST,[Yf]:n.NEAREST_MIPMAP_NEAREST,[Kr]:n.NEAREST_MIPMAP_LINEAR,[$e]:n.LINEAR,[Ha]:n.LINEAR_MIPMAP_NEAREST,[Yn]:n.LINEAR_MIPMAP_LINEAR},rt={[jf]:n.NEVER,[sd]:n.ALWAYS,[Qf]:n.LESS,[Kl]:n.LEQUAL,[td]:n.EQUAL,[id]:n.GEQUAL,[ed]:n.GREATER,[nd]:n.NOTEQUAL};function j(I,T){if(T.type===Zn&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===$e||T.magFilter===Ha||T.magFilter===Kr||T.magFilter===Yn||T.minFilter===$e||T.minFilter===Ha||T.minFilter===Kr||T.minFilter===Yn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(I,n.TEXTURE_WRAP_S,V[T.wrapS]),n.texParameteri(I,n.TEXTURE_WRAP_T,V[T.wrapT]),(I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY)&&n.texParameteri(I,n.TEXTURE_WRAP_R,V[T.wrapR]),n.texParameteri(I,n.TEXTURE_MAG_FILTER,q[T.magFilter]),n.texParameteri(I,n.TEXTURE_MIN_FILTER,q[T.minFilter]),T.compareFunction&&(n.texParameteri(I,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(I,n.TEXTURE_COMPARE_FUNC,rt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===rn||T.minFilter!==Kr&&T.minFilter!==Yn||T.type===Zn&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let B=t.get("EXT_texture_filter_anisotropic");n.texParameterf(I,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function ot(I,T){let B=!1;I.__webglInit===void 0&&(I.__webglInit=!0,T.addEventListener("dispose",y));let K=T.source,at=f.get(K);at===void 0&&(at={},f.set(K,at));let X=N(T);if(X!==I.__cacheKey){at[X]===void 0&&(at[X]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,B=!0),at[X].usedTimes++;let St=at[I.__cacheKey];St!==void 0&&(at[I.__cacheKey].usedTimes--,St.usedTimes===0&&w(T)),I.__cacheKey=X,I.__webglTexture=at[X].texture}return B}function yt(I,T,B){return Math.floor(Math.floor(I/B)/T)}function vt(I,T,B,K){let X=I.updateRanges;if(X.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,T.width,T.height,B,K,T.data);else{X.sort((ut,bt)=>ut.start-bt.start);let St=0;for(let ut=1;ut<X.length;ut++){let bt=X[St],Dt=X[ut],Ut=bt.start+bt.count,Mt=yt(Dt.start,T.width,4),Wt=yt(bt.start,T.width,4);Dt.start<=Ut+1&&Mt===Wt&&yt(Dt.start+Dt.count-1,T.width,4)===Mt?bt.count=Math.max(bt.count,Dt.start+Dt.count-bt.start):(++St,X[St]=Dt)}X.length=St+1;let pt=n.getParameter(n.UNPACK_ROW_LENGTH),Ct=n.getParameter(n.UNPACK_SKIP_PIXELS),It=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,T.width);for(let ut=0,bt=X.length;ut<bt;ut++){let Dt=X[ut],Ut=Math.floor(Dt.start/4),Mt=Math.ceil(Dt.count/4),Wt=Ut%T.width,z=Math.floor(Ut/T.width),dt=Mt,xt=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Wt),n.pixelStorei(n.UNPACK_SKIP_ROWS,z),e.texSubImage2D(n.TEXTURE_2D,0,Wt,z,dt,xt,B,K,T.data)}I.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,pt),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ct),n.pixelStorei(n.UNPACK_SKIP_ROWS,It)}}function Y(I,T,B){let K=n.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(K=n.TEXTURE_2D_ARRAY),T.isData3DTexture&&(K=n.TEXTURE_3D);let at=ot(I,T),X=T.source;e.bindTexture(K,I.__webglTexture,n.TEXTURE0+B);let St=i.get(X);if(X.version!==St.__version||at===!0){e.activeTexture(n.TEXTURE0+B);let pt=ce.getPrimaries(ce.workingColorSpace),Ct=T.colorSpace===Fn?null:ce.getPrimaries(T.colorSpace),It=T.colorSpace===Fn||pt===Ct?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,It);let ut=x(T.image,!1,s.maxTextureSize);ut=Vt(T,ut);let bt=r.convert(T.format,T.colorSpace),Dt=r.convert(T.type),Ut=M(T.internalFormat,bt,Dt,T.colorSpace,T.isVideoTexture);j(K,T);let Mt,Wt=T.mipmaps,z=T.isVideoTexture!==!0,dt=St.__version===void 0||at===!0,xt=X.dataReady,Ot=b(T,ut);if(T.isDepthTexture)Ut=S(T.format===Ks,T.type),dt&&(z?e.texStorage2D(n.TEXTURE_2D,1,Ut,ut.width,ut.height):e.texImage2D(n.TEXTURE_2D,0,Ut,ut.width,ut.height,0,bt,Dt,null));else if(T.isDataTexture)if(Wt.length>0){z&&dt&&e.texStorage2D(n.TEXTURE_2D,Ot,Ut,Wt[0].width,Wt[0].height);for(let mt=0,lt=Wt.length;mt<lt;mt++)Mt=Wt[mt],z?xt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,Mt.width,Mt.height,bt,Dt,Mt.data):e.texImage2D(n.TEXTURE_2D,mt,Ut,Mt.width,Mt.height,0,bt,Dt,Mt.data);T.generateMipmaps=!1}else z?(dt&&e.texStorage2D(n.TEXTURE_2D,Ot,Ut,ut.width,ut.height),xt&&vt(T,ut,bt,Dt)):e.texImage2D(n.TEXTURE_2D,0,Ut,ut.width,ut.height,0,bt,Dt,ut.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){z&&dt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ot,Ut,Wt[0].width,Wt[0].height,ut.depth);for(let mt=0,lt=Wt.length;mt<lt;mt++)if(Mt=Wt[mt],T.format!==an)if(bt!==null)if(z){if(xt)if(T.layerUpdates.size>0){let kt=sh(Mt.width,Mt.height,T.format,T.type);for(let te of T.layerUpdates){let ve=Mt.data.subarray(te*kt/Mt.data.BYTES_PER_ELEMENT,(te+1)*kt/Mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,te,Mt.width,Mt.height,1,bt,ve)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,0,Mt.width,Mt.height,ut.depth,bt,Mt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,mt,Ut,Mt.width,Mt.height,ut.depth,0,Mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else z?xt&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,0,Mt.width,Mt.height,ut.depth,bt,Dt,Mt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,mt,Ut,Mt.width,Mt.height,ut.depth,0,bt,Dt,Mt.data)}else{z&&dt&&e.texStorage2D(n.TEXTURE_2D,Ot,Ut,Wt[0].width,Wt[0].height);for(let mt=0,lt=Wt.length;mt<lt;mt++)Mt=Wt[mt],T.format!==an?bt!==null?z?xt&&e.compressedTexSubImage2D(n.TEXTURE_2D,mt,0,0,Mt.width,Mt.height,bt,Mt.data):e.compressedTexImage2D(n.TEXTURE_2D,mt,Ut,Mt.width,Mt.height,0,Mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):z?xt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,Mt.width,Mt.height,bt,Dt,Mt.data):e.texImage2D(n.TEXTURE_2D,mt,Ut,Mt.width,Mt.height,0,bt,Dt,Mt.data)}else if(T.isDataArrayTexture)if(z){if(dt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ot,Ut,ut.width,ut.height,ut.depth),xt)if(T.layerUpdates.size>0){let mt=sh(ut.width,ut.height,T.format,T.type);for(let lt of T.layerUpdates){let kt=ut.data.subarray(lt*mt/ut.data.BYTES_PER_ELEMENT,(lt+1)*mt/ut.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,lt,ut.width,ut.height,1,bt,Dt,kt)}T.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ut.width,ut.height,ut.depth,bt,Dt,ut.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ut,ut.width,ut.height,ut.depth,0,bt,Dt,ut.data);else if(T.isData3DTexture)z?(dt&&e.texStorage3D(n.TEXTURE_3D,Ot,Ut,ut.width,ut.height,ut.depth),xt&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ut.width,ut.height,ut.depth,bt,Dt,ut.data)):e.texImage3D(n.TEXTURE_3D,0,Ut,ut.width,ut.height,ut.depth,0,bt,Dt,ut.data);else if(T.isFramebufferTexture){if(dt)if(z)e.texStorage2D(n.TEXTURE_2D,Ot,Ut,ut.width,ut.height);else{let mt=ut.width,lt=ut.height;for(let kt=0;kt<Ot;kt++)e.texImage2D(n.TEXTURE_2D,kt,Ut,mt,lt,0,bt,Dt,null),mt>>=1,lt>>=1}}else if(Wt.length>0){if(z&&dt){let mt=Gt(Wt[0]);e.texStorage2D(n.TEXTURE_2D,Ot,Ut,mt.width,mt.height)}for(let mt=0,lt=Wt.length;mt<lt;mt++)Mt=Wt[mt],z?xt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,bt,Dt,Mt):e.texImage2D(n.TEXTURE_2D,mt,Ut,bt,Dt,Mt);T.generateMipmaps=!1}else if(z){if(dt){let mt=Gt(ut);e.texStorage2D(n.TEXTURE_2D,Ot,Ut,mt.width,mt.height)}xt&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,bt,Dt,ut)}else e.texImage2D(n.TEXTURE_2D,0,Ut,bt,Dt,ut);p(T)&&g(K),St.__version=X.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function it(I,T,B){if(T.image.length!==6)return;let K=ot(I,T),at=T.source;e.bindTexture(n.TEXTURE_CUBE_MAP,I.__webglTexture,n.TEXTURE0+B);let X=i.get(at);if(at.version!==X.__version||K===!0){e.activeTexture(n.TEXTURE0+B);let St=ce.getPrimaries(ce.workingColorSpace),pt=T.colorSpace===Fn?null:ce.getPrimaries(T.colorSpace),Ct=T.colorSpace===Fn||St===pt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ct);let It=T.isCompressedTexture||T.image[0].isCompressedTexture,ut=T.image[0]&&T.image[0].isDataTexture,bt=[];for(let lt=0;lt<6;lt++)!It&&!ut?bt[lt]=x(T.image[lt],!0,s.maxCubemapSize):bt[lt]=ut?T.image[lt].image:T.image[lt],bt[lt]=Vt(T,bt[lt]);let Dt=bt[0],Ut=r.convert(T.format,T.colorSpace),Mt=r.convert(T.type),Wt=M(T.internalFormat,Ut,Mt,T.colorSpace),z=T.isVideoTexture!==!0,dt=X.__version===void 0||K===!0,xt=at.dataReady,Ot=b(T,Dt);j(n.TEXTURE_CUBE_MAP,T);let mt;if(It){z&&dt&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Ot,Wt,Dt.width,Dt.height);for(let lt=0;lt<6;lt++){mt=bt[lt].mipmaps;for(let kt=0;kt<mt.length;kt++){let te=mt[kt];T.format!==an?Ut!==null?z?xt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,kt,0,0,te.width,te.height,Ut,te.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,kt,Wt,te.width,te.height,0,te.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):z?xt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,kt,0,0,te.width,te.height,Ut,Mt,te.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,kt,Wt,te.width,te.height,0,Ut,Mt,te.data)}}}else{if(mt=T.mipmaps,z&&dt){mt.length>0&&Ot++;let lt=Gt(bt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Ot,Wt,lt.width,lt.height)}for(let lt=0;lt<6;lt++)if(ut){z?xt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,0,0,bt[lt].width,bt[lt].height,Ut,Mt,bt[lt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,Wt,bt[lt].width,bt[lt].height,0,Ut,Mt,bt[lt].data);for(let kt=0;kt<mt.length;kt++){let ve=mt[kt].image[lt].image;z?xt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,kt+1,0,0,ve.width,ve.height,Ut,Mt,ve.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,kt+1,Wt,ve.width,ve.height,0,Ut,Mt,ve.data)}}else{z?xt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,0,0,Ut,Mt,bt[lt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,Wt,Ut,Mt,bt[lt]);for(let kt=0;kt<mt.length;kt++){let te=mt[kt];z?xt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,kt+1,0,0,Ut,Mt,te.image[lt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,kt+1,Wt,Ut,Mt,te.image[lt])}}}p(T)&&g(n.TEXTURE_CUBE_MAP),X.__version=at.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function ht(I,T,B,K,at,X){let St=r.convert(B.format,B.colorSpace),pt=r.convert(B.type),Ct=M(B.internalFormat,St,pt,B.colorSpace),It=i.get(T),ut=i.get(B);if(ut.__renderTarget=T,!It.__hasExternalTextures){let bt=Math.max(1,T.width>>X),Dt=Math.max(1,T.height>>X);at===n.TEXTURE_3D||at===n.TEXTURE_2D_ARRAY?e.texImage3D(at,X,Ct,bt,Dt,T.depth,0,St,pt,null):e.texImage2D(at,X,Ct,bt,Dt,0,St,pt,null)}e.bindFramebuffer(n.FRAMEBUFFER,I),ct(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,K,at,ut.__webglTexture,0,Tt(T)):(at===n.TEXTURE_2D||at>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&at<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,K,at,ut.__webglTexture,X),e.bindFramebuffer(n.FRAMEBUFFER,null)}function At(I,T,B){if(n.bindRenderbuffer(n.RENDERBUFFER,I),T.depthBuffer){let K=T.depthTexture,at=K&&K.isDepthTexture?K.type:null,X=S(T.stencilBuffer,at),St=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pt=Tt(T);ct(T)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,pt,X,T.width,T.height):B?n.renderbufferStorageMultisample(n.RENDERBUFFER,pt,X,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,X,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,St,n.RENDERBUFFER,I)}else{let K=T.textures;for(let at=0;at<K.length;at++){let X=K[at],St=r.convert(X.format,X.colorSpace),pt=r.convert(X.type),Ct=M(X.internalFormat,St,pt,X.colorSpace),It=Tt(T);B&&ct(T)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,It,Ct,T.width,T.height):ct(T)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,It,Ct,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,Ct,T.width,T.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ft(I,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,I),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let K=i.get(T.depthTexture);K.__renderTarget=T,(!K.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),O(T.depthTexture,0);let at=K.__webglTexture,X=Tt(T);if(T.depthTexture.format===Vs)ct(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,at,0,X):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,at,0);else if(T.depthTexture.format===Ks)ct(T)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,at,0,X):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,at,0);else throw new Error("Unknown depthTexture format")}function Et(I){let T=i.get(I),B=I.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==I.depthTexture){let K=I.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),K){let at=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,K.removeEventListener("dispose",at)};K.addEventListener("dispose",at),T.__depthDisposeCallback=at}T.__boundDepthTexture=K}if(I.depthTexture&&!T.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");let K=I.texture.mipmaps;K&&K.length>0?ft(T.__webglFramebuffer[0],I):ft(T.__webglFramebuffer,I)}else if(B){T.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[K]),T.__webglDepthbuffer[K]===void 0)T.__webglDepthbuffer[K]=n.createRenderbuffer(),At(T.__webglDepthbuffer[K],I,!1);else{let at=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,X=T.__webglDepthbuffer[K];n.bindRenderbuffer(n.RENDERBUFFER,X),n.framebufferRenderbuffer(n.FRAMEBUFFER,at,n.RENDERBUFFER,X)}}else{let K=I.texture.mipmaps;if(K&&K.length>0?e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=n.createRenderbuffer(),At(T.__webglDepthbuffer,I,!1);else{let at=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,X=T.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,X),n.framebufferRenderbuffer(n.FRAMEBUFFER,at,n.RENDERBUFFER,X)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function J(I,T,B){let K=i.get(I);T!==void 0&&ht(K.__webglFramebuffer,I,I.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),B!==void 0&&Et(I)}function P(I){let T=I.texture,B=i.get(I),K=i.get(T);I.addEventListener("dispose",E);let at=I.textures,X=I.isWebGLCubeRenderTarget===!0,St=at.length>1;if(St||(K.__webglTexture===void 0&&(K.__webglTexture=n.createTexture()),K.__version=T.version,o.memory.textures++),X){B.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(T.mipmaps&&T.mipmaps.length>0){B.__webglFramebuffer[pt]=[];for(let Ct=0;Ct<T.mipmaps.length;Ct++)B.__webglFramebuffer[pt][Ct]=n.createFramebuffer()}else B.__webglFramebuffer[pt]=n.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){B.__webglFramebuffer=[];for(let pt=0;pt<T.mipmaps.length;pt++)B.__webglFramebuffer[pt]=n.createFramebuffer()}else B.__webglFramebuffer=n.createFramebuffer();if(St)for(let pt=0,Ct=at.length;pt<Ct;pt++){let It=i.get(at[pt]);It.__webglTexture===void 0&&(It.__webglTexture=n.createTexture(),o.memory.textures++)}if(I.samples>0&&ct(I)===!1){B.__webglMultisampledFramebuffer=n.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let pt=0;pt<at.length;pt++){let Ct=at[pt];B.__webglColorRenderbuffer[pt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,B.__webglColorRenderbuffer[pt]);let It=r.convert(Ct.format,Ct.colorSpace),ut=r.convert(Ct.type),bt=M(Ct.internalFormat,It,ut,Ct.colorSpace,I.isXRRenderTarget===!0),Dt=Tt(I);n.renderbufferStorageMultisample(n.RENDERBUFFER,Dt,bt,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pt,n.RENDERBUFFER,B.__webglColorRenderbuffer[pt])}n.bindRenderbuffer(n.RENDERBUFFER,null),I.depthBuffer&&(B.__webglDepthRenderbuffer=n.createRenderbuffer(),At(B.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(X){e.bindTexture(n.TEXTURE_CUBE_MAP,K.__webglTexture),j(n.TEXTURE_CUBE_MAP,T);for(let pt=0;pt<6;pt++)if(T.mipmaps&&T.mipmaps.length>0)for(let Ct=0;Ct<T.mipmaps.length;Ct++)ht(B.__webglFramebuffer[pt][Ct],I,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Ct);else ht(B.__webglFramebuffer[pt],I,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);p(T)&&g(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(St){for(let pt=0,Ct=at.length;pt<Ct;pt++){let It=at[pt],ut=i.get(It),bt=n.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(bt=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(bt,ut.__webglTexture),j(bt,It),ht(B.__webglFramebuffer,I,It,n.COLOR_ATTACHMENT0+pt,bt,0),p(It)&&g(bt)}e.unbindTexture()}else{let pt=n.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(pt=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(pt,K.__webglTexture),j(pt,T),T.mipmaps&&T.mipmaps.length>0)for(let Ct=0;Ct<T.mipmaps.length;Ct++)ht(B.__webglFramebuffer[Ct],I,T,n.COLOR_ATTACHMENT0,pt,Ct);else ht(B.__webglFramebuffer,I,T,n.COLOR_ATTACHMENT0,pt,0);p(T)&&g(pt),e.unbindTexture()}I.depthBuffer&&Et(I)}function Q(I){let T=I.textures;for(let B=0,K=T.length;B<K;B++){let at=T[B];if(p(at)){let X=v(I),St=i.get(at).__webglTexture;e.bindTexture(X,St),g(X),e.unbindTexture()}}}let $=[],tt=[];function st(I){if(I.samples>0){if(ct(I)===!1){let T=I.textures,B=I.width,K=I.height,at=n.COLOR_BUFFER_BIT,X=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,St=i.get(I),pt=T.length>1;if(pt)for(let It=0;It<T.length;It++)e.bindFramebuffer(n.FRAMEBUFFER,St.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+It,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,St.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+It,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,St.__webglMultisampledFramebuffer);let Ct=I.texture.mipmaps;Ct&&Ct.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,St.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let It=0;It<T.length;It++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(at|=n.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(at|=n.STENCIL_BUFFER_BIT)),pt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,St.__webglColorRenderbuffer[It]);let ut=i.get(T[It]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ut,0)}n.blitFramebuffer(0,0,B,K,0,0,B,K,at,n.NEAREST),h===!0&&($.length=0,tt.length=0,$.push(n.COLOR_ATTACHMENT0+It),I.depthBuffer&&I.resolveDepthBuffer===!1&&($.push(X),tt.push(X),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,tt)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,$))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),pt)for(let It=0;It<T.length;It++){e.bindFramebuffer(n.FRAMEBUFFER,St.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+It,n.RENDERBUFFER,St.__webglColorRenderbuffer[It]);let ut=i.get(T[It]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,St.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+It,n.TEXTURE_2D,ut,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,St.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&h){let T=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[T])}}}function Tt(I){return Math.min(s.maxSamples,I.samples)}function ct(I){let T=i.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function _t(I){let T=o.render.frame;l.get(I)!==T&&(l.set(I,T),I.update())}function Vt(I,T){let B=I.colorSpace,K=I.format,at=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||B!==ts&&B!==Fn&&(ce.getTransfer(B)===me?(K!==an||at!==Jn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),T}function Gt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=D,this.resetTextureUnits=R,this.setTexture2D=O,this.setTexture2DArray=U,this.setTexture3D=k,this.setTextureCube=F,this.rebindTextures=J,this.setupRenderTarget=P,this.updateRenderTargetMipmap=Q,this.updateMultisampleRenderTarget=st,this.setupDepthRenderbuffer=Et,this.setupFrameBufferTexture=ht,this.useMultisampledRTT=ct}function Vy(n,t){function e(i,s=Fn){let r,o=ce.getTransfer(s);if(i===Jn)return n.UNSIGNED_BYTE;if(i===qa)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Xa)return n.UNSIGNED_SHORT_5_5_5_1;if(i===ql)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Xl)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Hl)return n.BYTE;if(i===Wl)return n.SHORT;if(i===Js)return n.UNSIGNED_SHORT;if(i===Wa)return n.INT;if(i===Oi)return n.UNSIGNED_INT;if(i===Zn)return n.FLOAT;if(i===Zs)return n.HALF_FLOAT;if(i===Yl)return n.ALPHA;if(i===Jl)return n.RGB;if(i===an)return n.RGBA;if(i===Vs)return n.DEPTH_COMPONENT;if(i===Ks)return n.DEPTH_STENCIL;if(i===Zl)return n.RED;if(i===Ya)return n.RED_INTEGER;if(i===$l)return n.RG;if(i===Ja)return n.RG_INTEGER;if(i===Za)return n.RGBA_INTEGER;if(i===jr||i===Qr||i===to||i===eo)if(o===me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===jr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Qr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===to)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===eo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===jr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Qr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===to)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===eo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===$a||i===Ka||i===ja||i===Qa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===$a)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ka)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ja)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Qa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===tc||i===ec||i===nc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===tc||i===ec)return o===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===nc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===ic||i===sc||i===rc||i===oc||i===ac||i===cc||i===lc||i===hc||i===uc||i===fc||i===dc||i===pc||i===mc||i===gc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===ic)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===sc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===rc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===oc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ac)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===cc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===lc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===hc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===uc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===fc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===dc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===pc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===mc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===gc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===xc||i===yc||i===vc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===xc)return o===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===yc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===vc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===_c||i===bc||i===Mc||i===Sc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===_c)return r.COMPRESSED_RED_RGTC1_EXT;if(i===bc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Mc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Sc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===$s?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var Gy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Hy=`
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

}`,xh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Vr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Ke({vertexShader:Gy,fragmentShader:Hy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Oe(new di(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},yh=class extends ui{constructor(t,e){super();let i=this,s=null,r=1,o=null,a="local-floor",h=1,c=null,l=null,u=null,f=null,d=null,m=null,x=typeof XRWebGLBinding<"u",p=new xh,g={},v=e.getContextAttributes(),M=null,S=null,b=[],y=[],E=new Ht,C=null,w=new Ye;w.viewport=new Ce;let _=new Ye;_.viewport=new Ce;let A=[w,_],R=new La,D=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let it=b[Y];return it===void 0&&(it=new qs,b[Y]=it),it.getTargetRaySpace()},this.getControllerGrip=function(Y){let it=b[Y];return it===void 0&&(it=new qs,b[Y]=it),it.getGripSpace()},this.getHand=function(Y){let it=b[Y];return it===void 0&&(it=new qs,b[Y]=it),it.getHandSpace()};function O(Y){let it=y.indexOf(Y.inputSource);if(it===-1)return;let ht=b[it];ht!==void 0&&(ht.update(Y.inputSource,Y.frame,c||o),ht.dispatchEvent({type:Y.type,data:Y.inputSource}))}function U(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",k);for(let Y=0;Y<b.length;Y++){let it=y[Y];it!==null&&(y[Y]=null,b[Y].disconnect(it))}D=null,N=null,p.reset();for(let Y in g)delete g[Y];t.setRenderTarget(M),d=null,f=null,u=null,s=null,S=null,vt.stop(),i.isPresenting=!1,t.setPixelRatio(C),t.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(M=t.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",U),s.addEventListener("inputsourceschange",k),v.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(E),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let ht=null,At=null,ft=null;v.depth&&(ft=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ht=v.stencil?Ks:Vs,At=v.stencil?$s:Oi);let Et={colorFormat:e.RGBA8,depthFormat:ft,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Et),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),S=new qn(f.textureWidth,f.textureHeight,{format:an,type:Jn,depthTexture:new zr(f.textureWidth,f.textureHeight,At,void 0,void 0,void 0,void 0,void 0,void 0,ht),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let ht={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,ht),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),S=new qn(d.framebufferWidth,d.framebufferHeight,{format:an,type:Jn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(h),c=null,o=await s.requestReferenceSpace(a),vt.setContext(s),vt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function k(Y){for(let it=0;it<Y.removed.length;it++){let ht=Y.removed[it],At=y.indexOf(ht);At>=0&&(y[At]=null,b[At].disconnect(ht))}for(let it=0;it<Y.added.length;it++){let ht=Y.added[it],At=y.indexOf(ht);if(At===-1){for(let Et=0;Et<b.length;Et++)if(Et>=y.length){y.push(ht),At=Et;break}else if(y[Et]===null){y[Et]=ht,At=Et;break}if(At===-1)break}let ft=b[At];ft&&ft.connect(ht)}}let F=new G,V=new G;function q(Y,it,ht){F.setFromMatrixPosition(it.matrixWorld),V.setFromMatrixPosition(ht.matrixWorld);let At=F.distanceTo(V),ft=it.projectionMatrix.elements,Et=ht.projectionMatrix.elements,J=ft[14]/(ft[10]-1),P=ft[14]/(ft[10]+1),Q=(ft[9]+1)/ft[5],$=(ft[9]-1)/ft[5],tt=(ft[8]-1)/ft[0],st=(Et[8]+1)/Et[0],Tt=J*tt,ct=J*st,_t=At/(-tt+st),Vt=_t*-tt;if(it.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Vt),Y.translateZ(_t),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),ft[10]===-1)Y.projectionMatrix.copy(it.projectionMatrix),Y.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let Gt=J+_t,I=P+_t,T=Tt-Vt,B=ct+(At-Vt),K=Q*P/I*Gt,at=$*P/I*Gt;Y.projectionMatrix.makePerspective(T,B,K,at,Gt,I),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function rt(Y,it){it===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(it.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let it=Y.near,ht=Y.far;p.texture!==null&&(p.depthNear>0&&(it=p.depthNear),p.depthFar>0&&(ht=p.depthFar)),R.near=_.near=w.near=it,R.far=_.far=w.far=ht,(D!==R.near||N!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),D=R.near,N=R.far),R.layers.mask=Y.layers.mask|6,w.layers.mask=R.layers.mask&3,_.layers.mask=R.layers.mask&5;let At=Y.parent,ft=R.cameras;rt(R,At);for(let Et=0;Et<ft.length;Et++)rt(ft[Et],At);ft.length===2?q(R,w,_):R.projectionMatrix.copy(w.projectionMatrix),j(Y,R,At)};function j(Y,it,ht){ht===null?Y.matrix.copy(it.matrixWorld):(Y.matrix.copy(ht.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(it.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(it.projectionMatrix),Y.projectionMatrixInverse.copy(it.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=oa*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(f===null&&d===null))return h},this.setFoveation=function(Y){h=Y,f!==null&&(f.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(R)},this.getCameraTexture=function(Y){return g[Y]};let ot=null;function yt(Y,it){if(l=it.getViewerPose(c||o),m=it,l!==null){let ht=l.views;d!==null&&(t.setRenderTargetFramebuffer(S,d.framebuffer),t.setRenderTarget(S));let At=!1;ht.length!==R.cameras.length&&(R.cameras.length=0,At=!0);for(let P=0;P<ht.length;P++){let Q=ht[P],$=null;if(d!==null)$=d.getViewport(Q);else{let st=u.getViewSubImage(f,Q);$=st.viewport,P===0&&(t.setRenderTargetTextures(S,st.colorTexture,st.depthStencilTexture),t.setRenderTarget(S))}let tt=A[P];tt===void 0&&(tt=new Ye,tt.layers.enable(P),tt.viewport=new Ce,A[P]=tt),tt.matrix.fromArray(Q.transform.matrix),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.projectionMatrix.fromArray(Q.projectionMatrix),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert(),tt.viewport.set($.x,$.y,$.width,$.height),P===0&&(R.matrix.copy(tt.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),At===!0&&R.cameras.push(tt)}let ft=s.enabledFeatures;if(ft&&ft.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let P=u.getDepthInformation(ht[0]);P&&P.isValid&&P.texture&&p.init(P,s.renderState)}if(ft&&ft.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let P=0;P<ht.length;P++){let Q=ht[P].camera;if(Q){let $=g[Q];$||($=new Vr,g[Q]=$);let tt=u.getCameraImage(Q);$.sourceTexture=tt}}}}for(let ht=0;ht<b.length;ht++){let At=y[ht],ft=b[ht];At!==null&&ft!==void 0&&ft.update(At,it,c||o)}ot&&ot(Y,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),m=null}let vt=new Ld;vt.setAnimationLoop(yt),this.setAnimationLoop=function(Y){ot=Y},this.dispose=function(){}}},ls=new on,Wy=new Ee;function qy(n,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function i(p,g){g.color.getRGB(p.fogColor.value,th(n)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,v,M,S){g.isMeshBasicMaterial||g.isMeshLambertMaterial?r(p,g):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),l(p,g)):g.isMeshStandardMaterial?(r(p,g),f(p,g),g.isMeshPhysicalMaterial&&d(p,g,S)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),x(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(o(p,g),g.isLineDashedMaterial&&a(p,g)):g.isPointsMaterial?h(p,g,v,M):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===je&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===je&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let v=t.get(g),M=v.envMap,S=v.envMapRotation;M&&(p.envMap.value=M,ls.copy(S),ls.x*=-1,ls.y*=-1,ls.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(ls.y*=-1,ls.z*=-1),p.envMapRotation.value.setFromMatrix4(Wy.makeRotationFromEuler(ls)),p.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function o(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function a(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function h(p,g,v,M){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*v,p.scale.value=M*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function l(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function f(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function d(p,g,v){p.ior.value=g.ior,g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===je&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=v.texture,p.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function x(p,g){let v=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(v.matrixWorld),p.nearDistance.value=v.shadow.camera.near,p.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Xy(n,t,e,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function h(v,M){let S=M.program;i.uniformBlockBinding(v,S)}function c(v,M){let S=s[v.id];S===void 0&&(m(v),S=l(v),s[v.id]=S,v.addEventListener("dispose",p));let b=M.program;i.updateUBOMapping(v,b);let y=t.render.frame;r[v.id]!==y&&(f(v),r[v.id]=y)}function l(v){let M=u();v.__bindingPointIndex=M;let S=n.createBuffer(),b=v.__size,y=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,S),n.bufferData(n.UNIFORM_BUFFER,b,y),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,M,S),S}function u(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let M=s[v.id],S=v.uniforms,b=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,M);for(let y=0,E=S.length;y<E;y++){let C=Array.isArray(S[y])?S[y]:[S[y]];for(let w=0,_=C.length;w<_;w++){let A=C[w];if(d(A,y,w,b)===!0){let R=A.__offset,D=Array.isArray(A.value)?A.value:[A.value],N=0;for(let O=0;O<D.length;O++){let U=D[O],k=x(U);typeof U=="number"||typeof U=="boolean"?(A.__data[0]=U,n.bufferSubData(n.UNIFORM_BUFFER,R+N,A.__data)):U.isMatrix3?(A.__data[0]=U.elements[0],A.__data[1]=U.elements[1],A.__data[2]=U.elements[2],A.__data[3]=0,A.__data[4]=U.elements[3],A.__data[5]=U.elements[4],A.__data[6]=U.elements[5],A.__data[7]=0,A.__data[8]=U.elements[6],A.__data[9]=U.elements[7],A.__data[10]=U.elements[8],A.__data[11]=0):(U.toArray(A.__data,N),N+=k.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,R,A.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(v,M,S,b){let y=v.value,E=M+"_"+S;if(b[E]===void 0)return typeof y=="number"||typeof y=="boolean"?b[E]=y:b[E]=y.clone(),!0;{let C=b[E];if(typeof y=="number"||typeof y=="boolean"){if(C!==y)return b[E]=y,!0}else if(C.equals(y)===!1)return C.copy(y),!0}return!1}function m(v){let M=v.uniforms,S=0,b=16;for(let E=0,C=M.length;E<C;E++){let w=Array.isArray(M[E])?M[E]:[M[E]];for(let _=0,A=w.length;_<A;_++){let R=w[_],D=Array.isArray(R.value)?R.value:[R.value];for(let N=0,O=D.length;N<O;N++){let U=D[N],k=x(U),F=S%b,V=F%k.boundary,q=F+V;S+=V,q!==0&&b-q<k.storage&&(S+=b-q),R.__data=new Float32Array(k.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=S,S+=k.storage}}}let y=S%b;return y>0&&(S+=b-y),v.__size=S,v.__cache={},this}function x(v){let M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=48,M.storage=48):v.isMatrix4?(M.boundary=64,M.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),M}function p(v){let M=v.target;M.removeEventListener("dispose",p);let S=o.indexOf(M.__bindingPointIndex);o.splice(S,1),n.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function g(){for(let v in s)n.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:h,update:c,dispose:g}}var Cc=class{constructor(t={}){let{canvas:e=rd(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:c=!1,powerPreference:l="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=o;let m=new Uint32Array(4),x=new Int32Array(4),p=null,g=null,v=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=mi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let S=this,b=!1;this._outputColorSpace=mn;let y=0,E=0,C=null,w=-1,_=null,A=new Ce,R=new Ce,D=null,N=new ue(0),O=0,U=e.width,k=e.height,F=1,V=null,q=null,rt=new Ce(0,0,U,k),j=new Ce(0,0,U,k),ot=!1,yt=new Br,vt=!1,Y=!1,it=new Ee,ht=new G,At=new Ce,ft={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Et=!1;function J(){return C===null?F:1}let P=i;function Q(L,H){return e.getContext(L,H)}try{let L={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:h,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",xt,!1),e.addEventListener("webglcontextrestored",Ot,!1),e.addEventListener("webglcontextcreationerror",mt,!1),P===null){let H="webgl2";if(P=Q(H,L),P===null)throw Q(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(L){throw console.error("THREE.WebGLRenderer: "+L.message),L}let $,tt,st,Tt,ct,_t,Vt,Gt,I,T,B,K,at,X,St,pt,Ct,It,ut,bt,Dt,Ut,Mt,Wt;function z(){$=new hx(P),$.init(),Ut=new Vy(P,$),tt=new ix(P,$,t,Ut),st=new By(P,$),tt.reversedDepthBuffer&&f&&st.buffers.depth.setReversed(!0),Tt=new dx(P),ct=new Ty,_t=new zy(P,$,st,ct,tt,Ut,Tt),Vt=new rx(S),Gt=new lx(S),I=new vm(P),Mt=new ex(P,I),T=new ux(P,I,Tt,Mt),B=new mx(P,T,I,Tt),ut=new px(P,tt,_t),pt=new sx(ct),K=new Ey(S,Vt,Gt,$,tt,Mt,pt),at=new qy(S,ct),X=new Cy,St=new Ny($),It=new tx(S,Vt,Gt,st,B,d,h),Ct=new Fy(S,B,tt),Wt=new Xy(P,Tt,tt,st),bt=new nx(P,$,Tt),Dt=new fx(P,$,Tt),Tt.programs=K.programs,S.capabilities=tt,S.extensions=$,S.properties=ct,S.renderLists=X,S.shadowMap=Ct,S.state=st,S.info=Tt}z();let dt=new yh(S,P);this.xr=dt,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let L=$.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){let L=$.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return F},this.setPixelRatio=function(L){L!==void 0&&(F=L,this.setSize(U,k,!1))},this.getSize=function(L){return L.set(U,k)},this.setSize=function(L,H,et=!0){if(dt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}U=L,k=H,e.width=Math.floor(L*F),e.height=Math.floor(H*F),et===!0&&(e.style.width=L+"px",e.style.height=H+"px"),this.setViewport(0,0,L,H)},this.getDrawingBufferSize=function(L){return L.set(U*F,k*F).floor()},this.setDrawingBufferSize=function(L,H,et){U=L,k=H,F=et,e.width=Math.floor(L*et),e.height=Math.floor(H*et),this.setViewport(0,0,L,H)},this.getCurrentViewport=function(L){return L.copy(A)},this.getViewport=function(L){return L.copy(rt)},this.setViewport=function(L,H,et,nt){L.isVector4?rt.set(L.x,L.y,L.z,L.w):rt.set(L,H,et,nt),st.viewport(A.copy(rt).multiplyScalar(F).round())},this.getScissor=function(L){return L.copy(j)},this.setScissor=function(L,H,et,nt){L.isVector4?j.set(L.x,L.y,L.z,L.w):j.set(L,H,et,nt),st.scissor(R.copy(j).multiplyScalar(F).round())},this.getScissorTest=function(){return ot},this.setScissorTest=function(L){st.setScissorTest(ot=L)},this.setOpaqueSort=function(L){V=L},this.setTransparentSort=function(L){q=L},this.getClearColor=function(L){return L.copy(It.getClearColor())},this.setClearColor=function(){It.setClearColor(...arguments)},this.getClearAlpha=function(){return It.getClearAlpha()},this.setClearAlpha=function(){It.setClearAlpha(...arguments)},this.clear=function(L=!0,H=!0,et=!0){let nt=0;if(L){let W=!1;if(C!==null){let gt=C.texture.format;W=gt===Za||gt===Ja||gt===Ya}if(W){let gt=C.texture.type,Rt=gt===Jn||gt===Oi||gt===Js||gt===$s||gt===qa||gt===Xa,Ft=It.getClearColor(),Lt=It.getClearAlpha(),$t=Ft.r,Kt=Ft.g,qt=Ft.b;Rt?(m[0]=$t,m[1]=Kt,m[2]=qt,m[3]=Lt,P.clearBufferuiv(P.COLOR,0,m)):(x[0]=$t,x[1]=Kt,x[2]=qt,x[3]=Lt,P.clearBufferiv(P.COLOR,0,x))}else nt|=P.COLOR_BUFFER_BIT}H&&(nt|=P.DEPTH_BUFFER_BIT),et&&(nt|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(nt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",xt,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),It.dispose(),X.dispose(),St.dispose(),ct.dispose(),Vt.dispose(),Gt.dispose(),B.dispose(),Mt.dispose(),Wt.dispose(),K.dispose(),dt.dispose(),dt.removeEventListener("sessionstart",Bn),dt.removeEventListener("sessionend",Uh),Fi.stop()};function xt(L){L.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function Ot(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let L=Tt.autoReset,H=Ct.enabled,et=Ct.autoUpdate,nt=Ct.needsUpdate,W=Ct.type;z(),Tt.autoReset=L,Ct.enabled=H,Ct.autoUpdate=et,Ct.needsUpdate=nt,Ct.type=W}function mt(L){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function lt(L){let H=L.target;H.removeEventListener("dispose",lt),kt(H)}function kt(L){te(L),ct.remove(L)}function te(L){let H=ct.get(L).programs;H!==void 0&&(H.forEach(function(et){K.releaseProgram(et)}),L.isShaderMaterial&&K.releaseShaderCache(L))}this.renderBufferDirect=function(L,H,et,nt,W,gt){H===null&&(H=ft);let Rt=W.isMesh&&W.matrixWorld.determinant()<0,Ft=yp(L,H,et,nt,W);st.setMaterial(nt,Rt);let Lt=et.index,$t=1;if(nt.wireframe===!0){if(Lt=T.getWireframeAttribute(et),Lt===void 0)return;$t=2}let Kt=et.drawRange,qt=et.attributes.position,oe=Kt.start*$t,ge=(Kt.start+Kt.count)*$t;gt!==null&&(oe=Math.max(oe,gt.start*$t),ge=Math.min(ge,(gt.start+gt.count)*$t)),Lt!==null?(oe=Math.max(oe,0),ge=Math.min(ge,Lt.count)):qt!=null&&(oe=Math.max(oe,0),ge=Math.min(ge,qt.count));let Ae=ge-oe;if(Ae<0||Ae===1/0)return;Mt.setup(W,nt,Ft,et,Lt);let _e,xe=bt;if(Lt!==null&&(_e=I.get(Lt),xe=Dt,xe.setIndex(_e)),W.isMesh)nt.wireframe===!0?(st.setLineWidth(nt.wireframeLinewidth*J()),xe.setMode(P.LINES)):xe.setMode(P.TRIANGLES);else if(W.isLine){let Yt=nt.linewidth;Yt===void 0&&(Yt=1),st.setLineWidth(Yt*J()),W.isLineSegments?xe.setMode(P.LINES):W.isLineLoop?xe.setMode(P.LINE_LOOP):xe.setMode(P.LINE_STRIP)}else W.isPoints?xe.setMode(P.POINTS):W.isSprite&&xe.setMode(P.TRIANGLES);if(W.isBatchedMesh)if(W._multiDrawInstances!==null)Hs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),xe.renderMultiDrawInstances(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount,W._multiDrawInstances);else if($.get("WEBGL_multi_draw"))xe.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let Yt=W._multiDrawStarts,Se=W._multiDrawCounts,le=W._multiDrawCount,ln=Lt?I.get(Lt).bytesPerElement:1,gs=ct.get(nt).currentProgram.getUniforms();for(let hn=0;hn<le;hn++)gs.setValue(P,"_gl_DrawID",hn),xe.render(Yt[hn]/ln,Se[hn])}else if(W.isInstancedMesh)xe.renderInstances(oe,Ae,W.count);else if(et.isInstancedBufferGeometry){let Yt=et._maxInstanceCount!==void 0?et._maxInstanceCount:1/0,Se=Math.min(et.instanceCount,Yt);xe.renderInstances(oe,Ae,Se)}else xe.render(oe,Ae)};function ve(L,H,et){L.transparent===!0&&L.side===An&&L.forceSinglePass===!1?(L.side=je,L.needsUpdate=!0,po(L,H,et),L.side=hi,L.needsUpdate=!0,po(L,H,et),L.side=An):po(L,H,et)}this.compile=function(L,H,et=null){et===null&&(et=L),g=St.get(et),g.init(H),M.push(g),et.traverseVisible(function(W){W.isLight&&W.layers.test(H.layers)&&(g.pushLight(W),W.castShadow&&g.pushShadow(W))}),L!==et&&L.traverseVisible(function(W){W.isLight&&W.layers.test(H.layers)&&(g.pushLight(W),W.castShadow&&g.pushShadow(W))}),g.setupLights();let nt=new Set;return L.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let gt=W.material;if(gt)if(Array.isArray(gt))for(let Rt=0;Rt<gt.length;Rt++){let Ft=gt[Rt];ve(Ft,et,W),nt.add(Ft)}else ve(gt,et,W),nt.add(gt)}),g=M.pop(),nt},this.compileAsync=function(L,H,et=null){let nt=this.compile(L,H,et);return new Promise(W=>{function gt(){if(nt.forEach(function(Rt){ct.get(Rt).currentProgram.isReady()&&nt.delete(Rt)}),nt.size===0){W(L);return}setTimeout(gt,10)}$.get("KHR_parallel_shader_compile")!==null?gt():setTimeout(gt,10)})};let pe=null;function jn(L){pe&&pe(L)}function Bn(){Fi.stop()}function Uh(){Fi.start()}let Fi=new Ld;Fi.setAnimationLoop(jn),typeof self<"u"&&Fi.setContext(self),this.setAnimationLoop=function(L){pe=L,dt.setAnimationLoop(L),L===null?Fi.stop():Fi.start()},dt.addEventListener("sessionstart",Bn),dt.addEventListener("sessionend",Uh),this.render=function(L,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;if(L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),dt.enabled===!0&&dt.isPresenting===!0&&(dt.cameraAutoUpdate===!0&&dt.updateCamera(H),H=dt.getCamera()),L.isScene===!0&&L.onBeforeRender(S,L,H,C),g=St.get(L,M.length),g.init(H),M.push(g),it.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),yt.setFromProjectionMatrix(it,On,H.reversedDepth),Y=this.localClippingEnabled,vt=pt.init(this.clippingPlanes,Y),p=X.get(L,v.length),p.init(),v.push(p),dt.enabled===!0&&dt.isPresenting===!0){let gt=S.xr.getDepthSensingMesh();gt!==null&&Uc(gt,H,-1/0,S.sortObjects)}Uc(L,H,0,S.sortObjects),p.finish(),S.sortObjects===!0&&p.sort(V,q),Et=dt.enabled===!1||dt.isPresenting===!1||dt.hasDepthSensing()===!1,Et&&It.addToRenderList(p,L),this.info.render.frame++,vt===!0&&pt.beginShadows();let et=g.state.shadowsArray;Ct.render(et,L,H),vt===!0&&pt.endShadows(),this.info.autoReset===!0&&this.info.reset();let nt=p.opaque,W=p.transmissive;if(g.setupLights(),H.isArrayCamera){let gt=H.cameras;if(W.length>0)for(let Rt=0,Ft=gt.length;Rt<Ft;Rt++){let Lt=gt[Rt];Fh(nt,W,L,Lt)}Et&&It.render(L);for(let Rt=0,Ft=gt.length;Rt<Ft;Rt++){let Lt=gt[Rt];Oh(p,L,Lt,Lt.viewport)}}else W.length>0&&Fh(nt,W,L,H),Et&&It.render(L),Oh(p,L,H);C!==null&&E===0&&(_t.updateMultisampleRenderTarget(C),_t.updateRenderTargetMipmap(C)),L.isScene===!0&&L.onAfterRender(S,L,H),Mt.resetDefaultState(),w=-1,_=null,M.pop(),M.length>0?(g=M[M.length-1],vt===!0&&pt.setGlobalState(S.clippingPlanes,g.state.camera)):g=null,v.pop(),v.length>0?p=v[v.length-1]:p=null};function Uc(L,H,et,nt){if(L.visible===!1)return;if(L.layers.test(H.layers)){if(L.isGroup)et=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(H);else if(L.isLight)g.pushLight(L),L.castShadow&&g.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||yt.intersectsSprite(L)){nt&&At.setFromMatrixPosition(L.matrixWorld).applyMatrix4(it);let Rt=B.update(L),Ft=L.material;Ft.visible&&p.push(L,Rt,Ft,et,At.z,null)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||yt.intersectsObject(L))){let Rt=B.update(L),Ft=L.material;if(nt&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),At.copy(L.boundingSphere.center)):(Rt.boundingSphere===null&&Rt.computeBoundingSphere(),At.copy(Rt.boundingSphere.center)),At.applyMatrix4(L.matrixWorld).applyMatrix4(it)),Array.isArray(Ft)){let Lt=Rt.groups;for(let $t=0,Kt=Lt.length;$t<Kt;$t++){let qt=Lt[$t],oe=Ft[qt.materialIndex];oe&&oe.visible&&p.push(L,Rt,oe,et,At.z,qt)}}else Ft.visible&&p.push(L,Rt,Ft,et,At.z,null)}}let gt=L.children;for(let Rt=0,Ft=gt.length;Rt<Ft;Rt++)Uc(gt[Rt],H,et,nt)}function Oh(L,H,et,nt){let W=L.opaque,gt=L.transmissive,Rt=L.transparent;g.setupLightsView(et),vt===!0&&pt.setGlobalState(S.clippingPlanes,et),nt&&st.viewport(A.copy(nt)),W.length>0&&fo(W,H,et),gt.length>0&&fo(gt,H,et),Rt.length>0&&fo(Rt,H,et),st.buffers.depth.setTest(!0),st.buffers.depth.setMask(!0),st.buffers.color.setMask(!0),st.setPolygonOffset(!1)}function Fh(L,H,et,nt){if((et.isScene===!0?et.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[nt.id]===void 0&&(g.state.transmissionRenderTarget[nt.id]=new qn(1,1,{generateMipmaps:!0,type:$.has("EXT_color_buffer_half_float")||$.has("EXT_color_buffer_float")?Zs:Jn,minFilter:Yn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ce.workingColorSpace}));let gt=g.state.transmissionRenderTarget[nt.id],Rt=nt.viewport||A;gt.setSize(Rt.z*S.transmissionResolutionScale,Rt.w*S.transmissionResolutionScale);let Ft=S.getRenderTarget(),Lt=S.getActiveCubeFace(),$t=S.getActiveMipmapLevel();S.setRenderTarget(gt),S.getClearColor(N),O=S.getClearAlpha(),O<1&&S.setClearColor(16777215,.5),S.clear(),Et&&It.render(et);let Kt=S.toneMapping;S.toneMapping=mi;let qt=nt.viewport;if(nt.viewport!==void 0&&(nt.viewport=void 0),g.setupLightsView(nt),vt===!0&&pt.setGlobalState(S.clippingPlanes,nt),fo(L,et,nt),_t.updateMultisampleRenderTarget(gt),_t.updateRenderTargetMipmap(gt),$.has("WEBGL_multisampled_render_to_texture")===!1){let oe=!1;for(let ge=0,Ae=H.length;ge<Ae;ge++){let _e=H[ge],xe=_e.object,Yt=_e.geometry,Se=_e.material,le=_e.group;if(Se.side===An&&xe.layers.test(nt.layers)){let ln=Se.side;Se.side=je,Se.needsUpdate=!0,kh(xe,et,nt,Yt,Se,le),Se.side=ln,Se.needsUpdate=!0,oe=!0}}oe===!0&&(_t.updateMultisampleRenderTarget(gt),_t.updateRenderTargetMipmap(gt))}S.setRenderTarget(Ft,Lt,$t),S.setClearColor(N,O),qt!==void 0&&(nt.viewport=qt),S.toneMapping=Kt}function fo(L,H,et){let nt=H.isScene===!0?H.overrideMaterial:null;for(let W=0,gt=L.length;W<gt;W++){let Rt=L[W],Ft=Rt.object,Lt=Rt.geometry,$t=Rt.group,Kt=Rt.material;Kt.allowOverride===!0&&nt!==null&&(Kt=nt),Ft.layers.test(et.layers)&&kh(Ft,H,et,Lt,Kt,$t)}}function kh(L,H,et,nt,W,gt){L.onBeforeRender(S,H,et,nt,W,gt),L.modelViewMatrix.multiplyMatrices(et.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),W.onBeforeRender(S,H,et,nt,L,gt),W.transparent===!0&&W.side===An&&W.forceSinglePass===!1?(W.side=je,W.needsUpdate=!0,S.renderBufferDirect(et,H,nt,W,L,gt),W.side=hi,W.needsUpdate=!0,S.renderBufferDirect(et,H,nt,W,L,gt),W.side=An):S.renderBufferDirect(et,H,nt,W,L,gt),L.onAfterRender(S,H,et,nt,W,gt)}function po(L,H,et){H.isScene!==!0&&(H=ft);let nt=ct.get(L),W=g.state.lights,gt=g.state.shadowsArray,Rt=W.state.version,Ft=K.getParameters(L,W.state,gt,H,et),Lt=K.getProgramCacheKey(Ft),$t=nt.programs;nt.environment=L.isMeshStandardMaterial?H.environment:null,nt.fog=H.fog,nt.envMap=(L.isMeshStandardMaterial?Gt:Vt).get(L.envMap||nt.environment),nt.envMapRotation=nt.environment!==null&&L.envMap===null?H.environmentRotation:L.envMapRotation,$t===void 0&&(L.addEventListener("dispose",lt),$t=new Map,nt.programs=$t);let Kt=$t.get(Lt);if(Kt!==void 0){if(nt.currentProgram===Kt&&nt.lightsStateVersion===Rt)return zh(L,Ft),Kt}else Ft.uniforms=K.getUniforms(L),L.onBeforeCompile(Ft,S),Kt=K.acquireProgram(Ft,Lt),$t.set(Lt,Kt),nt.uniforms=Ft.uniforms;let qt=nt.uniforms;return(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)&&(qt.clippingPlanes=pt.uniform),zh(L,Ft),nt.needsLights=_p(L),nt.lightsStateVersion=Rt,nt.needsLights&&(qt.ambientLightColor.value=W.state.ambient,qt.lightProbe.value=W.state.probe,qt.directionalLights.value=W.state.directional,qt.directionalLightShadows.value=W.state.directionalShadow,qt.spotLights.value=W.state.spot,qt.spotLightShadows.value=W.state.spotShadow,qt.rectAreaLights.value=W.state.rectArea,qt.ltc_1.value=W.state.rectAreaLTC1,qt.ltc_2.value=W.state.rectAreaLTC2,qt.pointLights.value=W.state.point,qt.pointLightShadows.value=W.state.pointShadow,qt.hemisphereLights.value=W.state.hemi,qt.directionalShadowMap.value=W.state.directionalShadowMap,qt.directionalShadowMatrix.value=W.state.directionalShadowMatrix,qt.spotShadowMap.value=W.state.spotShadowMap,qt.spotLightMatrix.value=W.state.spotLightMatrix,qt.spotLightMap.value=W.state.spotLightMap,qt.pointShadowMap.value=W.state.pointShadowMap,qt.pointShadowMatrix.value=W.state.pointShadowMatrix),nt.currentProgram=Kt,nt.uniformsList=null,Kt}function Bh(L){if(L.uniformsList===null){let H=L.currentProgram.getUniforms();L.uniformsList=tr.seqWithValue(H.seq,L.uniforms)}return L.uniformsList}function zh(L,H){let et=ct.get(L);et.outputColorSpace=H.outputColorSpace,et.batching=H.batching,et.batchingColor=H.batchingColor,et.instancing=H.instancing,et.instancingColor=H.instancingColor,et.instancingMorph=H.instancingMorph,et.skinning=H.skinning,et.morphTargets=H.morphTargets,et.morphNormals=H.morphNormals,et.morphColors=H.morphColors,et.morphTargetsCount=H.morphTargetsCount,et.numClippingPlanes=H.numClippingPlanes,et.numIntersection=H.numClipIntersection,et.vertexAlphas=H.vertexAlphas,et.vertexTangents=H.vertexTangents,et.toneMapping=H.toneMapping}function yp(L,H,et,nt,W){H.isScene!==!0&&(H=ft),_t.resetTextureUnits();let gt=H.fog,Rt=nt.isMeshStandardMaterial?H.environment:null,Ft=C===null?S.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:ts,Lt=(nt.isMeshStandardMaterial?Gt:Vt).get(nt.envMap||Rt),$t=nt.vertexColors===!0&&!!et.attributes.color&&et.attributes.color.itemSize===4,Kt=!!et.attributes.tangent&&(!!nt.normalMap||nt.anisotropy>0),qt=!!et.morphAttributes.position,oe=!!et.morphAttributes.normal,ge=!!et.morphAttributes.color,Ae=mi;nt.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Ae=S.toneMapping);let _e=et.morphAttributes.position||et.morphAttributes.normal||et.morphAttributes.color,xe=_e!==void 0?_e.length:0,Yt=ct.get(nt),Se=g.state.lights;if(vt===!0&&(Y===!0||L!==_)){let Ze=L===_&&nt.id===w;pt.setState(nt,L,Ze)}let le=!1;nt.version===Yt.__version?(Yt.needsLights&&Yt.lightsStateVersion!==Se.state.version||Yt.outputColorSpace!==Ft||W.isBatchedMesh&&Yt.batching===!1||!W.isBatchedMesh&&Yt.batching===!0||W.isBatchedMesh&&Yt.batchingColor===!0&&W.colorTexture===null||W.isBatchedMesh&&Yt.batchingColor===!1&&W.colorTexture!==null||W.isInstancedMesh&&Yt.instancing===!1||!W.isInstancedMesh&&Yt.instancing===!0||W.isSkinnedMesh&&Yt.skinning===!1||!W.isSkinnedMesh&&Yt.skinning===!0||W.isInstancedMesh&&Yt.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Yt.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Yt.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Yt.instancingMorph===!1&&W.morphTexture!==null||Yt.envMap!==Lt||nt.fog===!0&&Yt.fog!==gt||Yt.numClippingPlanes!==void 0&&(Yt.numClippingPlanes!==pt.numPlanes||Yt.numIntersection!==pt.numIntersection)||Yt.vertexAlphas!==$t||Yt.vertexTangents!==Kt||Yt.morphTargets!==qt||Yt.morphNormals!==oe||Yt.morphColors!==ge||Yt.toneMapping!==Ae||Yt.morphTargetsCount!==xe)&&(le=!0):(le=!0,Yt.__version=nt.version);let ln=Yt.currentProgram;le===!0&&(ln=po(nt,H,W));let gs=!1,hn=!1,nr=!1,we=ln.getUniforms(),_n=Yt.uniforms;if(st.useProgram(ln.program)&&(gs=!0,hn=!0,nr=!0),nt.id!==w&&(w=nt.id,hn=!0),gs||_!==L){st.buffers.depth.getReversed()&&L.reversedDepth!==!0&&(L._reversedDepth=!0,L.updateProjectionMatrix()),we.setValue(P,"projectionMatrix",L.projectionMatrix),we.setValue(P,"viewMatrix",L.matrixWorldInverse);let Qe=we.map.cameraPosition;Qe!==void 0&&Qe.setValue(P,ht.setFromMatrixPosition(L.matrixWorld)),tt.logarithmicDepthBuffer&&we.setValue(P,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2)),(nt.isMeshPhongMaterial||nt.isMeshToonMaterial||nt.isMeshLambertMaterial||nt.isMeshBasicMaterial||nt.isMeshStandardMaterial||nt.isShaderMaterial)&&we.setValue(P,"isOrthographic",L.isOrthographicCamera===!0),_!==L&&(_=L,hn=!0,nr=!0)}if(W.isSkinnedMesh){we.setOptional(P,W,"bindMatrix"),we.setOptional(P,W,"bindMatrixInverse");let Ze=W.skeleton;Ze&&(Ze.boneTexture===null&&Ze.computeBoneTexture(),we.setValue(P,"boneTexture",Ze.boneTexture,_t))}W.isBatchedMesh&&(we.setOptional(P,W,"batchingTexture"),we.setValue(P,"batchingTexture",W._matricesTexture,_t),we.setOptional(P,W,"batchingIdTexture"),we.setValue(P,"batchingIdTexture",W._indirectTexture,_t),we.setOptional(P,W,"batchingColorTexture"),W._colorsTexture!==null&&we.setValue(P,"batchingColorTexture",W._colorsTexture,_t));let bn=et.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&ut.update(W,et,ln),(hn||Yt.receiveShadow!==W.receiveShadow)&&(Yt.receiveShadow=W.receiveShadow,we.setValue(P,"receiveShadow",W.receiveShadow)),nt.isMeshGouraudMaterial&&nt.envMap!==null&&(_n.envMap.value=Lt,_n.flipEnvMap.value=Lt.isCubeTexture&&Lt.isRenderTargetTexture===!1?-1:1),nt.isMeshStandardMaterial&&nt.envMap===null&&H.environment!==null&&(_n.envMapIntensity.value=H.environmentIntensity),hn&&(we.setValue(P,"toneMappingExposure",S.toneMappingExposure),Yt.needsLights&&vp(_n,nr),gt&&nt.fog===!0&&at.refreshFogUniforms(_n,gt),at.refreshMaterialUniforms(_n,nt,F,k,g.state.transmissionRenderTarget[L.id]),tr.upload(P,Bh(Yt),_n,_t)),nt.isShaderMaterial&&nt.uniformsNeedUpdate===!0&&(tr.upload(P,Bh(Yt),_n,_t),nt.uniformsNeedUpdate=!1),nt.isSpriteMaterial&&we.setValue(P,"center",W.center),we.setValue(P,"modelViewMatrix",W.modelViewMatrix),we.setValue(P,"normalMatrix",W.normalMatrix),we.setValue(P,"modelMatrix",W.matrixWorld),nt.isShaderMaterial||nt.isRawShaderMaterial){let Ze=nt.uniformsGroups;for(let Qe=0,Oc=Ze.length;Qe<Oc;Qe++){let ki=Ze[Qe];Wt.update(ki,ln),Wt.bind(ki,ln)}}return ln}function vp(L,H){L.ambientLightColor.needsUpdate=H,L.lightProbe.needsUpdate=H,L.directionalLights.needsUpdate=H,L.directionalLightShadows.needsUpdate=H,L.pointLights.needsUpdate=H,L.pointLightShadows.needsUpdate=H,L.spotLights.needsUpdate=H,L.spotLightShadows.needsUpdate=H,L.rectAreaLights.needsUpdate=H,L.hemisphereLights.needsUpdate=H}function _p(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return y},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(L,H,et){let nt=ct.get(L);nt.__autoAllocateDepthBuffer=L.resolveDepthBuffer===!1,nt.__autoAllocateDepthBuffer===!1&&(nt.__useRenderToTexture=!1),ct.get(L.texture).__webglTexture=H,ct.get(L.depthTexture).__webglTexture=nt.__autoAllocateDepthBuffer?void 0:et,nt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(L,H){let et=ct.get(L);et.__webglFramebuffer=H,et.__useDefaultFramebuffer=H===void 0};let bp=P.createFramebuffer();this.setRenderTarget=function(L,H=0,et=0){C=L,y=H,E=et;let nt=!0,W=null,gt=!1,Rt=!1;if(L){let Lt=ct.get(L);if(Lt.__useDefaultFramebuffer!==void 0)st.bindFramebuffer(P.FRAMEBUFFER,null),nt=!1;else if(Lt.__webglFramebuffer===void 0)_t.setupRenderTarget(L);else if(Lt.__hasExternalTextures)_t.rebindTextures(L,ct.get(L.texture).__webglTexture,ct.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){let qt=L.depthTexture;if(Lt.__boundDepthTexture!==qt){if(qt!==null&&ct.has(qt)&&(L.width!==qt.image.width||L.height!==qt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");_t.setupDepthRenderbuffer(L)}}let $t=L.texture;($t.isData3DTexture||$t.isDataArrayTexture||$t.isCompressedArrayTexture)&&(Rt=!0);let Kt=ct.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Array.isArray(Kt[H])?W=Kt[H][et]:W=Kt[H],gt=!0):L.samples>0&&_t.useMultisampledRTT(L)===!1?W=ct.get(L).__webglMultisampledFramebuffer:Array.isArray(Kt)?W=Kt[et]:W=Kt,A.copy(L.viewport),R.copy(L.scissor),D=L.scissorTest}else A.copy(rt).multiplyScalar(F).floor(),R.copy(j).multiplyScalar(F).floor(),D=ot;if(et!==0&&(W=bp),st.bindFramebuffer(P.FRAMEBUFFER,W)&&nt&&st.drawBuffers(L,W),st.viewport(A),st.scissor(R),st.setScissorTest(D),gt){let Lt=ct.get(L.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+H,Lt.__webglTexture,et)}else if(Rt){let Lt=H;for(let $t=0;$t<L.textures.length;$t++){let Kt=ct.get(L.textures[$t]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+$t,Kt.__webglTexture,et,Lt)}}else if(L!==null&&et!==0){let Lt=ct.get(L.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Lt.__webglTexture,et)}w=-1},this.readRenderTargetPixels=function(L,H,et,nt,W,gt,Rt,Ft=0){if(!(L&&L.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Lt=ct.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Rt!==void 0&&(Lt=Lt[Rt]),Lt){st.bindFramebuffer(P.FRAMEBUFFER,Lt);try{let $t=L.textures[Ft],Kt=$t.format,qt=$t.type;if(!tt.textureFormatReadable(Kt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!tt.textureTypeReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=L.width-nt&&et>=0&&et<=L.height-W&&(L.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+Ft),P.readPixels(H,et,nt,W,Ut.convert(Kt),Ut.convert(qt),gt))}finally{let $t=C!==null?ct.get(C).__webglFramebuffer:null;st.bindFramebuffer(P.FRAMEBUFFER,$t)}}},this.readRenderTargetPixelsAsync=async function(L,H,et,nt,W,gt,Rt,Ft=0){if(!(L&&L.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Lt=ct.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Rt!==void 0&&(Lt=Lt[Rt]),Lt)if(H>=0&&H<=L.width-nt&&et>=0&&et<=L.height-W){st.bindFramebuffer(P.FRAMEBUFFER,Lt);let $t=L.textures[Ft],Kt=$t.format,qt=$t.type;if(!tt.textureFormatReadable(Kt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!tt.textureTypeReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let oe=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,oe),P.bufferData(P.PIXEL_PACK_BUFFER,gt.byteLength,P.STREAM_READ),L.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+Ft),P.readPixels(H,et,nt,W,Ut.convert(Kt),Ut.convert(qt),0);let ge=C!==null?ct.get(C).__webglFramebuffer:null;st.bindFramebuffer(P.FRAMEBUFFER,ge);let Ae=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await od(P,Ae,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,oe),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,gt),P.deleteBuffer(oe),P.deleteSync(Ae),gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(L,H=null,et=0){let nt=Math.pow(2,-et),W=Math.floor(L.image.width*nt),gt=Math.floor(L.image.height*nt),Rt=H!==null?H.x:0,Ft=H!==null?H.y:0;_t.setTexture2D(L,0),P.copyTexSubImage2D(P.TEXTURE_2D,et,0,0,Rt,Ft,W,gt),st.unbindTexture()};let Mp=P.createFramebuffer(),Sp=P.createFramebuffer();this.copyTextureToTexture=function(L,H,et=null,nt=null,W=0,gt=null){gt===null&&(W!==0?(Hs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),gt=W,W=0):gt=0);let Rt,Ft,Lt,$t,Kt,qt,oe,ge,Ae,_e=L.isCompressedTexture?L.mipmaps[gt]:L.image;if(et!==null)Rt=et.max.x-et.min.x,Ft=et.max.y-et.min.y,Lt=et.isBox3?et.max.z-et.min.z:1,$t=et.min.x,Kt=et.min.y,qt=et.isBox3?et.min.z:0;else{let bn=Math.pow(2,-W);Rt=Math.floor(_e.width*bn),Ft=Math.floor(_e.height*bn),L.isDataArrayTexture?Lt=_e.depth:L.isData3DTexture?Lt=Math.floor(_e.depth*bn):Lt=1,$t=0,Kt=0,qt=0}nt!==null?(oe=nt.x,ge=nt.y,Ae=nt.z):(oe=0,ge=0,Ae=0);let xe=Ut.convert(H.format),Yt=Ut.convert(H.type),Se;H.isData3DTexture?(_t.setTexture3D(H,0),Se=P.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(_t.setTexture2DArray(H,0),Se=P.TEXTURE_2D_ARRAY):(_t.setTexture2D(H,0),Se=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,H.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,H.unpackAlignment);let le=P.getParameter(P.UNPACK_ROW_LENGTH),ln=P.getParameter(P.UNPACK_IMAGE_HEIGHT),gs=P.getParameter(P.UNPACK_SKIP_PIXELS),hn=P.getParameter(P.UNPACK_SKIP_ROWS),nr=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,_e.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,_e.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,$t),P.pixelStorei(P.UNPACK_SKIP_ROWS,Kt),P.pixelStorei(P.UNPACK_SKIP_IMAGES,qt);let we=L.isDataArrayTexture||L.isData3DTexture,_n=H.isDataArrayTexture||H.isData3DTexture;if(L.isDepthTexture){let bn=ct.get(L),Ze=ct.get(H),Qe=ct.get(bn.__renderTarget),Oc=ct.get(Ze.__renderTarget);st.bindFramebuffer(P.READ_FRAMEBUFFER,Qe.__webglFramebuffer),st.bindFramebuffer(P.DRAW_FRAMEBUFFER,Oc.__webglFramebuffer);for(let ki=0;ki<Lt;ki++)we&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,ct.get(L).__webglTexture,W,qt+ki),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,ct.get(H).__webglTexture,gt,Ae+ki)),P.blitFramebuffer($t,Kt,Rt,Ft,oe,ge,Rt,Ft,P.DEPTH_BUFFER_BIT,P.NEAREST);st.bindFramebuffer(P.READ_FRAMEBUFFER,null),st.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(W!==0||L.isRenderTargetTexture||ct.has(L)){let bn=ct.get(L),Ze=ct.get(H);st.bindFramebuffer(P.READ_FRAMEBUFFER,Mp),st.bindFramebuffer(P.DRAW_FRAMEBUFFER,Sp);for(let Qe=0;Qe<Lt;Qe++)we?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,bn.__webglTexture,W,qt+Qe):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,bn.__webglTexture,W),_n?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Ze.__webglTexture,gt,Ae+Qe):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Ze.__webglTexture,gt),W!==0?P.blitFramebuffer($t,Kt,Rt,Ft,oe,ge,Rt,Ft,P.COLOR_BUFFER_BIT,P.NEAREST):_n?P.copyTexSubImage3D(Se,gt,oe,ge,Ae+Qe,$t,Kt,Rt,Ft):P.copyTexSubImage2D(Se,gt,oe,ge,$t,Kt,Rt,Ft);st.bindFramebuffer(P.READ_FRAMEBUFFER,null),st.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else _n?L.isDataTexture||L.isData3DTexture?P.texSubImage3D(Se,gt,oe,ge,Ae,Rt,Ft,Lt,xe,Yt,_e.data):H.isCompressedArrayTexture?P.compressedTexSubImage3D(Se,gt,oe,ge,Ae,Rt,Ft,Lt,xe,_e.data):P.texSubImage3D(Se,gt,oe,ge,Ae,Rt,Ft,Lt,xe,Yt,_e):L.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,gt,oe,ge,Rt,Ft,xe,Yt,_e.data):L.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,gt,oe,ge,_e.width,_e.height,xe,_e.data):P.texSubImage2D(P.TEXTURE_2D,gt,oe,ge,Rt,Ft,xe,Yt,_e);P.pixelStorei(P.UNPACK_ROW_LENGTH,le),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,ln),P.pixelStorei(P.UNPACK_SKIP_PIXELS,gs),P.pixelStorei(P.UNPACK_SKIP_ROWS,hn),P.pixelStorei(P.UNPACK_SKIP_IMAGES,nr),gt===0&&H.generateMipmaps&&P.generateMipmap(Se),st.unbindTexture()},this.initRenderTarget=function(L){ct.get(L).__webglFramebuffer===void 0&&_t.setupRenderTarget(L)},this.initTexture=function(L){L.isCubeTexture?_t.setTextureCube(L,0):L.isData3DTexture?_t.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?_t.setTexture2DArray(L,0):_t.setTexture2D(L,0),st.unbindTexture()},this.resetState=function(){y=0,E=0,C=null,st.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return On}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=ce._getUnpackColorSpace()}};var Bt=(n=0,t=0,e=0)=>new G(n,t,e),re=2*Math.PI,Mh=n=>typeof n=="number"?n:parseInt(n.replace("#",""),16);function Te(n){let t=Mh(n);return Bt((t>>16&255)/255,(t>>8&255)/255,(t&255)/255)}function Zt(n,t){let e=Mh(n);return Jt((e>>16&255)*t,0,255)<<16|Jt((e>>8&255)*t,0,255)<<8|Jt((e&255)*t,0,255)}function Fe(n,t,e){let i=Te(n).lerp(Te(t),Jt(e,0,1)).multiplyScalar(255);return i.x<<16|i.y<<8|i.z}var Yy=new Li,Jy=new qr(1,14,10),_h=new Map,Zy=new Wr(1,0),$y=Bt(0,1,0),fs=Bt(),Ic=Bt(),bh=new Ee,Pc=new En,kd=new Qt,Pt=class{constructor(){xs(this,"positions",[]);xs(this,"colors",[]);xs(this,"indices",[]);xs(this,"uvs",[]);xs(this,"normals",[])}get count(){return this.positions.length/3}point(t,e,i,s,r=0,o=0,a=0,h=1,c=0){let l=Mh(s);this.positions.push(t,e,i),this.colors.push(l>>16&255,l>>8&255,l&255),this.normals.push(a,h,c),this.uvs.push(r,o)}quad(t,e,i,s){this.indices.push(t,e,i,i,s,t)}face(t,e,i=!1){let s=this.count,r=t.map(a=>Bt(...a)),o=r[1].clone().sub(r[0]).cross(r[2].clone().sub(r[0])).normalize();i&&o.negate();for(let a=0;a<t.length;a++)this.point(...t[a],Array.isArray(e)?e[a]:e,a===1||a===2?1:0,a>1?1:0,o.x,o.y,o.z);for(let a=1;a<t.length-1;a++)this.indices.push(s,s+a,s+a+1)}add(t,e,i,s,r){let o=this.count,{position:a,normal:h,uv:c}=t.attributes;Array.isArray(r)?Pc.setFromEuler(new on(...r)):r?Pc.copy(r):Pc.identity(),bh.compose(Bt(...e),Pc,Bt(...i)),kd.getNormalMatrix(bh);for(let l=0;l<a.count;l++){fs.fromBufferAttribute(a,l).applyMatrix4(bh),Ic.fromBufferAttribute(h,l).applyMatrix3(kd).normalize();let u=typeof s=="function"?s(fs.x,fs.y,fs.z,l):s;this.point(fs.x,fs.y,fs.z,u,c?.getX(l)??0,c?.getY(l)??0,Ic.x,Ic.y,Ic.z)}if(t.index)for(let l of t.index.array)this.indices.push(o+l);else for(let l=0;l<a.count;l++)this.indices.push(o+l)}box(t,e,i,s){this.add(Yy,t,e,i,s)}ball(t,e,i,s){this.add(Jy,t,e,i,s)}rock(t,e,i,s){this.add(Zy,t,e,i,s)}rod(t,e,i,s,r,o=8){let a=Bt(...t),h=Bt(...e),c=h.clone().sub(a),l=c.length();if(l<1e-5)return;let u=new En().setFromUnitVectors($y,c.normalize()),f=a.lerp(h,.5).toArray();if(i===s&&i>0)_h.has(o)||_h.set(o,new Xs(1,1,1,o)),this.add(_h.get(o),f,[i,l,i],r,u);else{let d=new Xs(s,i,l,o);this.add(d,f,[1,1,1],r,u),d.dispose()}}ring(t,e,i,s,r=[0,0,0],o=40,a=re){let h=new Xr(e,i,6,o,a);this.add(h,t,[1,1,1],s,r),h.dispose()}tube(t,e,i,s=16,r=6){let o=new fi(t.map(h=>Bt(...h))),a=new Yr(o,s,e,r,!1);this.add(a,[0,0,0],[1,1,1],i),a.dispose()}loft(t,e=24,i=0){let s=this.count;for(let r=0;r<t.length;r++){let[o,a,h,c,l,u]=t[r],f=t[Math.max(0,r-1)],d=t[Math.min(t.length-1,r+1)];for(let m=0;m<e;m++){let x=m*re/e,p=Math.cos(x),g=Math.sin(x),v=(Math.sin(x*5+r*.7)+Math.sin(x*8-r*.2))*.5,M=1+i*v,S=Bt(-c*g,0,l*p),y=Bt(d[0]-f[0]+(d[3]-f[3])*p,d[1]-f[1],d[2]-f[2]+(d[4]-f[4])*g).cross(S).normalize();if(this.point(o+c*p*M,a,h+l*g*M,Zt(u,1+i*v*1.7),m/e,r/t.length,y.x,y.y,y.z),r){let E=s+(r-1)*e,C=E+(m+1)%e;this.quad(E+m,E+m+e,C+e,C)}}}}mesh(t,e=!1){let i=new Pe;return i.setAttribute("position",new he(this.positions,3)),i.setAttribute("color",new ns(this.colors,3,!0)),i.setAttribute("uv",new he(this.uvs,2)),i.setIndex(this.indices),e?i.computeVertexNormals():i.setAttribute("normal",new he(this.normals,3)),i.computeBoundingSphere(),new Oe(i,t)}attach(t,e){let i=this.mesh(e);return t.add(i),i}};function Ky(){let t=new Uint8Array(262144),e=fn(1919),i=[4,8,16,32,64,128].map(a=>({size:a,values:Float32Array.from({length:a*a},e)})),s=a=>a*a*(3-2*a);function r(a,h,c){let{size:l,values:u}=a,f=h*l/256,d=c*l/256,m=Math.floor(f),x=Math.floor(d),p=s(f-m),g=s(d-x),v=(m+1)%l,M=(x+1)%l;return(u[x*l+m]*(1-p)+u[x*l+v]*p)*(1-g)+(u[M*l+m]*(1-p)+u[M*l+v]*p)*g}for(let a=0;a<256;a++)for(let h=0;h<256;h++){let c=(h*256+a)*4,l=0,u=0;for(let f=0;f<i.length;f++){let d=r(i[f],a,h);l+=d*(.42*Math.pow(.61,f)),u+=Math.abs(d-.5)}t[c]=Math.min(255,l*248),t[c+1]=u*77,t[c+2]=e()*255,t[c+3]=255}let o=new kr(t,256,256,an);return o.wrapS=o.wrapT=zs,o.magFilter=$e,o.minFilter=Yn,o.generateMipmaps=!0,o.needsUpdate=!0,o}var jy=`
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
`,Sh=`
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
`;function Bd(){let n={skyA:{value:null},skyB:{value:null},skyOffset:{value:new Ht},skyRoll:{value:0},skyZoom:{value:1},skyBlend:{value:0},viewport:{value:new Ht},clock:{value:0},mist:{value:Te("#ffefe2")},lightColor:{value:Te("#ffdfb0")},shadowColor:{value:Te("#bac7ec")},grain:{value:Ky()}},t=[];function e(o,a={},h={}){let c=new Ke({uniforms:{...n,...h},side:An,vertexShader:jy,fragmentShader:a.vertexShader?o:Sh+o,...a});return t.push(c),c}let i=e(`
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
    }`),r=e("void main(){gl_FragColor=vec4(haze(ink),1.);}");return{uniforms:n,shader:e,porcelain:i,stone:s,clear:r,dispose(){for(let o of t)o.dispose();n.grain.value.dispose()}}}function ro(n){n.traverse(t=>t.geometry?.dispose()),n.removeFromParent()}var ao=2700376,Kn=7552555,Cn=16757071,ke=16767619,wh=15348513,cn=[-1,1],oo={fox:[15479329,15281177,16764228,1475724],hare:[16775930,3431868,10481151,11393791],deer:[1135435,2262632,16745752,16758072],cat:[5316760,7813058,16734131,10504683]};function zd(n,t){for(let e=0;e<n.colors.length;e+=3){let i=n.colors[e],s=n.colors[e+1],r=n.colors[e+2];if(i<s*2.8||i<100||r>100)continue;let o=Zt(t,(i+s*.15)/249);n.colors[e]=o>>16,n.colors[e+1]=o>>8&255,n.colors[e+2]=o&255}}function Qy(n,t,e){if(e){n.ring([0,.69,-.01],.391,.037,ke,[1.57,0,0],32),n.ball([0,.73,.379],[.088,.109,.056],8252671);for(let i of cn)for(let s=0;s<3;s++)n.ball([i*(.306+s*.053),.76-s*.027,.24-s*.04],[.045,.153-s*.019,.049],s===2?Cn:16775132,[.31,0,-i*.78])}if(t==="hare")for(let i of cn){let s=[.64,0,-i*.38];n.ball([i*.265,1.019,.236],[.113,.469,.098],16777197,s),n.ball([i*.26,1.025,.296],[.055,.328,.079],16755907,s)}else if(t==="deer")for(let i of cn){let s=[[.154*i,.82,.04],[.298*i,1.033,0],[.502*i,1.16,.115],[.531*i,1.32,.18]];for(let r=0;r<3;r++)n.rod(s[r],s[r+1],.056-r*.011,.047-r*.015,ke,9),r&&n.rod(s[r],[s[r][0]-i*.099,s[r][1]+.168,s[r][2]],.041,.009,Cn,9);n.ball([.354*i,.79,.06],[.21,.083,.088],1087337,[0,0,i*.4])}else t==="cat"&&(n.ring([.053,.742,.317],.126,.025,Cn,[-.37,0,2.32],24,4.3),n.ball([.074,.743,.35],[.026,.045,.023],ke))}function tv(n,t){n.loft([[0,.39,.03,.21,.17,9576743],[0,.46,.025,.34,.33,12919845],[0,.59,-.01,.405,.38,15943713],[0,.73,-.03,.375,.34,16201761],[0,.84,-.02,.31,.31,14951445],[0,.93,-.02,.205,.21,16532001],[0,.971,-.04,.002,.002,16739627]],36,.045);for(let e of cn)(t==="fox"||t==="cat")&&n.loft([[.2*e,.754,-.005,.17,.16,11540765],[.244*e,.859,.012,.142,.117,15809309],[.3*e,1.015,.035,.079,.064,16735778],[.321*e,1.05,.046,.058,.047,7741737],[.354*e,1.139,.062,.005,.005,3282738]],16),n.tube([[e*.17,.87,.231],[e*.246,.835,.216],[e*.34,.735,.129],[e*.383,.585,.023]],.008,11212060),(t==="fox"||t==="cat")&&n.tube([[e*.225,.882,.126],[e*.283,.993,.113],[e*.338,1.096,.091]],.008,16750928);n.tube([[0,.455,.353],[0,.63,.377],[0,.87,.26],[0,.958,.078],[0,.967,-.063]],.008,12001568),n.tube([[.015,.46,.348],[.015,.636,.371],[.015,.87,.265],[.015,.964,.078]],.005,16745305);for(let e of cn){let i=[[.022*e,.486,.362],[.105*e,.501,.349],[.217*e,.536,.289],[.308*e,.587,.239],[.36*e,.638,.139]];n.tube(i,.008,10491680,20,5);for(let s=0;s<4;s++){let r=Bt(...i[s]),o=Bt(...i[s+1]);for(let a of[.1,.63]){let h=r.clone().lerp(o,a),c=r.clone().lerp(o,a+.21);h.y+=.016,c.y+=.016,h.z+=.01,c.z+=.01,n.rod(h.toArray(),c.toArray(),.005,.005,16752216,4)}}}n.loft([[0,.304,0,.235,.228,11551001],[0,.353,.02,.33,.29,16755750],[0,.393,.016,.324,.279,ke],[0,.448,0,.295,.257,16758311],[0,.49,.01,.26,.26,16771223]],32,.043)}function ev(n){for(let t of cn)n.tube([[.15*t,.294,.01],[.21*t,.252,.123],[.22*t,.195,.206],[.188*t,.073,.216],[.156*t,-.069,.188]],.032,Kn),n.box([t*.189,.1,.247],[.059,.08,.02],ke);n.loft([[0,-.131,.222,.132,.094,4268852],[0,-.086,.23,.222,.127,7290154],[0,.142,.223,.204,.135,11361578],[0,.196,.215,.183,.105,15241022],[0,.227,.202,.01,.01,7356720]],16),n.box([0,.12,.342],[.338,.134,.041],9126947,[.11,0,0]),n.box([0,.052,.342],[.333,.011,.049],ke),n.box([0,.085,.368],[.046,.239,.015],Kn),n.box([0,.074,.386],[.061,.054,.018],Cn),n.box([0,.074,.397],[.033,.029,.015],Kn),n.rod([0,-.041,.352],[0,-.041,.408],.13,.13,11427099,32),n.rod([0,-.041,.409],[0,-.041,.413],.11,.11,16772549,32),n.ring([0,-.041,.412],.119,.011,Cn);for(let t=0;t<8;t++){let e=t*re/8;n.box([.092*Math.cos(e),-.041+.092*Math.sin(e),.417],[.021,.006,.004],Kn,[0,0,e])}for(let t of cn)n.rod([0,-.041,.419],[t*.036,t*.084-.041,.419],.027,.001,t<0?2765662:15875110,4);n.ball([0,-.041,.432],[.018,.018,.018],ke);for(let t of cn){let e=[[t*.135,.18,.283],[t*.155,.162,.36],[t*.14,.034,.363],[t*.119,-.083,.321]];n.tube(e,.02,5845816,10,6),n.rod(e[1],[t*.128,.09,.371],.019,.016,12872497),n.ball([t*.143,.107,.379],[.016,.017,.008],ke),n.tube([[t*.023,.047,.369],[t*.096,.049,.38],[t*.168,.064,.367]],.007,Cn,8,5);for(let i=0;i<5;i++)n.rod([t*.074,.152-i*.019,.367],[t*.074,.14-i*.019,.367],.004,.004,ke,4);n.ball([t*.201,.042,.236],[.052,.105,.074],6107200),n.box([t*.206,.069,.293],[.072,.036,.044],11097900)}}function nv(n,t,{hero:e,helmet:i,bracer:s}){let r=new Pt;r.loft([[0,-.29,0,.27,.217,1055030],[0,-.264,0,.301,.221,Cn],[0,-.247,0,.316,.229,ao],[0,-.117,0,.227,.178,2568791],[0,-.08,0,.212,.184,Kn],[0,-.025,0,.212,.17,4269626],[0,.01,0,.23,.176,10951462],[0,.245,0,.32,.175,wh],[0,.349,0,.18,.16,15546399]],22,.04),tv(r,e),e!=="fox"&&zd(r,oo[e][0]),ev(r);let o=oo[e][2];r.ball([-.207,.391,.204],[.132,.097,.09],Zt(o,.87),[.45,.27,.4]);for(let c of cn){let l=Array.from({length:8},(u,f)=>{let d=f/7;return[c*(.292-d*.117),.373+d*.024+.073*Math.sin(d*Math.PI),.142+.146*d]});r.tube(l,.022,o)}Qy(r,e,i);let a=r.attach(n,t),h=cn.map(c=>{let l=new Pt,u=[.26*c,-.177,.077],f=[.478*c,-.31,-.066];l.ball([0,0,0],[.125,.128,.125],wh),l.rod([0,0,0],u,.12,.09,wh,14),l.ball(u,[.093,.097,.094],11871010),l.rod(u,f,.078,.057,ao,12);for(let p of[.06,.12,.77,.84]){let g=Bt(...u).lerp(Bt(...f),p),v=Bt(...u).lerp(Bt(...f),p+.045),M=p>.65?.069:.093;l.rod(g.toArray(),v.toArray(),M,M,Cn)}l.ball(f,[.082,.065,.058],3743530);for(let p=0;p<4;p++){let g=[f[0]+.072*c,f[1]-.042,f[2]+(p-1.4)*.029];l.rod(g,[g[0]+(.063-.006*p)*c,g[1]-.061,g[2]],.017,.011,Kn)}l.rod([f[0],f[1]-.015,f[2]-.024],[f[0]+.025*c,f[1]-.07,f[2]-.087],.032,.017,Kn),e!=="fox"&&zd(l,oo[e][1]);let d=Bt(0,0,0),m=Bt(...u);for(let p of[.33,.52,.72,.89])l.rod(d.clone().lerp(m,p).toArray(),d.clone().lerp(m,p+.066).toArray(),.132-.028*p,.122-.021*p,p>.83?ke:Zt(oo[e][1],1.064-p*.23),12);l.rod(Bt(...u).lerp(Bt(...f),.88).toArray(),f,.078,.069,Kn,11),s&&(l.rod(u,f,.097,.067,1410445,12),l.rod(u,Bt(...u).lerp(Bt(...f),.22).toArray(),.103,.105,ke,12),l.ball(Bt(...u).lerp(Bt(...f),.47).toArray(),[.071,.092,.092],Cn));let x=l.attach(a,t);return x.position.set(.246*c,.224,0),x});return{chest:a,arms:h}}function iv(n,t){return cn.map(e=>{let i=new Pt,s=[.065,.106,e*.393];i.ball([0,.12,0],[.12,.093,.18],4137771),i.ball([-.052,.068,0],[.203,.053,.116],1710384),i.ball([-.066,.096,0],[.19,.031,.115],Cn),i.ball([-.096,.14,0],[.153,.079,.111],Kn),i.rod([0,.112,0],[0,.302,0],.119,.129,Kn,12),i.rod([0,.242,0],[0,.273,0],.131,.134,ke,12),i.box([-.009,.254,.132],[.068,.058,.023],14452028);let r=i.attach(n,t);r.position.set(s[0],.035,s[2]),r.rotation.y=-e*.25;let o=[0,1].map(c=>{let l=new Pt;return l.loft([[0,0,0,.106,.107,ao],[0,.14,0,.145,.129,3884389],[0,.34,0,.126,.128,1975623],[0,.66,0,.148,.142,3159636],[0,.85,0,.145,.137,3883879],[0,1,0,c?.118:.15,.12,ao]],14,.04),l.attach(n,t)}),a=new Pt;a.ball([0,0,0],[.143,.169,.153],ao);let h=a.attach(n,t);return(c,l)=>{let u=Bt(-.18-.26*(.75-c),.494+(c-.7)*.58,e*.391);h.position.copy(u);let f=[Bt(.069,.274,s[2]),u,Bt(l,c,e*.113)];for(let d=0;d<2;d++){let m=f[d+1].clone().sub(f[d]);o[d].position.copy(f[d]),o[d].scale.y=m.length(),o[d].quaternion.setFromUnitVectors(Bt(0,1,0),m.normalize())}}})}function sv(n,t,e){let i=new Pt,s=[],r=42;for(let o=0;o<=r;o++){let a=o*re/r,h=.367*Math.cos(a),c=1.238*Math.sin(a),l=.151*Math.pow(c/1.24,6);if(s.push([h,l,c]),i.point(h,l,c,ke),i.point(.945*h,l+.008,.965*c,16772266),i.point(.89*h,l+.011,.93*c,e),i.point(0,.013,0,Zt(e,.62)),i.point(h,l-.067,c,11755801,0,0,h,0,c/3),i.point(h*.95,l-.111,c*.99,Zt(e,.8),0,0,0,-1,0),i.point(0,-.09,0,4503990,0,0,0,-1,0),o)for(let[u,f]of[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6]]){let d=(o-1)*7;i.quad(d+u,d+f,d+7+f,d+7+u)}}i.tube(s,.015,ke,58);for(let o of cn){let a=Array.from({length:22},(h,c)=>{let l=c/21,u=l*re*1.25,f=(1-l)*.16,d=(.827+Math.sin(u)*f)*o;return[Math.cos(u)*f,.041+.161*(d/1.24)**6,d]});i.tube(a,.014,ke,27),i.tube([[.28*o,.042,.51],[.18*o,.065,.81],[.07*o,.129,1.074]],.012,Cn)}i.attach(n,t)}function rv(n,t,e){let i=new Pt;for(let s=0;s<7;s++){let r=s/7,o=[.18*e,.035,-.62+r*.84],a=[e*(2.5-r*1.32),.397-r*.34,.58+r*.82],h=[a[0]-.38*e,a[1]-.06,a[2]+.141],c=[o[0],o[1],o[2]+.49],l=Bt(...o).lerp(Bt(...a),.63).toArray(),u=Bt(...c).lerp(Bt(...h),.63).toArray(),f=[l[0],l[1]+.05,l[2]+.04];i.face([o,f,u,c],[1275278,3326660,16772015,1331307],e<0),i.face([f,a,h,u],[2201259,16773562,16760925,2279362],e<0),i.rod(o,a,.026,.011,Cn,6),i.rod(a,h,.027,.009,ke,5)}return i.tube([[.15*e,.05,-.81],[.77*e,.21,-.57],[1.66*e,.341,-.06],[2.5*e,.397,.58]],.039,ke),i.face([[.15*e,.05,-.81],[.77*e,.21,-.57],[1.66*e,.341,-.06],[2.5*e,.397,.58],[.18*e,.035,-.48]],16767630),i.attach(n,t)}function ov(n){return n.shader(`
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
      float thread=grit(tex*vec2(2.3,2.1));
      float sheen=pow(max(0.,dot(n,normalize(vec3(.31,.81,.41)))),8.);
      float outline=stitch(edge-.029,.012)+.81*stitch(edge-.073,.005);
      vec3 baseInk=ink*(.82+thread*.32+sheen*.14);
      if(scarf){
        float wind=v-.5-.22*sin(u*10.-.82);
        float curl=stitch(wind,.024)+stitch(wind-.094,.012);
        outline+=curl*.7+.46*stitch(abs(v-.5)-.325,.017);
        float star=abs(fract(u*3.+.2)-.5)*4.4;
        outline+=stitch(min(star,abs(wind))+.39*max(star,abs(wind)),.107);
        baseInk*=.68+.33*pow(abs(sin(u*6.4+v*.81)),.62);
        baseInk=mix(baseInk,vec3(1.,.89,.46),.21*smoothstep(.32,.97,u));
      } else {
        vec2 p=vec2(abs(v-.5), (u-.664)*1.27);
        float radius=length(p);
        for(int i=0;i<2;i++){
          vec2 curl=p-vec2(.274,-.181+.333*float(i));
          float a=atan(curl.y,curl.x+.00001);
          float r=length(curl);
          float swirl=stitch(r-.071-.010*a,.008)*(1.-smoothstep(.12,.15,r));
          outline+=swirl+.71*stitch(r-.034,.008);
        }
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
      float edgeLight=pow(1.-min(1.,abs(dot(n,normalize(E)))),2.);
      silk+=vec3(.32,.124,.07)*edgeLight;
      if(scarf) silk+=vec3(.16,.105,.038)+vec3(.16,.121,.06)*smoothstep(.3,.95,u);
      vec3 c=mix(silk,metallic,clamp(outline,0.,1.));
      gl_FragColor=vec4(c,1.);
    }`)}function Vd(n,t,e,i){let s=new Pt,r=28,o=14;for(let c=0;c<=r;c++)for(let l=0;l<=o;l++){let u=c*(o+1)+l,f=Zt(i,l<4?.8:1);s.point(0,0,0,Zt(f,.94+.08*Math.cos(l*1.1+c*.23)),c/r+(e?2:0),l/o),c&&l&&s.quad(u-o-2,u-1,u,u-o-1)}let a=s.attach(n,t);a.frustumCulled=!1;let h=a.geometry.attributes.position;return h.setUsage(no),(c,l,u,f,d)=>{for(let m=0;m<=r;m++){let x=m/r,p=Math.min(1,x*4),g=x*(e?7:5.4)-c*3.7-u*.079,v=Math.sin(g*.41+c*.84)+.48*Math.cos(c*2.31-u*.017),M=(.083*Math.sin(g)+.11*v)*p,S=(e?-.203:.02)+x*((e?-1.82:.315)-l*.65)+M,b=(e?.401:-.135)+x*(e?.144+f*.34:-.261+f*.14)+(Math.sin(g-1.6)*(e?.187:.078)+v*.065)*p,y=(e?.204:.13)+x*((e?.924:1.12)+d*.29),E=(e?.212+.037*Math.sin(g):.463+x*.453)*(1-.12*x**10),C=(e?.78:.25)+.52*Math.sin(g*.81)*x+l*.2;for(let w=0;w<=o;w++){let _=w/o-.5,A=Math.sin(_*6+g)*.037+.013*Math.sin(_*13+g*1.6),R=x**7*(1-Math.abs(_)*2);h.setXYZ(m*(o+1)+w,S+_*E*Math.cos(C)+(e?.16*R:0),b+A+_*E*Math.sin(C)+.04*R,y+_*E*(e?.39:.09)-(e?.045:.14)*R)}}h.needsUpdate=!0,a.geometry.computeVertexNormals()}}function Eh(n,t={hero:"fox"},e={}){let i=new de,s=new de;i.add(s);let r=n.garment??(n.garment=n.shader(`
    void main(){
      vec3 n=normalize(N);
      float fleck=grit(tex*vec2(3.1,2.1));
      float brush=grit(tex*vec2(9.4,3.8));
      vec3 color=lit(ink,n,.61)*(.79+.31*fleck+.126*brush);
      float gloss=pow(max(0.,dot(reflect(normalize(-E),n),normalize(vec3(.7,.74,.22)))),18.);
      float rim=pow(max(0.,1.-abs(dot(normalize(E),n))),2.7);
      color+=vec3(1.,.74,.4)*gloss*(.177+.26*ink.g);
      color+=vec3(.65,.29,.094)*rim*smoothstep(-.65,.69,dot(n,vec3(.73,.68,-.24)));
      color*=.948+.11*smoothstep(-.4,.55,n.y);
      gl_FragColor=vec4(haze(color),1.);
    }`)),o=oo[t.hero];sv(s,r,e.\u76AE\u80A4?16250589:o[3]);let a=iv(s,r),{chest:h,arms:c}=nv(s,r,t),l=n.cloth??(n.cloth=ov(n)),u=Vd(h,l,!1,e.\u76AE\u80A4?9485549:o[1]),f=Vd(h,l,!0,o[2]),d=cn.map(g=>rv(i,r,g)),m=new Pt;m.ring([0,0,0],1.03,.017,16771202,[.45,0,0],48,re*.83),m.ring([0,0,0],.92,.009,12189683,[.42,0,0],44,re*.68);for(let g=0;g<10;g++){let v=g*re*.099;m.ball([Math.cos(v),Math.sin(v)*.92,Math.sin(v)*.42],[.043,.073,.024],ke)}let x=m.attach(i,n.clear);x.position.set(0,.78,0);function p({time:g,d:v,vx:M,braking:S,hit:b,phase:y,ward:E,air:C},w,_,A,R){x.visible=!!y||!!E,x.rotation.z=R?0:g*2,(C||y)&&(w=Math.max(w,Jt(_*.25,0,y?1:.42)));let D=Jt(M/10,-1,1),N=Jt(_/3,0,1),O=R?0:Math.sin(g*5.2)*.018,U=.69+O+w*.045-N*.108-A*.164+(S?.079:0)-Math.abs(D)*.088,k=.1+D*.118;s.rotation.set(.022+N*.076,Mn(-.412,-.09,w)-D*.19,-D*.206+N*.108),h.position.set(k,U+.135,.023),h.rotation.set(-.298-N*.147,.659-.28*w,.216-D*.293+b*.18);for(let F=0;F<2;F++){a[F](U,k);let V=cn[F];c[F].rotation.set(-.174*V+D*.3,.17+V*.21+N*.187,V*(.075+.28*w+.41*N)+D*.369);let q=d[F];q.visible=w>.005,q.scale.set(w,w,w),q.rotation.z=V*(.05+O*2)-D*.26,q.rotation.x=S?.24:0}f(g,D,v,N,y?1:w),u(g,D,v,N,y?1:w)}return{root:i,pose:p}}var av=`
  vec3 sea(vec2 uv) {
    float a=grit(uv*.08+clock*.017);
    float b=grit(uv*.44+vec2(.027,-.052)*clock);
    vec3 water=tile(vec2(.5,0.),uv*.05+vec2(b*.071,a*.14-clock*.058));
    vec3 froth=tile(vec2(.5,0.),uv*.095+vec2(clock*.024,-clock*.017));
    water=mix(water*vec3(.46,.81,.99),froth,.29);
    float fire=smoothstep(.69,.82,.48*a+.52*b);
    float shine=smoothstep(.31,.83,normalize(-E).x+.34);
    return water+vec3(1.,.75,.48)*(fire*2.+.24)*shine;
  }`,Hd={snow:`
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
  `};function Wd(n,t){let e={};return i=>{if(e[i])return e[i];let s=n.shader(`
      uniform sampler2D atlas;
      vec3 tile(vec2 slot,vec2 coord) {
        vec2 wrap=abs(fract(coord*.5)*2.-1.);
        return texture2D(atlas,slot+.007+wrap*.486).rgb;
      }
      ${av}
      void main() {
        float x=tex.x,z=tex.y,a=abs(x);
        ${Hd[i]}
        if(${i==="falls"||i==="tide"?"true":"false"}){
          c=mix(c,mist,smoothstep(46.,146.,range)*.63);
        }
        gl_FragColor=vec4(haze(c),1.);
      }`,{},{atlas:{value:t.get("textures")}});return e[i]=s,s}}var co=n=>-5.68*zt(136,166,n)*zt(285,264,n);function lo({key:n,s:t,bank:e},i){let s=Math.abs(i),r=i*e;if(n==="bough"&&(r-=.016*i*i*zt(0,18,t)),n==="rail"&&(r-=(.012*i*i+(1-zt(51,72,t))*s*.27)*zt(0,21,t)*zt(336,309,t)),n==="tide"&&(r+=.045*i*Math.cos(t*.089)*zt(0,16,t)),n==="snow"||n==="meadow"){let o=zt(4.5,14,s),a=Math.sin(t*.04+i*.26)*.8+Math.cos(i*.31-t*.068)*.76,h=n==="meadow"?1+i*.079:i>0?-2.2-.27*Math.max(0,i-10):3.4-.13*Math.max(0,s-10);n==="snow"&&(h-=zt(78,101,t)*zt(182,145,t)*4),r+=o*(h+a)}return r}function ne(n,t,e=0,i=0){let s=ye(n,t);return[s.x+e,s.y+lo(s,e)+i,-t]}function Gd(n,t,e,i){let s=Math.abs(e),r=lo(i,e),o=16777215;switch(n){case"snow":{r+=zt(7,20,s)*.37*Math.sin(e*1.51+t*.39),o=Fe(16777215,8561899,zt(4,10,s)*.43);break}case"bough":{r-=zt(4.9,7.6,s)*(2.44+.31*Math.sin(t*.24+e)),o=Zt(16772050,1-zt(2.7,7,s)*.46);break}case"meadow":o=Fe(16777215,6788208,zt(6,24,s));break;case"falls":r=-i.y-39+Math.sin(t*.071+e*.13)*.42,o=10337971;break;case"rift":r=-.55*i.y-15.2+Math.sin(t*.094+e*.078)*1.49;break;case"tide":{r+=zt(5,12,s)*(1.4*Math.sin(.165*e+.085*t)+.86*Math.sin(e*.45+t*.086)),o=Fe(13300479,5398459,zt(5,32,s));break}case"city":r+=co(t),t>103&&t<143&&s<6.4&&(r-=(t-103)%1.75*.154);break;case"rail":o=Fe(16775148,8418940,zt(3.8,5.91,s));break}let a=0;return(n==="snow"||n==="meadow")&&(a=zt(308,336,t)*zt(4,15,s)*(7+3.1*Math.cos(e)),r-=a*.58),n==="tide"&&t>316&&(r-=zt(319,336,t)*zt(5,18,s)*2.4),[i.x+e,i.y+r,-(i.n*336+t)+a,o,e,t]}function cv(n,t,e,i,s){let r=e==="tide",o=t.thermal||r||e==="city"&&t.d%336>150,a=r?1459819:e==="bough"?3741233:e==="meadow"?3158110:3290722,h=e==="snow"?11921151:e==="meadow"?10997591:e==="bough"?16749120:9016511,c=t.d+t.width;for(let l of[t.d,c])for(let u=-18;u<18;u++){let f=u*.5,d=(m,x,p=0)=>ne(n,l+p,f+m,x);if(!o){let m=1.19+Math.sin(u*37+3)*.63,x=.18+Math.abs(Math.sin(u*1.8))*.62,p=1.38+Math.sin(u*.76)*.61,g=l===c?-.43:.43,v=Zt(a,.87+.31*Math.sin(7*u));i.face([d(0,0),d(.5,0),d(.52,-11),d(-.02,-11)],[a,a,1512494,2299185]),i.face([d(0,0),d(.5,0),d(.53,-p*1.4,g),d(.11,-p*3.13,g*.54)],[h,Zt(h,.58),v,Zt(v,.41)]),i.face([d(.43,-p,g),d(.56,0),d(.71,-p*3.41,g*.37),d(.17,-p*5.15,g*.43)],[Zt(v,1.29),v,Zt(v,.86),Zt(v,.38)]),i.face([d(0,0),d(.5,0),d(.5,-x,l===c?-.15:.15),d(0,-x,l===c?-.18:.18)],[h,h,a,a]),i.face([d(0,.035),d(.5,.045),d(.23,-m,l===c?-.33:.33)],[h,e==="snow"?16774127:h,a])}Math.abs(f+.25)>5.6||(s.rod(d(0,.066),d(.5,.066),.083,.083,l===c?8454117:16745769,5),l===t.d&&u%2===0&&s.rod(d(0,.09,-.52),d(.44,.09,-.52),.072,.072,16772249,5))}for(let l of[-1,1]){let u=(f,d,m)=>ne(n,f,d*l,m);for(let f of[t.d,c]){let d=f===c?7730921:16757577,m=u(f,5.4,2.64);s.rod(u(f,5.4,-.07),m,.043,.024,d,6),s.rod(m,u(f,5.4,3.01),.122,.008,16774322,6);for(let x=0;x<4;x++){let p=(M,S)=>u(f+M*2.53,5.42+Math.sin(M*6)*.22,2.56-M*.38-S),g=x/4,v=(x+1)/4;i.face([p(g,0),p(v,0),p(v,.74*(1-v)),p(g,.74*(1-g))],f===c?827818:14230564),s.rod(p(g,0),p(v,0),.019,.019,d)}}for(let f=0;f<26;f++){let d=m=>u(t.d-12+m*(t.width+16),4.5-m*.55,.08+11*m*(1-m));s.rod(d(f/26),d((f+1)/26),.044,.044,f%3?16758838:16774844,5)}for(let f=0;f<3;f++){let d=t.d-6-f*5,m=u(d,0,.105),x=u(d-1.6,1.7,.105);s.rod(m,x,.118,.118,16751117,5),s.rod(u(d-.22,0,.13),u(d-1.82,1.7,.13),.055,.055,16773039,5)}if(o)for(let f=0;f<11;f++){let d=f*.51,m=t.d+t.width*.54;s.rod(u(m,d,.12),u(m,d+.5,.12),.12,.12,16736839,6);for(let x=0;x<4;x++){let p=g=>u(m+Math.sin(g*.83+d*.7),d+Math.cos(d+g*1.5)*.26,.14-1.4*g);s.rod(p(x),p(x+1),.046,.027,x?11048673:16741716,4)}}}}function*qd({run:n,group:t,key:e,base:i,mat:s,stone:r,glow:o,paint:a}){let h=Xc(n,i/336);for(let x of h)cv(n,x,e,r,o);if(!Hd[e])return;let c=new Pt,l={bough:7.7,rail:5.94,city:15.6,snow:27,meadow:65,rift:80,falls:166,tide:134}[e],u=e==="rail"?18:38,f=i===0?-16:0,d=i+336>=n.length?370:336,m=0;for(let x=f;x<=d;x+=e==="city"&&x>=100&&x<144?.25:2){++m%48===0&&(yield);let p=ye(n,i+x);p.n=i/336,p.s=x,p.key=e;let g=e!=="tide"&&h.some(v=>!v.thermal&&i+x>v.d&&i+x<=v.d+v.width);for(let v=0;v<=u;v++){let M=v/u*2-1,S=l*(l>18?.52*M+.48*M*M*M:M),b=c.count;c.point(...Gd(e,x,S,p)),x>f&&v&&(!g||Math.abs(S)>8.5)&&c.quad(b-u-2,b-u-1,b,b-1)}}if(c.attach(t,s(e)),e==="snow")for(let x of[-1,1]){let p=new Pt;for(let g=0;g<=336;g+=2){let v=ye(n,i+g);v.n=i/336;let[M,S,b]=Gd(e,g,x*l,v),y=Math.sin(g*.66)*1.32+Math.sin(g*.165)*3.35,E=p.count;if(p.point(M,S,b,16773101),p.point(M+x*y,S-3.6+y*.62,b,8164799),p.point(M-x*1.35,S-15+y,b,3883114),p.point(M-x*12,S-32+y*2,b,3418963),g)for(let C=0;C<3;C++)p.quad(E+C-4,E+C-3,E+C+1,E+C)}t.add(p.mesh(a.stone,!0))}if(e==="bough")for(let x of[-1,1])for(let p=0;p<=336;p+=3){let g=ne(n,i+p,7.55*x,-2.28);r.point(...g,9000494),r.point(g[0]-7.55*x,g[1]-5,g[2],3348786);let v=r.count;p&&r.quad(v-4,v-3,v-1,v-2)}if(e==="city"||e==="rail")for(let x of[-1,1]){yield;for(let p=0;p<=336;p+=4){let[g,v,M]=ne(n,i+p,x*l);e==="city"&&(v+=co(p)),r.point(g,v,M,5783890),r.point(g,v-2.7,M,2301255);let S=r.count;if(p&&r.quad(S-4,S-3,S-1,S-2),p!==336){let b=ne(n,i+p+4,x*l,.084+(e==="city"?co(p+4):0));o.rod([g,v+.084,M],b,.066,.066,e==="city"?16369407:16761195,5)}}}if(e==="tide"){yield,lv({run:n,group:t,base:i,mat:s});let x=new Pt;for(let p=0;p<=93;p++){let g=p/93,v=(g-.5)*179,[M,S,b]=ne(n,i+336-.01,v),y=x.count,E=.7+.4*Math.cos(v*.92);for(let C=0;C<=8;C++){let w=C/8;x.point(M,S-.043-22*w*w,b-w*(4+E),Fe(13563647,16747098,w*w),v,336+w*12);let _=y+C;p&&C&&x.quad(_-10,_-1,_,_-9)}}x.attach(t,s("tide"))}}function lv({run:n,base:t,group:e,mat:i}){let s=new Pt;for(let r=0;r<=112;r++){let o=27+r*2,a=t+o,h=zt(27,116,o)*zt(251,195,o),c=ye(n,a);for(let l=0;l<=28;l++){let u=s.count,f=l/28,d=f*(.55+h*3.48),m=12+.45*Math.sin(o*.16+f*4),x=6.33+m*Math.sin(d),p=m*(1-Math.cos(d))*(.29+h*.62),g=Fe(2129560,14548990,f**2);s.point(c.x+x,c.y+p-.66+Math.sin(o*.17+f)*.49,-a,g,7+f*27,o),r&&l&&s.quad(u-30,u-29,u,u-1)}}s.attach(e,i("tide"))}function Xd(n,t,e,i){let s=e.d-t.d,r=e.x-t.x;Math.abs(r)>1.65&&(i=Math.sign(r));let o=(1-zt(.05,1.65,Math.abs(r)))*(1-zt(0,5.6,Math.abs(s))),a=i*1.66*o*(1-zt(3.9,5.8,e.x*i));n.pos.x+=a,n.pos.y+=lo(n.current,e.x+a)-lo(n.current,e.x);let h=Math.hypot((r+a)*2.55,Math.max(0,s));return{side:i,scale:Math.min(.88,Math.max(.06,h*.22))*zt(-3.6,-.8,s)}}function Th(){let n=new Ye(54,2,.075,218),t=new on,e=0,i=0,s=0,r=0,o=0;function a(){e=i=s=r=o=0}function h(c,l,u){let f=c.d,d=ye(c,f),m=ei(c,f)+Mo(c)+(c.phase?Math.min(c.phase,.4)*1.8:0),x=yo(c,f),p=ye(c,f-3),g=ye(c,f+3),v=ye(c,f+17),M=(g.x-p.x)/6,S=(g.y-p.y)/6,b=Math.atan(M),y=Math.atan(S),E=Jt(Math.atan(d.bank)-c.vx*.019,-.37,.37),C=Bt(...ne(c,f,c.x,.146+m+x*(.043*Math.sin(c.time*3.9)+.215))),w=u?0:zt(0,1.65,m),_=w?Math.atan((ei(c,f+1)-ei(c,f-1))*.5):0,A=c.air?(c.air/c.airDuration-.5)*.58:0,R=zt(2.4,7,m)*(1-x)*w;t.set(y+(_*.56+A)*w,-b-R*.36,E+R*.125,"YXZ"),e=Math.max(0,e-5.2*l),c.events.some(it=>it.type==="land")&&(e=1);let D=u?.17:1,N=(v.x-d.x)/17-M,O=Jt(N*.52+c.vx*.0088,-.13,.13)*D;i=Mn(i,O,1-Math.exp(-l*5)),s=Mn(s,Jt((c.speed-29)/21,0,1),1-Math.exp(-l*3.72));let U=c.watch&&!u,k={snow:-.12,bough:.14,falls:-.33,cloud:.27,meadow:-.22,rail:.18,city:-.21,tide:.32,rift:.16,orbit:-.31}[d.key],F=zt(4,80,d.s)*zt(328,240,d.s),V=U?k*F*Math.sin(c.d*.015):0;r=Mn(r,V,1-Math.exp(-l*4)),o=Mn(o,U?F:0,1-Math.exp(-l*3.4));let q=b+N*.32+r,rt=Jt((v.y-d.y)/17*.82,-.225,.26),j=5.86+.31*zt(2.7,5.4,Math.abs(c.x))+x*.66+m*.072+s*.29+o*(1.05+Math.sin(c.d*.034)*.49),ot=2.91+x*.32+m*.108+o*(.432+.29*Math.cos(c.d*.041)),yt=u?0:.085*Math.sin(94*c.hit)*zt(.68,.95,c.hit),vt=(Math.sin(c.time*3.3)*.037+e*.061)*D+yt;n.position.set(C.x-Math.sin(q)*j-c.x*.261,C.y+ot-Math.sin(rt)*j+vt,C.z+Math.cos(q)*j);let Y=rt-.199-m*.0125-.013*x;return n.rotation.set(Y,-q,i,"YXZ"),n.fov=54+D*(s*7+x*1.24)+Jt((1.68-n.aspect)*16,0,11),n.updateProjectionMatrix(),{current:d,wing:x,jump:m,pos:C,rotation:t,slope:y,roll:E,landing:e,cameraYaw:q,pitch:Y,bank:i,boost:s}}return{camera:n,reset:a,track:h}}function Yd(n,{image:t,time:e=()=>performance.now(),onLoad:i}={}){let s=t?{async loadAsync(u){let f=new He(await t(u));return f.needsUpdate=!0,f}}:new Zr,r=new Map,o=new Map,a=!1;function h(u,f=!1){if(r.has(u))return r.get(u);let d={brush:f};return d.promise=s.loadAsync("./art/"+(f?"brushes":"vistas")+"/"+u+".webp").then(m=>{if(a||r.get(u)!==d){m.dispose();return}return m.colorSpace=Fn,m.anisotropy=Math.min(4,n.capabilities.getMaxAnisotropy()),f||(m.generateMipmaps=!1,m.minFilter=$e),d.map=m,n.initTexture(m),o.delete(u),i?.(u),m}).catch(m=>{throw r.get(u)===d&&(r.delete(u),o.set(u,e()+3500)),m}),r.set(u,d),d}let c=["foliage","islands","port","silk","textures"];function l(u,f){let d=[...c.map(x=>h(x,!0)),h(u)];if(!f)return Promise.all(d.map(x=>x.promise));let m=0;return f(0,d.length),Promise.all(d.map(x=>x.promise.then(p=>(!a&&p&&f(++m,d.length),p))))}return{ready:l,get:u=>r.get(u)?.map,request(u){!a&&!r.has(u)&&e()>=(o.get(u)??0)&&h(u).promise.catch(()=>{})},keep(u,f,d){if(!(!r.has(f)||!r.get(f).map))for(let[m,x]of r)x.brush||m===u||m===f||m===d||(x.map?.dispose(),r.delete(m))},clear(){a=!0;for(let u of r.values())u.map?.dispose();r.clear()}}}function Jd(n,t,e){let{skyA:i,skyB:s,skyOffset:r,skyRoll:o,skyZoom:a,skyBlend:h}=t.uniforms,c={a:i,b:s,offset:r,roll:o,zoom:a,blend:h,aspect:{value:2}},l=new Oe(new di(2,2),new Ke({depthWrite:!1,depthTest:!1,uniforms:c,vertexShader:`varying vec2 coord;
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
      }`}));l.frustumCulled=!1,l.renderOrder=-999,n.add(l);let u={};for(let m of["foliage","islands","port","silk"]){let x=m==="silk";u[m]=t.shader(`
      uniform sampler2D sheet;
      void main(){
        vec4 c=texture2D(sheet,tex);
        float fade=smoothstep(0.3,4.4,range)*(1.-smoothstep(131.,199.,range));
        float alpha=c.a*fade;
        ${x?"if(alpha<.018)discard;":"if(alpha<.38) discard;"}
        gl_FragColor=vec4(haze(c.rgb*ink), ${x?"alpha*.84":"1."});
      }`,{transparent:x,depthWrite:!x},{sheet:{value:null}})}function f(m,x,p,g,v,M){let S=m.d,b=Math.min(Math.floor((S+52)/336),Math.ceil(m.length/336)-1),y=un(m,b+1),E=un(m,b),C=un(m,b-1),w=zt(-52,26,S-b*336),{lightColor:_,shadowColor:A,mist:R,clock:D}=t.uniforms,N=Re[C],O=Re[E];D.value=m.time,_.value.copy(Te(N.sun)).lerp(Te(O.sun),w),A.value.copy(Te(N.ambient)).lerp(Te(O.ambient),w),R.value.copy(Te(N.fog)).lerp(Te(O.fog),w),e.request(E),b*336+336<m.length&&e.request(y),c.a.value=e.get(C)??e.get(m.key)??e.get(E)??c.a.value,c.b.value=e.get(E)??c.a.value,e.keep(C,E,y),c.blend.value=w,c.aspect.value=x,c.roll.value=v*.76,c.offset.value.set(Jt(p*.102,-.06,.06),Jt(-g*.14,-.065,.063)),c.zoom.value=.965+M*.035}function d(){for(let[m,x]of Object.entries(u))x.uniforms.sheet.value=e.get(m)}return{update:f,bind:d,atlasMaterials:u,dispose:()=>l.material.dispose()}}var Dc=class{constructor(t,e){this.group=t,this.materials=e,this.batches=new Map}put(t,e,i,s,r,o,a,h=0,c=!1,l=16777215){let u=t+"-"+Math.floor(r/56);this.batches.has(u)||this.batches.set(u,{a:new Pt,sheet:t});let f=this.batches.get(u).a,d=f.count,m=e%2*.5,x=e>1?0:.5,p=Math.cos(h)*o,g=Math.sin(h)*o;for(let[v,M]of[[0,0],[1,0],[1,1],[0,1]])f.point(i+(v-.5)*p,s+(M-.5)*a,-r+(v-.5)*g,l,m+.003+(c?1-v:v)*.494,x+.004+M*.492);f.quad(d,d+1,d+2,d+3)}finish(){for(let{a:t,sheet:e}of this.batches.values())t.attach(this.group,this.materials[e]);this.batches.clear()}};var gi=[-1,1],Zd=[16763466,16770977,15956530,16729433,16777215];function hv({stone:n,glow:t,run:e},i,s,r=16){let o=ne(e,i,s*7,.04),a=ne(e,i+r,s*8.5,.05);for(let u of[o,a]){let[f,d,m]=u;n.rod([f,d-.37,m],[f,d+4.3,m],.116,.082,9261356);for(let x of[.49,.59,3.39,3.55])n.rod([f,d+x,m],[f,d+x+.056,m],.128,.128,15641937);n.ball([f,d,m],[.36,.226,.33],16774630),n.box([f,d+4.08,m],[.244,.244,.244],11622436,[0,0,.785]),n.rod([f,d+3.9,m],[f,d+4.09,m],.119,.13,16368468),t.rod([f,d+4.3,m],[f,d+4.62,m],.126,.012,16764790)}let h=Bt(...o),c=Bt(...a);function l(u){let f=h.clone().lerp(c,u);return f.y+=3.81-Math.sin(Math.PI*u)*1.24,f}n.tube([l(0).toArray(),l(.45).toArray(),l(1).toArray()],.034,4203575,12,4);for(let u=0;u<11;u++){let f=l((u+.11)/11),d=l((u+.93)/11),m=f.clone().lerp(d,.6);m.y-=.89,m.x+=Math.sin(u*4)*.27;let x=[14492701,11020068,14852144,1594742][u%4],p=(g,v)=>{let M=f.clone().lerp(d,g).lerp(m,v);return M.x+=.167*Math.sin((v+.3*g)*5+u)*v*(1-v)*3,M.z-=.18*Math.sin(v*2.8)*g,M.toArray()};for(let g=0;g<4;g++){let v=g*.25,M=v+.25;n.face([p(0,v),p(1,v),p(1,M),p(0,M)],[Zt(x,.87),Zt(x,1.04),Zt(x,1.09),Zt(x,.91)]);for(let S of[.03,.97])n.rod(p(S,v),p(S,M),.014,.014,16766328,4)}n.rod(p(.5,.09),p(.5,.61),.025,.014,16766096,5),n.rod(p(.31,.29),p(.69,.29),.019,.022,16766096,5)}}function Ah(n,t,e,i,s,r){let o=i-r;n.rod([e,i,s],[e,o,s],.039,.034,5907251,5),t.ball([e,o,s],[.364,.54,.352],16748327);for(let a of gi)n.rod([e,o+a*.426,s],[e,o+a*.56,s],.314,.243,10966296,8),t.ring([e,o+a*.21,s],.35,.024,16772501,[1.57,0,0],12);n.rod([e,o-.52,s],[e,o-1.14,s],.042,.08,9838632,6),t.rod([e,o-.671,s],[e,o-.758,s],.08,.073,16763486,6);for(let a of gi)t.rod([e,o,s+.364],[e+a*.175,o+.174,s+.315],.035,.018,16777145,4)}function Lc(n,t,e,i,s,r){let o=Math.ceil(s*3.6),a=[t,e,i];for(let h=1;h<=o;h++){let c=h/o,l=Math.sin(c*6+r),u=[t+.29*l,e-c*s,i+.18*Math.cos(r-c*4)],f=1-c*.69,d=h%2?1:-1,m=f*(.46+.18*l)*d,p=Math.sin(h*21+r)>.46?[12211845,16756176,16767723]:[2379072,6460480,12442202],g=[u[0]-m*.45,u[1]-.33*f,u[2]+.31];n.face([a,u,g],[p[0],p[1],p[0]]),n.face([u,a,[a[0]+m,a[1]-.33*f,a[2]+.24]],[p[0],p[1],p[2]]),a=u}}function uv(n,t,e,i,s,r){for(let a of gi){let h=e+a*1.31;n.box([h,i-10,s+1.62],[.22,20,.19],3956837),n.box([h,i+r*.5,s+1.63],[.19,r,.18],4485235),n.box([h,i-6,s+1.74],[.06,12,.08],16240001),Lc(n,h,i,s+1.96,5+a*Math.sin(e)*2,h),Lc(n,h,i+r+1.36,s+1.87,4+a*Math.cos(e)*2,e+a)}for(let a of[-12.8,-11.9,-1.04,.13,r+.33])n.box([e,i+a,s],[3.57,.23,3.61],4481129),n.box([e,i+a+.114,s],[3.71,.067,3.7],16240001);for(let a of[-7.8,4.91]){let h=i+a;for(let[c,l,u]of[[1.72,2704733,1.77],[1.49,16240001,1.84],[1.36,2127744,1.92]])n.box([e,h,s+u],[c,c,.097],l,[0,0,Math.PI/4]);for(let c of gi)t.rod([e,h,s+2.03],[e,h+c*1.83,s+2.03],.257,.006,9631730,5),t.rod([e,h,s+2.03],[e+c*.73,h,s+2.03],.205,.008,14745599,5)}}function Ch({run:n,stone:t,glow:e},i,s,r,o=!1){let{x:a,y:h}=ye(n,i),c=-i,l=h+s,u=o?7046257:7369107,f=o?13031320:16571308,d=r/2;for(let m of[-1,0,1]){let x,p=a+m*(r+3),g=Array.from({length:33},(v,M)=>{let S=M*Math.PI/32;return[p+(d+.71)*Math.cos(S),l+(d+.71)*Math.sin(S),c+1.77]});if(o){for(let v=1;v<32;v++){let[M,S,b]=g[v];Lc(t,M,S+.38,b+.26,1.3+1.02*Math.sin(v*2.43+m),v+m)}t.tube(g.map(([v,M,S])=>[v,M+.53,S]),.21,4879687,32,6)}t.tube(g,.083,o?16571810:9851706,32,6);for(let v=1;v<32;v+=2){let[M,S,b]=g[v];e.ball([M,S,b],[.097,.097,.097],16764254)}for(let v=0;v<=22;v++){let M=v/22,S=M*Math.PI,b=m*(r+3)+d*Math.cos(S),y=a+b,E=l+d*Math.sin(S),C=t.count,w=Zt(u,1.06-.2*M);if(t.point(y,E,c+1.6,Zt(w,.8)),t.point(y,l+d+1.66,c+1.6,w),t.point(y,E,c-1.6,2303808),v&&(t.quad(x,x+1,C+1,C),t.quad(x,C,C+2,x+2)),x=C,v!==22){let _=(v+.5)*Math.PI/22;t.box([a+m*(r+3)+(d+.302)*Math.cos(_),l+(d+.302)*Math.sin(_),c+1.68],[.69,d*.142,.18],Zt(f,.72+.12*Math.cos(v*31)),[0,0,_])}}}for(let m of gi)for(let x of[d,d*3+3]){let p=a+(x+1.5)*m;t.box([p,l-11,c],[3.06,22,3.13],Zt(u,.8)),t.box([p,l+d*.5+.72,c],[3.1,d+1.71,3.16],u);for(let g=0;g<5;g++)t.box([p,l-g*2.62,c+1.57],[3.04,.098,.16],Zt(f,.78));if(t.box([p,l-.38,c],[3.82,.76,3.76],Zt(f,.76)),o)uv(t,e,p,l,c,d);else{let g=l+d+1.52,v=16765552;for(let M of[-1.29,1.29])t.box([p+M,l-8,c+1.654],[.162,14.71,.177],4078690),t.box([p+M,l+3.75,c+1.689],[.231,7.037,.257],9659464);for(let M of[l-.83,l-.67,l+.052,l+.25,l+7.23])t.box([p,M,c],[3.97,.119,3.92],M===l+.25?16775930:v);for(let M of[l+1.74,l+4.45,l+7.16]){t.box([p,M,c+1.73],[1.82,1.82,.157],3882595,[0,0,.785]),t.box([p,M,c+1.83],[1.52,1.52,.116],10503217,[0,0,.785]),e.box([p,M,c+1.941],[.693,.693,.104],v,[0,0,.785]);for(let S of gi)e.rod([p,M,c+2],[p,M+S*.91,c+2],.19,.015,16773035,5)}t.box([p,g-1.11,c],[3.64,1.91,3.6],7876140),t.box([p,g+.68,c],[3.75,2.79,3.74],9911076),e.box([p,g+.68,c+1.92],[2.84,1.72,.082],16757825);for(let M=-2;M<=2;M++)t.box([p+M*.534,g+.68,c+1.97],[.12,1.75,.13],7612213);for(let M of[g-1.1,g+2.05]){let S=Array.from({length:13},(b,y)=>[p+(y-6)*.56,M+.88*((y-6)/6)**4,c+2.44]);t.tube(S,.43,2372697,17,8),t.tube(S.map(([b,y,E])=>[b,y+.25,E]),.31,14871295,17,7),e.tube(S.map(([b,y,E])=>[b,y-.29,E+.29]),.068,v,17,5)}for(let M of[-2.21,2.21])Ah(t,e,p+M,g-1.14,c+2.33,1.36),Ah(t,e,p+M*.84,l-1.02,c+1.94,1.54)}t.box([p,l+d+2.19,c],[.79,1.34,.79],10704688),e.ball([p,l+d+3,c],[.48,.62,.48],16760141)}for(let m=-16;m<=16;m++){let x=a+m*(r*3+12)/33;t.box([x,l+d+2.5,c],[.34,1.08,.38],f),m%4===0&&(t.rod([x,l+d+2.24,c],[x,l+d+3.86,c],.187,.132,9583385),t.face([[x,l+d+3.8,c],[x+1.459,l+d+3.67,c],[x,l+d+3.019,c]],14956055))}if(t.box([a,l+d+3.07,c],[r*3+12,.173,.45],11100468),t.box([a,l+d+1.6,c],[r*3+12,.5,3.7],f),!o){t.box([a,l+d+1.42,c],[r*3+12,.46,4.02],9519401),e.box([a,l+d+1.53,c+2.07],[r*3+12,.106,.11],16764796),t.box([a,l+d+1.86,c],[r*3+12,.37,4.07],16447743);for(let m of[-(d*.73),d*.73])Ah(t,e,a+m,l+d*.81,c+1.87,2.7)}t.box([a,l+d+2,c],[r*3+12,.38,3.45],o?8297781:u)}function fv({art:n,run:t,key:e,rng:i,base:s}){let r={snow:0,bough:1,falls:2,cloud:3,meadow:3};for(let o=7;o<336;o+=22){let a=s+o,{x:h,y:c}=ye(t,a),l=i()<.5?-1:1;if(e in r&&o%3!==0){let u=16+29*i(),f=u*(.95+.49*i());n.put("islands",r[e],h+l*(26+u*.48+25*i()),c+f*(i()-.64),a,u,f,l*.25,i()<.5)}if(e!=="orbit"&&e!=="rift"){let u=38+46*i(),f=e==="cloud"?3:0;n.put("silk",e==="falls"?2:Math.floor(i()*2),h-l*(u*.45+11),c-9-18*i()+f,a,u,u*(.4+i()*.34),-l*.32)}}}function $d(n,t,e,i,s,r,o,a){let h=a==="snow",c=a==="rift",l=12,u=h?[[-1,1.18],[-.16,1],[.32,.94],[.42,.98],[.6,.83],[.76,.42],[.82,.012]]:[[-1,1.63],[-.51,1.13],[-.29,.77],[-.18,.85],[-.043,.71],[.016,.636],[.089,.48],[.178,.09]],f=Array.from({length:l},()=>t()*.42+.78),d=h?[3164019,4675460,6978457,13557500,14804223,16774133,16774373]:[16756228,14961413,6492464,3739700,2561845,4728389,6627897,10434102];for(let m=0;m<u.length;m++){let[x,p]=u[m];for(let g=0;g<l;g++){let v=n.count,S=g*re/l+.05*(t()-.5),b=f[g]*(.93+t()*.139),y=Math.cos(S),E=Math.sin(S),C=m>=u.length-3?.83:.19;if(n.point(e+r*(y*p*b+(c?(x+.24)*Math.sin(s)*1.47:0)),i+o*(x+(b-1)*(c?.39:.132)),-s+r*p*E*b,Zt(d[m],.69+b*.32+t()*.135),0,0,y,C,E),m){let w=g===0?v+l-1:v-1;n.quad(w-l,v-l,v,w)}}}}function dv(n){let{run:t,base:e,rng:i,art:s,stone:r}=n;for(let o of gi)for(let a=-4;a<336;a+=4+i()*5){let h=e+a,c=3.71+i()*7.6,l=o*(7+c*.31+i()*10),[u,f]=ne(t,h,l);if(s.put("foliage",i()<.3?1:0,u,f+c*.47-.74,h,c,c*1.21,o*(i()*.7+.06),i()<.5,o<0?13952255:16775152),o<0||i()<.27){let d=.48+i()*1.83;$d(r,i,u,f-.32,h,d*1.51,d,"snow")}if(a%17<6){let[d,m]=ne(t,h,o*6.92);s.put("foliage",0,d,m+1.944,h,3.75,5.2,.25*o)}}for(let[o,a]of[[12,-1],[54,1],[116,-1],[202,1],[277,-1]])hv(n,e+o,a);Ch(n,e+94,3.1,20),Ch(n,e+298,8.6,21)}function*pv(n){let{run:t,base:e,rng:i,art:s,stone:r,glow:o}=n,a=0;for(let h=2;h<336;h+=9+i()*9){++a%4===0&&(yield);let c=e+h,l=i()<.5?-1:1,{x:u,y:f}=ye(t,c),d=19+22*i();s.put("foliage",2,u-l*(d*.44+6),f+d*(i()*.5-.23),c,d,d,.27*l,i()<.5);let m=[u+l*2,f-4,-c],x=[u+l*10,f-1.8,-c-3],p=[u+l*(14+i()*6),f+7,-c-7];if(r.rod(m,x,2.72,1.22,8736813,12),r.rod(x,p,1.38,.39,7946534,12),s.put("foliage",2,p[0],p[1]+2,c+7,d*.63,d*.54,-l*.43),i()>.37){let g=u+l*15;r.rod([g,f-38,-c],[g+l*2,f+33,-c],4.5,2.71,7553582,15);for(let S=0;S<6;S++){let b=S*1.047;r.tube([[g+4.5*Math.cos(b),f-26,-c+4.71*Math.sin(b)],[g+3.62*Math.cos(b+.37),f-3,-c+3.62*Math.sin(b+.37)],[g+2.81*Math.cos(b+.54),f+21,-c+2.81*Math.sin(b+.54)]],.302,S%2?8737583:5255473,9,5)}let v=u+l*6;r.rod([g,f+12,-c],[v,f+16,-c+2],1.88,.53,7619884),s.put("foliage",2,v,f+22,c-2,24,17,.12);let M=f+5+i()*3;r.rod([v,f+16,-c+2],[v,M,-c+2],.036,.036,15700785,4),o.ball([v,M,-c+2],[.53,.667,.53],16751399);for(let S of[-.61,.61])r.rod([v,M+S-.08,-c+2],[v,M+S+.08,-c+2],.28,.28,9381393,8);r.rod([v,M-.64,-c+2],[v,M-1.518,-c+2],.11,.062,15739926,5)}}for(let h=0;h<448;h++){let c=e+i()*336,l=i(),u=(l<.5?-1:1)*(4+i()*2.6),f=ne(t,c,u,.14),d=Zd[h%4];r.face([f,[f[0]+.22,f[1]+.11,f[2]-.08],[f[0]+.122,f[1],f[2]+.27]],d)}}function mv({run:n,group:t,stone:e,glow:i,art:s,base:r,rng:o},a){let h=new Pt;for(let c of gi)for(let l=0;l<7;l++){let u=r+13+l*48+(c===1?18:0),{x:f,y:d}=ye(n,u),m=10+o()*16,x=f+c*(16+m*.41+o()*8),p=d+(o()-.64)*23,g=u-m*.32,v=(l+c)%3===0;s.put("islands",v?3:2,x,p+1,u,m+9,m*1.35,.12*c,l%2===0),s.put("foliage",3,x+c*3,p+5,u-3,m*.64,m*.71,c*.57,l%2===0),s.put("islands",2,x+c*m*.085,p-m*.32,g,m*1.19,m*1.81,c*.61,l%2===0),s.put("silk",2,x-c*.14*m,p-28,u-12,m*2.46,m*1.61,c*.36);let M=h.count;for(let[S,b]of[[0,0],[1,0],[1,1],[0,1]]){let y=(1-b)*2.38;h.point(x+(S-.5)*(m*.42+y)-c*(.176*m+y),p+3-(1-b)*42,-g+m*.092+y,16777215,S,b)}h.quad(M,M+1,M+2,M+3),s.put("silk",2,x-c*.28*m,p-19,u-9,m*1.71,m*.83,c*.5)}h.attach(t,a),Ch({run:n,stone:e,glow:i},r+197,6.7,22,!0)}function Kd(n){return n.shader(`
    void main(){
      float strand=grit(tex*vec2(1.9,2.62)+vec2(.0,-clock*.69));
      float speed=grit(tex*vec2(6.82,.721)+vec2(.0,clock*.5));
      float alpha=smoothstep(.04,.27,tex.y)*(1.-smoothstep(.79,1.,tex.y));
      alpha*=smoothstep(.0,.11,min(tex.x,1.-tex.x));
      vec3 c=mix(vec3(.12,.69,.79),vec3(1.,1.,1.),smoothstep(.22,.93,strand+.46*speed));
      gl_FragColor=vec4(haze(c),alpha*(.61+speed*.31));
    }
  `,{transparent:!0,depthWrite:!1})}function gv({run:n,base:t,rng:e,art:i,stone:s,group:r,paint:o,mat:a}){if(t>0){let h=new Pt;for(let l=-65;l<=65;l+=2){let[u,f,d]=ne(n,t,l),m=h.count;if(h.point(u,f-.051,d-.25,Math.abs(l+1)<3?6214622:6527286),h.point(u,f-.41-e()*.64,d+.47,4683839),h.point(u,f-4-e()*4,d+.3+e(),6649474),h.point(u,f-16-e()*2,d-8,12235727),m)for(let x=m;x<m+3;x++)h.quad(x-4,x,x+1,x-3);if(Math.abs(l)>4&&(Lc(s,u,f+.13,d+1.49,3.8+Math.sin(l)*1.8,l),Math.abs(l)%8===1)){let x=15+3*Math.sin(l*.7),p=Math.abs(l)>12&&Math.cos(l*.4)>0;i.put("islands",p?3:2,u,f-x*(p?.29:.491),t-1.62,x,x*1.14,l*.004,l>0)}Math.abs(l)%8===1&&i.put("silk",1,u,f-11-2*Math.sin(l),t-6,31,16,.12)}h.attach(r,o.stone);let c=new Pt;for(let l=0;l<=18;l++){let u=l/18;for(let f=0;f<=12;f++){let d=f/12-.5,m=c.count,x=-.94+d*(5.23+u*2.64);c.point(x,-u*u*15+.043,-t+.11+3.91*u,Fe(4574719,1131123,u),x,l*.56),l&&f&&c.quad(m-14,m-13,m,m-1)}}c.attach(r,a("falls")),i.put("silk",2,-1.32,-12,t-5.63,28,19)}for(let h=0;h<44;h++){let c=t+e()*336,l=h%2?1:-1,f=((l<0?c-t>22&&c-t<123||c-t>238:c-t>142&&c-t<248)?24+e()*12:11+e()*20)*l,[d,m]=ne(n,c,f),x=4+e()*12;i.put("foliage",3,d,m+x*.372,c,x,x*(.93+e()*.35),e()*.5-.25,e()<.5)}for(let h=0;h<2400;h++){let c=t+e()*336,l=(5.53+e()*10)*(h%2?1:-1),u=6*Math.sin((c-t)*.032)-1;if(Math.abs(l-u)<4.35||c-t>311)continue;let[f,d,m]=ne(n,c,l,-.088),x=.21+e()*.47,p=Fe(2580531,16771415,e());if(s.face([[f-.18,d,m],[f+.092,d,m-.22],[f-.15,d+x,m-.08]],[3172664,7313702,p]),h%2===0){let g=Zd[h%5];s.face([[f-.18,d+x*.76,m],[f+.046,d+x,m+.03],[f-.12,d+x+.15,m],[f-.29,d+x+.12,m-.062]],g)}}}function*xv({base:n,run:t,key:e,art:i,stone:s,glow:r,rng:o}){let a=e==="city";for(let h of gi)for(let c=0;c<23;c++){c%8===0&&(yield);let l=c*15,u=n+l,{x:f,y:d}=ye(t,u),m=7+o()*14,x=(a?24:12)+o()*(a?39:25),p=f+h*((a?20:17)+m*.44+o()*10),g=d+x*(o()-.57);if(a&&c===0){let v=s.count;for(let M of[6,16])s.point(f+h*M,d+.043,-u,12355991),s.point(f+h*M,d-2.77,-u,3679057);s.quad(v,v+2,v+3,v+1),s.box([f+h*11,d-13,-u-1],[3.74,22,3.8],2169157),r.box([f+h*11,d-.19,-u+.06],[10,.126,.128],9298428)}if(a||c%4===1){let v=p+h*m*.32,M=a?Fe(1384259,5522793,o()):16759938;s.box([v,g-29,-u],[m,58,10],M),s.box([v,g-1.16,-u],[m+1,1,11],a?7108269:14447431);for(let b of[-1,1])r.box([v+m*.48*b,g-14,-u+5.052],[.123,27,.148],a?10026239:16767362);let S=a?[16750398,16770737,2074086,5525404]:[6631218,16772497];for(let b=0;b<11;b++)for(let y=1;y<6;y++){let E=v+(y/6-.5)*m,C=g-3.5-b*2.2,w=-u+5.052,_=m*.044,A=S[Math.floor(o()*S.length)],R=r.count;r.point(E-_,C-.63,w,A),r.point(E+_,C-.63,w,A),r.point(E+_,C+.63,w,A),r.point(E-_,C+.63,w,A),r.quad(R,R+1,R+2,R+3)}}if(i.put("port",a?3:c%5===1?0:1,p-h*(a?1:1.4),g-(a?8:5),u-6,m*(a?1.57:1.38),x,.37*h,c%2===0),a){let v=p-h,M=g-8-x*.481;s.box([v,M-27,-u+5.31],[m*1.43,54,7.2],1909574),s.box([v,M,-u+5.31],[m*1.51,1.17,7.88],7301509),r.box([v,M+.521,-u+9.27],[m*1.52,.134,.11],16764060);for(let S=-3;S<=3;S++)r.box([v+S*m*.214,M-16,-u+8.99],[.11,31,.081],S%2?4409234:15051632)}if(c%9===(h>0?4:0)&&i.put("port",2,f-h*24,d+11,u+5,19,12,-.42*h,h===1),!a){let[v,M]=ne(t,u,h*5.88);s.box([v,M+.09,-u],[.24,.26,.73],16758344)}}}function yv({run:n,base:t,art:e,stone:i,rng:s}){for(let r=0;r<12;r++){let o=t+r*27,{x:a,y:h}=ye(n,o),c=12+s()*20;if(e.put("silk",3,a-15-c*.58,h+.81,o,c,c*.81,.35),r%3===0){let l=a-(17+s()*13);i.rock([l,h-1,-o],[3,3.52,3],2373204),i.rod([l,h+1,-o],[l,h+12,-o],.127,.1,5580086),i.face([[l,h+12,-o],[l-4,h+3.5,-o],[l+.43,h+3,-o]],16771517)}}}function vv({run:n,base:t,stone:e,glow:i,rng:s,art:r}){for(let o=0;o<16;o++){let a=(o-7.5)*5.1,h=t+1.3+Math.cos(o*3.1)*4;r.put("silk",2,a,-6.18+.59*Math.abs(a%3.7),h,23,14,.22*Math.sin(o),o%2===0,16766131)}for(let o=0;o<142;o++){let a=t+s()*336,{x:h,y:c}=ye(n,a),l=o%2?1:-1,u=2.4+s()*6,f=c-6+Math.pow(s(),2)*24,d=h+l*(11+u+s()*22);if($d(e,s,d,f,a,u,39,"rift"),o%3===0){let m=d-l*u*.821,x=[[m+l*1.42,f,-a],[m,f-1.84,-a-1.7],[m+l*.37,f-4,-a],[m-l*1.42,c-13.7,-a-.54]];i.tube(x,.091,16742930,9,4);for(let p=0;p<8;p++){let g=1.17+p*.193,v=d-l*(u+Math.sin(p*4)*1.1),M=c-11+p*.7;e.rock([v,M,-a+.56*p],[g,g*2.3,g*1.2],Zt(5775673,.73+p*.08),[p*.143,p,p*.093])}r.put("silk",2,d,c-7,a-2,15,7,.16,l<0,16733472)}}}function*jd(n,t){switch(fv(n),n.key){case"snow":dv(n);break;case"bough":yield*pv(n);break;case"falls":mv(n,t);break;case"meadow":gv(n);break;case"rail":case"city":yield*xv(n);break;case"tide":yv(n);break;case"rift":vv(n);break}}var _v={transparent:!0,blending:yn,depthWrite:!1},Qd={fox:16748850,hare:7588607,deer:7864272,cat:15103487},Rh=16764757;function tp(n,t){let e,i,s,r,o={value:Te(Rh)},a={value:0},h=t.shader(`
    uniform float opacity;
    uniform vec3 tone;
    void main(){
      float v=abs(tex.y-.5)*2.;
      float shimmer=.75+.25*sin(tex.x*18.-clock*4.);
      float amount=(1.-v)*.51+pow(max(0.,1.-v),9.)*.95;
      gl_FragColor=vec4(mix(tone,ink,.43),amount*opacity*shimmer);
    }`,_v,{tone:o,opacity:a}),c=new Pt,l=52;for(let v of[-1,1])for(let M=0;M<=l;M++){let S=c.count;for(let b of[-1,1])c.point(0,0,0,v<0?16772002:15989503,M/l,(b+1)*.5);M&&c.quad(S-2,S-1,S+1,S)}let u=c.attach(n,h);u.frustumCulled=!1;let f=u.geometry.attributes.position;f.setUsage(no);let d=new Pt;for(let v=0;v<=72;v++){let M=v/72,S=re*M;for(let b of[-1,1])d.point((1+.19*b)*Math.sin(S),0,(1+.19*b)*Math.cos(S),16772030,M,.5+.5*b);v&&d.quad(v*2-2,v*2-1,v*2+1,v*2)}let m=Array.from({length:3},()=>{let v={value:0},M={value:Te(Rh)},S=h.clone();S.uniforms={...h.uniforms,opacity:v,tone:M};let b=d.attach(n,S);return b.visible=!1,{alpha:v,tone:M,wave:b,born:0}}),x=0;function p(v,M,S){let b=m[x++%m.length],{wave:y,alpha:E,tone:C}=b;y.visible=!0,y.position.copy(v),y.position.y+=.044,b.born=M.time,b.hurt=S,E.value=1,C.value.copy(Te(S?15604497:Qd[M.stats.hero]))}function g(v,M,S,b,y){if(v!==e||v.time<i){e=v,s="";for(let _ of m)_.wave.visible=!1}if(i=v.time,u.visible=!1,S||v.status!=="playing"){for(let _ of m)_.wave.visible=!1;return}for(let _ of v.events)["jump","land","hit","skill","revive"].includes(_.type)&&p(M,v,_.type==="hit"),(_.type==="revive"||_.type==="skill"||_.type==="rush")&&(s=_.type==="skill"?v.stats.hero:_.type,r=i+{fox:1.41,hare:1.16,deer:2.99,cat:2.2,revive:1.62,rush:.72}[s],o.value.copy(Te(Qd[s]??Rh)));for(let _ of m){if(!_.wave.visible)continue;let A=Jt((i-_.born)/.39,0,1);if(A>=1){_.wave.visible=!1;continue}_.wave.position.z=M.z+.5+A*2.3,_.wave.position.y=M.y+(_.hurt?.6:0)+.06,_.wave.rotation.set(_.hurt?1.39:b,0,y);let R=.36+3.1*A;_.wave.scale.set(R,1,R*(_.hurt?.71:1)),_.alpha.value=(1-A)*(1-A)*.89}if(!s||i>=r)return;u.visible=!0,u.position.copy(M),a.value=zt(0,.32,r-i)*.92;let E=s==="hare",C=s==="revive",w=s==="deer";for(let _=0;_<2;_++){let A=_?1:-1;for(let R=0;R<=l;R++){let D=R/l,N=i*3.91+A*.5+D*re*.84,O=Math.sin(Math.PI*D),U,k,F;if(C){let rt=Math.abs(Math.sin(D*Math.PI*6));U=A*(.22+1.99*O+rt*.25*O),k=1.13+2.17*D-.52*Math.cos(Math.PI*D)-.51*rt*O,F=.4-.27*O}else if(w){let rt=re*D,j=Math.sin(rt*3)*.22;U=A*(1.32+j)*Math.cos(rt+i),k=.97+.56*Math.sin(rt*3+i)+.33*A,F=A*1.18*Math.sin(rt+i)}else if(E)U=A*(.23+O*1.52),k=.22+D*1.23,F=.18+D*3.15;else{let rt=s==="cat"?1.18:.83;U=A*(.31+D*1.5+Math.sin(N)*O*rt),k=.32+rt*.59*(1+Math.cos(N))*O+D*.47,F=4.3*D-.21}let V=(E?.31:C?.45:.205)*O,q=(_*(l+1)+R)*2;f.setXYZ(q,U-V*.37*A,k-V,F),f.setXYZ(q+1,U+V*.37*A,k+V,F)}}f.needsUpdate=!0}return{update:g,dispose(){for(let v of m)v.wave.material.dispose()}}}var bv=`
  void main(){
    vec2 q=tex*2.-1.;
    float l=length(q);
    float a=pow(max(0.,1.-l),2.);
    gl_FragColor=vec4(ink,a*.77);
  }`,Ph={transparent:!0,depthWrite:!1,blending:yn};function ho(n,t,e,i=0,s=0,r=0){let o=n.count;for(let[a,h]of[[0,0],[1,0],[1,1],[0,1]])n.point(i+(a-.5)*t,s+(h-.5)*t,r,e,a,h);n.quad(o,o+1,o+2,o+3)}function Ih(n,t,e,i=4,s=0,r=0){let o=e?[16775644,16753951,16770423,16774326]:[16730148,10752819,15076645,3739703];for(let a=0;a<i*2;a++){let h=u=>{let f=u*re/(i*2),d=u%2?t*.278:t;return[s+d*Math.cos(f),r+d*Math.sin(f)*1.27,0]},c=h(a),l=h(a+1);n.face([c,l,[s,r,t*.244]],[o[a%4],o[a%4],e?16777215:16750361]),e&&n.rod(c,l,t*.028,t*.028,12869901,4),n.face([c,l,[s,r,-t*.244]],[o[a%4],o[a%4],e?16777215:16734278])}}function Mv(n,t,e){let i=new Pt,s=new Pt,r=new de;if(n==="star")Ih(i,.526,!0),s.ring([0,0,0],.356,.012,16756291,[0,0,.41],16,re*.79),ho(s,2.18,16157197);else if(n==="meteor"){let o=new de,a=new Pt,h=new Pt;a.ball([0,0,0],[.86,.89,.76],6427446);for(let c=0;c<11;c++){let l=Math.cos(c*2.4)*.75,u=Math.sin(c*2.4)*.75;a.ball([l,Math.sin(c)*.51,u],[.27,.36,.28],c%3?15156769:16756058),a.rod([l,0,u],[l*.5,2.8+Math.cos(c),u*.5],.19,.01,16737338)}ho(h,5.3,16732197),a.attach(o,t.porcelain),h.attach(o,e),r.add(o),i.ring([0,.14,0],1.35,.084,16725526,[1.57,0,0]),i.ring([0,.14,0],1.12,.05,16756036,[1.57,0,0]);for(let c of[-1,1])i.rod([c,.14,0],[c*1.7,.14,0],.1,.03,16749149)}else if(n==="shard"||n==="spire"){for(let[o,a]of[[-.53,.87],[0,1.49],[.55,.81]]){let h=Bt(o,a*.74-.61,0),c=Bt(o*1.38,a*1.72-.58,0);for(let l=0;l<6;l++){let u=f=>h.clone().add(Bt(.46*Math.cos(f*re/6),0,.44*Math.sin(f*re/6))).toArray();i.face([u(l),u(l+1),c.toArray()],[3937597,l%2?10753074:6624314,16726297]),i.face([u(l),u(l+1),[o*.87,-.73,0]],[15931681,7148854,3411765]),l%2===0&&i.rod(u(l),c.toArray(),.032,.012,16748072,4)}}i.ring([0,-.638,0],1.21,.047,16724770,[1.57,0,0]),ho(s,5.1,15670282);for(let o of[-1,1])i.rod([0,2.44,0],[o*.45,1.927,0],.072,.062,16724757,6)}else{let o=n==="red"?16728861:16761424;for(let a of[-1,1]){let h=a<0?Math.PI:0;i.ring([0,0,0],2.28,.049,o,[0,0,h+.085],32,Math.PI-.17),i.ring([0,0,0],2.42,.017,16772009,[0,0,h+.201],28,Math.PI-.402),Ih(i,.347,!0,4,a*2.36,0),ho(s,1.62,o,a*2.36);for(let c=0;c<13;c++){let l=h+.234+c*.221,u=c%3===0?2.66:2.52;i.rod([2.412*Math.cos(l),2.412*Math.sin(l),0],[u*Math.cos(l),u*Math.sin(l),0],.024,.019,o,4)}if(n==="red")for(let c of[.63,.12])i.rod([a*.65,c,0],[0,c-.32,0],.077,.08,16729885,6)}Ih(i,.468,!0,4,0,2.41),ho(s,2.11,o,0,2.41,0),s.ring([0,0,0],2.28,.141,o)}return i.attach(r,t.clear),s.attach(r,e),r}function Sv(n,t){let e=t.shader(bv,Ph),i={},s={};for(let o of["star","shard","spire","meteor","ring","red"])i[o]=Mv(o,t,e),s[o]=[];function r(o){let a={star:0,ring:0,shard:0,spire:0,meteor:0,red:0};for(let h of o.items){if(h.type==="gap"||h.passed||h.d>o.d+139)continue;let c=h.type==="gate"?o.speed>25?"red":"ring":h.type,l=a[c]++;if(!s[c][l]){let v=i[c].clone();n.add(v),s[c].push(v)}let u=s[c][l];u.visible=!0;let f=h.d-o.d,d=c==="star";if(c==="meteor"){let v=u.children[0];v.position.y=.92+Math.min(32,Math.pow(f/Math.max(14,o.speed),1.5)*7.3),v.rotation.y=o.time*3.9}let m=c==="meteor"?0:c==="spire"?1.6:d?.86+.12*Math.sin(o.time*3+h.d):c==="shard"?.769:1.43,x=d&&o.items.find(v=>v.type==="gap"&&h.d>=v.d-10&&h.d<=v.d+v.width+8),p=ei(o,h.d)+(x?2.7*Math.sin(Math.PI*(h.d-x.d+10)/(x.width+18)):0);u.position.fromArray(ne(o,h.d,h.x,p+m+.104)),u.rotation.set(0,Math.sin(o.time*1.7+h.d)*.175,d?Math.sin(h.d*4+o.time*2)*.183:0);let g=zt(139,99,f)*(d?Jt(.97+f*.012,1,1.75):1);u.scale.set(g,c==="spire"?g*2.22:g,g)}for(let h of Object.keys(s))for(let c=a[h];c<s[h].length;c++)s[h][c].visible=!1}return{update:r,dispose(){for(let o of Object.values(i))o.traverse(a=>a.geometry?.dispose())}}}var ds=32;function ep(n){return n.ward>0?11206588:n.style?.\u7279\u6548==="ice-spark"?7462655:{fox:16756264,hare:9300735,deer:16746021,cat:15620863}[n.stats.hero]}function wv(n,t){let e=[],i={value:Bt(1,1,1)},s=t.shader(`
    uniform vec3 tone;
    void main(){
      float w=pow(1.-abs(2.*tex.x-1.),1.6);
      float streak=grit(vec2(tex.x*4.1,tex.y*1.7-clock*.9));
      gl_FragColor=vec4(mix(ink,tone,.8),w*(1.-tex.y)*(.22+.45*streak));
    }`,Ph,{tone:i});for(let o of[-1,1,0]){let a=new Pt;for(let c=0;c<=ds;c++){let l=a.count,u=o===0?16218386:16768909;a.point(0,0,0,u,0,c/ds),a.point(0,0,0,u,1,c/ds),c&&a.quad(l-2,l-1,l+1,l)}let h=a.attach(n,s);h.frustumCulled=!1,e.push({offset:o,mesh:h,p:h.geometry.attributes.position})}let r=[];return(o,a,h,c)=>{i.value.copy(Te(ep(o))),(!r.length||r[0].d>o.d||r[0].d+16<o.d)&&(r.length=0),(!r.length||r[0].d+.22<o.d)&&r.unshift({pos:a.clone(),lean:c,d:o.d,wing:h}),r.length>ds+1&&(r.length=ds+1);for(let{offset:l,p:u}of e){for(let f=0;f<=ds;f++){let d=f/ds,m=f===0?{pos:a,wing:h,lean:c}:r[Math.min(r.length-1,f-1)],x=l*(.217+m.wing*2.176),p=(l===0?.438:.089)*(1+d*.41+(o.boost?.51:0)),g=m.pos,v=g.x+x-.176+Math.sin(o.time*5+d*9)*d*.14,M=g.y+.104+x*m.lean+m.wing*Math.abs(l)*.28+.043*Math.sin(d*9),S=g.z+(m.wing&&l?.52:.563);u.setXYZ(f*2,v-p,M,S),u.setXYZ(f*2+1,v+p,M,S)}u.needsUpdate=!0}}}function Ev(n,t){let s=fn(1702),r=Array.from({length:680},()=>({x:0,y:0,z:0,v:Bt(),color:Bt(),age:0,life:0,size:0})),o=360,a=new Pe,h=new Float32Array(680*3),c=new Float32Array(680*4);a.setAttribute("position",new Ge(h,3)),a.setAttribute("shine",new Ge(c,4));let l=t.shader(`
    varying vec4 tint;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float r=length(p);
      float a=pow(clamp(1.-r,0.,1.),2.);
      float star=max(0.,1.-min(abs(p.x),abs(p.y))*17.);
      gl_FragColor=vec4(tint.rgb,(a*1.8+star*.47*(1.-r))*.76);
    }`,{...Ph,vertexShader:`
      attribute vec4 shine;
      uniform float height;
      varying vec4 tint;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(height*shine.a/max(1.,-mv.z),0.,42.);
        tint=shine;
      }`},{height:{value:600}}),u=new is(a,l);u.frustumCulled=!1,n.add(u);function f(d,m,x,p,g,v){for(let M=0;M<m;M++){let S=r[o++];o===680&&(o=360),S.x=d.x+(s()-.5)*x,S.y=d.y+.111,S.z=d.z+.528,S.v.set((s()-.5)*v,s()*v*.69,-(1.9+s()*7)),S.life=.17+s()*.53,S.age=0,S.size=g*(.6+s()*.88),S.color.copy(p)}}return(d,m,x,p,g,v)=>{l.uniforms.height.value=p;let M=Te(Re[d.key].dust),S=Te(ep(d));if(!g){f(m,Math.min(10,Math.ceil(x*(d.boost?148:76))),.56,S,.124,3.4),v<.15&&(d.key==="snow"||d.key==="meadow"||d.key==="tide")&&f(m,Math.ceil(x*165),1.28,M,.16,4.96);for(let b of d.events)(b.type==="star"||b.type==="skim"||b.type==="ring")&&f(m.clone().add(Bt(0,.73,-.61)),b.type==="star"?12:47,.54,S,.193,8.7),["revive","jump","skill"].includes(b.type)&&f(m,b.type==="jump"?32:84,1.42,b.type==="revive"?Te(16773030):S,.248,11),(b.type==="hit"||b.type==="land")&&f(m,63,.64,b.type==="hit"?Te(16726040):M,.262,10.7)}for(let b=0;b<680;b++){let y=r[b];b<360?((!y.life||y.z>m.z+2||y.z<m.z-83)&&(y.x=m.x+(s()-.5)*52,y.y=m.y-4+s()*22,y.z=m.z-(y.life?63+s()*18:s()*78),y.color.copy(M),y.size=.031+s()*.185,y.life=1),y.x+=.68*x*Math.sin(b+d.time),y.y+=x*(d.key==="rift"?4:d.key==="orbit"?.04:-1.63)):y.age<y.life&&(y.age+=x,y.x+=y.v.x*x,y.y+=y.v.y*x,y.z+=y.v.z*x,y.v.y-=x*10);let E=b<360?!g||b<83:y.age<y.life;h[3*b]=y.x,h[3*b+1]=y.y,h[3*b+2]=E?y.z:m.z+30,c.set([y.color.x,y.color.y,y.color.z,y.size*(1-y.age/(y.life||1))],4*b)}a.attributes.position.needsUpdate=!0,a.attributes.shine.needsUpdate=!0}}function np(n,t){let e=Sv(n,t),i=tp(n,t),s=wv(n,t),r=Ev(n,t),o=new Oe(new di(3.66,4.71),t.shader(`
    uniform float strength;
    void main(){
      float t=length(tex-.5)*2.;
      gl_FragColor=vec4(.03,.05,.20,.67*strength*pow(max(0.,1.-t),1.85));
    }`,{transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2},{strength:{value:1}}));return n.add(o),{update(a,h,c,l,u,f,d,m,x,p){e.update(a),i.update(a,c,d,m,l),s(a,c,u,l),p||r(a,c,h,f,d,u);let g=a.key==="city"&&a.d%336>147&&a.d%336<282;o.visible=u<.98&&!g&&!a.items.some(v=>v.type==="gap"&&v.d<=a.d&&v.d+v.width>a.d),o.position.fromArray(ne(a,a.d,a.x,.104)),o.material.uniforms.strength.value=(1-u)*Jt(1-x*.19,0,1),o.rotation.set(-Math.PI/2+m,0,0),o.rotateY(.01)},dispose(){e.dispose(),i.dispose()}}}var Rn=[-1,1],We=16758350,Be=1515835,uo=12338729,ps=544862,Dh=16771213;function Lh(n,t,e,i,s,r=!1){let o=ne(t,e-2,i,s),a=ne(t,e+2,i,s);n.position.fromArray(ne(t,e,i,s)),n.rotation.set((r?-1:1)*Math.atan2(a[1]-o[1],4),-Math.atan2(a[0]-o[0],4)+(r?Math.PI:0),0,"YXZ")}function ip(n,t){let e=new de,i=new Pt,s=new Pt;i.box([0,1.55,0],[4.28,.57,13],Be),i.box([0,1.77,0],[4.46,.24,13.2],uo),i.box([0,1.92,0],[4.51,.128,13.27],We);for(let h of Rn){for(let c of[-4.8,-2.4,2.4,4.8]){let l=h*1.91;i.rod([l-.25,.99,c],[l+.25,.99,c],1.01,1.01,Be,14),i.rod([l,.99,c],[l+h*.28,.99,c],.881,.881,uo,14),i.rod([l,.99,c],[l+h*.327,.99,c],.39,.39,We)}i.box([h*2.29,.72,0],[.11,.18,9.85],We),s.box([h*1.69,1.37,6.53],[.54,.42,.11],Dh)}let r=t?-2:6.3,o=(r-6.3)/2,a=r+6.3;if(i.box([0,3.54,o],[4.12,3.31,a],t?uo:ps),i.box([0,4.033,o],[4.17,1.72,a+.028],We),i.box([0,5.31,o],[4.57,.23,a+.33],Be),i.rod([0,5.26,o-a*.5],[0,5.26,o+a*.5],1.38,1.38,ps,16),!t)for(let h=-5.28;h<r;h+=2.06)i.rod([0,5.26,h-.71],[0,5.26,h-.632],1.405,1.405,11433283,16);for(let h of Rn){for(let c of[2.17,2.96,5.05,5.39])i.box([h*(c>5?2.28:2.08),c,o],[.075,.067,a+.05],We);for(let c=-5.28;c<r;c+=2.06){i.box([h*2.103,4.07,c],[.064,1.53,1.83],Be);let l=(f,d)=>[h*2.143,4.07+f,c+d],u=Zt(16756305,.84+.16*Math.sin(c*4.4));s.face([l(-.64,-.78),l(-.64,.78),l(.64,.78),l(.64,-.78)],[u,16772522,16766321,16756814]),i.box([h*2.165,4.36,c],[.061,.083,1.61],Be),i.box([h*2.175,3.36,c],[.166,.093,1.88],We),i.box([h*2.122,2.56,c],[.04,.42,.42],We,[.785,0,0]),i.box([h*2.161,2.56,c],[.048,.265,.265],ps,[.785,0,0]),i.box([h*2.12,4.07,c-.98],[.14,2.18,.131],Be),i.box([h*1.79,5.49,c],[.69,.14,1.94],Zt(4688e3,.81+.2*Math.sin(c))),i.box([h*2.18,4.07,c],[.08,1.35,.092],ps)}for(let c of[r+.045,-6.34])s.box([h*1.071,4.12,c],[1.41,1.27,.065],Dh),i.box([h*1.071,4.1,c],[.075,1.43,.11],ps),i.box([h*1.071,4.39,c],[1.53,.08,.11],ps),i.box([h*1.79,2.76,c],[.23,.95,.13],Be),s.box([h*1.79,2.85,c],[.19,.33,.16],16733984)}if(t){i.rod([0,3.36,-2.05],[0,3.36,6.27],1.64,1.64,ps,24);for(let h of[-1.91,.16,2.23,4.29,6.11])i.rod([0,3.36,h],[0,3.36,h+.137],1.69,1.69,We,24);i.rod([0,3.36,6.23],[0,3.36,6.58],1.56,1.43,Be,24),i.ring([0,3.36,6.59],1.22,.093,We),i.rod([0,3.36,6.52],[0,3.36,6.714],.57,.61,We,12),s.ball([0,3.36,6.711],[.49,.49,.21],16775084),i.ball([0,4.71,.39],[.71,1.4,.71],We),i.rod([0,4.74,4.39],[0,6.79,4.39],.69,.557,Be,14),i.rod([0,6.58,4.39],[0,7.46,4.39],.543,1.071,uo,14),i.rod([0,7.46,4.39],[0,7.61,4.39],1.13,1.13,We,14);for(let h=-5;h<=5;h++)i.rod([h*.347,1.67,6.574],[h*.42,.46,7.54],.081,.11,uo,5);for(let h of Rn)i.rod([h*1.69,3.51,-2],[h*1.69,3.51,6.4],.126,.126,We)}return i.attach(e,n.porcelain),s.attach(e,n.clear),e}function*Tv({group:n,paint:t,run:e,base:i,stone:s,glow:r}){for(let l of Rn)for(let u=0;u<336;u+=3){u%84===0&&(yield);let f=i+u,d=l*11.51,m=(p,g,v=0)=>ne(e,f+v,d+p,-3.7+g),x=(p,g,v,M)=>{s.face([m(p-g,v),m(p+g,v),m(p+g,v,3),m(p-g,v,3)],M)};x(0,2.78,-.32,5978431);for(let p=0;p<3;p++)s.face([m(-2.47,-.183,p),m(2.47,-.183,p),m(2.47,-.183,p+.477),m(-2.47,-.183,p+.477)],10246192);for(let p of Rn)x(p*1.93,.161,0,We),s.face([m(p*2.78,-.33),m(p*2.78,-2.1),m(p*2.78,-2.1,3),m(p*2.78,-.33,3)],4796731),u%18===0&&s.box(m(p*1.32,-10),[.69,17,.96],5648441)}yield;let a=ip(t,!0);yield;let h=ip(t,!1),c=Rn.map((l,u)=>{let f=Array.from({length:6},(v,M)=>(M?h:a).clone());n.add(...f);let d=new de;n.add(d);let m=t.steam??(t.steam=t.shader(`
      void main(){
        vec2 uv=tex-.5;
        float eddy=grit(world.xy*.146+uv*.52-vec2(clock*.013,clock*.126));
        float opacity=1.-smoothstep(.18,.49,length(uv)+(eddy-.43)*.48);
        gl_FragColor=vec4(haze(mix(mist,vec3(.941,.862,.807),eddy)),opacity*.68);
      }`,{transparent:!0,depthWrite:!1})),x=new Pt;x.face([[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]],16777215);let p=x.mesh(m),g=Array.from({length:10},()=>p.clone());return d.add(...g),(v,M)=>{let S=u?184+v*.21:193-v*.62;for(let b=0;b<f.length;b++){let y=S+(u?-1:1)*b*13.7,E=f[b];E.visible=y>0&&y<331&&y-v>-14&&y-v<169,E.visible&&Lh(E,e,i+y,l*11.51,-3.68,!!u)}if(d.visible=S-v>-43&&S-v<140,d.visible)for(let b=0;b<g.length;b++){let y=(b*.1+M*.66)%1,E=i+S+(u?1:-1)*(4.4-y*22),C=ne(e,E,l*11.51+Math.sin(y*6)*1.17,4.12+y*10.2);g[b].position.fromArray(C),g[b].scale.setScalar((3.32+15*y)*(1-zt(.64,1,y)))}}});for(let l=3;l<69;l+=12)for(let u of Rn){let[f,d,m]=ne(e,i+l,u*5.61),x=1.17+l%7*.37;s.box([f,d+x*.5-.37,m],[1.19,x+1,1.42],12144178),s.box([f,d+x+.02,m],[1.48,.36,1.72],6043443),r.box([f,d+x-.49,m+.732],[.76,.42,.081],Dh)}for(let l=74;l<=174;l+=5){let u=i+l;for(let f of Rn){let d=(m,x)=>ne(e,u+x,m*f,.069);for(let m of[1.77,4.1])s.face([d(m-.097,0),d(m+.097,0),d(m+.097,5),d(m-.097,5)],We)}}return l=>{for(let u of c)u(l.d-i,l.time)}}function Av(n,t){let e=new de,i=new Pt,s=new Pt,r=new Pt,o=13752554;function a(c,l){for(let f=0;f<l.length;f++){let[d,m,x,p,g]=l[f];for(let v=0;v<16;v++){let M=v*re/16,S=Math.cos(M),b=Math.sin(M),y=A=>Math.abs(A)<.001?0:Math.sign(A)*Math.pow(Math.abs(A),.307),E=Math.sign(S)*Math.pow(Math.abs(S),2.3),C=Math.sign(b)*Math.pow(Math.abs(b),2.3),w=f===0?-.5:f===l.length-1?.99:f===l.length-2?.45:.09,_=c.count;if(c.point(m*y(S),d,x+p*y(b),g,0,0,E,w,C),f){let A=v===0?_+16-1:_-1;c.quad(A-16,_-16,_,A)}}}}a(i,[[.271,.966,0,2.119,Be],[.389,1.065,0,2.223,Be],[.429,1.076,0,2.266,o],[.47,1.079,0,2.261,Zt(t,.61)],[.571,1.121,0,2.297,t],[.876,1.13,0,2.296,t],[.968,1.115,0,2.251,Zt(t,.89)],[1.034,1.071,-.021,2.203,t],[1.107,1.031,-.018,1.722,t],[1.15,.127,-.01,.121,t]]),a(r,[[1.073,1.029,.136,1.624,1517384],[1.219,1.016,.146,1.53,2048612],[1.617,.94,.17,1.132,3164021],[1.66,.915,.161,1.05,5736098]]),a(i,[[1.603,.959,.17,1.146,3679826],[1.646,.944,.17,1.136,o],[1.694,.941,.159,1.079,t],[1.743,.87,.157,1.022,t],[1.784,.691,.146,.929,t],[1.79,.082,.13,.11,t]]);for(let c of Rn){for(let l of[-1.416,1.411]){let u=c*1.143;i.rod([u*.775,.391,l],[u,.391,l],.402,.402,1052193,12),i.rod([u,.391,l],[u*1.018,.391,l],.276,.276,o,12),i.rod([u*1.018,.391,l],[u*1.019,.391,l],.183,.183,Be,10),s.rod([u*1.019,.391,l],[u*1.024,.391,l],.069,.069,9238271,8)}i.rod([c*.892,1.648,-.839],[c*.993,1.061,-1.324],.043,.067,t,5),i.rod([c*.913,1.648,1.19],[c*.993,1.064,1.609],.058,.143,t,5),i.rod([c*.952,1.651,0],[c*1.044,1.046,0],.057,.07,Be,4),i.box([c*1.121,.805,.142],[.017,.029,3.72],o),i.ball([c*1.113,1.225,-.994],[.235,.093,.15],t),i.box([c*.694,.76,2.213],[.72,.198,.165],Be);for(let l=0;l<3;l++)s.box([c*(.476+l*.177),.747,2.31-l*.012],[.135,.129,.066],l===2?16750884:16720428);i.box([c*.736,.779,-2.215],[.618,.255,.22],Be),s.box([c*.748,.816,-2.326],[.553,.106,.039],10550015),i.box([c*.857,1.75,.169],[.036,.029,1.723],o)}i.box([0,.683,2.303],[.516,.217,.057],3486547),s.box([0,.692,2.339],[.43,.166,.032],16765850),i.box([0,.604,-2.275],[.96,.3,.124],Be);for(let c of[-2.35,2.35])s.box([0,.496,c],[1.6,.028,.032],16749639);let h=n.autoGlass??(n.autoGlass=n.shader(`
    void main(){
      vec3 reflection=distant()*vec3(.52,.65,.86);
      float glint=.46+.34*sin(world.x*.67-world.z*.081+N.y*5.2);
      vec3 c=mix(ink,reflection,.44+glint*.44)+vec3(.1,.168,.252)*glint;
      gl_FragColor=vec4(haze(c),1.);
    }`));return i.attach(e,n.porcelain),s.attach(e,n.clear),r.attach(e,h),e}function*Cv({run:n,base:t,group:e,paint:i,stone:s,glow:r}){let o=[];for(let l of[16726585,16755999,3964125,5961195,15627946])o.push(Av(i,l)),yield;let a=[];for(let l of Rn){for(let u=0;u<11;u++){let f=o[(u+(l>0?0:3))%5].clone();e.add(f),f.scale.setScalar(1.64),a.push({side:l,obj:f,x:l*(u%2?10.04:13.14),start:u*36.461+(l>0?-87:38)})}for(let u=0;u<336;u+=21){let[f,d,m]=ne(n,t+u,l*15.2,-2.4);s.box([f,d+3.6,m],[.23,9.1,.231],5470356),s.rod([f,d+8,m],[f-l*3,d+9,m],.18,.11,8624837,5),r.box([f-l*3,d+8.94,m],[1.46,.211,.61],16756600)}}let h=[1,0,3].map(l=>{let u=o[l].clone();return u.scale.set(4.68,3.09,4.97),e.add(u),u}),c=[194,220,245].map(l=>{let u=n.items.find(f=>f.type==="star"&&Math.abs(f.d-t-l)<=6);return{s:l,x:(u?.x??0)*.54}});for(let l=0;l<22;l++){let u=t+107+l*1.447;for(let f of Rn){let d=ne(n,u,f*6.4,-.13),m=ne(n,u+1.49,f*6.4,-.13);s.face([d,m,[m[0],m[1]-.67,m[2]],[d[0],d[1]-.67,d[2]]],12352399)}}return l=>{let u=l.d-t;for(let{side:f,obj:d,x:m,start:x}of a){let p=x+u*(f>0?.47:-.392);if(d.visible=p-u>-9&&p-u<144&&p>=4&&p<=332,d.visible){let g=co(p);Lh(d,n,t+p,m,g-.019,f<0)}}for(let f=0;f<h.length;f++){let d=h[f],m=c[f],x=t+m.s+(u-m.s)*.124;d.visible=u>32&&u<269,d.visible&&Lh(d,n,x,m.x,-5.675)}}}function Rv({group:n,run:t,base:e,paint:i,art:s}){let r=new Pt,o=16306586,a=10306091,h=1520724;r.rod([0,0,-9.2],[0,0,3],.824,2,o,21),r.rod([0,0,2],[0,0,5.73],2.06,1.62,o,21),r.rod([0,0,5.53],[0,0,6.07],1.7,1.48,a,21),r.rod([0,0,6.04],[0,0,6.51],1.48,1.32,Be,21),r.ball([0,1.46,2.61],[1.55,1.348,2.141],h),r.ball([0,1.798,2.25],[1.61,1.087,1.09],a),r.ball([0,0,6.67],[.67,.67,.68],We);for(let u of Rn){r.rod([0,.093,6.72],[u*2.51,u*2.972,6.94],.191,.367,Be,7),r.rod([u*2.31,u*2.81,6.94],[u*2.649,u*3.124,6.96],.399,.247,We,7),r.box([u*3.151,.1,-8.39],[6.28,.27,2.37],a,[0,u*.26,0]);let f=u>0?-.24:.146;r.box([u*5.22,.32,1.26],[10.28,.513,3.58],o,[0,u*.147,f]),r.box([u*8.61,.32+f*u*3.39,.76],[1.7,.58,3.63],a,[0,u*.147,f]);for(let d=0;d<5;d++){let m=.63-d*1.519;r.ball([u*(1.64+.099*m),.571,m],[.14,.393,.428],h)}}r.face([[0,0,-10],[0,4.84,-10],[0,5.08,-9.26],[0,0,-5.26]],a),r.box([0,3.426,-9.3],[.207,.38,1.77],o),r.rod([0,0,-6.25],[0,0,-5.48],1.217,1.299,a,21);let c=r.attach(n,i.stone),l=ne(t,e+289,-16,.55);c.position.fromArray(l),c.rotation.set(-.08,.95,-.28),c.scale.setScalar(1.39);for(let u=0;u<4;u++)s.put("foliage",3,l[0]-12+u*3,l[1]+2,e+294,14,12,u*.12)}function*sp(n){if(n.key==="rail")return yield*Tv(n);if(n.key==="city")return yield*Cv(n);n.key==="meadow"&&Rv(n)}var Iv=`
  attribute vec3 color;
  uniform float clock, motion;
  varying vec3 ink,world,N,E;
  varying vec2 tex;
  varying float range;
  mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  void main(){
    float t=clock*motion;
    float a=uv.y;
    float phase=a+t*(1.1+.3*sin(a));
    vec3 local=normal,center=position;
    ink=color;
    if(uv.x==0.){
      // Curled leaves rock around the midrib and spin in a warm updraft.
      local.xz=turn(phase*2.1)*local.xz;
      local.xy=turn(.7*sin(phase*1.8))*local.xy;
      local.zy=turn(phase*.52)*local.zy;
      center.x+=1.65*cos(phase*.86)+.53*sin(phase*1.48);
      center.y+=1.28*sin(phase*.73)+.26*cos(phase*2.3);
    }else if(uv.x<1.5){
      // Both pairs of wings fold around the same spine.
      float beat=sin(a+t*(21.+3.7*sin(a)));
      local.xy=turn(-uv.x*(.32+.97*beat))*local.xy;
      local.yz=turn(.61)*local.yz;
      local.xz=turn(.65*sin(phase))*local.xz;
      float circle=cos(phase);
      center.x+=1.24*circle;
      center.y+=.55*sin(phase)+.13*sin(2.9*phase);
      center.z+=1.04*sin(phase);
      ink*=1.+.16*beat;
    }else{
      local.xy=turn(.09*sin(phase))*local.xy;
      center+=vec3(.52*cos(phase),2.36*sin(.35*phase),.49*sin(phase));
      ink*=1.+.08*cos(phase*3.7);
    }
    world=center+local;
    vec4 view=modelViewMatrix*vec4(world,1.);
    E=-view.xyz;N=normal;
    tex=normal.xy;range=-view.z;
    gl_Position=projectionMatrix*view;
  }
`;function Pv(n,t=!1){let e=t?"wishAura":"wishPaper";return n[e]??(n[e]=n.shader(Sh+(t?`
    void main(){
      float a=pow(max(0.,1.-length(tex)*.28),3.4);
      gl_FragColor=vec4(ink,a*.47*(1.-smoothstep(100.,167.,range)));
    }`:"void main(){gl_FragColor=vec4(haze(ink),1.);}"),{vertexShader:Iv,...t?{transparent:!0,blending:yn,depthWrite:!1}:{}},{motion:{value:1}}))}function Nc(n,t,e,i,s){return(r,o)=>{let a=n.count;for(let h=0;h<r.length;h++){let[c,l,u=0]=r[h];n.point(...t,Array.isArray(o)?o[h]:o,e,i,c*s,l*s,u*s)}r.length===4?n.quad(a,a+1,a+2,a+3):n.indices.push(a,a+1,a+2)}}function Dv(n,t,e,i,s){let r=Nc(n,t,0,i,e),o=16767584;for(let a of[-1,1]){let h=[[0,1.06,0],[a*.16,.47,.1],[a*.56,.67,.15],[a*.47,.28,.1],[a*.84,.36,.27],[a*.46,-.14,.21],[a*.55,-.3,.1],[0,-.25,0]];for(let c=0;c<h.length-1;c++)r([[0,.03,.18],h[c],h[c+1]],[Zt(s,.66),s,c%2?o:s])}r([[0,.11,.19],[-.05,-.25],[.07,-.63]],o)}function Lv(n,t,e,i,s){for(let r of[-1,1]){let o=Nc(n,t,r,i,e),a=[0,0,.04],h=[r*.83,.11,.59];o([a,[r*.67,.16,.72],h,[r*.98,.08,.37]],[4732006,s,16774826,2828373]),o([a,[r*.98,.08,.37],[r*.86,0,-.04],[r*.39,.04,-.19]],[16774068,3483746,s,6504311]),o([a,[r*.54,.03,-.1],[r*.74,-.04,-.52],[r*.3,0,-.41]],[3221859,s,16772530,s]),o([a,[r*.06,.04,-.32],[0,0,-.63]],3547976)}}function Nv(n,t,e,i,s){let r=Nc(n,e,2,s,i);Nc(t,e,3,s,1)([[-3.55,-3.55],[3.55,-3.55],[3.55,3.55],[-3.55,3.55]],16754232);let a=[[-.54,.26,8398657],[-.47,.29,16759366],[-.37,.42,16740918],[-.08,.49,16759625],[.24,.52,16769418],[.49,.46,16733776],[.55,.4,10167856],[.62,.39,16759636]];for(let h=0;h<8;h++){let c=(l,u)=>[Math.cos(l*re/8)*a[u][1],a[u][0],Math.sin(l*re/8)*a[u][1]];for(let l=1;l<a.length;l++){let u=a[l-1][2],f=a[l][2];r([c(h,l-1),c(h+1,l-1),c(h+1,l),c(h,l)],[u,Zt(u,.84),Zt(f,.86),f])}}r([[-.1,-.51],[.1,-.51],[.06,-.81],[0,-.99]],[14041647,16738086,16760399,16767592])}function rp({base:n,key:t,group:e,paint:i,run:s}){let r=t==="bough",o=t==="meadow"||t==="falls";if(!r&&!o&&!(t==="rail"||t==="city"))return null;let h=fn(s.seed^Math.imul(n+11,7219555)),c=new Pt,l=new Pt,u=r?308:o?144:106;for(let d=0;d<u;d++){let m=re*h(),x=d%2?1:-1,p=n+6+322*h();if(r){let g=x*(2.75+8*h());Dv(c,ne(s,p,g,1.5+7*h()),.07+h()*.17,m,[16737307,16759078,16749597,16537652][d%4])}else if(o){let g=x*(3.81+h()*6);Lv(c,ne(s,p,g,1.42+h()*(t==="falls"?6:2.5)),.14+.34*h(),m,[6616831,6917631,16231167,16763477][d%4])}else{let g=x*(8+18*h());Nv(c,l,ne(s,p,g,9+19*h()),.72+h()*.68,m)}}let f=[];for(let[d,m]of[[c,!1],[l,!0]]){if(!d.count)continue;let x=Pv(i,m),p=d.attach(e,x);p.geometry.boundingSphere.radius+=8,f.push(x)}return(d,m,x)=>{for(let p of f)p.uniforms.motion.value=x?0:1}}var vn=[-1,1];function ms(n,t,e,i=18){let s=Bt(1,0,0);for(let r=0;r<t.length;r++){let[o,a,h,c,l]=t[r],u=t[Math.max(r-1,0)],f=t[Math.min(t.length-1,r+1)],d=Bt(...f).sub(Bt(...u)).normalize(),m=d.clone().cross(s).normalize();s=m.clone().cross(d).normalize();let x=(f[3]-u[3])/Math.max(.01,Bt(...f).distanceTo(Bt(...u)));for(let p=0;p<i;p++){let g=p*re/i,v=Math.cos(g),M=Math.sin(g),S=Bt(o,a,h).addScaledVector(s,v*c).addScaledVector(m,M*l),b=s.clone().multiplyScalar(v).addScaledVector(m,M).addScaledVector(d,-x).normalize(),y=n.count;if(n.point(...S.toArray(),e(r,p,v,M),p/i,r/(t.length-1),...b.toArray()),r){let E=p===0?y+i-1:y-1;n.quad(E-i,y-i,y,E)}}}}function Nh(n,t,e,i,s,r){for(let o of vn)n.ball([o*t,e,i],[s*.631,s,s*1.08],3152675),n.ball([o*(t+s*.29),e,i-.01],[s*.634,s*.77,s*.85],r),n.ball([o*(t+s*.57),e,i-s*.19],[s*.462,s*.655,s*.523],1052969),n.ball([o*(t+s),e+s*.35,i-s*.27],[s*.12,s*.166,s*.166],16775150)}function*Uv({group:n,paint:t,base:e,run:i}){let s=new de;n.add(s);let r=new Pt;ms(r,[[0,1,-9,.03,.03],[0,1.51,-8.52,.8,.92],[0,1.54,-7.45,1.27,1.41],[0,1.16,-6.7,1.51,1.6],[0,.67,-5.63,1.91,1.73],[0,.2,-4.28,2.58,2.1],[0,0,-2.1,3.2,2.34],[0,0,.2,3.33,2.44],[0,.04,2.41,2.6,1.85],[0,.23,4.64,1.07,.95],[0,.3,6,.21,.32]],(h,c,l,u)=>h<5?Fe(12683870,16775124,(u+1)*.49):Fe(4596024,10048809,(u+1)*.5),26),Nh(r,1.22,1.89,-7.84,.24,16759880),ms(r,[[0,1.04,-10.1,.018,.012],[0,1.612,-9.92,.219,.32],[0,1.685,-9.37,.51,.52],[0,1.46,-8.34,.87,.69]],()=>15903286);for(let h=0;h<11;h++){let c=(h-5)/5;r.ball([c*1.76,.37,7.04-Math.abs(c)*.62],[.64,.19,3.87],h%2?16769189:16773068,[.049,c*.397,0])}for(let h=0;h<9;h++){h%3===0&&(yield);let c=h/9;for(let l=-5;l<=5;l++){let u=l/5,f=-4.39+c*7.78,d=2.85-.97*Math.abs(c-.58),m=u*d,x=2.22-.71*Math.abs(c-.61)-.94*u*u,p=Fe(12018982,5841706,(h%2?.25:.35)+Math.abs(u)*.49);r.ball([m,x,f],[.39,.22,1.13],p,[.05+c*.199,.15*u,-.43*u])}}for(let h=0;h<3;h++)for(let c=-7;c<=7;c++){let l=(c+h*.38)*.188,u=Math.cos(l),f=Math.sin(l),d=f*(1.84+h*.28),m=.79-h*.195+u*(1.72+h*.23),x=Zt([16774359,16768141,12679227][h],.85+.108*u+.065*Math.cos(c*13.1)),p=-5.91+h*.51,g=[d*1.23,m-.25+.141*u,p+1.47+.15*Math.cos(c*3)],v=[d*.83,m-.138,p-.39],M=[d,m+.062,p+.32];for(let S of vn){let b=[d+S*.42*u,m-S*.432*f,p+.37];r.face([v,b,M],[x,Zt(x,.83),Zt(x,1.1)],S>0),r.face([M,b,g],[Zt(x,1.1),Zt(x,.83),x],S>0)}}let o=t.plumage??(t.plumage=t.shader(`
    void main(){
      float strands=grit(vec2(tex.x*1.7+tex.y*.38,tex.y*.44));
      float barbs=grit(vec2(tex.x*11.6+tex.y*4.1,tex.y*1.74));
      vec3 c=lit(ink,normalize(N),.43)*(.76+.28*strands+.23*barbs);
      gl_FragColor=vec4(haze(c),1.);
    }`));r.attach(s,o);let a=[];for(let h of vn){yield;let c=new Pt;for(let l=0;l<3;l++)for(let u=0;u<20;u++){let f=u/19,d=(1.68+f*(11.1-l*1.12))*h,m=d+h*(.78+5.41*f*f)*(1-.22*l),x=-3.1+Math.pow(f-.48,2)*4,p=x+(8.21-2.66*l)*(1-.22*f*f)+.29*Math.sin(u*6.7),g=1.14+.46*l+.21*Math.sin(f*4),v=g+.7*f*f-.56,S=Zt(l===2?14451769:l===1?9193768:6566467,.79+.13*Math.cos(u*3)+.14*Math.sin(u*.83)),b=[d,g+.149,x-.22],y=[m,v,p],E=[(d+m)*.5+h*.22,(g+v)*.5+.081,(x+p)*.5];for(let C of vn){let w=h*C*(.58+f*.29),_=[d+w,g,x],A=[E[0]+w,E[1]-.117,E[2]],R=[m+w*.67,v-.17,p-.71];c.face([b,E,A,_],[S,S,Zt(S,.64),S],C*h>0),c.face([E,y,R,A],[S,l===0?3152430:16759126,Zt(S,.77),S],C*h>0)}c.rod(b,E,.026,.031,l===2?13141833:10514763,4),c.rod(E,y,.041,.003,l===0?9920849:16764027,4)}c.ball([h*6,.77,-1.18],[6.78,.912,2.37],9390629,[0,-h*.024,.046*h]),a.push(c.attach(s,o))}return(h,c,l)=>{let u=h.d-e;if(s.visible=u>-70&&u<308,!s.visible)return;let f=Vc(u),d=32*(1-zt(20,131,u))+zt(198,302,u)*67,m=ye(i,h.d+d),x=zt(198,302,u),p=(1-zt(11,136,u))*21-x*32,g=Math.sin(h.time*1.21);s.position.set(m.x+p,m.y-2.52+f*.02+(1-f)*(-4.23+g*3+x*21),-h.d-d),s.rotation.y=.18+x*.58,s.rotation.z=(1-f)*(.17*g+.27*x);for(let v=0;v<2;v++)a[v].rotation.z=vn[v]*(.12+g*(l?.05:.16))*(1-f*.78)}}function Ov({group:n,paint:t,base:e,run:i,rng:s,key:r}){let o=new Pt,h=r==="tide"||r==="falls"?16775407:3355726;o.ball([0,0,0],[.131,.136,.514],h),o.rod([0,.066,-.36],[0,.02,-.737],.1,.002,16764491,5),o.face([[0,0,.123],[-.22,.092,.71],[.22,.092,.71]],h);let c=new Pt;c.face([[0,0,-.24],[.38,.22,-.34],[1.31,.14,.231],[.54,.189,.152],[0,0,.177]],[h,h,5259352,h,h]);let l=new de;o.attach(l,t.porcelain);let u=c.attach(l,t.porcelain),f=u.clone();f.scale.x=-1,l.add(f);let d=r==="cloud"?21:10,m=[];for(let x=0;x<d;x++){let p=l.clone();p.scale.setScalar(.48+s()*.826);let g=x%2===0?-1:1;m.push({bird:p,offset:(x+2)*1.637*g,phase:s()*re,level:s()*3.5}),n.add(p)}return x=>{let p=x.d-e,g=e+(r==="tide"?112:r==="cloud"?51:68)+p*.657,v=ye(i,g);for(let M=0;M<d;M++){let{bird:S,phase:b,offset:y,level:E}=m[M],C=g-Math.abs(y)*.57;if(S.visible=C-x.d>-4&&C-x.d<152,!S.visible)continue;let w=x.time+b;S.position.set(v.x+y+Math.sin(p*.017)*3.3,v.y+E+Math.cos(w*.841)*1.13+3.24,-C),S.rotation.set(.064,Math.sin(p*.021+b*.31)*.42,.203*Math.sin(w));let _=.217+.51*Math.cos(w*4.66);S.children[1].rotation.z=_,S.children[2].rotation.z=-_}}}function op({group:n,run:t,base:e,paint:i},s,r,o){let a=new de;n.add(a);let h=new Pt,c=new Pt,l=(d,m,x,p)=>p<-.56?13876079:Fe(2316373,6199661,(p+1)*.42+Math.sin(d*4+m*3.25)*.118);ms(h,[[0,3.2,-3.11,.24,.29],[0,3.31,-2.44,1.41,1.66],[0,3.16,-.51,1.88,2.074],[0,3.24,1.1,1.91,1.95],[0,3.24,2.45,1.51,1.4],[0,3.38,3.98,.92,.85],[0,3.29,6.14,.45,.41],[0,3.01,9,.204,.192],[0,3.72,11.3,.031,.032]],l);for(let d of vn)for(let m of vn){let x=d*1.844,p=d===m?.49:-.24;h.ball([m*1.11,2.85,x],[.83,1.33,.888],4355930),h.rod([m*1.11,3.01,x],[m*1.125,1.06,x+p],.77,.441,4550483,12),h.rod([m*1.125,1.16,x+p],[m*1.15,.17,x+p*.71],.443,.491,4021066,12),h.ball([m*1.15,.219,x+p*.71],[.513,.23,.556],3957073);for(let g=-1;g<=1;g++)h.ball([m*1.15+g*.19,.181,x+p*.71-.45],[.112,.154,.212],15517044)}h.attach(a,i.stone),ms(c,[[0,8.26,-4.36,.017,.041],[0,8.37,-4.12,.349,.231],[0,8.41,-3.72,.377,.271],[0,8.59,-3.23,.546,.567],[0,8.53,-2.78,.484,.494],[0,8.14,-2.58,.358,.38],[0,7.53,-2.52,.37,.385],[0,5.76,-2.1,.432,.494],[0,3.94,-1.82,.513,.56],[0,2.43,-1.43,.626,.63],[0,1.06,-.69,.924,.906],[0,0,0,1,1.15]],l),Nh(c,.542,8.66,-3.29,.118,16761924);for(let d of vn)c.ball([.24*d,8.462,-4.1],[.056,.05,.062],2569536),c.tube([[.25*d,8.277,-4.28],[.384*d,8.285,-3.85],[.45*d,8.319,-3.51]],.018,3096648,8);let u=c.attach(a,i.porcelain);u.position.set(0,3.11,-2.22);let f=ne(t,e+s,r*12.5,-.61);return a.position.fromArray(f),a.rotation.y=r*1.164,a.scale.setScalar(o),d=>{let m=d.time*.67+r;u.rotation.x=Math.sin(m)*.187-.18,u.rotation.z=Math.sin(m*.72)*.09}}function Fv({group:n,run:t,base:e,paint:i}){let s=new de,r=new Pt;n.add(s);let o=16221979,a=16772549,h=3349033;ms(r,[[0,.891,-1.32,.13,.18],[0,.98,-1.05,.386,.46],[0,.926,-.646,.38,.487],[0,.88,.097,.277,.327],[0,.89,.63,.371,.416],[0,.91,.88,.167,.246]],(u,f,d,m)=>m<-.52?a:o),r.ball([0,1.156,-1.28],[.38,.363,.369],o);for(let u of vn){r.ball([u*.23,1.437,-1.187],[.134,.128,.086],h),r.ball([u*.101,1.107,-1.56],[.156,.141,.161],a),r.ball([u*.22,1.253,-1.53],[.041,.047,.042],h);for(let f=0;f<10;f++){let d=-.931+f*.172,m=.32+.07*Math.sin(f*1.053),x=[[u*.064,1.33,d],[u*m*.82,1.228,d+.021],[u*(m+.049),.95,d-.021],[u*(m+.038),.751,d+.12]];r.tube(x,.042,h,6,4)}for(let f=0;f<3;f++)r.rod([u*.338,1.27-f*.078,-1.44],[u*.399,1.39-f*.098,-1.269],.018,.034,h,4)}r.ball([0,1.19,-1.68],[.086,.051,.074],h),r.tube([[0,1,.73],[.163,1.34,1.1],[.38,1.26,1.65],[.501,1.49,1.92]],.078,o),r.ball([.501,1.49,1.92],[.096,.112,.107],h);let c=r.attach(s,i.porcelain),l=[];for(let u of vn)for(let f of vn){let d=new Pt;d.ball([0,-.101,0],[.137,.344,.223],o),d.rod([0,-.319,0],[0,-.86,.18*f],.123,.083,o),d.ball([0,-.872,.18*f-.061],[.116,.09,.178],a);let m=d.attach(c,i.porcelain);m.position.set(u*.234,1.061,f*.67-.131),l.push(m)}return s.scale.setScalar(2.11),u=>{let f=u.d-e;if(s.visible=f>12&&f<272,!s.visible)return;let d=e+45+f*.8,m=u.time*10,x=ne(t,d,7.8+.91*Math.sin(f*.039),-.24);s.position.fromArray(x),c.position.y=.17*Math.sin(2*m),c.rotation.x=.113*Math.sin(m);for(let p=0;p<l.length;p++)l[p].rotation.x=.72*Math.cos(m+p*1.756)}}function kv({group:n,base:t,paint:e}){let i=new de,s=new Pt,r=new Pt;n.add(i);let o=[[-9.2,.13,.02,.04],[-8.91,.31,1.06,.95],[-8.29,.43,1.73,1.47],[-7,.42,2.15,1.87],[-5,.34,2.28,2.12],[-3,.22,2.18,2.05],[-1,.04,1.93,1.74],[1,-.07,1.44,1.36],[3,.13,.98,.82],[5,.56,.58,.49],[6.8,.94,.35,.27],[7.86,1.16,.04,.04]],a=new fi(o.map(([p,g])=>Bt(0,g,p))),h=new fi(o.map(([p,,g,v])=>Bt(g,v,p))),c=Array.from({length:45},(p,g)=>{let v=a.getPoint(g/44),M=h.getPoint(g/44);return[0,v.y,v.z,M.x,M.y]});ms(s,c,(p,g,v,M)=>Fe(6769815,16759457,zt(.22,-.58,M)),36);let l=16772005,u=16776153;for(let p of vn){let g=(M,S)=>{let[,b,y,E,C]=c[M];return[p*Math.cos(S)*(E+.025),b+Math.sin(S)*(C+.025),y]};for(let M=0;M<6;M++){let S=c.slice(2,28).map((b,y)=>g(y+2,-.15-M*.175*Math.sin(.105*y+.25)-.19*Math.sin(.102*y)));s.tube(S,M===0?.033:.021,M===0?u:l,34,4)}for(let M=0;M<3;M++){let S=c.slice(10,42).map((b,y)=>g(y+10,.46+.26*M+.26*Math.sin(y*.21+M*.85)));s.tube(S,.022,l,37,4);for(let b=1;b<32;b+=5)s.ball(S[b],[.07,.09,.083],u)}let v=g(15,-.025);s.ball(v,[.12,.181,.27],l),s.ball([v[0]+p*.054,v[1],v[2]],[.12,.136,.21],1250868),s.ball([v[0]+p*.166,v[1]+.034,v[2]-.072],[.04,.055,.066],u);for(let M of[!1,!0]){let S=(b,y)=>{let E=Math.sin(b*Math.PI),C=b*(1-b),w=(M?.36:.24)*(1-b)+E*(M?1.28:1.05),_=M?b*4.74:1.75+3.15*b+E*.68,A=M?.99+.62*b+.42*b*b-.31*E:-.36-2.94*b-.53*E,R=M?7.18+b*2.18-2.07*C:-3.35+5.34*b-2.1*C;return[p*(_-.26*y*w),A+.34*y*w+.21*E*(1-y*y),R+y*w]};for(let b=0;b<18;b++){let y=b/18,E=(b+1)/18;for(let C=0;C<6;C++){let w=C/3-1,_=(C+1)/3-1;s.face([S(y,w),S(E,w),S(E,_),S(y,_)],[8156348,9662372,15247273,9931980],p<0)}}for(let b of[-1,-.35,.45,1])s.tube(Array.from({length:18},(y,E)=>S(E/17,b)),Math.abs(b)===1?.047:.019,l,23,5)}for(let M=0;M<4;M++){let S=Array.from({length:25},(b,y)=>{let E=y/24;return[p*(.23+(1.2+M*.65)*E+.62*Math.sin(E*6+M)*E),1.12+E*(1+M*.55)*Math.sin(E*5+M*.72),6.9+E*(9+M*1.79)]});s.tube(S,.018+M*.004,l,36,4);for(let b=1;b<25;b+=3)s.ball(S[b],[.061,.08,.082],u),r.point(...S[b],l,.51,b)}}for(let p=0;p<160;p++){let g=p/160;r.point(Math.sin(p*14.2)*2.7,Math.cos(3.739*p)*(2.1+g*1.99)+.48,27*g-8,p%4?16768436:16775153,p%11===0?1.78:.39+.26*Math.sin(p),p*.94)}let f=`
    uniform float clock;
    vec3 stroke(vec3 p){
      float t=smoothstep(-5.,10.,p.z);
      p.y+=sin(p.z*.34-clock*2.1)*t*1.65+sin(clock*1.32+p.z*.27)*.38;
      p.x+=sin(p.z*.42-clock*1.8)*t*.43;
      return p;
    }`,d=e.skyWhale??(e.skyWhale=e.shader(`
    varying vec3 surface;
    void main(){
      float edge=pow(1.-min(1.,abs(dot(normalize(N),normalize(E)))),1.38);
      float vein=sin(surface.z*.73+surface.x)*.54;
      vec2 flow=vec2(surface.z*.104,surface.y*.33+vein);
      float brush=grit(flow*.59+clock*.017)*.28+grit(flow*2.4)*.26;
      vec3 pastel=mix(vec3(.17,.21,.53),vec3(.86,.55,.73),ink.r*.68+brush*.48);
      vec3 sky=distant();
      vec3 color=mix(sky,pastel,.54)+vec3(.98,.69,.43)*(edge*.86+.24*brush);
      if(ink.g>.89)color=vec3(1.,.74,.4)+vec3(.21,.26,.42)*ink.b;
      else if(ink.r<.13)color=vec3(.13,.075,.25);
      gl_FragColor=vec4(color,1.);
    }`));d.userData.swims||(d.userData.swims=!0,d.vertexShader=d.vertexShader.replace("void main(){",f+" varying vec3 surface; void main(){surface=position;vec3 localPoint=stroke(position);").replaceAll("vec4(position,1.)","vec4(localPoint,1.)")),s.attach(i,d);let m=e.whaleTrail??(e.whaleTrail=e.shader(`
    varying vec4 ray;
    void main(){
      vec2 p=abs(gl_PointCoord-.5)*2.;
      float a=max(0.,1.-length(p));
      float crosshair=pow(max(0.,1.-min(p.x,p.y)*10.),2.)*a;
      gl_FragColor=vec4(ray.rgb,(a*a+crosshair)*ray.a);
    }`,{transparent:!0,blending:yn,depthWrite:!1,vertexShader:f+`
      uniform vec2 viewport;
      attribute vec3 color;
      varying vec4 ray;
      void main(){
        vec4 p=modelViewMatrix*vec4(stroke(position),1.);
        gl_Position=projectionMatrix*p;
        float glow=.72+.28*sin(uv.y+clock*3.);
        gl_PointSize=clamp(uv.x*glow*viewport.y*2.34/max(-p.z,.01),1.,54.);
        ray=vec4(color,glow);
      }`})),x=new Pe;return x.setAttribute("position",new he(r.positions,3)),x.setAttribute("color",new ns(r.colors,3,!0)),x.setAttribute("uv",new he(r.uvs,2)),i.add(new is(x,m)),i.scale.setScalar(2.68),(p,g,v)=>{let M=p.d-t;if(i.visible=M>-65&&M<195,!i.visible)return;let S=zt(93,137,M);i.position.set(92-.51*M-.0028*M*M,-3.8+4.1*Math.cos(M*.056)-.036*M-S*5,-t-134-M*.52),i.rotation.set(.105+.12*Math.cos(M*.071),1.23+.16*S,(v?.12:.27)*Math.sin(M*.043))}}function Bv({group:n,run:t,base:e,paint:i}){let s=new de,r=new Pt;n.add(s),ms(r,[[0,.1,-8.6,.4,.52],[0,.18,-8.26,1.632,1.41],[0,0,-7.3,2.11,2.02],[0,0,-5.1,2.43,2.396],[0,0,-2.12,2.07,2.22],[0,0,1.628,1.42,1.398],[0,.412,4.084,.778,.72],[0,.913,6.69,.496,.331],[0,1.037,7.24,.251,.072]],(o,a,h,c)=>c<-.18?10738134:Fe(555654,1196392,c),28),Nh(r,2.35,.018,-5.116,.174,3649511);for(let o of vn){r.ball([o*2.169,1.031,7.51],[2.73,.226,1.21],807007,[.16,-o*.5,.211*o]),r.ball([o*3.25,-.43,-1.13],[.845,.295,3.6],3638928,[.12,.62*o,0]);for(let a=0;a<7;a++)r.tube([[o*.39,-1,-8.4],[o*(.42+a*.233),-(1.95-a*.13),-7.25],[o*(.58+a*.285),-(2.47-a*.19),-5.01],[o*(.44+a*.27),-(2.21-a*.122),-2.05]],.041,5868953);for(let a=0;a<21;a++){let h=-5.8+a*.411;r.ball([o*(2-.091*h),.67+.322*Math.sin(a*3.4),h],[.087,.106,.133],12840945)}}return r.attach(s,i.porcelain),s.scale.setScalar(1.26),o=>{let a=o.d-e,h=e+106+a*.642,{x:c,y:l}=ye(t,h),u=Jt((a-102)/201,0,1);s.position.set(c-20+8*u,l-10+20*Math.sin(u*Math.PI),-h),s.rotation.set(1.01*Math.cos(u*Math.PI),.36,-.38-u*.86)}}function*ap(n){let t=[];return["snow","falls","cloud","tide"].includes(n.key)&&t.push(Ov(n)),n.key==="cloud"&&t.push(yield*Uv(n)),n.key==="meadow"&&(t.push(op(n,99,-1,1.22)),yield,t.push(op(n,214,1,1.18)),yield,t.push(Fv(n))),n.key==="tide"&&t.push(Bv(n)),n.key==="snow"&&t.push(kv(n)),t}function zv({group:n,run:t,paint:e,base:i,stone:s,glow:r,rng:o}){let a=new Pt,h=new Pt,c=i+226,{x:l,y:u}=ye(t,c),f=9545677,d=15392989,m=2374508;for(let p of[13.72,15.8,19.22])a.ring([0,0,0],p,p===15.8?1.64:.21,d,[0,0,0],72),h.ring([0,0,1.11],p+.044,.086,6605311,[0,0,0],72);h.ring([0,0,1.6],15.8,.137,6414335,[0,0,0],72);for(let p=0;p<28;p++){let g=p*re/28,v=(S,b=0,y=0)=>[S*Math.cos(g)-b*Math.sin(g),S*Math.sin(g)+b*Math.cos(g),y],M=[0,0,g];if(a.box(v(15.8),[4.4,1.41,3.9],p%2?f:m,M),a.rod(v(13),v(19.65),.361,.39,f,8),h.box(v(15.8,0,2.02),[2.54,.32,.11],p%4?5625599:16744542,M),p%7===0){a.rod(v(15.55),v(70),.94,.91,f);for(let S of[-1,1])for(let b=0;b<8;b++){let y=24+b*6,E=S*7;a.box(v(y,E),[5.69,11,.76],f,M),a.box(v(y,E,.45),[5.31,10.6,.19],1915272,M);for(let C=0;C<5;C++)h.box(v(y,E-4+C*2,.55),[5.27,.1,.032],5337789,M)}}}let x=new de;n.add(x),a.attach(x,e.stone),h.attach(x,e.clear),x.position.set(l,u+1.68,-c);for(let p=0;p<73;p++){let g=i+o()*336,v=p%2?1:-1,{x:M,y:S}=ye(t,g),b=M+v*(12+o()*54),y=S+(o()-.45)*46,E=.45+o()*5;s.rock([b,y,-g],[E,E*(.71+o()*.6),E*1.2],p%2?6639209:8817074,[g,.54,E]),p%3===0&&s.rock([b+v*E*.45,y+.25*E,-g+.35*E],[E*.38,E*.96,E],p%2?8278119:6510977,[g,E,.46])}return p=>{x.rotation.z=.29+p.time*.118}}function Vv({group:n,run:t,base:e,paint:i,rng:s,key:r}){let o=r==="rift",a=[],h=i.plume??(i.plume=i.shader(`
    void main(){
      float u=tex.x*2.-1.,v=tex.y;
      float cloud=grit(vec2(u*.57,v*2.4-clock*.77));
      float edge=smoothstep(.19,.94,cloud*.58+.68*(1.-abs(u)));
      float a=pow(max(0.,1.-abs(u)),1.8)*(1.-v);
      vec3 c=ink*(edge+.13+smoothstep(.8,1.,1.-abs(u))*.386);
      gl_FragColor=vec4(c,a*(1.-smoothstep(71.,173.,range)));
    }`,{blending:yn,transparent:!0,depthWrite:!1}));for(let c=0;c<(o?11:13);c++){let l=new Pt,u=new Pt,f=c%2?1:-1,d=!o&&c%3===0,m=d?9956863:16760171,x=o?.44+s()*.81:.51+s()*1.63,p=new de;n.add(p),l.rock([0,0,0],[.86,.928,1],o?16744756:d?14020607:16767651,[0,s(),1.7]);for(let S=0;S<10;S++){let b=re*S/10,y=[Math.cos(b)*.742,Math.sin(b)*.741,.637];l.rock(y,[.37,.37,.54],Zt(o?8532811:6767457,.7+s()*.65),[S,1.6,-S])}l.attach(p,i.porcelain);for(let S=0;S<5;S++){let b=S/4,y=(o?4.4:20.2)*(.74+.51*s()),E=[(o?.69:1.03)*f*y,y*(.39+b*.56),-y*(.68+b*.48)],C=S===1?5:1.6,w=u.count;u.point(1.18,-1.04*f,0,16767650,0,0),u.point(-1.18,1.04*f,0,16775662,1,0),u.point(E[0]-C,E[1]+C*f,E[2],m,1,1),u.point(E[0]+C,E[1]-C*f,E[2],d?4553714:16731172,0,1),u.quad(w,w+1,w+2,w+3)}u.attach(p,h);let g=36+c*(o?29:23),v=e+g,M=ye(t,v);a.push({m:p,lead:g,d:v,frame:M,size:x,side:f,offset:9+s()*21,rise:s()*11})}return c=>{for(let{m:l,d:u,lead:f,frame:d,size:m,side:x,offset:p,rise:g}of a){let M=(c.d-e-f+23)/87,S=d.x+x*(p+Math.max(0,-M)*33),b=d.y+(o?-15+(g+11)*Math.sin(Math.PI*Jt(M+.32,0,1)):g-5-M*22);l.position.set(S,b,-u+M*(o?3:13)),l.scale.setScalar(m*(.82+.19*Math.sin(c.time*5+f))),l.visible=M>-1.45&&M<.61&&(!o||M>-.32)}}}function Gv({run:n,group:t,base:e,paint:i}){let s=new Pt,r=new Pt,o=e+336+9;for(let h=0;h<3;h++){let c=9+h*.677,l=h===1?16768380:16751680;s.ring([0,0,0],c,h===1?.083:.039,l,[0,0,0],96);for(let u=0;u<36;u++){let f=re*u/36,d=Math.cos(f),m=Math.sin(f);if(h===1&&s.rod([d*(c-.286),m*(c-.286),0],[d*(c+.29),m*(c+.29),0],.041,.041,16768410,4),h===2&&u%3===0){let x=[d*c,m*c,0],p=(g,v)=>[g*d-m*v,g*m+d*v,0];for(let g of[-1,1])r.face([p(8.42,0),p(c,.428*g),x],[16762474,16762726,16777215]),r.face([x,p(c,.428*g),p(u%9===0?14.36:12.23,0)],[16777215,16760394,16767582])}}}let a=new de;return s.attach(a,i.clear),r.attach(a,i.clear),a.position.set(0,1.15,-o),t.add(a),h=>{a.rotation.z=h.time*.13%re}}function*Hv({run:n,group:t,base:e,paint:i,rng:s}){let r=i.funnel??(i.funnel=i.shader(`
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
    }`,{transparent:!0,depthWrite:!1})),o=[],a;for(let[h,c]of[[99,-1],[219,1]]){let l=e+h,{x:u,y:f}=ye(n,l),d=new Pt,m=new Pt,x=(g,v,M)=>{let S=re*g,b=(2.13+Math.pow(v,2.97)*31.72)*M,y=.67*Math.cos(v*19.54+S*3)+.31*Math.sin(v*59+S*5);return[(b+y)*Math.cos(S)+2.83*Math.sin(v*7.3),v*76-39,(b+y)*Math.sin(S)+1.72*Math.sin(v*11.6)]};if(!a)for(let g of[.82,1,1.31]){yield;for(let v=0;v<=70;v++)for(let M=0;M<=48;M++){let S=v/70,b=M/48,y=d.count;d.point(...x(b,S,g),g===1?16777215:g<1?13553358:10132122,b,S,Math.cos(b*re),-.63*S*S,Math.sin(b*re)),v&&M&&d.quad(y-50,y-49,y,y-1)}}yield;for(let g=0;g<236;g++){let v=.12+s()*.76,M=s(),S=1.1+.99*s(),b=x(M,v,S),y=x(M+.003,v+.009,S+.027),E=x(M+.007+s()*.05,v+.004,S);m.face([b,y,E],[10650301,g%4?16772043:15960864,14019839])}let p=new de;t.add(p),a||(a=d.mesh(r)),p.add(a.clone()),m.attach(p,i.clear),p.position.set(u+c*24,f,-l),o.push(p)}return(h,c,l)=>o.forEach((u,f)=>{u.rotation.y+=c*(f?1.32:1.52)*(l?.25:1)})}function*cp(n){let t=yield*ap(n);yield;let e=rp(n);e&&(t.push(e),yield);let i=yield*sp(n);return i&&t.push(i),(n.key==="orbit"||n.key==="rift")&&t.push(Vv(n)),n.key==="orbit"&&(yield,t.push(zv(n)),n.base+336>=n.run.length&&t.push(Gv(n))),n.key==="cloud"&&t.push(yield*Hv(n)),(...s)=>t.forEach(r=>r(...s))}function lp(n,t={}){let e=new Cc({canvas:n,context:t.context,antialias:t.antialias??!0,alpha:!1,powerPreference:"high-performance"});e.setClearColor(2703449);let i=new Fr,s=Th(),{camera:r}=s,o=Bd(),a=Yd(e,t),h=Jd(i,o,a),c,l,u=Th(),f=Kd(o),d=np(i,o),m=Wd(o,a),x=0,p=0,g=1,v=1,M=0,S=0,b,y=new Map;function E(N,O){x=N,p=O,g=Math.min(t.dpr||globalThis.devicePixelRatio||1,2,Math.sqrt((t.maxPixels||237e4)/(x*p)))*v,r.aspect=x/p,r.updateProjectionMatrix(),e.setSize(Math.max(2,Math.round((t.rotated?p:x)*g)),Math.max(2,Math.round((t.rotated?x:p)*g)),!1)}function C(N){let O=y.get(N);O&&(O.tasks?.return(),ro(O.group),y.delete(N))}function*w(N,O){let k={key:un(b,N),base:N*336,group:O,run:b,mat:m,paint:o,rng:fn((N+1)*1477^b.seed),stone:new Pt,glow:new Pt,art:new Dc(O,h.atlasMaterials)};yield*qd(k),yield,yield*jd(k,f),yield;let F=yield*cp(k);return yield,k.art.finish(),k.stone.count&&k.stone.attach(O,o.stone),yield,k.glow.count&&k.glow.attach(O,o.clear),F}function _(N,O){if(N*336>=b.length)return;let U=y.get(N);if(!U){let k=new de;U={group:k,tasks:w(N,k)},y.set(N,U)}if(U.tasks)do{let k=U.tasks.next();if(k.done){U.update=k.value,U.tasks=null,i.add(U.group);return}}while(--O>0)}async function A(N,O){await a.ready(N,O),h.bind()}function R(N){for(let O of y.keys())C(O);c&&ro(c.root),c=Eh(o,N.stats,N.style),i.add(c.root),l&&ro(l.root),l=null,N.rival&&(u.reset(),l=Eh(o,{...N.stats,hero:"hare"},{\u76AE\u80A4:"moonboard"}),l.side=1,i.add(l.root)),b=N,s.reset(),M=S=0,_(b.index,1/0)}function D(N,O,U=0){let{current:k,wing:F,jump:V,pos:q,rotation:rt,slope:j,roll:ot,landing:yt,cameraYaw:vt,pitch:Y,bank:it,boost:ht}=s.track(b,N,O);y.has(b.index)||_(b.index,1/0),k.s>25&&(C(b.index-1),_(b.index+1,k.s>=100?1/0:Math.ceil(20*N)));for(let ft of y.values())ft.update?.(b,N,O);if(U>0){let ft=1-Math.exp(-4*U);q.y-=13.5*U*U+U,q.z-=ft*2,q.x+=ft*.19*b.vx,rt.x-=U*1.61,rt.z+=U*.88,r.rotation.x-=.49*U,r.position.z-=ft*1.55,r.position.y-=ft*.44}if(c.root.position.copy(q),c.root.rotation.copy(rt),c.pose(b,F,V,yt,O),l){let ft=b.rival,Et=ft.d-b.d;if(l.root.visible=ft.status==="playing"&&Et>-3.6&&Et<80,l.root.visible){let J=u.track(ft,N,O),{scale:P,side:Q}=Xd(J,b,ft,l.side);l.side=Q,l.root.position.copy(J.pos),l.root.scale.setScalar(P),l.root.rotation.copy(J.rotation),l.pose(ft,J.wing,J.jump,0,O)}}let At=t.rotated?n.width:n.height;if(o.uniforms.viewport.value.set(t.rotated?n.height:n.width,At),h.update(b,r.aspect,vt,Y,it,ht),d.update(b,N,q,ot,F,At,O,j,V,U),t.render?t.render(e,i,r):e.render(i,r),N>0&&N<.119&&b.time>1&&(S+=N,M++,M>=90)){let ft=v;S>3.42?v=Math.max(.68,v-.12):S<1.67&&(v=Math.min(1,v+.06)),ft!==v&&E(x,p),M=S=0}}return{renderer:e,prepare:A,start:R,resize:E,draw:D,stats(){let{render:N,memory:O}=e.info;return{calls:N.calls,triangles:N.triangles,geometries:O.geometries,textures:O.textures,landscapes:y.size,preparing:[...y.values()].some(U=>U.tasks),pixels:[n.width,n.height]}},dispose(){for(let N of y.keys())C(N);ro(i),a.clear(),d.dispose(),h.dispose(),o.dispose(),e.dispose()}}}var xi=Math.PI/180;function Wv(n,t,e){let i=Math.sin(t*xi)*Math.cos(n*xi),s=Math.sin(n*xi),r=Math.cos(t*xi)*Math.cos(n*xi),o=Math.cos(e*xi),a=Math.sin(e*xi);return{roll:Math.asin(Jt(i*o+s*a,-1,1))/xi,pitch:Math.atan2(s*o-i*a,r)/xi}}function hp(n,t){let e=(n+540)%360-180;return Math.sign(e)*Jt((Math.abs(e)-2.2)/(t-2.2),0,1)}function qv(n,t){return{steer:hp(t.roll-n.roll,17),throttle:hp(n.pitch-t.pitch,19)}}function Xv(n,t,e,i){let s=(t-n.left)/n.width,r=(e-n.top)/n.height;return i?{x:r,y:1-s}:{x:s,y:r}}function up(n,t,e){function i(){let s=Math.max(innerWidth,1),r=Math.max(innerHeight,1),o=r>s,[a,h]=o?[r,s]:[s,r];n.dataset.rotated=String(o),n.dataset.tablet=String(a/h<1.67),n.style.width=a+"px",n.style.height=h+"px",n.style.setProperty("--u",Math.min(a/844,h/390)+"px"),t(a,h)}window.addEventListener("resize",i,{signal:e}),window.visualViewport?.addEventListener("resize",i,{signal:e}),screen.orientation?.addEventListener("change",i,{signal:e}),i()}function fp(n,t,{active:e,takeOver:i,notice:s,changed:r,signal:o}){let a=n.querySelector("#surface"),h=new Set,c=new Map,l=(U,k,F)=>U.addEventListener(k,F,{signal:o}),u=U=>Xv(n.getBoundingClientRect(),U.clientX,U.clientY,n.dataset.rotated==="true"),f=new Set(["ArrowLeft","ArrowRight","KeyA","KeyD","KeyS","KeyW","ArrowDown","ArrowUp","Space","KeyJ","KeyK","ShiftLeft","ShiftRight"]),d={jump:!1,skill:!1},m=U=>{e()&&(i(),d[U]=!0)};for(let U of Object.keys(d)){let k=n.querySelector("#"+U);l(k,"pointerdown",F=>{F.button===0&&(F.preventDefault(),m(U))}),l(k,"click",F=>{F.detail||m(U)})}l(window,"keydown",U=>{if(!(!e()||!f.has(U.code)||U.altKey||U.ctrlKey||U.metaKey)&&(U.preventDefault(),!U.repeat)){if(U.code==="Space"||U.code==="KeyJ")return m("jump");if(U.code==="KeyK"||U.code.startsWith("Shift"))return m("skill");h.add(U.code),i()}}),l(window,"keyup",U=>h.delete(U.code)),l(a,"pointerdown",U=>{if(!e()||U.button!==0)return;U.preventDefault();let k=u(U);a.setPointerCapture(U.pointerId),c.set(U.pointerId,{origin:k,point:k}),i()}),l(a,"pointermove",U=>{let k=c.get(U.pointerId);k&&(k.point=u(U))});for(let U of["pointerup","pointercancel","lostpointercapture"])l(a,U,k=>c.delete(k.pointerId));let x=!1,p=!1,g=null,v=null,M=0,S=0,b,y=0,E={steer:0,throttle:0},C=()=>(screen.orientation?.angle??window.orientation??0)+(n.dataset.rotated==="true"?90:0);function w(){g=null,v=null,E.steer=E.throttle=0}function _(U){if(!p||!Number.isFinite(U.beta)||!Number.isFinite(U.gamma))return;let k=C();S!==k&&(S=k,w()),v=Wv(U.beta,U.gamma,S),M=performance.now(),g||(g=v,clearTimeout(b),x&&(x=!1,t.tilt=!0,r(),s("\u5DF2\u6821\u51C6 \xB7 \u5DE6\u53F3\u503E\u659C\u8F6C\u5411")))}function A(U){y++,clearTimeout(b),window.removeEventListener("deviceorientation",_),x=p=!1,w(),U&&(t.tilt=!1,r(),s(U))}async function R(){if(x||p)return;let U=++y;x=!0;try{let k=window.DeviceOrientationEvent;if(!k||!window.isSecureContext)return A("\u4F53\u611F\u9700\u652F\u6301\u4F20\u611F\u5668\u7684\u5B89\u5168\u9875\u9762\uFF0C\u4ECD\u53EF\u62D6\u52A8");let F=typeof k.requestPermission=="function"?await k.requestPermission():"granted";if(y!==U||o.aborted)return;if(F!=="granted")return A("\u672A\u53D6\u5F97\u4F53\u611F\u6743\u9650\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8");p=!0,w(),window.addEventListener("deviceorientation",_,{signal:o}),b=setTimeout(()=>{x&&A("\u672A\u6536\u5230\u4F53\u611F\u6570\u636E\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8")},2500)}catch{U===y&&A("\u65E0\u6CD5\u4F7F\u7528\u4F53\u611F\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8")}}function D(){h.clear(),d.jump=d.skill=!1;for(let U of c.keys())a.hasPointerCapture(U)&&a.releasePointerCapture(U);c.clear(),E.steer=E.throttle=0}l(window,"blur",D),o.addEventListener("abort",()=>{A(),D()},{once:!0});let N=(...U)=>Number(U.some(k=>h.has(k)));function O(U){let F=p&&g&&performance.now()-M<480&&C()===S?qv(g,v):{steer:0,throttle:0},V=1-Math.exp(-U*14);E.steer+=(F.steer-E.steer)*V,E.throttle+=(F.throttle-E.throttle)*V;let q=E.steer,rt=t.throttleTilt?E.throttle:0;if(c.size){let ot=0,yt=!1,vt=0;for(let{origin:Y,point:it}of c.values()){let ht=it.x-Y.x,At=Y.y-it.y;Math.abs(At)>.045&&(vt=Jt(At*5,-1,1)),Math.abs(ht)>.018?(ot+=Jt(ht*8,-1,1),yt=!0):Math.abs(At)<.045&&(Y.x<.39||Y.x>.61)&&(ot+=Y.x<.39?-1:1,yt=!0)}yt&&(q=Jt(ot,-1,1)),vt&&(rt=vt)}h.size&&(q=N("ArrowRight","KeyD")-N("ArrowLeft","KeyA")||q,rt=N("ArrowUp","KeyW")-N("ArrowDown","KeyS")||rt);let j={steer:Jt(q*t.sensitivity,-1,1),throttle:rt,...d};return d.jump=d.skill=!1,j}return{read:O,reset:D,calibrate:w,enable:R,stop:A,get ready(){return p&&!x},get pending(){return x}}}var dp=n=>440*Math.pow(2,(n-69)/12),pp=[50,45,47,43,50,52,47,43,45,50],mp=[0,7,9,12,14,19,21,24,26,28],Yv=[[0,7,16,21],[0,7,14,19],[0,7,15,22],[0,7,16,21]];function Jv(n){let t=(b,y)=>{let E=n.createGain();return E.gain.value=b,E.connect(y),E},e=n.createDynamicsCompressor();e.threshold.value=-17,e.ratio.value=4,e.connect(n.destination);let i=t(.79,e),s=t(.72,e);function r(b,y){if(!n.createStereoPanner)return b;let E=n.createStereoPanner();return E.pan.value=y,E.connect(b),E}let o=r(i,-.28),a=r(i,.31),h=[r(s,-.34),r(s,.34)],c=n.createDelay(2);c.delayTime.value=.368;let l=t(.28,c);c.connect(l),c.connect(t(.26,i));function u(b,y,E,C,w,_="sine",A=.012,R=0,D=!1){let N=n.createOscillator(),O=t(0,b);N.type=_,N.frequency.setValueAtTime(dp(E),y),R&&N.frequency.exponentialRampToValueAtTime(dp(E+R),y+w),O.gain.setValueAtTime(0,y),O.gain.linearRampToValueAtTime(C,y+A),O.gain.exponentialRampToValueAtTime(7e-5,y+w),N.connect(O),D&&O.connect(l),N.start(y),N.stop(y+w+.05)}let f=n.createBuffer(1,n.sampleRate*3,n.sampleRate),d=f.getChannelData(0),m=fn(7602);for(let b=0;b<d.length;b++)d[b]=m()*2-1;function x(b,y,E,C){let w=n.createBufferSource(),_=n.createBiquadFilter(),A=t(E,b);return w.buffer=f,w.loop=!0,w.connect(_),_.connect(A),_.frequency.value=C,_.type="lowpass",_.Q.value=.45,w.start(y),{src:w,filter:_,volume:A}}let p=x(s,0,0,300);function g(b,y,E,C=850){let w=x(s,b,0,C);w.volume.gain.setValueAtTime(0,b),w.volume.gain.linearRampToValueAtTime(y,b+E*.19),w.volume.gain.exponentialRampToValueAtTime(1e-4,b+E),w.filter.frequency.setValueAtTime(C,b),w.filter.frequency.exponentialRampToValueAtTime(C*.24,b+E),w.src.stop(b+E+.03)}function v(b,y,E){p.volume.gain.setTargetAtTime(y===0?0:.017+.119*Jt((y-14)/37,0,1),b,.111),p.filter.frequency.setTargetAtTime(180+y*15+E*304,b,.17)}function M(b,y,E){let C=Math.floor(y/8)%4,w=y%8,_=pp[E%10]+[0,-5,-3,-7][C],A=Yv[C];if(!w){for(let O of A)u(i,b,_+O,.048,3.26,"sine",.43);u(i,b,_-12,.087,2.34,"triangle",.116)}if([0,3,5].includes(w)){let O=[[16,19,21],[19,16,14],[16,12,9],[7,9,14]],U=pp[E%10]+O[C][w===0?0:w===3?1:2];u(a,b,U,.06,w===0?1.78:1.29,"triangle",.103,.06,!0),u(a,b,U+12,.014,.88,"sine",.19,-.05)}let R=[0,12,12,12,0,12,12,12][w],D=_+A[[0,1,2,1,1,2,3,1][w]]+R,N=E===6||E===8;(w!==7||E%2)&&u(o,b,D,.038+(w%4===0?.022:0),1.27,"sine",.013,0,!0),(y%16===5||y%16===10)&&E!==8&&u(i,b,D+12,.029,1.72,"sine",.21),N&&w%2===0&&u(i,b,42,.092,.33,"sine",.011,-20)}function S(b,y){switch(b.type){case"count":{let E=[81,76,73,69][b.value]??69;u(s,y,E,.066,.49),u(s,y+.033,E+12,.024,.32),b.value||u(s,y+.096,88,.04,.78);break}case"tap":u(s,y,78,.047,.156),u(s,y+.035,85,.039,.221);break;case"star":{let E=(b.chime?78:66)+mp[(b.value-1)%mp.length],C=h[b.x<0?0:1];u(C,y,E,.041,.43),u(C,y,E+12,.011,.218);break}case"jump":g(y,.24,.59,1820),u(s,y,67,.081,.41,"sine",.012,9);break;case"cross":u(s,y,81,.048,.65,"sine",.012),u(s,y+.089,88,.027,.52);break;case"tired":u(s,y,62,.04,.25,"triangle",.017,-5);break;case"lift":u(s,y,79,.08,.28),u(s,y+.069,86,.065,.32);break;case"revive":case"skill":[69,76,81,85,88].forEach((E,C)=>u(s,y+C*.06,E,.055,.58));break;case"fail":g(y,.4,.73,740),[69,65,57].forEach((E,C)=>u(s,y+C*.115,E,.074,.9));break;case"land":g(y,.38,.427,680),u(s,y,45,.129,.226,"sine",.011,-12);break;case"hit":g(y,.47,.53,1150),u(s,y,57,.103,.49,"triangle",.015,-24);break;case"skim":g(y,.29,.477,2450);break;case"ring":case"landscape":case"rush":case"complete":{let E=b.type==="complete",C=E||b.type==="landscape";if(g(y,.146,C?1.8:.56,1460),b.type==="landscape"){if(b.value==="rail"){for(let _ of[68,73,77])u(h[0],y+1.12,_,.032,1.68,"sine",.12,-1.3,!0),u(h[0],y+1.79,_,.019,1.21,"sine",.12,-2.2,!0);g(y+1.16,.17,2.24,2290)}if(["tide","falls","cloud"].includes(b.value)&&(g(y+.57,.29,3.12,1827),g(y+4.44,.29,2.86,1143)),["rift","cloud","orbit"].includes(b.value)&&u(s,y+.36,41,.138,2.24,"sine",.23,-12),["meadow","bough"].includes(b.value))for(let _=0;_<4;_++)u(h[_%2],y+1.22+_*.15,91+_%2*3,.024,.226,"sine",.043,6)}(C?[62,69,74,78,81,86]:[76,81,88]).forEach((_,A)=>u(s,y+A*(C?.133:.077),_,C?.063:.033,C?1.68:.76));break}}}return{beat:M,travel:v,cue:S,set(b){i.gain.setTargetAtTime(b.music?.79:0,n.currentTime,.022),s.gain.setTargetAtTime(b.sound?.72:0,n.currentTime,.022)}}}function gp(n,t=()=>new AudioContext){let e,i,s=0,r=0,o=0;function a(){if(!(!n.sound&&!n.music&&!e))try{e||(e=t(),i=Jv(e),i.set(n)),e.state!=="running"&&e.resume().catch(()=>{})}catch{i=null}}return{awake:a,tap(){a(),i&&i.cue({type:"tap"},e.currentTime)},start(){a(),r=e?.currentTime??0,s=0,o=-1},update(){a(),i?.set(n)},sample(h){a(),i?.cue({type:h,value:1,x:1,chime:!0},e.currentTime)},step(h,c){if(!i)return;let l=e.currentTime;for(r<l-.1&&(r=l);r<l+.116;)i.beat(r,s++,qi.indexOf(h.key)),r+=.298;o<l-.07&&(i.travel(l,h.speed,c),o=l);for(let u of h.events)i.cue(u.type==="star"&&h.style?.\u97F3\u6548?{...u,chime:!0}:u,l)},finish(){i&&i.travel(e.currentTime,0,0)},pause(){e&&e.state==="running"&&e.suspend().catch(()=>{})},dispose(){e&&e.state!=="closed"&&e.close().catch(()=>{})}}}var xp=()=>crypto.getRandomValues(new Uint32Array(1))[0],Zv="skybound-odyssey";async function $v(n=Xu()){let t=Z("game"),e="",i=new AbortController,{signal:s}=i,r=(I,T,B)=>I.addEventListener(T,B,{signal:s}),o="loading",a,h=0,c=0,l="home",u=!1,f,d,m="home",x,p,g,v=0,M=[],S=Sn("#game > section"),b=Z("snow-progress"),y;function E(I,T){s.aborted||o!=="loading"||(b.childElementCount!==T&&(b.replaceChildren(...Array.from({length:T},()=>document.createElement("i"))),b.setAttribute("aria-valuemax",T)),b.setAttribute("aria-valuenow",I),[...b.children].forEach((B,K)=>B.classList.toggle("lit",K<I)),b.hidden=!1)}function C(){b.hidden=Z("take-off").hidden=Z("departure-back").hidden=Z("first-bell").hidden=!0,Z("loading-label").textContent="\u6B63\u5728\u5524\u9192\u4E91\u6D77"}function w(){o!=="loading"||Z("departure-back").hidden||(y?.(!1),y=null,C(),J())}r(Z("departure-back"),"click",w),r(Z("take-off"),"click",()=>{y&&!q()&&(vt.awake(),u=!1,y(!0),y=null)});let _=I=>{C(),console.error(I),o="loading",t.dataset.screen="loading";for(let T of S)T.hidden=T.id!=="loading-screen";Z("loading-label").textContent="\u672A\u80FD\u8F7D\u5165\u98DE\u884C\u573A\u666F\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u548C\u6D4F\u89C8\u5668\u7684 WebGL 2 \u652F\u6301",Z("reload").hidden=!1};r(Z("reload"),"click",()=>location.reload()),up(t,(I,T)=>{p=I,g=T,f?.resize(I,T),d?.resize(),a&&o==="pause"&&f.draw(0,!0)},s);let A="",R,D=window.SmallGamesDev,N=!!D?.isEnabled(),O=N?{}:null,U=[];function k(I){N&&(U.push(new Date().toLocaleTimeString()+" "+I),U.length>32&&U.shift())}let F=await Yu(n,I=>{A=I,R?.notify(I)},matchMedia("(prefers-reduced-motion: reduce)").matches,N?"lab":"progress"),V=F.progress;V.localId||(V.localId=Array.from(crypto.getRandomValues(new Uint8Array(5)),I=>I.toString(16).padStart(2,"0")).join("").toUpperCase(),F.save());let q=()=>document.hidden||s.aborted,rt=()=>{s.aborted||(R?.profile(ot.club?.wallet),Z("inbox").hidden=!ot.club,Z("inbox").classList.toggle("unread",!!ot.club?.unread),Z("race").classList.toggle("waiting",!!nn(ot.club?.seat)),d?.journal.changed())},j=I=>{o==="loading"?A=I:o==="lodge"?d.journal.notify(I):R?.notify(I)},ot=Du({prefs:V,storage:n.storage,dev:N,save:F.save,time:()=>performance.now(),notice:j,change:rt,isVisible:()=>!q()&&!["play","loading","pause"].includes(o),showRoom:()=>o!=="loading"&&d.open("room"),launchRoom:I=>P(I.mode,{duel:!0}),page:()=>d}),yt=tu({port:()=>globalThis.SmallGamesRewardAds,trip:ot,prefs:V,save:F.save,current:()=>a,visible:()=>!q()&&o==="result",dev:N});R=Ju(V,s,ot,yt);let vt=gp(V);d=Zu(ot.bind({warn:R.notify,show(){o!=="lodge"&&(m=o==="result"?"home":o),ht("lodge")},close(){ht(m)},fly:(I,T)=>P(I,{fair:T}),trial:I=>P("snowline",{trial:I,seed:1049,practice:!0}),race:(I,T,B)=>P(I,{race:{mode:T,level:B}}),update(){rt(),R.settings()},tap:()=>vt.tap(),play:I=>vt.sample(I)}),s);let Y=()=>({page:o==="lodge"?d.journal.active:void 0,screen:o,stage:a?.key,route:a?.route.id,d:a?.d,x:a?.x,vx:a?.vx,speed:a?.speed,stars:a?.stars,streak:a?.streak,health:a?.health,energy:a?.energy,air:a?.air,jumps:a?.jumps,skills:a?.skills,gaps:a?.clearedGaps,status:a?.status,seed:a?.seed,practice:a?.practice,watch:a?.watch,progress:JSON.parse(JSON.stringify(V)),render:f?.stats(),...N?{tuning:O,stats:a?.stats,history:[...U]}:{}}),it=fp(t,V,{active:()=>o==="play"&&a?.status==="playing",signal:s,notice:R.notify,changed:()=>{R.settings(),F.save()},takeOver(){a?.watch&&(a.events.length=0,ou(a),V.tilt&&!it.ready&&it.enable(),R.hud(a,{}),a.events.length=0)}});function ht(I){I!=="lodge"&&d.close(),it.reset(),R.notify(""),o=I;let T=o==="home"?"home":"playing";(o!=="loading"||e==="home")&&e!==T&&window.parent!==window&&location.origin!=="null"&&(e=T,window.parent.postMessage({type:"small-games:display-state",gameId:Zv,screen:T},location.origin));for(let at of S)at.hidden=at.id!==o+"-screen";t.dataset.screen=o,o==="routes"&&R.routes(at=>P(at),ot.club?.wallet),o==="help"&&R.guide(0),o==="settings"&&R.settings(),o==="home"&&(l="home",rt(),a=void 0,t.dataset.edge="false",A&&(R.notify(A),A=""));let K=Z(o+"-screen").querySelector("button:not([hidden]):not([disabled])");o==="play"?Z("surface").focus({preventScroll:!0}):o==="home"?Z("start-game").focus({preventScroll:!0}):K?.focus({preventScroll:!0})}function At(){R.settings(),!(o!=="play"||!a.live)&&(Z("live-tools").hidden=!Z("live-tools").hidden,Z("leave-race").textContent="\u9000\u51FA\u7ADE\u9010",it.reset())}function ft(){if(!a?.live){if(o==="loading"){u=!0;return}o!=="play"||a.status!=="playing"||(cancelAnimationFrame(h),ht("pause"),vt.pause())}}function Et(){o!=="pause"||document.hidden||(ht("play"),c=performance.now(),vt.awake(),h=requestAnimationFrame($))}function J(){if(yt.busy)return;let I=a?.trial;a?.attempt&&!a.settled&&ot.club.cancel(a.attempt),a?.live&&a.race.done&&!a.race.interrupted&&ot.club.forget().catch(T=>j(T.message)),v++,cancelAnimationFrame(h),vt.pause(),ht("home"),I&&d.open("heroes",{index:be.findIndex(T=>T.id===I)})}async function P(I="dream",T={}){if(o==="loading"||o==="play"||s.aborted||yt.busy)return;let B=++v;u=!1,V.tilt&&!it.ready&&!T.watch&&it.enable(),vt.awake();let{club:K}=ot;if(!T.duel&&nn(K?.seat)){await d.open("room");return}let at=o;C(),ht("loading");let X,St,pt=!1;try{if(T.duel)X=Lu(K,()=>performance.now());else if(K&&!T.trial&&!T.race&&!T.watch&&!T.practice)try{St=await ot.begin(I,!!T.fair),pt=!St}catch(Wt){if(s.aborted||B!==v)return;ht(at==="lodge"?"home":at),R.notify(Wt.message);return}let Ct=K?.wallet??V.wallet,It=T.trial?zi():Ct;T.trial&&(It.equipped.\u82F1\u96C4=T.trial);let ut=T.watch?void 0:St?.stats??Zh(Pn(It),T.trial?null:O),bt=N&&Object.values(O).some(Boolean),Dt=X?.run??(T.race?mu(I,T.seed??xp(),T.race.mode,T.race.level,T.race.first):Xi(I,St?.seed??T.seed??xp(),{stats:ut,...T,practice:pt||bt||!!T.practice}));k("\u542F\u7A0B "+Dt.key+" / "+Dt.stats.hero+" / "+(Dt.practice?"\u8BD5\u73A9":"\u72EC\u7ACB\u5B58\u6863")),Dt.live=X,Dt.attempt=St,Dt.offline=pt,Dt.trial=T.trial,Dt.style=go(Ct,K?.now()??Date.now());let Ut=!ot.enabled&&!T.duel,Mt=performance.now();if(Ut&&(Z("departure-back").hidden=!1,Z("first-bell").hidden=!!T.watch,Z("loading-label").textContent="\u6B63\u5728\u94FA\u5F00"+Re[Dt.key].name),await f.prepare(Dt.key,Ut?(Wt,z)=>B===v&&E(Wt,z):void 0),B!==v||s.aborted){X?.stop(),St&&K.cancel(St);return}if(Ut&&!T.watch&&performance.now()-Mt>=2200&&(Z("loading-label").textContent=Re[Dt.key].name+" \xB7 \u51C6\u5907\u5C31\u7EEA",Z("take-off").hidden=!1,Z("take-off").focus({preventScroll:!0}),!await new Promise(z=>{y=z})||B!==v||s.aborted))return;C(),a?.attempt&&!a.settled&&K.cancel(a.attempt),a=Dt,f.start(a),R.begin(a),f.draw(0,V.reduced),R.hud(a,{}),ht("play"),vt.start(),c=performance.now(),h=requestAnimationFrame($),(u||document.hidden)&&ft()}catch(Ct){if(X?.stop(),St&&K.cancel(St),B!==v||s.aborted)return;if(!Z("departure-back").hidden){w(),R.notify("\u672A\u80FD\u8F7D\u5165\u753B\u5377\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u518D\u8BD5");return}_(Ct)}}function Q(){if(a.live)return d.open(a.race.interrupted?"race":"room");if(a.race){let{mode:I,level:T,first:B}=a.race;return P(a.route.id,{seed:a.seed,race:{mode:I,level:T,first:I==="relay"&&!B&&o==="result"?wo(a):B&&o==="pause"?B:null}})}return P(a.route.id,{seed:a.seed,trial:a.trial,fair:a.attempt?.fair,watch:a.watch,practice:a.practice&&!a.offline,scene:a.scene})}function $(I){if(o!=="play"||s.aborted)return;let T=Math.min(.1,Math.max(0,(I-c)/1e3));c=I;let B=it.read(T);if(a.live?a.live.tick(B,T):du(a,B,T,a.attempt?.input),gu(a),N)for(let X of a.events)X.type!=="star"&&k(Math.floor(X.d)+" m \xB7 "+X.type+" "+(X.value||""));f.draw(T,V.reduced),vt.step(a,yo(a,a.d));let K=!a.practice&&a.clearedGaps&&!(ot.seen&16)?16:0,at=R.hud(a,B)|K;if(at&&ot.learn(ot.seen|at),V.motion&&navigator.vibrate&&(a.events.some(X=>X.type==="hit")?navigator.vibrate(44):a.events.some(X=>["land","rush","ring"].includes(X.type))&&navigator.vibrate(16)),a.status!=="playing"&&(!a.live||a.race.done)){if(a.attempt){let X=a;X.settled=X.confirming=!0,ot.club.settle(X.attempt).then(St=>{X.gain=St.gain,X.ranked=St.accepted}).catch(St=>{X.outstanding=St.message,X.retired=St.retired}).finally(()=>{X.confirming=!1,!s.aborted&&a===X&&o==="result"&&R.result(X)})}else qu(V,a)&&F.save();if(vt.finish(),a.falling&&!V.reduced){t.dataset.fall="true";let X=a,St=performance.now(),pt=St,Ct=It=>{s.aborted||a!==X||o!=="play"||(f.draw(Math.max(0,Math.min(.07,(It-pt)*.001)),!1,Math.min(.59,Math.max(0,It-St)*.001)),pt=It,h=requestAnimationFrame(Ct))};h=requestAnimationFrame(Ct),x=setTimeout(()=>{s.aborted||a!==X||o!=="play"||(cancelAnimationFrame(h),R.result(a),ht("result"))},590)}else R.result(a),ht("result");return}h=requestAnimationFrame($)}function tt(I){l=o,ht(I)}function st(){if(o==="loading")return w();if(o==="result"&&a?.reviewBonus)return Vt(!1);if(o==="lodge")return d.back();o==="settings"||o==="help"?ht(l):o==="play"?a.live?At():ft():o==="pause"?Et():o!=="loading"&&J()}function Tt(){V.tilt||it.pending?it.stop("\u5DF2\u5207\u6362\u5230\u89E6\u5C4F\u63A7\u5236"):(R.notify("\u81EA\u7136\u6A2A\u63E1\u624B\u673A\uFF0C\u4FDD\u6301\u8212\u9002\u89D2\u5EA6"),it.enable())}let ct=(I,T)=>r(Z(I),"click",T);for(let[I,T]of Object.entries({port:"hub",profile:"profile",race:"race",tune:"tune",inbox:"inbox"}))ct(I,()=>d.open(T));ct("start-game",()=>P()),ct("routes-button",()=>ht("routes")),ct("tilt-home",Tt),ct("watch",()=>P("dream",{watch:!0,seed:1049})),ct("settings-button",()=>tt("settings")),ct("help-button",()=>tt("help"));let _t=Z("pause-button");r(_t,"pointerup",I=>{I.pointerType!=="touch"||o!=="play"||!a.live&&_t.contains(document.elementFromPoint(I.clientX,I.clientY))&&ft()}),ct("pause-button",()=>a.live?At():ft()),ct("return-live",At),ct("leave-race",async()=>{let I=Z("leave-race");if(I.textContent!=="\u786E\u8BA4\u9000\u51FA"){I.textContent="\u786E\u8BA4\u9000\u51FA";return}I.disabled=!0;try{await ot.club.leave(),J()}catch(T){R.notify(T.message)}finally{I.disabled=!1}}),ct("resume-game",Et),ct("pause-retry",Q),ct("next",()=>P(Do(a).id,{fair:a.attempt?.fair})),ct("retry",()=>a.practice&&!a.offline&&a.route.id==="dream"?P("dream",{seed:a.seed}):Q());function Vt(I){a.reviewBonus=I,R.result(a),Z(a.reviewBonus?"bonus-cancel":"retry").focus({preventScroll:!0})}ct("supplies",()=>Vt(!0)),ct("bonus-cancel",()=>Vt(!1)),ct("bonus-watch",async()=>{a.reviewBonus=!1;let I=a;if(!yt.available(a)){R.result(a),R.notify("\u8865\u7ED9\u5DF2\u622A\u6B62\u6216\u4ECA\u65E5\u6B21\u6570\u5DF2\u7528\u5B8C");return}let T=yt.watch(a);R.result(a);let B=await T;a===I&&o==="result"&&!s.aborted&&(R.result(a),B&&R.notify(B,4))}),ct("reroll",()=>P(a.route.id,{fair:a.attempt?.fair})),ct("calibrate",()=>{it.calibrate(),R.notify("\u4FDD\u6301\u5F53\u524D\u63E1\u59FF\uFF0C\u91C7\u96C6\u65B0\u7684\u4E2D\u5FC3\u4F4D\u7F6E")}),ct("tutorial",()=>{ot.learn(63),Z("tutorial").hidden=!0,F.save()}),ct("relearn",()=>{ot.learn(0),V.guides=V.guides.filter(I=>!I.startsWith((ot.club?.playerId||"local")+"/")),F.save(),R.notify("\u4E0B\u4E00\u6B21\u6ED1\u884C\u65F6\u4F1A\u91CD\u65B0\u63D0\u793A")});for(let I of Sn("[data-back]"))r(I,"click",st);for(let I of Sn("[data-go]"))r(I,"click",()=>I.dataset.go==="home"?J():tt(I.dataset.go));for(let I of Sn("[data-choice],[data-live-pref]"))r(I,"click",()=>{let T=I.dataset.choice||I.dataset.livePref;if(T==="tilt"){Tt();return}jh(V,T),R.settings(),I.dataset.livePref&&rt(),F.save(),(T==="sound"||T==="music")&&(vt.update(),V.sound&&vt.tap(),l==="pause"&&vt.pause()),T==="motion"&&V.motion&&(navigator.vibrate?.(25)||R.notify("\u5F53\u524D\u8BBE\u5907\u4E0D\u652F\u6301\u632F\u52A8")),T==="throttleTilt"&&!V.tilt&&R.notify("\u5F00\u542F\u4F53\u611F\u540E\u751F\u6548\uFF0C\u4ECD\u53EF\u4E0A\u4E0B\u62D6\u52A8\u8C03\u901F")});r(t,"click",I=>{I.target.closest("button")&&!["play","pause","loading"].includes(o)&&l!=="pause"&&vt.tap()}),r(window,"pointerdown",()=>{t.dataset.keyboard="false"}),r(window,"keydown",I=>{I.key==="Tab"&&(t.dataset.keyboard="true"),!I.repeat&&(I.key==="Escape"?(I.preventDefault(),st()):I.key==="Enter"&&o==="home"&&document.activeElement===document.body&&P())}),r(window,"blur",ft),r(document,"visibilitychange",()=>{document.hidden?(ft(),vt.pause(),it.reset()):(yt.show(),ot.tick(),o==="play"&&a.live&&vt.awake())});function Gt(){if(!s.aborted){v++,i.abort(),y?.(!1),y=null,clearTimeout(x),cancelAnimationFrame(h);for(let I of M)I();f?.dispose(),vt.dispose(),yt.dispose(),ot.close().then(()=>F.close())}}r(window,"pagehide",I=>I.persisted?ft():Gt()),r(Z("world"),"webglcontextlost",I=>{I.preventDefault(),ft(),R.notify("\u56FE\u5F62\u670D\u52A1\u4E2D\u65AD\uFF0C\u6062\u590D\u540E\u53EF\u7EE7\u7EED")}),r(Z("world"),"webglcontextrestored",()=>{a&&f.draw(0,!0),R.notify("\u753B\u9762\u5DF2\u6062\u590D")}),N&&(M.push(D.registerSnapshot(Y)),M.push(D.registerActions([...Yh.map(({id:I,label:T})=>({id:"tune-"+I,label:"\u5F00\u5173 \xB7 "+T,run(){O[I]=!O[I];let B=T+(O[I]?" \u5DF2\u5F00\u542F":" \u5DF2\u5173\u95ED")+" \xB7 \u4E0B\u6B21\u8BD5\u98DE\u751F\u6548";return k(B),B}})),{id:"lab-kit",label:"\u8BD5\u88C5 \xB7 \u5168\u90E8\u89E3\u9501",dismiss:!0,async run(){if(o==="play"&&ft(),o==="loading")throw Error("\u8BF7\u7B49\u5F85\u753B\u5377\u52A0\u8F7D");a&&J(),Jh(V),k("\u8BD5\u88C5\u5168\u89E3\u9501"),await F.save(),rt(),await d.open("hub")}},{id:"flight-log",label:"\u8BD5\u98DE\u65E5\u5FD7",run(){return U.join(`
`)||"\u5C1A\u672A\u542F\u7A0B"}},...qi.map((I,T)=>({id:"fly-"+I,label:"\u8BD5\u73A9 \xB7 "+Re[I].name,dismiss:!0,async run(){o==="play"&&ft(),await P("dream",{practice:!0,seed:1049,scene:T}),requestAnimationFrame(()=>{o==="play"&&!s.aborted&&Z("surface").focus({preventScroll:!0})})}}))])));try{f=lp(Z("world")),f.resize(p,g);let I=f.prepare("snow",ot.enabled?E:void 0);if(ot.enabled?await Promise.all([I,ot.init()]):I.catch(()=>{}),!s.aborted){C(),ht("home");let T=iu(location.search);nn(ot.club?.seat)?(await d.open("room"),ot.tick()):T?.room?d.open("invite",{code:T.room}):T?.route&&d.open("records",{index:ze.findIndex(B=>B.id===T.route)})}}catch(I){_(I)}return{dispose:Gt}}$v();export{$v as mountSkybound};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
