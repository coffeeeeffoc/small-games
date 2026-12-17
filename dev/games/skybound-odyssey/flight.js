var Mp=Object.defineProperty;var Sp=(n,t,e)=>t in n?Mp(n,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[t]=e;var xs=(n,t,e)=>Sp(n,typeof t!="symbol"?t+"":t,e);var be=[{id:"fox",name:"\u8D64\u72D0",role:"\u4E91\u9014\u90AE\u4F7F",skill:"\u9010\u65E5",cost:24,cd:7,detail:"\u5FA1\u98CE\u51B2\u523A 1.4 \u79D2\uFF0C\u8D8A\u8FC7\u65AD\u5D16\u5E76\u7A7F\u900F\u8D64\u6676\u3002",bonus:{},price:0,level:1,icon:0},{id:"hare",name:"\u96EA\u5154",role:"\u971C\u6708\u821E\u8005",skill:"\u8E0F\u6708",cost:15,cd:5,detail:"\u501F\u6708\u5149\u518D\u6B21\u8DC3\u8D77\uFF0C\u7A7A\u4E2D\u4E5F\u80FD\u7528\u3002\u8DF3\u8DC3\u6D88\u8017\u66F4\u4F4E\u3002",bonus:{jumpCost:-5,airTime:.12},price:160,level:4,icon:15},{id:"deer",name:"\u7075\u9E7F",role:"\u68EE\u4E4B\u5B88\u671B",skill:"\u56DE\u6625",cost:22,cd:10,detail:"\u6062\u590D 32 \u70B9\u751F\u547D\uFF0C\u63A5\u4E0B\u6765 3 \u79D2\u62B5\u5FA1\u78B0\u649E\u3002\u4ECD\u987B\u8DF3\u8FC7\u65AD\u5D16\u3002",bonus:{health:20,regen:.75},price:320,level:8,icon:3},{id:"cat",name:"\u591C\u732B",role:"\u661F\u6CB3\u65C5\u4EBA",skill:"\u661F\u9690",cost:30,cd:9,detail:"\u5316\u4F5C\u661F\u5F71 2.2 \u79D2\uFF0C\u65E0\u89C6\u65AD\u5D16\u548C\u78B0\u649E\uFF0C\u5438\u5F15\u8FDC\u5904\u661F\u5149\u3002",bonus:{energy:15,magnet:.25},price:500,level:12,icon:14}],Oc=[{id:"bracer",slot:"\u62A4\u81C2",name:"\u7FE1\u7FE0\u62A4\u81C2",icon:7,price:60,detail:"\u5E38\u9A7B\u51CF\u4F24 10%\uFF0C\u649E\u4E0A\u8D64\u6676\u65F6\u518D\u51CF 8%\u3002"},{id:"helmet",slot:"\u5934\u76D4",name:"\u98DE\u7FBD\u5934\u76D4",icon:6,price:100,detail:"\u5E38\u9A7B\u51CF\u4F24 12%\uFF0C\u649E\u95E8\u6216\u843D\u77F3\u518D\u51CF 10%\u3002"},{id:"angel",slot:"\u5B88\u62A4",name:"\u5B88\u62A4\u5929\u4F7F",icon:8,price:260,detail:"\u6BCF\u5C40\u53EF\u4ECE\u5760\u843D\u6216\u81F4\u547D\u4F24\u4E2D\u590D\u6D3B\u4E00\u6B21\uFF0C\u6062\u590D\u4E00\u534A\u751F\u547D\u3002"}],tn=[{id:"heart",name:"\u7EA2\u83B2",stat:"health",gain:6,icon:9},{id:"spring",name:"\u9752\u6CC9",stat:"regen",gain:.4,icon:3},{id:"ocean",name:"\u6CA7\u6D77",stat:"energy",gain:7,icon:10},{id:"wind",name:"\u6D41\u98CE",stat:"recharge",gain:1.5,icon:15},{id:"moon",name:"\u5F26\u6708",stat:"cooldown",gain:.04,icon:14},{id:"sun",name:"\u671D\u9633",stat:"armor",gain:.025,icon:13}],Vn=["\u5FAE\u5149","\u6D41\u8424","\u661F\u8F89","\u6708\u534E","\u65E5\u5195"],mo=[{name:"\u4E58\u98CE",color:"#ff9362",nodes:[["\u8F7B\u8EAB","jumpCost",-2,15],["\u6276\u6447","airTime",.06,6],["\u7834\u6653","sprint",2,0],["\u9010\u5149","cooldown",.06,13]]},{name:"\u957F\u751F",color:"#83f2c1",nodes:[["\u751F\u673A","health",8,9],["\u65B0\u82BD","regen",.5,3],["\u53F6\u7532","armor",.03,7],["\u7075\u6CC9","healOnRing",5,10]]},{name:"\u661F\u6F9C",color:"#96cdff",nodes:[["\u6F6E\u6C50","energy",10,10],["\u56DE\u54CD","recharge",2,2],["\u5F15\u661F","magnet",.12,13],["\u591C\u822A","starEnergy",.5,14]]}],Qn=mo.flatMap((n,t)=>n.nodes.map(([e,i,s,r],a)=>({id:"t"+t+a,name:e,tree:t,tier:a,stat:i,gain:s,icon:r,max:3}))),sr={health:"\u751F\u547D\u4E0A\u9650",energy:"\u80FD\u91CF\u4E0A\u9650",regen:"\u6BCF\u79D2\u56DE\u8840",recharge:"\u6BCF\u79D2\u56DE\u80FD",armor:"\u57FA\u7840\u51CF\u4F24",jumpCost:"\u8D77\u8DF3\u6D88\u8017",airTime:"\u6EDE\u7A7A\u65F6\u95F4",cooldown:"\u6280\u80FD\u51B7\u5374\u7F29\u51CF",sprint:"\u51B2\u523A\u901F\u5EA6",magnet:"\u5438\u661F\u8303\u56F4",healOnRing:"\u7A7F\u73AF\u56DE\u8840",starEnergy:"\u62FE\u661F\u56DE\u80FD"};function Gi(n,t,e=!1){let i=["armor","cooldown"].includes(n);return sr[n]+" "+(e&&t>0?"+":"")+Number((t*(i?100:1)).toFixed(2))+(i?"%":n==="airTime"?" \u79D2":n==="sprint"?" m/s":n==="magnet"?" m":"")}var wp=[["moonboard","\u76AE\u80A4","\u6708\u767D\u6D41\u91D1",70,14,"\u6ED1\u677F\u8986\u4E0A\u6708\u767D\u91C9\uFF0C\u8863\u6446\u53D8\u6210\u94F6\u84DD\u8272\u3002"],["portrait","\u5934\u50CF","\u7EEF\u72D0\u9762\u5177",30,0,"\u5C06\u4E2A\u4EBA\u540D\u7247\u5934\u50CF\u6362\u6210\u7EEF\u72D0\u9762\u5177\u3002"],["laurel","\u88C5\u9970","\u6708\u6842\u51A0",45,3,"\u5934\u50CF\u5916\u88C5\u9970\u91D1\u8272\u661F\u6842\u3002"],["tea-stickers","\u8868\u60C5","\u98CE\u94C3\u5BC4\u8BED",20,12,"\u4E03\u5929\u5185\u53EF\u5728\u5927\u5385\u548C\u79C1\u4FE1\u53D1\u9001\u4E09\u79CD\u4E91\u7AEF\u8868\u60C5\u3002",7],["chime","\u97F3\u6548","\u7389\u94C3\u6E05\u97F3",45,10,"\u62FE\u661F\u65F6\u54CD\u8D77\u66F4\u9AD8\u7684\u6E05\u4EAE\u94C3\u97F3\u3002"],["ice-spark","\u7279\u6548","\u6674\u96EA\u6D41\u8424",50,2,"\u6ED1\u884C\u65F6\u62D6\u51FA\u51B0\u84DD\u95EA\u5149\u3002"],["night","\u4E3B\u9898","\u661F\u6D77\u591C\u822A",90,14,"\u591C\u7A7A\u7B3C\u7F69\u9A7F\u7AD9\u4E0E\u9996\u9875\uFF0C\u63A7\u4EF6\u70B9\u4EAE\u6708\u7D2B\u8272\u3002"],["jade","\u4E3B\u9898","\u9752\u5C9A\u4ED9\u5883",90,3,"\u9A7F\u7AD9\u548C\u9996\u9875\u6362\u4E0A\u53E0\u7011\u4E0E\u677E\u77F3\u9752\u3002"],["slide","\u8F6C\u573A","\u98CE\u5377\u5165\u753B",35,15,"\u7FFB\u9875\u65F6\u4ECE\u53F3\u4FA7\u6ED1\u5165\u3002"],["dissolve","\u8F6C\u573A","\u4E91\u96FE\u6E10\u663E",25,8,"\u7FFB\u9875\u65F6\u8BA9\u65B0\u573A\u666F\u6E10\u6E10\u663E\u73B0\u3002"]].map(([n,t,e,i,s,r,a])=>({id:n,slot:t,name:e,price:i,icon:s,detail:r,days:a})),Hi=[...Oc,...be.slice(1).map(n=>({...n,slot:"\u82F1\u96C4"})),...tn.map(n=>({...n,slot:"\u788E\u7247",price:20,name:n.name+"\u788E\u7247",detail:"\u83B7\u5F97 2 \u679A\u5FAE\u5149\u788E\u7247\u3002"+Gi(n.stat,n.gain,!0)})),...wp],Fc=n=>Hi.find(t=>t.id===n),zh=864e5;function ti(n){return new Date(n+8*36e5).toISOString().slice(0,10)}function Ep(n){return ti(n-(new Date(n+8*36e5).getUTCDay()+6)%7*zh)}var _s=n=>(n-1)*(60+n*10);function In(n){let t=1;for(;t<40&&n.xp>=_s(t+1);)t++;return t}var rr=n=>Math.min(24,In(n)+1)-Qn.reduce((t,e)=>t+(n.talents[e.id]||0),0),zn=(n,t)=>n.id+"-"+t,or=n=>be.find(t=>t.id===n.equipped.\u82F1\u96C4)??be[0];function en(n,t,e){if(t==="fox")return!0;let i=Fc(t);return!!i&&(n.owned.includes(t)||i.level&&In(n)>=i.level)&&(!i.days||n.expires[t]>e)}function go(n,t){return Object.fromEntries(Object.entries(n.equipped).filter(([e,i])=>Fc(i)?.slot===e&&en(n,i,t)))}function ir(){return{plays:0,clears:0,stars:0,jumps:0,metres:0,skills:0,claims:[]}}function zi(){return{version:1,balance:60,games:0,xp:0,owned:[],equipped:{},expires:{},receipts:[],lastSign:"",lastDraw:"",paidSpins:0,recentDraws:[],fragments:{"heart-0":3,"wind-0":1},sockets:[],talents:{},daily:ir(),weekly:ir(),career:ir(),clears:[],best:{},lastDay:"",week:"",bonusDay:"",bonusCount:0}}var Bi=n=>Number.isSafeInteger(n)&&n>=0;function Vh(n){if(!n||n.version!==1)return zi();let t=zi();for(let e of["balance","games","xp","paidSpins","bonusCount"])Bi(n[e])&&(t[e]=n[e]);for(let e of["lastDay","lastSign","lastDraw","week","bonusDay"])typeof n[e]=="string"&&(t[e]=n[e]);for(let e of["owned","receipts","clears"])Array.isArray(n[e])&&(t[e]=[...new Set(n[e].filter(i=>typeof i=="string"))]);for(let[e,i]of Object.entries(n.best??{}))Bi(i)&&/^[a-z]+$/.test(e)&&(t.best[e]=i);Array.isArray(n.recentDraws)&&(t.recentDraws=n.recentDraws.filter(e=>e&&Bi(e.index)&&e.index<8).slice(0,12));for(let e of Hi)e.days&&Bi(n.expires?.[e.id])&&(t.expires[e.id]=n.expires[e.id]),e.slot!=="\u788E\u7247"&&n.equipped?.[e.slot]===e.id&&en(t,e.id,0)&&(t.equipped[e.slot]=e.id);t.fragments={};for(let e of tn)for(let i=0;i<Vn.length;i++){let s=zn(e,i),r=n.fragments?.[s];Bi(r)&&r&&(t.fragments[s]=r),r&&t.fragments[s]&&n.sockets?.includes?.(s)&&t.sockets.length<3&&!t.sockets.some(a=>a.startsWith(e.id+"-"))&&t.sockets.push(s)}for(let e of Qn){let i=n.talents?.[e.id];Bi(i)&&i&&i<=e.max&&i<=rr(t)&&ar(t,e)&&(t.talents[e.id]=i)}for(let e of["daily","weekly","career"]){for(let i of Object.keys(t[e]))Bi(n[e]?.[i])&&i!=="claims"&&(t[e][i]=n[e][i]);Array.isArray(n[e]?.claims)&&(t[e].claims=n[e].claims.filter(i=>Wi.some(s=>s.id===i)))}return t}function Pn(n=zi()){let t=or(n),e=In(n),i={hero:t.id,health:100+2*(e-1),energy:100+Math.floor(e/2),regen:1.5,recharge:16,armor:0,jumpCost:18,airTime:1.02,cooldown:0,sprint:13,magnet:0,healOnRing:0,starEnergy:0,bracer:!!n.equipped.\u62A4\u81C2,helmet:!!n.equipped.\u5934\u76D4,angel:!!n.equipped.\u5B88\u62A4};i.helmet&&(i.armor+=.12),i.bracer&&(i.armor+=.1);for(let[s,r]of Object.entries(t.bonus))i[s]+=r;for(let s of Qn)i[s.stat]+=(n.talents[s.id]||0)*s.gain;for(let s of n.sockets){let[r,a]=s.split("-"),o=tn.find(h=>h.id===r);i[o.stat]+=(1+Number(a))*o.gain}return i}function ar(n,t){return!t.tier||(n.talents["t"+t.tree+(t.tier-1)]||0)>0}var Wi=[["daily","\u521D\u6B21\u542F\u7A0B","plays",1,15,"heart-0"],["daily","\u8E0F\u8FC7\u4E91\u9699","jumps",4,25,"wind-0"],["daily","\u661F\u5149\u6EE1\u888B","stars",30,35,"moon-0"],["weekly","\u98CE\u7684\u8DB3\u8FF9","metres",3500,80,"ocean-1"],["weekly","\u661F\u8F89\u7EC7\u68A6","skills",15,80,"sun-1"],["weekly","\u7A7F\u8D8A\u7FA4\u5C71","clears",5,120,"spring-2"],["career","\u5C0F\u5C0F\u90AE\u4F7F","stars",10,30,"ocean-0"],["career","\u4E58\u98CE\u8005","jumps",50,100,"moon-1"],["career","\u5341\u5883\u8FC7\u5BA2","metres",1e4,180,"wind-2"],["career","\u68A6\u5883\u5F15\u8DEF\u4EBA","clears",30,350,"heart-3"]].map(([n,t,e,i,s,r])=>({id:n+"-"+e,period:n,name:t,stat:e,target:i,coins:s,fragment:r})),Vi=[["15 \u91D1\u5E01",11,21,15],["\u7EA2\u83B2 \xB7 \u5FAE\u5149",9,16,"heart-0"],["35 \u91D1\u5E01",11,14,35],["\u6D41\u98CE \xB7 \u6D41\u8424",15,9,"wind-1"],["20 \u91D1\u5E01",11,20,20],["\u5F26\u6708 \xB7 \u6D41\u8424",14,8,"moon-1"],["100 \u91D1\u5E01",11,5,100],["\u6CA7\u6D77 \xB7 \u661F\u8F89",10,7,"ocean-2"]].map(([n,t,e,i])=>({name:n,icon:t,percent:e,reward:i})),vs=30,cr=3;function lr(n,t){let e=ti(t),i=Ep(t);return n.lastDay>e?!1:(n.lastDay!==e&&(n.daily=ir(),n.lastDay=e),n.week!==i&&(n.weekly=ir(),n.week=i),!0)}function yi(n,t,e=1){typeof t=="number"?n.balance+=t:n.fragments[t]=(n.fragments[t]||0)+e}function ys(n){let[t,e]=n.split("-");return tn.find(i=>i.id===t)?.name+" \xB7 "+Vn[e]}function Gh(n,t,e){if(t.practice||t.status==="playing"||!t.clearedGaps||!lr(n,e))return null;let i=t.status==="complete",s=t.route.id,r=i&&!n.clears.includes(s);r&&n.clears.push(s),n.best[s]=Math.max(n.best[s]||0,Math.floor(t.d)+t.points);let a=Math.min(95,4+Math.floor(t.stars/5)+Math.floor(t.d/140))+(r?60:i?12:0),o=Math.min(380,10+Math.floor(t.stars/2)+Math.floor(t.d/22))+(i?65:0),h=In(n);n.xp+=o,n.balance+=a,n.games++;let c=In(n);for(let u=h+1;u<=c;u++)n.balance+=30,yi(n,zn(tn[(u-2)%tn.length],Math.min(3,Math.floor(u/6))));let l=zn(tn[t.seed%tn.length],Math.min(2,Math.floor(t.d/1500)));(t.stars>=8||i)&&yi(n,l);for(let u of["daily","weekly","career"]){let f=n[u];f.plays++,f.clears+=Number(i),f.stars+=t.stars,f.metres+=Math.floor(t.d),f.jumps+=t.jumps,f.skills+=t.skills}return{coins:a+(c-h)*30,xp:o,level:c,levelUp:c>h,first:r,bonusUntil:e+9e5,fragment:t.stars>=8||i?l:null}}function Hh(n,t){return lr(n,t)?(n.bonusDay!==n.lastDay&&(n.bonusCount=0,n.bonusDay=n.lastDay),n.bonusCount>=3?"\u4ECA\u65E5\u8865\u7ED9\u5DF2\u9886\u5B8C":(n.bonusCount++,n.balance+=20,yi(n,"spring-0"),"\u8865\u7ED9\u5230\u8D26 \xB7 20 \u91D1\u5E01\u548C\u9752\u6CC9\u788E\u7247")):"\u8BF7\u68C0\u67E5\u65E5\u671F"}function Wh(n,t,e,i,s=Math.random){if(!lr(n,i))return"\u8BF7\u68C0\u67E5\u65E5\u671F";let r=n.lastDay;if(t==="sign")return n.lastSign===r?"\u4ECA\u5929\u5DF2\u7ECF\u7B7E\u8FC7\u5230\u4E86":(n.lastSign=r,n.balance+=30,yi(n,"spring-0"),"\u7B7E\u5230\u6210\u529F \xB7 30 \u91D1\u5E01\u548C\u9752\u6CC9\u788E\u7247");if(t==="task"){let o=Wi.find(c=>c.id===e);if(!o)return"\u6CA1\u6709\u8FD9\u9879\u59D4\u6258";let h=n[o.period];return h.claims.includes(e)?"\u5956\u52B1\u5DF2\u9886\u53D6":h[o.stat]<o.target?"\u8FD8\u672A\u8FBE\u6210":(h.claims.push(e),n.balance+=o.coins,yi(n,o.fragment),"\u83B7\u5F97 "+o.coins+" \u91D1\u5E01\u548C"+ys(o.fragment))}if(t==="draw"||t==="drawPaid"){let o=t==="drawPaid";if(o!==(n.lastDraw===r))return o?"\u5148\u7528\u514D\u8D39\u6B21\u6570":"\u4ECA\u5929\u5DF2\u7ECF\u8F6C\u8FC7\u4E86";if(o&&n.paidSpins>=cr)return"\u4ECA\u65E5\u6B21\u6570\u5DF2\u7528\u5B8C";if(o&&n.balance<vs)return"\u91D1\u5E01\u4E0D\u8DB3";let h=s()*100,c=Vi.findIndex(u=>(h-=u.percent)<0);if(c<0)return"\u8BF7\u91CD\u8BD5";let l=Vi[c];return o&&(n.balance-=vs),n.lastDraw=r,n.paidSpins=o?n.paidSpins+1:0,n.lastPrize={index:c,day:r,paid:o,coins:typeof l.reward=="number"?l.reward:0,id:typeof l.reward=="string"?l.reward:""},n.recentDraws=[n.lastPrize,...n.recentDraws].slice(0,12),yi(n,l.reward),"\u83B7\u5F97 "+l.name}if(t==="learn"){let o=Qn.find(h=>h.id===e);return!o||!ar(n,o)?"\u5148\u70B9\u4EAE\u76F8\u90BB\u7684\u524D\u7F6E\u661F\u70B9":n.talents[e]>=o.max?"\u5DF2\u5347\u6EE1":rr(n)?(n.talents[e]=(n.talents[e]||0)+1,o.name+" \xB7 "+n.talents[e]+" \u7EA7"):"\u5347\u7EA7\u540E\u83B7\u5F97\u5929\u8D4B\u70B9\uFF0C\u6216\u514D\u8D39\u91CD\u7F6E"}if(t==="reset")return n.talents={},"\u5929\u8D4B\u70B9\u5DF2\u5168\u90E8\u8FD4\u8FD8";if(t==="socket"||t==="forge"){let o=tn.find(l=>Vn.some((u,f)=>zn(l,f)===e));if(!o||!n.fragments[e])return"\u8FD8\u6CA1\u6709\u8FD9\u679A\u788E\u7247";let h=n.sockets.includes(e);if(t==="forge"){let l=Number(e.split("-")[1]);if(l>=Vn.length-1)return"\u5DF2\u7ECF\u662F\u6700\u9AD8\u9636";if(n.fragments[e]<3)return"\u9700\u8981 3 \u679A\u540C\u540D\u540C\u9636\u788E\u7247";n.fragments[e]-=3;let u=zn(o,l+1);return yi(n,u),h&&(n.sockets[n.sockets.indexOf(e)]=u),"\u5408\u6210 "+ys(u)+(h?" \xB7 \u5DF2\u6362\u88C5":"")}if(h)return n.sockets=n.sockets.filter(l=>l!==e),"\u5DF2\u5378\u4E0B "+ys(e);let c=n.sockets.filter(l=>!l.startsWith(o.id+"-"));return c.length>=3?"\u5DF2\u9576\u6EE1\u4E09\u79CD\u7B26\u6587\uFF0C\u8BF7\u5148\u5378\u4E0B\u4E00\u679A":(n.sockets=[...c,e],"\u5DF2\u9576\u5D4C "+ys(e))}let a=Fc(e);return a?t==="purchase"?en(n,e,i)?"\u5DF2\u7ECF\u62E5\u6709":n.balance<a.price?"\u91D1\u5E01\u4E0D\u8DB3":(n.balance-=a.price,a.slot==="\u788E\u7247"?yi(n,zn(a,0),2):(n.owned.includes(e)||n.owned.push(e),a.days&&(n.expires[e]=i+a.days*zh)),"\u5DF2\u8D2D\u5165 "+a.name):a.slot==="\u788E\u7247"||!en(n,e,i)?"\u8BF7\u5148\u83B7\u53D6\u8BE5\u7269\u54C1":t==="equip"?(n.equipped[a.slot]=e,"\u5DF2\u88C5\u5907 "+a.name):t==="unequip"&&n.equipped[a.slot]===e?(delete n.equipped[a.slot],"\u5DF2\u5378\u4E0B "+a.name):"\u5F53\u524D\u65E0\u6CD5\u4F7F\u7528":"\u672A\u627E\u5230\u7269\u54C1"}function qh(n,t,e,i){return n.practice?null:!(e&16)&&!n.clearedGaps?[16,"\u542C\u5230\u53CC\u94C3\uFF0C\u70B9\u8D77\u8DF3",!!t.jump]:!(e&1)&&n.d<165?[1,i?"\u5DE6\u53F3\u503E\u659C\u907F\u6676":"\u5DE6\u53F3\u62D6\u52A8\u907F\u6676",Math.abs(t.steer)>.15]:!(e&32)&&n.d>150&&n.d<225?[32,"\u70B9\u5C0F\u5706\u5370\u65BD\u6280\u80FD",!!t.skill]:!(e&8)&&n.route.difficulty&&n.d>225&&n.d<275?[8,"\u4E0B\u6ED1\u51CF\u901F\u7A7F\u91D1\u95E8",n.braking]:!(e&2)&&n.d>280?[2,"\u4E0A\u6ED1\u52A0\u901F\uFF0C\u677E\u624B\u56DE\u80FD",Math.abs(t.throttle)>.18]:!(e&4)&&n.d>330?[4,"\u8FDE\u6536\u516D\u661F\uFF0C\u501F\u98CE\u63D0\u901F",n.streak>=6]:null}var Xh=[{id:"durable",label:"\u751F\u547D 350"},{id:"recharge",label:"\u56DE\u80FD 60"},{id:"quick",label:"\u51B7\u5374 1 \u79D2"}];function Yh(n){let t=n.wallet;t.xp=_s(40),t.balance=9999,t.owned=Hi.filter(e=>e.slot!=="\u788E\u7247").map(e=>e.id);for(let e of Hi)if(e.days&&(t.expires[e.id]=Date.now()+e.days*864e5),e.slot==="\u788E\u7247")for(let i=0;i<5;i++)t.fragments[e.id+"-"+i]=9;n.completed=["snowline","cloudpass","wavecrest","dream"]}function Jh(n,t){if(!t)return n;let e=be.find(i=>i.id===n.hero);return{...n,health:t.durable?350:n.health,recharge:t.recharge?60:n.recharge,cooldown:t.quick?Math.min(.86,1-1/e.cd):n.cooldown}}var kc=[["music","\u97F3\u4E50"],["sound","\u97F3\u6548"],["motion","\u89E6\u611F"],["reduced","\u51CF\u5F31\u52A8\u6001"],["leftHand","\u5DE6\u624B\u64CD\u4F5C"],["tilt","\u4F53\u611F"],["sensitivity","\u8F6C\u5411"],["tint","\u8272\u8C03"]],Zh={sensitivity:[.75,1,1.3],tint:["gold","sea","rose"]},Tp={sensitivity:["\u67D4\u548C","\u6807\u51C6","\u7075\u654F"],tint:["\u938F\u91D1","\u6D77\u84DD","\u6A31\u7C89"]};function $h(n,t){let e=Zh[t],i=n[t];return kc.find(r=>r[0]===t)[1]+" \xB7 "+(e?Tp[t][e.indexOf(i)]:i?"\u5F00":"\u5173")}function Kh(n,t){let e=Zh[t];n[t]=e?e[(e.indexOf(n[t])+1)%e.length]:!n[t]}var jh="\u770B\u5B8C\u89C6\u9891\u53EF\u5F97 20 \u91D1\u5E01\u548C\u9752\u6CC9\u788E\u7247 \xD71\uFF0C\u6BCF\u65E5\u6700\u591A 3 \u6B21\u3002";function Qh({port:n,trip:t,prefs:e,save:i,current:s,visible:r,dev:a}){let o=!1,h=0,c=!1,l;function u(x){if(a||o||c||!n()?.available||!x?.gain||x.claimed||x.practice||x.race||x.outstanding||x.confirming)return!1;let p=t.club,g=p?.wallet??e.wallet,_=p?.now()??Date.now();return x.gain.bonusUntil&&_+6e4>=x.gain.bonusUntil?!1:!p?.pending&&(!p||!!x.attempt&&Number.isFinite(x.gain.bonusUntil))&&(g.bonusDay!==ti(_)||g.bonusCount<3)}function f(){r()&&l?.()}function d(){++h,c&&n()?.cancel?.(),l?.()}async function m(x){if(!u(x)||!r()||s()!==x)return"";let p=++h,g=t.club,_=()=>p===h&&!o&&s()===x&&g===t.club;c=!0;try{let b=await n().offer({id:"skybound-supplies",reward:{coins:20,fragment:"spring-0"}});if(!_()||(r()||await new Promise(v=>{l=v,f()}),!_()||!r()))return"";if(b?.status!=="completed")return b?.status==="dismissed"?"\u672A\u770B\u5B8C\uFF0C\u672A\u9886\u53D6\u8865\u7ED9":"\u6682\u65F6\u6CA1\u6709\u53EF\u7528\u89C6\u9891";if(x.claimed=!0,g)return await g.order("bonus",x.attempt.runId);let M=Hh(e.wallet,Date.now());return await i()?M:M+" \xB7 \u4EC5\u672C\u6B21\u6709\u6548"}catch(b){return x.claimed?g?.pending?"\u8865\u7ED9\u56DE\u6267\u5F85\u6838\u5BF9\uFF0C\u8BF7\u5728\u7ADE\u9010\u9875\u5237\u65B0":b.message||"\u672C\u6B21\u8865\u7ED9\u672A\u80FD\u5230\u8D26":"\u89C6\u9891\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"}finally{c=!1,l=void 0}}return{available:u,watch:m,cancel:d,show:f,get busy(){return c},dispose(){o=!0,d(),n()?.dispose?.()}}}(()=>{let n=globalThis;if(n.__createCompetitionIdentity)return;let t=new WeakMap,e={wechat:"wx",bilibili:"bl",douyin:"tt",kuaishou:"ks",taptap:"tap"},i=r=>Object.assign(new Error(r),{code:r}),s=r=>r?.userId||r?.playerId||null;n.__createCompetitionIdentity=({config:r,sdk:a,storage:o,request:h})=>{let c=Object.hasOwn(e,r.platform)?r.platform:"h5",l=r.platform&&!["h5","web-preview",...Object.keys(e)].includes(r.platform),u=(r.apiUrl||"/api/competition/v1").replace(/\/$/,""),f=u;try{f=new n.URL(u,n.location?.href).href.replace(/\/$/,"")}catch{}let d=`${f}|${c}|${r.appId||""}|${r.game||""}`,m=`competition-session-v3:${encodeURIComponent(d)}`,x=o||n,p=t.get(x);if(p||t.set(x,p=new Map),p.has(d))return p.get(d);let g=null,_,b=!1,M=!1,v=0,y,T,E=(z,X)=>z?.sessionId&&z.sessionId===X?.sessionId&&s(z)===s(X),w=z=>["guest","platform"].includes(z?.identityKind)&&z.game===r.game&&/^[a-f0-9-]{36}$/.test(z.sessionId||"")&&!!s(z)&&/^[a-f0-9]{64}$/.test(z.token||"")&&/^[a-f0-9]{64}$/.test(z.refreshToken||"")&&Number.isFinite(z.expiresAt)&&Number.isFinite(z.refreshExpiresAt),S=(z,X=0)=>w(z)&&z.expiresAt>Date.now()+X,C=()=>a?a.getStorageSync(m):o?.getItem(m),P=z=>a?a.setStorageSync(m,z):o?.setItem(m,z);n.addEventListener?.("storage",z=>{(z.key===m||z.key===null)&&(b=!1,M=!1)});function L(){if(M||!o&&!a)return{credential:g,revision:v};try{let z=C()||null;if(!b||z!==_){b=!0,_=z;let X;try{X=JSON.parse(z||"null")}catch{X=null}(X?.apiAuthority!==d||!w(X))&&(X=null),!E(g,X)&&(g||X)&&v++,g=X}}catch{}return{credential:g,revision:v}}function U(z,X=!1){let rt=_;if(!E(g,z)&&(g||z)&&v++,g=z?{...z,apiAuthority:d}:null,_=g?JSON.stringify(g):null,b=!0,o?.compareAndSet&&!X){let j=g;M=!0;let at=o.compareAndSet(m,rt,_).then(yt=>{if(!yt)throw i("SESSION_CHANGED");return g===j&&(M=!1),j}).catch(yt=>{throw g===j&&(M=!1,b=!1,L()),yt});return T=at,at.finally(()=>{T===at&&(T=void 0)}).catch(()=>{}),at}try{X||P(_||""),M=!o&&!a}catch{M=!0}return g}function O(z){let X=z();return y=X,X.finally(()=>{y===X&&(y=null)}).catch(()=>{}),X}async function N(z,X,rt=!1){if(o?.refresh&&await o.refresh(),L().revision!==z.revision)throw i("SESSION_CHANGED");if(!S(X))throw i("SESSION_EXPIRED");if(rt&&!E(z.credential,X))throw i("SESSION_CHANGED");if(rt&&g.token!==z.credential.token){if(S(g))return g;throw i("SESSION_CHANGED")}if(rt&&(g.profileUpdatedAt||0)>(X.profileUpdatedAt||0))for(let j of H)X[j]=g[j];if(o?.compareAndSet){let j=L().revision;if(!await o.compareAndSet(m,_,JSON.stringify({...X,apiAuthority:d}))||v!==j)throw i("SESSION_CHANGED");return U(X,!0)}return U(X)}let H=["nickname","name","avatarId","avatarUrl","region","profileSource","profileUpdatedAt","avatarPolicy"],k={saved:()=>L().credential,authority:d,storageKey:m,assertCurrent(z){if(!E(L().credential,z))throw i("SESSION_CHANGED")},invalidate(z,X){let rt=L().credential;X?.code==="SESSION_EXPIRED"&&rt?.token===z?.token&&U({...rt,expiresAt:0})},acceptProfile(z,X){let rt=L().credential;if(k.assertCurrent(X),s(z)!==s(rt)||z.game!==r.game)throw i("SESSION_CHANGED");if((z.profileUpdatedAt||0)<(rt.profileUpdatedAt||0))return rt;let j={...rt};for(let at of H)at in z&&(j[at]=z[at]);return U(j)},async current(z){if(T&&await T,o?.flush&&!o.compareAndSet&&await o.flush(),o?.refresh&&await o.refresh(),l||c!=="h5"&&!a?.request)return Promise.reject(i("PLATFORM_LOGIN_UNAVAILABLE"));let X=L(),rt=X.credential;return z&&!E(rt,z)?Promise.reject(i("SESSION_CHANGED")):y||(S(rt,6e4)?Promise.resolve(rt):O(async()=>{try{let j=rt?.refreshToken?await h("/sessions/refresh",{refreshToken:rt.refreshToken},null):await h("/sessions/guest",{game:r.game},null);return N(X,j,!!rt?.refreshToken)}catch(j){let at=L();if(at.revision===X.revision&&at.credential?.token!==rt?.token&&S(at.credential))return at.credential;throw j.code==="REFRESH_EXPIRED"&&at.revision===X.revision&&U(null),j}}))},async logout(){let z=L().credential,X=U(null);v++,y=null,await X,o?.flush&&!o.compareAndSet&&await o.flush(),z&&await h("/sessions/logout",{},z)},async forOwner(z){k.assertCurrent(z);let X=await k.current(z);return k.assertCurrent(z),X},upgrade:async()=>{throw i("IDENTITY_UPGRADE_NOT_ALLOWED")},canSyncProfile:()=>!!(a?.getSetting&&a?.getUserInfo),async syncProfile(z){if(!k.canSyncProfile())throw i("PLATFORM_PROFILE_UNAVAILABLE");let X=await k.current();if(z&&s(X)!==z)throw i("SESSION_CHANGED");if(X.identityKind!=="platform")throw i("PLATFORM_PROFILE_UNAVAILABLE");let rt=L();if(rt.credential?.token!==X.token||s(rt.credential)!==s(X))throw i("SESSION_CHANGED");let j=(ut,Ct)=>{let Y;return new Promise((nt,F)=>{Y=setTimeout(()=>F(i("PLATFORM_PROFILE_UNAVAILABLE")),8e3),a[ut]({...Ct,success:R=>{clearTimeout(Y),nt(R)},fail:()=>{clearTimeout(Y),F(i("PLATFORM_PROFILE_UNAVAILABLE"))}})}).finally(()=>clearTimeout(Y))};if((await j("getSetting",{}))?.authSetting?.["scope.userInfo"]!==!0)throw i("PLATFORM_PROFILE_NOT_AUTHORIZED");let{userInfo:yt}=await j("getUserInfo",{withCredentials:!1});if(!yt||typeof yt.nickName!="string")throw i("PLATFORM_PROFILE_UNAVAILABLE");if(L().revision!==rt.revision)throw i("SESSION_CHANGED");let vt={};typeof yt.country=="string"&&yt.country.trim()&&(vt.country=yt.country),typeof yt.province=="string"&&yt.province.trim()&&(vt.province=yt.province);let J="";try{let ut=new n.URL(yt.avatarUrl);ut.protocol==="https:"&&!ut.username&&!ut.password&&!ut.port&&!ut.hash&&X.avatarPolicy?.origins?.includes(ut.origin)&&![...ut.searchParams.keys()].some(Ct=>/token|secret|password|credential|session/i.test(Ct))&&(J=ut.href)}catch{}let it=await h("/me",{nickname:yt.nickName,avatarUrl:J,region:Object.keys(vt).length?vt:null,source:"user-authorized"},X);if(L().revision!==rt.revision)throw i("SESSION_CHANGED");return await k.acceptProfile(it,X),it}};return p.set(d,k),k}})();globalThis.__installCompetition=(n,t)=>{let e=globalThis,i=n||e.__COMPETITION_CONFIG__||{};if(e.__competition){if(e.__competition.config?.game!==i.game||e.__competition.config?.apiUrl!==i.apiUrl||["platform","appId","identityProvider"].some(v=>e.__competition.config?.[v]!==i[v]))throw Object.assign(new Error("IDENTITY_SCOPE_MISMATCH"),{code:"IDENTITY_SCOPE_MISMATCH"});return}let s={wechat:"wx",bilibili:"bl",douyin:"tt",kuaishou:"ks",taptap:"tap"},r=Object.hasOwn(s,i.platform),a=r?t||e[s[i.platform]]:null;if(r&&!a)throw new Error(`\u7F3A\u5C11 ${i.platform} \u539F\u751F SDK\uFF0C\u65E0\u6CD5\u542F\u52A8\u597D\u53CB\u6311\u6218\u3002`);let o=(i.apiUrl||"/api/competition/v1").replace(/\/$/,""),h=new WeakMap,c=(v,y=!1)=>{try{let T=new e.URL(v,e.location?.href);return["http:","https:"].includes(T.protocol)?y?T.origin:T.origin+T.pathname:"\u4E0D\u53EF\u7528"}catch{return"\u4E0D\u53EF\u7528"}},l=(v,y,T,E,w)=>(h.set(v,Object.freeze({pageOrigin:c(e.location?.href,!0),apiBase:c(o),stage:(T.startsWith("/sessions/")?"session_":"request_")+y,method:["GET","POST","OPTIONS"].includes(E)?E:"OTHER",headerNames:Object.freeze(["content-type",...Object.hasOwn(w,"authorization")||Object.hasOwn(w,"Authorization")?["authorization"]:[]])})),v),u={"cops-robbers":{version:"roles-initiative-duel-v2",modes:["escape","survival"]},"cops-robbers-realtime":{version:"street-roles-initiative-v3",modes:["classic","escape"]}},f=new Set;function d(v,y,T=!1){let E=u[v];if(E){if(y.version!==E.version||!Array.isArray(y.roles)||!["pursuer","runner"].every(w=>y.roles.includes(w))||T&&!E.modes.every(w=>y.modes?.some(S=>S.id===w))){f.delete(v);let w=new Error("\u597D\u53CB\u670D\u52A1\u6B63\u5728\u66F4\u65B0\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\uFF0C\u5355\u673A\u4ECD\u53EF\u73A9\u3002");throw w.code="RULE_VERSION_CHANGED",w}T&&f.add(v)}}let m,x;try{x=a||e.localStorage}catch{}let p={LOGIN_REQUIRED:"\u8054\u7F51\u8EAB\u4EFD\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",IDENTITY_EXPIRED:"\u6B64\u5165\u53E3\u7684\u8EAB\u4EFD\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u3002",IDENTITY_SCOPE_MISMATCH:"\u6B64\u51ED\u8BC1\u4EC5\u7528\u4E8E\u5BF9\u5E94\u6E38\u620F\uFF0C\u8BF7\u4ECE\u539F\u5165\u53E3\u8FDB\u5165\u3002",IDENTITY_MODE_UNSUPPORTED:"\u8054\u7F51\u670D\u52A1\u6B63\u5728\u66F4\u65B0\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",SESSION_EXPIRED:"\u8FDE\u63A5\u51ED\u8BC1\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u8BD5\u4EE5\u81EA\u52A8\u7EED\u671F\u3002",REFRESH_EXPIRED:"\u672C\u673A\u8EAB\u4EFD\u5DF2\u5931\u6548\uFF0C\u518D\u6B21\u8FDB\u5165\u8054\u7F51\u529F\u80FD\u4F1A\u5EFA\u7ACB\u65B0\u8EAB\u4EFD\u3002",SESSION_CHANGED:"\u73A9\u5BB6\u8EAB\u4EFD\u5DF2\u53D8\u5316\uFF0C\u8BF7\u8FD4\u56DE\u4E3B\u9875\u91CD\u65B0\u8FDB\u5165\u3002",IDENTITY_MIGRATION_REQUIRED:"\u68C0\u6D4B\u5230\u65E7\u8D26\u53F7\uFF0C\u8BF7\u4ECE\u539F\u670D\u52A1\u5165\u53E3\u6062\u590D\uFF1B\u4E0D\u4F1A\u81EA\u52A8\u6362\u53F7\u6216\u8F6C\u79FB\u6210\u7EE9\u3002",IDENTITY_ALREADY_BOUND:"\u6B64\u5E73\u53F0\u8D26\u53F7\u5DF2\u6709\u8EAB\u4EFD\uFF0C\u65E0\u6CD5\u81EA\u52A8\u5408\u5E76\u6E38\u5BA2\u6210\u7EE9\u3002",IDENTITY_UPGRADE_NOT_ALLOWED:"\u5F53\u524D\u8D26\u53F7\u4E0D\u80FD\u81EA\u52A8\u7ED1\u5B9A\u53E6\u4E00\u4E2A\u5E73\u53F0\u8EAB\u4EFD\u3002",PLATFORM_PROFILE_UNAVAILABLE:"\u5E73\u53F0\u8D44\u6599\u6682\u4E0D\u53EF\u7528\uFF0C\u73B0\u6709\u5934\u50CF\u6635\u79F0\u7EE7\u7EED\u4F7F\u7528\u3002",PLATFORM_PROFILE_NOT_AUTHORIZED:"\u5C1A\u672A\u6388\u6743\u5E73\u53F0\u8D44\u6599\uFF0C\u73B0\u6709\u5934\u50CF\u6635\u79F0\u7EE7\u7EED\u4F7F\u7528\u3002",PLATFORM_NOT_CONFIGURED:"\u6B64\u6E38\u620F\u7684\u5E73\u53F0\u767B\u5F55\u5C1A\u672A\u914D\u7F6E\u3002",PLATFORM_LOGIN_FAILED:"\u5E73\u53F0\u767B\u5F55\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u3002",PLATFORM_LOGIN_UNAVAILABLE:"\u6B64\u5E73\u53F0\u7684\u597D\u53CB\u6311\u6218\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002",ROOM_FULL:"\u623F\u95F4\u5DF2\u6EE1\u3002",INVITATION_EXPIRED:"\u9080\u8BF7\u5DF2\u8FC7\u671F\u6216\u6BD4\u8D5B\u5DF2\u5F00\u59CB\u3002",INVITATION_NOT_FOUND:"\u627E\u4E0D\u5230\u8FD9\u4E2A\u9080\u8BF7\uFF0C\u8BF7\u6838\u5BF9\u623F\u95F4\u7801\u3002",NOT_A_MEMBER:"\u4F60\u4E0D\u662F\u6B64\u623F\u95F4\u7684\u53C2\u8D5B\u8005\u3002",MATCH_CLOSED:"\u672C\u5C40\u5DF2\u7ED3\u675F\u3002",ILLEGAL_ACTION:"\u6B64\u64CD\u4F5C\u4E0D\u7B26\u5408\u5F53\u524D\u89C4\u5219\uFF0C\u8BF7\u5237\u65B0\u5C40\u9762\u3002",SEQUENCE_CONFLICT:"\u64CD\u4F5C\u987A\u5E8F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u8BD5\u3002",WRONG_GAME:"\u8FD9\u4E2A\u623F\u95F4\u5C5E\u4E8E\u53E6\u4E00\u6B3E\u6E38\u620F\uFF0C\u5C1A\u672A\u52A0\u5165\u3002",INVALID_ROLE:"\u8BF7\u9009\u62E9\u672C\u6E38\u620F\u652F\u6301\u7684\u89D2\u8272\u3002",INVALID_MODE:"\u8BF7\u9009\u62E9\u672C\u6E38\u620F\u652F\u6301\u7684\u5BF9\u6218\u6A21\u5F0F\u3002",RULE_VERSION_CHANGED:"\u6E38\u620F\u89C4\u5219\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u9000\u51FA\u65E7\u623F\u95F4\u540E\u91CD\u65B0\u5F00\u5C40\u3002",HOST_ONLY:"\u5F00\u5C40\u987A\u5E8F\u7531\u623F\u4E3B\u8BBE\u7F6E\uFF0C\u53CC\u65B9\u786E\u8BA4\u540E\u51C6\u5907\u3002",INVALID_INPUT:"\u8BF7\u68C0\u67E5\u8F93\u5165\uFF1B\u6635\u79F0\u4E3A 2\u201316 \u4E2A\u4E2D\u82F1\u6587\u5B57\u3001\u6570\u5B57\u3001\u7A7A\u683C\u6216 \xB7 _ -\u3002",RATE_LIMITED:"\u64CD\u4F5C\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",SERVICE_UNAVAILABLE:"\u5168\u7AD9\u670D\u52A1\u6682\u4E0D\u53EF\u7528\uFF0C\u5F53\u524D\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\u3002"};async function g(v,y={},T=m?.saved()){let E={"content-type":"application/json",...y.headers||{}};T?.token&&(E.authorization=`Bearer ${T.token}`);let w=y.method||(y.body?"POST":"GET"),S,C,P="transport";try{if(a){let L=await new Promise((U,O)=>a.request({url:o+v,method:w,header:E,data:typeof y.body=="string"?JSON.parse(y.body):y.body,timeout:8e3,success:U,fail:O}));S=L.statusCode,C=L.data}else{let L=await fetch(o+v,{...y,method:w,headers:E,credentials:"omit",redirect:"error",signal:AbortSignal.timeout(8e3)});S=L.status,P="response",C=await L.json()}}catch{let L=new Error("\u7F51\u7EDC\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u8BD5\uFF1B\u6210\u7EE9\u5C1A\u672A\u5F97\u5230\u670D\u52A1\u7AEF\u786E\u8BA4\u3002");throw L.code="SERVICE_UNAVAILABLE",l(L,P,v,w,E)}if(S<200||S>=300){let L=new Error(p[C?.error]||`\u670D\u52A1\u672A\u63A5\u53D7\u8BF7\u6C42 (${S})`);throw L.code=C?.error,l(L,"http",v,w,E)}return C}m=e.__createCompetitionIdentity({config:i,sdk:a,storage:x,request:(v,y,T)=>g(v,y===void 0?{}:{body:JSON.stringify(y)},T)});let _=v=>{throw p[v.code]&&(v.message=p[v.code]),v},b=()=>m.current().catch(_),M=new Map;e.__competition={identityMode:"persistent",roomStorage:null,async logout(){M.clear(),f.clear();try{x?.removeItem?.(`competition-room:${i.game}`)}catch{}await m.logout()},connectionInfo:v=>h.get(v)||null,session:b,upgrade:v=>m.upgrade(v).catch(_),canSyncProfile:()=>m.canSyncProfile(),syncProfile:v=>m.syncProfile(v).catch(_),get avatarPolicy(){return m.saved()?.avatarPolicy},async request(v,y,T){let E=await b(),w=O=>{if(m.assertCurrent(O),!T)return;let N=m.saved();if((O.userId||O.playerId)!==T||(N?.userId||N?.playerId)!==T||N.token!==O.token){let H=new Error(p.SESSION_CHANGED);throw H.code="SESSION_CHANGED",H}};w(E);let S=v.match(/^\/rooms\/([A-F0-9]{12})(?:\/|$)/)?.[1],C=S&&M.has(S)?await m.forOwner(M.get(S)):E,P=v.startsWith("/rooms")&&!v.endsWith("/leave"),L=i.game||(y?.body?JSON.parse(y.body).game:void 0);if(P&&u[L]&&!f.has(L)){let O=await g("/boards/"+L,{},C).catch(N=>{throw m.invalidate(C,N),N});w(C),d(L,O,!0)}w(C);let U=await g(v,y,C).catch(O=>{if(m.invalidate(C,O),v.endsWith("/leave")&&O.code==="RULE_VERSION_CHANGED")return{obsolete:!0};throw O});if(w(C),v.startsWith("/boards/")&&d(v.slice(8),U,!0),P&&d(U.game,U),U.code&&Array.isArray(U.players))for(M.set(U.code,C);M.size>8;)M.delete(M.keys().next().value);if(S&&v.endsWith("/leave")&&M.delete(S),v==="/me"&&U.userId){let O=await m.acceptProfile(U,C);for(let N of["nickname","name","avatarUrl","region","profileSource","profileUpdatedAt"])U[N]=O[N]}return U},config:i}};var tu={wechat:"wx",bilibili:"bl",douyin:"tt",kuaishou:"ks",taptap:"tap"},oe=(n,t="\u6392\u884C\u699C\u6682\u4E0D\u53EF\u7528\uFF0C\u672C\u5730\u6311\u6218\u4ECD\u53EF\u7EE7\u7EED\u3002")=>Object.assign(new Error(t),{code:n});function eu({gameId:n,ruleVersion:t,storage:e,onRequest:i}){if(!/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/.test(n))throw oe("INVALID_GAME");let s={...globalThis.__COMPETITION_CONFIG__,game:n};if(globalThis.__COMPETITION_CONFIG__?.game&&globalThis.__COMPETITION_CONFIG__.game!==n)throw oe("IDENTITY_SCOPE_MISMATCH");let r=globalThis[tu[s.platform]],a=(s.apiUrl||"/api/competition/v1").replace(/\/$/,""),o="/games/"+encodeURIComponent(n),h=new Map,c=new Map,l=new Map,u=new Map,f,d=e;if(!d&&n==="night-overwatch"&&!Object.hasOwn(tu,s.platform)&&(d=globalThis.__nightStorage,!d))throw oe("STORAGE_UNAVAILABLE","Night storage is not initialized");if(!d)try{d=r||globalThis.localStorage}catch{}let m=globalThis.__createCompetitionIdentity({config:s,sdk:r,storage:d,request:x});async function x(E,w,S){let C={"content-type":"application/json"};if(n==="night-overwatch"&&s.release?.buildId){if(typeof s.release.buildId!="string"||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(s.release.buildId))throw oe("INVALID_BUILD");C["X-Game-Build"]=s.release.buildId}S?.token&&(C.authorization="Bearer "+S.token);let P;try{if(r){let L=await new Promise((U,O)=>r.request({url:a+E,method:w===void 0?"GET":"POST",header:C,data:w,timeout:8e3,success:U,fail:O}));P={status:L.statusCode,data:L.data}}else{let L=await fetch(a+E,{method:w===void 0?"GET":"POST",headers:C,...w===void 0?{}:{body:JSON.stringify(w)},credentials:"omit",redirect:"error",signal:AbortSignal.timeout(8e3)});P={status:L.status,data:await L.json()}}}catch{throw oe("SERVICE_UNAVAILABLE")}if(P.status<200||P.status>=300)throw oe(P.data?.error||"SERVICE_UNAVAILABLE");return P.data}async function p(E,w,S){S||(S=await m.current()),d?.refresh&&await d.refresh(),m.assertCurrent(S);let C=await x(E,w,S).catch(P=>{throw m.invalidate(S,P),g(E,w===void 0?"GET":"POST",S.playerId,P.code||"SERVICE_UNAVAILABLE"),P});return d?.refresh&&await d.refresh(),m.assertCurrent(S),g(E,w===void 0?"GET":"POST",S.playerId),C}function g(E,w,S,C){if(!(n!=="night-overwatch"||E===o||!i))try{i({path:E,method:w,playerId:S,...C?{error:C}:{}})}catch{}}async function _(E){let w=h.get(E);if(!w)throw oe("SESSION_EXPIRED");return m.forOwner(w)}function b(E,w){if(E)for(c.set(E,{...w});c.size>8;)c.delete(c.keys().next().value)}async function M(E,w,S){let C=l.get(E),P=(u.get(E)||0)+(w==="connect"?1:0);w==="connect"&&u.set(E,P),S!==void 0&&C&&!["connect","spectate"].includes(w)&&(S={...S,leaseId:C});let L=w?"/"+w:C?"?leaseId="+encodeURIComponent(C):"",U=c.has(E)?await m.forOwner(c.get(E)):await m.current(),O=await p(`${o}/rooms/${encodeURIComponent(E)}${L}`,S,U);return O.leaseId&&(u.get(E)||0)===P&&l.set(E,O.leaseId),w==="leave"?(c.delete(E),f=void 0):b(E,U),w==="rematch"&&b(O.rematch,U),O}async function v(E,w){let S=w.switchFrom?.code,C=S&&c.has(S)?await m.forOwner(c.get(S)):E==="/join"&&c.has(w.code)?await m.forOwner(c.get(w.code)):await m.current(),P=await p(o+"/rooms"+E,w,C);return S&&(c.delete(S),l.delete(S),f=void 0),b(P.code,C),P.leaseId&&l.set(P.code,P.leaseId),P}async function y(E,w){let S=await m.current();if(w&&S.playerId!==w)throw oe("IDENTITY_CHANGED");let C=await p(o+"/development/assets",E,S);if((await m.current()).playerId!==S.playerId||C.playerId!==S.playerId)throw oe("IDENTITY_CHANGED");return C}async function T(E,w,S){if(n!=="night-overwatch")throw oe("GAME_UNAVAILABLE");let C=await m.current();if(S&&C.playerId!==S)throw oe("IDENTITY_CHANGED");let P=await p(o+"/chat"+E,w,C);if((await m.current()).playerId!==C.playerId)throw oe("IDENTITY_CHANGED");return P}return{config:s,ruleVersion:t,authority:m.authority,legacyGuestAuthority:m.legacyGuestAuthority,savedOwner(){let E=m.saved();return E?{playerId:E.playerId||E.userId}:null},session:()=>m.current(),logout(){return h.clear(),c.clear(),l.clear(),u.clear(),f=void 0,m.logout()},metadata:()=>p(o),adjustDevelopmentAssets:y,profile:E=>p("/me",E),async updateProfile(E){let w=await m.current(),S=await p("/me",E,w);return await m.acceptProfile(S,w),S},async club(E,w,S){if(!["lobby","friends","messages","presence","wallet","rankings","emotes"].includes(E))throw oe("INVALID_OPERATION");let C=await m.current();if(!S||C.playerId!==S)throw oe("IDENTITY_CHANGED");let P=E==="lobby"?"":"/"+E;if(E==="rankings"&&(P+="?"+Object.entries(w).map(([L,U])=>encodeURIComponent(L)+"="+encodeURIComponent(String(U))).join("&"),w=void 0),E==="emotes"){if(!/^[A-F0-9]{12}$/.test(w?.code))throw oe("INVALID_ROOM");P="/rooms/"+w.code+"/emotes",w=w.message}return p(o+"/club"+P,w,C)},listRooms:()=>p(o+"/rooms"),history:({cursor:E}={})=>p(o+"/history"+(E?"?cursor="+encodeURIComponent(E):"")),createRoom:(E={})=>v("",E),async match(E){let w=f?await m.forOwner(f):await m.current();f={...w};let S=n==="skybound-odyssey"?{mode:E?.mode,version:t,...E?.recover?{recover:!0}:{}}:{},C=await p(o+"/match",S,w);return b(C.code,w),C.leaseId&&l.set(C.code,C.leaseId),C},joinRoom:({code:E,password:w,createdAt:S,switchFrom:C})=>{let P=l.get(C);return C&&!P?Promise.reject(oe("STALE_LEASE")):v("/join",{code:E,...w?{password:w}:{},...S?{createdAt:S}:{},...C?{switchFrom:{code:C,leaseId:P}}:{}})},spectateRoom:({code:E,password:w})=>M(E,"spectate",w?{password:w}:{}),connectRoom:({code:E})=>M(E,"connect",{}),getRoom:({code:E})=>M(E,"",void 0),roomAction({code:E,operation:w,body:S={}}){return["ready","leave","rematch","actions","role","initiative"].includes(w)?M(E,w,S):Promise.reject(oe("INVALID_OPERATION"))},identity:async()=>(await p(o)).identity,async nightPresence(E,w={}){if(n!=="night-overwatch")throw oe("GAME_UNAVAILABLE");let S=await m.current();if(E&&S.playerId!==E)throw oe("IDENTITY_CHANGED");let C=await p(o+"/presence",w,S);if((await m.current()).playerId!==S.playerId)throw oe("IDENTITY_CHANGED");return C},async nightSocial(E,w){if(n!=="night-overwatch")throw oe("GAME_UNAVAILABLE");let S=await m.current();if(w&&S.playerId!==w)throw oe("IDENTITY_CHANGED");let C=await p(o+"/social",E,S);if((await m.current()).playerId!==S.playerId)throw oe("IDENTITY_CHANGED");return C},nightChat:({cursor:E,waitMs:w=0,direct:S=!1,peer:C,before:P}={},L)=>T("?"+Object.entries({...E?{cursor:E}:{},waitMs:String(w),...S?{direct:"1"}:{},...C?{peer:C}:{},...P?{before:P}:{}}).map(([U,O])=>`${encodeURIComponent(U)}=${encodeURIComponent(O)}`).join("&"),void 0,L),sendNightChat:(E,w)=>T("?direct=1",E,w),reportNightChat:(E,w)=>T("/report",E,w),async nightAssets(E){if(n!=="night-overwatch")throw oe("GAME_UNAVAILABLE");let w=await m.current();if(E&&w.playerId!==E)throw oe("IDENTITY_CHANGED");let S=await p(o+"/assets",void 0,w);if(S.playerId!==w.playerId)throw oe("IDENTITY_CHANGED");return S},async nightAssetCommand(E,w){if(n!=="night-overwatch")throw oe("GAME_UNAVAILABLE");if(E.kind==="dev-adjust")return y({requestId:E.requestId,deltas:{coins:E.coinsDelta??0,xp:E.xpDelta??0}},w);let S=await m.current();if(w&&S.playerId!==w)throw oe("IDENTITY_CHANGED");let C=await p(o+"/assets",E,S);if((await m.current()).playerId!==S.playerId||C.playerId!==S.playerId)throw oe("IDENTITY_CHANGED");return C},listBoards:async()=>(await p(o)).boards,leaderboard:({boardId:E,ruleVersion:w})=>p(o+"/leaderboards/"+encodeURIComponent(E)+(w?"?ruleVersion="+encodeURIComponent(w):"")),async startRun({mode:E,levelId:w,requestId:S,playerId:C,offline:P,version:L=t}){if(typeof L!="string"||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(L)||n!=="night-overwatch"&&L!==t)throw oe("RULE_VERSION_CHANGED");let U=await m.current();if(C&&U.playerId!==C)throw oe("IDENTITY_CHANGED");let O=await p(o+"/runs",{board:E,version:L,...w?{levelId:w}:{},...S?{requestId:S}:{},...P?{offline:P}:{}},U);if(O?.version!==L)throw oe("RULE_VERSION_CHANGED");for(h.set(O.id,{...U});h.size>4;)h.delete(h.keys().next().value);return{...O,playerId:U.playerId}},async getRun({runId:E,playerId:w,version:S=t}){if(n!=="night-overwatch"&&S!==t)throw oe("RULE_VERSION_CHANGED");let C=await m.current();if(C.playerId!==w)throw oe("IDENTITY_CHANGED");let P=await p(`${o}/runs/${encodeURIComponent(E)}`,void 0,C);if(P.game!==n||!P.settlement&&P.version!==S&&!(n==="night-overwatch"&&P.status==="finished"))throw oe("RULE_VERSION_CHANGED");return h.set(E,{...C}),P},resumeRun:async({runId:E})=>p(`${o}/runs/${encodeURIComponent(E)}/resume`,{},await _(E)),appendFrames:async({runId:E,seq:w,frames:S})=>p(`${o}/runs/${encodeURIComponent(E)}/actions`,{seq:w,frames:S},await _(E)),finishRun:async({runId:E,seq:w})=>p(`${o}/runs/${encodeURIComponent(E)}/finish`,{seq:w},await _(E)),async cancelRun({runId:E,playerId:w}){let S=w?await m.current():await _(E);if(w&&S.playerId!==w)throw oe("IDENTITY_CHANGED");return p(`${o}/runs/${encodeURIComponent(E)}/cancel`,{},S)},discardRun(E){h.delete(E)}}}var xo=.008333333333333333,ur={board:{name:"\u6ED1\u677F",response:10,lateral:9.5,wind:0},glider:{name:"\u6ED1\u7FD4\u7FFC",response:6.2,lateral:9,wind:.76},surf:{name:"\u51B2\u6D6A\u677F",response:5.5,lateral:9.9,wind:.45}},Re={snow:{name:"\u96EA\u5CAD\u6668\u66E6",vehicle:"board",fog:"#ffebdc",ambient:"#b8c9ff",sun:"#ffdfaf",dust:"#ffffff",x:[0,10,0,-15,-2,7,0],y:[0,-8,-13,-19,-11,-10,0],leaps:[[110,148,3.4],[242,299,7.8],[322,347,1.68]]},bough:{name:"\u4E07\u5E74\u4E4B\u679D",vehicle:"board",fog:"#ffe4b2",ambient:"#bfbeec",sun:"#ffce81",dust:"#ffb641",x:[0,-8,-18,0,13,1,0],y:[0,7,0,-10,-3,6,0],leaps:[[88,125,3],[178,232,5.3],[295,348,8]]},falls:{name:"\u60AC\u7011\u5343\u91CD",vehicle:"glider",fog:"#bcfff2",ambient:"#99e6f2",sun:"#fff5c3",dust:"#bdffff",x:[0,8,14,-5,-17,-6,0],y:[0,-12,-26,-28,-20,-6,0],leaps:[]},cloud:{name:"\u98CE\u66B4\u4E4B\u773C",vehicle:"glider",fog:"#ffeedf",ambient:"#becbff",sun:"#fff2cc",dust:"#ffffed",x:[0,-8,-20,1,19,6,0],y:[0,6,15,2,-11,-6,0],leaps:[]},meadow:{name:"\u539F\u91CE\u6765\u4FE1",vehicle:"board",fog:"#ffefc4",ambient:"#c3d6ee",sun:"#fff0b5",dust:"#fff996",x:[0,9,0,-16,-15,2,0],y:[0,3,-5,-8,-2,3,0],leaps:[[39,81,3.5],[151,195,5.3],[262,309,6.1],[314,351,3.77]]},rail:{name:"\u65E5\u843D\u5217\u8F66",vehicle:"board",fog:"#ffe0bf",ambient:"#acbfe2",sun:"#ffd38f",dust:"#ffdc8c",x:[0,-4,-13,-8,6,7,0],y:[0,-3,0,4,-1,-1,0],leaps:[[48,89,3.1],[153,190,4.7],[245,287,4],[315,350,2.71]]},city:{name:"\u9713\u8679\u5929\u9645",vehicle:"board",fog:"#d3bef2",ambient:"#a1b8ff",sun:"#ffbd97",dust:"#ff92db",x:[0,2,15,8,-10,-7,0],y:[0,2,10,2,-6,-8,0],leaps:[[39,87,5.7],[132,191,8.2],[198,215,1.63],[225,241,1.52],[248,305,8.6],[319,351,3.8]]},tide:{name:"\u6F6E\u6C50\u4E4B\u5DC5",vehicle:"surf",fog:"#ffe6cd",ambient:"#88cbff",sun:"#ffd695",dust:"#abffff",x:[0,-12,-6,11,19,2,0],y:[0,-5,1,6,-1,6,0],leaps:[[63,97,3.4],[174,229,6.2],[272,313,4.7]]},rift:{name:"\u7194\u5FC3\u88C2\u8C37",vehicle:"glider",fog:"#ff8968",ambient:"#da95cd",sun:"#ffb278",dust:"#ff9b39",x:[0,7,22,9,-13,-4,0],y:[0,-10,-16,-10,-16,-9,0],leaps:[]},orbit:{name:"\u661F\u6D77\u5F7C\u5CB8",vehicle:"glider",fog:"#41498d",ambient:"#8d99ef",sun:"#ffd2a4",dust:"#b4e6ff",x:[0,-9,-19,-9,9,5,0],y:[0,9,18,11,8,4,0],leaps:[]}},qi=Object.keys(Re),ze=[{id:"dream",name:"\u65E0\u754C\u4E4B\u65C5",scenes:qi,cover:"snow",unlock:null,difficulty:0},{id:"snowline",name:"\u96EA\u5CAD\u5929\u8DEF",scenes:["snow","bough","falls"],cover:"snow",unlock:null,difficulty:1},{id:"cloudpass",name:"\u7FE0\u7011\u4E91\u8C37",scenes:["falls","cloud","meadow","rail"],cover:"falls",unlock:"snowline",difficulty:2},{id:"wavecrest",name:"\u91D1\u6F6E\u6D77\u57CE",scenes:["rail","city","tide","rift","orbit"],cover:"rail",unlock:"cloudpass",difficulty:3},{id:"endless",name:"\u65E0\u5C3D\u661F\u6D77",scenes:qi,cover:"orbit",unlock:null,difficulty:1}],Bc={snow:[92,198],bough:[66,152],falls:[94,194],cloud:[78,184],meadow:[102,212],rail:[104,214],city:[100,216],tide:[106,148],rift:[74,198],orbit:[98,178]},Ve=n=>ze.find(t=>t.id===n),Xt=(n,t,e)=>Math.min(e,Math.max(t,n)),Mn=(n,t,e)=>n+(t-n)*e;function zt(n,t,e){let i=Xt((e-n)/(t-n),0,1);return i*i*(3-2*i)}function fn(n){let t=n|0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function Ap(n=ze,t=Re){let e=new Set;for(let[i,s]of Object.entries(t)){if(!Object.hasOwn(ur,s.vehicle)||!s.name||!s.leaps)throw Error("Invalid landscape: "+i);let r=Bc[i];if(!r||r.some((a,o)=>!Number.isInteger(a/2)||a<54||a>245||o&&a-r[o-1]<42))throw Error("Unsafe gap: "+i);for(let a of[s.x,s.y])if(a.length!==7||a[0]!==0||a[6]!==0||!a.every(Number.isFinite))throw Error("Bad spline: "+i);for(let[a,o,h]of s.leaps)if(!(0<=a&&a<o&&o<356&&h>0&&h<12))throw Error("Bad jump: "+i)}for(let i of n){if(!i.id||e.has(i.id)||i.unlock!==null&&!e.has(i.unlock))throw Error("Bad unlock: "+i.id);if(!i.scenes.length||![i.cover,...i.scenes].every(s=>Object.hasOwn(t,s)))throw Error("Bad route: "+i.id);if(!Number.isInteger(i.difficulty)||i.difficulty<0||i.difficulty>3)throw Error("Bad difficulty");e.add(i.id)}}Ap();function hr(n,t){let e=Xt(Math.floor(t),0,5),i=t-e,s=n[e],r=n[e+1],a=e===0?0:(r-n[e-1])/2,o=e===5?0:(n[e+2]-s)/2;return((2*(s-r)+a+o)*i+3*(r-s)-2*a-o)*i*i+a*i+s}function un(n,t){let e=n.route.scenes;return t<=0?e[0]:t<e.length?e[t]:n.route.id!=="endless"?e[e.length-1]:e[t%e.length]}function ye(n,t){let e=Math.floor(t/336),i=t-e*336,s=un(n,e),r=Re[s],a=6*i/336,o=n.route.id==="endless"&&Math.floor(e/qi.length)%2?-1:1,h=hr(r.x,a)*o,c=hr(r.y,a),l=Xt((hr(r.x,Math.min(6,a+.37))+hr(r.x,Math.max(0,a-.37))-2*hr(r.x,a))*o*.014,-.125,.125)*zt(0,24,i)*zt(336,312,i);return{x:h,y:c,bank:l,n:e,s:i,key:s}}function ei(n,t){let e=Math.floor(t/336);for(let i=Math.max(e-1,0);i<=e;i++)for(let[s,r,a]of Re[un(n,i)].leaps){let o=(t-i*336-s)/(r-s);if(o>=0&&o<=1)return 4*a*o*(1-o)}return 0}var zc=n=>zt(92,134,n)*zt(237,197,n);function yo(n,t){let e=Math.max(0,Math.floor(t/336)),i=t-e*336,s=o=>+(Re[un(n,o)].vehicle==="glider"),r=i<336/2?e:e+1,a=Mn(s(r-1),s(r),zt(-25,18,t-r*336));return un(n,e)==="cloud"?a*(1-zc(i)):a}var ni="skybound-odyssey";function vo({game:n,room:t,route:e}={}){return n!==ni||!!t==!!e?null:typeof t=="string"&&/^[0-9A-F]{12}$/.test(t)?{room:t}:ze.some(i=>i.id===e)?{route:e}:null}function nu(n){if(n.length>2048)return null;let t=new URLSearchParams(n);return t.getAll("game").length!==1||t.getAll("room").length+t.getAll("route").length!==1?null:vo(Object.fromEntries(t))}function iu(n){let t=vo({...n,game:ni});if(!t)throw Error("\u65E0\u6CD5\u5206\u4EAB\u8FD9\u6B21\u9080\u8BF7");return"game="+ni+(t.room?"&room="+t.room:"&route="+t.route)}function qc(n,t){let e=un(n,t),i=Re[e].vehicle==="glider",s=fn(n.seed^Math.imul(t+5,9388753));return Bc[e].map((r,a)=>({type:"gap",thermal:i,d:t*336+r+(t&&e!=="tide"?2*Math.floor(s()*3)-2:0),x:0,width:(t>2||n.route.difficulty>=2?10:8)+(a&&t>5?2:0)}))}function Ms(n,t){let e=t*336,i=fn(n.seed^Math.imul(t+1,2654435761)),s=i()<.5?-1:1,r=[0,s*2.4,s*(-2.4-i()*.9),s*(2.2+i()*.9),s*(-1.7-i()),s*1.2,0],a=[0,66,127,183,234,274,336],o=u=>{let f=a.findIndex(m=>m>=u);if(f<=0)return 0;let d=(u-a[f-1])/(a[f]-a[f-1]);return Mn(r[f-1],r[f],d*d*(3-2*d))},h=qc(n,t),c=n.route.difficulty>0,l=c?Math.min(3,t+(n.route.id==="snowline"?0:1)):0;for(let u=32;u<307;u+=12)c&&Math.abs(u-274)<18||h.push({type:"star",x:o(u),d:e+u,r:1.35});for(let u of[127,234]){let f=o(u)-Math.sign(o(u))*(2.52+i()*.4),d=t+n.route.difficulty>=2&&u===127?"spire":u===234&&t>=3?"meteor":"shard";h.push({type:d,x:f,d:e+u,r:1.18+l*.055})}return c?h.push({type:"gate",x:o(274),d:e+274,r:2.1}):h.push({type:"ring",x:o(274),d:e+274,r:2.05}),h.sort((u,f)=>u.d-f.d)}function Xi(n,t,{watch:e=!1,practice:i=!1,scene:s=0,stats:r=Pn()}={}){let a=Ve(n);if(!a)throw Error("Unknown flight");if(!Number.isInteger(s)||s<0||s>=a.scenes.length||s>0&&(!i||n!=="dream"))throw Error("Invalid practice start");let o=s?{...a,scenes:a.scenes.slice(s)}:a,h={route:o,scene:s,seed:t>>>0,watch:e,practice:e||i,length:n==="endless"?1/0:o.scenes.length*336,status:"playing",reason:"",time:0,remainder:0,index:0,key:o.scenes[0],x:0,vx:0,d:0,speed:24,braking:!1,edge:0,stats:{...r},health:r.health,energy:r.energy,angel:r.angel,revived:!1,tick:0,air:0,airDuration:1,jumpPeak:0,phase:0,ward:0,buffer:0,cooldown:0,landedAt:-120,jumps:0,skills:0,clearedGaps:0,hurt:0,rest:0,sapped:!1,falling:!1,boost:0,hit:0,stars:0,streak:0,bestStreak:0,points:0,rings:0,dodges:0,items:[],events:[],settled:!1};return h.items=Ms(h,0),h.length>336&&h.items.push(...Ms(h,1)),h}var vi=n=>Math.floor(n.d)+n.points;function Ne(n,t,e){n.events.push({type:t,value:e,x:n.x,d:n.d,time:n.time})}function ru(n){n.watch&&(n.watch=!1,Ne(n,"takeover"))}function ou(n,t=n.d){return n.items.find(e=>e.type==="gate"&&!e.passed&&e.d-t<68&&e.d>=t)}function au(n){return n.items.find(t=>t.type==="gap"&&!t.passed)}var cu=.11,bs=26,Gc=30,Hc=2.35;function lu(n){return!n.phase&&n.air<=cu*Math.min(1,n.speed/bs)}function hu(n,t){let e=n.stats.airTime,i=bs*e,s=Math.max(bs,n.speed),r=ou(n,t.d)?bs:Gc,a=r*e+(s-r)*(1-Math.exp(-Hc*e))/Hc;return(n.braking?i:Math.max(i,a))-t.width-1.5}function uu(n){let t=au(n),e=Math.max(bs,n.speed);if(n.edge>0)return{label:"\u5411\u4E2D\u95F4\u8F6C",urgent:!0};let i=n.items.find(r=>!r.passed&&r.type!=="star"&&r.type!=="ring"&&r.d-n.d<n.speed*1.7+6);if(!i)return null;let s=i.d-n.d;if(i.type==="gap"){if(!lu(n)||s<0)return null;let r=hu(n,i),a=s<=r,o=i.thermal?"\u9006\u98CE":"\u65AD\u5D16",h=n.energy<n.stats.jumpCost,c=1-Xt((s-r)/Math.max(1,n.speed*1.7+6-r),0,1);return{label:h?"\u677E\u624B\u56DE\u80FD \xB7 \u51C6\u5907\u8D77\u8DF3":a?"\u73B0\u5728\u8D77\u8DF3":o+"  "+Math.ceil(s)+" m",urgent:a,jump:!0,progress:c}}return i.type==="gate"?{label:n.speed>25?"\u51CF\u901F\u81F3 90 km/h":"\u5BF9\u51C6\u91D1\u95E8"}:n.ward||n.phase||Math.abs(n.x-i.x)>i.r+.45||i.type==="shard"&&Mo(n)>2.15&&s<3.8||t&&t.d-n.d<e*.85&&i.type!=="spire"?null:{label:i.type==="meteor"?"\u843D\u661F \xB7 \u8FDC\u79BB\u7EA2\u5708":i.type==="spire"?"\u6676\u58C1 \xB7 \u4FA7\u8EAB\u7ED5\u5F00":"\u8D64\u6676 \xB7 \u8F6C\u5411\u6216\u8DF3\u8DC3"}}function Xc(n){let t=n.items.find(o=>o.d>n.d+6&&["star","gate","ring"].includes(o.type)),e=ou(n),i=t?.x??0,s=Xt((i-n.x-n.vx*.072)*.9,-1,1),r=au(n),a=!!r&&r.d-n.d<Math.min(12,Math.max(26,n.speed)*.38)&&r.d>n.d&&!n.air;return{steer:s,jump:a,throttle:e?-1:.2+.32*Math.sin(n.d*.022)}}function Wc(n,t){if(n.streak=n.boost=0,n.health=0,n.angel){n.angel=!1,n.revived=!0,n.hurt=4,n.health=Math.ceil(n.stats.health*.5),n.energy=Math.max(36,n.energy),n.ward=2,n.phase=1,n.edge=n.vx=0,n.x=Xt(n.x,-3,3),Ne(n,"revive","\u5B88\u62A4\u5929\u4F7F \xB7 \u518D\u6B21\u542F\u7A0B");return}n.status="failed",n.reason=t,Ne(n,"fail",t)}function Vc(n,t,e){if(n.hit>0||n.phase>0||n.ward>0)return;let i=n.stats,s=i.armor+(e==="crystal"?i.bracer?.08:0:i.helmet?.1:0),r=Math.round((36+n.route.difficulty*4)*(1-Math.min(.65,s)));n.health=Math.max(0,n.health-r),n.hit=.95,n.hurt=4,n.streak=n.boost=0,n.speed=Math.max(13,n.speed*.56),Ne(n,"hit",t),n.events[n.events.length-1].amount=r,n.health||Wc(n,t+" \xB7 \u751F\u547D\u8017\u5C3D")}function Mo(n){let t=n.air/n.airDuration;return 4*t*(1-t)*n.jumpPeak}function su(n,t=!1){n.air=n.airDuration=n.stats.airTime+(t?.36:0),n.jumpPeak=t?5.4:3.3,n.jumps++,Ne(n,"jump",t)}function Cp(n,t){if(t.skill&&!n.cooldown){let e=be.find(i=>i.id===n.stats.hero);if(n.energy>=e.cost){switch(n.cooldown=e.cd*(1-n.stats.cooldown),n.skills++,n.energy-=e.cost,n.rest=.58,e.id){case"fox":n.phase=1.4,n.boost=1.4;break;case"hare":su(n,!0);break;case"deer":n.health=Math.min(n.stats.health,n.health+32),n.ward=3;break;case"cat":n.phase=2.2;break}Ne(n,"skill",e.skill)}else Ne(n,"tired","\u80FD\u91CF\u4E0D\u8DB3 \xB7 \u677E\u624B\u6062\u590D")}t.jump&&n.air<=cu&&(n.buffer=.13),n.buffer&&!n.air&&(n.buffer=0,n.energy>=n.stats.jumpCost?(n.energy-=n.stats.jumpCost,n.rest=.5,su(n)):Ne(n,"tired","\u80FD\u91CF\u4E0D\u8DB3 \xB7 \u677E\u624B\u6062\u590D"))}function Rp(n,t){let e=Math.abs(t.x-n.x),i=n.stats;if(t.type==="star")e<=t.r+i.magnet||n.phase>0&&i.hero==="cat"?(n.stars++,n.energy=Math.min(i.energy,n.energy+.8+i.starEnergy),n.bestStreak=Math.max(n.bestStreak,++n.streak),n.points+=10+Math.min(n.streak,15)*2,Ne(n,"star",n.streak),n.streak%6===0&&(n.boost=2.05,Ne(n,"rush",n.streak))):n.streak=0;else if(["shard","spire","meteor"].includes(t.type)){let s=t.type==="shard"&&Mo(n)>=2.15;e<t.r&&!s?Vc(n,t.type==="meteor"?"\u88AB\u843D\u661F\u51FB\u4E2D":t.type==="spire"?"\u649E\u4E0A\u4E86\u6676\u58C1":"\u649E\u4E0A\u4E86\u8D64\u6676",t.type==="meteor"?"meteor":"crystal"):e<t.r+1.12&&(n.dodges++,n.points+=75,Ne(n,"skim"))}else t.type==="gate"&&e>t.r?Vc(n,"\u9519\u8FC7\u4E86\u91D1\u95E8","gate"):t.type==="gate"&&n.speed>25?Vc(n,"\u901A\u8FC7\u91D1\u95E8\u65F6\u8D85\u8FC7 90 km/h","gate"):e<=t.r&&(n.points+=120,n.rings++,n.boost=2,n.health=Math.min(i.health,n.health+i.healOnRing),Ne(n,"ring"))}function Ip(n,t){let e=xo;n.watch&&(t=Xc(n));let{steer:i=0,throttle:s=0}=t,r=ur[Re[n.key].vehicle],a=n.stats;n.time=++n.tick*e;for(let p of Pp)n[p]>0&&(n[p]=Math.max(0,n[p]-e));n.air&&(n.air=Math.max(0,n.air-e*Math.min(1,n.speed/bs)),n.air||(n.landedAt=n.tick,Ne(n,"land"))),Cp(n,t),!n.hurt&&n.health<a.health&&(n.health=Math.min(a.health,n.health+e*a.regen)),!n.sapped&&n.energy<1&&(n.sapped=!0),n.energy>=25&&(n.sapped=!1);let o=Xt(s,-1,n.sapped?0:1);if(o>.55)n.energy=Math.max(0,n.energy-e*o*24),n.rest=.35;else if(!n.rest&&!n.air){let p=Math.abs(i)<.12&&Math.abs(s)<.16;n.energy=Math.min(a.energy,n.energy+e*a.recharge*(p?1:.58))}let c=r.wind*Math.sin(n.d*.049+n.seed%11),u=Xt((Math.abs(n.x)-5.1+.8)/.8,0,1)*(1-Math.abs(Xt(i,-1,1))),f=c+Xt(i,-1,1)*r.lateral-Math.sign(n.x)*u*3.8;if(n.vx+=(f-n.vx)*(1-Math.exp(-e*Mn(r.response,15,u))),n.x=Xt(n.x+n.vx*e,-5.1-.4,5.1+.4),Math.abs(n.x)>5.1?(n.edge+=e,n.edge>.38&&Wc(n,"\u6ED1\u51FA\u4E86\u822A\u7EBF \xB7 \u63D0\u524D\u56DE\u8F6C")):n.edge=0,n.status!=="playing")return;let d=Gc+(n.route.id==="endless"?Math.min(6,n.index*.35):0);n.braking=o<-.2;let m=o<0?Mn(d,14,-o):d+o*a.sprint+Math.min(1,n.boost*2)*9;n.speed+=(m-n.speed)*(1-Math.exp(-e*(n.braking?5.2:n.hit?1.4:Hc)));let x=n.d;n.d=Math.min(n.length,n.d+n.speed*e);for(let p of n.items)if(!p.passed){if(p.d>n.d){p.type==="gap"&&!p.chimed&&lu(n)&&p.d-n.d<=Math.max(n.speed,Gc)*a.airTime&&p.d-n.d<=hu(n,p)&&(p.chimed=!0,Ne(n,"lift"));continue}if(p.type==="gap")if(!n.air&&!n.phase&&n.d<p.d+p.width-.8&&n.d-p.d>n.speed*.09){p.passed=!0,n.falling=!0;let g=n.tick-n.landedAt<44?"\u8D77\u8DF3\u592A\u65E9 \xB7 \u7B49\u53CC\u94C3\u518D\u8DF3":n.energy<a.jumpCost?"\u80FD\u91CF\u4E0D\u8DB3 \xB7 \u5D16\u524D\u677E\u5F00\u52A0\u901F":p.thermal?"\u88AB\u9006\u98CE\u5377\u843D \xB7 \u8D77\u8DF3\u501F\u529B":"\u5760\u5165\u4E91\u9699 \xB7 \u5728\u5D16\u524D\u8D77\u8DF3";Wc(n,g),n.status==="playing"&&(n.falling=!1)}else n.d>=p.d+p.width&&(p.passed=!0,n.clearedGaps++,n.points+=55,Ne(n,"cross"));else p.passed=!0,Rp(n,p);if(n.status!=="playing")return}if(n.d>=n.length){n.status="complete",Ne(n,"complete");return}x<336*(n.index+1)&&n.d>=336*(n.index+1)&&(n.index++,n.key=un(n,n.index),n.items=n.items.filter(p=>!p.passed),(n.index+1)*336<n.length&&n.items.push(...Ms(n,n.index+1)),Ne(n,"landscape",n.key)),!n.air&&ei(n,x)>0&&ei(n,n.d)===0&&Ne(n,"land")}var Pp=["hit","boost","rest","hurt","ward","phase","cooldown","buffer"];function _i(n,t,e){let i={steer:t.steer,throttle:t.throttle};for(let s=0;s<e&&n.status==="playing";s++)Ip(n,s?i:t)}function fu(n,t,e,i){if(n.events.length=0,n.status!=="playing"||!Number.isFinite(e))return;n.remainder+=Xt(e,0,.12);let s=Math.floor((n.remainder+1e-10)/xo);if(!s){n.pendingJump||(n.pendingJump=!!t.jump),n.pendingSkill||(n.pendingSkill=!!t.skill);return}let r={steer:t.steer||0,throttle:t.throttle||0,jump:!!(t.jump||n.pendingJump),skill:!!(t.skill||n.pendingSkill)};n.pendingJump=n.pendingSkill=!1;let a=n.tick;_i(n,r,s),n.remainder=Math.max(0,n.remainder-s*xo),i&&n.tick>a&&i(r,n.tick-a)}var Dn=["snowline","cloudpass","wavecrest"],So=["\u677E\u98CE","\u8E0F\u96EA","\u8FFD\u661F"];function wo(n){return{d:Math.floor(n.d),score:vi(n),tick:n.tick,status:n.status,reason:n.reason,withdrawn:!!n.withdrawn}}function Dp(n,t){let e=n.status==="complete",i=t.status==="complete";return Math.sign(+!!t.withdrawn-+!!n.withdrawn||Number(e)-Number(i)||(e?t.tick-n.tick:n.d-t.d)||n.score-t.score)}function pu(n,t,e="bot",i=0,s=null){if(!Dn.includes(n)||!So[i])throw Error("\u8BF7\u9009\u62E9\u7ADE\u9010\u822A\u7EBF");let r=Xi(n,t,{practice:!0});return r.race={mode:e,level:i,first:s},e==="bot"&&(r.rival=Xi(n,t,{practice:!0}),r.rival.name=So[i]),r}function du(n,t,e){for(;n.status==="playing"&&n.tick<e;){if(n.tick%6===0){let i=Xc(n),s=i.throttle===-1,r=n.seed%231*.17+n.d*.031;i.steer=Xt(i.steer+Math.cos(r)*[.34,.19,.05][t],-1,1),s||(i.throttle=[-.32,.01,.4][t]+Math.sin(r)*.14),n.command=i}_i(n,n.command,Math.min(e-n.tick,6-n.tick%6)),n.command.jump=!1,n.events.length=0}}function mu(n){n.race?.mode==="bot"&&(du(n.rival,n.race.level,n.tick),n.status!=="playing"&&du(n.rival,n.race.level,24e3))}function gu(n){let{first:t,mode:e}=n.race,i=wo(n);if(n.race.cancelled)return{title:"\u7ADE\u9010\u4E2D\u6B62",reason:n.race.reason||"\u623F\u95F4\u5DF2\u5173\u95ED\uFF0C\u672C\u5C40\u4E0D\u8BA1\u6392\u540D",detail:"\u5DF2\u6ED1\u884C "+i.d+" m"};if(e==="relay"&&!t)return{expression:0,title:"\u4EA4\u7ED9\u4E0B\u4E00\u4F4D\u65C5\u4EBA",reason:"\u4E00\u53F7\u65C5\u4EBA \xB7 "+i.d+" m\u3000\u5F97\u5206 "+i.score,pass:!0};let s=t??i,r=t?i:wo(n.rival),a=Dp(s,r),o=n.rival?.name||"\u65C5\u4F34",h=Array.from(o).length>7?Array.from(o).slice(0,6).join("")+"\u2026":o,c=t?["\u4E00\u53F7\u65C5\u4EBA","\u4E8C\u53F7\u65C5\u4EBA"]:["\u4F60",h],l=u=>u.withdrawn?"\u4E2D\u9014\u9000\u51FA":u.status==="complete"?(u.tick/120).toFixed(2)+" \u79D2":u.d+" m";return{expression:a===0?0:a>0?1:2,title:a===0?"\u5E76\u80A9\u800C\u884C":c[a>0?0:1]+"\u80DC\u51FA",reason:c[0]+" "+l(s)+"\u3000\xB7\u3000"+c[1]+" "+l(r),detail:e==="online"?n.race.rating?.rated?"\u79EF\u5206 +"+n.race.rating.result.score+"\u3000\u91D1\u5E01 +10":n.race.rating?.reason||"\u672C\u5C40\u672A\u8BA1\u5206":"\u5F97\u5206 "+s.score+" / "+r.score+"\u3000"+Ve(n.route.id).name}}var fr="skybound-2",Yc=3e3;var xu=n=>Math.max(0,Math.floor((n-Yc)*.12)),Jc=["snowline","cloudpass","wavecrest","dream"];function yu(n,t){return{mode:n==="endless"?"endless":"campaign",levelId:t?n==="endless"?void 0:n:"journey-"+n}}function vu(n,t,e=0){for(let{input:i,ticks:s}of t)e<s&&(_i(n,e?{steer:i.steer,throttle:i.throttle}:i,s-e),n.events.length=0),e=Math.max(0,e-s);return n}function dr(n,t,e){let i=n[n.length-1];!t.jump&&!t.skill&&i&&i.input.steer===t.steer&&i.input.throttle===t.throttle&&i.ticks+e<=600?i.ticks+=e:n.push({input:{...t},ticks:e})}var Lp=["tick","d","x","vx","speed","braking","edge","health","energy","air","airDuration","landedAt","jumpPeak","phase","ward","buffer","cooldown","jumps","skills","clearedGaps","hurt","rest","sapped","falling","boost","hit","stars","streak","bestStreak","points","rings","dodges","status","withdrawn","reason","index","key"];function _u(n,t,e){let i=Xi(n,t,{practice:!0});for(let s of Lp)i[s]=e[s];i.time=i.tick/120,i.items=Ms(i,i.index),(i.index+1)*336<i.length&&i.items.push(...Ms(i,i.index+1));for(let s of i.items)s.type==="gap"&&(s.chimed=e.chimed.includes(s.d)),s.passed=s.d+(s.width||0)<=i.d;return i}var Np={LOGIN_REQUIRED:"\u8BF7\u91CD\u65B0\u8FDB\u5165\u6E38\u620F\u4EE5\u8FDE\u63A5\u65C5\u5386",INVALID_PASSWORD:"\u8BF7\u6838\u5BF9\u623F\u95F4\u53E3\u4EE4",INVALID_INPUT:"\u8BF7\u68C0\u67E5\u8F93\u5165\u5185\u5BB9",INVALID_LEVEL:"\u8BF7\u5148\u901A\u5173\u524D\u4E00\u6761\u822A\u7EBF",ROOM_FULL:"\u623F\u95F4\u5DF2\u6EE1",NOT_A_MEMBER:"\u4E0D\u5728\u8FD9\u4E2A\u623F\u95F4\u4E2D",MATCH_CLOSED:"\u672C\u5C40\u5DF2\u7ED3\u675F",INVITATION_EXPIRED:"\u9080\u8BF7\u5DF2\u8FC7\u671F\u6216\u6BD4\u8D5B\u5DF2\u5F00\u59CB",INVITATION_NOT_FOUND:"\u627E\u4E0D\u5230\u6B64\u623F\u95F4\uFF0C\u8BF7\u6838\u5BF9\u623F\u95F4\u7801",WRONG_GAME:"\u8FD9\u662F\u5176\u4ED6\u6E38\u620F\u7684\u623F\u95F4",ROOM_NOT_FOUND:"\u623F\u95F4\u5DF2\u5931\u6548",ROOM_NOT_JOINABLE:"\u623F\u95F4\u5DF2\u5173\u95ED",ROOM_NOT_AVAILABLE:"\u623F\u95F4\u5DF2\u5173\u95ED",MATCH_QUEUE_ONLY:"\u5339\u914D\u623F\u95F4\u4E0D\u80FD\u76F4\u63A5\u52A0\u5165",INVITATION_UNAVAILABLE:"\u6B64\u623F\u95F4\u6682\u65F6\u4E0D\u80FD\u9080\u8BF7\u65C5\u4F34",CHAT_RATE_LIMIT:"\u8BF7\u95F4\u9694 3 \u79D2\u518D\u53D1\u8A00",FRIEND_LIMIT:"\u597D\u53CB\u6570\u91CF\u5DF2\u8FBE\u4E0A\u9650",RECIPIENT_UNAVAILABLE:"\u65C5\u4EBA\u5DF2\u79BB\u7EBF\u6216\u4E0D\u53EF\u63A5\u6536\u6D88\u606F",RECIPIENT_OFFLINE:"\u65C5\u4EBA\u5DF2\u79BB\u7EBF\uFF0C\u53EF\u4EE5\u5148\u52A0\u597D\u53CB",NOT_FRIENDS:"\u9700\u5148\u6210\u4E3A\u597D\u53CB",RATE_LIMITED:"\u7A0D\u7B49\u7247\u523B\u518D\u8BD5\uFF0C\u53D1\u8A00\u9700\u95F4\u9694 3 \u79D2",SESSION_EXPIRED:"\u8EAB\u4EFD\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u8FDE\u63A5",REFRESH_EXPIRED:"\u672C\u673A\u8EAB\u4EFD\u5DF2\u5931\u6548\uFF0C\u91CD\u65B0\u8FDB\u5165\u5C06\u5EFA\u7ACB\u65B0\u8EAB\u4EFD",IDENTITY_CHANGED:"\u65C5\u4EBA\u8EAB\u4EFD\u5DF2\u6539\u53D8\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u6E38\u620F",SESSION_CHANGED:"\u8EAB\u4EFD\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u8FDB\u5165\u6E38\u620F",STORAGE_UNAVAILABLE:"\u8BBE\u5907\u6CA1\u6709\u4FDD\u5B58\u65C5\u5386\uFF0C\u8BF7\u68C0\u67E5\u53EF\u7528\u7A7A\u95F4",RULE_VERSION_CHANGED:"\u8BF7\u66F4\u65B0\u6E38\u620F\u540E\u518D\u8054\u7F51",SERVICE_UNAVAILABLE:"\u6682\u65F6\u672A\u8FDE\u63A5\u5230\u9A7F\u7AD9\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",GAME_UNAVAILABLE:"\u4E91\u7AEF\u65C5\u5386\u6682\u672A\u5F00\u653E",LEVEL_LOCKED:"\u8BF7\u5148\u5B8C\u6210\u524D\u4E00\u6761\u822A\u7EBF",REWARD_EXPIRED:"\u8FD9\u8D9F\u822A\u884C\u7684\u8865\u7ED9\u5DF2\u8FC7\u671F",ACTIVE_ROOM:"\u8BF7\u5148\u8FD4\u56DE\u4E0A\u6B21\u623F\u95F4",GAME_CANCELLED:"\u8FD9\u573A\u822A\u884C\u5DF2\u7531\u9A7F\u7AD9\u64A4\u9500",RUN_FINISHED:"\u8FD9\u8D9F\u822A\u884C\u5DF2\u7ED3\u675F\uFF0C\u672A\u4EA7\u751F\u5956\u52B1",RUN_CLOSED:"\u8FD9\u8D9F\u822A\u884C\u5DF2\u7ECF\u5173\u95ED",RUN_NOT_FOUND:"\u822A\u7A0B\u8BB0\u5F55\u5DF2\u8FC7\u671F",ILLEGAL_ACTION:"\u8FD9\u8D9F\u822A\u884C\u672A\u901A\u8FC7\u6838\u9A8C",RUN_AHEAD_OF_TIME:"\u822A\u884C\u65F6\u949F\u6B63\u5728\u6821\u51C6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",GAME_DISABLED:"\u4E91\u7AEF\u65C5\u5386\u6682\u672A\u5F00\u653E",RUN_EXPIRED:"\u672C\u6B21\u822A\u7A0B\u6838\u9A8C\u5DF2\u8FC7\u671F",SEQUENCE_CONFLICT:"\u6570\u636E\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u8FDE\u63A5"};function Ss(n){return!n?.code&&/[\u4e00-\u9fff]/u.test(n?.message)?n:Object.assign(Error(Np[n?.code]??"\u9A7F\u7AD9\u6682\u672A\u53D7\u7406\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5"),{code:n?.code})}function bu(){return globalThis.crypto?.randomUUID?.()??"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,n=>{let t=Math.floor(Math.random()*16);return(n==="x"?t:t&3|8).toString(16)})}function Up(n){let t,e=null;return{getItem(i){return t=i,e},async refresh(){t&&(e=(await n.read(t))?.value??null)},async compareAndSet(i,s,r){t=i;let a=await n.read(i);if(e=a?.value??null,e!==s)return!1;try{return await n.write(i,r,a?.version??null),e=r,!0}catch{if(await this.refresh(),e!==s)return!1;throw Object.assign(Error(),{code:"STORAGE_UNAVAILABLE"})}}}}var Op=["NOT_A_MEMBER","INVITATION_NOT_FOUND","ROOM_NOT_FOUND","WRONG_GAME","RULE_VERSION_CHANGED","GAME_CANCELLED","MATCH_CLOSED","ROOM_NOT_AVAILABLE"],pr=n=>Op.includes(n?.code),Eo=n=>["IDENTITY_CHANGED","SESSION_CHANGED","REFRESH_EXPIRED","LOGIN_REQUIRED","IDENTITY_SCOPE_MISMATCH"].includes(n?.code),Fp=n=>["RULE_VERSION_CHANGED","RUN_EXPIRED","RUN_NOT_FOUND","ILLEGAL_ACTION","RUN_CLOSED","RUN_FINISHED","GAME_CANCELLED","SEQUENCE_CONFLICT","WRONG_GAME"].includes(n?.code),Mu=n=>["SERVICE_UNAVAILABLE","SESSION_EXPIRED","RATE_LIMITED","RUN_AHEAD_OF_TIME"].includes(n?.code),Zc=n=>n&&!["playing","waiting"].includes(n.status),Su=n=>!!vo({game:ni,room:n});function kp(n,t,e){let i=Promise.resolve(),s="expedition/"+encodeURIComponent(t)+"/"+e,r={seat:null,mail:[],order:null,run:null,seen:0},a={};function o(l){if(!l)return{version:1,playerId:e};let u=l.value;if(u?.version!==1||u.playerId!==e)throw Error("\u4E91\u7AEF\u56DE\u6267\u65E0\u6CD5\u8BC6\u522B\uFF0C\u8BF7\u66F4\u65B0\u6E38\u620F");return u}async function h(){let l=o(await n.read(s));Object.assign(a,l),(Su(l.seat)||Dn.includes(l.seat?.match))&&(r.seat=l.seat),Array.isArray(l.mail)&&(r.mail=l.mail.slice(-300)),r.order=l.order??null,r.run=l.run??null,r.seen=l.seen||0}function c(l){let u=JSON.parse(JSON.stringify(r[l])),f=i.then(async()=>{for(let d=0;d<3;d++){let m=await n.read(s),x=o(m),p=u;if(l==="mail")p=[...new Set([...x.mail||[],...u])].slice(-300);else if(l==="seen")p=u?(x.seen||0)|u:0;else if(x[l]!=null&&JSON.stringify(x[l])!==JSON.stringify(a[l])&&JSON.stringify(x[l])!==JSON.stringify(u))throw Error("\u53E6\u4E00\u7A97\u53E3\u6709\u672A\u786E\u8BA4\u7684\u56DE\u6267\uFF0C\u8BF7\u5148\u5B8C\u6210\u8BE5\u64CD\u4F5C");try{await n.write(s,{...x,[l]:p},m?.version??null),a[l]=p;return}catch{if(d===2)throw Error("\u672C\u673A\u65E0\u6CD5\u4FDD\u5B58\u56DE\u6267\uFF0C\u8BF7\u68C0\u67E5\u53EF\u7528\u7A7A\u95F4")}}});return i=f.catch(()=>{}),f}return{data:r,read:h,write:c,flush:()=>i}}async function wu({storage:n,sdk:t,time:e,change:i,notice:s,services:r}){let a=r??eu({gameId:ni,ruleVersion:fr,storage:t||Up(n)});a.savedOwner();let o;try{({playerId:o}=await a.session())}catch(F){throw Ss(F)}let h=kp(n,a.authority,o);await h.read();let{data:c,write:l}=h,u=!1,f=0,d=0,m=0,x=0,p,g,_,b,M,v={playerId:o,wallet:null,mail:null,seat:null,rooms:[],fault:"",now:()=>Date.now()+x,get pending(){return!!(c.order||c.run)},get returning(){return!!c.seat&&!v.seat},detach(){++d,M?.stop(),M=null,v.seat=null,i()},get seen(){return c.seen},remember(F){c.seen=F,l("seen").catch(R=>s(R.message))},get unread(){return!!v.mail&&(v.mail.incoming.length>0||v.mail.inbox.some(F=>v.unseen(F))||v.mail.announcements.some(F=>v.unseen(F,!0)||v.claimable(F)))},get locked(){return p||_||g||b},unseen(F,R=!1){return(R||F.playerId!==o)&&!c.mail.includes((R?"a/":"m/")+F.id)},mark(F,R=!1){v.unseen(F,R)&&(c.mail=[...c.mail.slice(-299),(R?"a/":"m/")+F.id],i(),l("mail").catch(st=>s(st.message)))},claimable(F){return F.coins>0&&v.now()<F.compensation?.claimUntil&&!v.wallet.receipts.includes("bulletin:"+F.id)},messages:E,refreshWallet:S,recover:nt,order:P,rename:L,friend:U,send:O,list:H,board:k,create:F=>X(async()=>(await N(),a.createRoom(F))),join:(F,R)=>X(async()=>(await N(),a.joinRoom({code:F,password:R}))),match:F=>X(()=>rt(F)),ready:F=>X(()=>a.roomAction({code:v.seat.code,operation:"ready",body:{ready:F}}),!0),leave:yt,rematch:vt,refreshRoom:j,forget:at,session:()=>o,start:J,settle:Y,cancel:it,get driver(){return M},set driver(F){M=F},get roomStamp(){return d},get syncedAt(){return v.seat?.arrived??e()},async sync(F,R){if(p||u||v.seat?.code!==F)return null;let st=d,ot=await y(()=>R?a.roomAction({code:F,operation:"actions",body:R}):a.getRoom({code:F}));return st!==d||F!==v.seat?.code||u?null:z(ot)},async close(){u=!0,M?.stop(),await h.flush()}};async function y(F){if(u)throw Error("\u822A\u7A0B\u5DF2\u5173\u95ED");try{if((await a.session()).playerId!==o)throw Object.assign(Error(),{code:"IDENTITY_CHANGED"});let R=await F();if(u||a.savedOwner()?.playerId!==o)throw Object.assign(Error(),{code:"IDENTITY_CHANGED"});return R}catch(R){throw Ss(R)}}let T=(F,R)=>y(()=>a.club(F,R,o));async function E(){let F=++m,R=await T("lobby");m!==F||R.me.id!==o||(v.mail=R,i())}function w(F){++f,x=F.serverNow-Date.now(),v.wallet=F.wallet,v.prize=F.prize,i()}async function S(){let F=++f,R=await T("wallet");F===f&&w(R)}async function C(){let F=c.order,R;try{R=await T("wallet",F)}catch(st){throw!Mu(st)&&!Eo(st)&&st.code&&(c.order=null,await l("order").catch(ot=>s(ot.message))),st}return w(R),c.order=null,await l("order").catch(st=>s(st.message)),R.message}async function P(F,R=""){if(b)throw Error("\u4E0A\u4E00\u4EFD\u56DE\u6267\u6B63\u5728\u8DEF\u4E0A");b=!0;try{if(c.order)return"\u4E0A\u6B21\u64CD\u4F5C\u5DF2\u786E\u8BA4 \xB7 "+await C();c.order={action:F,id:R,requestId:bu()};try{await l("order")}catch(st){throw c.order=null,st}return await C()}finally{b=!1}}async function L(F){return await y(()=>a.updateProfile({nickname:F})),await E(),"\u5DF2\u66F4\u6362\u6635\u79F0"}async function U(F,R){return await T("friends",{action:F,playerId:R}),await E(),{request:"\u5DF2\u53D1\u51FA\u597D\u53CB\u7533\u8BF7",accept:"\u5DF2\u7ED3\u4E3A\u65C5\u4F34",decline:"\u5DF2\u5A49\u62D2",withdraw:"\u5DF2\u64A4\u56DE\u7533\u8BF7",remove:"\u5DF2\u89E3\u9664\u597D\u53CB\u5173\u7CFB"}[F]}async function O(F,R={}){await T("messages",{text:F,...R,requestId:bu()}),await E()}async function N(){let{versions:F}=await a.metadata();if(F?.multiplayer!==fr)throw Ss({code:"RULE_VERSION_CHANGED"})}async function H(){v.rooms=(await y(()=>a.listRooms())).rooms.filter(F=>F.version===fr),i()}async function k(F){if(F.board!=="endless")return T("rankings",F);let R=await y(()=>a.leaderboard({boardId:"endless"})),st=ot=>({rank:ot.rank,name:ot.nickname||ot.name,value:ot.score,time:ot.secondary});return{entries:R.top.map(st),me:R.me?st(R.me):null}}async function z(F){if(F.version!==fr)throw Ss({code:"RULE_VERSION_CHANGED"});if(F.game!==ni||F.players[F.you]?.id!==o)throw Ss({code:"NOT_A_MEMBER"});return++d,F.arrived=e(),v.seat=F,v.fault="",c.seat!==F.code&&(c.seat=F.code,await l("seat").catch(R=>s(R.message))),i(),F}async function X(F,R=!1){if(v.returning)throw Error("\u5148\u4ECE\u7ADE\u9010\u9875\u9762\u6062\u590D\u4E0A\u6B21\u623F\u95F4");if(p||!R&&v.seat&&!Zc(v.seat))throw Error("\u8BF7\u5148\u8FD4\u56DE\u5DF2\u6709\u623F\u95F4\u6216\u9000\u51FA");p=!0,++d;try{return await z(await y(F))}finally{p=!1}}async function rt(F){if(!Dn.includes(F))throw Error("\u8BF7\u9009\u62E9\u7ADE\u9010\u822A\u7EBF");v.detach(),c.seat={match:F};try{await l("seat")}catch(R){throw c.seat=null,R}try{return await a.match({mode:F})}catch(R){if(Mu(R)||!R.code)try{return await a.match({mode:F,recover:!0})}catch(st){if(!pr(st))throw Error("\u5339\u914D\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u56DE\u7ADE\u9010\u9875\u6062\u590D\u623F\u95F4")}throw await at(),R}}async function j(){let F=c.seat;if(!F||p||_||M)return;let R=d;_=!0;try{let st=await y(()=>typeof F=="object"?a.match({mode:F.match,recover:!0}):a.getRoom({code:F}));if(R===d&&c.seat===F)return await z(st)}catch(st){if(R!==d)return;throw pr(st)&&(await at(),typeof F=="object"&&(st.message="\u5339\u914D\u5DF2\u7ED3\u675F\uFF0C\u53EF\u91CD\u65B0\u5339\u914D")),v.fault=st.message,i(),st}finally{_=!1}}async function at(){c.seat=null,v.detach(),await l("seat").catch(F=>s(F.message))}async function yt(){if(p)return;p=!0,++d;let F=c.seat;try{if(typeof F=="object"&&F?.match)throw Error("\u8BF7\u5148\u6062\u590D\u5339\u914D\uFF0C\u518D\u53D6\u6D88\u6216\u9000\u51FA");if(F&&!Zc(v.seat))try{await y(()=>a.roomAction({code:F,operation:"leave"}))}catch(R){if(!pr(R))throw R}await at()}finally{p=!1}}async function vt(F){return X(async()=>{let R=v.seat;if(R.quickMatch)return rt(R.mode);await N();let st=await a.roomAction({code:R.code,operation:"rematch"});if(!Su(st.rematch))throw Error("\u672A\u80FD\u5EFA\u7ACB\u4E0B\u4E00\u7A0B");return a.joinRoom({code:st.rematch,password:F})},!0)}async function J(F,R){if(v.seat&&!Zc(v.seat)||v.returning)throw Error("\u8BF7\u5148\u4ECE\u7ADE\u9010\u9875\u8FD4\u56DE\u4E0A\u6B21\u623F\u95F4\u6216\u9000\u51FA");await nt();let st=await y(()=>a.startRun({playerId:o,...yu(F,R)})),ot={runId:st.id,seq:0,batches:[],ticks:0},ft=!1,ht=!1,kt=-1/0;async function lt(){if(!(ft||ht||ot.batches.length<2||e()-kt<2e3)){kt=e(),ft=!0;try{let Qt=ot.seq+1;await y(()=>a.appendFrames({runId:st.id,seq:Qt,frames:ot.batches[0]})),ht||(ot.seq=Qt,ot.batches.shift())}catch{}finally{ft=!1}}}function St(Qt,se){ht||((!ot.batches.length||ot.ticks+se>1200||ot.batches[ot.batches.length-1].length>=540)&&(ot.batches.push([]),ot.ticks=0),dr(ot.batches[ot.batches.length-1],Qt,se),ot.ticks+=se,ot.batches.length>1&&lt())}return{seed:st.seed,stats:st.stats,fair:R,input:St,runId:st.id,log:ot,stop(){ht=!0}}}async function it(F){F&&(F.stop(),await y(()=>a.cancelRun({runId:F.runId,playerId:o})).catch(()=>{}),a.discardRun?.(F.runId))}async function ut(F){let{runId:R}=F;try{let st=await y(()=>a.getRun({runId:R,playerId:o}));if(st.status==="finished"&&!st.settlement)throw Ss({code:"RUN_FINISHED"});let ot=st.settlement;if(!ot){let ft=F.seq;for(let ht of F.batches)ft++,await y(()=>a.appendFrames({runId:R,seq:ft,frames:ht}));ot=await y(()=>a.finishRun({runId:R,seq:ft}))}return await S().catch(()=>s("\u6210\u7EE9\u5DF2\u786E\u8BA4\uFF0C\u53EF\u5728\u7ADE\u9010\u9875\u5237\u65B0\u65C5\u5386")),c.run=null,await l("run").catch(ft=>s(ft.message)),a.discardRun?.(R),ot}catch(st){throw Fp(st)&&(c.run=null,await l("run").catch(ot=>s(ot.message)),a.discardRun?.(R),st.retired=!0),st}}function Ct(){return g||(g=ut(c.run).finally(()=>{g=null})),g}async function Y(F){return F.stop(),c.run=F.log,await l("run").catch(()=>s("\u672C\u673A\u672A\u4FDD\u5B58\u822A\u7A0B\uFF0C\u786E\u8BA4\u524D\u8BF7\u4FDD\u6301\u6B64\u7A97\u53E3\u5F00\u542F")),Ct()}async function nt(){if(c.order&&!b){b=!0;try{s("\u4E0A\u6B21\u64CD\u4F5C \xB7 "+await C())}finally{b=!1}}if(c.run)try{return await Ct()}catch(F){if(!F.retired)throw F;s(F.message+" \xB7 \u53EF\u91CD\u65B0\u51FA\u53D1")}}return await Promise.all([S(),E()]),await nt().catch(F=>s(F.message)),c.seat&&await j().catch(F=>s(F.message)),v}var Bp={poses:"poses",skyport:"skyport",couriers:"couriers",relics:"relics",cover:"cover",night:"vistas/orbit",jade:"vistas/falls",dusk:"vistas/rail"};async function Tu(n,t=Bp){let e={};return await Promise.all(Object.entries(t).map(async([i,s])=>{e[i]=await n("./art/"+s+".webp")})),e}var Zt="#fff5de",Vt="#ffdb89",fe="#8ff6ff",$c="#322032",ii=Math.PI*2,Kc=[0,308,605,893,1246],zp=[[0,323,630,941,1263],[0,310,636,955,1263],[0,316,641,928,1263],[0,325,615,948,1263]],Eu={gold:["#283e68","#0b1938","#ffdb91","#c59053"],sea:["#146375","#063145","#91f3f6","#51bfce"],rose:["#763f62","#371c43","#ffd0ba","#f69098"],night:["#443074","#140f33","#ffdead","#bea0ff"],jade:["#1a6764","#062f40","#fff1a5","#74dabe"]};function Au(n,t,{width:e,height:i,scale:s=1,safe:r={},tint:a="gold",pressed:o="",time:h=0,reduced:c=!1}){let l=n,u=[],{top:f=0,bottom:d=0,left:m=0,right:x=0}=r,p=Math.min((e-m-x)/844,(i-f-d)/396),g=m+(e-m-x-844*p)/2,_=f+(i-f-d-396*p)/2,b=-g/p,M=-_/p,v=e/p,y=i/p,T=Eu[a]||Eu.gold,E=c?0:h/1e3;l.setTransform(s*p,0,0,s*p,s*g,s*_),l.textBaseline="middle",l.lineJoin="round",l.lineCap="round";function w(Y,nt,F,R,st=0){if(l.beginPath(),!st){l.rect(Y,nt,F,R);return}st=Math.min(F/2,R/2,st),l.moveTo(Y+st,nt),l.lineTo(Y+F-st,nt),l.quadraticCurveTo(Y+F,nt,Y+F,nt+st),l.lineTo(Y+F,nt+R-st),l.quadraticCurveTo(Y+F,nt+R,Y+F-st,nt+R),l.lineTo(Y+st,nt+R),l.quadraticCurveTo(Y,nt+R,Y,nt+R-st),l.lineTo(Y,nt+st),l.quadraticCurveTo(Y,nt,Y+st,nt),l.closePath()}function S(Y,nt,F=1){Y&&(l.fillStyle=Y,l.fill()),nt&&(l.lineWidth=F,l.strokeStyle=nt,l.stroke())}function C(Y,nt=6){l.shadowColor=Y,l.shadowBlur=nt*s*p}function P(Y,nt,F,R,...st){let ot=l.createLinearGradient(Y,nt,F,R);return st.forEach((ft,ht)=>ot.addColorStop(ht/(st.length-1),ft)),ot}function L(Y,nt,F,R,st="#ffeac785",ot=1){l.beginPath(),l.moveTo(Y,nt),l.lineTo(F,R),S(null,st,ot)}function U(Y,nt,F,R,st,ot=1){l.beginPath(),l.arc(Y,nt,F,0,ii),S(R,st,ot)}function O(Y,nt,F,R=Vt,st=!0){l.save(),st&&C("#ffb748",F*1.5),l.beginPath();for(let ot=0;ot<8;ot++){let ft=ot%2?F*.23:F,ht=ot*ii/8;ot?l.lineTo(Y+Math.cos(ht)*ft,nt+Math.sin(ht)*ft*1.23):l.moveTo(Y+ft,nt)}l.closePath(),S(R),l.restore()}function N(Y,nt,F,R=Vt){L(Y-F/2,nt,Y+F/2,nt,P(Y-F/2,nt,Y+F/2,nt,"#fff4c300",R,"#fff4c300"),1.35),O(Y,nt,4.5,R)}function H(Y,nt,F,R=20,st=Zt,ot=800,ft="center",ht="bold"){l.save(),l.textAlign=ft,l.font=ht+" "+R+'px KaiTi,STKaiti,"Kaiti SC","Songti SC","Noto Serif CJK SC",SimSun,serif',l.fillStyle=st,st!==$c&&(C("#07142d",4),l.shadowOffsetY=1.4*p*s),l.fillText(String(Y),nt,F,ot),l.restore()}function k(Y,nt,F,R,st,ot=2,ft=Zt,ht="left"){let kt=[],lt="";l.save(),l.font="bold "+R+"px KaiTi,STKaiti,SimSun,serif";for(let St of Array.from(String(Y)))(St===`
`||lt&&l.measureText(lt+St).width>st)&&(kt.push(lt),lt=""),St!==`
`&&(lt+=St);lt&&kt.push(lt),l.restore();for(let St=0;St<Math.min(ot,kt.length);St++)H(kt.length>ot&&St===ot-1?kt[St].slice(0,-1)+"\u2026":kt[St],nt,F+St*R*1.32,R,ft,st,ht);return kt.length}function z(Y,nt,F,R,st,ot=0,ft=0,ht=1,kt="cover",lt=0){let St=t[Y];if(!St?.width||!St.height)return;let Qt=St.width/ht,se=St.height/ht,I=(kt==="cover"?Math.max:Math.min)(R/Qt,st/se)/(1-lt*2),A=Math.min(R,Qt*I),V=Math.min(st,se*I);l.drawImage(St,ot*Qt+(Qt-A/I)/2,ft*se+(se-V/I)/2,A/I,V/I,nt+(R-A)/2,F+(st-V)/2,A,V)}function X(Y,nt,F,R,st=!1){l.save(),st&&C("#ffc259",10);let ot=Y%4,ft=Math.floor(Y/4),ht=zp[ft],kt=ht[ot+1]-ht[ot],lt=Kc[ft+1]-Kc[ft],St=R/Math.max(kt,lt);l.drawImage(t.relics,ht[ot],Kc[ft],kt,lt,nt-kt*St/2,F-lt*St/2,kt*St,lt*St),l.restore()}function rt(Y,nt,F,R,st=18,ot=Vt){l.save(),w(nt-R/2,F-R/2,R,R,st),l.clip(),z("couriers",nt-R/2,F-R/2,R,R,Y%2,Math.floor(Y/2),2,"cover",.013),l.restore(),w(nt-R/2,F-R/2,R,R,st),S(null,ot,2)}function j(Y,nt,F,R,st){let ot=t.poses;if(!ot)return;let ft=ot.width/4,ht=ot.height/3,kt=R*ht/ft;l.drawImage(ot,Y*ft,st*ht,ft,ht,nt-R/2,F-kt/2,R,kt)}function at(Y){let nt=(Y.x-g)/p+9,F=(Y.y-_)/p+7,R=Math.sin(E*3.7);O(nt+R*2,F,9+R*2,"#fff7af"),O(nt+11,F+5,3.7-R,"#fffdf0")}function yt(Y="skyport",nt=.12){l.fillStyle="#091733",l.fillRect(b,M,v,y),z(Y,b,M,v,y),l.fillStyle="rgba(7,16,49,"+nt+")",l.fillRect(b,M,v,y),l.fillStyle=P(0,M,0,M+y,"#081535cf","#10224c00","#06103900","#0a183b21","#041431c7"),l.fillRect(b,M,v,y);for(let F=0;F<45;F++){let R=b+((F*971.5+3*Math.sin(E+F))%v+v)%v,st=M+y-(F*72.3+E*(3+F%11))%y;l.save(),l.globalAlpha=.53+.35*Math.sin(F+E*1.31),F%4?U(R,st,1.4,"#ffdc91"):O(R,st,2.4+F%4,"#fff1b4"),l.restore()}}function vt(Y,nt,F,R,st=.85,ot=18){l.save(),l.globalAlpha*=st,w(Y,nt,F,R,ot),S(P(Y,nt,Y+F*.6,nt+R,T[0],T[1],"#091634"),T[2],1.3),w(Y+4,nt+4,F-8,R-8,Math.max(1,ot-3)),S(null,"#ffdf993f"),l.restore()}function J(Y,nt,F,R,st,ot,ft,ht=!1){if(ht)return;let kt=Math.max(44,st*p),lt=Math.max(44,ot*p);u.push({id:Y,title:nt,act:ft,x:p*F+g-kt/2,y:p*R+_-lt/2,w:kt,h:lt})}function it(Y,nt,F,R,st,ot,ft={}){let{height:ht=50,primary:kt=!1,selected:lt=!1,disabled:St=!1,icon:Qt,small:se=!1,detail:I="",size:A=se?18:23,aria:V=nt}=ft,Q=Y===o;J(Y,V,F,R,st,Math.max(ht,57),ot,St),l.save(),l.translate(F,R),Q&&l.scale(.95,.95),St&&(l.globalAlpha*=.75);let K=-st/2,Z=-ht/2,_t=kt||lt,dt=Rt=>{if(!kt){w(K+Rt,Z+Rt,st-2*Rt,ht-2*Rt,ht*.5);return}let bt=st/2-Rt,Wt=bt-Math.min(18,st*.15),B=ht/2-Rt;l.beginPath(),l.moveTo(-bt,0),l.lineTo(-Wt,-B),l.lineTo(Wt,-B),l.lineTo(bt,0),l.lineTo(Wt,B),l.lineTo(-Wt,B),l.closePath()};dt(0),C(lt?"#ffb74a":"#081125",7),S(_t?P(0,Z,0,-Z,"#ffce82","#fffbea","#fff6e3","#eeb46e"):P(0,Z,0,-Z,T[0]+"ee",T[1]+"f5","#14274ae8"),"#532e13",3.7),l.shadowBlur=0,dt(0),S(null,St?"#b1b2b8":T[2],1.55),dt(3.2),S(null,_t?"#ae622e":"#fee0a559",.95);let Tt=Qt!==void 0,Pt=Tt?Math.min(72,ht*1.26,st*.33):0,pt=st>=166&&!I,wt=Tt?Pt*.42:0,Nt=st-(kt?38:26)-(Tt?Pt*.86:0)-(pt?18:0);Tt&&X(Qt,K+Pt*.62+4,0,Pt,lt),pt&&(Tt||O(K+22,0,5.5,_t?"#a85824":Vt,!1),O(-K-22,0,5.5,_t?"#a85824":Vt,!1)),H(nt,wt,I?-9:0,A,_t?$c:St?"#c3cad9":Zt,Nt),I&&H(I,wt,12,15,_t?$c:Vt,Nt),l.restore(),ft.dot&&U(F+st/2-7,R-ht/2+6,6.5,"#ff483b","#ffe397",1.4)}function ut(Y,nt="\u8FD4\u56DE"){J("back",nt,44,33,66,60,Y),U(44,33,o==="back"?18:21,"#091937ca",Vt,1.6),L(33,33,55,33,Zt,2.2),L(33,33,41,25,Zt,2.2),L(33,33,41,41,Zt,2.2)}function Ct(Y,nt,F,R,st,ot,ft){w(Y,nt,F,R,R/2),S("#030e22b8",Vt,1.2),st>0&&(w(Y+2,nt+2,Math.max(1,(F-4)*Math.min(1,st)),R-4,R/2-2),S(P(Y,nt,Y+F,nt,ot,ft)),O(Y+2+(F-4)*Math.min(1,st),nt+R/2,R*.53,"#fff9c2"))}return{c:l,art:t,hot:u,pressed:o,t:E,unit:p,xmin:b,ymin:M,W:v,H:y,paint:S,shade:C,rect:w,grad:P,line:L,circle:U,star:O,rule:N,label:H,wrap:k,picture:z,icon:X,hero:rt,pose:j,glint:at,backdrop:yt,panel:vt,hit:J,button:it,back:ut,gauge:Ct}}var nn=n=>n&&["playing","waiting"].includes(n.status),mr=n=>n?.status==="waiting"&&!n.quickMatch&&n.players.length===1,Gn=n=>n.host.club;function bi(n){n.open("room")}function Cu(n,t){if(!/^[0-9A-F]{12}$/.test(t))return n.notify("\u8BF7\u8F93\u5165 12 \u4F4D\u623F\u95F4\u7801");n.go("invite",{code:t})}async function Vp(n){let t=Gn(n).seat,e;if(!(t.locked&&t.rematch&&(e=await n.host.ask("\u518D\u8D5B \xB7 \u539F\u623F\u95F4\u53E3\u4EE4","",64,!0),!e))){try{await Gn(n).rematch(e)}catch(i){if(i.code!=="INVALID_PASSWORD"||e)throw i;if(e=await n.host.ask("\u518D\u8D5B \xB7 \u539F\u623F\u95F4\u53E3\u4EE4","",64,!0),!e)return;await Gn(n).rematch(e)}bi(n)}}function Gp(n,t,e){let i=Gn(t),s=i.rooms,r=nn(i.seat);n.button("refresh","\u5237\u65B0",566,33,127,()=>i.list(),{small:!0}),n.button("create","\u521B\u5EFA\u623F\u95F4",130,99,195,()=>r?bi(t):t.go("create"),{primary:!0,size:20}),n.button("code","\u8F93\u5165\u623F\u95F4\u7801",358,99,213,async()=>{if(r)return bi(t);let o=await t.host.ask("\u623F\u95F4\u7801 \xB7 12 \u4F4D","",12);o&&Cu(t,o.toUpperCase())},{small:!0,icon:12}),n.button("rules","\u89C4\u5219",560,99,128,()=>t.go("rules"),{small:!0,icon:4}),r&&n.button("return","\u8FD4\u56DE\u623F\u95F4",729,99,162,()=>bi(t),{small:!0}),n.panel(31,135,782,126,.9);let a=t.paginate(n,Math.ceil(s.length/2));s.length||(n.icon(5,210,197,102,!0),n.label("\u4E91\u821F\u5C1A\u672A\u505C\u9760\uFF0C\u53EF\u4EE5\u5148\u5EFA\u4E00\u95F4\u516C\u5F00\u623F\u3002",479,195,21,Zt,494));for(let[o,h]of s.slice(a*2,a*2+2).entries()){let c=165+o*66,l=h.players[0];n.label(Ve(h.mode)?.name||"\u7ADE\u9010",59,c,21,Vt,142,"left"),n.label(l.nickname||l.name,213,c,19,Zt,204,"left"),n.label(h.playerCount+"/"+h.capacity+" \xB7 "+h.code,555,c,17,fe,240);let u=h.players.some(f=>f.id===i.playerId);n.button("join"+o,u?"\u8FD4\u56DE":h.canJoin?"\u52A0\u5165":"\u5DF2\u6EE1",742,c,111,()=>u&&r?bi(t):Cu(t,h.code),{small:!0,height:43,disabled:!h.canJoin&&!u})}e.note=e.error||"\u53EA\u5C55\u793A\u516C\u5F00\u623F\u95F4\uFF0C\u5E26\u53E3\u4EE4\u7684\u623F\u95F4\u8BF7\u7528\u623F\u95F4\u7801\u52A0\u5165\u3002"}function Hp(n,t,e){e.course??(e.course=0),n.panel(39,75,766,247,.91),n.label("\u9009\u62E9\u822A\u7EBF",78,118,21,Vt,126,"left"),Dn.forEach((i,s)=>n.button(i,Ve(i).name,300+187*s,118,174,()=>{e.course=s},{small:!0,selected:s===e.course})),n.label("\u623F\u95F4\u7C7B\u578B",78,192,21,Vt,126,"left"),n.button("public","\u516C\u5F00\u623F",337,192,225,()=>{e.private=!1,e.visitedType=!0},{selected:!e.private}),n.button("private","\u53E3\u4EE4\u623F",607,192,225,()=>{e.private=!0,e.visitedType=!0},{selected:e.private}),n.button("open","\u5EFA\u7ACB\u623F\u95F4",422,274,235,async()=>{let i={mode:Dn[e.course],visibility:e.private?"private":"public"};if(e.private){let s=await t.host.ask("\u8BBE\u7F6E\u53E3\u4EE4 \xB7 4 \u81F3 64 \u4F4D","",64,!0);if(s===null)return;if(s.length<4)return t.notify("\u53E3\u4EE4\u81F3\u5C11\u9700\u8981 4 \u4F4D");i.password=s}await Gn(t).create(i),bi(t)},{primary:!0}),e.note=e.private?"\u53E3\u4EE4\u8BF7\u79C1\u4E0B\u544A\u77E5\u5BF9\u65B9\uFF0C\u5206\u4EAB\u65F6\u53EA\u4F1A\u53D1\u9001\u623F\u95F4\u7801\u3002":"\u516C\u5F00\u623F\u53EF\u5728\u5927\u5385\u627E\u5230\uFF0C\u51C6\u5907\u540E\u7531\u53CC\u65B9\u540C\u65F6\u51FA\u53D1\u3002"}function Wp(n,t,e){let i=Gn(t);n.panel(109,76,626,247,.9),n.icon(12,197,164,116,!0),n.label("\u540C\u884C\u9080\u8BF7",467,119,26,Vt),n.label("\u623F\u95F4\u7801   "+e.code,467,168,25,Zt,390),n.label("\u51ED\u9080\u8BF7\u52A0\u5165 \xB7 \u53CC\u65B9\u51C6\u5907\u540E\u542F\u7A0B",467,207,20,fe,398),n.button("join","\u786E\u8BA4\u52A0\u5165",422,275,253,async()=>{if(!i)return t.notify("\u8BF7\u5728\u8054\u7F51\u6E20\u9053\u5305\u4E2D\u6253\u5F00\u9080\u8BF7");if(nn(i.seat))return i.seat.code===e.code?bi(t):t.notify("\u5F53\u524D\u4ECD\u5728\u623F\u95F4\uFF0C\u8BF7\u5148\u9000\u51FA");try{await i.join(e.code)}catch(s){if(s.code!=="INVALID_PASSWORD")throw s;let r=await t.host.ask("\u8FD9\u95F4\u623F\u9700\u8981\u53E3\u4EE4","",64,!0);if(!r)return;await i.join(e.code,r)}bi(t)},{primary:!0}),e.note="\u53E3\u4EE4\u53EA\u7528\u4E8E\u672C\u6B21\u5165\u623F\uFF0C\u4E0D\u4F1A\u51FA\u73B0\u5728\u5206\u4EAB\u94FE\u63A5\u4E2D\u3002"}function jc(n){let t=Gn(n)?.seat;if(!t)return!1;let e=async()=>{await Gn(n).leave(),n.open("race")};return nn(t)?(n.confirm(t.quickMatch?"\u53D6\u6D88\u672C\u6B21\u5339\u914D":"\u9000\u51FA\u623F\u95F4","\u9000\u51FA\u540E\u672C\u6B21\u7ADE\u9010\u5C06\u7ED3\u675F\u3002",e,t.quickMatch?"\u53D6\u6D88\u5339\u914D":"\u786E\u8BA4\u9000\u51FA"),!0):(n.run(e),!0)}function qp(n,t,e){let i=Gn(t),s=i.seat;if(!s){n.label("\u672C\u6B21\u623F\u95F4\u5DF2\u5173\u95ED",422,178,26);return}let r=s.status==="waiting",a=s.status==="playing",o=s.status==="finished",h=!!s.quickMatch,c=s.players[s.you].ready;mr(s)&&s.visibility==="public"&&!s.locked&&n.button("recruit","\u5927\u5385\u62DB\u52DF",396,33,151,()=>t.go("lobby"),{small:!0,icon:12}),n.button("rules","\u89C4\u5219",565,33,128,()=>t.go("rules"),{small:!0,icon:4}),n.panel(28,74,788,183,.89),n.label(Ve(s.mode).name,67,104,23,Vt,168,"left"),n.label(h?"\u968F\u673A\u5339\u914D":(s.locked?"\u53E3\u4EE4\u623F":s.visibility==="public"?"\u516C\u5F00\u623F":"\u597D\u53CB\u623F")+"   "+s.code,420,104,19,Zt,358),n.label(r?h?"\u5BFB\u627E\u65C5\u4F34\u2026":"\u7B49\u5F85\u51C6\u5907":a?"\u5373\u5C06\u542F\u7A0B":o?"\u7ADE\u9010\u7ED3\u675F":"\u623F\u95F4\u5DF2\u5173\u95ED",781,104,19,fe,168,"right");for(let l=0;l<2;l++){let u=s.players[l],f=101+413*l,d=s.you===l;u?n.hero(d?0:1,f,185,95,13):n.icon(15,f,184,87),n.label(u?(d?"\u4F60 \xB7 ":"")+(u.nickname||u.name):"\u7B49\u5F85\u65C5\u4F34",f+67,161,21,Zt,206,"left"),n.label(u?"\u7F16\u53F7 "+u.publicId:h?"\u914D\u5BF9\u540E\u81EA\u52A8\u5F00\u59CB":"\u5206\u4EAB\u94FE\u63A5\u6216\u7AD9\u5185\u9080\u8BF7",f+67,193,17,fe,204,"left"),u&&n.label(r?u.ready?"\u5DF2\u51C6\u5907":"\u672A\u51C6\u5907":o?"\u79EF\u5206 "+(s.results?.[l]?.rated?"+"+u.result.score:"\u4E0D\u8BA1"):"",f+67,225,18,Vt,202,"left")}n.star(422,179,14),n.button("leave",r&&h?"\u53D6\u6D88\u5339\u914D":nn(s)?"\u9000\u51FA\u623F\u95F4":"\u79BB\u5F00",124,297,178,()=>jc(t),{small:!0}),mr(s)&&(n.button("share","\u5206\u4EAB\u94FE\u63A5",306,297,164,()=>t.host.share({room:s.code}),{small:!0,icon:12}),n.button("invite","\u9080\u8BF7\u65C5\u4F34",493,297,174,()=>t.go("people",{tab:"friends"}),{small:!0,icon:0})),r&&!h&&n.button("ready",c?"\u53D6\u6D88\u51C6\u5907":"\u51C6\u5907\u51FA\u53D1",703,297,217,()=>i.ready(!c),{primary:!c,selected:c}),nn(s)||n.button("rematch",h?"\u518D\u5339\u914D\u4E00\u6B21":"\u518D\u8D5B\u4E00\u7A0B",681,297,234,()=>Vp(t),{primary:!0}),r&&h&&n.label("\u5339\u914D\u6210\u529F\u81EA\u52A8\u5F00\u59CB\u3000\xB7\u3000"+Math.max(0,Math.ceil((s.deadline-i.now())/1e3))+" \u79D2\u540E\u7ED3\u675F\u7B49\u5F85",539,297,21,Vt,507),e.note=i.fault||(!h&&s.rematch?"\u5BF9\u65B9\u60F3\u518D\u8D5B\u4E00\u7A0B\uFF0C\u70B9\u518D\u8D5B\u8FDB\u5165\u65B0\u623F\u3002":"\u7ADE\u9010\u65E0\u6CD5\u6682\u505C\u3002\u7EDF\u4E00\u5C5E\u6027\uFF0C\u5148\u5230\u7EC8\u70B9\u8005\u80DC\u3002")}var Xp=["progress","level-score","level-time","points","win-rate","endless"],Yp=["\u901A\u5173\u8FDB\u5EA6","\u822A\u7EBF\u5F97\u5206","\u6700\u77ED\u7528\u65F6","\u7ADE\u9010\u79EF\u5206","\u7ADE\u9010\u80DC\u7387","\u65E0\u5C3D\u5F97\u5206"];async function To(n,t){t.board??(t.board=0),t.level??(t.level=1),t.index=0;let e=Xp[t.board],i=t.request=(t.request||0)+1,s=t.board>=3?{board:e}:t.board?{board:e,mode:"campaign",level:t.level}:{board:e,mode:"campaign"};t.data=null,t.error=null;try{let r=await Gn(n).board(s);i===t.request&&(t.data=r)}catch(r){i===t.request&&(t.error=r.message)}n.changed()}function Jp(n,t,e){let i=e.data,s=t.paginate(n,Math.ceil((i?.entries.length||0)/4),356,297);Yp.forEach((o,h)=>n.button("board"+h,o,94+131*h,99,122,()=>(e.board=h,To(t,e)),{small:!0,selected:e.board===h})),e.board===1||e.board===2?n.button("route",Ve(Jc[e.level-1]).name+"  \u203A",495,33,235,()=>(e.level=e.level%4+1,To(t,e)),{small:!0}):n.button("refresh","\u5237\u65B0",554,33,139,()=>To(t,e),{small:!0}),n.panel(44,134,756,125,.9);let r=o=>[o.value+" \u5173",o.value+" \u5206",(o.value/1e3).toFixed(3)+" \u79D2",o.value+" \u5206",o.value+"% ("+o.wins+"/"+o.played+")",o.value+" \u5206"][e.board];i?.entries?.length||n.label(e.error||(i?"\u699C\u4E0A\u8FD8\u6CA1\u6709\u7ECF\u6838\u9A8C\u7684\u8BB0\u5F55":"\u6B63\u5728\u7FFB\u9605\u65C5\u5386\u2026"),422,199,22,Zt,660),i?.entries.slice(s*4,s*4+4).forEach((o,h)=>{let c=153+h*29;n.label(o.rank,90,c,19,o.rank<=3?Vt:Zt),n.label(o.name,141,c,18,Zt,237,"left"),n.label(e.board===5?(o.time/1e3).toFixed(1)+" \u79D2":"\u7F16\u53F7 "+o.publicId,394,c,17,fe,185,"left"),n.label(r(o),761,c,19,Vt,187,"right")}),!s&&!(i?.entries?.length>4)&&n.label(i?.me?"\u6211\u7684\u6392\u540D\u3000"+i.me.rank+"\u3000\xB7\u3000"+r(i.me):"\u6211\u7684\u6392\u540D\u3000\u6682\u65E0",303,297,21,Zt,463);let a=e.board===5?"endless":Jc[e.level-1];n.button("fair","\u516C\u5E73\u6311\u6218",687,297,218,()=>t.go("records",{index:ze.findIndex(o=>o.id===a),fair:!0}),{primary:!0,size:21}),e.note=i?.me?"\u6211\u7684\u6392\u540D\u3000"+i.me.rank+"\u3000\xB7\u3000"+r(i.me):"\u53EA\u6536\u5F55\u6838\u9A8C\u901A\u8FC7\u7684\u516C\u5E73\u6311\u6218\u4E0E\u6709\u6548\u7ADE\u9010\u3002"}var ws={titles:{rooms:"\u597D\u53CB\u623F\u95F4",room:"\u540C\u884C\u4E91\u821F",create:"\u521B\u5EFA\u623F\u95F4",invite:"\u540C\u884C\u9080\u8BF7",rankings:"\u6392\u884C\u699C"},hints:{rooms:["create","\u53EF\u5EFA\u516C\u5F00\u623F\uFF0C\u6216\u7528\u53E3\u4EE4\u9080\u8BF7\u4E00\u4F4D\u65C5\u4F34\u3002"],create:["private","\u9009\u62E9\u53E3\u4EE4\u623F\uFF0C\u53EA\u6709\u77E5\u9053\u53E3\u4EE4\u7684\u4EBA\u624D\u80FD\u52A0\u5165\u3002"],invite:["join","\u786E\u8BA4\u540E\u624D\u4F1A\u52A0\u5165\u3002\u79C1\u5BC6\u623F\u95F4\u8FD8\u9700\u5411\u597D\u53CB\u7D22\u53D6\u53E3\u4EE4\u3002"],room:["ready","\u53CC\u65B9\u51C6\u5907\u540E\u81EA\u52A8\u51FA\u53D1\uFF0C\u8D5B\u4E2D\u4E0D\u80FD\u6682\u505C\u3002"],queue:["leave","\u914D\u5BF9\u540E\u7ACB\u5373\u5012\u8BA1\u65F6\u3002\u7B49\u5F85\u65F6\u53EF\u70B9\u53D6\u6D88\u5339\u914D\u3002"],rematch:["rematch","\u9080\u8BF7\u539F\u6765\u7684\u65C5\u4F34\u518D\u8D5B\u4E00\u7A0B\uFF0C\u5339\u914D\u5C40\u4F1A\u91CD\u65B0\u914D\u5BF9\u3002"],rankings:["board1","\u70B9\u822A\u7EBF\u5F97\u5206\u6216\u7528\u65F6\uFF0C\u53EF\u518D\u70B9\u9876\u90E8\u5207\u6362\u5173\u5361\u3002"]},rooms:Gp,create:Hp,invite:Wp,room:qp,rankings:Jp,refreshBoard:To};async function Ru(n,t,e){let i;try{return await Promise.race([n,new Promise(s=>{i=setTimeout(()=>{s(null),e&&n.then(e).catch(()=>{})},t)})])}finally{clearTimeout(i)}}function Iu({prefs:n,storage:t,sdk:e,dev:i,time:s,save:r,notice:a,change:o,showRoom:h,launchRoom:c,page:l,isVisible:u}){let f=globalThis.__COMPETITION_CONFIG__,d=!i&&!!f?.competitionEnabled&&f.game===ni,m,x,p=!1,g=!1,_,b=!1,M=-1/0,v=-1/0,y=-1/0,T=()=>l()?.journal,E=async(N,H=!1)=>{if(!(!d||p)){if(m)await m.recover(),await Promise.all([m.messages(),m.refreshWallet(),m.refreshRoom()]),N||T()?.notify("\u65C5\u5386\u5DF2\u66F4\u65B0");else{x??(x=wu({storage:t,sdk:e,time:s,change:o,notice:a}).finally(()=>{x=null}));let k=H?await Ru(x,2700):await x;if(!k)throw Error("\u4E91\u7AEF\u8FDE\u63A5\u8D85\u65F6");if(p){await k.close();return}m=k,v=y=s(),nn(m.seat)&&await h()}o(),N&&N!=="match"&&!nn(m.seat)&&T()?.go(N),N==="match"&&T()?.notify("\u5DF2\u8FDE\u63A5\uFF0C\u8BF7\u70B9\u968F\u673A\u5339\u914D"),C()}};function w(N,H){m&&(N==="rankings"&&ws.refreshBoard(T(),H),N==="rooms"&&m.list().catch(k=>{H.error=k.message,o()}),["race","lobby","people","inbox"].includes(N)&&(v=-1/0),["shop","tasks","wheel","profile"].includes(N)&&(y=-1/0),C())}async function S(){if(!m||b||!u()||m.driver||p)return;let N=T()?.active,H=["race","lobby","inbox","people","room","rooms","message","contact"].includes(N),k=s();if(!(k-v<(H?4200:36e3)&&k-y<6e4)){b=!0;try{k-v>=(H?4200:36e3)&&(v=k,await m.messages()),!m.locked&&k-y>=6e4&&(y=k,await m.refreshWallet())}catch(z){H&&T()?.notify(z.message)}finally{b=!1}}}function C(){if(!m||p||!u()||g||m.driver)return;let N=m.seat;if(N?.status==="playing"){g=!0,Promise.resolve(c(N)).catch(k=>a(k.message)).finally(()=>{g=!1});return}let H=s();N&&(N.status==="waiting"||!N.quickMatch&&!N.rematch&&T()?.active==="room")&&H-M>(N.status==="waiting"?750:3e3)&&(M=H,m.refreshRoom().then(k=>{k?.status==="playing"&&C()}).catch(()=>{})),S()}async function P(){if(d){_??(_=setInterval(C,285));try{await E(null,!0)}catch{a("\u4E91\u7AEF\u6682\u672A\u8FDE\u63A5 \xB7 \u6B63\u5728\u4F7F\u7528\u672C\u673A\u65C5\u5386\uFF0C\u53EF\u5230\u7ADE\u9010\u91CD\u8FDE")}}}async function L(N,H=!1){let k=m,z;try{z=await Ru(k.start(N,H),2200,X=>k.cancel(X))}catch(X){if(X.code!=="SERVICE_UNAVAILABLE"||H)throw X}if(!z&&H)throw Error("\u516C\u5E73\u6311\u6218\u9700\u8054\u7F51\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5");return z}function U(N){return Object.defineProperties(N,{wallet:{get:()=>m?.wallet??n.wallet},playerId:{get:()=>m?.playerId},nickname:{get:()=>m?.mail?.me.name??n.nickname},completed:{get:()=>m?.wallet.clears??n.completed},number:{get:()=>m?.mail?.me.publicId??"\u672C\u673A "+n.localId},now:{value:()=>m?.now()??Date.now()},networkEnabled:{value:d},club:{get:()=>m},purchase:{get:()=>m?.order},connect:{value:E},beforeBack:{value:H=>H==="room"&&jc(T())},visit:{value:w},resetTutorial:{value:()=>{m?m.remember(0):n.seen=0,r()}},prefs:{value:n},save:{value:r},time:{value:s},asyncRename:{value:async H=>!H||/[\u0000-\u001f]/u.test(H)?"\u8BF7\u586B\u5199\u6635\u79F0":m?m.rename(H):(n.nickname=H,await r()?"\u5DF2\u66F4\u6362\u6635\u79F0":"\u5DF2\u66F4\u6362\u6635\u79F0 \xB7 \u4EC5\u672C\u6B21\u6709\u6548")}})}async function O(){p=!0,clearInterval(_),await m?.close()}return{bind:U,tick:C,init:P,close:O,connect:E,begin:L,get club(){return m},get enabled(){return d},get seen(){return m?.seen??n.seen},learn(N){m?m.remember(N):(n.seen=N,r())}}}function Zp(n,t,e,i){let{d:s,x:r,speed:a,time:o}=n;if(Object.assign(n,t),t.status!=="playing")return;let h=Math.max(0,(e-t.tick)/120),c=Math.min(.42,h),l=Math.min(t.length,t.d+t.speed*c),u=Math.max(0,Math.min(i+1/120,t.time+c-o)),f=s+a*u,d=1-Math.exp(-i*14);n.d=Math.min(t.length,Math.abs(l-f)>24?l:f+(l-f)*d),n.x=r+(t.x+t.vx*Math.min(c,.1)-r)*d,n.time+=c,n.air=Math.max(0,t.air-c*Math.min(1,t.speed/26)),n.phase=Math.max(0,t.phase-c)}function Pu(n,t){let e=n.seat,{code:i,you:s}=e,r=(S,C)=>_u(S.state.mode,S.state.seed,S.state.lanes[C]),a=r(e,s),o={mode:"online",code:i,done:!1,matched:!!e.quickMatch,countdown:3,notice:"",latency:0};a.race=o,a.rival=r(e,1-s);let h=a.rival,c=!1,l=!1,u=!1,f=[],d=-1/0,m=0,x=a.tick,p=!1,g=!1,_=0,b=null,M=()=>{c=!0,n.driver===v&&(n.driver=null)},v={run:a,tick:w,stop:M};n.driver=v;function y(S,C){c||(a.status="failed",a.reason=S,o.done=!0,o.cancelled=!0,o.reason=S,o.interrupted=!0,o.countdown=0,a.events.length=0,M(),C?n.detach():n.forget().catch(()=>{}))}function T(S,C){if(!S||c)return;let P=S.state,L=S.serverNow-S.startedAt+Math.min(C*.5,70)-S.arrived;if(m=Math.abs(L-m)>140?L:m+(L-m)*.18,o.latency=C,_=0,u=!1,P){let U=r(S,s),O=U.tick;if(h=r(S,1-s),h.name=S.players[1-s]?.nickname||S.players[1-s]?.name||"\u65C5\u4F34",S===e&&(a.rival={...h}),O<x&&U.status==="playing"&&S.status==="playing"&&f.unshift({input:{},ticks:x-O}),O>x){let N=O-x;for(;f.length&&N>=f[0].ticks;)N-=f.shift().ticks;if(N&&f.length){let{input:H,ticks:k}=f[0];f[0]={ticks:k-N,input:{steer:H.steer,throttle:H.throttle}}}}x=O,S.status==="playing"&&U.status==="playing"&&vu(U,f),Object.assign(a,U)}S.status!=="playing"&&(a.rival=h,o.done=!0,o.cancelled=S.status!=="finished",o.rating=S.results?.[s],a.status==="playing"&&(a.status="failed",a.reason="\u7ADE\u9010\u4E2D\u6B62"),M(),n.refreshWallet().catch(()=>{}))}async function E(){l=!0,d=t();let S;if(!u&&f.length&&n.seat.state.lanes[s].status==="playing"){let C=[],P=0;for(let L of f){let U=Math.min(L.ticks,146-P);if(C.push({input:L.input,ticks:U}),P+=U,P>=146||C.length>=52)break}S={seq:n.seat.seq+1,action:{start:x,frames:C}}}try{let C=await n.sync(i,S);T(C,t()-d)}catch(C){if(c)return;if(pr(C)&&!(S&&C.code==="MATCH_CLOSED")||Eo(C)){y(C.message,Eo(C));return}u=!0,_++}finally{l=!1}}function w(S,C){if(c)return;if(u&&t()-n.syncedAt>13e3){y("\u8FDE\u63A5\u4E2D\u65AD \xB7 \u5230\u7ADE\u9010\u9875\u6062\u590D\u623F\u95F4",!0);return}let P=t(),L=P+m,U=xu(L);if(o.countdown=Math.min(3,Math.max(0,Math.ceil((Yc-L)/1e3))),a.events.length=0,!o.countdown&&a.status==="playing"){p||(p=!!S.jump),g||(g=!!S.skill);let N=U-a.tick;if(N>0){if(N>18){let z=a.tick;_i(a,{},N-10),a.tick>z&&dr(f,{},a.tick-z),N=10}let H={steer:S.steer||0,throttle:S.throttle||0,jump:p,skill:g},k=a.tick;_i(a,H,N),a.tick>k&&dr(f,H,a.tick-k),p=g=!1}}a.tick-x>280&&(f=[],x=a.tick,u=!0),b!==o.countdown&&((o.countdown||b)&&a.events.push({type:"count",value:o.countdown}),b=o.countdown),Zp(a.rival,h,U,C);let O=u?Math.min(2e3,Math.max(120,_*250)):o.countdown?440:a.status==="playing"||f.length?164:420;!l&&P-d>=O&&E(),o.notice=u||P-n.syncedAt>2200?"\u6B63\u5728\u91CD\u65B0\u8FDE\u63A5":a.status!=="playing"?"\u7B49\u5F85\u65C5\u4F34\u62B5\u8FBE":""}return T(e,0),v}var $p={hub:[["records","\u5728\u822A\u7A0B\u624B\u8BB0\u91CC\u67E5\u770B\u6700\u4F73\u6210\u7EE9\uFF0C\u4E5F\u53EF\u4EE5\u5411\u670B\u53CB\u5206\u4EAB\u822A\u7EBF\u3002"]],profile:[["attributes","\u53EF\u5BF9\u7167\u82F1\u96C4\u7684\u521D\u59CB\u5C5E\u6027\uFF0C\u67E5\u770B\u914D\u88C5\u52A0\u6210\u3002"],["inventory","\u70B9\u8FDB\u88C5\u626E\u66F4\u6362\u5934\u50CF\u548C\u88C5\u9970\u3002"]],heroes:[["pose","\u8F7B\u89E6\u753B\u4E2D\u7684\u65C5\u4F34\uFF0C\u7FFB\u770B\u51CC\u7A7A\u4E0E\u6B22\u5E86\u7B49\u59FF\u6001\u3002"],["attributes","\u8FD9\u91CC\u80FD\u770B\u5230\u82F1\u96C4\u7684\u521D\u59CB\u80FD\u529B\u548C\u672C\u6B21\u914D\u88C5\u7684\u53D8\u5316\u3002"],["choose","\u5DF2\u62E5\u6709\u7684\u65C5\u4F34\u53EF\u4EE5\u76F4\u63A5\u51FA\u6218\uFF0C\u4E5F\u53EF\u4EE5\u7528\u91D1\u5E01\u63D0\u524D\u89E3\u9501\u3002"]],attributes:[["compare","\u5BF9\u6BD4\u521D\u59CB\u8D64\u72D0\uFF0C\u67E5\u770B\u4E0D\u540C\u82F1\u96C4\u548C\u914D\u88C5\u7684\u5DEE\u5F02\u3002"],["guide","\u6210\u957F\u6307\u5357\u8BF4\u660E\u6D88\u8017\u3001\u6062\u590D\u548C\u516C\u5E73\u6311\u6218\u89C4\u5219\u3002"]],gear:[["helmet","\u5934\u76D4\u80FD\u51CF\u8F7B\u78B0\u649E\u4F24\u5BB3\uFF0C\u5C24\u5176\u9002\u5408\u91D1\u95E8\u548C\u843D\u77F3\u3002"],["angel","\u5B88\u62A4\u5929\u4F7F\u6BCF\u7A0B\u53EA\u80FD\u590D\u6D3B\u4E00\u6B21\uFF0C\u8BB0\u5F97\u7A7F\u6234\u3002"]],runes:[["forge","\u5408\u5E76\u4E09\u679A\u540C\u540D\u540C\u9636\u788E\u7247\uFF0C\u5DF2\u4F69\u6234\u7684\u7B26\u6587\u4F1A\u540C\u6B65\u5347\u9636\u3002"],["shop","\u96C6\u5E02\u53EF\u76F4\u63A5\u4E70\u788E\u7247\uFF0C\u59D4\u6258\u3001\u5347\u7EA7\u4E0E\u8F6C\u76D8\u4E5F\u80FD\u83B7\u5F97\u3002"]],talents:[["reset","\u53EF\u4EE5\u514D\u8D39\u6D17\u70B9\uFF0C\u6240\u6709\u5DF2\u5206\u914D\u7684\u70B9\u6570\u90FD\u4F1A\u8FD4\u8FD8\u3002"]],tasks:[["weekly","\u6BCF\u5468\u4E00\u96F6\u70B9\u91CD\u7F6E\uFF0C\u5B8C\u6210\u59D4\u6258\u8981\u5728\u5237\u65B0\u524D\u9886\u53D6\u3002"],["career","\u65C5\u9014\u59D4\u6258\u4F1A\u4E00\u76F4\u8BB0\u5F55\uFF0C\u8FBE\u6210\u76EE\u6807\u540E\u9886\u53D6\u4E00\u6B21\u3002"]],wheel:[["odds","\u62BD\u53D6\u524D\u53EF\u4EE5\u5148\u770B\u5956\u54C1\u548C\u6982\u7387\uFF0C\u6BCF\u5929\u96F6\u70B9\u5237\u65B0\u6B21\u6570\u3002"]],shop:[["equip","\u70B9\u4EF7\u683C\u5148\u770B\u786E\u8BA4\u5355\uFF0C\u786E\u8BA4\u540E\u624D\u6263\u9664\u91D1\u5E01\u3002"],["cat4","\u9009\u62E9\u58F0\u5149\uFF0C\u53EF\u8BD5\u542C\u94C3\u97F3\u548C\u9884\u89C8\u6ED1\u884C\u7279\u6548\u3002"],["cat5","\u70B9\u4E3B\u9898\uFF0C\u518D\u9009\u4E00\u5E45\u753B\u6216\u4E00\u79CD\u8F6C\u573A\u6765\u9884\u89C8\u3002"]],inventory:[["switch","\u53EF\u4ECE\u884C\u56CA\u524D\u5F80\u96C6\u5E02\uFF0C\u8D2D\u4E70\u66F4\u591A\u88C5\u626E\u548C\u788E\u7247\u3002"]],tune:[["leftHand","\u5207\u6362\u64CD\u4F5C\u4FA7\uFF0C\u5927\u5706\u5370\u548C\u6280\u80FD\u952E\u4F1A\u4E00\u8D77\u6362\u8FB9\u3002"],["sensitivity","\u7528\u7075\u654F\u5EA6\u8C03\u6574\u8F6C\u5411\u5E45\u5EA6\u3002"],["transitions","\u53EF\u968F\u65F6\u5173\u95ED\u7FFB\u9875\u8F6C\u573A\uFF0C\u51CF\u5C11\u753B\u9762\u8FD0\u52A8\u3002"],["resetGuide","\u70B9\u91CD\u65B0\u5B66\u4E60\uFF0C\u6062\u590D\u5F53\u524D\u65C5\u4EBA\u7684\u5168\u90E8\u65B0\u624B\u63D0\u793A\u3002"]],records:[["mode","\u5207\u6362\u5230\u516C\u5E73\u6311\u6218\uFF0C\u6838\u9A8C\u540E\u7684\u901A\u5173\u6216\u65E0\u5C3D\u6210\u7EE9\u53EF\u4EE5\u4E0A\u699C\u3002"]],race:[["recover","\u65AD\u7EBF\u65F6\u6BD4\u8D5B\u4ECD\u4F1A\u7EE7\u7EED\uFF0C\u5728\u8FD9\u91CC\u91CD\u65B0\u63A5\u5165\u539F\u623F\u95F4\u3002"],["sync","\u5237\u65B0\u4E91\u7AEF\u65C5\u5386\u3002\u82E5\u6709\u672A\u6536\u56DE\u7684\u56DE\u6267\uFF0C\u5C06\u5148\u6838\u5BF9\u7ED3\u679C\u3002"],["relay","\u540C\u4E00\u8BBE\u5907\u4E24\u4EBA\u8F6E\u6D41\u6311\u6218\uFF0C\u4E2D\u9014\u4F1A\u505C\u4E0B\u6765\u4EA4\u63A5\u3002"]],rooms:[["code","\u62FF\u5230\u623F\u95F4\u7801\u540E\u5728\u8FD9\u91CC\u8F93\u5165\u3002\u53E3\u4EE4\u4F1A\u5728\u786E\u8BA4\u52A0\u5165\u540E\u5355\u72EC\u8BE2\u95EE\u3002"],["join0","\u70B9\u52A0\u5165\u67E5\u770B\u9080\u8BF7\uFF0C\u786E\u8BA4\u540E\u624D\u8FDB\u5165\u623F\u95F4\u3002"]],room:[["share","\u53EA\u5206\u4EAB\u623F\u95F4\u7801\uFF0C\u53E3\u4EE4\u8BF7\u79C1\u4E0B\u544A\u77E5\u65C5\u4F34\u3002"],["recruit","\u516C\u5F00\u623F\u53EF\u5230\u5927\u5385\u53D1\u5E03\u9080\u8BF7\uFF0C\u9080\u8BF7\u5728\u7EBF\u65C5\u4F34\u540C\u6E38\u3002"],["invite","\u5728\u65C5\u4F34\u540D\u518C\u91CC\u70B9\u5F00\u597D\u53CB\u540D\u7247\uFF0C\u5355\u72EC\u9080\u8BF7\u5165\u623F\u3002"],["leave","\u8FD9\u91CC\u53EF\u4EE5\u9000\u51FA\u7B49\u5F85\u4E2D\u7684\u623F\u95F4\u3002"]],rankings:[["route","\u70B9\u822A\u7EBF\u540D\uFF0C\u5207\u6362\u8981\u67E5\u770B\u7684\u5173\u5361\u3002"],["fair","\u516C\u5E73\u6311\u6218\u7EDF\u4E00\u8D77\u70B9\uFF0C\u53EA\u6709\u7ECF\u6838\u9A8C\u7684\u6210\u7EE9\u624D\u4F1A\u4E0A\u699C\u3002"]],people:[["member0","\u70B9\u5F00\u540D\u7247\u5C31\u80FD\u5199\u79C1\u4FE1\u6216\u9080\u8BF7\u540C\u884C\u3002"],["outgoing","\u5728\u5DF2\u53D1\u51FA\u9875\u70B9\u540D\u7247\uFF0C\u53EF\u4EE5\u64A4\u56DE\u597D\u53CB\u7533\u8BF7\u3002"]],inbox:[["invites","\u540C\u884C\u9080\u8BF7\u4F1A\u653E\u5728\u8FD9\u91CC\uFF0C\u6253\u5F00\u540E\u53EF\u67E5\u770B\u623F\u95F4\u3002"],["bulletin","\u5728\u8FD9\u91CC\u8BFB\u9A7F\u7AD9\u516C\u544A\uFF0C\u5E26\u5956\u52B1\u7684\u516C\u544A\u5355\u72EC\u653E\u5728\u8865\u507F\u9875\u3002"],["requests","\u70B9\u597D\u53CB\u7533\u8BF7\uFF0C\u67E5\u770B\u53D1\u6765\u8BF7\u6C42\u7684\u65C5\u4EBA\u3002"]],message:[["join","\u5148\u67E5\u770B\u9080\u8BF7\uFF0C\u786E\u8BA4\u540E\u624D\u4F1A\u52A0\u5165\u623F\u95F4\u3002"]],lobby:[["stickers","\u88C5\u5907\u98CE\u94C3\u5BC4\u8BED\u540E\u53EF\u4EE5\u53D1\u9001\u4E09\u79CD\u8868\u60C5\u3002"]]};function Du(n,t,e,i,s){let r=h=>i.find(c=>c.id===h),a=[];function o(h,c,l=t+"/"+h){let u=r(h);u&&!a.some(f=>f.control===u)&&a.push({key:l,control:u,text:c})}if(t==="create"&&n.private&&o("open","\u70B9\u5EFA\u7ACB\u623F\u95F4\uFF0C\u518D\u8BBE\u7F6E 4 \u81F3 64 \u4F4D\u53E3\u4EE4\u3002","create/password"),t==="create"&&!n.private&&n.visitedType&&o("open","\u516C\u5F00\u623F\u4F1A\u51FA\u73B0\u5728\u623F\u95F4\u5217\u8868\uFF0C\u53EF\u5728\u5927\u5385\u53D1\u5E03\u9080\u8BF7\u3002","create/public"),t==="room"&&s?.seat?.players.length===1&&o("share","\u53EF\u4EE5\u5206\u4EAB\u9080\u8BF7\u94FE\u63A5\uFF0C\u53E3\u4EE4\u4E0D\u4F1A\u968F\u94FE\u63A5\u53D1\u51FA\u3002"),t==="lobby"&&s?.seat?.visibility==="public"&&s.seat.status==="waiting"&&!s.seat.locked&&!s.seat.quickMatch&&o("invite","\u70B9\u53D1\u5E03\u9080\u8BF7\uFF0C\u786E\u8BA4\u540E\u5927\u5385\u91CC\u7684\u65C5\u4EBA\u5C31\u80FD\u770B\u5230\u3002"),t==="contact"){let h=r("relation")?.title.split(" \xB7 ")[0];h&&o("relation",{\u6DFB\u52A0\u597D\u53CB:"\u53D1\u9001\u597D\u53CB\u7533\u8BF7\uFF0C\u7B49\u5BF9\u65B9\u540C\u610F\u540E\u5C31\u80FD\u5728\u597D\u53CB\u9875\u627E\u5230\u3002",\u64A4\u56DE\u7533\u8BF7:"\u53EF\u4EE5\u64A4\u56DE\u5C1A\u672A\u88AB\u63A5\u53D7\u7684\u7533\u8BF7\u3002",\u540C\u610F\u7533\u8BF7:"\u70B9\u540C\u610F\u7ED3\u4E3A\u597D\u53CB\uFF0C\u4E5F\u53EF\u4EE5\u5A49\u62D2\u7533\u8BF7\u3002",\u89E3\u9664\u597D\u53CB:"\u70B9\u8FD9\u91CC\u53EF\u89E3\u9664\u597D\u53CB\u5173\u7CFB\uFF0C\u9700\u518D\u786E\u8BA4\u4E00\u6B21\u3002"}[h],"contact/"+h),s?.seat?.status==="waiting"&&!s.seat.quickMatch&&o("invite","\u5411\u8FD9\u4F4D\u65C5\u4EBA\u5BC4\u51FA\u623F\u95F4\u9080\u8BF7\uFF0C\u4E0D\u4F1A\u9644\u4E0A\u53E3\u4EE4\u3002"),o("write","\u5199\u4E00\u5C01\u53EA\u6709\u4F60\u4E0E\u5BF9\u65B9\u80FD\u8BFB\u5230\u7684\u79C1\u4FE1\u3002"),o("stickers","\u5DF2\u88C5\u5907\u7684\u8868\u60C5\u4E5F\u53EF\u4EE5\u901A\u8FC7\u79C1\u4FE1\u5BC4\u51FA\u3002")}if(t==="tasks"){let h=i.find(c=>c.title==="\u9886\u53D6");h&&o(h.id,"\u5B8C\u6210\u59D4\u6258\u540E\u70B9\u9886\u53D6\uFF0C\u91D1\u5E01\u4E0E\u788E\u7247\u4F1A\u76F4\u63A5\u653E\u8FDB\u884C\u56CA\u3002","tasks/reward")}t==="inventory"&&r("equip")?.title==="\u53BB\u9576\u5D4C"&&o("equip","\u70B9\u53BB\u9576\u5D4C\uFF0C\u9009\u62E9\u9636\u7EA7\u5E76\u4F69\u6234\u8FD9\u79CD\u7B26\u6587\u3002","inventory/socket"),t==="wheel"&&r("spin")?.title?.includes("\u91D1\u5E01")&&o("spin","\u4ECA\u65E5\u514D\u8D39\u6B21\u6570\u5DF2\u7528\u5B8C\u3002\u82B1\u91D1\u5E01\u524D\u4F1A\u518D\u6B21\u786E\u8BA4\u3002","wheel/paid"),t==="shop"&&r("preview")?.title==="\u8BD5\u542C"&&o("preview","\u6253\u5F00\u97F3\u6548\uFF0C\u518D\u70B9\u8BD5\u542C\uFF0C\u542C\u4E00\u542C\u62FE\u661F\u65F6\u7684\u58F0\u97F3\u3002","shop/listen"),t==="gear"&&r("bracer")?.title==="\u7A7F\u6234"&&o("bracer","\u8D2D\u5165\u540E\u70B9\u7A7F\u6234\uFF0C\u4E0B\u6B21\u542F\u7A0B\u5373\u53EF\u51CF\u4F24\u3002","gear/wear"),e&&o(e[0],e[1],t);for(let[h,c]of $p[t]??[])o(h,c);return a}function Kp(n,t,e,i){let s=ti(t.now()),r=i.lastSign!==s||Wi.some(o=>i[o.period][o.stat]>=o.target&&!i[o.period].claims.includes(o.id));[["heroes","\u82F1\u96C4",0],["gear","\u88C5\u5907",1],["runes","\u7B26\u6587",2],["talents","\u5929\u8D4B",3,rr(i)>0],["tasks","\u59D4\u6258",4,r],["wheel","\u8F6C\u76D8",11,i.lastDraw!==s],["inventory","\u884C\u56CA",12],["shop","\u96C6\u5E02",5]].forEach(([o,h,c,l],u)=>{n.button(o,h,414+u%2*271,99+Math.floor(u/2)*66,248,()=>t.go(o),{height:55,size:26,icon:c,dot:l})}),n.button("records","\u822A\u7A0B\u624B\u8BB0",132,297,196,()=>t.go("records"),{icon:13,small:!0}),e.note=t.host.playerId?"\u4E91\u7AEF\u65C5\u5386 \xB7 \u5956\u52B1\u4E0E\u88C5\u5907\u968F\u65C5\u4EBA\u7F16\u53F7\u4FDD\u5B58":"\u672C\u673A\u65C5\u5386 \xB7 \u901A\u8FC7\u7B2C\u4E00\u9053\u65AD\u5D16\u540E\u7ED3\u7B97\u6210\u957F\u5956\u52B1"}function jp(n,t){let e=["\u65C5\u4F34\u56FE\u9274","\u51CC\u7A7A","\u6B22\u5E86","\u60DC\u522B"],r=t.index;if(t.pose??(t.pose=0),!t.pose)n.hero(r,211,193,253,24);else{let a=["#ffad63","#93daff","#8effc9","#d6a7ff"][r];n.panel(85,67,253,253,.82,24);let{c:o}=n;o.save(),n.rect(85,67,253,253,24),o.clip(),o.globalAlpha*=.21,n.hero(r,211,193,253,24),o.restore();for(let l=0;l<2;l++)n.circle(211,184,95+l*8,null,a+"70",1);for(let l=0;l<14;l++){let u=l*Math.PI/7+.35*n.t,f=l%2?95:103;n.star(211+f*Math.cos(u),184+f*Math.sin(u),l%3?2:6,a)}let h=n.t*2,c=[0,5,4,1][t.pose]*Math.sin(h);n.pose(r,211,180+c,206,t.pose-1)}n.panel(128,274,166,35,.85,16),n.label("\u2039  "+e[t.pose]+"  \u203A",211,291,18,Zt,146),n.hit("pose","\u5207\u6362\u52A8\u4F5C \xB7 "+e[t.pose],211,193,244,248,()=>{t.pose=(t.pose+1)%4})}function Qp(n,t,e,i){let s=or(i);e.index??(e.index=be.indexOf(s));let r=be[e.index],a=en(i,r.id,t.now()),o=r.id===s.id,h=Pn({...i,equipped:{...i.equipped,\u82F1\u96C4:r.id}});n.button("trial","\u514D\u8D39\u8BD5\u73A9",527,33,185,()=>t.host.trial(r.id),{height:44,icon:15,small:!0}),jp(n,e);for(let[l,u]of be.entries()){let d=99+l*66;n.hero(l,45,d,52,12,l===e.index?fe:Vt),l===e.index&&n.star(69,d-22,8),n.hit(u.id,u.name+" \xB7 "+u.skill,45,d,70,64,()=>{e.index=l})}n.panel(361,68,460,187,.89),n.label(r.name,397,105,32,Vt,100,"left"),n.label(r.role,484,106,20,Zt,150,"left"),n.label(o?"\u51FA\u6218\u4E2D":a?"\u5DF2\u89E3\u9501":"\u7B49\u7EA7 "+r.level+" \u89E3\u9501",723,104,19,fe,145),n.rule(592,130,405),n.icon(r.icon,409,172,71,!0),n.label(r.skill+"  \xB7  "+r.cost+" \u80FD\u91CF  \xB7  "+Number((r.cd*(1-h.cooldown)).toFixed(1))+" \u79D2\u51B7\u5374",456,159,20,Vt,344,"left"),n.wrap(r.detail,456,190,18,340,2,Zt),n.button("attributes","\u5C5E\u6027",433,297,143,()=>t.go("attributes",{hero:r.id}),{icon:13,small:!0});let c=()=>a?t.tx(r.id==="fox"?"unequip":"equip",r.id==="fox"?s.id:r.id):t.buy(r);n.button("choose",o?"\u6B63\u5728\u540C\u884C":a?"\u51FA\u6218":"\u63D0\u524D\u89E3\u9501 \xB7 "+r.price,676,297,278,c,{primary:!0,disabled:o}),e.note="\u751F\u547D "+h.health+"\u3000\u80FD\u91CF "+h.energy+"\u3000\u8D77\u8DF3\u6D88\u8017 "+h.jumpCost+"\u3000"+Gi("airTime",h.airTime)}function t0(n,t,e,i){Oc.forEach((s,r)=>{let a=154+r*268,o=en(i,s.id,t.now()),h=i.equipped[s.slot]===s.id;n.panel(a-124,72,248,251,.89),n.icon(s.icon,a,118,102,!0),n.label(s.name,a,174,22,Vt),n.wrap(s.detail,a,204,17,211,3,Zt,"center"),n.button(s.id,o?h?"\u5378\u4E0B":"\u7A7F\u6234":s.price+" \u91D1\u5E01",a,286,187,()=>o?t.tx(h?"unequip":"equip",s.id):t.buy(s),{primary:!h,size:20}),h&&(n.star(a+90,103,9),n.label("\u5DF2\u7A7F\u6234",a+80,135,16,fe))}),n.button("attributes","\u67E5\u770B\u5C5E\u6027",529,33,166,()=>t.go("attributes"),{small:!0,height:42}),e.note="\u6BCF\u6B21\u51FA\u53D1\u524D\u7A7F\u6234\uFF0C\u4EC5\u5355\u4EBA\u65C5\u5386\u751F\u6548\u3002\u516C\u5E73\u6311\u6218\u3001\u7ADE\u9010\u4E0D\u4F7F\u7528\u8FD9\u4E9B\u52A0\u6210\u3002"}function e0(n,t,e,i){let s=e.hero??or(i).id;n.button("guide","\u6210\u957F\u6307\u5357",414,33,134,()=>t.go("guide"),{height:43,small:!0});let r=Pn({...i,equipped:{...i.equipped,\u82F1\u96C4:s}}),a=be.findIndex(l=>l.id===s),o=Pn({...zi(),equipped:{\u82F1\u96C4:s}}),h=e.compare?Pn():o;n.hero(a,149,165,185,20),n.button("compare",e.compare?"\u5BF9\u6BD4\u521D\u59CB\u8D64\u72D0":"\u5BF9\u6BD4\u521D\u59CB"+be[a].name,149,294,215,()=>{e.compare=!e.compare},{small:!0,selected:!!e.compare}),n.panel(281,72,530,247,.91),Object.keys(sr).slice(e.extended?6:0,e.extended?12:6).forEach((l,u)=>{let f=305+u%2*250,d=101+Math.floor(u/2)*80,m=(p,g)=>Gi(l,p,g).slice(sr[l].length+1),x=r[l]-h[l];n.label(sr[l],f,d,18,Zt,118,"left"),n.label(m(r[l]),f+221,d,22,fe,100,"right"),n.label("\u521D\u59CB "+m(h[l]),f,d+27,17,"#d0dcfa",132,"left"),n.label(x?m(x,!0):"\u2014",f+221,d+27,17,x?Vt:"#96a4c3",94,"right"),u<4&&n.rule(f+111,d+47,225)}),n.button("more",e.extended?"\u57FA\u7840\u5C5E\u6027":"\u6269\u5C55\u5C5E\u6027",566,33,144,()=>{e.extended=!e.extended},{small:!0,height:42}),e.note="\u8D64\u6676\u51CF\u4F24 "+Math.round((r.armor+Number(r.bracer)*.08)*100)+"%\u3000\u843D\u661F\u4E0E\u91D1\u95E8\u51CF\u4F24 "+Math.round((r.armor+Number(r.helmet)*.1)*100)+"%\u3000\u5B88\u62A4 "+Number(r.angel)+" \u6B21"}function n0(n,t,e,i){e.rune??(e.rune=0),e.rank??(e.rank=0);let s=tn[e.rune],r=zn(s,e.rank),a=i.fragments[r]||0,o=i.sockets.includes(r);tn.forEach((h,c)=>{let l=99+Math.floor(c/3)*174,u=100+c%3*67,f=i.sockets.some(d=>d.startsWith(h.id+"-"));n.button(h.id,h.name,l,u,156,()=>{e.rune=c,e.rank=Number(i.sockets.find(d=>d.startsWith(h.id+"-"))?.split("-")[1]||0)},{selected:c===e.rune,icon:h.icon,dot:f,small:!0})}),n.button("shop","\u8D2D\u5165\u788E\u7247",186,297,232,()=>t.go("shop",{category:2}),{icon:11,small:!0}),n.panel(366,68,455,255,.92),Vn.forEach((h,c)=>{let l=zn(s,c);n.button("grade"+c,h,419+c*87,109,78,()=>{e.rank=c},{selected:e.rank===c,size:17,height:58,detail:"\xD7 "+(i.fragments[l]||0)})}),n.icon(s.icon,460,205,106,!0),n.label(Vn[e.rank]+" \xB7 "+s.name+(o?"   \u5DF2\u9576\u5D4C":""),648,181,24,Vt,275),n.label(Gi(s.stat,s.gain*(e.rank+1),!0),648,222,22,fe),n.button("socket",o?"\u5378\u4E0B":"\u9576\u5D4C",487,283,182,()=>t.tx("socket",r),{primary:!0,disabled:!a}),n.button("forge","\u5408\u6210\u5347\u9636",697,283,185,()=>t.confirm("\u5408\u6210"+Vn[e.rank+1]+" \xB7 "+s.name,"\u6D88\u8017 3 \u679A"+Vn[e.rank]+"\u788E\u7247"+(o?"\uFF0C\u540C\u65F6\u66FF\u6362\u5DF2\u9576\u5D4C\u7684\u7B26\u6587\u3002":"\u3002"),async()=>{await t.tx("forge",r),t.wallet().fragments[zn(s,e.rank+1)]&&e.rank++},"\u5408\u6210",s.icon),{disabled:a<3||e.rank===Vn.length-1,size:20}),n.label("\u5DF2\u9576\u5D4C "+i.sockets.length+" / 3",522,33,21,Vt),e.note="\u540C\u79CD\u7B26\u6587\u53EA\u4F69\u6234\u4E00\u679A\u3000\xB7\u3000\u5347\u9636\u9700\u8981 3 \u679A\u540C\u540D\u540C\u9636\u788E\u7247"}function i0(n,t,e,i){e.node??(e.node=0);let{c:s}=n;n.rect(6,70,550,257,42),n.paint(n.grad(0,70,0,327,"#05153216","#05153282","#0719326b"));let r=Qn[e.node],a=rr(i);n.label("\u5929\u8D4B\u70B9 "+a,349,33,21,Vt),n.button("reset","\u514D\u8D39\u91CD\u7F6E",535,33,153,()=>t.confirm("\u91CD\u7F6E\u5929\u8D4B","\u8FD4\u8FD8\u6240\u6709\u5DF2\u5206\u914D\u7684\u5929\u8D4B\u70B9\u3002",()=>t.tx("reset"),"\u91CD\u7F6E",3),{height:42,small:!0}),n.panel(565,75,253,246,.9);let o=c=>({x:110+c.tier*126,y:115+c.tree*83+Math.sin(c.tier*5.2+c.tree*2)*11});s.save();for(let[c,l]of mo.entries()){let u=Qn.filter(f=>f.tree===c);n.label(l.name,40,115+c*83,20,l.color,56);for(let f of u.slice(1)){let d=o(u[f.tier-1]),m=o(f),x=ar(i,f);n.shade(l.color,x?12:2),s.beginPath(),s.moveTo(d.x,d.y),s.bezierCurveTo(d.x+42,d.y-35,m.x-40,m.y+29,m.x,m.y),n.paint(null,x?"#fff2c0":"#ffe8afd9",x?2.7:1.7),n.star((d.x+m.x)/2,(d.y+m.y)/2-2,x?6:3,x?Vt:"#b6b7bd")}}s.restore();for(let[c,l]of Qn.entries()){let{x:u,y:f}=o(l),d=mo[l.tree].color,m=e.node===c,x=i.talents[l.id]||0;s.save(),n.shade(d,x||m?18:2),n.circle(u,f,27,"#102040ec",x?d:m?Vt:"#aaabbe",2),m&&(n.circle(u,f,32,null,Vt),n.star(u+32*Math.cos(n.t),f+32*Math.sin(n.t),6)),s.restore(),n.icon(l.icon,u,f-3,42,m),n.label(l.name+" "+x,u,f+21,15,x?fe:Zt,78),n.hit(l.id,l.name+" \xB7 "+x+" \u7EA7",u,f,89,66,()=>{e.node=c})}let h=i.talents[r.id]||0;n.icon(r.icon,690,118,82,!0),n.label(r.name+"  "+h+" / "+r.max,690,171,25,Vt),n.label(Gi(r.stat,Pn(i)[r.stat]),690,201,18,Zt,230),n.label(h>=r.max?"\u5DF2\u8FBE\u4E0A\u9650":"\u5347\u7EA7\u540E "+Gi(r.stat,Pn(i)[r.stat]+r.gain),690,228,17,fe,231),n.button("learn",h>=r.max?"\u5DF2\u6EE1\u7EA7":h?"\u63D0\u5347":"\u70B9\u4EAE",690,273,203,()=>t.tx("learn",r.id),{primary:!0,disabled:h>=r.max}),e.note=ar(i,r)?a?"\u70B9\u4EAE\u6216\u63D0\u5347\u6D88\u8017 1 \u70B9\uFF0C\u91CD\u7F6E\u5C06\u8FD4\u8FD8\u6240\u6709\u5929\u8D4B\u70B9\u3002":"\u63D0\u5347\u7B49\u7EA7\u53EF\u83B7\u5F97\u5929\u8D4B\u70B9\uFF0C\u6700\u591A\u540C\u65F6\u5206\u914D 24 \u70B9\u3002":"\u524D\u7F6E\u661F\u70B9 \xB7 "+Qn[e.node-1].name+" \u9700\u8981\u8FBE\u5230 1 \u7EA7"}function s0(n,t,e,i){let s=or(i),r=In(i),a=_s(r),o=_s(r+1);n.panel(37,73,770,248,.88),n.hero(be.indexOf(s),157,197,205,20),i.equipped.\u5934\u50CF&&(n.circle(88,122,31,"#0d2748",Vt,2),n.icon(0,88,122,61)),i.equipped.\u88C5\u9970&&n.icon(3,227,121,76,!0),n.label(t.host.nickname||t.prefs.nickname,290,111,26,Zt,265,"left"),n.button("rename","\u6539\u540D",710,107,134,()=>t.host.rename(),{small:!0,height:46}),n.label("\u7F16\u53F7  "+t.host.number,290,153,18,fe,466,"left"),n.label("Lv."+r,290,194,21,Vt,96,"left"),n.gauge(369,187,233,14,r===40?1:(i.xp-a)/(o-a),"#3cd1cb","#ffe189"),n.label(r===40?"\u6EE1\u7EA7":i.xp-a+" / "+(o-a),690,196,18,Vt,139),n.label("\u7D2F\u8BA1 "+i.games+" \u7A0B\u3000\u3000\u62FE\u661F "+i.career.stars+"\u3000\u3000\u91CC\u7A0B "+i.career.metres+" m",289,229,18,Zt,470,"left"),n.button("attributes","\u67E5\u770B\u5C5E\u6027",396,279,211,()=>t.go("attributes"),{size:20}),n.button("inventory","\u66F4\u6362\u88C5\u626E",662,279,211,()=>t.go("inventory"),{size:20,icon:1});let h=be.find(c=>r<c.level&&!en(i,c.id,t.now()));e.note=(h?h.level+" \u7EA7\u89E3\u9501 "+h.name+"\u3000\xB7\u3000":"")+"\u6BCF\u6B21\u5347\u7EA7\u83B7\u5F97\u91D1\u5E01\u548C\u7B26\u6587\u788E\u7247"}function r0(n,t,e){let i=[["\u5728\u4E91\u4E0A\u6ED1\u884C","\u5DE6\u53F3\u62D6\u52A8\u6216\u6309\u4F4F\u753B\u9762\u4E24\u4FA7\u8F6C\u5411\u3002\u4E0A\u6ED1\u51B2\u523A\uFF0C\u4E0B\u6ED1\u51CF\u901F\uFF0C\u677E\u624B\u5DE1\u822A\u3002","\u5D16\u524D\u53CC\u94C3\u54CD\u8D77\uFF0C\u70B9\u5927\u5706\u5370\u8D77\u8DF3\u3002\u5C0F\u5706\u5370\u65BD\u653E\u5F53\u524D\u65C5\u4F34\u7684\u6280\u80FD\u3002","\u7ED5\u5F00\u8D64\u6676\u3001\u6676\u58C1\u548C\u843D\u661F\u7EA2\u5708\u3002\u7A7F\u8FC7\u91D1\u95E8\u8981\u964D\u5230 90 km/h \u4EE5\u4E0B\u3002","\u89C2\u8D4F\u65F6\u8F7B\u89E6\u53EF\u63A5\u7BA1\uFF0C\u8FD9\u4E00\u5C40\u4E0D\u8BB0\u6210\u7EE9\u3002\u7ADE\u9010\u83DC\u5355\u91CC\u53EF\u770B\u53CC\u65B9\u89C4\u5219\u3002"],["\u6BCF\u6B21\u542F\u7A0B","\u57FA\u7840\u751F\u547D\u548C\u80FD\u91CF\u4E3A 100\u3002\u6BCF\u7EA7\u589E\u52A0 2 \u70B9\u751F\u547D\uFF0C\u6BCF\u4E24\u7EA7\u589E\u52A0 1 \u70B9\u80FD\u91CF\u3002\u6700\u9AD8 40 \u7EA7\u3002","\u53D7\u4F24\u540E 4 \u79D2\u5F00\u59CB\u56DE\u8840\uFF0C\u751F\u547D\u8017\u5C3D\u3001\u51B2\u51FA\u822A\u7EBF\u6216\u5760\u843D\u90FD\u4F1A\u7ED3\u675F\u3002","\u8D77\u8DF3\u6D88\u8017 18 \u70B9\uFF0C\u6301\u7EED\u51B2\u523A\u6BCF\u79D2\u6700\u591A\u6D88\u8017 24 \u70B9\u3002\u677E\u624B\u5DE1\u822A\u56DE\u80FD\u6700\u5FEB\u3002","\u8FDE\u6536\u516D\u661F\u6216\u7A7F\u73AF\u53EF\u77ED\u6682\u63D0\u901F\u3002\u4FDD\u62A4\u3001\u8FFD\u98CE\u548C\u6280\u80FD\u51B7\u5374\u5728\u4E0B\u4E00\u7A0B\u91CD\u7F6E\u3002"],["\u6536\u96C6\u4E0E\u6210\u957F","\u901A\u8FC7\u7B2C\u4E00\u9053\u65AD\u5D16\u540E\u7ED3\u7B97\u91D1\u5E01\u548C\u7ECF\u9A8C\u3002\u5347\u7EA7\u5F97\u788E\u7247\uFF0C\u9996\u901A\u6709\u989D\u5916\u91D1\u5E01\u3002","\u6BCF\u79CD\u7B26\u6587\u9009\u4E00\u9636\u9576\u5D4C\u3002\u7B7E\u5230\u3001\u59D4\u6258\u3001\u8F6C\u76D8\u3001\u5347\u7EA7\u3001\u6ED1\u884C\u548C\u96C6\u5E02\u90FD\u80FD\u5F97\u788E\u7247\u3002","\u521D\u59CB\u6709 2 \u70B9\u5929\u8D4B\uFF0C\u6BCF\u5347\u4E00\u7EA7\u589E\u52A0 1 \u70B9\uFF0C\u6700\u591A\u5206\u914D 24 \u70B9\u3002\u53EF\u514D\u8D39\u91CD\u7F6E\u3002","\u96C6\u5E02\u53EF\u63D0\u524D\u89E3\u9501\u65C5\u4F34\u3002\u82F1\u96C4\u6280\u80FD\u548C\u62A4\u5177\u4ECE\u4E0B\u6B21\u542F\u7A0B\u751F\u6548\u3002"],["\u516C\u5E73\u7ADE\u9010","\u5355\u4EBA\u65C5\u5386\u4F7F\u7528\u5F53\u524D\u65C5\u4F34\u548C\u6210\u957F\u914D\u88C5\uFF0C\u53EF\u89E3\u9501\u540E\u7EED\u6311\u6218\u3002","\u516C\u5E73\u6311\u6218\u91C7\u7528\u8D64\u72D0\u521D\u59CB\u5C5E\u6027\u3002\u4EC5\u670D\u52A1\u7AEF\u6838\u9A8C\u7684\u516C\u5E73\u6210\u7EE9\u8FDB\u6B63\u5F0F\u699C\u3002","\u4EBA\u673A\u3001\u53CC\u4EBA\u8F6E\u6D41\u3001\u597D\u53CB\u623F\u4E0E\u5339\u914D\u4E5F\u7528\u7EDF\u4E00\u5C5E\u6027\uFF0C\u88C5\u626E\u4E0D\u6539\u53D8\u89C4\u5219\u3002","\u89C2\u8D4F\u3001\u89D2\u8272\u8BD5\u73A9\u3001\u5F00\u53D1\u8BD5\u88C5\u4E0D\u8BA1\u5165\u65C5\u5386\u548C\u6392\u540D\u3002\u770B\u5E7F\u544A\u5E76\u975E\u6210\u957F\u6761\u4EF6\u3002"]],s=t.paginate(n,i.length),[r,...a]=i[s];n.panel(56,72,732,190,.91),n.label(r,422,100,23,Vt),a.forEach((o,h)=>n.label(o,422,140+h*31,18,Zt,674))}var Lu={guide:r0,hub:Kp,heroes:Qp,gear:t0,runes:n0,talents:i0,attributes:e0,profile:s0};var o0={daily:"\u6BCF\u65E5",weekly:"\u6BCF\u5468",career:"\u65C5\u9014"},a0={plays:"\u6ED1\u884C",jumps:"\u8D77\u8DF3",stars:"\u62FE\u661F",metres:"\u91CC\u7A0B",skills:"\u4F7F\u7528\u6280\u80FD",clears:"\u5B8C\u6210\u822A\u7EBF"};function c0(n,t,e,i){e.period??(e.period="daily");let s=i.lastSign===ti(t.now());n.button("sign",s?"\u5DF2\u7B7E\u5230":"\u7B7E\u5230 +30",532,33,192,()=>t.tx("sign"),{icon:11,small:!0,height:44,disabled:s}),Object.entries(o0).forEach(([r,a],o)=>{n.button(r,a+"\u59D4\u6258",109,106+o*88,172,()=>{e.period=r},{icon:[4,13,3][o],size:19,selected:e.period===r,dot:Wi.some(h=>h.period===r&&i[r][h.stat]>=h.target&&!i[r].claims.includes(h.id))})}),Wi.filter(r=>r.period===e.period).forEach((r,a)=>{let o=99+a*(e.period==="career"?66:83)+(e.period==="career"?0:15),h=i[e.period],c=h.claims.includes(r.id),l=Math.min(h[r.stat],r.target),u=l>=r.target;n.panel(210,o-30,613,60,.91,15),n.label(r.name,231,o-10,20,Vt,142,"left"),n.label(a0[r.stat]+" "+l+" / "+r.target,231,o+12,16,fe,183,"left"),n.icon(11,437,o,43),n.label("+"+r.coins,459,o,19,Vt,61,"left"),n.label(ys(r.fragment),581,o,17,Zt,136),n.button(r.id,c?"\u5DF2\u9886\u53D6":u?"\u9886\u53D6":"\u672A\u8FBE\u6210",741,o,136,()=>t.tx("task",r.id),{primary:u&&!c,disabled:c||!u,small:!0,height:45})}),e.note="\u5317\u4EAC\u65F6\u95F4\u6BCF\u65E5\u3001\u5468\u4E00\u96F6\u70B9\u5237\u65B0\uFF0C\u672A\u9886\u5931\u6548\u3002\u65C5\u9014\u59D4\u6258\u957F\u671F\u6709\u6548\u3002"}function l0(n,t,e,i,s){let{c:h}=n,c=i.lastDraw!==ti(t.now()),l=c?cr:Math.max(0,cr-i.paidSpins),u=t.spin,f=u?.end>s,d=f?1-(u.end-s)/u.duration:1,m=u?.index??i.recentDraws[0]?.index??0,x=(ii*4-m*ii/8)*(1-(1-d)**3);h.save(),n.shade("#ffc05b",17),n.circle(227,197,128,"#171e40",Vt,2),h.shadowBlur=0,n.circle(227,197,123,null,"#b37844",2);for(let g=0;g<8;g++){let _=x+g*ii/8-Math.PI/2;h.beginPath(),h.moveTo(227,197),h.arc(227,197,119,_-ii/16,_+ii/16),h.closePath(),n.paint(g%2?"#3c2b4d":"#203759","#e5b271",1.2);let b=227+Math.cos(_)*79,M=197+Math.sin(_)*79,v=Vi[g];n.icon(v.icon,b,M-3,54,g===m&&!f),n.label(v.name.split(" ")[0],b,M+20,15,Zt,55);let y=_+ii/16;n.star(227+Math.cos(y)*125,197+Math.sin(y)*125,5)}n.circle(227,197,36,"#1d2853",Vt,2),n.circle(227,197,30,null,Vt,1),n.star(227,197,26,"#fff1be"),h.beginPath(),h.moveTo(227,94),h.lineTo(217,70),h.lineTo(237,70),h.closePath(),n.paint("#fff5b4","#c37937",2),h.restore(),n.panel(437,75,359,243,.89),n.label("\u8BB8\u4E0B\u4E00\u9897\u5FC3\u613F",616,111,26,Zt),n.rule(616,142,293),n.label(f?"\u613F\u671B\u6B63\u5728\u98DE\u6765":i.recentDraws.length?"\u4E0A\u6B21\u83B7\u5F97 "+Vi[i.recentDraws[0].index].name:"\u91D1\u5E01 \xB7 \u7B26\u6587\u788E\u7247",616,175,20,Vt,310),n.label("\u4ECA\u65E5\u514D\u8D39 "+Number(c)+" \u6B21\u3000\u91D1\u5E01 "+l+" \u6B21",616,211,18,fe);let p=async()=>{let g=i.recentDraws[0],_=await t.tx(c?"draw":"drawPaid"),b=t.host.club?.prize??t.wallet().recentDraws[0];b&&b!==g&&_.startsWith("\u83B7\u5F97")&&t.wheel(b.index,_)};n.button("spin",c?"\u514D\u8D39\u8F6C\u52A8":l?"\u8F6C\u52A8 \xB7 "+vs+" \u91D1\u5E01":"\u660E\u65E5\u518D\u6765",616,272,265,()=>c?p():t.confirm("\u518D\u8F6C\u4E00\u6B21","\u672C\u6B21\u6D88\u8017 "+vs+` \u91D1\u5E01\u3002
\u4ECA\u5929\u8FD8\u53EF\u7528\u91D1\u5E01\u8F6C `+l+" \u6B21\u3002",p,"\u8F6C\u52A8",11),{primary:!0,disabled:f||!c&&!l}),n.button("odds","\u56FE\u9274\u4E0E\u6982\u7387",537,33,180,()=>t.go("odds"),{height:43,small:!0}),e.note="\u5317\u4EAC\u65F6\u95F4\u96F6\u70B9\u91CD\u7F6E\u3002\u4E4B\u540E\u6BCF\u6B21 "+vs+" \u91D1\u5E01\uFF0C\u6700\u591A "+cr+" \u6B21\u3002"}function h0(n,t,e){n.button("history","\u62BD\u53D6\u8BB0\u5F55",536,33,169,()=>t.go("history"),{height:43,small:!0}),Vi.forEach((i,s)=>{let r=26+s%2*403,a=99+Math.floor(s/2)*66;n.panel(r,a-29,386,58,.91),n.icon(i.icon,r+46,a,58),n.label(i.name,r+95,a,21,Zt,185,"left"),n.label(i.percent+"%",r+329,a,22,fe)}),e.note="\u6BCF\u6B21\u72EC\u7ACB\u62BD\u53D6\uFF0C\u514D\u8D39\u548C\u91D1\u5E01\u6B21\u6570\u7684\u6982\u7387\u76F8\u540C\u3002\u788E\u7247\u6BCF\u4EFD 1 \u679A\u3002"}function u0(n,t,e,i){let s=t.paginate(n,Math.ceil(i.recentDraws.length/6));i.recentDraws.length||n.label("\u8F6C\u52A8\u661F\u76D8\uFF0C\u5199\u4E0B\u7B2C\u4E00\u4EFD\u5FC3\u613F",422,194,28),i.recentDraws.slice(s*6,s*6+6).forEach((r,a)=>{let o=Vi[r.index],h=26+a%2*403,c=99+Math.floor(a/2)*66;n.panel(h,c-29,385,58,.9),n.icon(o.icon,h+43,c,60),n.label(o.name,h+156,c,20,Vt,151),n.label(r.day.slice(5)+"  "+(r.paid?"\u91D1\u5E01":"\u514D\u8D39"),h+302,c,17,Zt,145)}),e.note="\u6700\u8FD1\u5341\u4E8C\u6B21\u661F\u613F"}var f0=[["\u82F1\u96C4",["\u82F1\u96C4"]],["\u62A4\u5177",["\u62A4\u81C2","\u5934\u76D4","\u5B88\u62A4"]],["\u788E\u7247",["\u788E\u7247"]],["\u88C5\u626E",["\u76AE\u80A4","\u88C5\u9970","\u5934\u50CF","\u8868\u60C5"]],["\u58F0\u5149",["\u7279\u6548","\u97F3\u6548"]],["\u4E3B\u9898",["\u4E3B\u9898","\u8F6C\u573A"]]];function d0(n,t,e,i){let a=be.findIndex(h=>h.id===e.id),o=t.preview===e.id;if(a>0)n.hero(a,636,155,107,21);else if(o&&e.slot==="\u4E3B\u9898")n.c.save(),n.rect(532,107,208,96,12),n.c.clip(),n.picture(e.id,532,107,208,96),n.c.restore();else if(o&&["\u76AE\u80A4","\u7279\u6548"].includes(e.slot)){n.c.save(),n.shade("#8beaff",15),n.line(552,183,678,137,fe,7),n.line(564,191,690,145,"#629df1",3),n.c.restore();for(let h=0;h<14;h++)n.star(705-(n.t*68+h*37)%143,155+23*Math.sin(h*1.93),2+h%5,fe);n.icon(e.icon,675,146,62,!0)}else o&&e.slot==="\u8868\u60C5"?(n.label("\u6F02\u4EAE\uFF01",588,144,25,fe),n.label("\u63A5\u62DB\uFF01",680,170,26,Vt)):o&&e.slot==="\u88C5\u9970"?(n.hero(0,636,155,90,45),n.icon(3,675,130,65,!0)):n.icon(e.icon,636,155,110,o)}function Nu(n,t,e,i){let s=e.id==="inventory",r=t.now();function a(b){return Hi.filter(M=>b.includes(M.slot)&&(!s||(M.slot==="\u788E\u7247"?Object.keys(i.fragments).some(v=>v.startsWith(M.id+"-")&&i.fragments[v]>0):en(i,M.id,r)||i.owned.includes(M.id))))}let o=f0.map(([b,M],v)=>({label:b,i:v,items:a(M)})).filter(b=>b.items.length);if(!o.length){n.label("\u7A7A\u7A7A\u7684\u884C\u56CA",422,168,29),n.button("switch","\u524D\u5F80\u96C6\u5E02",422,252,216,()=>t.go("shop"),{primary:!0});return}let h=o.find(b=>b.i===e.category)??o[0],c=h.items,l=c.find(b=>b.id===e.pick)??c[0];e.pick||(e.pick=l.id);let u=b=>Object.entries(i.fragments).filter(([M])=>M.startsWith(b.id+"-")).reduce((M,[,v])=>M+v,0);n.button("switch",s?"\u524D\u5F80\u96C6\u5E02":"\u6211\u7684\u884C\u56CA",525,33,172,()=>t.go(s?"shop":"inventory",{category:h.i,pick:l.id}),{icon:s?5:1,height:44,small:!0}),o.forEach(({label:b,i:M},v)=>{let y=Math.min(170,810/o.length);n.button("cat"+M,b,422+(v-(o.length-1)*.5)*y,99,y-12,()=>{e.category=M,e.pick=null,e.index=0,t.previewStyle("")},{selected:M===h.i,small:!0,height:45})});let f=Math.floor(c.indexOf(l)/3)*3;c.slice(f,f+3).forEach((b,M)=>{let v=i.equipped[b.slot]===b.id,y=en(i,b.id,r),T=b.days&&!y&&i.owned.includes(b.id);n.button(b.id,b.name,157,165+M*66,262,()=>{e.pick=b.id,t.previewStyle("")},{icon:b.icon,selected:b.id===l.id,size:20,height:56,detail:T?"\u5DF2\u5230\u671F":v?"\u5DF2\u88C5\u5907":y?"\u5DF2\u62E5\u6709":b.slot==="\u788E\u7247"&&s?"\u5171 "+u(b)+" \u679A":b.price+" \u91D1\u5E01"})}),c.length>3&&n.button("page",f?"\u4E0A\u9875":"\u4E0B\u9875",346,233,91,()=>{e.pick=c[f?0:3].id,t.previewStyle("")},{small:!0});let d=en(i,l.id,r),m=i.equipped[l.slot]===l.id,x=l.days?d?"\u8FD8\u5269 "+Math.ceil((i.expires[l.id]-r)/864e5)+" \u5929":"\u6709\u6548 "+l.days+" \u5929":l.level?l.level+" \u7EA7\u514D\u8D39":"";n.panel(408,136,410,189,.92),n.label(l.name,431,163,23,Vt,215,"left"),n.label(x||l.slot,790,163,17,fe,118,"right"),n.wrap(s&&l.slot==="\u788E\u7247"?"\u5404\u9636\u5171 "+u(l)+" \u679A\uFF0C\u53BB\u9576\u5D4C\u53EF\u67E5\u770B\u5404\u9636\u6570\u91CF\u548C\u52A0\u6210\u3002":l.detail,431,200,17,363,3),n.button("preview",t.preview===l.id?"\u6536\u8D77":l.slot==="\u97F3\u6548"?"\u8BD5\u542C":"\u9884\u89C8",504,285,140,()=>{if(l.slot==="\u97F3\u6548"){if(!t.prefs.sound)return t.notify("\u8BF7\u5728\u8BBE\u7F6E\u4E2D\u5F00\u542F\u97F3\u6548\u540E\u8BD5\u542C");t.host.play("star")}t.previewStyle(l.id)},{small:!0,selected:t.preview===l.id});let p=l.slot==="\u788E\u7247",g=d?m?"\u6062\u590D\u9ED8\u8BA4":"\u88C5\u5907":p&&s?"\u53BB\u9576\u5D4C":"\u8D2D\u4E70 \xB7 "+l.price,_=()=>d?t.tx(m?"unequip":"equip",l.id):p&&s?t.go("runes",{rune:tn.findIndex(b=>b.id===l.id)}):t.buy(l);n.button("equip",g,692,285,188,_,{primary:!0,size:19}),t.preview===l.id&&(n.c.fillStyle="#041228aa",n.c.fillRect(n.xmin,n.ymin+66,n.W,190-n.ymin),n.panel(191,77,466,174,.99),n.c.save(),n.c.translate(-203,0),d0(n,t,l,i),n.c.restore(),n.label("\u9884\u89C8 \xB7 "+l.name,421,228,21,Vt,339),n.hot.splice(0,n.hot.length,...n.hot.filter(b=>["back","preview","equip"].includes(b.id)))),e.note=d?m?"\u5DF2\u88C5\u5907\uFF0C\u6062\u590D\u9ED8\u8BA4\u540E\u4ECD\u5728\u884C\u56CA\u4E2D\u3002":"\u5DF2\u62E5\u6709\uFF0C\u70B9\u51FB\u88C5\u5907\u540E\u4E0B\u4E00\u7A0B\u751F\u6548\u3002":s?"\u5230\u671F\u7684\u88C5\u626E\u53EF\u4EE5\u5728\u8FD9\u91CC\u91CD\u65B0\u8D2D\u4E70\u3002":"\u786E\u8BA4\u540E\u624D\u4F1A\u6263\u9664\u91D1\u5E01\uFF0C\u88C5\u626E\u548C\u62A4\u5177\u9700\u8981\u624B\u52A8\u88C5\u5907\u3002"}function p0(n,t,e){let{prefs:i,set:s}=t,r=(o,h)=>()=>s(o,h[(h.indexOf(i[o])+1)%h.length]);[["leftHand","\u64CD\u4F5C\u4FA7",i.leftHand?"\u5DE6\u624B":"\u53F3\u624B",r("leftHand",[!0,!1]),7],["sensitivity","\u8F6C\u5411\u7075\u654F\u5EA6",{.75:"\u67D4\u548C",1:"\u6807\u51C6",1.3:"\u7075\u654F"}[i.sensitivity],r("sensitivity",[.75,1,1.3]),13],["tint","\u8272\u8C03",{gold:"\u938F\u91D1",sea:"\u6D77\u84DD",rose:"\u6A31\u7C89"}[i.tint],r("tint",["gold","sea","rose"]),9],["transitions","\u8F6C\u573A",i.transitions?"\u5F00":"\u5173",r("transitions",[!0,!1]),15],["shop","\u4E3B\u9898\u4E0E\u8F6C\u573A","\u524D\u5F80\u96C6\u5E02",()=>t.go("shop",{category:5}),14],["resetGuide","\u65B0\u624B\u63D0\u793A","\u91CD\u65B0\u5B66\u4E60",()=>{let o=(t.host.playerId||"local")+"/";s("guides",i.guides.filter(h=>!h.startsWith(o))),t.host.resetTutorial(),t.notify("\u4E0B\u6B21\u8FDB\u5165\u76F8\u5E94\u9875\u9762\u548C\u6ED1\u884C\u65F6\u91CD\u65B0\u5F15\u5BFC")},4]].forEach(([o,h,c,l,u],f)=>n.button(o,h,248+f%2*347,110+Math.floor(f/2)*89,305,l,{icon:u,height:62,detail:c,size:21})),e.note="\u5207\u6362\u64CD\u4F5C\u4FA7\u5C06\u8D77\u8DF3\u548C\u6280\u80FD\u952E\u79FB\u5230\u53E6\u4E00\u8FB9\u3002"}var Uu={tasks:c0,wheel:l0,odds:h0,history:u0,shop:Nu,inventory:Nu,tune:p0};var Hn=n=>n.host.club,Es=(n,t)=>Array.from(n).length>t?Array.from(n).slice(0,t-1).join("")+"\u2026":n,Ao=n=>new Date(n+8*36e5).toISOString().slice(5,16).replace("T"," "),gr={hello:["\u9001\u4F60\u4E00\u6735\u4E91",9],praise:["\u98DE\u5F97\u597D\u6F02\u4EAE",3],taunt:["\u518D\u6765\u4E00\u5C40\u5427",15]},Ou={online:"\u5728\u7EBF",friends:"\u597D\u53CB",incoming:"\u7533\u8BF7",outgoing:"\u5DF2\u53D1\u51FA",direct:"\u79C1\u4FE1",invites:"\u9080\u8BF7",bulletin:"\u516C\u544A",compensation:"\u8865\u507F"};function Fu(n,t,e,i){t.tab??(t.tab=e[0]);let s=792/e.length;e.forEach((r,a)=>n.button(r,Ou[r],26+s*(a+.5),99,s-16,()=>{t.tab=r,t.index=0},{size:21,selected:t.tab===r,dot:i(r)}))}function Qc(n,t){n.button("refresh","\u5237\u65B0",560,33,132,()=>Hn(t).messages(),{small:!0})}function ku(n,t,e){n.panel(72,140,700,119,.85),n.icon(e,199,199,98,!0),n.label(t,484,199,23,Zt,463)}function m0(n,t,e){let i=Hn(t),s=i.mail;Qc(n,t),Fu(n,e,["online","friends","incoming","outgoing"],o=>o==="incoming"&&s.incoming.length);let r=s[e.tab],a=t.paginate(n,Math.ceil(r.length/4));r.length||ku(n,{online:"\u6B64\u523B\u53EA\u6709\u4F60\u5728\u4E91\u7AEF",friends:"\u70B9\u5728\u7EBF\u65C5\u4EBA\u7684\u540D\u7247\uFF0C\u7ED3\u4E3A\u597D\u53CB",incoming:"\u8FD8\u6CA1\u6709\u6536\u5230\u597D\u53CB\u7533\u8BF7",outgoing:"\u6CA1\u6709\u5F85\u56DE\u590D\u7684\u7533\u8BF7"}[e.tab],0),r.slice(a*4,a*4+4).forEach((o,h)=>{n.button("member"+h,Es(o.name,13),222+400*(h%2),165+Math.floor(h/2)*66,373,()=>t.go("contact",{person:o}),{aria:o.name+" \xB7 \u7F16\u53F7 "+o.publicId,small:!0,detail:"\u7F16\u53F7 "+o.publicId,icon:h%2?14:15,height:55})}),e.note="\u5728\u7EBF "+s.onlineCount+" \u4EBA\u3000\xB7\u3000\u597D\u53CB "+s.friends.length+" \u4EBA\u3000\xB7\u3000\u70B9\u540D\u7247\u53EF\u79C1\u4FE1\u3001\u9080\u8BF7"}async function Co(n,t,e){let i=e?gr[e][0]:await n.host.ask(t?"\u5BC4\u7ED9 "+t.name:"\u7ED9\u5927\u5385\u7684\u65C5\u4EBA\u7559\u8A00","",120);i&&(await Hn(n).send(i,{...t?{recipientId:t.id}:{},...e?{sticker:e}:{}}),n.active==="stickers"&&n.back(),n.page()&&(n.page().index=0),n.notify("\u4FE1\u7B3A\u5DF2\u9001\u8FBE"))}function Bu(n,t){let e=Hn(n),i=e.seat;if(!mr(i))return n.notify("\u8BF7\u5148\u521B\u5EFA\u4E00\u95F4\u7B49\u5F85\u52A0\u5165\u7684\u597D\u53CB\u623F");if(!t&&(i.locked||i.visibility!=="public"))return n.notify("\u975E\u516C\u5F00\u623F\u8BF7\u5728\u597D\u53CB\u540D\u518C\u4E2D\u5355\u72EC\u9080\u8BF7");n.confirm(t?"\u9080\u8BF7 "+Es(t.name,10):"\u5728\u5927\u5385\u62DB\u52DF\u65C5\u4F34",Ve(i.mode).name+" \xB7 "+i.code+(i.locked?`
\u8BF7\u53E6\u5916\u544A\u77E5\u597D\u53CB\u53E3\u4EE4\u3002`:`
\u5BF9\u65B9\u53EF\u4ECE\u9080\u8BF7\u8FDB\u5165\u623F\u95F4\u3002`),async()=>{await e.send("\u6765\u300C"+Ve(i.mode).name+"\u300D\u4E00\u8D77\u6ED1\u884C\u5427\uFF01",{roomCode:i.code,...t?{recipientId:t.id}:{}}),n.notify("\u5DF2\u9001\u51FA\u9080\u8BF7")},"\u53D1\u9001\u9080\u8BF7",12)}function g0(n,t,e){let i=Hn(t),{person:s}=e,r=f=>i.mail[f].some(d=>d.id===s.id),a=r("incoming"),o=r("friends"),h=r("outgoing"),c=o?"remove":a?"accept":h?"withdraw":"request";async function l(f){let d=await i.friend(f,s.id);t.back(),t.notify(d)}n.panel(64,74,716,249,.89),n.icon(13,173,175,143,!0),n.label(Es(s.name,16),287,115,24,Zt,403,"left"),n.label("\u7F16\u53F7\u3000"+s.publicId+"\u3000\xB7\u3000"+(r("online")?"\u5728\u7EBF":"\u79BB\u7EBF"),287,153,19,fe,428,"left"),n.label(o?"\u5DF2\u662F\u597D\u53CB":h?"\u7B49\u5F85\u5BF9\u65B9\u56DE\u590D":a?"\u60F3\u548C\u4F60\u6210\u4E3A\u597D\u53CB":"\u840D\u6C34\u76F8\u9022\u7684\u65C5\u4F34",287,192,20,Vt,401,"left");let u=(f,d,m,x,p)=>n.button(f,d,171+m*169,275,154,x,{size:19,...p});u("relation",{remove:"\u89E3\u9664\u597D\u53CB",accept:"\u540C\u610F\u7533\u8BF7",withdraw:"\u64A4\u56DE\u7533\u8BF7",request:"\u6DFB\u52A0\u597D\u53CB"}[c],0,()=>o?t.confirm("\u89E3\u9664\u597D\u53CB\u5173\u7CFB","\u4E0D\u518D\u5C06 "+Es(s.name,12)+" \u5217\u4E3A\u597D\u53CB\uFF1F",()=>l("remove"),"\u89E3\u9664"):l(c),{primary:a,aria:{remove:"\u89E3\u9664\u597D\u53CB",accept:"\u540C\u610F\u7533\u8BF7",withdraw:"\u64A4\u56DE\u7533\u8BF7",request:"\u6DFB\u52A0\u597D\u53CB"}[c]+" \xB7 \u7F16\u53F7 "+s.publicId}),a?u("decline","\u5A49\u62D2",1,()=>l("decline")):u("stickers","\u8868\u60C5",1,()=>t.go("stickers",{peer:s}),{icon:9}),u("write","\u5199\u79C1\u4FE1",2,()=>Co(t,s),{icon:12}),u("invite","\u9080\u5165\u623F\u95F4",3,()=>Bu(t,s)),e.note="\u672A\u6210\u4E3A\u597D\u53CB\u65F6\uFF0C\u53EA\u80FD\u7ED9\u5728\u7EBF\u65C5\u4EBA\u53D1\u79C1\u4FE1\u3002"}function x0(n,t,e){let i=t.style().\u8868\u60C5==="tea-stickers";n.panel(45,77,754,236,.89),Object.keys(gr).forEach((s,r)=>{let[a,o]=gr[s],h=188+r*233;n.icon(o,h,150,116,!0),n.button(s,a,h,253,207,()=>i?Co(t,e.peer,s):t.go("inventory"),{small:!0})}),e.note=i?"\u70B9\u56FE\u6848\u4E0B\u65B9\u7684\u540D\u5B57\u53D1\u9001\u7ED9"+(e.peer?e.peer.name:"\u5927\u5385\u65C5\u4EBA"):"\u8BF7\u5728\u96C6\u5E02\u8D2D\u4E70\u8868\u60C5\uFF0C\u968F\u540E\u5728\u884C\u56CA\u88C5\u5907\u3002"}function zu(n,t,e,i,s=!1){let r=Hn(t),a=t.paginate(n,Math.ceil(i.length/2));i.length||ku(n,e.id==="lobby"?"\u8FD8\u6CA1\u6709\u7559\u8A00\uFF0C\u5BC4\u51FA\u7B2C\u4E00\u5C01\u4FE1\u5427":"\u6682\u65E0"+Ou[e.tab],12),i.slice(a*2,a*2+2).forEach((o,h)=>{let c=r.playerId===o.playerId,l=s?o.title:(c?o.recipientId?"\u5BC4\u7ED9 "+o.recipientName:"\u6211":o.name)+"\u3000"+(o.roomCode?"\u540C\u884C\u9080\u8BF7":"")+Ao(o.createdAt),u=r.unseen(o,s)||s&&r.claimable(o);n.button("message"+h,Es(l,32),422,165+66*h,756,()=>{r.mark(o,s),t.go(s?"bulletin":"message",{m:o})},{detail:Es(s?o.body:o.text,36),icon:s?4:o.roomCode?13:gr[o.sticker]?.[1]??12,dot:u,height:57,size:19})})}function y0(n,t,e){let i=Hn(t),s=i.seat;Qc(n,t),n.button("write","\u5199\u7559\u8A00",130,99,192,()=>Co(t),{primary:!0,size:21}),n.button("stickers","\u8868\u60C5",336,99,176,()=>t.go("stickers"),{small:!0,icon:9}),n.button("invite","\u53D1\u5E03\u9080\u8BF7",538,99,192,()=>Bu(t),{small:!0,icon:13}),n.button("people","\u5728\u7EBF "+i.mail.onlineCount,731,99,161,()=>t.go("people"),{small:!0}),zu(n,t,e,i.mail.publicMessages),e.note=mr(s)&&!s.locked&&s.visibility==="public"?"\u70B9\u53D1\u5E03\u9080\u8BF7\uFF0C\u9080\u8BF7\u5728\u7EBF\u65C5\u4EBA\u8FDB\u5165\u4F60\u7684\u516C\u5F00\u623F\u3002":"\u53D1\u8A00\u95F4\u9694 3 \u79D2\uFF0C\u52FF\u516C\u5F00\u4E2A\u4EBA\u8D44\u6599\u4E0E\u623F\u95F4\u53E3\u4EE4\u3002"}function v0(n,t,e){let i=Hn(t),s=i.mail,r={direct:s.inbox.filter(h=>!h.roomCode),invites:s.inbox.filter(h=>h.roomCode),bulletin:s.announcements.filter(h=>!h.compensation),compensation:s.announcements.filter(h=>h.compensation)},a=h=>h==="bulletin"||h==="compensation",o=h=>r[h].some(c=>i.unseen(c,a(h))||h==="compensation"&&i.claimable(c));e.tab??(e.tab=Object.keys(r).find(o)||"direct"),Qc(n,t),Fu(n,e,Object.keys(r),o),zu(n,t,e,r[e.tab],a(e.tab)),s.incoming.length&&n.button("requests","\u597D\u53CB\u7533\u8BF7",697,297,188,()=>t.go("people",{tab:"incoming"}),{small:!0,dot:!0}),e.note=e.tab==="compensation"?"\u9886\u53D6\u8865\u507F\u524D\u8BF7\u7559\u610F\u622A\u6B62\u65F6\u95F4\uFF0C\u6309\u5317\u4EAC\u65F6\u95F4\u8BA1\u7B97\u3002":"\u65F6\u95F4\u5747\u4E3A\u5317\u4EAC\u65F6\u95F4\u3002\u7EA2\u70B9\u6807\u8BB0\u672A\u8BFB\u6765\u4FE1\u3002"}function _0(n,t,e){let{m:i}=e,r=Hn(t).playerId===i.playerId,a=r?i.recipientId?{id:i.recipientId,name:i.recipientName,publicId:i.recipientPublicId}:null:{id:i.playerId,name:i.name,publicId:i.publicId};n.panel(50,75,744,181,.93),n.icon(gr[i.sticker]?.[1]??12,111,135,89,!0),n.label((r?"\u6211":i.name)+(i.recipientId?"  \u2192  "+(r?i.recipientName:"\u6211"):"  \xB7  \u5927\u5385"),171,106,21,Vt,384,"left"),n.label(Ao(i.createdAt),753,106,18,fe,192,"right"),n.wrap(i.text,172,142,18,588,5,Zt),a&&(n.button("card","\u65C5\u4EBA\u540D\u7247",166,297,199,()=>t.go("contact",{person:a}),{small:!0,icon:0}),n.button("reply","\u56DE\u4FE1",402,297,197,()=>Co(t,a),{small:!0,icon:12})),i.roomCode&&n.button("join","\u67E5\u770B\u9080\u8BF7",664,297,221,()=>t.go("invite",{code:i.roomCode}),{primary:!0}),e.note=i.roomCode?"\u9080\u8BF7\u623F\u95F4\u3000"+i.roomCode:"\u4E92\u76F8\u5C0A\u91CD\uFF0C\u4E00\u8D77\u5B88\u62A4\u4E91\u7AEF\u7684\u5B81\u9759\u3002"}function b0(n,t,e){let i=Hn(t),s=i.mail.announcements.find(f=>f.id===e.m.id)??e.m,r=i.wallet.receipts.includes("bulletin:"+s.id),a=i.claimable(s);n.panel(38,73,768,186,.94);let o=Array.from(s.title+`
`+s.body),h=[""],c="",l=0;n.c.save(),n.c.font="bold 19px KaiTi,STKaiti,SimSun,serif";for(let f of o)(f===`
`||c&&n.c.measureText(c+f).width>688)&&(h[h.length-1]+=c+`
`,c="",++l===6&&(h.push(""),l=0)),f!==`
`&&(c+=f);h[h.length-1]+=c,n.c.restore();let u=t.paginate(n,h.length,238);n.wrap(h[u],78,105,19,692,6,Zt),s.compensation&&n.button("claim",r?"\u5DF2\u9886\u53D6":a?"\u9886\u53D6 "+s.coins+" \u91D1\u5E01":"\u9886\u53D6\u5DF2\u622A\u6B62",644,297,264,async()=>{await t.tx("claim",s.id),await i.messages()},{primary:a,disabled:!a||r,size:21,icon:11}),e.note=s.compensation?"\u8865\u507F\u622A\u6B62\u81F3 "+Ao(s.compensation.claimUntil)+"\uFF08\u5317\u4EAC\u65F6\u95F4\uFF09":"\u4E91\u4E0A\u9A7F\u7AD9 \xB7 "+Ao(s.startsAt)}var Ro={titles:{lobby:"\u6D88\u606F\u5927\u5385",people:"\u65C5\u4F34\u540D\u518C",contact:"\u65C5\u4EBA\u540D\u7247",stickers:"\u8868\u60C5\u7B3A",inbox:"\u4FE1\u7BB1",message:"\u4E91\u7AEF\u6765\u4FE1",bulletin:"\u9A7F\u7AD9\u516C\u544A"},hints:{lobby:["write","\u5199\u4E00\u6761\u516C\u5F00\u7559\u8A00\u3002\u70B9\u4E0B\u9762\u7684\u9080\u8BF7\u53EF\u67E5\u770B\u623F\u95F4\u3002"],people:["incoming","\u70B9\u7533\u8BF7\u53EF\u63A5\u53D7\u6216\u5A49\u62D2\u65B0\u65C5\u4F34\uFF0C\u5DF2\u53D1\u51FA\u9875\u53EF\u64A4\u56DE\u3002"],contact:["relation","\u53EF\u5728\u540D\u7247\u4E2D\u6DFB\u52A0\u6216\u89E3\u9664\u597D\u53CB\uFF0C\u4E5F\u80FD\u53D1\u9001\u79C1\u4FE1\u3002"],stickers:["hello","\u5728\u884C\u56CA\u88C5\u5907\u8868\u60C5\u540E\uFF0C\u70B9\u540D\u5B57\u628A\u5FC3\u610F\u9001\u51FA\u53BB\u3002"],inbox:["compensation","\u5207\u5230\u8865\u507F\u9875\u9886\u53D6\u9650\u65F6\u5956\u52B1\u3002\u7EA2\u70B9\u6807\u8BB0\u65B0\u4FE1\u548C\u672A\u9886\u5956\u52B1\u3002"],message:["reply","\u56DE\u4FE1\u53EA\u4F1A\u53D1\u7ED9\u5BF9\u65B9\uFF0C\u6253\u5F00\u9080\u8BF7\u540E\u4ECD\u9700\u786E\u8BA4\u3002"],bulletin:["claim","\u6709\u8865\u507F\u7684\u516C\u544A\u53EF\u5728\u622A\u6B62\u524D\u9886\u53D6\u4E00\u6B21\u3002"]},people:m0,contact:g0,stickers:x0,inbox:v0,lobby:y0,message:_0,bulletin:b0};function M0(n,t,e){let i=t.host.club;[["rival","\u6311\u6218\u98CE\u5F71",15],["relay","\u53CC\u4EBA\u8F6E\u6D41",7],["rooms","\u597D\u53CB\u623F\u95F4",5],["match","\u968F\u673A\u5339\u914D",13],["lobby","\u6D88\u606F\u5927\u5385",12],["people","\u65C5\u4F34\u540D\u518C",0],["inbox","\u4FE1\u7BB1",4],["rankings","\u6392\u884C\u699C",3]].forEach(([r,a,o],h)=>{n.button(r,a,162+296*(h%2),99+Math.floor(h/2)*66,266,()=>{if(h>=2&&!i)return t.host.networkEnabled?t.host.connect(r):t.notify("\u5F53\u524D\u4E3A\u672C\u673A\u65C5\u5386\uFF0C\u8054\u7F51\u7248\u53EF\u4F7F\u7528"+a);if((r==="rooms"||r==="match")&&nn(i?.seat))return t.go("room");if(r==="match")return t.go("match");t.go(r)},{icon:o,size:23,dot:r==="inbox"&&i?.unread})}),n.button("rules","\u7ADE\u9010\u89C4\u5219",703,297,204,()=>t.go("rules"),{icon:4,small:!0}),i?.returning&&n.button("recover","\u6062\u590D\u623F\u95F4",703,231,204,async()=>{await i.refreshRoom(),i.seat&&t.open("room")},{primary:!0,small:!0}),i?.seat&&n.button("return","\u8FD4\u56DE\u623F\u95F4",703,231,204,()=>t.go("room"),{primary:!0,small:!0}),i?.seat?.visibility==="public"&&!i.seat.quickMatch&&i.seat.status==="waiting"&&n.label("\u53EF\u5728\u5927\u5385\u53D1\u5E03\u9080\u8BF7",699,165,18,fe,211),t.host.networkEnabled&&n.button("sync",i?.pending?"\u6062\u590D\u56DE\u6267":i?"\u5237\u65B0\u65C5\u5386":"\u8FDE\u63A5\u9A7F\u7AD9",703,99,204,()=>t.host.connect(),{small:!0,icon:9,dot:i?.pending}),e.note=i?.returning?"\u8BF7\u5148\u6062\u590D\u4E0A\u6B21\u623F\u95F4\uFF0C\u65AD\u7EBF\u65F6\u6BD4\u8D5B\u4ECD\u4F1A\u7EE7\u7EED\u3002":i?"\u98CE\u5F71\u548C\u540C\u673A\u7ADE\u9010\u4E0D\u8BA1\u5165\u5728\u7EBF\u6392\u540D":t.host.networkEnabled?"\u8FDE\u63A5\u9A7F\u7AD9\u4F7F\u7528\u4E91\u7AEF\u65C5\u5386\uFF0C\u672C\u673A\u65C5\u5386\u5C06\u72EC\u7ACB\u4FDD\u7559\u3002":"\u672C\u673A\u53EF\u6311\u6218\u98CE\u5F71\u3001\u53CC\u4EBA\u8F6E\u6D41\u3002\u5728\u7EBF\u670D\u52A1\u9700\u8981\u8054\u7F51\u6E20\u9053\u5305\u3002"}function tl(n,t,e){e.course??(e.course=0),e.level??(e.level=0);let i=e.id==="rival",s=e.id==="match";n.panel(38,74,768,248,.88),Dn.forEach((r,a)=>{let o=Ve(r);n.button(r,o.name,178+a*244,122,215,()=>{e.course=a},{detail:o.scenes.length*336+" m",selected:e.course===a,height:61})}),i?So.forEach((r,a)=>{n.button("rival"+a,r,178+a*244,201,185,()=>{e.level=a},{icon:[15,2,14][a],selected:e.level===a})}):s?n.label("\u914D\u5BF9\u6210\u529F\u540E\u81EA\u52A8\u51FA\u53D1\uFF0C\u5339\u914D\u65F6\u53EF\u53D6\u6D88\u3002\u6BD4\u8D5B\u4E2D\u65E0\u6CD5\u6682\u505C\u3002",422,201,21,Zt,718):n.label("\u4E00\u53F7\u65C5\u4EBA\u5148\u6ED1\uFF0C\u4EA4\u63A5\u540E\u518D\u7531\u4E8C\u53F7\u65C5\u4EBA\u6311\u6218\u540C\u4E00\u6761\u822A\u7EBF\u3002",422,201,21,Zt,703),s?n.button("confirm","\u5F00\u59CB\u5339\u914D",422,278,272,async()=>{try{await t.host.club.match(Dn[e.course]),t.open("room")}catch(r){throw t.host.club.returning&&t.open("race"),r}},{primary:!0}):n.button("start",i?"\u5F00\u59CB\u7ADE\u9010":"\u4E00\u53F7\u51FA\u53D1",422,278,272,()=>t.host.race(Dn[e.course],i?"bot":"relay",e.level),{primary:!0}),e.note=s?"\u5339\u914D\u540C\u822A\u7EBF\u3001\u76F8\u540C\u89C4\u5219\u7248\u672C\u7684\u53E6\u4E00\u4F4D\u65C5\u4EBA\u3002":i?"\u677E\u98CE\u9002\u5408\u5165\u95E8\uFF0C\u8E0F\u96EA\u7A33\u5065\uFF0C\u8FFD\u661F\u64C5\u957F\u9AD8\u901F\u7A7F\u95E8\u3002":"\u8F6E\u5230\u4E0B\u4E00\u4F4D\u65F6\u4F1A\u505C\u5728\u4EA4\u63A5\u9875\uFF0C\u70B9\u51FA\u53D1\u624D\u5F00\u59CB\u8BA1\u65F6\u3002"}function S0(n,t,e){n.panel(80,79,684,239,.93),["\u53CC\u65B9\u5747\u4F7F\u7528\u8D64\u72D0\uFF0C\u57FA\u7840\u5C5E\u6027\u76F8\u540C\u3002\u88C5\u5907\u3001\u7B49\u7EA7\u3001\u7B26\u6587\u548C\u5929\u8D4B\u4E0D\u8BA1\u5165\u3002","\u4E24\u4EBA\u90FD\u62B5\u8FBE\u65F6\u7528\u65F6\u77ED\u8005\u80DC\u3002\u90FD\u672A\u62B5\u8FBE\u65F6\uFF0C\u6BD4\u8F83\u6ED1\u884C\u7C73\u6570\u3002","\u82E5\u4ECD\u76F8\u540C\uFF0C\u5F97\u5206\u9AD8\u8005\u80DC\u3002\u4E24\u8005\u90FD\u76F8\u540C\u5219\u5E73\u5C40\u3002","\u597D\u53CB\u623F\u4E0E\u968F\u673A\u5339\u914D\u4E0D\u80FD\u6682\u505C\u3002\u4E2D\u9014\u9000\u51FA\u53EF\u80FD\u5224\u8D1F\u3002"].forEach((i,s)=>{n.star(119,117+53*s,6),n.label(i,141,117+53*s,20,s===0?Vt:Zt,598,"left")}),e.note="\u672C\u673A\u98CE\u5F71\u548C\u53CC\u4EBA\u8F6E\u6D41\u4EC5\u4F9B\u7EC3\u4E60\uFF0C\u4E0D\u6539\u53D8\u6B63\u5F0F\u65C5\u5386\u3002"}function w0(n,t,e,i){e.index??(e.index=0);let s=ze[e.index];t.host.club&&n.button("mode",e.fair?"\u516C\u5E73\u6311\u6218":"\u4F7F\u7528\u914D\u88C5",519,33,193,()=>{e.fair=!e.fair},{selected:!!e.fair,small:!0});let r=t.host.completed??t.prefs.completed,a=!s.unlock||r.includes(s.unlock);ze.forEach((o,h)=>n.button("route"+h,o.name,98+162*h,99,149,()=>{e.index=h},{selected:h===e.index,small:!0})),n.panel(65,139,714,181,.89),n.label(s.name,129,185,26,Vt,206,"left"),n.label(s.id==="endless"?"\u65E0\u9650\u822A\u7A0B \xB7 \u6311\u6218\u66F4\u8FDC\u8DDD\u79BB":"\u98DE\u8D8A "+s.scenes.length+" \u5883 \xB7 \u62B5\u8FBE "+s.scenes.length*336+" m",713,185,21,Zt,372,"right"),n.label(a?"\u6700\u4F73\u5F97\u5206 "+(i.best[s.id]||!t.host.club&&t.prefs.records[s.id]||0):"\u5148\u5B8C\u6210\u300C"+Ve(s.unlock).name+"\u300D",422,227,20,fe),n.button("share","\u5206\u4EAB\u822A\u7EBF",264,278,220,()=>t.host.share({route:s.id}),{icon:12,small:!0}),n.button("fly",a?e.fair?"\u516C\u5E73\u542F\u7A0B":"\u5F00\u59CB\u6ED1\u884C":"\u5C1A\u672A\u89E3\u9501",578,278,232,()=>t.host.fly(s.id,!!e.fair),{primary:!0,disabled:!a}),e.note=e.fair?"\u516C\u5E73\u6311\u6218\u4F7F\u7528\u521D\u59CB\u8D64\u72D0\uFF0C\u6838\u9A8C\u7684\u901A\u5173\u6216\u65E0\u5C3D\u6210\u7EE9\u53EF\u4E0A\u699C\u3002":t.host.club?"\u70B9\u9876\u90E8\u300C\u4F7F\u7528\u914D\u88C5\u300D\u5207\u6362\u81F3\u516C\u5E73\u6311\u6218\u3002":"\u9080\u8BF7\u53EA\u5305\u542B\u6E38\u620F\u548C\u822A\u7EBF\uFF0C\u670B\u53CB\u4ECD\u9700\u5B8C\u6210\u524D\u7F6E\u6311\u6218\u3002"}var Io={...Ro,...ws,titles:{...Ro.titles,...ws.titles,rival:"\u6311\u6218\u98CE\u5F71",relay:"\u53CC\u4EBA\u8F6E\u6D41",match:"\u968F\u673A\u5339\u914D"},hints:{...Ro.hints,...ws.hints,match:["confirm","\u9009\u597D\u822A\u7EBF\uFF0C\u70B9\u5F00\u59CB\u5339\u914D\u3002\u914D\u5BF9\u6210\u529F\u540E\u5F00\u59CB\u5012\u8BA1\u65F6\u3002"],rival:["start","\u9009\u62E9\u822A\u7EBF\u548C\u98CE\u5F71\u96BE\u5EA6\uFF0C\u540C\u573A\u51FA\u53D1\u3002"],relay:["start","\u5148\u7531\u4E00\u53F7\u65C5\u4EBA\u51FA\u53D1\uFF0C\u4EA4\u63A5\u540E\u6311\u6218\u540C\u4E00\u6761\u822A\u7EBF\u3002"]},race:M0,match:tl,rival:tl,relay:tl,rules:S0,records:w0};var Vu={hub:"\u4E91\u4E0A\u9A7F\u7AD9",heroes:"\u82F1\u96C4",gear:"\u88C5\u5907",runes:"\u7B26\u6587",talents:"\u5929\u8D4B",attributes:"\u5C5E\u6027",guide:"\u6210\u957F\u6307\u5357",tasks:"\u59D4\u6258\u7C3F",wheel:"\u661F\u613F\u8F6C\u76D8",odds:"\u661F\u613F\u56FE\u9274",history:"\u661F\u613F\u8BB0\u5F55",shop:"\u4E91\u96C6\u5E02",inventory:"\u884C\u56CA",profile:"\u6211\u7684\u540D\u7247",tune:"\u64CD\u4F5C\u4E0E\u5916\u89C2",race:"\u7ADE\u9010",rules:"\u7ADE\u9010\u89C4\u5219",records:"\u65C5\u9014\u624B\u8BB0",...Io.titles},E0={hub:["heroes","\u70B9\u5F00\u82F1\u96C4\uFF0C\u9009\u4E00\u4F4D\u540C\u884C\u7684\u65C5\u4F34\u3002"],heroes:["trial","\u70B9\u514D\u8D39\u8BD5\u73A9\u4F53\u9A8C\u65C5\u4F34\u6280\u80FD\uFF0C\u9000\u51FA\u540E\u4ECD\u56DE\u5230\u8FD9\u91CC\u3002"],guide:["next","\u7FFB\u9875\u67E5\u770B\u6D88\u8017\u4E0E\u6062\u590D\u3001\u6536\u96C6\u6210\u957F\u548C\u516C\u5E73\u7ADE\u9010\u3002"],gear:["bracer","\u62A4\u81C2\u53EF\u4EE5\u51CF\u5C11\u4F24\u5BB3\uFF0C\u4E70\u5165\u540E\u8BB0\u5F97\u70B9\u7A7F\u6234\u3002"],runes:["socket","\u70B9\u9576\u5D4C\u5C31\u80FD\u751F\u6548\u3002\u4E09\u679A\u540C\u540D\u540C\u9636\u788E\u7247\u53EF\u5347\u4E00\u9636\u3002"],talents:["learn","\u70B9\u4EAE\u661F\u70B9\u89E3\u9501\u53F3\u4FA7\u5206\u652F\u3002\u4E09\u68F5\u6811\u53EF\u4EE5\u81EA\u7531\u642D\u914D\u3002"],attributes:["more","\u5207\u5230\u6269\u5C55\u5C5E\u6027\uFF0C\u770B\u770B\u4F69\u6234\u7B26\u6587\u5E26\u6765\u7684\u53D8\u5316\u3002"],tasks:["sign","\u6BCF\u65E5\u7B7E\u5230\u9886\u91D1\u5E01\uFF0C\u5B8C\u6210\u59D4\u6258\u540E\u8BB0\u5F97\u70B9\u9886\u53D6\u3002"],wheel:["spin","\u6BCF\u5929\u514D\u8D39\u8F6C\u4E00\u6B21\u3002\u770B\u56FE\u9274\u53EF\u67E5\u6982\u7387\u548C\u4E0A\u9650\u3002"],odds:["history","\u70B9\u8BB0\u5F55\uFF0C\u56DE\u987E\u6700\u8FD1\u5341\u4E8C\u6B21\u8F6C\u76D8\u5956\u52B1\u3002"],history:["back","\u514D\u8D39\u548C\u91D1\u5E01\u62BD\u53D6\u7684\u7ED3\u679C\u90FD\u4F1A\u4FDD\u7559\u5728\u8FD9\u91CC\u3002"],shop:["preview","\u5148\u8BD5\u542C\u6216\u9884\u89C8\uFF0C\u8D2D\u4E70\u540E\u5230\u884C\u56CA\u88C5\u5907\u3002"],inventory:["equip","\u70B9\u88C5\u5907\u8BA9\u88C5\u626E\u751F\u6548\uFF0C\u518D\u70B9\u4E00\u6B21\u53EF\u6062\u590D\u9ED8\u8BA4\u3002"],profile:["rename","\u70B9\u6539\u540D\u8BBE\u7F6E\u79F0\u547C\uFF0C\u65C5\u4EBA\u7F16\u53F7\u59CB\u7EC8\u4E0D\u53D8\u3002"],tune:["tint","\u70B9\u8272\u8C03\u5207\u6362\u63CF\u8FB9\u3002\u51CF\u5C11\u52A8\u6001\u65F6\u4F1A\u505C\u7528\u8F6C\u573A\u3002"],records:["share","\u5206\u4EAB\u822A\u7EBF\u8BA9\u670B\u53CB\u6765\u6311\u6218\uFF0C\u4E0D\u4F1A\u5206\u4EAB\u4F60\u7684\u5B58\u6863\u3002"],race:["rival","\u5148\u548C\u98CE\u5F71\u540C\u573A\u8BD5\u6ED1\u3002\u7ADE\u9010\u91C7\u7528\u7EDF\u4E00\u5C5E\u6027\u3002"],rules:["back","\u4E24\u4EBA\u5171\u7528\u76F8\u540C\u8DEF\u7EBF\uFF0C\u4F18\u5148\u6BD4\u8C01\u987A\u5229\u62B5\u8FBE\u3002"],...Io.hints};function Gu(n){let{prefs:t}=n,e=[],i=null,s="",r=null,a=!1,o=null,h=[],c=0,l="",u=0,f=()=>e[e.length-1],d=()=>n.now?.()??Date.now(),m=()=>n.wallet??t.wallet,x=()=>go(m(),d()),p=[],g=0,_=j=>(n.playerId||"local")+"/"+j;function b(){if(f()?.id==="room"){let j=n.club?.seat;if(j?.status==="waiting"&&j.quickMatch)return"queue";if(j&&j.status!=="waiting")return"rematch"}return f()?.id}function M(j){let at=p.filter(yt=>j==="skip"||yt.control.id===j).map(yt=>_(yt.key));at.length&&(t.guides=[...t.guides,...at].slice(-1e3),n.save())}function v(j=!1){j&&(c=n.time()),u++,n.change?.()}function y(j,at=2300){r=j?{message:j,end:n.time()+at}:null,v()}function T(j,at={}){if(!Vu[j])throw Error("Unknown journal page "+j);r=i=null,l="",e.push({id:j,...at}),n.visit?.(j,f()),v(!0)}function E(){if(i){i=null,v();return}if(l){k("");return}if(!n.beforeBack?.(f()?.id)){if(r=null,l="",e.pop(),!e.length){n.close();return}n.visit?.(f().id,f()),v(!0)}}function w(j="hub",at={}){e=[],T(j,at)}function S(j,at,yt,vt="\u786E\u8BA4",J=13){i={title:j,detail:at,action:yt,yes:vt,icon:J},v()}async function C(j){if(!a)try{let at=j();at?.then&&(a=!0,v(),await at)}catch(at){y(at?.message||"\u6682\u65F6\u672A\u80FD\u5B8C\u6210\uFF0C\u7A0D\u540E\u518D\u8BD5",3800)}finally{a=!1,v()}}function P(j){if(a)return;let at=h.find(yt=>yt.id===j);if(at)return s="",l&&j==="equip"&&(l=""),i||M(j),!i&&j!=="skip"&&(r=null),n.tap?.(),C(at.act)}function L(j){s!==j&&(s=j,v())}function U(j,at){t[j]=at,n.update?.(),v(),n.save()}async function O(j,at){let yt=n.purchase?await n.purchase(j,at):Wh(m(),j,at,d()),vt=n.purchase||await n.save();n.update?.();let J=yt+(vt?"":" \xB7 \u4EC5\u672C\u6B21\u6709\u6548");return y(J),yt}function N(j,at){let yt=m();if(yt.balance<j.price){y("\u8FD8\u5DEE "+(j.price-yt.balance)+" \u91D1\u5E01\uFF0C\u5B8C\u6210\u59D4\u6258\u53EF\u83B7\u5F97");return}let vt=["\u5934\u76D4","\u62A4\u81C2","\u5B88\u62A4"].includes(j.slot),J=j.days?" \xB7 \u6709\u6548 "+j.days+" \u5929":j.slot==="\u788E\u7247"?" \xB7 \u5FAE\u5149 \xD72":" \xB7 \u6C38\u4E45";S("\u8D2D\u5165\u300C"+j.name+"\u300D",j.price+" \u91D1\u5E01"+J+(vt?" \xB7 \u4EC5\u5355\u4EBA\u65C5\u5386\u5C40":"")+`
\u8D2D\u4E70\u540E\u5269\u4F59 `+(yt.balance-j.price)+" \u91D1\u5E01",async()=>{let it=await O("purchase",j.id);(en(m(),j.id,d())||it.startsWith("\u5DF2\u8D2D\u5165"))&&at?.()},"\u786E\u8BA4\u8D2D\u4E70",j.icon)}function H(j,at,yt=422,vt=297){let J=f(),it=Math.min(J.index||0,Math.max(0,at-1));if(at<=1)return 0;let ut=Ct=>()=>{J.index=(it+Ct+at)%at,v(!0)};return j.button("prev","\u4E0A\u4E00\u9875",yt-122,vt,118,ut(-1),{small:!0}),j.label(it+1+" / "+at,yt,vt,19,Vt),j.button("next","\u4E0B\u4E00\u9875",yt+122,vt,118,ut(1),{small:!0}),it}function k(j){l=l===j?"":j,v(!0)}function z(j,at){let yt=t.reduced?0:2070;o={index:j,end:n.time()+yt,duration:yt},r={message:at,end:o.end+2800},n.play?.("ring"),v()}let X={open:w,go:T,back:E,notify:y,confirm:S,activate:P,hold:L,view:rt,tx:O,set:U,host:n,prefs:t,wallet:m,buy:N,now:d,changed:v,run:C,paginate:H,previewStyle:k,wheel:z,page:f,style:x,get offset(){return g},get spin(){return o},get preview(){return l},get rev(){return u},get busy(){return a},get hot(){return h},get active(){return f()?.id}};function rt(j,at,yt){let vt=n.time(),J=f();if(!J)return[];let it=m();n.purchase||lr(it,d());let ut=x(),Ct=["night","jade"].includes(l)?l:ut.\u4E3B\u9898,Y=l==="slide"||l==="dissolve"?l:ut.\u8F6C\u573A,nt=Au(j,at,{...yt,tint:t.tint==="gold"?Ct:t.tint,pressed:s,time:vt,reduced:t.reduced}),{xmin:F,ymin:R,W:st,H:ot,button:ft,label:ht,icon:kt,star:lt}=nt;if(nt.backdrop(J.id==="talents"?"night":Ct||(J.id==="race"?"dusk":"skyport"),J.id==="hub"?.02:.15),j.save(),g=0,!i&&t.transitions&&!t.reduced&&Y&&c){let K=Math.max(0,Math.min(1,(vt-c)/300));if(Y==="slide"){let Z=96*(1-K)**3;j.translate(Z,0),g=Z*nt.unit}j.globalAlpha=.15+.85*K}nt.back(E);let St=Vu[J.id],Qt=87+St.length*32;ht(St,85,33,32,Zt,256,"left"),nt.line(Qt,33,Qt+70,33,nt.grad(Qt,0,Qt+70,0,Vt,"#ffefa800")),lt(Qt+19,33,7),J.id==="hub"&&ft("profile","Lv."+In(it)+"  "+(n.nickname||t.nickname),498,33,231,()=>T("profile"),{small:!0,icon:0}),nt.panel(665,13,159,40,.83,20),kt(11,690,32,42),ht(it.balance,758,33,22,Zt,98),["room","invite"].includes(J.id)||nt.hit("coins","\u91D1\u5E01 \xB7 \u524D\u5F80\u96C6\u5E02",744,33,160,62,()=>J.id!=="shop"&&T("shop")),(Lu[J.id]??Uu[J.id]??Io[J.id])(nt,X,J,it,vt),r&&vt>=r.end&&(r=null);let I=o?.end>vt&&J.id==="wheel",A=b();p=i||a||I||r||l?[]:Du(J,A,E0[A],nt.hot,n.club).filter(K=>!t.guides.includes(_(K.key)));let V=p[0];V&&nt.glint(V.control);let Q=a?"\u6B63\u5728\u9001\u51FA\u4FE1\u7B3A\u2026":I?"\u661F\u76D8\u8F6C\u52A8\u4E2D\u2026":r?.message??V?.text??J.note;if(Q){let K=!a&&!I&&!r&&V,Z=K?354:422,_t=K?620:Math.min(785,Math.max(280,Array.from(Q).length*20+76));nt.panel(Z-_t/2,342,_t,42,.83,21),ht(Q,Z,363,19,r?fe:Zt,_t-35),K&&ft("skip","\u8DF3\u8FC7\u63D0\u793A",748,363,137,()=>{},{height:42,small:!0})}return j.restore(),i&&(nt.hot.length=0,j.fillStyle="#051029b3",j.fillRect(F,R,st,ot),nt.panel(159,73,526,250,.98,24),kt(i.icon,214,121,78,!0),ht(i.title,453,120,27,Zt,360),nt.rule(422,154,369),nt.wrap(i.detail,422,181,20,457,3,Vt,"center"),ft("cancel","\u53D6\u6D88",311,276,174,E),ft("confirm",i.yes,533,276,192,()=>{let K=i.action;return i=null,K()},{primary:!0})),h=nt.hot,h}return X}var xr=n=>Number.isSafeInteger(n)&&n>=0?n:0;function T0(n,t=!1){let e=n??{},i=[],s={};for(let r of ze)r.id!=="endless"&&Array.isArray(e.completed)&&e.completed.includes(r.id)&&(!r.unlock||i.includes(r.unlock))&&i.push(r.id),s[r.id]=xr(e.records?.[r.id]);return{version:3,localId:/^[A-F0-9]{10}$/.test(e.localId)?e.localId:"",wallet:Vh(e.wallet),nickname:typeof e.nickname=="string"?e.nickname.slice(0,16):"\u5C71\u95F4\u65C5\u4EBA",guides:Array.isArray(e.guides)?e.guides.filter(r=>typeof r=="string").slice(-1e3):[],tint:["gold","sea","rose"].includes(e.tint)?e.tint:"gold",transitions:e.transitions!==!1,leftHand:!!e.leftHand,sensitivity:[.75,1,1.3].includes(e.sensitivity)?e.sensitivity:1,completed:i,records:s,bestDistance:xr(e.bestDistance),bestScore:xr(e.bestScore),runs:xr(e.runs),music:e.music!==!1,sound:e.sound!==!1,motion:e.motion===!0,tilt:e.tilt===!0,reduced:typeof e.reduced=="boolean"?e.reduced:t,seen:xr(e.seen),throttleTilt:e.throttleTilt!==!1}}var el=(n,t)=>!t.unlock||n.completed.includes(t.unlock);function Hu(n,t,e=Date.now()){if(t.settled||t.practice||t.status==="playing"||!el(n,t.route))return!1;t.settled=!0,t.online||(t.gain=Gh(n.wallet,t,e));let i=t.route.id;return n.runs++,n.bestDistance=Math.max(n.bestDistance,Math.floor(t.d)),n.bestScore=Math.max(n.bestScore,vi(t)),t.newRecord=vi(t)>n.records[i],n.records[i]=Math.max(n.records[i],vi(t)),t.status==="complete"&&i!=="endless"&&!n.completed.includes(i)&&n.completed.push(i),!0}function Po(n){return ze.find(t=>t.unlock===n.route.id)??(n.route.id==="wavecrest"?Ve("endless"):null)}function A0(){return new Promise((n,t)=>{let e=indexedDB.open("skybound-odyssey",1),i=!1,s=setTimeout(()=>{i=!0,t(Error("\u5B58\u6863\u8BFB\u53D6\u8D85\u65F6"))},3e3);e.onupgradeneeded=()=>e.result.createObjectStore("saves"),e.onerror=()=>{clearTimeout(s),t(e.error)},e.onblocked=()=>{i=!0,clearTimeout(s),t(Error("\u8BF7\u5173\u95ED\u5176\u5B83\u7A97\u53E3\u518D\u8BFB\u53D6\u5B58\u6863"))},e.onsuccess=()=>{clearTimeout(s);let r=e.result;if(i)return r.close();r.onversionchange=()=>r.close(),n(r)}})}function Wu(){let n;async function t(e,i,s){let r=await(n??(n=A0()));return new Promise((a,o)=>{let h=i!==void 0,c=r.transaction("saves",h?"readwrite":"readonly"),l=c.objectStore("saves"),u=l.get(e),f,d=!1;u.onsuccess=()=>{if(f=u.result??null,!!h){if(s!==void 0&&(f?.version??null)!==s){d=!0,c.abort();return}f={version:String(Number(f?.version??0)+1),value:i},l.put(f,e)}},c.oncomplete=()=>a(f),c.onabort=()=>o(d?Error("\u53E6\u4E00\u7A97\u53E3\u5DF2\u66F4\u65B0\u5B58\u6863"):c.error)})}return{storage:{async read(e){let i=await t(e);if(i!==null||e!=="progress")return i;let s=JSON.parse(localStorage.getItem("skybound-odyssey:host:"+e)??"null");if(s===null)return null;if(!s.value||s.value.version!==1)throw Error("\u65E0\u6CD5\u8BC6\u522B\u65E7\u5B58\u6863");return{version:null,value:s.value}},write:t},close(){n?.then(e=>e.close(),()=>{})}}}async function qu(n,t,e,i="progress"){let s=null,r=!1,a=Promise.resolve(),o=()=>{r=!0,t("\u672C\u673A\u5B58\u6863\u4E0D\u53EF\u7528\uFF0C\u8FDB\u5EA6\u4EC5\u4FDD\u7559\u5230\u5173\u95ED\u9875\u9762")};try{if(s=await n.storage.read(i),s&&(![1,2,3].includes(s.value?.version)||s.value?.version===3&&s.value.wallet?.version!==1))throw Error("Unknown save")}catch{s=null,o()}let h=T0(s?.value,e);function c(){let l=JSON.parse(JSON.stringify(h));return a=a.then(async()=>r?!1:(s=await n.storage.write(i,l,s?.version??null),!0)).catch(o),a}return{progress:h,save:c,close:()=>a.then(()=>n.close?.())}}var $=n=>document.getElementById(n),Sn=n=>Array.from(document.querySelectorAll(n));function yr(n){let t="http://www.w3.org/2000/svg",e=document.createElementNS(t,"svg");e.setAttribute("aria-hidden","true"),e.classList.add("ico");let i=document.createElementNS(t,"use");return i.setAttribute("href","#i-"+n),e.append(i),e}function ae(n,t){n.textContent!==t&&(n.textContent=t)}function nl(n,t=""){let e=document.createElement("span");return e.className=n,e.textContent=t,e}var C0=[[["tilt","\u503E\u659C\u8F6C\u5411","\u70B9\u4F53\u611F\u56FE\u6807\uFF0C\u81EA\u7136\u6A2A\u63E1\u624B\u673A\u3002\u5DE6\u53F3\u503E\u659C\u8F6C\u5411\uFF0C\u524D\u538B\u52A0\u901F\uFF0C\u540E\u4EF0\u51CF\u901F\u3002"],["drag","\u6ED1\u52A8\u63A7\u901F","\u62D6\u52A8\u6216\u6309\u4F4F\u753B\u9762\u4E24\u4FA7\u8F6C\u5411\u3002\u4E0A\u6ED1\u52A0\u901F\uFF0C\u4E0B\u6ED1\u51CF\u901F\u3002\u677E\u5F00\u6062\u590D\u5DE1\u822A\u3002"],["compass","\u8DE8\u8FC7\u4E91\u9699","\u5D16\u524D\u53CC\u94C3\u54CD\uFF0C\u70B9\u8D77\u8DF3\u3002\u952E\u76D8\u7528\u65B9\u5411\u952E\uFF0C\u7A7A\u683C\u8DF3\uFF0CK \u65BD\u6280\u80FD\uFF0CEsc \u6682\u505C\u3002"]],[["compass","\u8FDE\u661F\u8FFD\u98CE","\u6BCF\u8FDE\u6536 6 \u9897\u661F\u5C31\u4F1A\u63D0\u901F\u3002\u64E6\u8FC7\u8D64\u6676\u80FD\u52A0\u5206\uFF0C\u649E\u4E0A\u4F1A\u51CF\u901F\u5E76\u4E2D\u65AD\u8FDE\u51FB\u3002"],["wind","\u501F\u98CE\u5C55\u7FFC","\u8DF3\u8DC3\u548C\u52A0\u901F\u6D88\u8017\u80FD\u91CF\uFF0C\u677E\u624B\u6062\u590D\u3002\u5C0F\u5706\u5370\u65BD\u653E\u82F1\u96C4\u6280\u80FD\u3002"],["calm","\u770B\u6E05\u843D\u70B9","\u8D8A\u754C\u6216\u6389\u5165\u4E91\u9699\u4F1A\u5760\u843D\uFF0C\u7A7A\u4E2D\u9006\u98CE\u4E5F\u9700\u8D77\u8DF3\u3002\u7EA2\u5708\u548C\u6676\u58C1\u8981\u7ED5\u5F00\u3002"]],[["map","\u822A\u7EBF\u6311\u6218","\u4F9D\u6B21\u5B8C\u6210\u4E09\u6761\u6311\u6218\u3002\u907F\u5F00\u8D64\u6676\uFF0C\u91D1\u95E8\u524D\u6536\u901F\u81F3 90 km/h \u4EE5\u5185\u518D\u7A7F\u8FC7\u3002"],["retry","\u518D\u8BD5\u4E00\u6B21","\u53D7\u4F24\u540E\u56DB\u79D2\u81EA\u52A8\u56DE\u8840\u3002\u62A4\u81C2\u3001\u5934\u76D4\u51CF\u4F24\uFF0C\u5B88\u62A4\u5929\u4F7F\u6BCF\u7A0B\u80FD\u6551\u4F60\u4E00\u6B21\u3002"],["film","\u89C2\u8D4F\u4E0E\u63A5\u7BA1","\u89C2\u8D4F\u4F1A\u81EA\u52A8\u98DE\u884C\u3002\u89E6\u6478\u6216\u6309\u65B9\u5411\u952E\u5373\u53EF\u63A5\u7BA1\uFF0C\u8FD9\u4E00\u7A0B\u4E0D\u8BB0\u6210\u7EE9\u3002"]]];function Xu(n,t,e,i){let s,r,a,o=()=>n.reduced;for(let y of Sn("[data-icon]"))y.prepend(yr(y.dataset.icon));for(let y of Sn(".specks"))for(let T=0;T<36;T++){let E=document.createElement("i");E.style.cssText="top:"+(T*73%93+6)+"%;left:"+(T*19%98+1)+"%;animation-delay:-"+T*.71%7+"s",y.append(E)}function h(y,T=2.7){clearTimeout(s),ae($("notice"),y),$("notice").hidden=!y,y&&(s=setTimeout(()=>{$("notice").hidden=!0},T*1e3))}function c(y=n.wallet){$("game").dataset.theme=y.equipped.\u4E3B\u9898||"",$("game").dataset.tint=n.tint,$("game").dataset.transition=n.transitions?y.equipped.\u8F6C\u573A||"default":"none",ae($("rank"),"Lv."+In(y));let T=be.find(S=>S.id===y.equipped.\u82F1\u96C4)??be[0],E=be.indexOf(T);$("game").dataset.hero=T.id,$("arrival").style.backgroundPosition=E*100/3+"% 0%";let w=$("profile").firstElementChild;w.style.backgroundPosition=(E%2?92:7)+"% "+(E>1?92:6)+"%",w.classList.toggle("face",!y.equipped.\u5934\u50CF),y.equipped.\u5934\u50CF&&(w.style.backgroundPosition="0 0"),$("profile").classList.toggle("laurel",!!y.equipped.\u88C5\u9970)}for(let[y]of kc){let T=document.createElement("button");T.dataset.livePref=y,$("live-tools").insertBefore(T,$("return-live"))}function l(){for(let T of Sn("[data-live-pref]"))ae(T,$h(n,T.dataset.livePref));for(let T of Sn("[data-choice]"))T.setAttribute("role","switch"),T.setAttribute("aria-checked",String(n[T.dataset.choice]));let y=$("tilt-home");y.setAttribute("aria-pressed",String(n.tilt)),y.setAttribute("aria-label",n.tilt?"\u5173\u95ED\u4F53\u611F":"\u5F00\u542F\u4F53\u611F"),y.title=n.tilt?"\u5173\u95ED\u4F53\u611F":"\u5F00\u542F\u4F53\u611F",ae(y.querySelector(".label"),n.tilt?"\u4F53\u611F\u5DF2\u5F00":"\u5F00\u542F\u4F53\u611F"),$("calibrate").disabled=!n.tilt,$("game").dataset.reduced=String(o())}function u(y,T){let E=$("tickets");E.replaceChildren();for(let w of ze.slice(1)){let S=document.createElement("button"),C=el(T?{completed:T.clears}:n,w),P=(T?.best??n.records)[w.id],L=ze.find(N=>N.id===w.unlock),U=document.createElement("strong"),O=document.createElement("small");U.textContent=w.name,S.className="ticket",S.dataset.locked=String(!C),S.dataset.route=w.id,S.style.setProperty("--view",'url("./art/vistas/'+w.cover+'.webp")'),S.style.setProperty("--pan",{snow:"18%",falls:"13%",rail:"10%",orbit:"14%"}[w.cover]),O.textContent=C?P?"\u6700\u4F73 "+P:w.id==="endless"?"\u65E0\u9650\u822A\u7A0B":w.scenes.length+" \u5883 \xB7 "+w.scenes.length*336+" m":"\u5148\u8FC7"+L.name,C||O.prepend(yr("lock")),S.append(U,O),S.addEventListener("click",()=>C?y(w.id):h("\u5B8C\u6210\u300C"+L.name+"\u300D\u540E\u5F00\u653E")),E.append(S)}}function f(y){$("lessons").replaceChildren();for(let[T,E,w]of C0[y]){let S=document.createElement("div");S.className="lesson";let C=document.createElement("h2"),P=document.createElement("p");C.textContent=E,P.textContent=w;let L=y===0?nl("tutorial-img "+T):T==="compass"?nl("trinket lesson-star"):yr(T);S.append(L,C,P),$("lessons").append(S)}for(let T of Sn("[data-page]"))T.setAttribute("aria-pressed",String(Number(T.dataset.page)===y))}for(let y of Sn("[data-page]"))y.addEventListener("click",()=>f(Number(y.dataset.page)),{signal:t});let d=-1,m,x=0;function p(y){y&&(clearTimeout(r),ae($("effect"),y),$("effect").classList.remove("show"),$("effect").offsetWidth,$("effect").classList.add("show"),r=setTimeout(()=>$("effect").classList.remove("show"),990))}function g(y){d=-1,x=0,$("game").dataset.live=String(!!y.live),$("live-tools").hidden=!0,$("pause-button").setAttribute("aria-label",y.live?"\u7ADE\u9010\u8BBE\u7F6E":"\u6682\u505C");for(let E of Sn('[data-go="home"]'))E.classList.contains("circle")?E.setAttribute("aria-label",y.trial?"\u8FD4\u56DE\u82F1\u96C4":"\u8FD4\u56DE\u4E3B\u9875"):ae(E.lastChild,y.trial?"\u8FD4\u56DE\u82F1\u96C4":"\u8FD4\u56DE\u4E3B\u9875");$("game").dataset.fall="false",m=be.find(E=>E.id===y.stats.hero),ae($("skill").querySelector("small"),m.skill),$("skill").setAttribute("aria-label","\u82F1\u96C4\u6280\u80FD \xB7 "+m.skill),$("skill").title=m.detail+" \u6D88\u8017 "+m.cost+" \u80FD\u91CF",$("jump").title="\u8D77\u8DF3\u6D88\u8017 "+y.stats.jumpCost+" \u80FD\u91CF";let T={fox:15,hare:8,deer:9,cat:14}[m.id];$("skill").firstElementChild.style.backgroundPosition=T%4*100/3+"% "+Math.floor(T/4)*100/3+"%",delete $("tutorial").dataset.step,$("effect").classList.remove("show"),$("stops").replaceChildren();for(let E=0;E<=y.route.scenes.length;E++){let w=document.createElement("i");w.style.left=E/y.route.scenes.length*100+"%",$("stops").append(w)}$("tutorial").hidden=!0,ae($("alert"),""),ae($("mode"),y.race?y.race.mode==="relay"?y.race.first?"\u4E8C\u53F7\u65C5\u4EBA":"\u4E00\u53F7\u65C5\u4EBA":"\u7ADE\u9010":y.watch?"\u89C2\u8D4F \xB7 \u8F7B\u89E6\u63A5\u7BA1":y.offline?"\u65AD\u7EBF\u8BD5\u6ED1 \xB7 \u4E0D\u8BB0\u6210\u7EE9":y.practice?"\u8BD5\u73A9 \xB7 \u4E0D\u8BB0\u6210\u7EE9":y.attempt?.fair?"\u516C\u5E73\u6311\u6218":"")}function _(y,T){if(y.practice)return $("tutorial").hidden=!0,0;let E=$("tutorial"),[w,S,C]=qh(y,T,e.seen,n.tilt)||[];return E.hidden=!S,S?(ae(E.firstElementChild,S),E.dataset.step!==String(w)&&(E.dataset.step=String(w),x=y.time),C||y.time-x>3.75?w:0):0}let b=$("speed").querySelector("b");function M(y,T){let E=$("game");if(E.dataset.watch=String(y.watch),$("launch-count").hidden=!y.race?.countdown,y.live&&(ae($("launch-count"),String(y.race.countdown)),ae($("mode"),y.race.notice||"\u540C\u573A\u7ADE\u9010")),$("rival").hidden=!y.rival,y.rival){let L=y.rival,U=Math.round(L.d-y.d);ae($("rival"),L.name+" \xB7 "+(L.status==="failed"?"\u6298\u7FFC":L.status==="complete"?"\u62B5\u8FBE":U===0?"\u5E76\u80A9":(U>0?"\u9886\u5148 ":"\u843D\u540E ")+Math.abs(U)+" m"))}E.dataset.lefty=String(n.leftHand),E.dataset.hurt=String(y.hit>.57),E.dataset.ward=String(y.ward>0||y.phase>0);let w=y.watch?null:uu(y);E.dataset.urgent=String(!!w?.jump&&!!w.urgent),$("jump").style.setProperty("--ready",Math.round(360*(w?.progress??0))+"deg"),$("skill").style.setProperty("--ready",Math.round(360*(y.cooldown?1-y.cooldown/(m.cd*(1-y.stats.cooldown)):0))+"deg");let S=$("vitals").children;for(let[L,U]of["health","energy"].entries()){let O=Math.ceil(y[U]),N=S[L];(N.getAttribute("aria-valuenow")!==String(O)||N.getAttribute("aria-valuemax")!==String(y.stats[U]))&&(N.setAttribute("aria-valuenow",O),N.setAttribute("aria-valuemax",y.stats[U]),ae(N.lastElementChild,String(O)),N.firstElementChild.style.width=100*O/y.stats[U]+"%")}$("guardian").hidden=!y.angel,$("jump").classList.toggle("low",y.energy<y.stats.jumpCost),$("skill").classList.toggle("low",y.energy<m.cost),ae($("skill").lastElementChild,y.cooldown?String(Math.ceil(y.cooldown)):""),d!==y.index&&(d=y.index,ae($("stage"),Re[y.key].name),Array.from($("stops").children).forEach((L,U)=>L.classList.toggle("on",U<=d%y.route.scenes.length))),E.dataset.cinema=String(y.watch&&y.time>3.6),$("stage").style.opacity=String(y.d%336<86?1:0);let C=$("level");C.hidden=!n.tilt||y.watch,C.hidden||(C.firstElementChild.style.left=50+45*(T.steer||0)+"%");let P=y.status==="complete"?"100%":y.d%(y.route.scenes.length*336)/(y.route.scenes.length*336)*100+"%";$("needle").style.left=P,$("filled").style.width=P,E.dataset.distance=Math.floor(y.d),E.dataset.x=y.x.toFixed(2),E.style.setProperty("--rush",String(Math.max(0,Math.min(1,(y.speed-24)/23)))),E.dataset.edge=String(Math.abs(y.x)>4.49),ae($("stars"),String(y.stars)),ae($("distance"),Math.floor(y.d).toLocaleString("en-US")),ae($("combo"),y.streak>=3?"\xD7"+y.streak:""),ae(b,String(Math.round(y.speed*3.6))),ae($("alert"),w?.label??"");for(let L of y.events){if(y.watch)break;L.type==="takeover"&&(ae($("mode"),"\u81EA\u7531\u6ED1\u884C \xB7 \u4E0D\u8BB0\u6210\u7EE9"),p("\u5DF2\u63A5\u7BA1")),L.type==="rush"&&L.value<=18&&p("\u8FFD\u98CE \xD7"+L.value),L.type==="landscape"&&p(ur[Re[L.value].vehicle].name),L.type==="hit"&&p("\u2212"+L.amount+"  "+L.value),L.type==="cross"&&!y.race&&p("\u8D8A\u8FC7\u4E91\u9699  +55"),["skill","revive","tired"].includes(L.type)&&p(L.value),L.type==="ring"&&p("\u7A7F\u73AF +120"),L.type==="skim"&&p("\u64E6\u8EAB +75"),L.type==="star"&&!o()&&$("stars").animate&&$("stars").animate([{transform:"scale(1.2)",color:"#ffdc79"},{transform:"scale(1)"}],{duration:204})}return _(y,T)}function v(y){let T=y.status==="complete",E=be.findIndex(C=>C.id===y.stats.hero);$("expression").style.backgroundPosition=E*100/3+"% "+(T?"50%":"100%"),$("result-screen").classList.toggle("lost",!T),ae($("ending"),T?y.route.id==="dream"?"\u98DE\u8D8A\u661F\u6D77":"\u822A\u7EBF\u5B8C\u6210":"\u6298\u7FFC\u60DC\u522B"),ae($("reason"),T?y.practice?"\u89C2\u8D4F\u4E0E\u8BD5\u73A9\u4E0D\u8BA1\u5165\u7EAA\u5F55":(y.newRecord?"\u65B0\u7EAA\u5F55 ":"\u5F97\u5206 ")+vi(y)+"\u3000\u6700\u4F73\u8FDE\u661F "+y.bestStreak:y.reason);let w=y.gain;ae($("gains"),w?"+"+w.coins+" \u91D1\u5E01\u3000+"+w.xp+" \u7ECF\u9A8C"+(w.levelUp?"\u3000\u5347\u81F3 Lv."+w.level:"")+(w.fragment?"\u3000\u7B26\u6587\u788E\u7247 +1":""):""),clearTimeout(a),$("supplies").hidden=!i.available(y),$("supplies").hidden&&(y.reviewBonus=!1),$("bonus-offer").hidden=!y.reviewBonus,$("result-actions").hidden=!!y.reviewBonus,y.reviewBonus&&ae($("gains"),jh),!$("supplies").hidden&&w?.bonusUntil&&(a=setTimeout(()=>{$("game").dataset.screen==="result"&&v(y)},Math.max(5,w.bonusUntil-6e4-(e.club?.now()??Date.now())+1)));for(let C of["next","retry","reroll"])$(C).disabled=!!y.confirming||i.busy;$("result-screen").querySelector("[data-go=home]").disabled=i.busy,y.offline&&ae($("gains"),"\u65AD\u7EBF\u8BD5\u6ED1\u4E0D\u8BA1\u6210\u7EE9 \xB7 \u518D\u98DE\u4E00\u6B21\u53EF\u91CD\u8FDE"),i.busy&&ae($("gains"),"\u6B63\u5728\u7B49\u5F85\u64AD\u653E\u7ED3\u679C\u2026"),y.confirming?ae($("gains"),"\u6B63\u5728\u6838\u9A8C\u822A\u7A0B\u2026"):y.outstanding?ae($("gains"),y.retired?y.outstanding:"\u56DE\u6267\u5F85\u6838\u5BF9 \xB7 \u5728\u7ADE\u9010\u9875\u91CD\u8BD5"):y.ranked&&ae($("gains"),"\u5DF2\u4E0A\u699C\u3000"+$("gains").textContent);let S=Math.floor(y.time);if($("elapsed").replaceChildren(yr("time"),"\u7528\u65F6 "+Math.floor(S/60)+":"+String(S%60).padStart(2,"0")),$("count").replaceChildren(nl("spark"),"\u661F\u5149 "+y.stars),$("travelled").replaceChildren(yr("peak"),"\u91CC\u7A0B "+Math.floor(y.d).toLocaleString("en-US")+" m"),$("next").hidden=!T||!Po(y)||y.practice,$("reroll").hidden=!$("next").hidden||y.practice,ae($("retry"),y.practice&&!y.offline&&y.route.id==="dream"?"\u4EB2\u81EA\u6ED1\u884C":"\u518D\u98DE\u4E00\u6B21"),y.race){let C=gu(y);$("expression").style.backgroundPosition=E*100/3+"% "+(C.expression??2)*50+"%",ae($("ending"),C.title),ae($("reason"),C.reason),ae($("gains"),C.detail||"\u51C6\u5907\u597D\u540E\u518D\u51FA\u53D1"),ae($("retry"),y.live?y.race.interrupted?"\u8FD4\u56DE\u7ADE\u9010":"\u8FD4\u56DE\u623F\u95F4":C.pass?"\u4E8C\u53F7\u51FA\u53D1":"\u518D\u8D5B\u4E00\u6B21"),$("next").hidden=$("reroll").hidden=!0}}return t.addEventListener("abort",()=>{clearTimeout(s),clearTimeout(a),clearTimeout(r)}),l(),{begin:g,settings:l,routes:u,guide:f,hud:M,result:v,notify:h,profile:c}}function R0(n){return new Promise((t,e)=>{let i=new Image;i.onload=()=>t(i),i.onerror=()=>e(Error("\u672A\u80FD\u52A0\u8F7D\u9A7F\u7AD9\u753B\u5377")),i.src=window.skyboundImages?.[n]??n})}function Yu(n,t){let e=$("lodge-buttons"),i=$("lodge"),s=$("lodge-screen"),r=i.getContext("2d",{alpha:!1}),a=0,o=0,h="",c,l,u,f=0,d=-1,m=$("letter-form"),x=$("letter"),p=(P,L,U)=>P.addEventListener(L,U,{signal:t}),g;function _(P,L="",U=16,O=!1){return g?Promise.resolve(null):($("letter-heading").textContent=P,x.value=L,x.type=O?"password":"text",x.maxLength=U,m.hidden=!1,e.inert=!0,x.focus(),x.select(),new Promise(N=>{g=N}))}function b(P){if(!g)return;m.hidden=!0,e.inert=!1,x.value="";let L=g;g=null,L(P)}p(m,"submit",P=>{P.preventDefault(),b(x.value.trim())}),p($("letter-cancel"),"click",()=>b(null));async function M(P){let L=location.origin+location.pathname+"?"+iu(P);if(location.protocol==="file:")return v.notify("\u79BB\u7EBF\u6587\u4EF6\u4E0D\u80FD\u53D1\u9001\u94FE\u63A5");try{await navigator.clipboard.writeText(L),v.notify("\u5DF2\u590D\u5236\u9080\u8BF7\u94FE\u63A5")}catch{await _("\u590D\u5236\u9080\u8BF7\u94FE\u63A5",L,2048)}}let v=Gu(Object.assign(Object.create(n),{ask:_,share:M,async rename(){let P=await _("\u65C5\u4EBA\u7684\u540D\u5B57",n.nickname,16);P!==null&&v.notify(await n.asyncRename(P))}}));function y(){let P=s.clientWidth,L=s.clientHeight;if(!P||!L)return;let U=Math.min(devicePixelRatio||1,2,Math.sqrt(26e5/(P*L))),O=getComputedStyle(e);c={width:P,height:L,scale:U,safe:{top:parseFloat(O.paddingTop),bottom:parseFloat(O.paddingBottom),left:parseFloat(O.paddingLeft),right:parseFloat(O.paddingRight)}},i.width=Math.round(U*P),i.height=Math.round(U*L),h="",T()}function T(){if(!l||!c||s.hidden)return;d=v.rev;let P=v.view(r,l,c);e.style.transform=v.offset?"translateX("+v.offset+"px)":"",s.dataset.page=v.active||"",s.setAttribute("aria-busy",String(v.busy));let L=JSON.stringify(P.map(O=>[O.id,O.title,O.x,O.y,O.w,O.h]));if(L===h)return;h=L;let U=document.activeElement?.dataset?.act;e.replaceChildren(...P.map(({id:O,title:N,x:H,y:k,w:z,h:X})=>{let rt=document.createElement("button");return rt.dataset.act=O,rt.type="button",rt.setAttribute("aria-label",N),rt.style.cssText="left:"+H+"px;top:"+k+"px;width:"+z+"px;height:"+X+"px",rt})),U&&([...e.children].find(O=>O.dataset.act===U)||e.firstChild)?.focus({preventScroll:!0})}function E(P){t.aborted||s.hidden||((d!==v.rev||P-f>=(n.prefs.reduced?160:40)||P<f)&&(f=P,T()),a=requestAnimationFrame(E))}async function w(P,L={}){let U=++o;try{if(l??(l=await(u??(u=Tu(R0)))),t.aborted||U!==o)return;n.show(),v.open(P,L),y(),cancelAnimationFrame(a),a=requestAnimationFrame(E)}catch(O){u=null,n.warn(O.message)}}function S(){o++,b(null),cancelAnimationFrame(a)}function C(){if(g){b(null);return}v.busy||(v.back(),T())}p(e,"pointerdown",P=>{v.hold(P.target.dataset.act),T()});for(let P of["pointerup","pointercancel","pointerleave"])p(e,P,()=>{v.hold(""),T()});return p(e,"click",P=>{!P.target.dataset.act||g||(P.stopPropagation(),v.activate(P.target.dataset.act),T())}),t.addEventListener("abort",S,{once:!0}),{open:w,back:C,close:S,resize:y,journal:v,ask:_,share:M}}var mf=0,Ol=1,gf=2;var Fl=1,xf=2,Xn=3,hi=0,je=1,An=2,pi=0,ji=1,yn=2,kl=3,Bl=4,yf=5,Ii=100,vf=101,_f=102,bf=103,Mf=104,Sf=200,wf=201,Ef=202,Tf=203,ea=204,na=205,Af=206,Cf=207,Rf=208,If=209,Pf=210,Df=211,Lf=212,Nf=213,Uf=214,La=0,Na=1,Ua=2,Qi=3,Oa=4,Fa=5,ka=6,Ba=7,zl=0,Of=1,Ff=2,mi=0,kf=1,Bf=2,zf=3,Vf=4,Gf=5,Hf=6,Wf=7;var Vl=300,rs=301,os=302,za=303,Va=304,$r=306,zs=1e3,Ri=1001,ia=1002,rn=1003,qf=1004;var Kr=1005;var $e=1006,Ga=1007;var Yn=1008;var Jn=1009,Gl=1010,Hl=1011,Js=1012,Ha=1013,Oi=1014,Zn=1015,Zs=1016,Wa=1017,qa=1018,$s=1020,Wl=35902,ql=35899,Xl=1021,Yl=1022,an=1023,Vs=1026,Ks=1027,Jl=1028,Xa=1029,Zl=1030,Ya=1031;var Ja=1033,jr=33776,Qr=33777,to=33778,eo=33779,Za=35840,$a=35841,Ka=35842,ja=35843,Qa=36196,tc=37492,ec=37496,nc=37808,ic=37809,sc=37810,rc=37811,oc=37812,ac=37813,cc=37814,lc=37815,hc=37816,uc=37817,fc=37818,dc=37819,pc=37820,mc=37821,gc=36492,xc=36494,yc=36495,vc=36283,_c=36284,bc=36285,Mc=36286;var Tr=2300,sa=2301,Qo=2302,Rl=2400,Il=2401,Pl=2402;var Xf=3200,Yf=3201;var Jf=0,Zf=1,Fn="",mn="srgb",ts="srgb-linear",Ar="linear",me="srgb";var Ki=7680;var Dl=519,$f=512,Kf=513,jf=514,$l=515,Qf=516,td=517,ed=518,nd=519,Ll=35044,no=35048;var Kl="300 es",On=2e3,Cr=2001;var ui=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},qe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var il=Math.PI/180,ra=180/Math.PI;function io(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(qe[n&255]+qe[n>>8&255]+qe[n>>16&255]+qe[n>>24&255]+"-"+qe[t&255]+qe[t>>8&255]+"-"+qe[t>>16&15|64]+qe[t>>24&255]+"-"+qe[e&63|128]+qe[e>>8&255]+"-"+qe[e>>16&255]+qe[e>>24&255]+qe[i&255]+qe[i>>8&255]+qe[i>>16&255]+qe[i>>24&255]).toLowerCase()}function ne(n,t,e){return Math.max(t,Math.min(e,n))}function I0(n,t){return(n%t+t)%t}function sl(n,t,e){return(1-e)*n+e*t}function vr(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function sn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Gt=class n{constructor(t=0,e=0){n.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ne(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ne(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},En=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let h=i[s+0],c=i[s+1],l=i[s+2],u=i[s+3],f=r[a+0],d=r[a+1],m=r[a+2],x=r[a+3];if(o===0){t[e+0]=h,t[e+1]=c,t[e+2]=l,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=x;return}if(u!==x||h!==f||c!==d||l!==m){let p=1-o,g=h*f+c*d+l*m+u*x,_=g>=0?1:-1,b=1-g*g;if(b>Number.EPSILON){let v=Math.sqrt(b),y=Math.atan2(v,g*_);p=Math.sin(p*y)/v,o=Math.sin(o*y)/v}let M=o*_;if(h=h*p+f*M,c=c*p+d*M,l=l*p+m*M,u=u*p+x*M,p===1-o){let v=1/Math.sqrt(h*h+c*c+l*l+u*u);h*=v,c*=v,l*=v,u*=v}}t[e]=h,t[e+1]=c,t[e+2]=l,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],h=i[s+1],c=i[s+2],l=i[s+3],u=r[a],f=r[a+1],d=r[a+2],m=r[a+3];return t[e]=o*m+l*u+h*d-c*f,t[e+1]=h*m+l*f+c*u-o*d,t[e+2]=c*m+l*d+o*f-h*u,t[e+3]=l*m-o*u-h*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,h=Math.sin,c=o(i/2),l=o(s/2),u=o(r/2),f=h(i/2),d=h(s/2),m=h(r/2);switch(a){case"XYZ":this._x=f*l*u+c*d*m,this._y=c*d*u-f*l*m,this._z=c*l*m+f*d*u,this._w=c*l*u-f*d*m;break;case"YXZ":this._x=f*l*u+c*d*m,this._y=c*d*u-f*l*m,this._z=c*l*m-f*d*u,this._w=c*l*u+f*d*m;break;case"ZXY":this._x=f*l*u-c*d*m,this._y=c*d*u+f*l*m,this._z=c*l*m+f*d*u,this._w=c*l*u-f*d*m;break;case"ZYX":this._x=f*l*u-c*d*m,this._y=c*d*u+f*l*m,this._z=c*l*m-f*d*u,this._w=c*l*u+f*d*m;break;case"YZX":this._x=f*l*u+c*d*m,this._y=c*d*u+f*l*m,this._z=c*l*m-f*d*u,this._w=c*l*u-f*d*m;break;case"XZY":this._x=f*l*u-c*d*m,this._y=c*d*u-f*l*m,this._z=c*l*m+f*d*u,this._w=c*l*u+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],h=e[9],c=e[2],l=e[6],u=e[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(l-h)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(l-h)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(h+l)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(h+l)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ne(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,h=e._y,c=e._z,l=e._w;return this._x=i*l+a*o+s*c-r*h,this._y=s*l+a*h+r*o-i*c,this._z=r*l+a*c+i*h-s*o,this._w=a*l-i*o-s*h-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+i*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=s,this._z=r,this;let h=1-o*o;if(h<=Number.EPSILON){let d=1-e;return this._w=d*a+e*this._w,this._x=d*i+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(h),l=Math.atan2(c,o),u=Math.sin((1-e)*l)/c,f=Math.sin(e*l)/c;return this._w=a*u+this._w*f,this._x=i*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class n{constructor(t=0,e=0,i=0){n.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ju.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ju.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,h=t.w,c=2*(a*s-o*i),l=2*(o*e-r*s),u=2*(r*i-a*e);return this.x=e+h*c+a*u-o*l,this.y=i+h*l+o*c-r*u,this.z=s+h*u+r*l-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ne(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,h=e.z;return this.x=s*h-r*o,this.y=r*a-i*h,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return rl.copy(this).projectOnVector(t),this.sub(rl)}reflect(t){return this.sub(rl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ne(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},rl=new G,Ju=new En,Kt=class n{constructor(t,e,i,s,r,a,o,h,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,h,c)}set(t,e,i,s,r,a,o,h,c){let l=this.elements;return l[0]=t,l[1]=s,l[2]=o,l[3]=e,l[4]=r,l[5]=h,l[6]=i,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],h=i[6],c=i[1],l=i[4],u=i[7],f=i[2],d=i[5],m=i[8],x=s[0],p=s[3],g=s[6],_=s[1],b=s[4],M=s[7],v=s[2],y=s[5],T=s[8];return r[0]=a*x+o*_+h*v,r[3]=a*p+o*b+h*y,r[6]=a*g+o*M+h*T,r[1]=c*x+l*_+u*v,r[4]=c*p+l*b+u*y,r[7]=c*g+l*M+u*T,r[2]=f*x+d*_+m*v,r[5]=f*p+d*b+m*y,r[8]=f*g+d*M+m*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],h=t[6],c=t[7],l=t[8];return e*a*l-e*o*c-i*r*l+i*o*h+s*r*c-s*a*h}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],h=t[6],c=t[7],l=t[8],u=l*a-o*c,f=o*h-l*r,d=c*r-a*h,m=e*u+i*f+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=u*x,t[1]=(s*c-l*i)*x,t[2]=(o*i-s*a)*x,t[3]=f*x,t[4]=(l*e-s*h)*x,t[5]=(s*r-o*e)*x,t[6]=d*x,t[7]=(i*h-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let h=Math.cos(r),c=Math.sin(r);return this.set(i*h,i*c,-i*(h*a+c*o)+a+t,-s*c,s*h,-s*(-c*a+h*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(ol.makeScale(t,e)),this}rotate(t){return this.premultiply(ol.makeRotation(-t)),this}translate(t,e){return this.premultiply(ol.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ol=new Kt;function jl(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Gs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function id(){let n=Gs("canvas");return n.style.display="block",n}var Zu={};function Hs(n){n in Zu||(Zu[n]=!0,console.warn(n))}function sd(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var $u=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ku=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function P0(){let n={enabled:!0,workingColorSpace:ts,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===me&&(s.r=li(s.r),s.g=li(s.g),s.b=li(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===me&&(s.r=Bs(s.r),s.g=Bs(s.g),s.b=Bs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fn?Ar:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Hs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Hs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ts]:{primaries:t,whitePoint:i,transfer:Ar,toXYZ:$u,fromXYZ:Ku,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:mn},outputColorSpaceConfig:{drawingBufferColorSpace:mn}},[mn]:{primaries:t,whitePoint:i,transfer:me,toXYZ:$u,fromXYZ:Ku,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:mn}}}),n}var ce=P0();function li(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Bs(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Ts,oa=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Ts===void 0&&(Ts=Gs("canvas")),Ts.width=t.width,Ts.height=t.height;let s=Ts.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Ts}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Gs("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=li(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(li(e[i]/255)*255):e[i]=li(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},D0=0,Ws=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:D0++}),this.uuid=io(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(al(s[a].image)):r.push(al(s[a]))}else r=al(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function al(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?oa.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var L0=0,cl=new G,He=class n extends ui{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Ri,s=Ri,r=$e,a=Yn,o=an,h=Jn,c=n.DEFAULT_ANISOTROPY,l=Fn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:L0++}),this.uuid=io(),this.name="",this.source=new Ws(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=h,this.offset=new Gt(0,0),this.repeat=new Gt(1,1),this.center=new Gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=l,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(cl).x}get height(){return this.source.getSize(cl).y}get depth(){return this.source.getSize(cl).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Vl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case zs:t.x=t.x-Math.floor(t.x);break;case Ri:t.x=t.x<0?0:1;break;case ia:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case zs:t.y=t.y-Math.floor(t.y);break;case Ri:t.y=t.y<0?0:1;break;case ia:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};He.DEFAULT_IMAGE=null;He.DEFAULT_MAPPING=Vl;He.DEFAULT_ANISOTROPY=1;var Ce=class n{constructor(t=0,e=0,i=0,s=1){n.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,h=t.elements,c=h[0],l=h[4],u=h[8],f=h[1],d=h[5],m=h[9],x=h[2],p=h[6],g=h[10];if(Math.abs(l-f)<.01&&Math.abs(u-x)<.01&&Math.abs(m-p)<.01){if(Math.abs(l+f)<.1&&Math.abs(u+x)<.1&&Math.abs(m+p)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(c+1)/2,M=(d+1)/2,v=(g+1)/2,y=(l+f)/4,T=(u+x)/4,E=(m+p)/4;return b>M&&b>v?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=y/i,r=T/i):M>v?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=y/s,r=E/s):v<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(v),i=T/r,s=E/r),this.set(i,s,r,e),this}let _=Math.sqrt((p-m)*(p-m)+(u-x)*(u-x)+(f-l)*(f-l));return Math.abs(_)<.001&&(_=1),this.x=(p-m)/_,this.y=(u-x)/_,this.z=(f-l)/_,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this.w=ne(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this.w=ne(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ne(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},aa=class extends ui{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:$e,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Ce(0,0,t,e),this.scissorTest=!1,this.viewport=new Ce(0,0,t,e);let s={width:t,height:e,depth:i.depth},r=new He(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){let e={minFilter:$e,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ws(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},qn=class extends aa{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Rr=class extends He{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ca=class extends He{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=rn,this.minFilter=rn,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Pi=class{constructor(t=new G(1/0,1/0,1/0),e=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Ln.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Ln.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Ln.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Ln):Ln.fromBufferAttribute(r,a),Ln.applyMatrix4(t.matrixWorld),this.expandByPoint(Ln);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Do.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Do.copy(i.boundingBox)),Do.applyMatrix4(t.matrixWorld),this.union(Do)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ln),Ln.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(_r),Lo.subVectors(this.max,_r),As.subVectors(t.a,_r),Cs.subVectors(t.b,_r),Rs.subVectors(t.c,_r),Mi.subVectors(Cs,As),Si.subVectors(Rs,Cs),Yi.subVectors(As,Rs);let e=[0,-Mi.z,Mi.y,0,-Si.z,Si.y,0,-Yi.z,Yi.y,Mi.z,0,-Mi.x,Si.z,0,-Si.x,Yi.z,0,-Yi.x,-Mi.y,Mi.x,0,-Si.y,Si.x,0,-Yi.y,Yi.x,0];return!ll(e,As,Cs,Rs,Lo)||(e=[1,0,0,0,1,0,0,0,1],!ll(e,As,Cs,Rs,Lo))?!1:(No.crossVectors(Mi,Si),e=[No.x,No.y,No.z],ll(e,As,Cs,Rs,Lo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ln).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ln).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(si[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),si[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),si[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),si[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),si[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),si[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),si[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),si[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(si),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},si=[new G,new G,new G,new G,new G,new G,new G,new G],Ln=new G,Do=new Pi,As=new G,Cs=new G,Rs=new G,Mi=new G,Si=new G,Yi=new G,_r=new G,Lo=new G,No=new G,Ji=new G;function ll(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Ji.fromArray(n,r);let o=s.x*Math.abs(Ji.x)+s.y*Math.abs(Ji.y)+s.z*Math.abs(Ji.z),h=t.dot(Ji),c=e.dot(Ji),l=i.dot(Ji);if(Math.max(-Math.max(h,c,l),Math.min(h,c,l))>o)return!1}return!0}var N0=new Pi,br=new G,hl=new G,es=class{constructor(t=new G,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):N0.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;br.subVectors(t,this.center);let e=br.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(br,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(hl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(br.copy(t.center).add(hl)),this.expandByPoint(br.copy(t.center).sub(hl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ri=new G,ul=new G,Uo=new G,wi=new G,fl=new G,Oo=new G,dl=new G,Ir=class{constructor(t=new G,e=new G(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ri)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ri.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ri.copy(this.origin).addScaledVector(this.direction,e),ri.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){ul.copy(t).add(e).multiplyScalar(.5),Uo.copy(e).sub(t).normalize(),wi.copy(this.origin).sub(ul);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Uo),o=wi.dot(this.direction),h=-wi.dot(Uo),c=wi.lengthSq(),l=Math.abs(1-a*a),u,f,d,m;if(l>0)if(u=a*h-o,f=a*o-h,m=r*l,u>=0)if(f>=-m)if(f<=m){let x=1/l;u*=x,f*=x,d=u*(u+a*f+2*o)+f*(a*u+f+2*h)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*h)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*h)+c;else f<=-m?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-h),r),d=-u*u+f*(f+2*h)+c):f<=m?(u=0,f=Math.min(Math.max(-r,-h),r),d=f*(f+2*h)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-h),r),d=-u*u+f*(f+2*h)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*h)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ul).addScaledVector(Uo,f),d}intersectSphere(t,e){ri.subVectors(t.center,this.origin);let i=ri.dot(this.direction),s=ri.dot(ri)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,h=i+a;return h<0?null:o<0?this.at(h,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,h,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),l>=0?(r=(t.min.y-f.y)*l,a=(t.max.y-f.y)*l):(r=(t.max.y-f.y)*l,a=(t.min.y-f.y)*l),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-f.z)*u,h=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,h=(t.min.z-f.z)*u),i>h||o>s)||((o>i||i!==i)&&(i=o),(h<s||s!==s)&&(s=h),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,ri)!==null}intersectTriangle(t,e,i,s,r){fl.subVectors(e,t),Oo.subVectors(i,t),dl.crossVectors(fl,Oo);let a=this.direction.dot(dl),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;wi.subVectors(this.origin,t);let h=o*this.direction.dot(Oo.crossVectors(wi,Oo));if(h<0)return null;let c=o*this.direction.dot(fl.cross(wi));if(c<0||h+c>a)return null;let l=-o*wi.dot(dl);return l<0?null:this.at(l/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ee=class n{constructor(t,e,i,s,r,a,o,h,c,l,u,f,d,m,x,p){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,h,c,l,u,f,d,m,x,p)}set(t,e,i,s,r,a,o,h,c,l,u,f,d,m,x,p){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=h,g[2]=c,g[6]=l,g[10]=u,g[14]=f,g[3]=d,g[7]=m,g[11]=x,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/Is.setFromMatrixColumn(t,0).length(),r=1/Is.setFromMatrixColumn(t,1).length(),a=1/Is.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),h=Math.cos(s),c=Math.sin(s),l=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=a*l,d=a*u,m=o*l,x=o*u;e[0]=h*l,e[4]=-h*u,e[8]=c,e[1]=d+m*c,e[5]=f-x*c,e[9]=-o*h,e[2]=x-f*c,e[6]=m+d*c,e[10]=a*h}else if(t.order==="YXZ"){let f=h*l,d=h*u,m=c*l,x=c*u;e[0]=f+x*o,e[4]=m*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*l,e[9]=-o,e[2]=d*o-m,e[6]=x+f*o,e[10]=a*h}else if(t.order==="ZXY"){let f=h*l,d=h*u,m=c*l,x=c*u;e[0]=f-x*o,e[4]=-a*u,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*l,e[9]=x-f*o,e[2]=-a*c,e[6]=o,e[10]=a*h}else if(t.order==="ZYX"){let f=a*l,d=a*u,m=o*l,x=o*u;e[0]=h*l,e[4]=m*c-d,e[8]=f*c+x,e[1]=h*u,e[5]=x*c+f,e[9]=d*c-m,e[2]=-c,e[6]=o*h,e[10]=a*h}else if(t.order==="YZX"){let f=a*h,d=a*c,m=o*h,x=o*c;e[0]=h*l,e[4]=x-f*u,e[8]=m*u+d,e[1]=u,e[5]=a*l,e[9]=-o*l,e[2]=-c*l,e[6]=d*u+m,e[10]=f-x*u}else if(t.order==="XZY"){let f=a*h,d=a*c,m=o*h,x=o*c;e[0]=h*l,e[4]=-u,e[8]=c*l,e[1]=f*u+x,e[5]=a*l,e[9]=d*u-m,e[2]=m*u-d,e[6]=o*l,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(U0,t,O0)}lookAt(t,e,i){let s=this.elements;return dn.subVectors(t,e),dn.lengthSq()===0&&(dn.z=1),dn.normalize(),Ei.crossVectors(i,dn),Ei.lengthSq()===0&&(Math.abs(i.z)===1?dn.x+=1e-4:dn.z+=1e-4,dn.normalize(),Ei.crossVectors(i,dn)),Ei.normalize(),Fo.crossVectors(dn,Ei),s[0]=Ei.x,s[4]=Fo.x,s[8]=dn.x,s[1]=Ei.y,s[5]=Fo.y,s[9]=dn.y,s[2]=Ei.z,s[6]=Fo.z,s[10]=dn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],h=i[8],c=i[12],l=i[1],u=i[5],f=i[9],d=i[13],m=i[2],x=i[6],p=i[10],g=i[14],_=i[3],b=i[7],M=i[11],v=i[15],y=s[0],T=s[4],E=s[8],w=s[12],S=s[1],C=s[5],P=s[9],L=s[13],U=s[2],O=s[6],N=s[10],H=s[14],k=s[3],z=s[7],X=s[11],rt=s[15];return r[0]=a*y+o*S+h*U+c*k,r[4]=a*T+o*C+h*O+c*z,r[8]=a*E+o*P+h*N+c*X,r[12]=a*w+o*L+h*H+c*rt,r[1]=l*y+u*S+f*U+d*k,r[5]=l*T+u*C+f*O+d*z,r[9]=l*E+u*P+f*N+d*X,r[13]=l*w+u*L+f*H+d*rt,r[2]=m*y+x*S+p*U+g*k,r[6]=m*T+x*C+p*O+g*z,r[10]=m*E+x*P+p*N+g*X,r[14]=m*w+x*L+p*H+g*rt,r[3]=_*y+b*S+M*U+v*k,r[7]=_*T+b*C+M*O+v*z,r[11]=_*E+b*P+M*N+v*X,r[15]=_*w+b*L+M*H+v*rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],h=t[9],c=t[13],l=t[2],u=t[6],f=t[10],d=t[14],m=t[3],x=t[7],p=t[11],g=t[15];return m*(+r*h*u-s*c*u-r*o*f+i*c*f+s*o*d-i*h*d)+x*(+e*h*d-e*c*f+r*a*f-s*a*d+s*c*l-r*h*l)+p*(+e*c*u-e*o*d-r*a*u+i*a*d+r*o*l-i*c*l)+g*(-s*o*l-e*h*u+e*o*f+s*a*u-i*a*f+i*h*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],h=t[6],c=t[7],l=t[8],u=t[9],f=t[10],d=t[11],m=t[12],x=t[13],p=t[14],g=t[15],_=u*p*c-x*f*c+x*h*d-o*p*d-u*h*g+o*f*g,b=m*f*c-l*p*c-m*h*d+a*p*d+l*h*g-a*f*g,M=l*x*c-m*u*c+m*o*d-a*x*d-l*o*g+a*u*g,v=m*u*h-l*x*h-m*o*f+a*x*f+l*o*p-a*u*p,y=e*_+i*b+s*M+r*v;if(y===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/y;return t[0]=_*T,t[1]=(x*f*r-u*p*r-x*s*d+i*p*d+u*s*g-i*f*g)*T,t[2]=(o*p*r-x*h*r+x*s*c-i*p*c-o*s*g+i*h*g)*T,t[3]=(u*h*r-o*f*r-u*s*c+i*f*c+o*s*d-i*h*d)*T,t[4]=b*T,t[5]=(l*p*r-m*f*r+m*s*d-e*p*d-l*s*g+e*f*g)*T,t[6]=(m*h*r-a*p*r-m*s*c+e*p*c+a*s*g-e*h*g)*T,t[7]=(a*f*r-l*h*r+l*s*c-e*f*c-a*s*d+e*h*d)*T,t[8]=M*T,t[9]=(m*u*r-l*x*r-m*i*d+e*x*d+l*i*g-e*u*g)*T,t[10]=(a*x*r-m*o*r+m*i*c-e*x*c-a*i*g+e*o*g)*T,t[11]=(l*o*r-a*u*r-l*i*c+e*u*c+a*i*d-e*o*d)*T,t[12]=v*T,t[13]=(l*x*s-m*u*s+m*i*f-e*x*f-l*i*p+e*u*p)*T,t[14]=(m*o*s-a*x*s-m*i*h+e*x*h+a*i*p-e*o*p)*T,t[15]=(a*u*s-l*o*s+l*i*h-e*u*h-a*i*f+e*o*f)*T,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,h=t.z,c=r*a,l=r*o;return this.set(c*a+i,c*o-s*h,c*h+s*o,0,c*o+s*h,l*o+i,l*h-s*a,0,c*h-s*o,l*h+s*a,r*h*h+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,h=e._w,c=r+r,l=a+a,u=o+o,f=r*c,d=r*l,m=r*u,x=a*l,p=a*u,g=o*u,_=h*c,b=h*l,M=h*u,v=i.x,y=i.y,T=i.z;return s[0]=(1-(x+g))*v,s[1]=(d+M)*v,s[2]=(m-b)*v,s[3]=0,s[4]=(d-M)*y,s[5]=(1-(f+g))*y,s[6]=(p+_)*y,s[7]=0,s[8]=(m+b)*T,s[9]=(p-_)*T,s[10]=(1-(f+x))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,r=Is.set(s[0],s[1],s[2]).length(),a=Is.set(s[4],s[5],s[6]).length(),o=Is.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Nn.copy(this);let c=1/r,l=1/a,u=1/o;return Nn.elements[0]*=c,Nn.elements[1]*=c,Nn.elements[2]*=c,Nn.elements[4]*=l,Nn.elements[5]*=l,Nn.elements[6]*=l,Nn.elements[8]*=u,Nn.elements[9]*=u,Nn.elements[10]*=u,e.setFromRotationMatrix(Nn),i.x=r,i.y=a,i.z=o,this}makePerspective(t,e,i,s,r,a,o=On,h=!1){let c=this.elements,l=2*r/(e-t),u=2*r/(i-s),f=(e+t)/(e-t),d=(i+s)/(i-s),m,x;if(h)m=r/(a-r),x=a*r/(a-r);else if(o===On)m=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Cr)m=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=On,h=!1){let c=this.elements,l=2/(e-t),u=2/(i-s),f=-(e+t)/(e-t),d=-(i+s)/(i-s),m,x;if(h)m=1/(a-r),x=a/(a-r);else if(o===On)m=-2/(a-r),x=-(a+r)/(a-r);else if(o===Cr)m=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Is=new G,Nn=new Ee,U0=new G(0,0,0),O0=new G(1,1,1),Ei=new G,Fo=new G,dn=new G,ju=new Ee,Qu=new En,on=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],h=s[1],c=s[5],l=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(ne(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ne(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(h,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ne(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(h,r));break;case"ZYX":this._y=Math.asin(-ne(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(h,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ne(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ne(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-l,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return ju.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ju,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Qu.setFromEuler(this),this.setFromQuaternion(Qu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};on.DEFAULT_ORDER="XYZ";var Pr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},F0=0,tf=new G,Ps=new En,oi=new Ee,ko=new G,Mr=new G,k0=new G,B0=new En,ef=new G(1,0,0),nf=new G(0,1,0),sf=new G(0,0,1),rf={type:"added"},z0={type:"removed"},Ds={type:"childadded",child:null},pl={type:"childremoved",child:null},gn=class n extends ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:F0++}),this.uuid=io(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new G,e=new on,i=new En,s=new G(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ee},normalMatrix:{value:new Kt}}),this.matrix=new Ee,this.matrixWorld=new Ee,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Pr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ps.setFromAxisAngle(t,e),this.quaternion.multiply(Ps),this}rotateOnWorldAxis(t,e){return Ps.setFromAxisAngle(t,e),this.quaternion.premultiply(Ps),this}rotateX(t){return this.rotateOnAxis(ef,t)}rotateY(t){return this.rotateOnAxis(nf,t)}rotateZ(t){return this.rotateOnAxis(sf,t)}translateOnAxis(t,e){return tf.copy(t).applyQuaternion(this.quaternion),this.position.add(tf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ef,t)}translateY(t){return this.translateOnAxis(nf,t)}translateZ(t){return this.translateOnAxis(sf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(oi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ko.copy(t):ko.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Mr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?oi.lookAt(Mr,ko,this.up):oi.lookAt(ko,Mr,this.up),this.quaternion.setFromRotationMatrix(oi),s&&(oi.extractRotation(s.matrixWorld),Ps.setFromRotationMatrix(oi),this.quaternion.premultiply(Ps.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(rf),Ds.child=t,this.dispatchEvent(Ds),Ds.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(z0),pl.child=t,this.dispatchEvent(pl),pl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),oi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),oi.multiply(t.parent.matrixWorld)),t.applyMatrix4(oi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(rf),Ds.child=t,this.dispatchEvent(Ds),Ds.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,t,k0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,B0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,h){return o[h.uuid]===void 0&&(o[h.uuid]=h.toJSON(t)),h.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let h=o.shapes;if(Array.isArray(h))for(let c=0,l=h.length;c<l;c++){let u=h[c];r(t.shapes,u)}else r(t.shapes,h)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let h=0,c=this.material.length;h<c;h++)o.push(r(t.materials,this.material[h]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let h=this.animations[o];s.animations.push(r(t.animations,h))}}if(e){let o=a(t.geometries),h=a(t.materials),c=a(t.textures),l=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(i.geometries=o),h.length>0&&(i.materials=h),c.length>0&&(i.textures=c),l.length>0&&(i.images=l),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(o){let h=[];for(let c in o){let l=o[c];delete l.metadata,h.push(l)}return h}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};gn.DEFAULT_UP=new G(0,1,0);gn.DEFAULT_MATRIX_AUTO_UPDATE=!0;gn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Un=new G,ai=new G,ml=new G,ci=new G,Ls=new G,Ns=new G,of=new G,gl=new G,xl=new G,yl=new G,vl=new Ce,_l=new Ce,bl=new Ce,Ci=class n{constructor(t=new G,e=new G,i=new G){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Un.subVectors(t,e),s.cross(Un);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Un.subVectors(s,e),ai.subVectors(i,e),ml.subVectors(t,e);let a=Un.dot(Un),o=Un.dot(ai),h=Un.dot(ml),c=ai.dot(ai),l=ai.dot(ml),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*h-o*l)*f,m=(a*l-o*h)*f;return r.set(1-d-m,m,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,ci)===null?!1:ci.x>=0&&ci.y>=0&&ci.x+ci.y<=1}static getInterpolation(t,e,i,s,r,a,o,h){return this.getBarycoord(t,e,i,s,ci)===null?(h.x=0,h.y=0,"z"in h&&(h.z=0),"w"in h&&(h.w=0),null):(h.setScalar(0),h.addScaledVector(r,ci.x),h.addScaledVector(a,ci.y),h.addScaledVector(o,ci.z),h)}static getInterpolatedAttribute(t,e,i,s,r,a){return vl.setScalar(0),_l.setScalar(0),bl.setScalar(0),vl.fromBufferAttribute(t,e),_l.fromBufferAttribute(t,i),bl.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(vl,r.x),a.addScaledVector(_l,r.y),a.addScaledVector(bl,r.z),a}static isFrontFacing(t,e,i,s){return Un.subVectors(i,e),ai.subVectors(t,e),Un.cross(ai).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Un.subVectors(this.c,this.b),ai.subVectors(this.a,this.b),Un.cross(ai).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;Ls.subVectors(s,i),Ns.subVectors(r,i),gl.subVectors(t,i);let h=Ls.dot(gl),c=Ns.dot(gl);if(h<=0&&c<=0)return e.copy(i);xl.subVectors(t,s);let l=Ls.dot(xl),u=Ns.dot(xl);if(l>=0&&u<=l)return e.copy(s);let f=h*u-l*c;if(f<=0&&h>=0&&l<=0)return a=h/(h-l),e.copy(i).addScaledVector(Ls,a);yl.subVectors(t,r);let d=Ls.dot(yl),m=Ns.dot(yl);if(m>=0&&d<=m)return e.copy(r);let x=d*c-h*m;if(x<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(i).addScaledVector(Ns,o);let p=l*m-d*u;if(p<=0&&u-l>=0&&d-m>=0)return of.subVectors(r,s),o=(u-l)/(u-l+(d-m)),e.copy(s).addScaledVector(of,o);let g=1/(p+x+f);return a=x*g,o=f*g,e.copy(i).addScaledVector(Ls,a).addScaledVector(Ns,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},rd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ti={h:0,s:0,l:0},Bo={h:0,s:0,l:0};function Ml(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var ue=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=mn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=ce.workingColorSpace){return this.r=t,this.g=e,this.b=i,ce.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=ce.workingColorSpace){if(t=I0(t,1),e=ne(e,0,1),i=ne(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Ml(a,r,t+1/3),this.g=Ml(a,r,t),this.b=Ml(a,r,t-1/3)}return ce.colorSpaceToWorking(this,s),this}setStyle(t,e=mn){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=mn){let i=rd[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=li(t.r),this.g=li(t.g),this.b=li(t.b),this}copyLinearToSRGB(t){return this.r=Bs(t.r),this.g=Bs(t.g),this.b=Bs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=mn){return ce.workingToColorSpace(Xe.copy(this),t),Math.round(ne(Xe.r*255,0,255))*65536+Math.round(ne(Xe.g*255,0,255))*256+Math.round(ne(Xe.b*255,0,255))}getHexString(t=mn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.workingToColorSpace(Xe.copy(this),e);let i=Xe.r,s=Xe.g,r=Xe.b,a=Math.max(i,s,r),o=Math.min(i,s,r),h,c,l=(o+a)/2;if(o===a)h=0,c=0;else{let u=a-o;switch(c=l<=.5?u/(a+o):u/(2-a-o),a){case i:h=(s-r)/u+(s<r?6:0);break;case s:h=(r-i)/u+2;break;case r:h=(i-s)/u+4;break}h/=6}return t.h=h,t.s=c,t.l=l,t}getRGB(t,e=ce.workingColorSpace){return ce.workingToColorSpace(Xe.copy(this),e),t.r=Xe.r,t.g=Xe.g,t.b=Xe.b,t}getStyle(t=mn){ce.workingToColorSpace(Xe.copy(this),t);let e=Xe.r,i=Xe.g,s=Xe.b;return t!==mn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Ti),this.setHSL(Ti.h+t,Ti.s+e,Ti.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ti),t.getHSL(Bo);let i=sl(Ti.h,Bo.h,e),s=sl(Ti.s,Bo.s,e),r=sl(Ti.l,Bo.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Xe=new ue;ue.NAMES=rd;var V0=0,Di=class extends ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:V0++}),this.uuid=io(),this.name="",this.type="Material",this.blending=ji,this.side=hi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ea,this.blendDst=na,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ue(0,0,0),this.blendAlpha=0,this.depthFunc=Qi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Dl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ki,this.stencilZFail=Ki,this.stencilZPass=Ki,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==ji&&(i.blending=this.blending),this.side!==hi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==ea&&(i.blendSrc=this.blendSrc),this.blendDst!==na&&(i.blendDst=this.blendDst),this.blendEquation!==Ii&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Qi&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Dl&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ki&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Ki&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Ki&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let h=r[o];delete h.metadata,a.push(h)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Dr=class extends Di{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ue(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=zl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ie=new G,zo=new Gt,G0=0,Ge=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:G0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ll,this.updateRanges=[],this.gpuType=Zn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)zo.fromBufferAttribute(this,e),zo.applyMatrix3(t),this.setXY(e,zo.x,zo.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix3(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix4(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.applyNormalMatrix(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ie.fromBufferAttribute(this,e),Ie.transformDirection(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=vr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=sn(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=vr(e,this.array)),e}setX(t,e){return this.normalized&&(e=sn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=vr(e,this.array)),e}setY(t,e){return this.normalized&&(e=sn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=vr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=sn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=vr(e,this.array)),e}setW(t,e){return this.normalized&&(e=sn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=sn(e,this.array),i=sn(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=sn(e,this.array),i=sn(i,this.array),s=sn(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=sn(e,this.array),i=sn(i,this.array),s=sn(s,this.array),r=sn(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ll&&(t.usage=this.usage),t}};var ns=class extends Ge{constructor(t,e,i){super(new Uint8Array(t),e,i)}};var Lr=class extends Ge{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Nr=class extends Ge{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var he=class extends Ge{constructor(t,e,i){super(new Float32Array(t),e,i)}},H0=0,wn=new Ee,Sl=new gn,Us=new G,pn=new Pi,Sr=new Pi,Ue=new G,Pe=class n extends ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:H0++}),this.uuid=io(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(jl(t)?Nr:Lr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Kt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return wn.makeRotationFromQuaternion(t),this.applyMatrix4(wn),this}rotateX(t){return wn.makeRotationX(t),this.applyMatrix4(wn),this}rotateY(t){return wn.makeRotationY(t),this.applyMatrix4(wn),this}rotateZ(t){return wn.makeRotationZ(t),this.applyMatrix4(wn),this}translate(t,e,i){return wn.makeTranslation(t,e,i),this.applyMatrix4(wn),this}scale(t,e,i){return wn.makeScale(t,e,i),this.applyMatrix4(wn),this}lookAt(t){return Sl.lookAt(t),Sl.updateMatrix(),this.applyMatrix4(Sl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Us).negate(),this.translate(Us.x,Us.y,Us.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new he(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Pi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];pn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ue.addVectors(this.boundingBox.min,pn.min),this.boundingBox.expandByPoint(Ue),Ue.addVectors(this.boundingBox.max,pn.max),this.boundingBox.expandByPoint(Ue)):(this.boundingBox.expandByPoint(pn.min),this.boundingBox.expandByPoint(pn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new es);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(t){let i=this.boundingSphere.center;if(pn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Sr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ue.addVectors(pn.min,Sr.min),pn.expandByPoint(Ue),Ue.addVectors(pn.max,Sr.max),pn.expandByPoint(Ue)):(pn.expandByPoint(Sr.min),pn.expandByPoint(Sr.max))}pn.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)Ue.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Ue));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],h=this.morphTargetsRelative;for(let c=0,l=o.count;c<l;c++)Ue.fromBufferAttribute(o,c),h&&(Us.fromBufferAttribute(t,c),Ue.add(Us)),s=Math.max(s,i.distanceToSquared(Ue))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ge(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],h=[];for(let E=0;E<i.count;E++)o[E]=new G,h[E]=new G;let c=new G,l=new G,u=new G,f=new Gt,d=new Gt,m=new Gt,x=new G,p=new G;function g(E,w,S){c.fromBufferAttribute(i,E),l.fromBufferAttribute(i,w),u.fromBufferAttribute(i,S),f.fromBufferAttribute(r,E),d.fromBufferAttribute(r,w),m.fromBufferAttribute(r,S),l.sub(c),u.sub(c),d.sub(f),m.sub(f);let C=1/(d.x*m.y-m.x*d.y);isFinite(C)&&(x.copy(l).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(C),p.copy(u).multiplyScalar(d.x).addScaledVector(l,-m.x).multiplyScalar(C),o[E].add(x),o[w].add(x),o[S].add(x),h[E].add(p),h[w].add(p),h[S].add(p))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let E=0,w=_.length;E<w;++E){let S=_[E],C=S.start,P=S.count;for(let L=C,U=C+P;L<U;L+=3)g(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let b=new G,M=new G,v=new G,y=new G;function T(E){v.fromBufferAttribute(s,E),y.copy(v);let w=o[E];b.copy(w),b.sub(v.multiplyScalar(v.dot(w))).normalize(),M.crossVectors(y,w);let C=M.dot(h[E])<0?-1:1;a.setXYZW(E,b.x,b.y,b.z,C)}for(let E=0,w=_.length;E<w;++E){let S=_[E],C=S.start,P=S.count;for(let L=C,U=C+P;L<U;L+=3)T(t.getX(L+0)),T(t.getX(L+1)),T(t.getX(L+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ge(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new G,r=new G,a=new G,o=new G,h=new G,c=new G,l=new G,u=new G;if(t)for(let f=0,d=t.count;f<d;f+=3){let m=t.getX(f+0),x=t.getX(f+1),p=t.getX(f+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,p),l.subVectors(a,r),u.subVectors(s,r),l.cross(u),o.fromBufferAttribute(i,m),h.fromBufferAttribute(i,x),c.fromBufferAttribute(i,p),o.add(l),h.add(l),c.add(l),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(x,h.x,h.y,h.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),l.subVectors(a,r),u.subVectors(s,r),l.cross(u),i.setXYZ(f+0,l.x,l.y,l.z),i.setXYZ(f+1,l.x,l.y,l.z),i.setXYZ(f+2,l.x,l.y,l.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ue.fromBufferAttribute(t,e),Ue.normalize(),t.setXYZ(e,Ue.x,Ue.y,Ue.z)}toNonIndexed(){function t(o,h){let c=o.array,l=o.itemSize,u=o.normalized,f=new c.constructor(h.length*l),d=0,m=0;for(let x=0,p=h.length;x<p;x++){o.isInterleavedBufferAttribute?d=h[x]*o.data.stride+o.offset:d=h[x]*l;for(let g=0;g<l;g++)f[m++]=c[d++]}return new Ge(f,l,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let h=s[o],c=t(h,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let h=[],c=r[o];for(let l=0,u=c.length;l<u;l++){let f=c[l],d=t(f,i);h.push(d)}e.morphAttributes[o]=h}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,h=a.length;o<h;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let h=this.parameters;for(let c in h)h[c]!==void 0&&(t[c]=h[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let h in i){let c=i[h];t.data.attributes[h]=c.toJSON(t.data)}let s={},r=!1;for(let h in this.morphAttributes){let c=this.morphAttributes[h],l=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];l.push(d.toJSON(t.data))}l.length>0&&(s[h]=l,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let l=s[c];this.setAttribute(c,l.clone(e))}let r=t.morphAttributes;for(let c in r){let l=[],u=r[c];for(let f=0,d=u.length;f<d;f++)l.push(u[f].clone(e));this.morphAttributes[c]=l}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,l=a.length;c<l;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let h=t.boundingSphere;return h!==null&&(this.boundingSphere=h.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},af=new Ee,Zi=new Ir,Vo=new es,cf=new G,Go=new G,Ho=new G,Wo=new G,wl=new G,qo=new G,lf=new G,Xo=new G,Oe=class extends gn{constructor(t=new Pe,e=new Dr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){qo.set(0,0,0);for(let h=0,c=r.length;h<c;h++){let l=o[h],u=r[h];l!==0&&(wl.fromBufferAttribute(u,t),a?qo.addScaledVector(wl,l):qo.addScaledVector(wl.sub(e),l))}e.add(qo)}return e}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Vo.copy(i.boundingSphere),Vo.applyMatrix4(r),Zi.copy(t.ray).recast(t.near),!(Vo.containsPoint(Zi.origin)===!1&&(Zi.intersectSphere(Vo,cf)===null||Zi.origin.distanceToSquared(cf)>(t.far-t.near)**2))&&(af.copy(r).invert(),Zi.copy(t.ray).applyMatrix4(af),!(i.boundingBox!==null&&Zi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Zi)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,h=r.attributes.position,c=r.attributes.uv,l=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,x=f.length;m<x;m++){let p=f[m],g=a[p.materialIndex],_=Math.max(p.start,d.start),b=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let M=_,v=b;M<v;M+=3){let y=o.getX(M),T=o.getX(M+1),E=o.getX(M+2);s=Yo(this,g,t,i,c,l,u,y,T,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let p=m,g=x;p<g;p+=3){let _=o.getX(p),b=o.getX(p+1),M=o.getX(p+2);s=Yo(this,a,t,i,c,l,u,_,b,M),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(h!==void 0)if(Array.isArray(a))for(let m=0,x=f.length;m<x;m++){let p=f[m],g=a[p.materialIndex],_=Math.max(p.start,d.start),b=Math.min(h.count,Math.min(p.start+p.count,d.start+d.count));for(let M=_,v=b;M<v;M+=3){let y=M,T=M+1,E=M+2;s=Yo(this,g,t,i,c,l,u,y,T,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(h.count,d.start+d.count);for(let p=m,g=x;p<g;p+=3){let _=p,b=p+1,M=p+2;s=Yo(this,a,t,i,c,l,u,_,b,M),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function W0(n,t,e,i,s,r,a,o){let h;if(t.side===je?h=i.intersectTriangle(a,r,s,!0,o):h=i.intersectTriangle(s,r,a,t.side===hi,o),h===null)return null;Xo.copy(o),Xo.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Xo);return c<e.near||c>e.far?null:{distance:c,point:Xo.clone(),object:n}}function Yo(n,t,e,i,s,r,a,o,h,c){n.getVertexPosition(o,Go),n.getVertexPosition(h,Ho),n.getVertexPosition(c,Wo);let l=W0(n,t,e,i,Go,Ho,Wo,lf);if(l){let u=new G;Ci.getBarycoord(lf,Go,Ho,Wo,u),s&&(l.uv=Ci.getInterpolatedAttribute(s,o,h,c,u,new Gt)),r&&(l.uv1=Ci.getInterpolatedAttribute(r,o,h,c,u,new Gt)),a&&(l.normal=Ci.getInterpolatedAttribute(a,o,h,c,u,new G),l.normal.dot(i.direction)>0&&l.normal.multiplyScalar(-1));let f={a:o,b:h,c,normal:new G,materialIndex:0};Ci.getNormal(Go,Ho,Wo,f.normal),l.face=f,l.barycoord=u}return l}var Li=class n extends Pe{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let h=[],c=[],l=[],u=[],f=0,d=0;m("z","y","x",-1,-1,i,e,t,a,r,0),m("z","y","x",1,-1,i,e,-t,a,r,1),m("x","z","y",1,1,t,i,e,s,a,2),m("x","z","y",1,-1,t,i,-e,s,a,3),m("x","y","z",1,-1,t,e,i,s,r,4),m("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(h),this.setAttribute("position",new he(c,3)),this.setAttribute("normal",new he(l,3)),this.setAttribute("uv",new he(u,2));function m(x,p,g,_,b,M,v,y,T,E,w){let S=M/T,C=v/E,P=M/2,L=v/2,U=y/2,O=T+1,N=E+1,H=0,k=0,z=new G;for(let X=0;X<N;X++){let rt=X*C-L;for(let j=0;j<O;j++){let at=j*S-P;z[x]=at*_,z[p]=rt*b,z[g]=U,c.push(z.x,z.y,z.z),z[x]=0,z[p]=0,z[g]=y>0?1:-1,l.push(z.x,z.y,z.z),u.push(j/T),u.push(1-X/E),H+=1}}for(let X=0;X<E;X++)for(let rt=0;rt<T;rt++){let j=f+rt+O*X,at=f+rt+O*(X+1),yt=f+(rt+1)+O*(X+1),vt=f+(rt+1)+O*X;h.push(j,at,vt),h.push(at,yt,vt),k+=6}o.addGroup(d,k,w),d+=k,f+=H}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function as(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Je(n){let t={};for(let e=0;e<n.length;e++){let i=as(n[e]);for(let s in i)t[s]=i[s]}return t}function q0(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Ql(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}var od={clone:as,merge:Je},X0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Y0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ke=class extends Di{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=X0,this.fragmentShader=Y0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=as(t.uniforms),this.uniformsGroups=q0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Ur=class extends gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ee,this.projectionMatrix=new Ee,this.projectionMatrixInverse=new Ee,this.coordinateSystem=On,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ai=new G,hf=new Gt,uf=new Gt,Ye=class extends Ur{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ra*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(il*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ra*2*Math.atan(Math.tan(il*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Ai.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ai.x,Ai.y).multiplyScalar(-t/Ai.z),Ai.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ai.x,Ai.y).multiplyScalar(-t/Ai.z)}getViewSize(t,e){return this.getViewBounds(t,hf,uf),e.subVectors(uf,hf)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(il*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let h=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/h,e-=a.offsetY*i/c,s*=a.width/h,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Os=-90,Fs=1,la=class extends gn{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ye(Os,Fs,t,e);s.layers=this.layers,this.add(s);let r=new Ye(Os,Fs,t,e);r.layers=this.layers,this.add(r);let a=new Ye(Os,Fs,t,e);a.layers=this.layers,this.add(a);let o=new Ye(Os,Fs,t,e);o.layers=this.layers,this.add(o);let h=new Ye(Os,Fs,t,e);h.layers=this.layers,this.add(h);let c=new Ye(Os,Fs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,h]=e;for(let c of e)this.remove(c);if(t===On)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),h.up.set(0,1,0),h.lookAt(0,0,-1);else if(t===Cr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),h.up.set(0,-1,0),h.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,h,c,l]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,a),t.setRenderTarget(i,2,s),t.render(e,o),t.setRenderTarget(i,3,s),t.render(e,h),t.setRenderTarget(i,4,s),t.render(e,c),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,s),t.render(e,l),t.setRenderTarget(u,f,d),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Or=class extends He{constructor(t=[],e=rs,i,s,r,a,o,h,c,l){super(t,e,i,s,r,a,o,h,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ha=class extends qn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Or(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Li(5,5,5),r=new Ke({name:"CubemapFromEquirect",uniforms:as(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:je,blending:pi});r.uniforms.tEquirect.value=e;let a=new Oe(s,r),o=e.minFilter;return e.minFilter===Yn&&(e.minFilter=$e),new la(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}},de=class extends gn{constructor(){super(),this.isGroup=!0,this.type="Group"}},J0={type:"move"},qs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new de,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new de,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new de,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,h=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let p=e.getJointPose(x,i),g=this._getHandJoint(c,x);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let l=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=l.position.distanceTo(u.position),d=.02,m=.005;c.inputState.pinching&&f>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else h!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(h.matrix.fromArray(r.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,r.linearVelocity?(h.hasLinearVelocity=!0,h.linearVelocity.copy(r.linearVelocity)):h.hasLinearVelocity=!1,r.angularVelocity?(h.hasAngularVelocity=!0,h.angularVelocity.copy(r.angularVelocity)):h.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(J0)))}return o!==null&&(o.visible=s!==null),h!==null&&(h.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new de;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}};var Fr=class extends gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new on,this.environmentIntensity=1,this.environmentRotation=new on,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var kr=class extends He{constructor(t=null,e=1,i=1,s,r,a,o,h,c=rn,l=rn,u,f){super(null,a,o,h,c,l,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var El=new G,Z0=new G,$0=new Kt,Wn=class{constructor(t=new G(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=El.subVectors(i,e).cross(Z0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(El),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||$0.getNormalMatrix(t),s=this.coplanarPoint(El).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},$i=new es,K0=new Gt(.5,.5),Jo=new G,Br=class{constructor(t=new Wn,e=new Wn,i=new Wn,s=new Wn,r=new Wn,a=new Wn){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=On,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],h=r[2],c=r[3],l=r[4],u=r[5],f=r[6],d=r[7],m=r[8],x=r[9],p=r[10],g=r[11],_=r[12],b=r[13],M=r[14],v=r[15];if(s[0].setComponents(c-a,d-l,g-m,v-_).normalize(),s[1].setComponents(c+a,d+l,g+m,v+_).normalize(),s[2].setComponents(c+o,d+u,g+x,v+b).normalize(),s[3].setComponents(c-o,d-u,g-x,v-b).normalize(),i)s[4].setComponents(h,f,p,M).normalize(),s[5].setComponents(c-h,d-f,g-p,v-M).normalize();else if(s[4].setComponents(c-h,d-f,g-p,v-M).normalize(),e===On)s[5].setComponents(c+h,d+f,g+p,v+M).normalize();else if(e===Cr)s[5].setComponents(h,f,p,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),$i.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),$i.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere($i)}intersectsSprite(t){$i.center.set(0,0,0);let e=K0.distanceTo(t.center);return $i.radius=.7071067811865476+e,$i.applyMatrix4(t.matrixWorld),this.intersectsSphere($i)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(Jo.x=s.normal.x>0?t.max.x:t.min.x,Jo.y=s.normal.y>0?t.max.y:t.min.y,Jo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Jo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ua=class extends Di{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ue(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ff=new Ee,Nl=new Ir,Zo=new es,$o=new G,is=class extends gn{constructor(t=new Pe,e=new ua){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Zo.copy(i.boundingSphere),Zo.applyMatrix4(s),Zo.radius+=r,t.ray.intersectsSphere(Zo)===!1)return;ff.copy(s).invert(),Nl.copy(t.ray).applyMatrix4(ff);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),h=o*o,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=f,x=d;m<x;m++){let p=c.getX(m);$o.fromBufferAttribute(u,p),df($o,p,h,s,t,e,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let m=f,x=d;m<x;m++)$o.fromBufferAttribute(u,m),df($o,m,h,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function df(n,t,e,i,s,r,a){let o=Nl.distanceSqToPoint(n);if(o<e){let h=new G;Nl.closestPointToPoint(n,h),h.applyMatrix4(i);let c=s.ray.origin.distanceTo(h);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:h,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var zr=class extends He{constructor(t,e,i=Oi,s,r,a,o=rn,h=rn,c,l=Vs,u=1){if(l!==Vs&&l!==Ks)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,s,r,a,o,h,l,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ws(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Vr=class extends He{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var Xs=class n extends Pe{constructor(t=1,e=1,i=1,s=32,r=1,a=!1,o=0,h=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:h};let c=this;s=Math.floor(s),r=Math.floor(r);let l=[],u=[],f=[],d=[],m=0,x=[],p=i/2,g=0;_(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(l),this.setAttribute("position",new he(u,3)),this.setAttribute("normal",new he(f,3)),this.setAttribute("uv",new he(d,2));function _(){let M=new G,v=new G,y=0,T=(e-t)/i;for(let E=0;E<=r;E++){let w=[],S=E/r,C=S*(e-t)+t;for(let P=0;P<=s;P++){let L=P/s,U=L*h+o,O=Math.sin(U),N=Math.cos(U);v.x=C*O,v.y=-S*i+p,v.z=C*N,u.push(v.x,v.y,v.z),M.set(O,T,N).normalize(),f.push(M.x,M.y,M.z),d.push(L,1-S),w.push(m++)}x.push(w)}for(let E=0;E<s;E++)for(let w=0;w<r;w++){let S=x[w][E],C=x[w+1][E],P=x[w+1][E+1],L=x[w][E+1];(t>0||w!==0)&&(l.push(S,C,L),y+=3),(e>0||w!==r-1)&&(l.push(C,P,L),y+=3)}c.addGroup(g,y,0),g+=y}function b(M){let v=m,y=new Gt,T=new G,E=0,w=M===!0?t:e,S=M===!0?1:-1;for(let P=1;P<=s;P++)u.push(0,p*S,0),f.push(0,S,0),d.push(.5,.5),m++;let C=m;for(let P=0;P<=s;P++){let U=P/s*h+o,O=Math.cos(U),N=Math.sin(U);T.x=w*N,T.y=p*S,T.z=w*O,u.push(T.x,T.y,T.z),f.push(0,S,0),y.x=O*.5+.5,y.y=N*.5*S+.5,d.push(y.x,y.y),m++}for(let P=0;P<s;P++){let L=v+P,U=C+P;M===!0?l.push(U,U+1,L):l.push(U+1,U,L),E+=3}c.addGroup(g,E,M===!0?1:2),g+=E}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var fa=class n extends Pe{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};let r=[],a=[];o(s),c(i),l(),this.setAttribute("position",new he(r,3)),this.setAttribute("normal",new he(r.slice(),3)),this.setAttribute("uv",new he(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let b=new G,M=new G,v=new G;for(let y=0;y<e.length;y+=3)d(e[y+0],b),d(e[y+1],M),d(e[y+2],v),h(b,M,v,_)}function h(_,b,M,v){let y=v+1,T=[];for(let E=0;E<=y;E++){T[E]=[];let w=_.clone().lerp(M,E/y),S=b.clone().lerp(M,E/y),C=y-E;for(let P=0;P<=C;P++)P===0&&E===y?T[E][P]=w:T[E][P]=w.clone().lerp(S,P/C)}for(let E=0;E<y;E++)for(let w=0;w<2*(y-E)-1;w++){let S=Math.floor(w/2);w%2===0?(f(T[E][S+1]),f(T[E+1][S]),f(T[E][S])):(f(T[E][S+1]),f(T[E+1][S+1]),f(T[E+1][S]))}}function c(_){let b=new G;for(let M=0;M<r.length;M+=3)b.x=r[M+0],b.y=r[M+1],b.z=r[M+2],b.normalize().multiplyScalar(_),r[M+0]=b.x,r[M+1]=b.y,r[M+2]=b.z}function l(){let _=new G;for(let b=0;b<r.length;b+=3){_.x=r[b+0],_.y=r[b+1],_.z=r[b+2];let M=p(_)/2/Math.PI+.5,v=g(_)/Math.PI+.5;a.push(M,1-v)}m(),u()}function u(){for(let _=0;_<a.length;_+=6){let b=a[_+0],M=a[_+2],v=a[_+4],y=Math.max(b,M,v),T=Math.min(b,M,v);y>.9&&T<.1&&(b<.2&&(a[_+0]+=1),M<.2&&(a[_+2]+=1),v<.2&&(a[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function d(_,b){let M=_*3;b.x=t[M+0],b.y=t[M+1],b.z=t[M+2]}function m(){let _=new G,b=new G,M=new G,v=new G,y=new Gt,T=new Gt,E=new Gt;for(let w=0,S=0;w<r.length;w+=9,S+=6){_.set(r[w+0],r[w+1],r[w+2]),b.set(r[w+3],r[w+4],r[w+5]),M.set(r[w+6],r[w+7],r[w+8]),y.set(a[S+0],a[S+1]),T.set(a[S+2],a[S+3]),E.set(a[S+4],a[S+5]),v.copy(_).add(b).add(M).divideScalar(3);let C=p(v);x(y,S+0,_,C),x(T,S+2,b,C),x(E,S+4,M,C)}}function x(_,b,M,v){v<0&&_.x===1&&(a[b]=_.x-1),M.x===0&&M.z===0&&(a[b]=v/2/Math.PI+.5)}function p(_){return Math.atan2(_.z,-_.x)}function g(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.vertices,t.indices,t.radius,t.details)}};var Tn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),s=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,h=r-1,c;for(;o<=h;)if(s=Math.floor(o+(h-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)h=s-1;else{h=s;break}if(s=h,i[s]===a)return s/(r-1);let l=i[s],f=i[s+1]-l,d=(a-l)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),h=e||(a.isVector2?new Gt:new G);return h.copy(o).sub(a).normalize(),h}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new G,s=[],r=[],a=[],o=new G,h=new Ee;for(let d=0;d<=t;d++){let m=d/t;s[d]=this.getTangentAt(m,new G)}r[0]=new G,a[0]=new G;let c=Number.MAX_VALUE,l=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);l<=c&&(c=l,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(ne(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(h.makeRotationAxis(o,m))}a[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(ne(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(h.makeRotationAxis(s[m],d*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Gr=class extends Tn{constructor(t=0,e=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,h=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=h}getPoint(t,e=new Gt){let i=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,h=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let l=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=h-this.aX,d=c-this.aY;h=f*l-d*u+this.aX,c=f*u+d*l+this.aY}return i.set(h,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},da=class extends Gr{constructor(t,e,i,s,r,a){super(t,e,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function th(){let n=0,t=0,e=0,i=0;function s(r,a,o,h){n=r,t=o,e=-3*r+3*a-2*o-h,i=2*r-2*a+o+h}return{initCatmullRom:function(r,a,o,h,c){s(a,o,c*(o-r),c*(h-a))},initNonuniformCatmullRom:function(r,a,o,h,c,l,u){let f=(a-r)/c-(o-r)/(c+l)+(o-a)/l,d=(o-a)/l-(h-a)/(l+u)+(h-o)/u;f*=l,d*=l,s(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return n+t*r+e*a+i*o}}}var Ko=new G,Tl=new th,Al=new th,Cl=new th,fi=class extends Tn{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new G){let i=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),h=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:h===0&&o===r-1&&(o=r-2,h=1);let c,l;this.closed||o>0?c=s[(o-1)%r]:(Ko.subVectors(s[0],s[1]).add(s[0]),c=Ko);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?l=s[(o+2)%r]:(Ko.subVectors(s[r-1],s[r-2]).add(s[r-1]),l=Ko),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),p=Math.pow(f.distanceToSquared(l),d);x<1e-4&&(x=1),m<1e-4&&(m=x),p<1e-4&&(p=x),Tl.initNonuniformCatmullRom(c.x,u.x,f.x,l.x,m,x,p),Al.initNonuniformCatmullRom(c.y,u.y,f.y,l.y,m,x,p),Cl.initNonuniformCatmullRom(c.z,u.z,f.z,l.z,m,x,p)}else this.curveType==="catmullrom"&&(Tl.initCatmullRom(c.x,u.x,f.x,l.x,this.tension),Al.initCatmullRom(c.y,u.y,f.y,l.y,this.tension),Cl.initCatmullRom(c.z,u.z,f.z,l.z,this.tension));return i.set(Tl.calc(h),Al.calc(h),Cl.calc(h)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new G().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function pf(n,t,e,i,s){let r=(i-t)*.5,a=(s-e)*.5,o=n*n,h=n*o;return(2*e-2*i+r+a)*h+(-3*e+3*i-2*r-a)*o+r*n+e}function j0(n,t){let e=1-n;return e*e*t}function Q0(n,t){return 2*(1-n)*n*t}function tm(n,t){return n*n*t}function wr(n,t,e,i){return j0(n,t)+Q0(n,e)+tm(n,i)}function em(n,t){let e=1-n;return e*e*e*t}function nm(n,t){let e=1-n;return 3*e*e*n*t}function im(n,t){return 3*(1-n)*n*n*t}function sm(n,t){return n*n*n*t}function Er(n,t,e,i,s){return em(n,t)+nm(n,e)+im(n,i)+sm(n,s)}var pa=class extends Tn{constructor(t=new Gt,e=new Gt,i=new Gt,s=new Gt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new Gt){let i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Er(t,s.x,r.x,a.x,o.x),Er(t,s.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ma=class extends Tn{constructor(t=new G,e=new G,i=new G,s=new G){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new G){let i=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Er(t,s.x,r.x,a.x,o.x),Er(t,s.y,r.y,a.y,o.y),Er(t,s.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ga=class extends Tn{constructor(t=new Gt,e=new Gt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Gt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Gt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},xa=class extends Tn{constructor(t=new G,e=new G){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new G){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new G){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ya=class extends Tn{constructor(t=new Gt,e=new Gt,i=new Gt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new Gt){let i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(wr(t,s.x,r.x,a.x),wr(t,s.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Hr=class extends Tn{constructor(t=new G,e=new G,i=new G){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new G){let i=e,s=this.v0,r=this.v1,a=this.v2;return i.set(wr(t,s.x,r.x,a.x),wr(t,s.y,r.y,a.y),wr(t,s.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},va=class extends Tn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Gt){let i=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,h=s[a===0?a:a-1],c=s[a],l=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return i.set(pf(o,h.x,c.x,l.x,u.x),pf(o,h.y,c.y,l.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new Gt().fromArray(s))}return this}},rm=Object.freeze({__proto__:null,ArcCurve:da,CatmullRomCurve3:fi,CubicBezierCurve:pa,CubicBezierCurve3:ma,EllipseCurve:Gr,LineCurve:ga,LineCurve3:xa,QuadraticBezierCurve:ya,QuadraticBezierCurve3:Hr,SplineCurve:va});var Wr=class n extends fa{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new n(t.radius,t.detail)}};var di=class n extends Pe{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),h=Math.floor(s),c=o+1,l=h+1,u=t/o,f=e/h,d=[],m=[],x=[],p=[];for(let g=0;g<l;g++){let _=g*f-a;for(let b=0;b<c;b++){let M=b*u-r;m.push(M,-_,0),x.push(0,0,1),p.push(b/o),p.push(1-g/h)}}for(let g=0;g<h;g++)for(let _=0;_<o;_++){let b=_+c*g,M=_+c*(g+1),v=_+1+c*(g+1),y=_+1+c*g;d.push(b,M,y),d.push(M,v,y)}this.setIndex(d),this.setAttribute("position",new he(m,3)),this.setAttribute("normal",new he(x,3)),this.setAttribute("uv",new he(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};var qr=class n extends Pe{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let h=Math.min(a+o,Math.PI),c=0,l=[],u=new G,f=new G,d=[],m=[],x=[],p=[];for(let g=0;g<=i;g++){let _=[],b=g/i,M=0;g===0&&a===0?M=.5/e:g===i&&h===Math.PI&&(M=-.5/e);for(let v=0;v<=e;v++){let y=v/e;u.x=-t*Math.cos(s+y*r)*Math.sin(a+b*o),u.y=t*Math.cos(a+b*o),u.z=t*Math.sin(s+y*r)*Math.sin(a+b*o),m.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),p.push(y+M,1-b),_.push(c++)}l.push(_)}for(let g=0;g<i;g++)for(let _=0;_<e;_++){let b=l[g][_+1],M=l[g][_],v=l[g+1][_],y=l[g+1][_+1];(g!==0||a>0)&&d.push(b,M,y),(g!==i-1||h<Math.PI)&&d.push(M,v,y)}this.setIndex(d),this.setAttribute("position",new he(m,3)),this.setAttribute("normal",new he(x,3)),this.setAttribute("uv",new he(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Xr=class n extends Pe{constructor(t=1,e=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],h=[],c=[],l=new G,u=new G,f=new G;for(let d=0;d<=i;d++)for(let m=0;m<=s;m++){let x=m/s*r,p=d/i*Math.PI*2;u.x=(t+e*Math.cos(p))*Math.cos(x),u.y=(t+e*Math.cos(p))*Math.sin(x),u.z=e*Math.sin(p),o.push(u.x,u.y,u.z),l.x=t*Math.cos(x),l.y=t*Math.sin(x),f.subVectors(u,l).normalize(),h.push(f.x,f.y,f.z),c.push(m/s),c.push(d/i)}for(let d=1;d<=i;d++)for(let m=1;m<=s;m++){let x=(s+1)*d+m-1,p=(s+1)*(d-1)+m-1,g=(s+1)*(d-1)+m,_=(s+1)*d+m;a.push(x,p,_),a.push(p,g,_)}this.setIndex(a),this.setAttribute("position",new he(o,3)),this.setAttribute("normal",new he(h,3)),this.setAttribute("uv",new he(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Yr=class n extends Pe{constructor(t=new Hr(new G(-1,-1,0),new G(-1,1,0),new G(1,1,0)),e=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new G,h=new G,c=new Gt,l=new G,u=[],f=[],d=[],m=[];x(),this.setIndex(m),this.setAttribute("position",new he(u,3)),this.setAttribute("normal",new he(f,3)),this.setAttribute("uv",new he(d,2));function x(){for(let b=0;b<e;b++)p(b);p(r===!1?e:0),_(),g()}function p(b){l=t.getPointAt(b/e,l);let M=a.normals[b],v=a.binormals[b];for(let y=0;y<=s;y++){let T=y/s*Math.PI*2,E=Math.sin(T),w=-Math.cos(T);h.x=w*M.x+E*v.x,h.y=w*M.y+E*v.y,h.z=w*M.z+E*v.z,h.normalize(),f.push(h.x,h.y,h.z),o.x=l.x+i*h.x,o.y=l.y+i*h.y,o.z=l.z+i*h.z,u.push(o.x,o.y,o.z)}}function g(){for(let b=1;b<=e;b++)for(let M=1;M<=s;M++){let v=(s+1)*(b-1)+(M-1),y=(s+1)*b+(M-1),T=(s+1)*b+M,E=(s+1)*(b-1)+M;m.push(v,y,E),m.push(y,T,E)}}function _(){for(let b=0;b<=e;b++)for(let M=0;M<=s;M++)c.x=b/e,c.y=M/s,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new n(new rm[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var _a=class extends Di{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Xf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ba=class extends Di{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function jo(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function om(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var ss=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let h=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===h)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break n}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ma=class extends ss{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Rl,endingEnd:Rl}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],h=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Il:r=t,o=2*e-i;break;case Pl:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(h===void 0)switch(this.getSettings_().endingEnd){case Il:a=t,h=2*i-e;break;case Pl:a=1,h=i+s[1]-s[0];break;default:a=t-1,h=e}let c=(i-e)*.5,l=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(h-i),this._offsetPrev=r*l,this._offsetNext=a*l}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,h=t*o,c=h-o,l=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(i-e)/(s-e),x=m*m,p=x*m,g=-f*p+2*f*x-f*m,_=(1+f)*p+(-1.5-2*f)*x+(-.5+f)*m+1,b=(-1-d)*p+(1.5+d)*x+.5*m,M=d*p-d*x;for(let v=0;v!==o;++v)r[v]=g*a[l+v]+_*a[c+v]+b*a[h+v]+M*a[u+v];return r}},Sa=class extends ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,h=t*o,c=h-o,l=(i-e)/(s-e),u=1-l;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[h+f]*l;return r}},wa=class extends ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},xn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=jo(e,this.TimeBufferType),this.values=jo(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:jo(t.times,Array),values:jo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new wa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Sa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ma(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Tr:e=this.InterpolantFactoryMethodDiscrete;break;case sa:e=this.InterpolantFactoryMethodLinear;break;case Qo:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Tr;case this.InterpolantFactoryMethodLinear:return sa;case this.InterpolantFactoryMethodSmooth:return Qo}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let h=i[o];if(typeof h=="number"&&isNaN(h)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,h),t=!1;break}if(a!==null&&a>h){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,h,a),t=!1;break}a=h}if(s!==void 0&&om(s))for(let o=0,h=s.length;o!==h;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Qo,r=t.length-1,a=1;for(let o=1;o<r;++o){let h=!1,c=t[o],l=t[o+1];if(c!==l&&(o!==1||c!==t[0]))if(s)h=!0;else{let u=o*i,f=u-i,d=u+i;for(let m=0;m!==i;++m){let x=e[u+m];if(x!==e[f+m]||x!==e[d+m]){h=!0;break}}}if(h){if(o!==a){t[a]=t[o];let u=o*i,f=a*i;for(let d=0;d!==i;++d)e[f+d]=e[u+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,h=a*i,c=0;c!==i;++c)e[h+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};xn.prototype.ValueTypeName="";xn.prototype.TimeBufferType=Float32Array;xn.prototype.ValueBufferType=Float32Array;xn.prototype.DefaultInterpolation=sa;var Ni=class extends xn{constructor(t,e,i){super(t,e,i)}};Ni.prototype.ValueTypeName="bool";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Tr;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var Ea=class extends xn{constructor(t,e,i,s){super(t,e,i,s)}};Ea.prototype.ValueTypeName="color";var Ta=class extends xn{constructor(t,e,i,s){super(t,e,i,s)}};Ta.prototype.ValueTypeName="number";var Aa=class extends ss{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,h=(i-e)/(s-e),c=t*o;for(let l=c+o;c!==l;c+=4)En.slerpFlat(r,0,a,c-o,a,c,h);return r}},Jr=class extends xn{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new Aa(this.times,this.values,this.getValueSize(),t)}};Jr.prototype.ValueTypeName="quaternion";Jr.prototype.InterpolantFactoryMethodSmooth=void 0;var Ui=class extends xn{constructor(t,e,i){super(t,e,i)}};Ui.prototype.ValueTypeName="string";Ui.prototype.ValueBufferType=Array;Ui.prototype.DefaultInterpolation=Tr;Ui.prototype.InterpolantFactoryMethodLinear=void 0;Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Ca=class extends xn{constructor(t,e,i,s){super(t,e,i,s)}};Ca.prototype.ValueTypeName="vector";var ta={enabled:!1,files:{},add:function(n,t){this.enabled!==!1&&(this.files[n]=t)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},Ra=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,h,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.abortController=new AbortController,this.itemStart=function(l){o++,r===!1&&s.onStart!==void 0&&s.onStart(l,a,o),r=!0},this.itemEnd=function(l){a++,s.onProgress!==void 0&&s.onProgress(l,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(l){s.onError!==void 0&&s.onError(l)},this.resolveURL=function(l){return h?h(l):l},this.setURLModifier=function(l){return h=l,this},this.addHandler=function(l,u){return c.push(l,u),this},this.removeHandler=function(l){let u=c.indexOf(l);return u!==-1&&c.splice(u,2),this},this.getHandler=function(l){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],m=c[u+1];if(d.global&&(d.lastIndex=0),d.test(l))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},ad=new Ra,Ys=class{constructor(t){this.manager=t!==void 0?t:ad,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Ys.DEFAULT_MATERIAL_NAME="__DEFAULT";var ks=new WeakMap,Ia=class extends Ys{constructor(t){super(t)}load(t,e,i,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=ta.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let u=ks.get(a);u===void 0&&(u=[],ks.set(a,u)),u.push({onLoad:e,onError:s})}return a}let o=Gs("img");function h(){l(),e&&e(this);let u=ks.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}ks.delete(this),r.manager.itemEnd(t)}function c(u){l(),s&&s(u),ta.remove(`image:${t}`);let f=ks.get(this)||[];for(let d=0;d<f.length;d++){let m=f[d];m.onError&&m.onError(u)}ks.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function l(){o.removeEventListener("load",h,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",h,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ta.add(`image:${t}`,o),r.manager.itemStart(t),o.src=t,o}};var Zr=class extends Ys{constructor(t){super(t)}load(t,e,i,s){let r=new He,a=new Ia(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},i,s),r}};var Pa=class extends Ur{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,h=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,l=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=l*this.view.offsetY,h=o-l*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,h,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Da=class extends Ye{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var eh="\\[\\]\\.:\\/",am=new RegExp("["+eh+"]","g"),nh="[^"+eh+"]",cm="[^"+eh.replace("\\.","")+"]",lm=/((?:WC+[\/:])*)/.source.replace("WC",nh),hm=/(WCOD+)?/.source.replace("WCOD",cm),um=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",nh),fm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",nh),dm=new RegExp("^"+lm+hm+um+fm+"$"),pm=["material","materials","bones","map"],Ul=class{constructor(t,e,i){let s=i||Me.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Me=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(am,"")}static parseTrackName(t){let e=dm.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);pm.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let h=i(o.children);if(h)return h}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let l=0;l<t.length;l++)if(t[l].name===c){c=l;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let h=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}h=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(h=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(h=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[h],this.setValue=this.SetterByBindingTypeAndVersioning[h][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Me.Composite=Ul;Me.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Me.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Me.prototype.GetterByBindingType=[Me.prototype._getValue_direct,Me.prototype._getValue_array,Me.prototype._getValue_arrayElement,Me.prototype._getValue_toArray];Me.prototype.SetterByBindingTypeAndVersioning=[[Me.prototype._setValue_direct,Me.prototype._setValue_direct_setNeedsUpdate,Me.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_array,Me.prototype._setValue_array_setNeedsUpdate,Me.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_arrayElement,Me.prototype._setValue_arrayElement_setNeedsUpdate,Me.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_fromArray,Me.prototype._setValue_fromArray_setNeedsUpdate,Me.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var bb=new Float32Array(1);function ih(n,t,e,i){let s=mm(i);switch(e){case Xl:return n*t;case Jl:return n*t/s.components*s.byteLength;case Xa:return n*t/s.components*s.byteLength;case Zl:return n*t*2/s.components*s.byteLength;case Ya:return n*t*2/s.components*s.byteLength;case Yl:return n*t*3/s.components*s.byteLength;case an:return n*t*4/s.components*s.byteLength;case Ja:return n*t*4/s.components*s.byteLength;case jr:case Qr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case to:case eo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case $a:case ja:return Math.max(n,16)*Math.max(t,8)/4;case Za:case Ka:return Math.max(n,8)*Math.max(t,8)/2;case Qa:case tc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case ec:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case nc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case ic:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case sc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case rc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case oc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case ac:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case cc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case lc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case hc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case uc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case fc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case dc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case pc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case mc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case gc:case xc:case yc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case vc:case _c:return Math.ceil(n/4)*Math.ceil(t/4)*8;case bc:case Mc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function mm(n){switch(n){case Jn:case Gl:return{byteLength:1,components:1};case Js:case Hl:case Zs:return{byteLength:2,components:1};case Wa:case qa:return{byteLength:2,components:4};case Oi:case Ha:case Zn:return{byteLength:4,components:1};case Wl:case ql:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Pd(){let n=null,t=!1,e=null,i=null;function s(r,a){e(r,a),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function xm(n){let t=new WeakMap;function e(o,h){let c=o.array,l=o.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(h,f),n.bufferData(h,c,l),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,h,c){let l=h.array,u=h.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,l);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){let m=u[f],x=u[d];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){let x=u[d];n.bufferSubData(c,x.start*l.BYTES_PER_ELEMENT,l,x.start,x.count)}h.clearUpdateRanges()}h.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let h=t.get(o);h&&(n.deleteBuffer(h.buffer),t.delete(o))}function a(o,h){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let l=t.get(o);(!l||l.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,h));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,h),c.version=o.version}}return{get:s,remove:r,update:a}}var ym=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,vm=`#ifdef USE_ALPHAHASH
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
#endif`,_m=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,bm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Mm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Sm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,wm=`#ifdef USE_AOMAP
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
#endif`,Em=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Tm=`#ifdef USE_BATCHING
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
#endif`,Am=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Cm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Im=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Pm=`#ifdef USE_IRIDESCENCE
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
#endif`,Dm=`#ifdef USE_BUMPMAP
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
#endif`,Lm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Nm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Um=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Om=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Fm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,km=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Bm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,zm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Vm=`#define PI 3.141592653589793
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
} // validated`,Gm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Hm=`vec3 transformedNormal = objectNormal;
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
#endif`,Wm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,qm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Xm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ym=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Jm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Zm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,$m=`#ifdef USE_ENVMAP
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
#endif`,Km=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,jm=`#ifdef USE_ENVMAP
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
#endif`,Qm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,tg=`#ifdef USE_ENVMAP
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
#endif`,eg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ng=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ig=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,sg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,rg=`#ifdef USE_GRADIENTMAP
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
}`,og=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ag=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,cg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lg=`uniform bool receiveShadow;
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
#endif`,hg=`#ifdef USE_ENVMAP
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
#endif`,ug=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,fg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,dg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,pg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,mg=`PhysicalMaterial material;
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
#endif`,gg=`struct PhysicalMaterial {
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
}`,xg=`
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
#endif`,yg=`#if defined( RE_IndirectDiffuse )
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
#endif`,vg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,_g=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,bg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Mg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,wg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Eg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Tg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ag=`#if defined( USE_POINTS_UV )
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
#endif`,Cg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Rg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ig=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Pg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Dg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Lg=`#ifdef USE_MORPHTARGETS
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
#endif`,Ng=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ug=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Og=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Fg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,kg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Bg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,zg=`#ifdef USE_NORMALMAP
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
#endif`,Vg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Gg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Hg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Wg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,qg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Xg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Yg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Jg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Zg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,$g=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Kg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,jg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Qg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,t1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,e1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,n1=`float getShadowMask() {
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
}`,i1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,s1=`#ifdef USE_SKINNING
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
#endif`,r1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,o1=`#ifdef USE_SKINNING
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
#endif`,a1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,c1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,l1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,h1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,u1=`#ifdef USE_TRANSMISSION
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
#endif`,f1=`#ifdef USE_TRANSMISSION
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
#endif`,d1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,p1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,m1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,g1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,x1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,y1=`uniform sampler2D t2D;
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
}`,v1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_1=`#ifdef ENVMAP_TYPE_CUBE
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
}`,b1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,M1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,S1=`#include <common>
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
}`,w1=`#if DEPTH_PACKING == 3200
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
}`,E1=`#define DISTANCE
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
}`,T1=`#define DISTANCE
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
}`,A1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,C1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,R1=`uniform float scale;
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
}`,I1=`uniform vec3 diffuse;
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
}`,P1=`#include <common>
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
}`,D1=`uniform vec3 diffuse;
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
}`,L1=`#define LAMBERT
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
}`,N1=`#define LAMBERT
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
}`,U1=`#define MATCAP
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
}`,O1=`#define MATCAP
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
}`,F1=`#define NORMAL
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
}`,k1=`#define NORMAL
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
}`,B1=`#define PHONG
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
}`,z1=`#define PHONG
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
}`,V1=`#define STANDARD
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
}`,G1=`#define STANDARD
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
}`,H1=`#define TOON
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
}`,W1=`#define TOON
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
}`,q1=`uniform float size;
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
}`,X1=`uniform vec3 diffuse;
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
}`,Y1=`#include <common>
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
}`,J1=`uniform vec3 color;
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
}`,Z1=`uniform float rotation;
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
}`,$1=`uniform vec3 diffuse;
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
}`,te={alphahash_fragment:ym,alphahash_pars_fragment:vm,alphamap_fragment:_m,alphamap_pars_fragment:bm,alphatest_fragment:Mm,alphatest_pars_fragment:Sm,aomap_fragment:wm,aomap_pars_fragment:Em,batching_pars_vertex:Tm,batching_vertex:Am,begin_vertex:Cm,beginnormal_vertex:Rm,bsdfs:Im,iridescence_fragment:Pm,bumpmap_pars_fragment:Dm,clipping_planes_fragment:Lm,clipping_planes_pars_fragment:Nm,clipping_planes_pars_vertex:Um,clipping_planes_vertex:Om,color_fragment:Fm,color_pars_fragment:km,color_pars_vertex:Bm,color_vertex:zm,common:Vm,cube_uv_reflection_fragment:Gm,defaultnormal_vertex:Hm,displacementmap_pars_vertex:Wm,displacementmap_vertex:qm,emissivemap_fragment:Xm,emissivemap_pars_fragment:Ym,colorspace_fragment:Jm,colorspace_pars_fragment:Zm,envmap_fragment:$m,envmap_common_pars_fragment:Km,envmap_pars_fragment:jm,envmap_pars_vertex:Qm,envmap_physical_pars_fragment:hg,envmap_vertex:tg,fog_vertex:eg,fog_pars_vertex:ng,fog_fragment:ig,fog_pars_fragment:sg,gradientmap_pars_fragment:rg,lightmap_pars_fragment:og,lights_lambert_fragment:ag,lights_lambert_pars_fragment:cg,lights_pars_begin:lg,lights_toon_fragment:ug,lights_toon_pars_fragment:fg,lights_phong_fragment:dg,lights_phong_pars_fragment:pg,lights_physical_fragment:mg,lights_physical_pars_fragment:gg,lights_fragment_begin:xg,lights_fragment_maps:yg,lights_fragment_end:vg,logdepthbuf_fragment:_g,logdepthbuf_pars_fragment:bg,logdepthbuf_pars_vertex:Mg,logdepthbuf_vertex:Sg,map_fragment:wg,map_pars_fragment:Eg,map_particle_fragment:Tg,map_particle_pars_fragment:Ag,metalnessmap_fragment:Cg,metalnessmap_pars_fragment:Rg,morphinstance_vertex:Ig,morphcolor_vertex:Pg,morphnormal_vertex:Dg,morphtarget_pars_vertex:Lg,morphtarget_vertex:Ng,normal_fragment_begin:Ug,normal_fragment_maps:Og,normal_pars_fragment:Fg,normal_pars_vertex:kg,normal_vertex:Bg,normalmap_pars_fragment:zg,clearcoat_normal_fragment_begin:Vg,clearcoat_normal_fragment_maps:Gg,clearcoat_pars_fragment:Hg,iridescence_pars_fragment:Wg,opaque_fragment:qg,packing:Xg,premultiplied_alpha_fragment:Yg,project_vertex:Jg,dithering_fragment:Zg,dithering_pars_fragment:$g,roughnessmap_fragment:Kg,roughnessmap_pars_fragment:jg,shadowmap_pars_fragment:Qg,shadowmap_pars_vertex:t1,shadowmap_vertex:e1,shadowmask_pars_fragment:n1,skinbase_vertex:i1,skinning_pars_vertex:s1,skinning_vertex:r1,skinnormal_vertex:o1,specularmap_fragment:a1,specularmap_pars_fragment:c1,tonemapping_fragment:l1,tonemapping_pars_fragment:h1,transmission_fragment:u1,transmission_pars_fragment:f1,uv_pars_fragment:d1,uv_pars_vertex:p1,uv_vertex:m1,worldpos_vertex:g1,background_vert:x1,background_frag:y1,backgroundCube_vert:v1,backgroundCube_frag:_1,cube_vert:b1,cube_frag:M1,depth_vert:S1,depth_frag:w1,distanceRGBA_vert:E1,distanceRGBA_frag:T1,equirect_vert:A1,equirect_frag:C1,linedashed_vert:R1,linedashed_frag:I1,meshbasic_vert:P1,meshbasic_frag:D1,meshlambert_vert:L1,meshlambert_frag:N1,meshmatcap_vert:U1,meshmatcap_frag:O1,meshnormal_vert:F1,meshnormal_frag:k1,meshphong_vert:B1,meshphong_frag:z1,meshphysical_vert:V1,meshphysical_frag:G1,meshtoon_vert:H1,meshtoon_frag:W1,points_vert:q1,points_frag:X1,shadow_vert:Y1,shadow_frag:J1,sprite_vert:Z1,sprite_frag:$1},Et={common:{diffuse:{value:new ue(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new Gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ue(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ue(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new ue(16777215)},opacity:{value:1},center:{value:new Gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},$n={basic:{uniforms:Je([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:te.meshbasic_vert,fragmentShader:te.meshbasic_frag},lambert:{uniforms:Je([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new ue(0)}}]),vertexShader:te.meshlambert_vert,fragmentShader:te.meshlambert_frag},phong:{uniforms:Je([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new ue(0)},specular:{value:new ue(1118481)},shininess:{value:30}}]),vertexShader:te.meshphong_vert,fragmentShader:te.meshphong_frag},standard:{uniforms:Je([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new ue(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag},toon:{uniforms:Je([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new ue(0)}}]),vertexShader:te.meshtoon_vert,fragmentShader:te.meshtoon_frag},matcap:{uniforms:Je([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:te.meshmatcap_vert,fragmentShader:te.meshmatcap_frag},points:{uniforms:Je([Et.points,Et.fog]),vertexShader:te.points_vert,fragmentShader:te.points_frag},dashed:{uniforms:Je([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:te.linedashed_vert,fragmentShader:te.linedashed_frag},depth:{uniforms:Je([Et.common,Et.displacementmap]),vertexShader:te.depth_vert,fragmentShader:te.depth_frag},normal:{uniforms:Je([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:te.meshnormal_vert,fragmentShader:te.meshnormal_frag},sprite:{uniforms:Je([Et.sprite,Et.fog]),vertexShader:te.sprite_vert,fragmentShader:te.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:te.background_vert,fragmentShader:te.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:te.backgroundCube_vert,fragmentShader:te.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:te.cube_vert,fragmentShader:te.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:te.equirect_vert,fragmentShader:te.equirect_frag},distanceRGBA:{uniforms:Je([Et.common,Et.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:te.distanceRGBA_vert,fragmentShader:te.distanceRGBA_frag},shadow:{uniforms:Je([Et.lights,Et.fog,{color:{value:new ue(0)},opacity:{value:1}}]),vertexShader:te.shadow_vert,fragmentShader:te.shadow_frag}};$n.physical={uniforms:Je([$n.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new Gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new ue(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new Gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new ue(0)},specularColor:{value:new ue(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new Gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag};var Sc={r:0,b:0,g:0},cs=new on,K1=new Ee;function j1(n,t,e,i,s,r,a){let o=new ue(0),h=r===!0?0:1,c,l,u=null,f=0,d=null;function m(b){let M=b.isScene===!0?b.background:null;return M&&M.isTexture&&(M=(b.backgroundBlurriness>0?e:t).get(M)),M}function x(b){let M=!1,v=m(b);v===null?g(o,h):v&&v.isColor&&(g(v,1),M=!0);let y=n.xr.getEnvironmentBlendMode();y==="additive"?i.buffers.color.setClear(0,0,0,1,a):y==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||M)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function p(b,M){let v=m(M);v&&(v.isCubeTexture||v.mapping===$r)?(l===void 0&&(l=new Oe(new Li(1,1,1),new Ke({name:"BackgroundCubeMaterial",uniforms:as($n.backgroundCube.uniforms),vertexShader:$n.backgroundCube.vertexShader,fragmentShader:$n.backgroundCube.fragmentShader,side:je,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(y,T,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(l)),cs.copy(M.backgroundRotation),cs.x*=-1,cs.y*=-1,cs.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(cs.y*=-1,cs.z*=-1),l.material.uniforms.envMap.value=v,l.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,l.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(K1.makeRotationFromEuler(cs)),l.material.toneMapped=ce.getTransfer(v.colorSpace)!==me,(u!==v||f!==v.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,u=v,f=v.version,d=n.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Oe(new di(2,2),new Ke({name:"BackgroundMaterial",uniforms:as($n.background.uniforms),vertexShader:$n.background.vertexShader,fragmentShader:$n.background.fragmentShader,side:hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=ce.getTransfer(v.colorSpace)!==me,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||f!==v.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=v,f=v.version,d=n.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function g(b,M){b.getRGB(Sc,Ql(n)),i.buffers.color.setClear(Sc.r,Sc.g,Sc.b,M,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(b,M=1){o.set(b),h=M,g(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(b){h=b,g(o,h)},render:x,addToRenderList:p,dispose:_}}function Q1(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(S,C,P,L,U){let O=!1,N=u(L,P,C);r!==N&&(r=N,c(r.object)),O=d(S,L,P,U),O&&m(S,L,P,U),U!==null&&t.update(U,n.ELEMENT_ARRAY_BUFFER),(O||a)&&(a=!1,M(S,C,P,L),U!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function h(){return n.createVertexArray()}function c(S){return n.bindVertexArray(S)}function l(S){return n.deleteVertexArray(S)}function u(S,C,P){let L=P.wireframe===!0,U=i[S.id];U===void 0&&(U={},i[S.id]=U);let O=U[C.id];O===void 0&&(O={},U[C.id]=O);let N=O[L];return N===void 0&&(N=f(h()),O[L]=N),N}function f(S){let C=[],P=[],L=[];for(let U=0;U<e;U++)C[U]=0,P[U]=0,L[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:P,attributeDivisors:L,object:S,attributes:{},index:null}}function d(S,C,P,L){let U=r.attributes,O=C.attributes,N=0,H=P.getAttributes();for(let k in H)if(H[k].location>=0){let X=U[k],rt=O[k];if(rt===void 0&&(k==="instanceMatrix"&&S.instanceMatrix&&(rt=S.instanceMatrix),k==="instanceColor"&&S.instanceColor&&(rt=S.instanceColor)),X===void 0||X.attribute!==rt||rt&&X.data!==rt.data)return!0;N++}return r.attributesNum!==N||r.index!==L}function m(S,C,P,L){let U={},O=C.attributes,N=0,H=P.getAttributes();for(let k in H)if(H[k].location>=0){let X=O[k];X===void 0&&(k==="instanceMatrix"&&S.instanceMatrix&&(X=S.instanceMatrix),k==="instanceColor"&&S.instanceColor&&(X=S.instanceColor));let rt={};rt.attribute=X,X&&X.data&&(rt.data=X.data),U[k]=rt,N++}r.attributes=U,r.attributesNum=N,r.index=L}function x(){let S=r.newAttributes;for(let C=0,P=S.length;C<P;C++)S[C]=0}function p(S){g(S,0)}function g(S,C){let P=r.newAttributes,L=r.enabledAttributes,U=r.attributeDivisors;P[S]=1,L[S]===0&&(n.enableVertexAttribArray(S),L[S]=1),U[S]!==C&&(n.vertexAttribDivisor(S,C),U[S]=C)}function _(){let S=r.newAttributes,C=r.enabledAttributes;for(let P=0,L=C.length;P<L;P++)C[P]!==S[P]&&(n.disableVertexAttribArray(P),C[P]=0)}function b(S,C,P,L,U,O,N){N===!0?n.vertexAttribIPointer(S,C,P,U,O):n.vertexAttribPointer(S,C,P,L,U,O)}function M(S,C,P,L){x();let U=L.attributes,O=P.getAttributes(),N=C.defaultAttributeValues;for(let H in O){let k=O[H];if(k.location>=0){let z=U[H];if(z===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(z=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(z=S.instanceColor)),z!==void 0){let X=z.normalized,rt=z.itemSize,j=t.get(z);if(j===void 0)continue;let at=j.buffer,yt=j.type,vt=j.bytesPerElement,J=yt===n.INT||yt===n.UNSIGNED_INT||z.gpuType===Ha;if(z.isInterleavedBufferAttribute){let it=z.data,ut=it.stride,Ct=z.offset;if(it.isInstancedInterleavedBuffer){for(let Y=0;Y<k.locationSize;Y++)g(k.location+Y,it.meshPerAttribute);S.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let Y=0;Y<k.locationSize;Y++)p(k.location+Y);n.bindBuffer(n.ARRAY_BUFFER,at);for(let Y=0;Y<k.locationSize;Y++)b(k.location+Y,rt/k.locationSize,yt,X,ut*vt,(Ct+rt/k.locationSize*Y)*vt,J)}else{if(z.isInstancedBufferAttribute){for(let it=0;it<k.locationSize;it++)g(k.location+it,z.meshPerAttribute);S.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=z.meshPerAttribute*z.count)}else for(let it=0;it<k.locationSize;it++)p(k.location+it);n.bindBuffer(n.ARRAY_BUFFER,at);for(let it=0;it<k.locationSize;it++)b(k.location+it,rt/k.locationSize,yt,X,rt*vt,rt/k.locationSize*it*vt,J)}}else if(N!==void 0){let X=N[H];if(X!==void 0)switch(X.length){case 2:n.vertexAttrib2fv(k.location,X);break;case 3:n.vertexAttrib3fv(k.location,X);break;case 4:n.vertexAttrib4fv(k.location,X);break;default:n.vertexAttrib1fv(k.location,X)}}}}_()}function v(){E();for(let S in i){let C=i[S];for(let P in C){let L=C[P];for(let U in L)l(L[U].object),delete L[U];delete C[P]}delete i[S]}}function y(S){if(i[S.id]===void 0)return;let C=i[S.id];for(let P in C){let L=C[P];for(let U in L)l(L[U].object),delete L[U];delete C[P]}delete i[S.id]}function T(S){for(let C in i){let P=i[C];if(P[S.id]===void 0)continue;let L=P[S.id];for(let U in L)l(L[U].object),delete L[U];delete P[S.id]}}function E(){w(),a=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:E,resetDefaultState:w,dispose:v,releaseStatesOfGeometry:y,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:p,disableUnusedAttributes:_}}function tx(n,t,e){let i;function s(c){i=c}function r(c,l){n.drawArrays(i,c,l),e.update(l,i,1)}function a(c,l,u){u!==0&&(n.drawArraysInstanced(i,c,l,u),e.update(l,i,u))}function o(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,u);let d=0;for(let m=0;m<u;m++)d+=l[m];e.update(d,i,1)}function h(c,l,u,f){if(u===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<c.length;m++)a(c[m],l[m],f[m]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,l,0,f,0,u);let m=0;for(let x=0;x<u;x++)m+=l[x]*f[x];e.update(m,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=h}function ex(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let T=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(T){return!(T!==an&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){let E=T===Zs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Jn&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Zn&&!E)}function h(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",l=h(c);l!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",l,"instead."),c=l);let u=e.logarithmicDepthBuffer===!0,f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),_=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),v=m>0,y=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:h,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:_,maxVaryings:b,maxFragmentUniforms:M,vertexTextures:v,maxSamples:y}}function nx(n){let t=this,e=null,i=0,s=!1,r=!1,a=new Wn,o=new Kt,h={value:null,needsUpdate:!1};this.uniform=h,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,l(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=l(u,f,0)},this.setState=function(u,f,d){let m=u.clippingPlanes,x=u.clipIntersection,p=u.clipShadows,g=n.get(u);if(!s||m===null||m.length===0||r&&!p)r?l(null):c();else{let _=r?0:i,b=_*4,M=g.clippingState||null;h.value=M,M=l(m,f,b,d);for(let v=0;v!==b;++v)M[v]=e[v];g.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function c(){h.value!==e&&(h.value=e,h.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function l(u,f,d,m){let x=u!==null?u.length:0,p=null;if(x!==0){if(p=h.value,m!==!0||p===null){let g=d+x*4,_=f.matrixWorldInverse;o.getNormalMatrix(_),(p===null||p.length<g)&&(p=new Float32Array(g));for(let b=0,M=d;b!==x;++b,M+=4)a.copy(u[b]).applyMatrix4(_,o),a.normal.toArray(p,M),p[M+3]=a.constant}h.value=p,h.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,p}}function ix(n){let t=new WeakMap;function e(a,o){return o===za?a.mapping=rs:o===Va&&(a.mapping=os),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===za||o===Va)if(t.has(a)){let h=t.get(a).texture;return e(h,a.mapping)}else{let h=a.image;if(h&&h.height>0){let c=new ha(h.height);return c.fromEquirectangularTexture(n,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let h=t.get(o);h!==void 0&&(t.delete(o),h.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Qs=4,cd=[.125,.215,.35,.446,.526,.582],us=20,sh=new Pa,ld=new ue,rh=null,oh=0,ah=0,ch=!1,hs=(1+Math.sqrt(5))/2,js=1/hs,hd=[new G(-hs,js,0),new G(hs,js,0),new G(-js,0,hs),new G(js,0,hs),new G(0,hs,-js),new G(0,hs,js),new G(-1,1,-1),new G(1,1,-1),new G(-1,1,1),new G(1,1,1)],sx=new G,Tc=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=sx}=r;rh=this._renderer.getRenderTarget(),oh=this._renderer.getActiveCubeFace(),ah=this._renderer.getActiveMipmapLevel(),ch=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let h=this._allocateTargets();return h.depthBuffer=!0,this._sceneToCubeUV(t,i,s,h,o),e>0&&this._blur(h,0,0,e),this._applyPMREM(h),this._cleanup(h),h}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=dd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=fd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(rh,oh,ah),this._renderer.xr.enabled=ch,t.scissorTest=!1,wc(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===rs||t.mapping===os?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),rh=this._renderer.getRenderTarget(),oh=this._renderer.getActiveCubeFace(),ah=this._renderer.getActiveMipmapLevel(),ch=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:$e,minFilter:$e,generateMipmaps:!1,type:Zs,format:an,colorSpace:ts,depthBuffer:!1},s=ud(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ud(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=rx(r)),this._blurMaterial=ox(r,t,e)}return s}_compileMaterial(t){let e=new Oe(this._lodPlanes[0],t);this._renderer.compile(e,sh)}_sceneToCubeUV(t,e,i,s,r){let h=new Ye(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(ld),u.toneMapping=mi,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let x=new Dr({name:"PMREM.Background",side:je,depthWrite:!1,depthTest:!1}),p=new Oe(new Li,x),g=!1,_=t.background;_?_.isColor&&(x.color.copy(_),t.background=null,g=!0):(x.color.copy(ld),g=!0);for(let b=0;b<6;b++){let M=b%3;M===0?(h.up.set(0,c[b],0),h.position.set(r.x,r.y,r.z),h.lookAt(r.x+l[b],r.y,r.z)):M===1?(h.up.set(0,0,c[b]),h.position.set(r.x,r.y,r.z),h.lookAt(r.x,r.y+l[b],r.z)):(h.up.set(0,c[b],0),h.position.set(r.x,r.y,r.z),h.lookAt(r.x,r.y,r.z+l[b]));let v=this._cubeSize;wc(s,M*v,b>2?v:0,v,v),u.setRenderTarget(s),g&&u.render(p,h),u.render(t,h)}p.geometry.dispose(),p.material.dispose(),u.toneMapping=d,u.autoClear=f,t.background=_}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===rs||t.mapping===os;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=dd()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=fd());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Oe(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let h=this._cubeSize;wc(e,0,0,3*h,2*h),i.setRenderTarget(e),i.render(a,sh)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=hd[(s-r-1)%hd.length];this._blur(t,r-1,r,a,o)}e.autoClear=i}_blur(t,e,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,s,"latitudinal",r),this._halfBlur(a,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,a,o){let h=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let l=3,u=new Oe(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*us-1),x=r/m,p=isFinite(r)?1+Math.floor(l*x):us;p>us&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${us}`);let g=[],_=0;for(let T=0;T<us;++T){let E=T/x,w=Math.exp(-E*E/2);g.push(w),T===0?_+=w:T<p&&(_+=2*w)}for(let T=0;T<g.length;T++)g[T]=g[T]/_;f.envMap.value=t.texture,f.samples.value=p,f.weights.value=g,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:b}=this;f.dTheta.value=m,f.mipInt.value=b-i;let M=this._sizeLods[s],v=3*M*(s>b-Qs?s-b+Qs:0),y=4*(this._cubeSize-M);wc(e,v,y,3*M,2*M),h.setRenderTarget(e),h.render(u,sh)}};function rx(n){let t=[],e=[],i=[],s=n,r=n-Qs+1+cd.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let h=1/o;a>n-Qs?h=cd[a-n+Qs-1]:a===0&&(h=0),i.push(h);let c=1/(o-2),l=-c,u=1+c,f=[l,l,u,l,u,u,l,l,u,u,l,u],d=6,m=6,x=3,p=2,g=1,_=new Float32Array(x*m*d),b=new Float32Array(p*m*d),M=new Float32Array(g*m*d);for(let y=0;y<d;y++){let T=y%3*2/3-1,E=y>2?0:-1,w=[T,E,0,T+2/3,E,0,T+2/3,E+1,0,T,E,0,T+2/3,E+1,0,T,E+1,0];_.set(w,x*m*y),b.set(f,p*m*y);let S=[y,y,y,y,y,y];M.set(S,g*m*y)}let v=new Pe;v.setAttribute("position",new Ge(_,x)),v.setAttribute("uv",new Ge(b,p)),v.setAttribute("faceIndex",new Ge(M,g)),t.push(v),s>Qs&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function ud(n,t,e){let i=new qn(n,t,e);return i.texture.mapping=$r,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function wc(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function ox(n,t,e){let i=new Float32Array(us),s=new G(0,1,0);return new Ke({name:"SphericalGaussianBlur",defines:{n:us,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:yh(),fragmentShader:`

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
		`,blending:pi,depthTest:!1,depthWrite:!1})}function fd(){return new Ke({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:yh(),fragmentShader:`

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
		`,blending:pi,depthTest:!1,depthWrite:!1})}function dd(){return new Ke({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:yh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function yh(){return`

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
	`}function ax(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){let h=o.mapping,c=h===za||h===Va,l=h===rs||h===os;if(c||l){let u=t.get(o),f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new Tc(n)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{let d=o.image;return c&&d&&d.height>0||l&&d&&s(d)?(e===null&&(e=new Tc(n)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let h=0,c=6;for(let l=0;l<c;l++)o[l]!==void 0&&h++;return h===c}function r(o){let h=o.target;h.removeEventListener("dispose",r);let c=t.get(h);c!==void 0&&(t.delete(h),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function cx(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&Hs("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function lx(n,t,e,i){let s={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let m in f.attributes)t.remove(f.attributes[m]);f.removeEventListener("dispose",a),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function h(u){let f=u.attributes;for(let d in f)t.update(f[d],n.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,m=u.attributes.position,x=0;if(d!==null){let _=d.array;x=d.version;for(let b=0,M=_.length;b<M;b+=3){let v=_[b+0],y=_[b+1],T=_[b+2];f.push(v,y,y,T,T,v)}}else if(m!==void 0){let _=m.array;x=m.version;for(let b=0,M=_.length/3-1;b<M;b+=3){let v=b+0,y=b+1,T=b+2;f.push(v,y,y,T,T,v)}}else return;let p=new(jl(f)?Nr:Lr)(f,1);p.version=x;let g=r.get(u);g&&t.remove(g),r.set(u,p)}function l(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:h,getWireframeAttribute:l}}function hx(n,t,e){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function h(f,d){n.drawElements(i,d,r,f*a),e.update(d,i,1)}function c(f,d,m){m!==0&&(n.drawElementsInstanced(i,d,r,f*a,m),e.update(d,i,m))}function l(f,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,f,0,m);let p=0;for(let g=0;g<m;g++)p+=d[g];e.update(p,i,1)}function u(f,d,m,x){if(m===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<f.length;g++)c(f[g]/a,d[g],x[g]);else{p.multiDrawElementsInstancedWEBGL(i,d,0,r,f,0,x,0,m);let g=0;for(let _=0;_<m;_++)g+=d[_]*x[_];e.update(g,i,1)}}this.setMode=s,this.setIndex=o,this.render=h,this.renderInstances=c,this.renderMultiDraw=l,this.renderMultiDrawInstances=u}function ux(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function fx(n,t,e){let i=new WeakMap,s=new Ce;function r(a,o,h){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l!==void 0?l.length:0,f=i.get(o);if(f===void 0||f.count!==u){let w=function(){T.dispose(),i.delete(o),o.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],b=0;d===!0&&(b=1),m===!0&&(b=2),x===!0&&(b=3);let M=o.attributes.position.count*b,v=1;M>t.maxTextureSize&&(v=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let y=new Float32Array(M*v*4*u),T=new Rr(y,M,v,u);T.type=Zn,T.needsUpdate=!0;let E=b*4;for(let S=0;S<u;S++){let C=p[S],P=g[S],L=_[S],U=M*v*4*S;for(let O=0;O<C.count;O++){let N=O*E;d===!0&&(s.fromBufferAttribute(C,O),y[U+N+0]=s.x,y[U+N+1]=s.y,y[U+N+2]=s.z,y[U+N+3]=0),m===!0&&(s.fromBufferAttribute(P,O),y[U+N+4]=s.x,y[U+N+5]=s.y,y[U+N+6]=s.z,y[U+N+7]=0),x===!0&&(s.fromBufferAttribute(L,O),y[U+N+8]=s.x,y[U+N+9]=s.y,y[U+N+10]=s.z,y[U+N+11]=L.itemSize===4?s.w:1)}}f={count:u,texture:T,size:new Gt(M,v)},i.set(o,f),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)h.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let m=o.morphTargetsRelative?1:1-d;h.getUniforms().setValue(n,"morphTargetBaseInfluence",m),h.getUniforms().setValue(n,"morphTargetInfluences",c)}h.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),h.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function dx(n,t,e,i){let s=new WeakMap;function r(h){let c=i.render.frame,l=h.geometry,u=t.get(h,l);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),h.isInstancedMesh&&(h.hasEventListener("dispose",o)===!1&&h.addEventListener("dispose",o),s.get(h)!==c&&(e.update(h.instanceMatrix,n.ARRAY_BUFFER),h.instanceColor!==null&&e.update(h.instanceColor,n.ARRAY_BUFFER),s.set(h,c))),h.isSkinnedMesh){let f=h.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function a(){s=new WeakMap}function o(h){let c=h.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var Dd=new He,pd=new zr(1,1),Ld=new Rr,Nd=new ca,Ud=new Or,md=[],gd=[],xd=new Float32Array(16),yd=new Float32Array(9),vd=new Float32Array(4);function er(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=md[s];if(r===void 0&&(r=new Float32Array(s),md[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function De(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Le(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Cc(n,t){let e=gd[t];e===void 0&&(e=new Int32Array(t),gd[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function px(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function mx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2fv(this.addr,t),Le(e,t)}}function gx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(De(e,t))return;n.uniform3fv(this.addr,t),Le(e,t)}}function xx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4fv(this.addr,t),Le(e,t)}}function yx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Le(e,t)}else{if(De(e,i))return;vd.set(i),n.uniformMatrix2fv(this.addr,!1,vd),Le(e,i)}}function vx(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Le(e,t)}else{if(De(e,i))return;yd.set(i),n.uniformMatrix3fv(this.addr,!1,yd),Le(e,i)}}function _x(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Le(e,t)}else{if(De(e,i))return;xd.set(i),n.uniformMatrix4fv(this.addr,!1,xd),Le(e,i)}}function bx(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Mx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2iv(this.addr,t),Le(e,t)}}function Sx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;n.uniform3iv(this.addr,t),Le(e,t)}}function wx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4iv(this.addr,t),Le(e,t)}}function Ex(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function Tx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2uiv(this.addr,t),Le(e,t)}}function Ax(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;n.uniform3uiv(this.addr,t),Le(e,t)}}function Cx(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4uiv(this.addr,t),Le(e,t)}}function Rx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(pd.compareFunction=$l,r=pd):r=Dd,e.setTexture2D(t||r,s)}function Ix(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Nd,s)}function Px(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||Ud,s)}function Dx(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||Ld,s)}function Lx(n){switch(n){case 5126:return px;case 35664:return mx;case 35665:return gx;case 35666:return xx;case 35674:return yx;case 35675:return vx;case 35676:return _x;case 5124:case 35670:return bx;case 35667:case 35671:return Mx;case 35668:case 35672:return Sx;case 35669:case 35673:return wx;case 5125:return Ex;case 36294:return Tx;case 36295:return Ax;case 36296:return Cx;case 35678:case 36198:case 36298:case 36306:case 35682:return Rx;case 35679:case 36299:case 36307:return Ix;case 35680:case 36300:case 36308:case 36293:return Px;case 36289:case 36303:case 36311:case 36292:return Dx}}function Nx(n,t){n.uniform1fv(this.addr,t)}function Ux(n,t){let e=er(t,this.size,2);n.uniform2fv(this.addr,e)}function Ox(n,t){let e=er(t,this.size,3);n.uniform3fv(this.addr,e)}function Fx(n,t){let e=er(t,this.size,4);n.uniform4fv(this.addr,e)}function kx(n,t){let e=er(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Bx(n,t){let e=er(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function zx(n,t){let e=er(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Vx(n,t){n.uniform1iv(this.addr,t)}function Gx(n,t){n.uniform2iv(this.addr,t)}function Hx(n,t){n.uniform3iv(this.addr,t)}function Wx(n,t){n.uniform4iv(this.addr,t)}function qx(n,t){n.uniform1uiv(this.addr,t)}function Xx(n,t){n.uniform2uiv(this.addr,t)}function Yx(n,t){n.uniform3uiv(this.addr,t)}function Jx(n,t){n.uniform4uiv(this.addr,t)}function Zx(n,t,e){let i=this.cache,s=t.length,r=Cc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||Dd,r[a])}function $x(n,t,e){let i=this.cache,s=t.length,r=Cc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Nd,r[a])}function Kx(n,t,e){let i=this.cache,s=t.length,r=Cc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Ud,r[a])}function jx(n,t,e){let i=this.cache,s=t.length,r=Cc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Le(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Ld,r[a])}function Qx(n){switch(n){case 5126:return Nx;case 35664:return Ux;case 35665:return Ox;case 35666:return Fx;case 35674:return kx;case 35675:return Bx;case 35676:return zx;case 5124:case 35670:return Vx;case 35667:case 35671:return Gx;case 35668:case 35672:return Hx;case 35669:case 35673:return Wx;case 5125:return qx;case 36294:return Xx;case 36295:return Yx;case 36296:return Jx;case 35678:case 36198:case 36298:case 36306:case 35682:return Zx;case 35679:case 36299:case 36307:return $x;case 35680:case 36300:case 36308:case 36293:return Kx;case 36289:case 36303:case 36311:case 36292:return jx}}var hh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Lx(e.type)}},uh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Qx(e.type)}},fh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},lh=/(\w+)(\])?(\[|\.)?/g;function _d(n,t){n.seq.push(t),n.map[t.id]=t}function ty(n,t,e){let i=n.name,s=i.length;for(lh.lastIndex=0;;){let r=lh.exec(i),a=lh.lastIndex,o=r[1],h=r[2]==="]",c=r[3];if(h&&(o=o|0),c===void 0||c==="["&&a+2===s){_d(e,c===void 0?new hh(o,n,t):new uh(o,n,t));break}else{let u=e.map[o];u===void 0&&(u=new fh(o),_d(e,u)),e=u}}}var tr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);ty(r,a,this)}}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],h=i[o.id];h.needsUpdate!==!1&&o.setValue(t,h.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function bd(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var ey=37297,ny=0;function iy(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Md=new Kt;function sy(n){ce._getMatrix(Md,ce.workingColorSpace,n);let t=`mat3( ${Md.elements.map(e=>e.toFixed(4))} )`;switch(ce.getTransfer(n)){case Ar:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Sd(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+iy(n.getShaderSource(t),o)}else return r}function ry(n,t){let e=sy(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function oy(n,t){let e;switch(t){case kf:e="Linear";break;case Bf:e="Reinhard";break;case zf:e="Cineon";break;case Vf:e="ACESFilmic";break;case Hf:e="AgX";break;case Wf:e="Neutral";break;case Gf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ec=new G;function ay(){ce.getLuminanceCoefficients(Ec);let n=Ec.x.toFixed(4),t=Ec.y.toFixed(4),e=Ec.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function cy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(so).join(`
`)}function ly(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function hy(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function so(n){return n!==""}function wd(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Ed(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var uy=/^[ \t]*#include +<([\w\d./]+)>/gm;function dh(n){return n.replace(uy,dy)}var fy=new Map;function dy(n,t){let e=te[t];if(e===void 0){let i=fy.get(t);if(i!==void 0)e=te[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return dh(e)}var py=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Td(n){return n.replace(py,my)}function my(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ad(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}function gy(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Fl?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===xf?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Xn&&(t="SHADOWMAP_TYPE_VSM"),t}function xy(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case rs:case os:t="ENVMAP_TYPE_CUBE";break;case $r:t="ENVMAP_TYPE_CUBE_UV";break}return t}function yy(n){let t="ENVMAP_MODE_REFLECTION";return n.envMap&&n.envMapMode===os&&(t="ENVMAP_MODE_REFRACTION"),t}function vy(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case zl:t="ENVMAP_BLENDING_MULTIPLY";break;case Of:t="ENVMAP_BLENDING_MIX";break;case Ff:t="ENVMAP_BLENDING_ADD";break}return t}function _y(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function by(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,h=gy(e),c=xy(e),l=yy(e),u=vy(e),f=_y(e),d=cy(e),m=ly(r),x=s.createProgram(),p,g,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(so).join(`
`),p.length>0&&(p+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(so).join(`
`),g.length>0&&(g+=`
`)):(p=[Ad(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+h:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(so).join(`
`),g=[Ad(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+h:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==mi?"#define TONE_MAPPING":"",e.toneMapping!==mi?te.tonemapping_pars_fragment:"",e.toneMapping!==mi?oy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",te.colorspace_pars_fragment,ry("linearToOutputTexel",e.outputColorSpace),ay(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(so).join(`
`)),a=dh(a),a=wd(a,e),a=Ed(a,e),o=dh(o),o=wd(o,e),o=Ed(o,e),a=Td(a),o=Td(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,p=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,g=["#define varying in",e.glslVersion===Kl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Kl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let b=_+p+a,M=_+g+o,v=bd(s,s.VERTEX_SHADER,b),y=bd(s,s.FRAGMENT_SHADER,M);s.attachShader(x,v),s.attachShader(x,y),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function T(C){if(n.debug.checkShaderErrors){let P=s.getProgramInfoLog(x)||"",L=s.getShaderInfoLog(v)||"",U=s.getShaderInfoLog(y)||"",O=P.trim(),N=L.trim(),H=U.trim(),k=!0,z=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(k=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,v,y);else{let X=Sd(s,v,"vertex"),rt=Sd(s,y,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+O+`
`+X+`
`+rt)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(N===""||H==="")&&(z=!1);z&&(C.diagnostics={runnable:k,programLog:O,vertexShader:{log:N,prefix:p},fragmentShader:{log:H,prefix:g}})}s.deleteShader(v),s.deleteShader(y),E=new tr(s,x),w=hy(s,x)}let E;this.getUniforms=function(){return E===void 0&&T(this),E};let w;this.getAttributes=function(){return w===void 0&&T(this),w};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(x,ey)),S},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ny++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=v,this.fragmentShader=y,this}var My=0,ph=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new mh(t),e.set(t,i)),i}},mh=class{constructor(t){this.id=My++,this.code=t,this.usedTimes=0}};function Sy(n,t,e,i,s,r,a){let o=new Pr,h=new ph,c=new Set,l=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return c.add(w),w===0?"uv":`uv${w}`}function p(w,S,C,P,L){let U=P.fog,O=L.geometry,N=w.isMeshStandardMaterial?P.environment:null,H=(w.isMeshStandardMaterial?e:t).get(w.envMap||N),k=H&&H.mapping===$r?H.image.height:null,z=m[w.type];w.precision!==null&&(d=s.getMaxPrecision(w.precision),d!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",d,"instead."));let X=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,rt=X!==void 0?X.length:0,j=0;O.morphAttributes.position!==void 0&&(j=1),O.morphAttributes.normal!==void 0&&(j=2),O.morphAttributes.color!==void 0&&(j=3);let at,yt,vt,J;if(z){let pe=$n[z];at=pe.vertexShader,yt=pe.fragmentShader}else at=w.vertexShader,yt=w.fragmentShader,h.update(w),vt=h.getVertexShaderID(w),J=h.getFragmentShaderID(w);let it=n.getRenderTarget(),ut=n.state.buffers.depth.getReversed(),Ct=L.isInstancedMesh===!0,Y=L.isBatchedMesh===!0,nt=!!w.map,F=!!w.matcap,R=!!H,st=!!w.aoMap,ot=!!w.lightMap,ft=!!w.bumpMap,ht=!!w.normalMap,kt=!!w.displacementMap,lt=!!w.emissiveMap,St=!!w.metalnessMap,Qt=!!w.roughnessMap,se=w.anisotropy>0,I=w.clearcoat>0,A=w.dispersion>0,V=w.iridescence>0,Q=w.sheen>0,K=w.transmission>0,Z=se&&!!w.anisotropyMap,_t=I&&!!w.clearcoatMap,dt=I&&!!w.clearcoatNormalMap,Tt=I&&!!w.clearcoatRoughnessMap,Pt=V&&!!w.iridescenceMap,pt=V&&!!w.iridescenceThicknessMap,wt=Q&&!!w.sheenColorMap,Nt=Q&&!!w.sheenRoughnessMap,Rt=!!w.specularMap,bt=!!w.specularColorMap,Wt=!!w.specularIntensityMap,B=K&&!!w.transmissionMap,xt=K&&!!w.thicknessMap,Mt=!!w.gradientMap,Ut=!!w.alphaMap,mt=w.alphaTest>0,ct=!!w.alphaHash,Ft=!!w.extensions,jt=mi;w.toneMapped&&(it===null||it.isXRRenderTarget===!0)&&(jt=n.toneMapping);let ve={shaderID:z,shaderType:w.type,shaderName:w.name,vertexShader:at,fragmentShader:yt,defines:w.defines,customVertexShaderID:vt,customFragmentShaderID:J,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:d,batching:Y,batchingColor:Y&&L._colorsTexture!==null,instancing:Ct,instancingColor:Ct&&L.instanceColor!==null,instancingMorph:Ct&&L.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:it===null?n.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:ts,alphaToCoverage:!!w.alphaToCoverage,map:nt,matcap:F,envMap:R,envMapMode:R&&H.mapping,envMapCubeUVHeight:k,aoMap:st,lightMap:ot,bumpMap:ft,normalMap:ht,displacementMap:f&&kt,emissiveMap:lt,normalMapObjectSpace:ht&&w.normalMapType===Zf,normalMapTangentSpace:ht&&w.normalMapType===Jf,metalnessMap:St,roughnessMap:Qt,anisotropy:se,anisotropyMap:Z,clearcoat:I,clearcoatMap:_t,clearcoatNormalMap:dt,clearcoatRoughnessMap:Tt,dispersion:A,iridescence:V,iridescenceMap:Pt,iridescenceThicknessMap:pt,sheen:Q,sheenColorMap:wt,sheenRoughnessMap:Nt,specularMap:Rt,specularColorMap:bt,specularIntensityMap:Wt,transmission:K,transmissionMap:B,thicknessMap:xt,gradientMap:Mt,opaque:w.transparent===!1&&w.blending===ji&&w.alphaToCoverage===!1,alphaMap:Ut,alphaTest:mt,alphaHash:ct,combine:w.combine,mapUv:nt&&x(w.map.channel),aoMapUv:st&&x(w.aoMap.channel),lightMapUv:ot&&x(w.lightMap.channel),bumpMapUv:ft&&x(w.bumpMap.channel),normalMapUv:ht&&x(w.normalMap.channel),displacementMapUv:kt&&x(w.displacementMap.channel),emissiveMapUv:lt&&x(w.emissiveMap.channel),metalnessMapUv:St&&x(w.metalnessMap.channel),roughnessMapUv:Qt&&x(w.roughnessMap.channel),anisotropyMapUv:Z&&x(w.anisotropyMap.channel),clearcoatMapUv:_t&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:dt&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Tt&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Pt&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:pt&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:wt&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Nt&&x(w.sheenRoughnessMap.channel),specularMapUv:Rt&&x(w.specularMap.channel),specularColorMapUv:bt&&x(w.specularColorMap.channel),specularIntensityMapUv:Wt&&x(w.specularIntensityMap.channel),transmissionMapUv:B&&x(w.transmissionMap.channel),thicknessMapUv:xt&&x(w.thicknessMap.channel),alphaMapUv:Ut&&x(w.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(ht||se),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!O.attributes.uv&&(nt||Ut),fog:!!U,useFog:w.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ut,skinning:L.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:j,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:w.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:jt,decodeVideoTexture:nt&&w.map.isVideoTexture===!0&&ce.getTransfer(w.map.colorSpace)===me,decodeVideoTextureEmissive:lt&&w.emissiveMap.isVideoTexture===!0&&ce.getTransfer(w.emissiveMap.colorSpace)===me,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===An,flipSided:w.side===je,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Ft&&w.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ft&&w.extensions.multiDraw===!0||Y)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return ve.vertexUv1s=c.has(1),ve.vertexUv2s=c.has(2),ve.vertexUv3s=c.has(3),c.clear(),ve}function g(w){let S=[];if(w.shaderID?S.push(w.shaderID):(S.push(w.customVertexShaderID),S.push(w.customFragmentShaderID)),w.defines!==void 0)for(let C in w.defines)S.push(C),S.push(w.defines[C]);return w.isRawShaderMaterial===!1&&(_(S,w),b(S,w),S.push(n.outputColorSpace)),S.push(w.customProgramCacheKey),S.join()}function _(w,S){w.push(S.precision),w.push(S.outputColorSpace),w.push(S.envMapMode),w.push(S.envMapCubeUVHeight),w.push(S.mapUv),w.push(S.alphaMapUv),w.push(S.lightMapUv),w.push(S.aoMapUv),w.push(S.bumpMapUv),w.push(S.normalMapUv),w.push(S.displacementMapUv),w.push(S.emissiveMapUv),w.push(S.metalnessMapUv),w.push(S.roughnessMapUv),w.push(S.anisotropyMapUv),w.push(S.clearcoatMapUv),w.push(S.clearcoatNormalMapUv),w.push(S.clearcoatRoughnessMapUv),w.push(S.iridescenceMapUv),w.push(S.iridescenceThicknessMapUv),w.push(S.sheenColorMapUv),w.push(S.sheenRoughnessMapUv),w.push(S.specularMapUv),w.push(S.specularColorMapUv),w.push(S.specularIntensityMapUv),w.push(S.transmissionMapUv),w.push(S.thicknessMapUv),w.push(S.combine),w.push(S.fogExp2),w.push(S.sizeAttenuation),w.push(S.morphTargetsCount),w.push(S.morphAttributeCount),w.push(S.numDirLights),w.push(S.numPointLights),w.push(S.numSpotLights),w.push(S.numSpotLightMaps),w.push(S.numHemiLights),w.push(S.numRectAreaLights),w.push(S.numDirLightShadows),w.push(S.numPointLightShadows),w.push(S.numSpotLightShadows),w.push(S.numSpotLightShadowsWithMaps),w.push(S.numLightProbes),w.push(S.shadowMapType),w.push(S.toneMapping),w.push(S.numClippingPlanes),w.push(S.numClipIntersection),w.push(S.depthPacking)}function b(w,S){o.disableAll(),S.supportsVertexTextures&&o.enable(0),S.instancing&&o.enable(1),S.instancingColor&&o.enable(2),S.instancingMorph&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),S.dispersion&&o.enable(20),S.batchingColor&&o.enable(21),S.gradientMap&&o.enable(22),w.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),w.push(o.mask)}function M(w){let S=m[w.type],C;if(S){let P=$n[S];C=od.clone(P.uniforms)}else C=w.uniforms;return C}function v(w,S){let C;for(let P=0,L=l.length;P<L;P++){let U=l[P];if(U.cacheKey===S){C=U,++C.usedTimes;break}}return C===void 0&&(C=new by(n,S,w,r),l.push(C)),C}function y(w){if(--w.usedTimes===0){let S=l.indexOf(w);l[S]=l[l.length-1],l.pop(),w.destroy()}}function T(w){h.remove(w)}function E(){h.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:M,acquireProgram:v,releaseProgram:y,releaseShaderCache:T,programs:l,dispose:E}}function wy(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,h){n.get(a)[o]=h}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function Ey(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Cd(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Rd(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(u,f,d,m,x,p){let g=n[t];return g===void 0?(g={id:u.id,object:u,geometry:f,material:d,groupOrder:m,renderOrder:u.renderOrder,z:x,group:p},n[t]=g):(g.id=u.id,g.object=u,g.geometry=f,g.material=d,g.groupOrder=m,g.renderOrder=u.renderOrder,g.z=x,g.group=p),t++,g}function o(u,f,d,m,x,p){let g=a(u,f,d,m,x,p);d.transmission>0?i.push(g):d.transparent===!0?s.push(g):e.push(g)}function h(u,f,d,m,x,p){let g=a(u,f,d,m,x,p);d.transmission>0?i.unshift(g):d.transparent===!0?s.unshift(g):e.unshift(g)}function c(u,f){e.length>1&&e.sort(u||Ey),i.length>1&&i.sort(f||Cd),s.length>1&&s.sort(f||Cd)}function l(){for(let u=t,f=n.length;u<f;u++){let d=n[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:o,unshift:h,finish:l,sort:c}}function Ty(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new Rd,n.set(i,[a])):s>=r.length?(a=new Rd,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function Ay(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new G,color:new ue};break;case"SpotLight":e={position:new G,direction:new G,color:new ue,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new G,color:new ue,distance:0,decay:0};break;case"HemisphereLight":e={direction:new G,skyColor:new ue,groundColor:new ue};break;case"RectAreaLight":e={color:new ue,position:new G,halfWidth:new G,halfHeight:new G};break}return n[t.id]=e,e}}}function Cy(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var Ry=0;function Iy(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Py(n){let t=new Ay,e=Cy(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new G);let s=new G,r=new Ee,a=new Ee;function o(c){let l=0,u=0,f=0;for(let w=0;w<9;w++)i.probe[w].set(0,0,0);let d=0,m=0,x=0,p=0,g=0,_=0,b=0,M=0,v=0,y=0,T=0;c.sort(Iy);for(let w=0,S=c.length;w<S;w++){let C=c[w],P=C.color,L=C.intensity,U=C.distance,O=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)l+=P.r*L,u+=P.g*L,f+=P.b*L;else if(C.isLightProbe){for(let N=0;N<9;N++)i.probe[N].addScaledVector(C.sh.coefficients[N],L);T++}else if(C.isDirectionalLight){let N=t.get(C);if(N.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let H=C.shadow,k=e.get(C);k.shadowIntensity=H.intensity,k.shadowBias=H.bias,k.shadowNormalBias=H.normalBias,k.shadowRadius=H.radius,k.shadowMapSize=H.mapSize,i.directionalShadow[d]=k,i.directionalShadowMap[d]=O,i.directionalShadowMatrix[d]=C.shadow.matrix,_++}i.directional[d]=N,d++}else if(C.isSpotLight){let N=t.get(C);N.position.setFromMatrixPosition(C.matrixWorld),N.color.copy(P).multiplyScalar(L),N.distance=U,N.coneCos=Math.cos(C.angle),N.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),N.decay=C.decay,i.spot[x]=N;let H=C.shadow;if(C.map&&(i.spotLightMap[v]=C.map,v++,H.updateMatrices(C),C.castShadow&&y++),i.spotLightMatrix[x]=H.matrix,C.castShadow){let k=e.get(C);k.shadowIntensity=H.intensity,k.shadowBias=H.bias,k.shadowNormalBias=H.normalBias,k.shadowRadius=H.radius,k.shadowMapSize=H.mapSize,i.spotShadow[x]=k,i.spotShadowMap[x]=O,M++}x++}else if(C.isRectAreaLight){let N=t.get(C);N.color.copy(P).multiplyScalar(L),N.halfWidth.set(C.width*.5,0,0),N.halfHeight.set(0,C.height*.5,0),i.rectArea[p]=N,p++}else if(C.isPointLight){let N=t.get(C);if(N.color.copy(C.color).multiplyScalar(C.intensity),N.distance=C.distance,N.decay=C.decay,C.castShadow){let H=C.shadow,k=e.get(C);k.shadowIntensity=H.intensity,k.shadowBias=H.bias,k.shadowNormalBias=H.normalBias,k.shadowRadius=H.radius,k.shadowMapSize=H.mapSize,k.shadowCameraNear=H.camera.near,k.shadowCameraFar=H.camera.far,i.pointShadow[m]=k,i.pointShadowMap[m]=O,i.pointShadowMatrix[m]=C.shadow.matrix,b++}i.point[m]=N,m++}else if(C.isHemisphereLight){let N=t.get(C);N.skyColor.copy(C.color).multiplyScalar(L),N.groundColor.copy(C.groundColor).multiplyScalar(L),i.hemi[g]=N,g++}}p>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Et.LTC_FLOAT_1,i.rectAreaLTC2=Et.LTC_FLOAT_2):(i.rectAreaLTC1=Et.LTC_HALF_1,i.rectAreaLTC2=Et.LTC_HALF_2)),i.ambient[0]=l,i.ambient[1]=u,i.ambient[2]=f;let E=i.hash;(E.directionalLength!==d||E.pointLength!==m||E.spotLength!==x||E.rectAreaLength!==p||E.hemiLength!==g||E.numDirectionalShadows!==_||E.numPointShadows!==b||E.numSpotShadows!==M||E.numSpotMaps!==v||E.numLightProbes!==T)&&(i.directional.length=d,i.spot.length=x,i.rectArea.length=p,i.point.length=m,i.hemi.length=g,i.directionalShadow.length=_,i.directionalShadowMap.length=_,i.pointShadow.length=b,i.pointShadowMap.length=b,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=_,i.pointShadowMatrix.length=b,i.spotLightMatrix.length=M+v-y,i.spotLightMap.length=v,i.numSpotLightShadowsWithMaps=y,i.numLightProbes=T,E.directionalLength=d,E.pointLength=m,E.spotLength=x,E.rectAreaLength=p,E.hemiLength=g,E.numDirectionalShadows=_,E.numPointShadows=b,E.numSpotShadows=M,E.numSpotMaps=v,E.numLightProbes=T,i.version=Ry++)}function h(c,l){let u=0,f=0,d=0,m=0,x=0,p=l.matrixWorldInverse;for(let g=0,_=c.length;g<_;g++){let b=c[g];if(b.isDirectionalLight){let M=i.directional[u];M.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(p),u++}else if(b.isSpotLight){let M=i.spot[d];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(p),M.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(p),d++}else if(b.isRectAreaLight){let M=i.rectArea[m];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(p),a.identity(),r.copy(b.matrixWorld),r.premultiply(p),a.extractRotation(r),M.halfWidth.set(b.width*.5,0,0),M.halfHeight.set(0,b.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),m++}else if(b.isPointLight){let M=i.point[f];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(p),f++}else if(b.isHemisphereLight){let M=i.hemi[x];M.direction.setFromMatrixPosition(b.matrixWorld),M.direction.transformDirection(p),x++}}}return{setup:o,setupView:h,state:i}}function Id(n){let t=new Py(n),e=[],i=[];function s(l){c.camera=l,e.length=0,i.length=0}function r(l){e.push(l)}function a(l){i.push(l)}function o(){t.setup(e)}function h(l){t.setupView(e,l)}let c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:h,pushLight:r,pushShadow:a}}function Dy(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Id(n),t.set(s,[o])):r>=a.length?(o=new Id(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var Ly=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ny=`uniform sampler2D shadow_pass;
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
}`;function Uy(n,t,e){let i=new Br,s=new Gt,r=new Gt,a=new Ce,o=new _a({depthPacking:Yf}),h=new ba,c={},l=e.maxTextureSize,u={[hi]:je,[je]:hi,[An]:An},f=new Ke({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Gt},radius:{value:4}},vertexShader:Ly,fragmentShader:Ny}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let m=new Pe;m.setAttribute("position",new Ge(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Oe(m,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Fl;let g=this.type;this.render=function(y,T,E){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||y.length===0)return;let w=n.getRenderTarget(),S=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),P=n.state;P.setBlending(pi),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let L=g!==Xn&&this.type===Xn,U=g===Xn&&this.type!==Xn;for(let O=0,N=y.length;O<N;O++){let H=y[O],k=H.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",H,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);let z=k.getFrameExtents();if(s.multiply(z),r.copy(k.mapSize),(s.x>l||s.y>l)&&(s.x>l&&(r.x=Math.floor(l/z.x),s.x=r.x*z.x,k.mapSize.x=r.x),s.y>l&&(r.y=Math.floor(l/z.y),s.y=r.y*z.y,k.mapSize.y=r.y)),k.map===null||L===!0||U===!0){let rt=this.type!==Xn?{minFilter:rn,magFilter:rn}:{};k.map!==null&&k.map.dispose(),k.map=new qn(s.x,s.y,rt),k.map.texture.name=H.name+".shadowMap",k.camera.updateProjectionMatrix()}n.setRenderTarget(k.map),n.clear();let X=k.getViewportCount();for(let rt=0;rt<X;rt++){let j=k.getViewport(rt);a.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),P.viewport(a),k.updateMatrices(H,rt),i=k.getFrustum(),M(T,E,k.camera,H,this.type)}k.isPointLightShadow!==!0&&this.type===Xn&&_(k,E),k.needsUpdate=!1}g=this.type,p.needsUpdate=!1,n.setRenderTarget(w,S,C)};function _(y,T){let E=t.update(x);f.defines.VSM_SAMPLES!==y.blurSamples&&(f.defines.VSM_SAMPLES=y.blurSamples,d.defines.VSM_SAMPLES=y.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),y.mapPass===null&&(y.mapPass=new qn(s.x,s.y)),f.uniforms.shadow_pass.value=y.map.texture,f.uniforms.resolution.value=y.mapSize,f.uniforms.radius.value=y.radius,n.setRenderTarget(y.mapPass),n.clear(),n.renderBufferDirect(T,null,E,f,x,null),d.uniforms.shadow_pass.value=y.mapPass.texture,d.uniforms.resolution.value=y.mapSize,d.uniforms.radius.value=y.radius,n.setRenderTarget(y.map),n.clear(),n.renderBufferDirect(T,null,E,d,x,null)}function b(y,T,E,w){let S=null,C=E.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(C!==void 0)S=C;else if(S=E.isPointLight===!0?h:o,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let P=S.uuid,L=T.uuid,U=c[P];U===void 0&&(U={},c[P]=U);let O=U[L];O===void 0&&(O=S.clone(),U[L]=O,T.addEventListener("dispose",v)),S=O}if(S.visible=T.visible,S.wireframe=T.wireframe,w===Xn?S.side=T.shadowSide!==null?T.shadowSide:T.side:S.side=T.shadowSide!==null?T.shadowSide:u[T.side],S.alphaMap=T.alphaMap,S.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,S.map=T.map,S.clipShadows=T.clipShadows,S.clippingPlanes=T.clippingPlanes,S.clipIntersection=T.clipIntersection,S.displacementMap=T.displacementMap,S.displacementScale=T.displacementScale,S.displacementBias=T.displacementBias,S.wireframeLinewidth=T.wireframeLinewidth,S.linewidth=T.linewidth,E.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let P=n.properties.get(S);P.light=E}return S}function M(y,T,E,w,S){if(y.visible===!1)return;if(y.layers.test(T.layers)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&S===Xn)&&(!y.frustumCulled||i.intersectsObject(y))){y.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,y.matrixWorld);let L=t.update(y),U=y.material;if(Array.isArray(U)){let O=L.groups;for(let N=0,H=O.length;N<H;N++){let k=O[N],z=U[k.materialIndex];if(z&&z.visible){let X=b(y,z,w,S);y.onBeforeShadow(n,y,T,E,L,X,k),n.renderBufferDirect(E,null,L,X,y,k),y.onAfterShadow(n,y,T,E,L,X,k)}}}else if(U.visible){let O=b(y,U,w,S);y.onBeforeShadow(n,y,T,E,L,O,null),n.renderBufferDirect(E,null,L,O,y,null),y.onAfterShadow(n,y,T,E,L,O,null)}}let P=y.children;for(let L=0,U=P.length;L<U;L++)M(P[L],T,E,w,S)}function v(y){y.target.removeEventListener("dispose",v);for(let E in c){let w=c[E],S=y.target.uuid;S in w&&(w[S].dispose(),delete w[S])}}}var Oy={[La]:Na,[Ua]:ka,[Oa]:Ba,[Qi]:Fa,[Na]:La,[ka]:Ua,[Ba]:Oa,[Fa]:Qi};function Fy(n,t){function e(){let B=!1,xt=new Ce,Mt=null,Ut=new Ce(0,0,0,0);return{setMask:function(mt){Mt!==mt&&!B&&(n.colorMask(mt,mt,mt,mt),Mt=mt)},setLocked:function(mt){B=mt},setClear:function(mt,ct,Ft,jt,ve){ve===!0&&(mt*=jt,ct*=jt,Ft*=jt),xt.set(mt,ct,Ft,jt),Ut.equals(xt)===!1&&(n.clearColor(mt,ct,Ft,jt),Ut.copy(xt))},reset:function(){B=!1,Mt=null,Ut.set(-1,0,0,0)}}}function i(){let B=!1,xt=!1,Mt=null,Ut=null,mt=null;return{setReversed:function(ct){if(xt!==ct){let Ft=t.get("EXT_clip_control");ct?Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.ZERO_TO_ONE_EXT):Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.NEGATIVE_ONE_TO_ONE_EXT),xt=ct;let jt=mt;mt=null,this.setClear(jt)}},getReversed:function(){return xt},setTest:function(ct){ct?it(n.DEPTH_TEST):ut(n.DEPTH_TEST)},setMask:function(ct){Mt!==ct&&!B&&(n.depthMask(ct),Mt=ct)},setFunc:function(ct){if(xt&&(ct=Oy[ct]),Ut!==ct){switch(ct){case La:n.depthFunc(n.NEVER);break;case Na:n.depthFunc(n.ALWAYS);break;case Ua:n.depthFunc(n.LESS);break;case Qi:n.depthFunc(n.LEQUAL);break;case Oa:n.depthFunc(n.EQUAL);break;case Fa:n.depthFunc(n.GEQUAL);break;case ka:n.depthFunc(n.GREATER);break;case Ba:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Ut=ct}},setLocked:function(ct){B=ct},setClear:function(ct){mt!==ct&&(xt&&(ct=1-ct),n.clearDepth(ct),mt=ct)},reset:function(){B=!1,Mt=null,Ut=null,mt=null,xt=!1}}}function s(){let B=!1,xt=null,Mt=null,Ut=null,mt=null,ct=null,Ft=null,jt=null,ve=null;return{setTest:function(pe){B||(pe?it(n.STENCIL_TEST):ut(n.STENCIL_TEST))},setMask:function(pe){xt!==pe&&!B&&(n.stencilMask(pe),xt=pe)},setFunc:function(pe,jn,Bn){(Mt!==pe||Ut!==jn||mt!==Bn)&&(n.stencilFunc(pe,jn,Bn),Mt=pe,Ut=jn,mt=Bn)},setOp:function(pe,jn,Bn){(ct!==pe||Ft!==jn||jt!==Bn)&&(n.stencilOp(pe,jn,Bn),ct=pe,Ft=jn,jt=Bn)},setLocked:function(pe){B=pe},setClear:function(pe){ve!==pe&&(n.clearStencil(pe),ve=pe)},reset:function(){B=!1,xt=null,Mt=null,Ut=null,mt=null,ct=null,Ft=null,jt=null,ve=null}}}let r=new e,a=new i,o=new s,h=new WeakMap,c=new WeakMap,l={},u={},f=new WeakMap,d=[],m=null,x=!1,p=null,g=null,_=null,b=null,M=null,v=null,y=null,T=new ue(0,0,0),E=0,w=!1,S=null,C=null,P=null,L=null,U=null,O=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,H=0,k=n.getParameter(n.VERSION);k.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(k)[1]),N=H>=1):k.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),N=H>=2);let z=null,X={},rt=n.getParameter(n.SCISSOR_BOX),j=n.getParameter(n.VIEWPORT),at=new Ce().fromArray(rt),yt=new Ce().fromArray(j);function vt(B,xt,Mt,Ut){let mt=new Uint8Array(4),ct=n.createTexture();n.bindTexture(B,ct),n.texParameteri(B,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(B,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ft=0;Ft<Mt;Ft++)B===n.TEXTURE_3D||B===n.TEXTURE_2D_ARRAY?n.texImage3D(xt,0,n.RGBA,1,1,Ut,0,n.RGBA,n.UNSIGNED_BYTE,mt):n.texImage2D(xt+Ft,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,mt);return ct}let J={};J[n.TEXTURE_2D]=vt(n.TEXTURE_2D,n.TEXTURE_2D,1),J[n.TEXTURE_CUBE_MAP]=vt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[n.TEXTURE_2D_ARRAY]=vt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),J[n.TEXTURE_3D]=vt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),it(n.DEPTH_TEST),a.setFunc(Qi),ft(!1),ht(Ol),it(n.CULL_FACE),st(pi);function it(B){l[B]!==!0&&(n.enable(B),l[B]=!0)}function ut(B){l[B]!==!1&&(n.disable(B),l[B]=!1)}function Ct(B,xt){return u[B]!==xt?(n.bindFramebuffer(B,xt),u[B]=xt,B===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=xt),B===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=xt),!0):!1}function Y(B,xt){let Mt=d,Ut=!1;if(B){Mt=f.get(xt),Mt===void 0&&(Mt=[],f.set(xt,Mt));let mt=B.textures;if(Mt.length!==mt.length||Mt[0]!==n.COLOR_ATTACHMENT0){for(let ct=0,Ft=mt.length;ct<Ft;ct++)Mt[ct]=n.COLOR_ATTACHMENT0+ct;Mt.length=mt.length,Ut=!0}}else Mt[0]!==n.BACK&&(Mt[0]=n.BACK,Ut=!0);Ut&&n.drawBuffers(Mt)}function nt(B){return m!==B?(n.useProgram(B),m=B,!0):!1}let F={[Ii]:n.FUNC_ADD,[vf]:n.FUNC_SUBTRACT,[_f]:n.FUNC_REVERSE_SUBTRACT};F[bf]=n.MIN,F[Mf]=n.MAX;let R={[Sf]:n.ZERO,[wf]:n.ONE,[Ef]:n.SRC_COLOR,[ea]:n.SRC_ALPHA,[Pf]:n.SRC_ALPHA_SATURATE,[Rf]:n.DST_COLOR,[Af]:n.DST_ALPHA,[Tf]:n.ONE_MINUS_SRC_COLOR,[na]:n.ONE_MINUS_SRC_ALPHA,[If]:n.ONE_MINUS_DST_COLOR,[Cf]:n.ONE_MINUS_DST_ALPHA,[Df]:n.CONSTANT_COLOR,[Lf]:n.ONE_MINUS_CONSTANT_COLOR,[Nf]:n.CONSTANT_ALPHA,[Uf]:n.ONE_MINUS_CONSTANT_ALPHA};function st(B,xt,Mt,Ut,mt,ct,Ft,jt,ve,pe){if(B===pi){x===!0&&(ut(n.BLEND),x=!1);return}if(x===!1&&(it(n.BLEND),x=!0),B!==yf){if(B!==p||pe!==w){if((g!==Ii||M!==Ii)&&(n.blendEquation(n.FUNC_ADD),g=Ii,M=Ii),pe)switch(B){case ji:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case yn:n.blendFunc(n.ONE,n.ONE);break;case kl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Bl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}else switch(B){case ji:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case yn:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case kl:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Bl:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}_=null,b=null,v=null,y=null,T.set(0,0,0),E=0,p=B,w=pe}return}mt=mt||xt,ct=ct||Mt,Ft=Ft||Ut,(xt!==g||mt!==M)&&(n.blendEquationSeparate(F[xt],F[mt]),g=xt,M=mt),(Mt!==_||Ut!==b||ct!==v||Ft!==y)&&(n.blendFuncSeparate(R[Mt],R[Ut],R[ct],R[Ft]),_=Mt,b=Ut,v=ct,y=Ft),(jt.equals(T)===!1||ve!==E)&&(n.blendColor(jt.r,jt.g,jt.b,ve),T.copy(jt),E=ve),p=B,w=!1}function ot(B,xt){B.side===An?ut(n.CULL_FACE):it(n.CULL_FACE);let Mt=B.side===je;xt&&(Mt=!Mt),ft(Mt),B.blending===ji&&B.transparent===!1?st(pi):st(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),a.setFunc(B.depthFunc),a.setTest(B.depthTest),a.setMask(B.depthWrite),r.setMask(B.colorWrite);let Ut=B.stencilWrite;o.setTest(Ut),Ut&&(o.setMask(B.stencilWriteMask),o.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),o.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),lt(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?it(n.SAMPLE_ALPHA_TO_COVERAGE):ut(n.SAMPLE_ALPHA_TO_COVERAGE)}function ft(B){S!==B&&(B?n.frontFace(n.CW):n.frontFace(n.CCW),S=B)}function ht(B){B!==mf?(it(n.CULL_FACE),B!==C&&(B===Ol?n.cullFace(n.BACK):B===gf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ut(n.CULL_FACE),C=B}function kt(B){B!==P&&(N&&n.lineWidth(B),P=B)}function lt(B,xt,Mt){B?(it(n.POLYGON_OFFSET_FILL),(L!==xt||U!==Mt)&&(n.polygonOffset(xt,Mt),L=xt,U=Mt)):ut(n.POLYGON_OFFSET_FILL)}function St(B){B?it(n.SCISSOR_TEST):ut(n.SCISSOR_TEST)}function Qt(B){B===void 0&&(B=n.TEXTURE0+O-1),z!==B&&(n.activeTexture(B),z=B)}function se(B,xt,Mt){Mt===void 0&&(z===null?Mt=n.TEXTURE0+O-1:Mt=z);let Ut=X[Mt];Ut===void 0&&(Ut={type:void 0,texture:void 0},X[Mt]=Ut),(Ut.type!==B||Ut.texture!==xt)&&(z!==Mt&&(n.activeTexture(Mt),z=Mt),n.bindTexture(B,xt||J[B]),Ut.type=B,Ut.texture=xt)}function I(){let B=X[z];B!==void 0&&B.type!==void 0&&(n.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function A(){try{n.compressedTexImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function V(){try{n.compressedTexImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Q(){try{n.texSubImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function K(){try{n.texSubImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Z(){try{n.compressedTexSubImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function _t(){try{n.compressedTexSubImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function dt(){try{n.texStorage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Tt(){try{n.texStorage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Pt(){try{n.texImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function pt(){try{n.texImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function wt(B){at.equals(B)===!1&&(n.scissor(B.x,B.y,B.z,B.w),at.copy(B))}function Nt(B){yt.equals(B)===!1&&(n.viewport(B.x,B.y,B.z,B.w),yt.copy(B))}function Rt(B,xt){let Mt=c.get(xt);Mt===void 0&&(Mt=new WeakMap,c.set(xt,Mt));let Ut=Mt.get(B);Ut===void 0&&(Ut=n.getUniformBlockIndex(xt,B.name),Mt.set(B,Ut))}function bt(B,xt){let Ut=c.get(xt).get(B);h.get(xt)!==Ut&&(n.uniformBlockBinding(xt,Ut,B.__bindingPointIndex),h.set(xt,Ut))}function Wt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),l={},z=null,X={},u={},f=new WeakMap,d=[],m=null,x=!1,p=null,g=null,_=null,b=null,M=null,v=null,y=null,T=new ue(0,0,0),E=0,w=!1,S=null,C=null,P=null,L=null,U=null,at.set(0,0,n.canvas.width,n.canvas.height),yt.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:it,disable:ut,bindFramebuffer:Ct,drawBuffers:Y,useProgram:nt,setBlending:st,setMaterial:ot,setFlipSided:ft,setCullFace:ht,setLineWidth:kt,setPolygonOffset:lt,setScissorTest:St,activeTexture:Qt,bindTexture:se,unbindTexture:I,compressedTexImage2D:A,compressedTexImage3D:V,texImage2D:Pt,texImage3D:pt,updateUBOMapping:Rt,uniformBlockBinding:bt,texStorage2D:dt,texStorage3D:Tt,texSubImage2D:Q,texSubImage3D:K,compressedTexSubImage2D:Z,compressedTexSubImage3D:_t,scissor:wt,viewport:Nt,reset:Wt}}function ky(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,h=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Gt,l=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(I,A){return d?new OffscreenCanvas(I,A):Gs("canvas")}function x(I,A,V){let Q=1,K=se(I);if((K.width>V||K.height>V)&&(Q=V/Math.max(K.width,K.height)),Q<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let Z=Math.floor(Q*K.width),_t=Math.floor(Q*K.height);u===void 0&&(u=m(Z,_t));let dt=A?m(Z,_t):u;return dt.width=Z,dt.height=_t,dt.getContext("2d").drawImage(I,0,0,Z,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+Z+"x"+_t+")."),dt}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),I;return I}function p(I){return I.generateMipmaps}function g(I){n.generateMipmap(I)}function _(I){return I.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?n.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(I,A,V,Q,K=!1){if(I!==null){if(n[I]!==void 0)return n[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let Z=A;if(A===n.RED&&(V===n.FLOAT&&(Z=n.R32F),V===n.HALF_FLOAT&&(Z=n.R16F),V===n.UNSIGNED_BYTE&&(Z=n.R8)),A===n.RED_INTEGER&&(V===n.UNSIGNED_BYTE&&(Z=n.R8UI),V===n.UNSIGNED_SHORT&&(Z=n.R16UI),V===n.UNSIGNED_INT&&(Z=n.R32UI),V===n.BYTE&&(Z=n.R8I),V===n.SHORT&&(Z=n.R16I),V===n.INT&&(Z=n.R32I)),A===n.RG&&(V===n.FLOAT&&(Z=n.RG32F),V===n.HALF_FLOAT&&(Z=n.RG16F),V===n.UNSIGNED_BYTE&&(Z=n.RG8)),A===n.RG_INTEGER&&(V===n.UNSIGNED_BYTE&&(Z=n.RG8UI),V===n.UNSIGNED_SHORT&&(Z=n.RG16UI),V===n.UNSIGNED_INT&&(Z=n.RG32UI),V===n.BYTE&&(Z=n.RG8I),V===n.SHORT&&(Z=n.RG16I),V===n.INT&&(Z=n.RG32I)),A===n.RGB_INTEGER&&(V===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),V===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),V===n.UNSIGNED_INT&&(Z=n.RGB32UI),V===n.BYTE&&(Z=n.RGB8I),V===n.SHORT&&(Z=n.RGB16I),V===n.INT&&(Z=n.RGB32I)),A===n.RGBA_INTEGER&&(V===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),V===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),V===n.UNSIGNED_INT&&(Z=n.RGBA32UI),V===n.BYTE&&(Z=n.RGBA8I),V===n.SHORT&&(Z=n.RGBA16I),V===n.INT&&(Z=n.RGBA32I)),A===n.RGB&&(V===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),V===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),A===n.RGBA){let _t=K?Ar:ce.getTransfer(Q);V===n.FLOAT&&(Z=n.RGBA32F),V===n.HALF_FLOAT&&(Z=n.RGBA16F),V===n.UNSIGNED_BYTE&&(Z=_t===me?n.SRGB8_ALPHA8:n.RGBA8),V===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),V===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function M(I,A){let V;return I?A===null||A===Oi||A===$s?V=n.DEPTH24_STENCIL8:A===Zn?V=n.DEPTH32F_STENCIL8:A===Js&&(V=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===Oi||A===$s?V=n.DEPTH_COMPONENT24:A===Zn?V=n.DEPTH_COMPONENT32F:A===Js&&(V=n.DEPTH_COMPONENT16),V}function v(I,A){return p(I)===!0||I.isFramebufferTexture&&I.minFilter!==rn&&I.minFilter!==$e?Math.log2(Math.max(A.width,A.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?A.mipmaps.length:1}function y(I){let A=I.target;A.removeEventListener("dispose",y),E(A),A.isVideoTexture&&l.delete(A)}function T(I){let A=I.target;A.removeEventListener("dispose",T),S(A)}function E(I){let A=i.get(I);if(A.__webglInit===void 0)return;let V=I.source,Q=f.get(V);if(Q){let K=Q[A.__cacheKey];K.usedTimes--,K.usedTimes===0&&w(I),Object.keys(Q).length===0&&f.delete(V)}i.remove(I)}function w(I){let A=i.get(I);n.deleteTexture(A.__webglTexture);let V=I.source,Q=f.get(V);delete Q[A.__cacheKey],a.memory.textures--}function S(I){let A=i.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),i.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(A.__webglFramebuffer[Q]))for(let K=0;K<A.__webglFramebuffer[Q].length;K++)n.deleteFramebuffer(A.__webglFramebuffer[Q][K]);else n.deleteFramebuffer(A.__webglFramebuffer[Q]);A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer[Q])}else{if(Array.isArray(A.__webglFramebuffer))for(let Q=0;Q<A.__webglFramebuffer.length;Q++)n.deleteFramebuffer(A.__webglFramebuffer[Q]);else n.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&n.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let Q=0;Q<A.__webglColorRenderbuffer.length;Q++)A.__webglColorRenderbuffer[Q]&&n.deleteRenderbuffer(A.__webglColorRenderbuffer[Q]);A.__webglDepthRenderbuffer&&n.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let V=I.textures;for(let Q=0,K=V.length;Q<K;Q++){let Z=i.get(V[Q]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),a.memory.textures--),i.remove(V[Q])}i.remove(I)}let C=0;function P(){C=0}function L(){let I=C;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),C+=1,I}function U(I){let A=[];return A.push(I.wrapS),A.push(I.wrapT),A.push(I.wrapR||0),A.push(I.magFilter),A.push(I.minFilter),A.push(I.anisotropy),A.push(I.internalFormat),A.push(I.format),A.push(I.type),A.push(I.generateMipmaps),A.push(I.premultiplyAlpha),A.push(I.flipY),A.push(I.unpackAlignment),A.push(I.colorSpace),A.join()}function O(I,A){let V=i.get(I);if(I.isVideoTexture&&St(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&V.__version!==I.version){let Q=I.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{J(V,I,A);return}}else I.isExternalTexture&&(V.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,V.__webglTexture,n.TEXTURE0+A)}function N(I,A){let V=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&V.__version!==I.version){J(V,I,A);return}e.bindTexture(n.TEXTURE_2D_ARRAY,V.__webglTexture,n.TEXTURE0+A)}function H(I,A){let V=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&V.__version!==I.version){J(V,I,A);return}e.bindTexture(n.TEXTURE_3D,V.__webglTexture,n.TEXTURE0+A)}function k(I,A){let V=i.get(I);if(I.version>0&&V.__version!==I.version){it(V,I,A);return}e.bindTexture(n.TEXTURE_CUBE_MAP,V.__webglTexture,n.TEXTURE0+A)}let z={[zs]:n.REPEAT,[Ri]:n.CLAMP_TO_EDGE,[ia]:n.MIRRORED_REPEAT},X={[rn]:n.NEAREST,[qf]:n.NEAREST_MIPMAP_NEAREST,[Kr]:n.NEAREST_MIPMAP_LINEAR,[$e]:n.LINEAR,[Ga]:n.LINEAR_MIPMAP_NEAREST,[Yn]:n.LINEAR_MIPMAP_LINEAR},rt={[$f]:n.NEVER,[nd]:n.ALWAYS,[Kf]:n.LESS,[$l]:n.LEQUAL,[jf]:n.EQUAL,[ed]:n.GEQUAL,[Qf]:n.GREATER,[td]:n.NOTEQUAL};function j(I,A){if(A.type===Zn&&t.has("OES_texture_float_linear")===!1&&(A.magFilter===$e||A.magFilter===Ga||A.magFilter===Kr||A.magFilter===Yn||A.minFilter===$e||A.minFilter===Ga||A.minFilter===Kr||A.minFilter===Yn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(I,n.TEXTURE_WRAP_S,z[A.wrapS]),n.texParameteri(I,n.TEXTURE_WRAP_T,z[A.wrapT]),(I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY)&&n.texParameteri(I,n.TEXTURE_WRAP_R,z[A.wrapR]),n.texParameteri(I,n.TEXTURE_MAG_FILTER,X[A.magFilter]),n.texParameteri(I,n.TEXTURE_MIN_FILTER,X[A.minFilter]),A.compareFunction&&(n.texParameteri(I,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(I,n.TEXTURE_COMPARE_FUNC,rt[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===rn||A.minFilter!==Kr&&A.minFilter!==Yn||A.type===Zn&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||i.get(A).__currentAnisotropy){let V=t.get("EXT_texture_filter_anisotropic");n.texParameterf(I,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),i.get(A).__currentAnisotropy=A.anisotropy}}}function at(I,A){let V=!1;I.__webglInit===void 0&&(I.__webglInit=!0,A.addEventListener("dispose",y));let Q=A.source,K=f.get(Q);K===void 0&&(K={},f.set(Q,K));let Z=U(A);if(Z!==I.__cacheKey){K[Z]===void 0&&(K[Z]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,V=!0),K[Z].usedTimes++;let _t=K[I.__cacheKey];_t!==void 0&&(K[I.__cacheKey].usedTimes--,_t.usedTimes===0&&w(A)),I.__cacheKey=Z,I.__webglTexture=K[Z].texture}return V}function yt(I,A,V){return Math.floor(Math.floor(I/V)/A)}function vt(I,A,V,Q){let Z=I.updateRanges;if(Z.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,A.width,A.height,V,Q,A.data);else{Z.sort((pt,wt)=>pt.start-wt.start);let _t=0;for(let pt=1;pt<Z.length;pt++){let wt=Z[_t],Nt=Z[pt],Rt=wt.start+wt.count,bt=yt(Nt.start,A.width,4),Wt=yt(wt.start,A.width,4);Nt.start<=Rt+1&&bt===Wt&&yt(Nt.start+Nt.count-1,A.width,4)===bt?wt.count=Math.max(wt.count,Nt.start+Nt.count-wt.start):(++_t,Z[_t]=Nt)}Z.length=_t+1;let dt=n.getParameter(n.UNPACK_ROW_LENGTH),Tt=n.getParameter(n.UNPACK_SKIP_PIXELS),Pt=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,A.width);for(let pt=0,wt=Z.length;pt<wt;pt++){let Nt=Z[pt],Rt=Math.floor(Nt.start/4),bt=Math.ceil(Nt.count/4),Wt=Rt%A.width,B=Math.floor(Rt/A.width),xt=bt,Mt=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Wt),n.pixelStorei(n.UNPACK_SKIP_ROWS,B),e.texSubImage2D(n.TEXTURE_2D,0,Wt,B,xt,Mt,V,Q,A.data)}I.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,dt),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Tt),n.pixelStorei(n.UNPACK_SKIP_ROWS,Pt)}}function J(I,A,V){let Q=n.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(Q=n.TEXTURE_2D_ARRAY),A.isData3DTexture&&(Q=n.TEXTURE_3D);let K=at(I,A),Z=A.source;e.bindTexture(Q,I.__webglTexture,n.TEXTURE0+V);let _t=i.get(Z);if(Z.version!==_t.__version||K===!0){e.activeTexture(n.TEXTURE0+V);let dt=ce.getPrimaries(ce.workingColorSpace),Tt=A.colorSpace===Fn?null:ce.getPrimaries(A.colorSpace),Pt=A.colorSpace===Fn||dt===Tt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pt);let pt=x(A.image,!1,s.maxTextureSize);pt=Qt(A,pt);let wt=r.convert(A.format,A.colorSpace),Nt=r.convert(A.type),Rt=b(A.internalFormat,wt,Nt,A.colorSpace,A.isVideoTexture);j(Q,A);let bt,Wt=A.mipmaps,B=A.isVideoTexture!==!0,xt=_t.__version===void 0||K===!0,Mt=Z.dataReady,Ut=v(A,pt);if(A.isDepthTexture)Rt=M(A.format===Ks,A.type),xt&&(B?e.texStorage2D(n.TEXTURE_2D,1,Rt,pt.width,pt.height):e.texImage2D(n.TEXTURE_2D,0,Rt,pt.width,pt.height,0,wt,Nt,null));else if(A.isDataTexture)if(Wt.length>0){B&&xt&&e.texStorage2D(n.TEXTURE_2D,Ut,Rt,Wt[0].width,Wt[0].height);for(let mt=0,ct=Wt.length;mt<ct;mt++)bt=Wt[mt],B?Mt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,bt.width,bt.height,wt,Nt,bt.data):e.texImage2D(n.TEXTURE_2D,mt,Rt,bt.width,bt.height,0,wt,Nt,bt.data);A.generateMipmaps=!1}else B?(xt&&e.texStorage2D(n.TEXTURE_2D,Ut,Rt,pt.width,pt.height),Mt&&vt(A,pt,wt,Nt)):e.texImage2D(n.TEXTURE_2D,0,Rt,pt.width,pt.height,0,wt,Nt,pt.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){B&&xt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ut,Rt,Wt[0].width,Wt[0].height,pt.depth);for(let mt=0,ct=Wt.length;mt<ct;mt++)if(bt=Wt[mt],A.format!==an)if(wt!==null)if(B){if(Mt)if(A.layerUpdates.size>0){let Ft=ih(bt.width,bt.height,A.format,A.type);for(let jt of A.layerUpdates){let ve=bt.data.subarray(jt*Ft/bt.data.BYTES_PER_ELEMENT,(jt+1)*Ft/bt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,jt,bt.width,bt.height,1,wt,ve)}A.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,0,bt.width,bt.height,pt.depth,wt,bt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,mt,Rt,bt.width,bt.height,pt.depth,0,bt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else B?Mt&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,mt,0,0,0,bt.width,bt.height,pt.depth,wt,Nt,bt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,mt,Rt,bt.width,bt.height,pt.depth,0,wt,Nt,bt.data)}else{B&&xt&&e.texStorage2D(n.TEXTURE_2D,Ut,Rt,Wt[0].width,Wt[0].height);for(let mt=0,ct=Wt.length;mt<ct;mt++)bt=Wt[mt],A.format!==an?wt!==null?B?Mt&&e.compressedTexSubImage2D(n.TEXTURE_2D,mt,0,0,bt.width,bt.height,wt,bt.data):e.compressedTexImage2D(n.TEXTURE_2D,mt,Rt,bt.width,bt.height,0,bt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):B?Mt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,bt.width,bt.height,wt,Nt,bt.data):e.texImage2D(n.TEXTURE_2D,mt,Rt,bt.width,bt.height,0,wt,Nt,bt.data)}else if(A.isDataArrayTexture)if(B){if(xt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ut,Rt,pt.width,pt.height,pt.depth),Mt)if(A.layerUpdates.size>0){let mt=ih(pt.width,pt.height,A.format,A.type);for(let ct of A.layerUpdates){let Ft=pt.data.subarray(ct*mt/pt.data.BYTES_PER_ELEMENT,(ct+1)*mt/pt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ct,pt.width,pt.height,1,wt,Nt,Ft)}A.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,pt.width,pt.height,pt.depth,wt,Nt,pt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Rt,pt.width,pt.height,pt.depth,0,wt,Nt,pt.data);else if(A.isData3DTexture)B?(xt&&e.texStorage3D(n.TEXTURE_3D,Ut,Rt,pt.width,pt.height,pt.depth),Mt&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,pt.width,pt.height,pt.depth,wt,Nt,pt.data)):e.texImage3D(n.TEXTURE_3D,0,Rt,pt.width,pt.height,pt.depth,0,wt,Nt,pt.data);else if(A.isFramebufferTexture){if(xt)if(B)e.texStorage2D(n.TEXTURE_2D,Ut,Rt,pt.width,pt.height);else{let mt=pt.width,ct=pt.height;for(let Ft=0;Ft<Ut;Ft++)e.texImage2D(n.TEXTURE_2D,Ft,Rt,mt,ct,0,wt,Nt,null),mt>>=1,ct>>=1}}else if(Wt.length>0){if(B&&xt){let mt=se(Wt[0]);e.texStorage2D(n.TEXTURE_2D,Ut,Rt,mt.width,mt.height)}for(let mt=0,ct=Wt.length;mt<ct;mt++)bt=Wt[mt],B?Mt&&e.texSubImage2D(n.TEXTURE_2D,mt,0,0,wt,Nt,bt):e.texImage2D(n.TEXTURE_2D,mt,Rt,wt,Nt,bt);A.generateMipmaps=!1}else if(B){if(xt){let mt=se(pt);e.texStorage2D(n.TEXTURE_2D,Ut,Rt,mt.width,mt.height)}Mt&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,wt,Nt,pt)}else e.texImage2D(n.TEXTURE_2D,0,Rt,wt,Nt,pt);p(A)&&g(Q),_t.__version=Z.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function it(I,A,V){if(A.image.length!==6)return;let Q=at(I,A),K=A.source;e.bindTexture(n.TEXTURE_CUBE_MAP,I.__webglTexture,n.TEXTURE0+V);let Z=i.get(K);if(K.version!==Z.__version||Q===!0){e.activeTexture(n.TEXTURE0+V);let _t=ce.getPrimaries(ce.workingColorSpace),dt=A.colorSpace===Fn?null:ce.getPrimaries(A.colorSpace),Tt=A.colorSpace===Fn||_t===dt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt);let Pt=A.isCompressedTexture||A.image[0].isCompressedTexture,pt=A.image[0]&&A.image[0].isDataTexture,wt=[];for(let ct=0;ct<6;ct++)!Pt&&!pt?wt[ct]=x(A.image[ct],!0,s.maxCubemapSize):wt[ct]=pt?A.image[ct].image:A.image[ct],wt[ct]=Qt(A,wt[ct]);let Nt=wt[0],Rt=r.convert(A.format,A.colorSpace),bt=r.convert(A.type),Wt=b(A.internalFormat,Rt,bt,A.colorSpace),B=A.isVideoTexture!==!0,xt=Z.__version===void 0||Q===!0,Mt=K.dataReady,Ut=v(A,Nt);j(n.TEXTURE_CUBE_MAP,A);let mt;if(Pt){B&&xt&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Ut,Wt,Nt.width,Nt.height);for(let ct=0;ct<6;ct++){mt=wt[ct].mipmaps;for(let Ft=0;Ft<mt.length;Ft++){let jt=mt[Ft];A.format!==an?Rt!==null?B?Mt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Ft,0,0,jt.width,jt.height,Rt,jt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Ft,Wt,jt.width,jt.height,0,jt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):B?Mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Ft,0,0,jt.width,jt.height,Rt,bt,jt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Ft,Wt,jt.width,jt.height,0,Rt,bt,jt.data)}}}else{if(mt=A.mipmaps,B&&xt){mt.length>0&&Ut++;let ct=se(wt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Ut,Wt,ct.width,ct.height)}for(let ct=0;ct<6;ct++)if(pt){B?Mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0,0,0,wt[ct].width,wt[ct].height,Rt,bt,wt[ct].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0,Wt,wt[ct].width,wt[ct].height,0,Rt,bt,wt[ct].data);for(let Ft=0;Ft<mt.length;Ft++){let ve=mt[Ft].image[ct].image;B?Mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Ft+1,0,0,ve.width,ve.height,Rt,bt,ve.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Ft+1,Wt,ve.width,ve.height,0,Rt,bt,ve.data)}}else{B?Mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0,0,0,Rt,bt,wt[ct]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0,Wt,Rt,bt,wt[ct]);for(let Ft=0;Ft<mt.length;Ft++){let jt=mt[Ft];B?Mt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Ft+1,0,0,Rt,bt,jt.image[ct]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,Ft+1,Wt,Rt,bt,jt.image[ct])}}}p(A)&&g(n.TEXTURE_CUBE_MAP),Z.__version=K.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function ut(I,A,V,Q,K,Z){let _t=r.convert(V.format,V.colorSpace),dt=r.convert(V.type),Tt=b(V.internalFormat,_t,dt,V.colorSpace),Pt=i.get(A),pt=i.get(V);if(pt.__renderTarget=A,!Pt.__hasExternalTextures){let wt=Math.max(1,A.width>>Z),Nt=Math.max(1,A.height>>Z);K===n.TEXTURE_3D||K===n.TEXTURE_2D_ARRAY?e.texImage3D(K,Z,Tt,wt,Nt,A.depth,0,_t,dt,null):e.texImage2D(K,Z,Tt,wt,Nt,0,_t,dt,null)}e.bindFramebuffer(n.FRAMEBUFFER,I),lt(A)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Q,K,pt.__webglTexture,0,kt(A)):(K===n.TEXTURE_2D||K>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Q,K,pt.__webglTexture,Z),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Ct(I,A,V){if(n.bindRenderbuffer(n.RENDERBUFFER,I),A.depthBuffer){let Q=A.depthTexture,K=Q&&Q.isDepthTexture?Q.type:null,Z=M(A.stencilBuffer,K),_t=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,dt=kt(A);lt(A)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,dt,Z,A.width,A.height):V?n.renderbufferStorageMultisample(n.RENDERBUFFER,dt,Z,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,Z,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,_t,n.RENDERBUFFER,I)}else{let Q=A.textures;for(let K=0;K<Q.length;K++){let Z=Q[K],_t=r.convert(Z.format,Z.colorSpace),dt=r.convert(Z.type),Tt=b(Z.internalFormat,_t,dt,Z.colorSpace),Pt=kt(A);V&&lt(A)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Pt,Tt,A.width,A.height):lt(A)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Pt,Tt,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,Tt,A.width,A.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Y(I,A){if(A&&A.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,I),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Q=i.get(A.depthTexture);Q.__renderTarget=A,(!Q.__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),O(A.depthTexture,0);let K=Q.__webglTexture,Z=kt(A);if(A.depthTexture.format===Vs)lt(A)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,K,0);else if(A.depthTexture.format===Ks)lt(A)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function nt(I){let A=i.get(I),V=I.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==I.depthTexture){let Q=I.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),Q){let K=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,Q.removeEventListener("dispose",K)};Q.addEventListener("dispose",K),A.__depthDisposeCallback=K}A.__boundDepthTexture=Q}if(I.depthTexture&&!A.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");let Q=I.texture.mipmaps;Q&&Q.length>0?Y(A.__webglFramebuffer[0],I):Y(A.__webglFramebuffer,I)}else if(V){A.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(e.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[Q]),A.__webglDepthbuffer[Q]===void 0)A.__webglDepthbuffer[Q]=n.createRenderbuffer(),Ct(A.__webglDepthbuffer[Q],I,!1);else{let K=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=A.__webglDepthbuffer[Q];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,Z)}}else{let Q=I.texture.mipmaps;if(Q&&Q.length>0?e.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=n.createRenderbuffer(),Ct(A.__webglDepthbuffer,I,!1);else{let K=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=A.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,Z)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function F(I,A,V){let Q=i.get(I);A!==void 0&&ut(Q.__webglFramebuffer,I,I.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),V!==void 0&&nt(I)}function R(I){let A=I.texture,V=i.get(I),Q=i.get(A);I.addEventListener("dispose",T);let K=I.textures,Z=I.isWebGLCubeRenderTarget===!0,_t=K.length>1;if(_t||(Q.__webglTexture===void 0&&(Q.__webglTexture=n.createTexture()),Q.__version=A.version,a.memory.textures++),Z){V.__webglFramebuffer=[];for(let dt=0;dt<6;dt++)if(A.mipmaps&&A.mipmaps.length>0){V.__webglFramebuffer[dt]=[];for(let Tt=0;Tt<A.mipmaps.length;Tt++)V.__webglFramebuffer[dt][Tt]=n.createFramebuffer()}else V.__webglFramebuffer[dt]=n.createFramebuffer()}else{if(A.mipmaps&&A.mipmaps.length>0){V.__webglFramebuffer=[];for(let dt=0;dt<A.mipmaps.length;dt++)V.__webglFramebuffer[dt]=n.createFramebuffer()}else V.__webglFramebuffer=n.createFramebuffer();if(_t)for(let dt=0,Tt=K.length;dt<Tt;dt++){let Pt=i.get(K[dt]);Pt.__webglTexture===void 0&&(Pt.__webglTexture=n.createTexture(),a.memory.textures++)}if(I.samples>0&&lt(I)===!1){V.__webglMultisampledFramebuffer=n.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let dt=0;dt<K.length;dt++){let Tt=K[dt];V.__webglColorRenderbuffer[dt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,V.__webglColorRenderbuffer[dt]);let Pt=r.convert(Tt.format,Tt.colorSpace),pt=r.convert(Tt.type),wt=b(Tt.internalFormat,Pt,pt,Tt.colorSpace,I.isXRRenderTarget===!0),Nt=kt(I);n.renderbufferStorageMultisample(n.RENDERBUFFER,Nt,wt,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.RENDERBUFFER,V.__webglColorRenderbuffer[dt])}n.bindRenderbuffer(n.RENDERBUFFER,null),I.depthBuffer&&(V.__webglDepthRenderbuffer=n.createRenderbuffer(),Ct(V.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){e.bindTexture(n.TEXTURE_CUBE_MAP,Q.__webglTexture),j(n.TEXTURE_CUBE_MAP,A);for(let dt=0;dt<6;dt++)if(A.mipmaps&&A.mipmaps.length>0)for(let Tt=0;Tt<A.mipmaps.length;Tt++)ut(V.__webglFramebuffer[dt][Tt],I,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Tt);else ut(V.__webglFramebuffer[dt],I,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0);p(A)&&g(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let dt=0,Tt=K.length;dt<Tt;dt++){let Pt=K[dt],pt=i.get(Pt),wt=n.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(wt=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(wt,pt.__webglTexture),j(wt,Pt),ut(V.__webglFramebuffer,I,Pt,n.COLOR_ATTACHMENT0+dt,wt,0),p(Pt)&&g(wt)}e.unbindTexture()}else{let dt=n.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(dt=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(dt,Q.__webglTexture),j(dt,A),A.mipmaps&&A.mipmaps.length>0)for(let Tt=0;Tt<A.mipmaps.length;Tt++)ut(V.__webglFramebuffer[Tt],I,A,n.COLOR_ATTACHMENT0,dt,Tt);else ut(V.__webglFramebuffer,I,A,n.COLOR_ATTACHMENT0,dt,0);p(A)&&g(dt),e.unbindTexture()}I.depthBuffer&&nt(I)}function st(I){let A=I.textures;for(let V=0,Q=A.length;V<Q;V++){let K=A[V];if(p(K)){let Z=_(I),_t=i.get(K).__webglTexture;e.bindTexture(Z,_t),g(Z),e.unbindTexture()}}}let ot=[],ft=[];function ht(I){if(I.samples>0){if(lt(I)===!1){let A=I.textures,V=I.width,Q=I.height,K=n.COLOR_BUFFER_BIT,Z=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,_t=i.get(I),dt=A.length>1;if(dt)for(let Pt=0;Pt<A.length;Pt++)e.bindFramebuffer(n.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,_t.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer);let Tt=I.texture.mipmaps;Tt&&Tt.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let Pt=0;Pt<A.length;Pt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(K|=n.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(K|=n.STENCIL_BUFFER_BIT)),dt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,_t.__webglColorRenderbuffer[Pt]);let pt=i.get(A[Pt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,pt,0)}n.blitFramebuffer(0,0,V,Q,0,0,V,Q,K,n.NEAREST),h===!0&&(ot.length=0,ft.length=0,ot.push(n.COLOR_ATTACHMENT0+Pt),I.depthBuffer&&I.resolveDepthBuffer===!1&&(ot.push(Z),ft.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,ft)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ot))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),dt)for(let Pt=0;Pt<A.length;Pt++){e.bindFramebuffer(n.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.RENDERBUFFER,_t.__webglColorRenderbuffer[Pt]);let pt=i.get(A[Pt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,_t.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Pt,n.TEXTURE_2D,pt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&h){let A=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[A])}}}function kt(I){return Math.min(s.maxSamples,I.samples)}function lt(I){let A=i.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function St(I){let A=a.render.frame;l.get(I)!==A&&(l.set(I,A),I.update())}function Qt(I,A){let V=I.colorSpace,Q=I.format,K=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||V!==ts&&V!==Fn&&(ce.getTransfer(V)===me?(Q!==an||K!==Jn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),A}function se(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=L,this.resetTextureUnits=P,this.setTexture2D=O,this.setTexture2DArray=N,this.setTexture3D=H,this.setTextureCube=k,this.rebindTextures=F,this.setupRenderTarget=R,this.updateRenderTargetMipmap=st,this.updateMultisampleRenderTarget=ht,this.setupDepthRenderbuffer=nt,this.setupFrameBufferTexture=ut,this.useMultisampledRTT=lt}function By(n,t){function e(i,s=Fn){let r,a=ce.getTransfer(s);if(i===Jn)return n.UNSIGNED_BYTE;if(i===Wa)return n.UNSIGNED_SHORT_4_4_4_4;if(i===qa)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Wl)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===ql)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Gl)return n.BYTE;if(i===Hl)return n.SHORT;if(i===Js)return n.UNSIGNED_SHORT;if(i===Ha)return n.INT;if(i===Oi)return n.UNSIGNED_INT;if(i===Zn)return n.FLOAT;if(i===Zs)return n.HALF_FLOAT;if(i===Xl)return n.ALPHA;if(i===Yl)return n.RGB;if(i===an)return n.RGBA;if(i===Vs)return n.DEPTH_COMPONENT;if(i===Ks)return n.DEPTH_STENCIL;if(i===Jl)return n.RED;if(i===Xa)return n.RED_INTEGER;if(i===Zl)return n.RG;if(i===Ya)return n.RG_INTEGER;if(i===Ja)return n.RGBA_INTEGER;if(i===jr||i===Qr||i===to||i===eo)if(a===me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===jr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Qr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===to)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===eo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===jr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Qr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===to)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===eo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Za||i===$a||i===Ka||i===ja)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Za)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===$a)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ka)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ja)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Qa||i===tc||i===ec)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Qa||i===tc)return a===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ec)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===nc||i===ic||i===sc||i===rc||i===oc||i===ac||i===cc||i===lc||i===hc||i===uc||i===fc||i===dc||i===pc||i===mc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===nc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ic)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===sc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===rc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===oc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ac)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===cc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===lc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===hc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===uc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===fc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===dc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===pc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===mc)return a===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===gc||i===xc||i===yc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===gc)return a===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===xc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===yc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===vc||i===_c||i===bc||i===Mc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===vc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===_c)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===bc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Mc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===$s?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var zy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Vy=`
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

}`,gh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Vr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Ke({vertexShader:zy,fragmentShader:Vy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Oe(new di(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xh=class extends ui{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",h=1,c=null,l=null,u=null,f=null,d=null,m=null,x=typeof XRWebGLBinding<"u",p=new gh,g={},_=e.getContextAttributes(),b=null,M=null,v=[],y=[],T=new Gt,E=null,w=new Ye;w.viewport=new Ce;let S=new Ye;S.viewport=new Ce;let C=[w,S],P=new Da,L=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let it=v[J];return it===void 0&&(it=new qs,v[J]=it),it.getTargetRaySpace()},this.getControllerGrip=function(J){let it=v[J];return it===void 0&&(it=new qs,v[J]=it),it.getGripSpace()},this.getHand=function(J){let it=v[J];return it===void 0&&(it=new qs,v[J]=it),it.getHandSpace()};function O(J){let it=y.indexOf(J.inputSource);if(it===-1)return;let ut=v[it];ut!==void 0&&(ut.update(J.inputSource,J.frame,c||a),ut.dispatchEvent({type:J.type,data:J.inputSource}))}function N(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",N),s.removeEventListener("inputsourceschange",H);for(let J=0;J<v.length;J++){let it=y[J];it!==null&&(y[J]=null,v[J].disconnect(it))}L=null,U=null,p.reset();for(let J in g)delete g[J];t.setRenderTarget(b),d=null,f=null,u=null,s=null,M=null,vt.stop(),i.isPresenting=!1,t.setPixelRatio(E),t.setSize(T.width,T.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(b=t.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",N),s.addEventListener("inputsourceschange",H),_.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(T),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let ut=null,Ct=null,Y=null;_.depth&&(Y=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ut=_.stencil?Ks:Vs,Ct=_.stencil?$s:Oi);let nt={colorFormat:e.RGBA8,depthFormat:Y,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(nt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),M=new qn(f.textureWidth,f.textureHeight,{format:an,type:Jn,depthTexture:new zr(f.textureWidth,f.textureHeight,Ct,void 0,void 0,void 0,void 0,void 0,void 0,ut),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let ut={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,ut),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new qn(d.framebufferWidth,d.framebufferHeight,{format:an,type:Jn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(h),c=null,a=await s.requestReferenceSpace(o),vt.setContext(s),vt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function H(J){for(let it=0;it<J.removed.length;it++){let ut=J.removed[it],Ct=y.indexOf(ut);Ct>=0&&(y[Ct]=null,v[Ct].disconnect(ut))}for(let it=0;it<J.added.length;it++){let ut=J.added[it],Ct=y.indexOf(ut);if(Ct===-1){for(let nt=0;nt<v.length;nt++)if(nt>=y.length){y.push(ut),Ct=nt;break}else if(y[nt]===null){y[nt]=ut,Ct=nt;break}if(Ct===-1)break}let Y=v[Ct];Y&&Y.connect(ut)}}let k=new G,z=new G;function X(J,it,ut){k.setFromMatrixPosition(it.matrixWorld),z.setFromMatrixPosition(ut.matrixWorld);let Ct=k.distanceTo(z),Y=it.projectionMatrix.elements,nt=ut.projectionMatrix.elements,F=Y[14]/(Y[10]-1),R=Y[14]/(Y[10]+1),st=(Y[9]+1)/Y[5],ot=(Y[9]-1)/Y[5],ft=(Y[8]-1)/Y[0],ht=(nt[8]+1)/nt[0],kt=F*ft,lt=F*ht,St=Ct/(-ft+ht),Qt=St*-ft;if(it.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(Qt),J.translateZ(St),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),Y[10]===-1)J.projectionMatrix.copy(it.projectionMatrix),J.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let se=F+St,I=R+St,A=kt-Qt,V=lt+(Ct-Qt),Q=st*R/I*se,K=ot*R/I*se;J.projectionMatrix.makePerspective(A,V,Q,K,se,I),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function rt(J,it){it===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(it.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let it=J.near,ut=J.far;p.texture!==null&&(p.depthNear>0&&(it=p.depthNear),p.depthFar>0&&(ut=p.depthFar)),P.near=S.near=w.near=it,P.far=S.far=w.far=ut,(L!==P.near||U!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),L=P.near,U=P.far),P.layers.mask=J.layers.mask|6,w.layers.mask=P.layers.mask&3,S.layers.mask=P.layers.mask&5;let Ct=J.parent,Y=P.cameras;rt(P,Ct);for(let nt=0;nt<Y.length;nt++)rt(Y[nt],Ct);Y.length===2?X(P,w,S):P.projectionMatrix.copy(w.projectionMatrix),j(J,P,Ct)};function j(J,it,ut){ut===null?J.matrix.copy(it.matrixWorld):(J.matrix.copy(ut.matrixWorld),J.matrix.invert(),J.matrix.multiply(it.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(it.projectionMatrix),J.projectionMatrixInverse.copy(it.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=ra*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(f===null&&d===null))return h},this.setFoveation=function(J){h=J,f!==null&&(f.fixedFoveation=J),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=J)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(P)},this.getCameraTexture=function(J){return g[J]};let at=null;function yt(J,it){if(l=it.getViewerPose(c||a),m=it,l!==null){let ut=l.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let Ct=!1;ut.length!==P.cameras.length&&(P.cameras.length=0,Ct=!0);for(let R=0;R<ut.length;R++){let st=ut[R],ot=null;if(d!==null)ot=d.getViewport(st);else{let ht=u.getViewSubImage(f,st);ot=ht.viewport,R===0&&(t.setRenderTargetTextures(M,ht.colorTexture,ht.depthStencilTexture),t.setRenderTarget(M))}let ft=C[R];ft===void 0&&(ft=new Ye,ft.layers.enable(R),ft.viewport=new Ce,C[R]=ft),ft.matrix.fromArray(st.transform.matrix),ft.matrix.decompose(ft.position,ft.quaternion,ft.scale),ft.projectionMatrix.fromArray(st.projectionMatrix),ft.projectionMatrixInverse.copy(ft.projectionMatrix).invert(),ft.viewport.set(ot.x,ot.y,ot.width,ot.height),R===0&&(P.matrix.copy(ft.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Ct===!0&&P.cameras.push(ft)}let Y=s.enabledFeatures;if(Y&&Y.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let R=u.getDepthInformation(ut[0]);R&&R.isValid&&R.texture&&p.init(R,s.renderState)}if(Y&&Y.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let R=0;R<ut.length;R++){let st=ut[R].camera;if(st){let ot=g[st];ot||(ot=new Vr,g[st]=ot);let ft=u.getCameraImage(st);ot.sourceTexture=ft}}}}for(let ut=0;ut<v.length;ut++){let Ct=y[ut],Y=v[ut];Ct!==null&&Y!==void 0&&Y.update(Ct,it,c||a)}at&&at(J,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),m=null}let vt=new Pd;vt.setAnimationLoop(yt),this.setAnimationLoop=function(J){at=J},this.dispose=function(){}}},ls=new on,Gy=new Ee;function Hy(n,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function i(p,g){g.color.getRGB(p.fogColor.value,Ql(n)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,_,b,M){g.isMeshBasicMaterial||g.isMeshLambertMaterial?r(p,g):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),l(p,g)):g.isMeshStandardMaterial?(r(p,g),f(p,g),g.isMeshPhysicalMaterial&&d(p,g,M)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),x(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?h(p,g,_,b):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===je&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===je&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let _=t.get(g),b=_.envMap,M=_.envMapRotation;b&&(p.envMap.value=b,ls.copy(M),ls.x*=-1,ls.y*=-1,ls.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(ls.y*=-1,ls.z*=-1),p.envMapRotation.value.setFromMatrix4(Gy.makeRotationFromEuler(ls)),p.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function h(p,g,_,b){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*_,p.scale.value=b*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function l(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function f(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function d(p,g,_){p.ior.value=g.ior,g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===je&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=_.texture,p.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function x(p,g){let _=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(_.matrixWorld),p.nearDistance.value=_.shadow.camera.near,p.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Wy(n,t,e,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function h(_,b){let M=b.program;i.uniformBlockBinding(_,M)}function c(_,b){let M=s[_.id];M===void 0&&(m(_),M=l(_),s[_.id]=M,_.addEventListener("dispose",p));let v=b.program;i.updateUBOMapping(_,v);let y=t.render.frame;r[_.id]!==y&&(f(_),r[_.id]=y)}function l(_){let b=u();_.__bindingPointIndex=b;let M=n.createBuffer(),v=_.__size,y=_.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,v,y),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,b,M),M}function u(){for(let _=0;_<o;_++)if(a.indexOf(_)===-1)return a.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){let b=s[_.id],M=_.uniforms,v=_.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let y=0,T=M.length;y<T;y++){let E=Array.isArray(M[y])?M[y]:[M[y]];for(let w=0,S=E.length;w<S;w++){let C=E[w];if(d(C,y,w,v)===!0){let P=C.__offset,L=Array.isArray(C.value)?C.value:[C.value],U=0;for(let O=0;O<L.length;O++){let N=L[O],H=x(N);typeof N=="number"||typeof N=="boolean"?(C.__data[0]=N,n.bufferSubData(n.UNIFORM_BUFFER,P+U,C.__data)):N.isMatrix3?(C.__data[0]=N.elements[0],C.__data[1]=N.elements[1],C.__data[2]=N.elements[2],C.__data[3]=0,C.__data[4]=N.elements[3],C.__data[5]=N.elements[4],C.__data[6]=N.elements[5],C.__data[7]=0,C.__data[8]=N.elements[6],C.__data[9]=N.elements[7],C.__data[10]=N.elements[8],C.__data[11]=0):(N.toArray(C.__data,U),U+=H.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,P,C.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(_,b,M,v){let y=_.value,T=b+"_"+M;if(v[T]===void 0)return typeof y=="number"||typeof y=="boolean"?v[T]=y:v[T]=y.clone(),!0;{let E=v[T];if(typeof y=="number"||typeof y=="boolean"){if(E!==y)return v[T]=y,!0}else if(E.equals(y)===!1)return E.copy(y),!0}return!1}function m(_){let b=_.uniforms,M=0,v=16;for(let T=0,E=b.length;T<E;T++){let w=Array.isArray(b[T])?b[T]:[b[T]];for(let S=0,C=w.length;S<C;S++){let P=w[S],L=Array.isArray(P.value)?P.value:[P.value];for(let U=0,O=L.length;U<O;U++){let N=L[U],H=x(N),k=M%v,z=k%H.boundary,X=k+z;M+=z,X!==0&&v-X<H.storage&&(M+=v-X),P.__data=new Float32Array(H.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=M,M+=H.storage}}}let y=M%v;return y>0&&(M+=v-y),_.__size=M,_.__cache={},this}function x(_){let b={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(b.boundary=4,b.storage=4):_.isVector2?(b.boundary=8,b.storage=8):_.isVector3||_.isColor?(b.boundary=16,b.storage=12):_.isVector4?(b.boundary=16,b.storage=16):_.isMatrix3?(b.boundary=48,b.storage=48):_.isMatrix4?(b.boundary=64,b.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),b}function p(_){let b=_.target;b.removeEventListener("dispose",p);let M=a.indexOf(b.__bindingPointIndex);a.splice(M,1),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function g(){for(let _ in s)n.deleteBuffer(s[_]);a=[],s={},r={}}return{bind:h,update:c,dispose:g}}var Ac=class{constructor(t={}){let{canvas:e=id(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:c=!1,powerPreference:l="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;let m=new Uint32Array(4),x=new Int32Array(4),p=null,g=null,_=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=mi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,v=!1;this._outputColorSpace=mn;let y=0,T=0,E=null,w=-1,S=null,C=new Ce,P=new Ce,L=null,U=new ue(0),O=0,N=e.width,H=e.height,k=1,z=null,X=null,rt=new Ce(0,0,N,H),j=new Ce(0,0,N,H),at=!1,yt=new Br,vt=!1,J=!1,it=new Ee,ut=new G,Ct=new Ce,Y={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},nt=!1;function F(){return E===null?k:1}let R=i;function st(D,W){return e.getContext(D,W)}try{let D={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:h,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",Mt,!1),e.addEventListener("webglcontextrestored",Ut,!1),e.addEventListener("webglcontextcreationerror",mt,!1),R===null){let W="webgl2";if(R=st(W,D),R===null)throw st(W)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(D){throw console.error("THREE.WebGLRenderer: "+D.message),D}let ot,ft,ht,kt,lt,St,Qt,se,I,A,V,Q,K,Z,_t,dt,Tt,Pt,pt,wt,Nt,Rt,bt,Wt;function B(){ot=new cx(R),ot.init(),Rt=new By(R,ot),ft=new ex(R,ot,t,Rt),ht=new Fy(R,ot),ft.reversedDepthBuffer&&f&&ht.buffers.depth.setReversed(!0),kt=new ux(R),lt=new wy,St=new ky(R,ot,ht,lt,ft,Rt,kt),Qt=new ix(M),se=new ax(M),I=new xm(R),bt=new Q1(R,I),A=new lx(R,I,kt,bt),V=new dx(R,A,I,kt),pt=new fx(R,ft,St),dt=new nx(lt),Q=new Sy(M,Qt,se,ot,ft,bt,dt),K=new Hy(M,lt),Z=new Ty,_t=new Dy(ot),Pt=new j1(M,Qt,se,ht,V,d,h),Tt=new Uy(M,V,ft),Wt=new Wy(R,kt,ft,ht),wt=new tx(R,ot,kt),Nt=new hx(R,ot,kt),kt.programs=Q.programs,M.capabilities=ft,M.extensions=ot,M.properties=lt,M.renderLists=Z,M.shadowMap=Tt,M.state=ht,M.info=kt}B();let xt=new xh(M,R);this.xr=xt,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let D=ot.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=ot.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(D){D!==void 0&&(k=D,this.setSize(N,H,!1))},this.getSize=function(D){return D.set(N,H)},this.setSize=function(D,W,tt=!0){if(xt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=D,H=W,e.width=Math.floor(D*k),e.height=Math.floor(W*k),tt===!0&&(e.style.width=D+"px",e.style.height=W+"px"),this.setViewport(0,0,D,W)},this.getDrawingBufferSize=function(D){return D.set(N*k,H*k).floor()},this.setDrawingBufferSize=function(D,W,tt){N=D,H=W,k=tt,e.width=Math.floor(D*tt),e.height=Math.floor(W*tt),this.setViewport(0,0,D,W)},this.getCurrentViewport=function(D){return D.copy(C)},this.getViewport=function(D){return D.copy(rt)},this.setViewport=function(D,W,tt,et){D.isVector4?rt.set(D.x,D.y,D.z,D.w):rt.set(D,W,tt,et),ht.viewport(C.copy(rt).multiplyScalar(k).round())},this.getScissor=function(D){return D.copy(j)},this.setScissor=function(D,W,tt,et){D.isVector4?j.set(D.x,D.y,D.z,D.w):j.set(D,W,tt,et),ht.scissor(P.copy(j).multiplyScalar(k).round())},this.getScissorTest=function(){return at},this.setScissorTest=function(D){ht.setScissorTest(at=D)},this.setOpaqueSort=function(D){z=D},this.setTransparentSort=function(D){X=D},this.getClearColor=function(D){return D.copy(Pt.getClearColor())},this.setClearColor=function(){Pt.setClearColor(...arguments)},this.getClearAlpha=function(){return Pt.getClearAlpha()},this.setClearAlpha=function(){Pt.setClearAlpha(...arguments)},this.clear=function(D=!0,W=!0,tt=!0){let et=0;if(D){let q=!1;if(E!==null){let gt=E.texture.format;q=gt===Ja||gt===Ya||gt===Xa}if(q){let gt=E.texture.type,At=gt===Jn||gt===Oi||gt===Js||gt===$s||gt===Wa||gt===qa,Ot=Pt.getClearColor(),Dt=Pt.getClearAlpha(),Jt=Ot.r,$t=Ot.g,Ht=Ot.b;At?(m[0]=Jt,m[1]=$t,m[2]=Ht,m[3]=Dt,R.clearBufferuiv(R.COLOR,0,m)):(x[0]=Jt,x[1]=$t,x[2]=Ht,x[3]=Dt,R.clearBufferiv(R.COLOR,0,x))}else et|=R.COLOR_BUFFER_BIT}W&&(et|=R.DEPTH_BUFFER_BIT),tt&&(et|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(et)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Mt,!1),e.removeEventListener("webglcontextrestored",Ut,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),Pt.dispose(),Z.dispose(),_t.dispose(),lt.dispose(),Qt.dispose(),se.dispose(),V.dispose(),bt.dispose(),Wt.dispose(),Q.dispose(),xt.dispose(),xt.removeEventListener("sessionstart",Bn),xt.removeEventListener("sessionend",Nh),Fi.stop()};function Mt(D){D.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),v=!0}function Ut(){console.log("THREE.WebGLRenderer: Context Restored."),v=!1;let D=kt.autoReset,W=Tt.enabled,tt=Tt.autoUpdate,et=Tt.needsUpdate,q=Tt.type;B(),kt.autoReset=D,Tt.enabled=W,Tt.autoUpdate=tt,Tt.needsUpdate=et,Tt.type=q}function mt(D){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function ct(D){let W=D.target;W.removeEventListener("dispose",ct),Ft(W)}function Ft(D){jt(D),lt.remove(D)}function jt(D){let W=lt.get(D).programs;W!==void 0&&(W.forEach(function(tt){Q.releaseProgram(tt)}),D.isShaderMaterial&&Q.releaseShaderCache(D))}this.renderBufferDirect=function(D,W,tt,et,q,gt){W===null&&(W=Y);let At=q.isMesh&&q.matrixWorld.determinant()<0,Ot=gp(D,W,tt,et,q);ht.setMaterial(et,At);let Dt=tt.index,Jt=1;if(et.wireframe===!0){if(Dt=A.getWireframeAttribute(tt),Dt===void 0)return;Jt=2}let $t=tt.drawRange,Ht=tt.attributes.position,re=$t.start*Jt,ge=($t.start+$t.count)*Jt;gt!==null&&(re=Math.max(re,gt.start*Jt),ge=Math.min(ge,(gt.start+gt.count)*Jt)),Dt!==null?(re=Math.max(re,0),ge=Math.min(ge,Dt.count)):Ht!=null&&(re=Math.max(re,0),ge=Math.min(ge,Ht.count));let Ae=ge-re;if(Ae<0||Ae===1/0)return;bt.setup(q,et,Ot,tt,Dt);let _e,xe=wt;if(Dt!==null&&(_e=I.get(Dt),xe=Nt,xe.setIndex(_e)),q.isMesh)et.wireframe===!0?(ht.setLineWidth(et.wireframeLinewidth*F()),xe.setMode(R.LINES)):xe.setMode(R.TRIANGLES);else if(q.isLine){let qt=et.linewidth;qt===void 0&&(qt=1),ht.setLineWidth(qt*F()),q.isLineSegments?xe.setMode(R.LINES):q.isLineLoop?xe.setMode(R.LINE_LOOP):xe.setMode(R.LINE_STRIP)}else q.isPoints?xe.setMode(R.POINTS):q.isSprite&&xe.setMode(R.TRIANGLES);if(q.isBatchedMesh)if(q._multiDrawInstances!==null)Hs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),xe.renderMultiDrawInstances(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount,q._multiDrawInstances);else if(ot.get("WEBGL_multi_draw"))xe.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let qt=q._multiDrawStarts,Se=q._multiDrawCounts,le=q._multiDrawCount,ln=Dt?I.get(Dt).bytesPerElement:1,gs=lt.get(et).currentProgram.getUniforms();for(let hn=0;hn<le;hn++)gs.setValue(R,"_gl_DrawID",hn),xe.render(qt[hn]/ln,Se[hn])}else if(q.isInstancedMesh)xe.renderInstances(re,Ae,q.count);else if(tt.isInstancedBufferGeometry){let qt=tt._maxInstanceCount!==void 0?tt._maxInstanceCount:1/0,Se=Math.min(tt.instanceCount,qt);xe.renderInstances(re,Ae,Se)}else xe.render(re,Ae)};function ve(D,W,tt){D.transparent===!0&&D.side===An&&D.forceSinglePass===!1?(D.side=je,D.needsUpdate=!0,po(D,W,tt),D.side=hi,D.needsUpdate=!0,po(D,W,tt),D.side=An):po(D,W,tt)}this.compile=function(D,W,tt=null){tt===null&&(tt=D),g=_t.get(tt),g.init(W),b.push(g),tt.traverseVisible(function(q){q.isLight&&q.layers.test(W.layers)&&(g.pushLight(q),q.castShadow&&g.pushShadow(q))}),D!==tt&&D.traverseVisible(function(q){q.isLight&&q.layers.test(W.layers)&&(g.pushLight(q),q.castShadow&&g.pushShadow(q))}),g.setupLights();let et=new Set;return D.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let gt=q.material;if(gt)if(Array.isArray(gt))for(let At=0;At<gt.length;At++){let Ot=gt[At];ve(Ot,tt,q),et.add(Ot)}else ve(gt,tt,q),et.add(gt)}),g=b.pop(),et},this.compileAsync=function(D,W,tt=null){let et=this.compile(D,W,tt);return new Promise(q=>{function gt(){if(et.forEach(function(At){lt.get(At).currentProgram.isReady()&&et.delete(At)}),et.size===0){q(D);return}setTimeout(gt,10)}ot.get("KHR_parallel_shader_compile")!==null?gt():setTimeout(gt,10)})};let pe=null;function jn(D){pe&&pe(D)}function Bn(){Fi.stop()}function Nh(){Fi.start()}let Fi=new Pd;Fi.setAnimationLoop(jn),typeof self<"u"&&Fi.setContext(self),this.setAnimationLoop=function(D){pe=D,xt.setAnimationLoop(D),D===null?Fi.stop():Fi.start()},xt.addEventListener("sessionstart",Bn),xt.addEventListener("sessionend",Nh),this.render=function(D,W){if(W!==void 0&&W.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(v===!0)return;if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),W.parent===null&&W.matrixWorldAutoUpdate===!0&&W.updateMatrixWorld(),xt.enabled===!0&&xt.isPresenting===!0&&(xt.cameraAutoUpdate===!0&&xt.updateCamera(W),W=xt.getCamera()),D.isScene===!0&&D.onBeforeRender(M,D,W,E),g=_t.get(D,b.length),g.init(W),b.push(g),it.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),yt.setFromProjectionMatrix(it,On,W.reversedDepth),J=this.localClippingEnabled,vt=dt.init(this.clippingPlanes,J),p=Z.get(D,_.length),p.init(),_.push(p),xt.enabled===!0&&xt.isPresenting===!0){let gt=M.xr.getDepthSensingMesh();gt!==null&&Nc(gt,W,-1/0,M.sortObjects)}Nc(D,W,0,M.sortObjects),p.finish(),M.sortObjects===!0&&p.sort(z,X),nt=xt.enabled===!1||xt.isPresenting===!1||xt.hasDepthSensing()===!1,nt&&Pt.addToRenderList(p,D),this.info.render.frame++,vt===!0&&dt.beginShadows();let tt=g.state.shadowsArray;Tt.render(tt,D,W),vt===!0&&dt.endShadows(),this.info.autoReset===!0&&this.info.reset();let et=p.opaque,q=p.transmissive;if(g.setupLights(),W.isArrayCamera){let gt=W.cameras;if(q.length>0)for(let At=0,Ot=gt.length;At<Ot;At++){let Dt=gt[At];Oh(et,q,D,Dt)}nt&&Pt.render(D);for(let At=0,Ot=gt.length;At<Ot;At++){let Dt=gt[At];Uh(p,D,Dt,Dt.viewport)}}else q.length>0&&Oh(et,q,D,W),nt&&Pt.render(D),Uh(p,D,W);E!==null&&T===0&&(St.updateMultisampleRenderTarget(E),St.updateRenderTargetMipmap(E)),D.isScene===!0&&D.onAfterRender(M,D,W),bt.resetDefaultState(),w=-1,S=null,b.pop(),b.length>0?(g=b[b.length-1],vt===!0&&dt.setGlobalState(M.clippingPlanes,g.state.camera)):g=null,_.pop(),_.length>0?p=_[_.length-1]:p=null};function Nc(D,W,tt,et){if(D.visible===!1)return;if(D.layers.test(W.layers)){if(D.isGroup)tt=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(W);else if(D.isLight)g.pushLight(D),D.castShadow&&g.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||yt.intersectsSprite(D)){et&&Ct.setFromMatrixPosition(D.matrixWorld).applyMatrix4(it);let At=V.update(D),Ot=D.material;Ot.visible&&p.push(D,At,Ot,tt,Ct.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||yt.intersectsObject(D))){let At=V.update(D),Ot=D.material;if(et&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),Ct.copy(D.boundingSphere.center)):(At.boundingSphere===null&&At.computeBoundingSphere(),Ct.copy(At.boundingSphere.center)),Ct.applyMatrix4(D.matrixWorld).applyMatrix4(it)),Array.isArray(Ot)){let Dt=At.groups;for(let Jt=0,$t=Dt.length;Jt<$t;Jt++){let Ht=Dt[Jt],re=Ot[Ht.materialIndex];re&&re.visible&&p.push(D,At,re,tt,Ct.z,Ht)}}else Ot.visible&&p.push(D,At,Ot,tt,Ct.z,null)}}let gt=D.children;for(let At=0,Ot=gt.length;At<Ot;At++)Nc(gt[At],W,tt,et)}function Uh(D,W,tt,et){let q=D.opaque,gt=D.transmissive,At=D.transparent;g.setupLightsView(tt),vt===!0&&dt.setGlobalState(M.clippingPlanes,tt),et&&ht.viewport(C.copy(et)),q.length>0&&fo(q,W,tt),gt.length>0&&fo(gt,W,tt),At.length>0&&fo(At,W,tt),ht.buffers.depth.setTest(!0),ht.buffers.depth.setMask(!0),ht.buffers.color.setMask(!0),ht.setPolygonOffset(!1)}function Oh(D,W,tt,et){if((tt.isScene===!0?tt.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[et.id]===void 0&&(g.state.transmissionRenderTarget[et.id]=new qn(1,1,{generateMipmaps:!0,type:ot.has("EXT_color_buffer_half_float")||ot.has("EXT_color_buffer_float")?Zs:Jn,minFilter:Yn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ce.workingColorSpace}));let gt=g.state.transmissionRenderTarget[et.id],At=et.viewport||C;gt.setSize(At.z*M.transmissionResolutionScale,At.w*M.transmissionResolutionScale);let Ot=M.getRenderTarget(),Dt=M.getActiveCubeFace(),Jt=M.getActiveMipmapLevel();M.setRenderTarget(gt),M.getClearColor(U),O=M.getClearAlpha(),O<1&&M.setClearColor(16777215,.5),M.clear(),nt&&Pt.render(tt);let $t=M.toneMapping;M.toneMapping=mi;let Ht=et.viewport;if(et.viewport!==void 0&&(et.viewport=void 0),g.setupLightsView(et),vt===!0&&dt.setGlobalState(M.clippingPlanes,et),fo(D,tt,et),St.updateMultisampleRenderTarget(gt),St.updateRenderTargetMipmap(gt),ot.has("WEBGL_multisampled_render_to_texture")===!1){let re=!1;for(let ge=0,Ae=W.length;ge<Ae;ge++){let _e=W[ge],xe=_e.object,qt=_e.geometry,Se=_e.material,le=_e.group;if(Se.side===An&&xe.layers.test(et.layers)){let ln=Se.side;Se.side=je,Se.needsUpdate=!0,Fh(xe,tt,et,qt,Se,le),Se.side=ln,Se.needsUpdate=!0,re=!0}}re===!0&&(St.updateMultisampleRenderTarget(gt),St.updateRenderTargetMipmap(gt))}M.setRenderTarget(Ot,Dt,Jt),M.setClearColor(U,O),Ht!==void 0&&(et.viewport=Ht),M.toneMapping=$t}function fo(D,W,tt){let et=W.isScene===!0?W.overrideMaterial:null;for(let q=0,gt=D.length;q<gt;q++){let At=D[q],Ot=At.object,Dt=At.geometry,Jt=At.group,$t=At.material;$t.allowOverride===!0&&et!==null&&($t=et),Ot.layers.test(tt.layers)&&Fh(Ot,W,tt,Dt,$t,Jt)}}function Fh(D,W,tt,et,q,gt){D.onBeforeRender(M,W,tt,et,q,gt),D.modelViewMatrix.multiplyMatrices(tt.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),q.onBeforeRender(M,W,tt,et,D,gt),q.transparent===!0&&q.side===An&&q.forceSinglePass===!1?(q.side=je,q.needsUpdate=!0,M.renderBufferDirect(tt,W,et,q,D,gt),q.side=hi,q.needsUpdate=!0,M.renderBufferDirect(tt,W,et,q,D,gt),q.side=An):M.renderBufferDirect(tt,W,et,q,D,gt),D.onAfterRender(M,W,tt,et,q,gt)}function po(D,W,tt){W.isScene!==!0&&(W=Y);let et=lt.get(D),q=g.state.lights,gt=g.state.shadowsArray,At=q.state.version,Ot=Q.getParameters(D,q.state,gt,W,tt),Dt=Q.getProgramCacheKey(Ot),Jt=et.programs;et.environment=D.isMeshStandardMaterial?W.environment:null,et.fog=W.fog,et.envMap=(D.isMeshStandardMaterial?se:Qt).get(D.envMap||et.environment),et.envMapRotation=et.environment!==null&&D.envMap===null?W.environmentRotation:D.envMapRotation,Jt===void 0&&(D.addEventListener("dispose",ct),Jt=new Map,et.programs=Jt);let $t=Jt.get(Dt);if($t!==void 0){if(et.currentProgram===$t&&et.lightsStateVersion===At)return Bh(D,Ot),$t}else Ot.uniforms=Q.getUniforms(D),D.onBeforeCompile(Ot,M),$t=Q.acquireProgram(Ot,Dt),Jt.set(Dt,$t),et.uniforms=Ot.uniforms;let Ht=et.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(Ht.clippingPlanes=dt.uniform),Bh(D,Ot),et.needsLights=yp(D),et.lightsStateVersion=At,et.needsLights&&(Ht.ambientLightColor.value=q.state.ambient,Ht.lightProbe.value=q.state.probe,Ht.directionalLights.value=q.state.directional,Ht.directionalLightShadows.value=q.state.directionalShadow,Ht.spotLights.value=q.state.spot,Ht.spotLightShadows.value=q.state.spotShadow,Ht.rectAreaLights.value=q.state.rectArea,Ht.ltc_1.value=q.state.rectAreaLTC1,Ht.ltc_2.value=q.state.rectAreaLTC2,Ht.pointLights.value=q.state.point,Ht.pointLightShadows.value=q.state.pointShadow,Ht.hemisphereLights.value=q.state.hemi,Ht.directionalShadowMap.value=q.state.directionalShadowMap,Ht.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Ht.spotShadowMap.value=q.state.spotShadowMap,Ht.spotLightMatrix.value=q.state.spotLightMatrix,Ht.spotLightMap.value=q.state.spotLightMap,Ht.pointShadowMap.value=q.state.pointShadowMap,Ht.pointShadowMatrix.value=q.state.pointShadowMatrix),et.currentProgram=$t,et.uniformsList=null,$t}function kh(D){if(D.uniformsList===null){let W=D.currentProgram.getUniforms();D.uniformsList=tr.seqWithValue(W.seq,D.uniforms)}return D.uniformsList}function Bh(D,W){let tt=lt.get(D);tt.outputColorSpace=W.outputColorSpace,tt.batching=W.batching,tt.batchingColor=W.batchingColor,tt.instancing=W.instancing,tt.instancingColor=W.instancingColor,tt.instancingMorph=W.instancingMorph,tt.skinning=W.skinning,tt.morphTargets=W.morphTargets,tt.morphNormals=W.morphNormals,tt.morphColors=W.morphColors,tt.morphTargetsCount=W.morphTargetsCount,tt.numClippingPlanes=W.numClippingPlanes,tt.numIntersection=W.numClipIntersection,tt.vertexAlphas=W.vertexAlphas,tt.vertexTangents=W.vertexTangents,tt.toneMapping=W.toneMapping}function gp(D,W,tt,et,q){W.isScene!==!0&&(W=Y),St.resetTextureUnits();let gt=W.fog,At=et.isMeshStandardMaterial?W.environment:null,Ot=E===null?M.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:ts,Dt=(et.isMeshStandardMaterial?se:Qt).get(et.envMap||At),Jt=et.vertexColors===!0&&!!tt.attributes.color&&tt.attributes.color.itemSize===4,$t=!!tt.attributes.tangent&&(!!et.normalMap||et.anisotropy>0),Ht=!!tt.morphAttributes.position,re=!!tt.morphAttributes.normal,ge=!!tt.morphAttributes.color,Ae=mi;et.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(Ae=M.toneMapping);let _e=tt.morphAttributes.position||tt.morphAttributes.normal||tt.morphAttributes.color,xe=_e!==void 0?_e.length:0,qt=lt.get(et),Se=g.state.lights;if(vt===!0&&(J===!0||D!==S)){let Ze=D===S&&et.id===w;dt.setState(et,D,Ze)}let le=!1;et.version===qt.__version?(qt.needsLights&&qt.lightsStateVersion!==Se.state.version||qt.outputColorSpace!==Ot||q.isBatchedMesh&&qt.batching===!1||!q.isBatchedMesh&&qt.batching===!0||q.isBatchedMesh&&qt.batchingColor===!0&&q.colorTexture===null||q.isBatchedMesh&&qt.batchingColor===!1&&q.colorTexture!==null||q.isInstancedMesh&&qt.instancing===!1||!q.isInstancedMesh&&qt.instancing===!0||q.isSkinnedMesh&&qt.skinning===!1||!q.isSkinnedMesh&&qt.skinning===!0||q.isInstancedMesh&&qt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&qt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&qt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&qt.instancingMorph===!1&&q.morphTexture!==null||qt.envMap!==Dt||et.fog===!0&&qt.fog!==gt||qt.numClippingPlanes!==void 0&&(qt.numClippingPlanes!==dt.numPlanes||qt.numIntersection!==dt.numIntersection)||qt.vertexAlphas!==Jt||qt.vertexTangents!==$t||qt.morphTargets!==Ht||qt.morphNormals!==re||qt.morphColors!==ge||qt.toneMapping!==Ae||qt.morphTargetsCount!==xe)&&(le=!0):(le=!0,qt.__version=et.version);let ln=qt.currentProgram;le===!0&&(ln=po(et,W,q));let gs=!1,hn=!1,nr=!1,we=ln.getUniforms(),_n=qt.uniforms;if(ht.useProgram(ln.program)&&(gs=!0,hn=!0,nr=!0),et.id!==w&&(w=et.id,hn=!0),gs||S!==D){ht.buffers.depth.getReversed()&&D.reversedDepth!==!0&&(D._reversedDepth=!0,D.updateProjectionMatrix()),we.setValue(R,"projectionMatrix",D.projectionMatrix),we.setValue(R,"viewMatrix",D.matrixWorldInverse);let Qe=we.map.cameraPosition;Qe!==void 0&&Qe.setValue(R,ut.setFromMatrixPosition(D.matrixWorld)),ft.logarithmicDepthBuffer&&we.setValue(R,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(et.isMeshPhongMaterial||et.isMeshToonMaterial||et.isMeshLambertMaterial||et.isMeshBasicMaterial||et.isMeshStandardMaterial||et.isShaderMaterial)&&we.setValue(R,"isOrthographic",D.isOrthographicCamera===!0),S!==D&&(S=D,hn=!0,nr=!0)}if(q.isSkinnedMesh){we.setOptional(R,q,"bindMatrix"),we.setOptional(R,q,"bindMatrixInverse");let Ze=q.skeleton;Ze&&(Ze.boneTexture===null&&Ze.computeBoneTexture(),we.setValue(R,"boneTexture",Ze.boneTexture,St))}q.isBatchedMesh&&(we.setOptional(R,q,"batchingTexture"),we.setValue(R,"batchingTexture",q._matricesTexture,St),we.setOptional(R,q,"batchingIdTexture"),we.setValue(R,"batchingIdTexture",q._indirectTexture,St),we.setOptional(R,q,"batchingColorTexture"),q._colorsTexture!==null&&we.setValue(R,"batchingColorTexture",q._colorsTexture,St));let bn=tt.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&pt.update(q,tt,ln),(hn||qt.receiveShadow!==q.receiveShadow)&&(qt.receiveShadow=q.receiveShadow,we.setValue(R,"receiveShadow",q.receiveShadow)),et.isMeshGouraudMaterial&&et.envMap!==null&&(_n.envMap.value=Dt,_n.flipEnvMap.value=Dt.isCubeTexture&&Dt.isRenderTargetTexture===!1?-1:1),et.isMeshStandardMaterial&&et.envMap===null&&W.environment!==null&&(_n.envMapIntensity.value=W.environmentIntensity),hn&&(we.setValue(R,"toneMappingExposure",M.toneMappingExposure),qt.needsLights&&xp(_n,nr),gt&&et.fog===!0&&K.refreshFogUniforms(_n,gt),K.refreshMaterialUniforms(_n,et,k,H,g.state.transmissionRenderTarget[D.id]),tr.upload(R,kh(qt),_n,St)),et.isShaderMaterial&&et.uniformsNeedUpdate===!0&&(tr.upload(R,kh(qt),_n,St),et.uniformsNeedUpdate=!1),et.isSpriteMaterial&&we.setValue(R,"center",q.center),we.setValue(R,"modelViewMatrix",q.modelViewMatrix),we.setValue(R,"normalMatrix",q.normalMatrix),we.setValue(R,"modelMatrix",q.matrixWorld),et.isShaderMaterial||et.isRawShaderMaterial){let Ze=et.uniformsGroups;for(let Qe=0,Uc=Ze.length;Qe<Uc;Qe++){let ki=Ze[Qe];Wt.update(ki,ln),Wt.bind(ki,ln)}}return ln}function xp(D,W){D.ambientLightColor.needsUpdate=W,D.lightProbe.needsUpdate=W,D.directionalLights.needsUpdate=W,D.directionalLightShadows.needsUpdate=W,D.pointLights.needsUpdate=W,D.pointLightShadows.needsUpdate=W,D.spotLights.needsUpdate=W,D.spotLightShadows.needsUpdate=W,D.rectAreaLights.needsUpdate=W,D.hemisphereLights.needsUpdate=W}function yp(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return y},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(D,W,tt){let et=lt.get(D);et.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,et.__autoAllocateDepthBuffer===!1&&(et.__useRenderToTexture=!1),lt.get(D.texture).__webglTexture=W,lt.get(D.depthTexture).__webglTexture=et.__autoAllocateDepthBuffer?void 0:tt,et.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,W){let tt=lt.get(D);tt.__webglFramebuffer=W,tt.__useDefaultFramebuffer=W===void 0};let vp=R.createFramebuffer();this.setRenderTarget=function(D,W=0,tt=0){E=D,y=W,T=tt;let et=!0,q=null,gt=!1,At=!1;if(D){let Dt=lt.get(D);if(Dt.__useDefaultFramebuffer!==void 0)ht.bindFramebuffer(R.FRAMEBUFFER,null),et=!1;else if(Dt.__webglFramebuffer===void 0)St.setupRenderTarget(D);else if(Dt.__hasExternalTextures)St.rebindTextures(D,lt.get(D.texture).__webglTexture,lt.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){let Ht=D.depthTexture;if(Dt.__boundDepthTexture!==Ht){if(Ht!==null&&lt.has(Ht)&&(D.width!==Ht.image.width||D.height!==Ht.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");St.setupDepthRenderbuffer(D)}}let Jt=D.texture;(Jt.isData3DTexture||Jt.isDataArrayTexture||Jt.isCompressedArrayTexture)&&(At=!0);let $t=lt.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray($t[W])?q=$t[W][tt]:q=$t[W],gt=!0):D.samples>0&&St.useMultisampledRTT(D)===!1?q=lt.get(D).__webglMultisampledFramebuffer:Array.isArray($t)?q=$t[tt]:q=$t,C.copy(D.viewport),P.copy(D.scissor),L=D.scissorTest}else C.copy(rt).multiplyScalar(k).floor(),P.copy(j).multiplyScalar(k).floor(),L=at;if(tt!==0&&(q=vp),ht.bindFramebuffer(R.FRAMEBUFFER,q)&&et&&ht.drawBuffers(D,q),ht.viewport(C),ht.scissor(P),ht.setScissorTest(L),gt){let Dt=lt.get(D.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+W,Dt.__webglTexture,tt)}else if(At){let Dt=W;for(let Jt=0;Jt<D.textures.length;Jt++){let $t=lt.get(D.textures[Jt]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+Jt,$t.__webglTexture,tt,Dt)}}else if(D!==null&&tt!==0){let Dt=lt.get(D.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Dt.__webglTexture,tt)}w=-1},this.readRenderTargetPixels=function(D,W,tt,et,q,gt,At,Ot=0){if(!(D&&D.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Dt=lt.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&At!==void 0&&(Dt=Dt[At]),Dt){ht.bindFramebuffer(R.FRAMEBUFFER,Dt);try{let Jt=D.textures[Ot],$t=Jt.format,Ht=Jt.type;if(!ft.textureFormatReadable($t)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ft.textureTypeReadable(Ht)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}W>=0&&W<=D.width-et&&tt>=0&&tt<=D.height-q&&(D.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+Ot),R.readPixels(W,tt,et,q,Rt.convert($t),Rt.convert(Ht),gt))}finally{let Jt=E!==null?lt.get(E).__webglFramebuffer:null;ht.bindFramebuffer(R.FRAMEBUFFER,Jt)}}},this.readRenderTargetPixelsAsync=async function(D,W,tt,et,q,gt,At,Ot=0){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Dt=lt.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&At!==void 0&&(Dt=Dt[At]),Dt)if(W>=0&&W<=D.width-et&&tt>=0&&tt<=D.height-q){ht.bindFramebuffer(R.FRAMEBUFFER,Dt);let Jt=D.textures[Ot],$t=Jt.format,Ht=Jt.type;if(!ft.textureFormatReadable($t))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ft.textureTypeReadable(Ht))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let re=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,re),R.bufferData(R.PIXEL_PACK_BUFFER,gt.byteLength,R.STREAM_READ),D.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+Ot),R.readPixels(W,tt,et,q,Rt.convert($t),Rt.convert(Ht),0);let ge=E!==null?lt.get(E).__webglFramebuffer:null;ht.bindFramebuffer(R.FRAMEBUFFER,ge);let Ae=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await sd(R,Ae,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,re),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,gt),R.deleteBuffer(re),R.deleteSync(Ae),gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,W=null,tt=0){let et=Math.pow(2,-tt),q=Math.floor(D.image.width*et),gt=Math.floor(D.image.height*et),At=W!==null?W.x:0,Ot=W!==null?W.y:0;St.setTexture2D(D,0),R.copyTexSubImage2D(R.TEXTURE_2D,tt,0,0,At,Ot,q,gt),ht.unbindTexture()};let _p=R.createFramebuffer(),bp=R.createFramebuffer();this.copyTextureToTexture=function(D,W,tt=null,et=null,q=0,gt=null){gt===null&&(q!==0?(Hs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),gt=q,q=0):gt=0);let At,Ot,Dt,Jt,$t,Ht,re,ge,Ae,_e=D.isCompressedTexture?D.mipmaps[gt]:D.image;if(tt!==null)At=tt.max.x-tt.min.x,Ot=tt.max.y-tt.min.y,Dt=tt.isBox3?tt.max.z-tt.min.z:1,Jt=tt.min.x,$t=tt.min.y,Ht=tt.isBox3?tt.min.z:0;else{let bn=Math.pow(2,-q);At=Math.floor(_e.width*bn),Ot=Math.floor(_e.height*bn),D.isDataArrayTexture?Dt=_e.depth:D.isData3DTexture?Dt=Math.floor(_e.depth*bn):Dt=1,Jt=0,$t=0,Ht=0}et!==null?(re=et.x,ge=et.y,Ae=et.z):(re=0,ge=0,Ae=0);let xe=Rt.convert(W.format),qt=Rt.convert(W.type),Se;W.isData3DTexture?(St.setTexture3D(W,0),Se=R.TEXTURE_3D):W.isDataArrayTexture||W.isCompressedArrayTexture?(St.setTexture2DArray(W,0),Se=R.TEXTURE_2D_ARRAY):(St.setTexture2D(W,0),Se=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,W.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,W.unpackAlignment);let le=R.getParameter(R.UNPACK_ROW_LENGTH),ln=R.getParameter(R.UNPACK_IMAGE_HEIGHT),gs=R.getParameter(R.UNPACK_SKIP_PIXELS),hn=R.getParameter(R.UNPACK_SKIP_ROWS),nr=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,_e.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,_e.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Jt),R.pixelStorei(R.UNPACK_SKIP_ROWS,$t),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Ht);let we=D.isDataArrayTexture||D.isData3DTexture,_n=W.isDataArrayTexture||W.isData3DTexture;if(D.isDepthTexture){let bn=lt.get(D),Ze=lt.get(W),Qe=lt.get(bn.__renderTarget),Uc=lt.get(Ze.__renderTarget);ht.bindFramebuffer(R.READ_FRAMEBUFFER,Qe.__webglFramebuffer),ht.bindFramebuffer(R.DRAW_FRAMEBUFFER,Uc.__webglFramebuffer);for(let ki=0;ki<Dt;ki++)we&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,lt.get(D).__webglTexture,q,Ht+ki),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,lt.get(W).__webglTexture,gt,Ae+ki)),R.blitFramebuffer(Jt,$t,At,Ot,re,ge,At,Ot,R.DEPTH_BUFFER_BIT,R.NEAREST);ht.bindFramebuffer(R.READ_FRAMEBUFFER,null),ht.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(q!==0||D.isRenderTargetTexture||lt.has(D)){let bn=lt.get(D),Ze=lt.get(W);ht.bindFramebuffer(R.READ_FRAMEBUFFER,_p),ht.bindFramebuffer(R.DRAW_FRAMEBUFFER,bp);for(let Qe=0;Qe<Dt;Qe++)we?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,bn.__webglTexture,q,Ht+Qe):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,bn.__webglTexture,q),_n?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Ze.__webglTexture,gt,Ae+Qe):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Ze.__webglTexture,gt),q!==0?R.blitFramebuffer(Jt,$t,At,Ot,re,ge,At,Ot,R.COLOR_BUFFER_BIT,R.NEAREST):_n?R.copyTexSubImage3D(Se,gt,re,ge,Ae+Qe,Jt,$t,At,Ot):R.copyTexSubImage2D(Se,gt,re,ge,Jt,$t,At,Ot);ht.bindFramebuffer(R.READ_FRAMEBUFFER,null),ht.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else _n?D.isDataTexture||D.isData3DTexture?R.texSubImage3D(Se,gt,re,ge,Ae,At,Ot,Dt,xe,qt,_e.data):W.isCompressedArrayTexture?R.compressedTexSubImage3D(Se,gt,re,ge,Ae,At,Ot,Dt,xe,_e.data):R.texSubImage3D(Se,gt,re,ge,Ae,At,Ot,Dt,xe,qt,_e):D.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,gt,re,ge,At,Ot,xe,qt,_e.data):D.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,gt,re,ge,_e.width,_e.height,xe,_e.data):R.texSubImage2D(R.TEXTURE_2D,gt,re,ge,At,Ot,xe,qt,_e);R.pixelStorei(R.UNPACK_ROW_LENGTH,le),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,ln),R.pixelStorei(R.UNPACK_SKIP_PIXELS,gs),R.pixelStorei(R.UNPACK_SKIP_ROWS,hn),R.pixelStorei(R.UNPACK_SKIP_IMAGES,nr),gt===0&&W.generateMipmaps&&R.generateMipmap(Se),ht.unbindTexture()},this.initRenderTarget=function(D){lt.get(D).__webglFramebuffer===void 0&&St.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?St.setTextureCube(D,0):D.isData3DTexture?St.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?St.setTexture2DArray(D,0):St.setTexture2D(D,0),ht.unbindTexture()},this.resetState=function(){y=0,T=0,E=null,ht.reset(),bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return On}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=ce._getUnpackColorSpace()}};var Bt=(n=0,t=0,e=0)=>new G(n,t,e),ie=2*Math.PI,bh=n=>typeof n=="number"?n:parseInt(n.replace("#",""),16);function Te(n){let t=bh(n);return Bt((t>>16&255)/255,(t>>8&255)/255,(t&255)/255)}function Yt(n,t){let e=bh(n);return Xt((e>>16&255)*t,0,255)<<16|Xt((e>>8&255)*t,0,255)<<8|Xt((e&255)*t,0,255)}function Fe(n,t,e){let i=Te(n).lerp(Te(t),Xt(e,0,1)).multiplyScalar(255);return i.x<<16|i.y<<8|i.z}var qy=new Li,Xy=new qr(1,14,10),vh=new Map,Yy=new Wr(1,0),Jy=Bt(0,1,0),fs=Bt(),Rc=Bt(),_h=new Ee,Ic=new En,Od=new Kt,It=class{constructor(){xs(this,"positions",[]);xs(this,"colors",[]);xs(this,"indices",[]);xs(this,"uvs",[]);xs(this,"normals",[])}get count(){return this.positions.length/3}point(t,e,i,s,r=0,a=0,o=0,h=1,c=0){let l=bh(s);this.positions.push(t,e,i),this.colors.push(l>>16&255,l>>8&255,l&255),this.normals.push(o,h,c),this.uvs.push(r,a)}quad(t,e,i,s){this.indices.push(t,e,i,i,s,t)}face(t,e,i=!1){let s=this.count,r=t.map(o=>Bt(...o)),a=r[1].clone().sub(r[0]).cross(r[2].clone().sub(r[0])).normalize();i&&a.negate();for(let o=0;o<t.length;o++)this.point(...t[o],Array.isArray(e)?e[o]:e,o===1||o===2?1:0,o>1?1:0,a.x,a.y,a.z);for(let o=1;o<t.length-1;o++)this.indices.push(s,s+o,s+o+1)}add(t,e,i,s,r){let a=this.count,{position:o,normal:h,uv:c}=t.attributes;Array.isArray(r)?Ic.setFromEuler(new on(...r)):r?Ic.copy(r):Ic.identity(),_h.compose(Bt(...e),Ic,Bt(...i)),Od.getNormalMatrix(_h);for(let l=0;l<o.count;l++){fs.fromBufferAttribute(o,l).applyMatrix4(_h),Rc.fromBufferAttribute(h,l).applyMatrix3(Od).normalize();let u=typeof s=="function"?s(fs.x,fs.y,fs.z,l):s;this.point(fs.x,fs.y,fs.z,u,c?.getX(l)??0,c?.getY(l)??0,Rc.x,Rc.y,Rc.z)}if(t.index)for(let l of t.index.array)this.indices.push(a+l);else for(let l=0;l<o.count;l++)this.indices.push(a+l)}box(t,e,i,s){this.add(qy,t,e,i,s)}ball(t,e,i,s){this.add(Xy,t,e,i,s)}rock(t,e,i,s){this.add(Yy,t,e,i,s)}rod(t,e,i,s,r,a=8){let o=Bt(...t),h=Bt(...e),c=h.clone().sub(o),l=c.length();if(l<1e-5)return;let u=new En().setFromUnitVectors(Jy,c.normalize()),f=o.lerp(h,.5).toArray();if(i===s&&i>0)vh.has(a)||vh.set(a,new Xs(1,1,1,a)),this.add(vh.get(a),f,[i,l,i],r,u);else{let d=new Xs(s,i,l,a);this.add(d,f,[1,1,1],r,u),d.dispose()}}ring(t,e,i,s,r=[0,0,0],a=40,o=ie){let h=new Xr(e,i,6,a,o);this.add(h,t,[1,1,1],s,r),h.dispose()}tube(t,e,i,s=16,r=6){let a=new fi(t.map(h=>Bt(...h))),o=new Yr(a,s,e,r,!1);this.add(o,[0,0,0],[1,1,1],i),o.dispose()}loft(t,e=24,i=0){let s=this.count;for(let r=0;r<t.length;r++){let[a,o,h,c,l,u]=t[r],f=t[Math.max(0,r-1)],d=t[Math.min(t.length-1,r+1)];for(let m=0;m<e;m++){let x=m*ie/e,p=Math.cos(x),g=Math.sin(x),_=(Math.sin(x*5+r*.7)+Math.sin(x*8-r*.2))*.5,b=1+i*_,M=Bt(-c*g,0,l*p),y=Bt(d[0]-f[0]+(d[3]-f[3])*p,d[1]-f[1],d[2]-f[2]+(d[4]-f[4])*g).cross(M).normalize();if(this.point(a+c*p*b,o,h+l*g*b,Yt(u,1+i*_*1.7),m/e,r/t.length,y.x,y.y,y.z),r){let T=s+(r-1)*e,E=T+(m+1)%e;this.quad(T+m,T+m+e,E+e,E)}}}}mesh(t,e=!1){let i=new Pe;return i.setAttribute("position",new he(this.positions,3)),i.setAttribute("color",new ns(this.colors,3,!0)),i.setAttribute("uv",new he(this.uvs,2)),i.setIndex(this.indices),e?i.computeVertexNormals():i.setAttribute("normal",new he(this.normals,3)),i.computeBoundingSphere(),new Oe(i,t)}attach(t,e){let i=this.mesh(e);return t.add(i),i}};function Zy(){let t=new Uint8Array(262144),e=fn(1919),i=[4,8,16,32,64,128].map(o=>({size:o,values:Float32Array.from({length:o*o},e)})),s=o=>o*o*(3-2*o);function r(o,h,c){let{size:l,values:u}=o,f=h*l/256,d=c*l/256,m=Math.floor(f),x=Math.floor(d),p=s(f-m),g=s(d-x),_=(m+1)%l,b=(x+1)%l;return(u[x*l+m]*(1-p)+u[x*l+_]*p)*(1-g)+(u[b*l+m]*(1-p)+u[b*l+_]*p)*g}for(let o=0;o<256;o++)for(let h=0;h<256;h++){let c=(h*256+o)*4,l=0,u=0;for(let f=0;f<i.length;f++){let d=r(i[f],o,h);l+=d*(.42*Math.pow(.61,f)),u+=Math.abs(d-.5)}t[c]=Math.min(255,l*248),t[c+1]=u*77,t[c+2]=e()*255,t[c+3]=255}let a=new kr(t,256,256,an);return a.wrapS=a.wrapT=zs,a.magFilter=$e,a.minFilter=Yn,a.generateMipmaps=!0,a.needsUpdate=!0,a}var $y=`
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
`,Mh=`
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
`;function Fd(){let n={skyA:{value:null},skyB:{value:null},skyOffset:{value:new Gt},skyRoll:{value:0},skyZoom:{value:1},skyBlend:{value:0},viewport:{value:new Gt},clock:{value:0},mist:{value:Te("#ffefe2")},lightColor:{value:Te("#ffdfb0")},shadowColor:{value:Te("#bac7ec")},grain:{value:Zy()}},t=[];function e(a,o={},h={}){let c=new Ke({uniforms:{...n,...h},side:An,vertexShader:$y,fragmentShader:o.vertexShader?a:Mh+a,...o});return t.push(c),c}let i=e(`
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
    }`),r=e("void main(){gl_FragColor=vec4(haze(ink),1.);}");return{uniforms:n,shader:e,porcelain:i,stone:s,clear:r,dispose(){for(let a of t)a.dispose();n.grain.value.dispose()}}}function ro(n){n.traverse(t=>t.geometry?.dispose()),n.removeFromParent()}var ao=2700376,Kn=7552555,Cn=16757071,ke=16767619,Sh=15348513,cn=[-1,1],oo={fox:[15479329,15281177,16764228,1475724],hare:[16775930,3431868,10481151,11393791],deer:[1135435,2262632,16745752,16758072],cat:[5316760,7813058,16734131,10504683]};function kd(n,t){for(let e=0;e<n.colors.length;e+=3){let i=n.colors[e],s=n.colors[e+1],r=n.colors[e+2];if(i<s*2.8||i<100||r>100)continue;let a=Yt(t,(i+s*.15)/249);n.colors[e]=a>>16,n.colors[e+1]=a>>8&255,n.colors[e+2]=a&255}}function Ky(n,t,e){if(e){n.ring([0,.69,-.01],.391,.037,ke,[1.57,0,0],32),n.ball([0,.73,.379],[.088,.109,.056],8252671);for(let i of cn)for(let s=0;s<3;s++)n.ball([i*(.306+s*.053),.76-s*.027,.24-s*.04],[.045,.153-s*.019,.049],s===2?Cn:16775132,[.31,0,-i*.78])}if(t==="hare")for(let i of cn){let s=[.64,0,-i*.38];n.ball([i*.265,1.019,.236],[.113,.469,.098],16777197,s),n.ball([i*.26,1.025,.296],[.055,.328,.079],16755907,s)}else if(t==="deer")for(let i of cn){let s=[[.154*i,.82,.04],[.298*i,1.033,0],[.502*i,1.16,.115],[.531*i,1.32,.18]];for(let r=0;r<3;r++)n.rod(s[r],s[r+1],.056-r*.011,.047-r*.015,ke,9),r&&n.rod(s[r],[s[r][0]-i*.099,s[r][1]+.168,s[r][2]],.041,.009,Cn,9);n.ball([.354*i,.79,.06],[.21,.083,.088],1087337,[0,0,i*.4])}else t==="cat"&&(n.ring([.053,.742,.317],.126,.025,Cn,[-.37,0,2.32],24,4.3),n.ball([.074,.743,.35],[.026,.045,.023],ke))}function jy(n,t){n.loft([[0,.39,.03,.21,.17,9576743],[0,.46,.025,.34,.33,12919845],[0,.59,-.01,.405,.38,15943713],[0,.73,-.03,.375,.34,16201761],[0,.84,-.02,.31,.31,14951445],[0,.93,-.02,.205,.21,16532001],[0,.971,-.04,.002,.002,16739627]],36,.045);for(let e of cn)(t==="fox"||t==="cat")&&n.loft([[.2*e,.754,-.005,.17,.16,11540765],[.244*e,.859,.012,.142,.117,15809309],[.3*e,1.015,.035,.079,.064,16735778],[.321*e,1.05,.046,.058,.047,7741737],[.354*e,1.139,.062,.005,.005,3282738]],16),n.tube([[e*.17,.87,.231],[e*.246,.835,.216],[e*.34,.735,.129],[e*.383,.585,.023]],.008,11212060),(t==="fox"||t==="cat")&&n.tube([[e*.225,.882,.126],[e*.283,.993,.113],[e*.338,1.096,.091]],.008,16750928);n.tube([[0,.455,.353],[0,.63,.377],[0,.87,.26],[0,.958,.078],[0,.967,-.063]],.008,12001568),n.tube([[.015,.46,.348],[.015,.636,.371],[.015,.87,.265],[.015,.964,.078]],.005,16745305);for(let e of cn){let i=[[.022*e,.486,.362],[.105*e,.501,.349],[.217*e,.536,.289],[.308*e,.587,.239],[.36*e,.638,.139]];n.tube(i,.008,10491680,20,5);for(let s=0;s<4;s++){let r=Bt(...i[s]),a=Bt(...i[s+1]);for(let o of[.1,.63]){let h=r.clone().lerp(a,o),c=r.clone().lerp(a,o+.21);h.y+=.016,c.y+=.016,h.z+=.01,c.z+=.01,n.rod(h.toArray(),c.toArray(),.005,.005,16752216,4)}}}n.loft([[0,.304,0,.235,.228,11551001],[0,.353,.02,.33,.29,16755750],[0,.393,.016,.324,.279,ke],[0,.448,0,.295,.257,16758311],[0,.49,.01,.26,.26,16771223]],32,.043)}function Qy(n){for(let t of cn)n.tube([[.15*t,.294,.01],[.21*t,.252,.123],[.22*t,.195,.206],[.188*t,.073,.216],[.156*t,-.069,.188]],.032,Kn),n.box([t*.189,.1,.247],[.059,.08,.02],ke);n.loft([[0,-.131,.222,.132,.094,4268852],[0,-.086,.23,.222,.127,7290154],[0,.142,.223,.204,.135,11361578],[0,.196,.215,.183,.105,15241022],[0,.227,.202,.01,.01,7356720]],16),n.box([0,.12,.342],[.338,.134,.041],9126947,[.11,0,0]),n.box([0,.052,.342],[.333,.011,.049],ke),n.box([0,.085,.368],[.046,.239,.015],Kn),n.box([0,.074,.386],[.061,.054,.018],Cn),n.box([0,.074,.397],[.033,.029,.015],Kn),n.rod([0,-.041,.352],[0,-.041,.408],.13,.13,11427099,32),n.rod([0,-.041,.409],[0,-.041,.413],.11,.11,16772549,32),n.ring([0,-.041,.412],.119,.011,Cn);for(let t=0;t<8;t++){let e=t*ie/8;n.box([.092*Math.cos(e),-.041+.092*Math.sin(e),.417],[.021,.006,.004],Kn,[0,0,e])}for(let t of cn)n.rod([0,-.041,.419],[t*.036,t*.084-.041,.419],.027,.001,t<0?2765662:15875110,4);n.ball([0,-.041,.432],[.018,.018,.018],ke);for(let t of cn){let e=[[t*.135,.18,.283],[t*.155,.162,.36],[t*.14,.034,.363],[t*.119,-.083,.321]];n.tube(e,.02,5845816,10,6),n.rod(e[1],[t*.128,.09,.371],.019,.016,12872497),n.ball([t*.143,.107,.379],[.016,.017,.008],ke),n.tube([[t*.023,.047,.369],[t*.096,.049,.38],[t*.168,.064,.367]],.007,Cn,8,5);for(let i=0;i<5;i++)n.rod([t*.074,.152-i*.019,.367],[t*.074,.14-i*.019,.367],.004,.004,ke,4);n.ball([t*.201,.042,.236],[.052,.105,.074],6107200),n.box([t*.206,.069,.293],[.072,.036,.044],11097900)}}function tv(n,t,{hero:e,helmet:i,bracer:s}){let r=new It;r.loft([[0,-.29,0,.27,.217,1055030],[0,-.264,0,.301,.221,Cn],[0,-.247,0,.316,.229,ao],[0,-.117,0,.227,.178,2568791],[0,-.08,0,.212,.184,Kn],[0,-.025,0,.212,.17,4269626],[0,.01,0,.23,.176,10951462],[0,.245,0,.32,.175,Sh],[0,.349,0,.18,.16,15546399]],22,.04),jy(r,e),e!=="fox"&&kd(r,oo[e][0]),Qy(r);let a=oo[e][2];r.ball([-.207,.391,.204],[.132,.097,.09],Yt(a,.87),[.45,.27,.4]);for(let c of cn){let l=Array.from({length:8},(u,f)=>{let d=f/7;return[c*(.292-d*.117),.373+d*.024+.073*Math.sin(d*Math.PI),.142+.146*d]});r.tube(l,.022,a)}Ky(r,e,i);let o=r.attach(n,t),h=cn.map(c=>{let l=new It,u=[.26*c,-.177,.077],f=[.478*c,-.31,-.066];l.ball([0,0,0],[.125,.128,.125],Sh),l.rod([0,0,0],u,.12,.09,Sh,14),l.ball(u,[.093,.097,.094],11871010),l.rod(u,f,.078,.057,ao,12);for(let p of[.06,.12,.77,.84]){let g=Bt(...u).lerp(Bt(...f),p),_=Bt(...u).lerp(Bt(...f),p+.045),b=p>.65?.069:.093;l.rod(g.toArray(),_.toArray(),b,b,Cn)}l.ball(f,[.082,.065,.058],3743530);for(let p=0;p<4;p++){let g=[f[0]+.072*c,f[1]-.042,f[2]+(p-1.4)*.029];l.rod(g,[g[0]+(.063-.006*p)*c,g[1]-.061,g[2]],.017,.011,Kn)}l.rod([f[0],f[1]-.015,f[2]-.024],[f[0]+.025*c,f[1]-.07,f[2]-.087],.032,.017,Kn),e!=="fox"&&kd(l,oo[e][1]);let d=Bt(0,0,0),m=Bt(...u);for(let p of[.33,.52,.72,.89])l.rod(d.clone().lerp(m,p).toArray(),d.clone().lerp(m,p+.066).toArray(),.132-.028*p,.122-.021*p,p>.83?ke:Yt(oo[e][1],1.064-p*.23),12);l.rod(Bt(...u).lerp(Bt(...f),.88).toArray(),f,.078,.069,Kn,11),s&&(l.rod(u,f,.097,.067,1410445,12),l.rod(u,Bt(...u).lerp(Bt(...f),.22).toArray(),.103,.105,ke,12),l.ball(Bt(...u).lerp(Bt(...f),.47).toArray(),[.071,.092,.092],Cn));let x=l.attach(o,t);return x.position.set(.246*c,.224,0),x});return{chest:o,arms:h}}function ev(n,t){return cn.map(e=>{let i=new It,s=[.065,.106,e*.393];i.ball([0,.12,0],[.12,.093,.18],4137771),i.ball([-.052,.068,0],[.203,.053,.116],1710384),i.ball([-.066,.096,0],[.19,.031,.115],Cn),i.ball([-.096,.14,0],[.153,.079,.111],Kn),i.rod([0,.112,0],[0,.302,0],.119,.129,Kn,12),i.rod([0,.242,0],[0,.273,0],.131,.134,ke,12),i.box([-.009,.254,.132],[.068,.058,.023],14452028);let r=i.attach(n,t);r.position.set(s[0],.035,s[2]),r.rotation.y=-e*.25;let a=[0,1].map(c=>{let l=new It;return l.loft([[0,0,0,.106,.107,ao],[0,.14,0,.145,.129,3884389],[0,.34,0,.126,.128,1975623],[0,.66,0,.148,.142,3159636],[0,.85,0,.145,.137,3883879],[0,1,0,c?.118:.15,.12,ao]],14,.04),l.attach(n,t)}),o=new It;o.ball([0,0,0],[.143,.169,.153],ao);let h=o.attach(n,t);return(c,l)=>{let u=Bt(-.18-.26*(.75-c),.494+(c-.7)*.58,e*.391);h.position.copy(u);let f=[Bt(.069,.274,s[2]),u,Bt(l,c,e*.113)];for(let d=0;d<2;d++){let m=f[d+1].clone().sub(f[d]);a[d].position.copy(f[d]),a[d].scale.y=m.length(),a[d].quaternion.setFromUnitVectors(Bt(0,1,0),m.normalize())}}})}function nv(n,t,e){let i=new It,s=[],r=42;for(let a=0;a<=r;a++){let o=a*ie/r,h=.367*Math.cos(o),c=1.238*Math.sin(o),l=.151*Math.pow(c/1.24,6);if(s.push([h,l,c]),i.point(h,l,c,ke),i.point(.945*h,l+.008,.965*c,16772266),i.point(.89*h,l+.011,.93*c,e),i.point(0,.013,0,Yt(e,.62)),i.point(h,l-.067,c,11755801,0,0,h,0,c/3),i.point(h*.95,l-.111,c*.99,Yt(e,.8),0,0,0,-1,0),i.point(0,-.09,0,4503990,0,0,0,-1,0),a)for(let[u,f]of[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6]]){let d=(a-1)*7;i.quad(d+u,d+f,d+7+f,d+7+u)}}i.tube(s,.015,ke,58);for(let a of cn){let o=Array.from({length:22},(h,c)=>{let l=c/21,u=l*ie*1.25,f=(1-l)*.16,d=(.827+Math.sin(u)*f)*a;return[Math.cos(u)*f,.041+.161*(d/1.24)**6,d]});i.tube(o,.014,ke,27),i.tube([[.28*a,.042,.51],[.18*a,.065,.81],[.07*a,.129,1.074]],.012,Cn)}i.attach(n,t)}function iv(n,t,e){let i=new It;for(let s=0;s<7;s++){let r=s/7,a=[.18*e,.035,-.62+r*.84],o=[e*(2.5-r*1.32),.397-r*.34,.58+r*.82],h=[o[0]-.38*e,o[1]-.06,o[2]+.141],c=[a[0],a[1],a[2]+.49],l=Bt(...a).lerp(Bt(...o),.63).toArray(),u=Bt(...c).lerp(Bt(...h),.63).toArray(),f=[l[0],l[1]+.05,l[2]+.04];i.face([a,f,u,c],[1275278,3326660,16772015,1331307],e<0),i.face([f,o,h,u],[2201259,16773562,16760925,2279362],e<0),i.rod(a,o,.026,.011,Cn,6),i.rod(o,h,.027,.009,ke,5)}return i.tube([[.15*e,.05,-.81],[.77*e,.21,-.57],[1.66*e,.341,-.06],[2.5*e,.397,.58]],.039,ke),i.face([[.15*e,.05,-.81],[.77*e,.21,-.57],[1.66*e,.341,-.06],[2.5*e,.397,.58],[.18*e,.035,-.48]],16767630),i.attach(n,t)}function sv(n){return n.shader(`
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
    }`)}function Bd(n,t,e,i){let s=new It,r=28,a=14;for(let c=0;c<=r;c++)for(let l=0;l<=a;l++){let u=c*(a+1)+l,f=Yt(i,l<4?.8:1);s.point(0,0,0,Yt(f,.94+.08*Math.cos(l*1.1+c*.23)),c/r+(e?2:0),l/a),c&&l&&s.quad(u-a-2,u-1,u,u-a-1)}let o=s.attach(n,t);o.frustumCulled=!1;let h=o.geometry.attributes.position;return h.setUsage(no),(c,l,u,f,d)=>{for(let m=0;m<=r;m++){let x=m/r,p=Math.min(1,x*4),g=x*(e?7:5.4)-c*3.7-u*.079,_=Math.sin(g*.41+c*.84)+.48*Math.cos(c*2.31-u*.017),b=(.083*Math.sin(g)+.11*_)*p,M=(e?-.203:.02)+x*((e?-1.82:.315)-l*.65)+b,v=(e?.401:-.135)+x*(e?.144+f*.34:-.261+f*.14)+(Math.sin(g-1.6)*(e?.187:.078)+_*.065)*p,y=(e?.204:.13)+x*((e?.924:1.12)+d*.29),T=(e?.212+.037*Math.sin(g):.463+x*.453)*(1-.12*x**10),E=(e?.78:.25)+.52*Math.sin(g*.81)*x+l*.2;for(let w=0;w<=a;w++){let S=w/a-.5,C=Math.sin(S*6+g)*.037+.013*Math.sin(S*13+g*1.6),P=x**7*(1-Math.abs(S)*2);h.setXYZ(m*(a+1)+w,M+S*T*Math.cos(E)+(e?.16*P:0),v+C+S*T*Math.sin(E)+.04*P,y+S*T*(e?.39:.09)-(e?.045:.14)*P)}}h.needsUpdate=!0,o.geometry.computeVertexNormals()}}function wh(n,t={hero:"fox"},e={}){let i=new de,s=new de;i.add(s);let r=n.garment??(n.garment=n.shader(`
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
    }`)),a=oo[t.hero];nv(s,r,e.\u76AE\u80A4?16250589:a[3]);let o=ev(s,r),{chest:h,arms:c}=tv(s,r,t),l=n.cloth??(n.cloth=sv(n)),u=Bd(h,l,!1,e.\u76AE\u80A4?9485549:a[1]),f=Bd(h,l,!0,a[2]),d=cn.map(g=>iv(i,r,g)),m=new It;m.ring([0,0,0],1.03,.017,16771202,[.45,0,0],48,ie*.83),m.ring([0,0,0],.92,.009,12189683,[.42,0,0],44,ie*.68);for(let g=0;g<10;g++){let _=g*ie*.099;m.ball([Math.cos(_),Math.sin(_)*.92,Math.sin(_)*.42],[.043,.073,.024],ke)}let x=m.attach(i,n.clear);x.position.set(0,.78,0);function p({time:g,d:_,vx:b,braking:M,hit:v,phase:y,ward:T,air:E},w,S,C,P){x.visible=!!y||!!T,x.rotation.z=P?0:g*2,(E||y)&&(w=Math.max(w,Xt(S*.25,0,y?1:.42)));let L=Xt(b/10,-1,1),U=Xt(S/3,0,1),O=P?0:Math.sin(g*5.2)*.018,N=.69+O+w*.045-U*.108-C*.164+(M?.079:0)-Math.abs(L)*.088,H=.1+L*.118;s.rotation.set(.022+U*.076,Mn(-.412,-.09,w)-L*.19,-L*.206+U*.108),h.position.set(H,N+.135,.023),h.rotation.set(-.298-U*.147,.659-.28*w,.216-L*.293+v*.18);for(let k=0;k<2;k++){o[k](N,H);let z=cn[k];c[k].rotation.set(-.174*z+L*.3,.17+z*.21+U*.187,z*(.075+.28*w+.41*U)+L*.369);let X=d[k];X.visible=w>.005,X.scale.set(w,w,w),X.rotation.z=z*(.05+O*2)-L*.26,X.rotation.x=M?.24:0}f(g,L,_,U,y?1:w),u(g,L,_,U,y?1:w)}return{root:i,pose:p}}var rv=`
  vec3 sea(vec2 uv) {
    float a=grit(uv*.08+clock*.017);
    float b=grit(uv*.44+vec2(.027,-.052)*clock);
    vec3 water=tile(vec2(.5,0.),uv*.05+vec2(b*.071,a*.14-clock*.058));
    vec3 froth=tile(vec2(.5,0.),uv*.095+vec2(clock*.024,-clock*.017));
    water=mix(water*vec3(.46,.81,.99),froth,.29);
    float fire=smoothstep(.69,.82,.48*a+.52*b);
    float shine=smoothstep(.31,.83,normalize(-E).x+.34);
    return water+vec3(1.,.75,.48)*(fire*2.+.24)*shine;
  }`,Vd={snow:`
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
  `};function Gd(n,t){let e={};return i=>{if(e[i])return e[i];let s=n.shader(`
      uniform sampler2D atlas;
      vec3 tile(vec2 slot,vec2 coord) {
        vec2 wrap=abs(fract(coord*.5)*2.-1.);
        return texture2D(atlas,slot+.007+wrap*.486).rgb;
      }
      ${rv}
      void main() {
        float x=tex.x,z=tex.y,a=abs(x);
        ${Vd[i]}
        if(${i==="falls"||i==="tide"?"true":"false"}){
          c=mix(c,mist,smoothstep(46.,146.,range)*.63);
        }
        gl_FragColor=vec4(haze(c),1.);
      }`,{},{atlas:{value:t.get("textures")}});return e[i]=s,s}}var co=n=>-5.68*zt(136,166,n)*zt(285,264,n);function lo({key:n,s:t,bank:e},i){let s=Math.abs(i),r=i*e;if(n==="bough"&&(r-=.016*i*i*zt(0,18,t)),n==="rail"&&(r-=(.012*i*i+(1-zt(51,72,t))*s*.27)*zt(0,21,t)*zt(336,309,t)),n==="tide"&&(r+=.045*i*Math.cos(t*.089)*zt(0,16,t)),n==="snow"||n==="meadow"){let a=zt(4.5,14,s),o=Math.sin(t*.04+i*.26)*.8+Math.cos(i*.31-t*.068)*.76,h=n==="meadow"?1+i*.079:i>0?-2.2-.27*Math.max(0,i-10):3.4-.13*Math.max(0,s-10);n==="snow"&&(h-=zt(78,101,t)*zt(182,145,t)*4),r+=a*(h+o)}return r}function ee(n,t,e=0,i=0){let s=ye(n,t);return[s.x+e,s.y+lo(s,e)+i,-t]}function zd(n,t,e,i){let s=Math.abs(e),r=lo(i,e),a=16777215;switch(n){case"snow":{r+=zt(7,20,s)*.37*Math.sin(e*1.51+t*.39),a=Fe(16777215,8561899,zt(4,10,s)*.43);break}case"bough":{r-=zt(4.9,7.6,s)*(2.44+.31*Math.sin(t*.24+e)),a=Yt(16772050,1-zt(2.7,7,s)*.46);break}case"meadow":a=Fe(16777215,6788208,zt(6,24,s));break;case"falls":r=-i.y-39+Math.sin(t*.071+e*.13)*.42,a=10337971;break;case"rift":r=-.55*i.y-15.2+Math.sin(t*.094+e*.078)*1.49;break;case"tide":{r+=zt(5,12,s)*(1.4*Math.sin(.165*e+.085*t)+.86*Math.sin(e*.45+t*.086)),a=Fe(13300479,5398459,zt(5,32,s));break}case"city":r+=co(t),t>103&&t<143&&s<6.4&&(r-=(t-103)%1.75*.154);break;case"rail":a=Fe(16775148,8418940,zt(3.8,5.91,s));break}let o=0;return(n==="snow"||n==="meadow")&&(o=zt(308,336,t)*zt(4,15,s)*(7+3.1*Math.cos(e)),r-=o*.58),n==="tide"&&t>316&&(r-=zt(319,336,t)*zt(5,18,s)*2.4),[i.x+e,i.y+r,-(i.n*336+t)+o,a,e,t]}function ov(n,t,e,i,s){let r=e==="tide",a=t.thermal||r||e==="city"&&t.d%336>150,o=r?1459819:e==="bough"?3741233:e==="meadow"?3158110:3290722,h=e==="snow"?11921151:e==="meadow"?10997591:e==="bough"?16749120:9016511,c=t.d+t.width;for(let l of[t.d,c])for(let u=-18;u<18;u++){let f=u*.5,d=(m,x,p=0)=>ee(n,l+p,f+m,x);if(!a){let m=1.19+Math.sin(u*37+3)*.63,x=.18+Math.abs(Math.sin(u*1.8))*.62,p=1.38+Math.sin(u*.76)*.61,g=l===c?-.43:.43,_=Yt(o,.87+.31*Math.sin(7*u));i.face([d(0,0),d(.5,0),d(.52,-11),d(-.02,-11)],[o,o,1512494,2299185]),i.face([d(0,0),d(.5,0),d(.53,-p*1.4,g),d(.11,-p*3.13,g*.54)],[h,Yt(h,.58),_,Yt(_,.41)]),i.face([d(.43,-p,g),d(.56,0),d(.71,-p*3.41,g*.37),d(.17,-p*5.15,g*.43)],[Yt(_,1.29),_,Yt(_,.86),Yt(_,.38)]),i.face([d(0,0),d(.5,0),d(.5,-x,l===c?-.15:.15),d(0,-x,l===c?-.18:.18)],[h,h,o,o]),i.face([d(0,.035),d(.5,.045),d(.23,-m,l===c?-.33:.33)],[h,e==="snow"?16774127:h,o])}Math.abs(f+.25)>5.6||(s.rod(d(0,.066),d(.5,.066),.083,.083,l===c?8454117:16745769,5),l===t.d&&u%2===0&&s.rod(d(0,.09,-.52),d(.44,.09,-.52),.072,.072,16772249,5))}for(let l of[-1,1]){let u=(f,d,m)=>ee(n,f,d*l,m);for(let f of[t.d,c]){let d=f===c?7730921:16757577,m=u(f,5.4,2.64);s.rod(u(f,5.4,-.07),m,.043,.024,d,6),s.rod(m,u(f,5.4,3.01),.122,.008,16774322,6);for(let x=0;x<4;x++){let p=(b,M)=>u(f+b*2.53,5.42+Math.sin(b*6)*.22,2.56-b*.38-M),g=x/4,_=(x+1)/4;i.face([p(g,0),p(_,0),p(_,.74*(1-_)),p(g,.74*(1-g))],f===c?827818:14230564),s.rod(p(g,0),p(_,0),.019,.019,d)}}for(let f=0;f<26;f++){let d=m=>u(t.d-12+m*(t.width+16),4.5-m*.55,.08+11*m*(1-m));s.rod(d(f/26),d((f+1)/26),.044,.044,f%3?16758838:16774844,5)}for(let f=0;f<3;f++){let d=t.d-6-f*5,m=u(d,0,.105),x=u(d-1.6,1.7,.105);s.rod(m,x,.118,.118,16751117,5),s.rod(u(d-.22,0,.13),u(d-1.82,1.7,.13),.055,.055,16773039,5)}if(a)for(let f=0;f<11;f++){let d=f*.51,m=t.d+t.width*.54;s.rod(u(m,d,.12),u(m,d+.5,.12),.12,.12,16736839,6);for(let x=0;x<4;x++){let p=g=>u(m+Math.sin(g*.83+d*.7),d+Math.cos(d+g*1.5)*.26,.14-1.4*g);s.rod(p(x),p(x+1),.046,.027,x?11048673:16741716,4)}}}}function*Hd({run:n,group:t,key:e,base:i,mat:s,stone:r,glow:a,paint:o}){let h=qc(n,i/336);for(let x of h)ov(n,x,e,r,a);if(!Vd[e])return;let c=new It,l={bough:7.7,rail:5.94,city:15.6,snow:27,meadow:65,rift:80,falls:166,tide:134}[e],u=e==="rail"?18:38,f=i===0?-16:0,d=i+336>=n.length?370:336,m=0;for(let x=f;x<=d;x+=e==="city"&&x>=100&&x<144?.25:2){++m%48===0&&(yield);let p=ye(n,i+x);p.n=i/336,p.s=x,p.key=e;let g=e!=="tide"&&h.some(_=>!_.thermal&&i+x>_.d&&i+x<=_.d+_.width);for(let _=0;_<=u;_++){let b=_/u*2-1,M=l*(l>18?.52*b+.48*b*b*b:b),v=c.count;c.point(...zd(e,x,M,p)),x>f&&_&&(!g||Math.abs(M)>8.5)&&c.quad(v-u-2,v-u-1,v,v-1)}}if(c.attach(t,s(e)),e==="snow")for(let x of[-1,1]){let p=new It;for(let g=0;g<=336;g+=2){let _=ye(n,i+g);_.n=i/336;let[b,M,v]=zd(e,g,x*l,_),y=Math.sin(g*.66)*1.32+Math.sin(g*.165)*3.35,T=p.count;if(p.point(b,M,v,16773101),p.point(b+x*y,M-3.6+y*.62,v,8164799),p.point(b-x*1.35,M-15+y,v,3883114),p.point(b-x*12,M-32+y*2,v,3418963),g)for(let E=0;E<3;E++)p.quad(T+E-4,T+E-3,T+E+1,T+E)}t.add(p.mesh(o.stone,!0))}if(e==="bough")for(let x of[-1,1])for(let p=0;p<=336;p+=3){let g=ee(n,i+p,7.55*x,-2.28);r.point(...g,9000494),r.point(g[0]-7.55*x,g[1]-5,g[2],3348786);let _=r.count;p&&r.quad(_-4,_-3,_-1,_-2)}if(e==="city"||e==="rail")for(let x of[-1,1]){yield;for(let p=0;p<=336;p+=4){let[g,_,b]=ee(n,i+p,x*l);e==="city"&&(_+=co(p)),r.point(g,_,b,5783890),r.point(g,_-2.7,b,2301255);let M=r.count;if(p&&r.quad(M-4,M-3,M-1,M-2),p!==336){let v=ee(n,i+p+4,x*l,.084+(e==="city"?co(p+4):0));a.rod([g,_+.084,b],v,.066,.066,e==="city"?16369407:16761195,5)}}}if(e==="tide"){yield,av({run:n,group:t,base:i,mat:s});let x=new It;for(let p=0;p<=93;p++){let g=p/93,_=(g-.5)*179,[b,M,v]=ee(n,i+336-.01,_),y=x.count,T=.7+.4*Math.cos(_*.92);for(let E=0;E<=8;E++){let w=E/8;x.point(b,M-.043-22*w*w,v-w*(4+T),Fe(13563647,16747098,w*w),_,336+w*12);let S=y+E;p&&E&&x.quad(S-10,S-1,S,S-9)}}x.attach(t,s("tide"))}}function av({run:n,base:t,group:e,mat:i}){let s=new It;for(let r=0;r<=112;r++){let a=27+r*2,o=t+a,h=zt(27,116,a)*zt(251,195,a),c=ye(n,o);for(let l=0;l<=28;l++){let u=s.count,f=l/28,d=f*(.55+h*3.48),m=12+.45*Math.sin(a*.16+f*4),x=6.33+m*Math.sin(d),p=m*(1-Math.cos(d))*(.29+h*.62),g=Fe(2129560,14548990,f**2);s.point(c.x+x,c.y+p-.66+Math.sin(a*.17+f)*.49,-o,g,7+f*27,a),r&&l&&s.quad(u-30,u-29,u,u-1)}}s.attach(e,i("tide"))}function Wd(n,t,e,i){let s=e.d-t.d,r=e.x-t.x;Math.abs(r)>1.65&&(i=Math.sign(r));let a=(1-zt(.05,1.65,Math.abs(r)))*(1-zt(0,5.6,Math.abs(s))),o=i*1.66*a*(1-zt(3.9,5.8,e.x*i));n.pos.x+=o,n.pos.y+=lo(n.current,e.x+o)-lo(n.current,e.x);let h=Math.hypot((r+o)*2.55,Math.max(0,s));return{side:i,scale:Math.min(.88,Math.max(.06,h*.22))*zt(-3.6,-.8,s)}}function Eh(){let n=new Ye(54,2,.075,218),t=new on,e=0,i=0,s=0,r=0,a=0;function o(){e=i=s=r=a=0}function h(c,l,u){let f=c.d,d=ye(c,f),m=ei(c,f)+Mo(c)+(c.phase?Math.min(c.phase,.4)*1.8:0),x=yo(c,f),p=ye(c,f-3),g=ye(c,f+3),_=ye(c,f+17),b=(g.x-p.x)/6,M=(g.y-p.y)/6,v=Math.atan(b),y=Math.atan(M),T=Xt(Math.atan(d.bank)-c.vx*.019,-.37,.37),E=Bt(...ee(c,f,c.x,.146+m+x*(.043*Math.sin(c.time*3.9)+.215))),w=u?0:zt(0,1.65,m),S=w?Math.atan((ei(c,f+1)-ei(c,f-1))*.5):0,C=c.air?(c.air/c.airDuration-.5)*.58:0,P=zt(2.4,7,m)*(1-x)*w;t.set(y+(S*.56+C)*w,-v-P*.36,T+P*.125,"YXZ"),e=Math.max(0,e-5.2*l),c.events.some(it=>it.type==="land")&&(e=1);let L=u?.17:1,U=(_.x-d.x)/17-b,O=Xt(U*.52+c.vx*.0088,-.13,.13)*L;i=Mn(i,O,1-Math.exp(-l*5)),s=Mn(s,Xt((c.speed-29)/21,0,1),1-Math.exp(-l*3.72));let N=c.watch&&!u,H={snow:-.12,bough:.14,falls:-.33,cloud:.27,meadow:-.22,rail:.18,city:-.21,tide:.32,rift:.16,orbit:-.31}[d.key],k=zt(4,80,d.s)*zt(328,240,d.s),z=N?H*k*Math.sin(c.d*.015):0;r=Mn(r,z,1-Math.exp(-l*4)),a=Mn(a,N?k:0,1-Math.exp(-l*3.4));let X=v+U*.32+r,rt=Xt((_.y-d.y)/17*.82,-.225,.26),j=5.86+.31*zt(2.7,5.4,Math.abs(c.x))+x*.66+m*.072+s*.29+a*(1.05+Math.sin(c.d*.034)*.49),at=2.91+x*.32+m*.108+a*(.432+.29*Math.cos(c.d*.041)),yt=u?0:.085*Math.sin(94*c.hit)*zt(.68,.95,c.hit),vt=(Math.sin(c.time*3.3)*.037+e*.061)*L+yt;n.position.set(E.x-Math.sin(X)*j-c.x*.261,E.y+at-Math.sin(rt)*j+vt,E.z+Math.cos(X)*j);let J=rt-.199-m*.0125-.013*x;return n.rotation.set(J,-X,i,"YXZ"),n.fov=54+L*(s*7+x*1.24)+Xt((1.68-n.aspect)*16,0,11),n.updateProjectionMatrix(),{current:d,wing:x,jump:m,pos:E,rotation:t,slope:y,roll:T,landing:e,cameraYaw:X,pitch:J,bank:i,boost:s}}return{camera:n,reset:o,track:h}}function qd(n,{image:t,time:e=()=>performance.now(),onLoad:i}={}){let s=t?{async loadAsync(u){let f=new He(await t(u));return f.needsUpdate=!0,f}}:new Zr,r=new Map,a=new Map,o=!1;function h(u,f=!1){if(r.has(u))return r.get(u);let d={brush:f};return d.promise=s.loadAsync("./art/"+(f?"brushes":"vistas")+"/"+u+".webp").then(m=>{if(o||r.get(u)!==d){m.dispose();return}return m.colorSpace=Fn,m.anisotropy=Math.min(4,n.capabilities.getMaxAnisotropy()),f||(m.generateMipmaps=!1,m.minFilter=$e),d.map=m,n.initTexture(m),a.delete(u),i?.(u),m}).catch(m=>{throw r.get(u)===d&&(r.delete(u),a.set(u,e()+3500)),m}),r.set(u,d),d}let c=["foliage","islands","port","silk","textures"];function l(u,f){let d=[...c.map(x=>h(x,!0)),h(u)];if(!f)return Promise.all(d.map(x=>x.promise));let m=0;return f(0,d.length),Promise.all(d.map(x=>x.promise.then(p=>(!o&&p&&f(++m,d.length),p))))}return{ready:l,get:u=>r.get(u)?.map,request(u){!o&&!r.has(u)&&e()>=(a.get(u)??0)&&h(u).promise.catch(()=>{})},keep(u,f,d){if(!(!r.has(f)||!r.get(f).map))for(let[m,x]of r)x.brush||m===u||m===f||m===d||(x.map?.dispose(),r.delete(m))},clear(){o=!0;for(let u of r.values())u.map?.dispose();r.clear()}}}function Xd(n,t,e){let{skyA:i,skyB:s,skyOffset:r,skyRoll:a,skyZoom:o,skyBlend:h}=t.uniforms,c={a:i,b:s,offset:r,roll:a,zoom:o,blend:h,aspect:{value:2}},l=new Oe(new di(2,2),new Ke({depthWrite:!1,depthTest:!1,uniforms:c,vertexShader:`varying vec2 coord;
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
      }`,{transparent:x,depthWrite:!x},{sheet:{value:null}})}function f(m,x,p,g,_,b){let M=m.d,v=Math.min(Math.floor((M+52)/336),Math.ceil(m.length/336)-1),y=un(m,v+1),T=un(m,v),E=un(m,v-1),w=zt(-52,26,M-v*336),{lightColor:S,shadowColor:C,mist:P,clock:L}=t.uniforms,U=Re[E],O=Re[T];L.value=m.time,S.value.copy(Te(U.sun)).lerp(Te(O.sun),w),C.value.copy(Te(U.ambient)).lerp(Te(O.ambient),w),P.value.copy(Te(U.fog)).lerp(Te(O.fog),w),e.request(T),v*336+336<m.length&&e.request(y),c.a.value=e.get(E)??e.get(m.key)??e.get(T)??c.a.value,c.b.value=e.get(T)??c.a.value,e.keep(E,T,y),c.blend.value=w,c.aspect.value=x,c.roll.value=_*.76,c.offset.value.set(Xt(p*.102,-.06,.06),Xt(-g*.14,-.065,.063)),c.zoom.value=.965+b*.035}function d(){for(let[m,x]of Object.entries(u))x.uniforms.sheet.value=e.get(m)}return{update:f,bind:d,atlasMaterials:u,dispose:()=>l.material.dispose()}}var Pc=class{constructor(t,e){this.group=t,this.materials=e,this.batches=new Map}put(t,e,i,s,r,a,o,h=0,c=!1,l=16777215){let u=t+"-"+Math.floor(r/56);this.batches.has(u)||this.batches.set(u,{a:new It,sheet:t});let f=this.batches.get(u).a,d=f.count,m=e%2*.5,x=e>1?0:.5,p=Math.cos(h)*a,g=Math.sin(h)*a;for(let[_,b]of[[0,0],[1,0],[1,1],[0,1]])f.point(i+(_-.5)*p,s+(b-.5)*o,-r+(_-.5)*g,l,m+.003+(c?1-_:_)*.494,x+.004+b*.492);f.quad(d,d+1,d+2,d+3)}finish(){for(let{a:t,sheet:e}of this.batches.values())t.attach(this.group,this.materials[e]);this.batches.clear()}};var gi=[-1,1],Yd=[16763466,16770977,15956530,16729433,16777215];function cv({stone:n,glow:t,run:e},i,s,r=16){let a=ee(e,i,s*7,.04),o=ee(e,i+r,s*8.5,.05);for(let u of[a,o]){let[f,d,m]=u;n.rod([f,d-.37,m],[f,d+4.3,m],.116,.082,9261356);for(let x of[.49,.59,3.39,3.55])n.rod([f,d+x,m],[f,d+x+.056,m],.128,.128,15641937);n.ball([f,d,m],[.36,.226,.33],16774630),n.box([f,d+4.08,m],[.244,.244,.244],11622436,[0,0,.785]),n.rod([f,d+3.9,m],[f,d+4.09,m],.119,.13,16368468),t.rod([f,d+4.3,m],[f,d+4.62,m],.126,.012,16764790)}let h=Bt(...a),c=Bt(...o);function l(u){let f=h.clone().lerp(c,u);return f.y+=3.81-Math.sin(Math.PI*u)*1.24,f}n.tube([l(0).toArray(),l(.45).toArray(),l(1).toArray()],.034,4203575,12,4);for(let u=0;u<11;u++){let f=l((u+.11)/11),d=l((u+.93)/11),m=f.clone().lerp(d,.6);m.y-=.89,m.x+=Math.sin(u*4)*.27;let x=[14492701,11020068,14852144,1594742][u%4],p=(g,_)=>{let b=f.clone().lerp(d,g).lerp(m,_);return b.x+=.167*Math.sin((_+.3*g)*5+u)*_*(1-_)*3,b.z-=.18*Math.sin(_*2.8)*g,b.toArray()};for(let g=0;g<4;g++){let _=g*.25,b=_+.25;n.face([p(0,_),p(1,_),p(1,b),p(0,b)],[Yt(x,.87),Yt(x,1.04),Yt(x,1.09),Yt(x,.91)]);for(let M of[.03,.97])n.rod(p(M,_),p(M,b),.014,.014,16766328,4)}n.rod(p(.5,.09),p(.5,.61),.025,.014,16766096,5),n.rod(p(.31,.29),p(.69,.29),.019,.022,16766096,5)}}function Th(n,t,e,i,s,r){let a=i-r;n.rod([e,i,s],[e,a,s],.039,.034,5907251,5),t.ball([e,a,s],[.364,.54,.352],16748327);for(let o of gi)n.rod([e,a+o*.426,s],[e,a+o*.56,s],.314,.243,10966296,8),t.ring([e,a+o*.21,s],.35,.024,16772501,[1.57,0,0],12);n.rod([e,a-.52,s],[e,a-1.14,s],.042,.08,9838632,6),t.rod([e,a-.671,s],[e,a-.758,s],.08,.073,16763486,6);for(let o of gi)t.rod([e,a,s+.364],[e+o*.175,a+.174,s+.315],.035,.018,16777145,4)}function Dc(n,t,e,i,s,r){let a=Math.ceil(s*3.6),o=[t,e,i];for(let h=1;h<=a;h++){let c=h/a,l=Math.sin(c*6+r),u=[t+.29*l,e-c*s,i+.18*Math.cos(r-c*4)],f=1-c*.69,d=h%2?1:-1,m=f*(.46+.18*l)*d,p=Math.sin(h*21+r)>.46?[12211845,16756176,16767723]:[2379072,6460480,12442202],g=[u[0]-m*.45,u[1]-.33*f,u[2]+.31];n.face([o,u,g],[p[0],p[1],p[0]]),n.face([u,o,[o[0]+m,o[1]-.33*f,o[2]+.24]],[p[0],p[1],p[2]]),o=u}}function lv(n,t,e,i,s,r){for(let o of gi){let h=e+o*1.31;n.box([h,i-10,s+1.62],[.22,20,.19],3956837),n.box([h,i+r*.5,s+1.63],[.19,r,.18],4485235),n.box([h,i-6,s+1.74],[.06,12,.08],16240001),Dc(n,h,i,s+1.96,5+o*Math.sin(e)*2,h),Dc(n,h,i+r+1.36,s+1.87,4+o*Math.cos(e)*2,e+o)}for(let o of[-12.8,-11.9,-1.04,.13,r+.33])n.box([e,i+o,s],[3.57,.23,3.61],4481129),n.box([e,i+o+.114,s],[3.71,.067,3.7],16240001);for(let o of[-7.8,4.91]){let h=i+o;for(let[c,l,u]of[[1.72,2704733,1.77],[1.49,16240001,1.84],[1.36,2127744,1.92]])n.box([e,h,s+u],[c,c,.097],l,[0,0,Math.PI/4]);for(let c of gi)t.rod([e,h,s+2.03],[e,h+c*1.83,s+2.03],.257,.006,9631730,5),t.rod([e,h,s+2.03],[e+c*.73,h,s+2.03],.205,.008,14745599,5)}}function Ah({run:n,stone:t,glow:e},i,s,r,a=!1){let{x:o,y:h}=ye(n,i),c=-i,l=h+s,u=a?7046257:7369107,f=a?13031320:16571308,d=r/2;for(let m of[-1,0,1]){let x,p=o+m*(r+3),g=Array.from({length:33},(_,b)=>{let M=b*Math.PI/32;return[p+(d+.71)*Math.cos(M),l+(d+.71)*Math.sin(M),c+1.77]});if(a){for(let _=1;_<32;_++){let[b,M,v]=g[_];Dc(t,b,M+.38,v+.26,1.3+1.02*Math.sin(_*2.43+m),_+m)}t.tube(g.map(([_,b,M])=>[_,b+.53,M]),.21,4879687,32,6)}t.tube(g,.083,a?16571810:9851706,32,6);for(let _=1;_<32;_+=2){let[b,M,v]=g[_];e.ball([b,M,v],[.097,.097,.097],16764254)}for(let _=0;_<=22;_++){let b=_/22,M=b*Math.PI,v=m*(r+3)+d*Math.cos(M),y=o+v,T=l+d*Math.sin(M),E=t.count,w=Yt(u,1.06-.2*b);if(t.point(y,T,c+1.6,Yt(w,.8)),t.point(y,l+d+1.66,c+1.6,w),t.point(y,T,c-1.6,2303808),_&&(t.quad(x,x+1,E+1,E),t.quad(x,E,E+2,x+2)),x=E,_!==22){let S=(_+.5)*Math.PI/22;t.box([o+m*(r+3)+(d+.302)*Math.cos(S),l+(d+.302)*Math.sin(S),c+1.68],[.69,d*.142,.18],Yt(f,.72+.12*Math.cos(_*31)),[0,0,S])}}}for(let m of gi)for(let x of[d,d*3+3]){let p=o+(x+1.5)*m;t.box([p,l-11,c],[3.06,22,3.13],Yt(u,.8)),t.box([p,l+d*.5+.72,c],[3.1,d+1.71,3.16],u);for(let g=0;g<5;g++)t.box([p,l-g*2.62,c+1.57],[3.04,.098,.16],Yt(f,.78));if(t.box([p,l-.38,c],[3.82,.76,3.76],Yt(f,.76)),a)lv(t,e,p,l,c,d);else{let g=l+d+1.52,_=16765552;for(let b of[-1.29,1.29])t.box([p+b,l-8,c+1.654],[.162,14.71,.177],4078690),t.box([p+b,l+3.75,c+1.689],[.231,7.037,.257],9659464);for(let b of[l-.83,l-.67,l+.052,l+.25,l+7.23])t.box([p,b,c],[3.97,.119,3.92],b===l+.25?16775930:_);for(let b of[l+1.74,l+4.45,l+7.16]){t.box([p,b,c+1.73],[1.82,1.82,.157],3882595,[0,0,.785]),t.box([p,b,c+1.83],[1.52,1.52,.116],10503217,[0,0,.785]),e.box([p,b,c+1.941],[.693,.693,.104],_,[0,0,.785]);for(let M of gi)e.rod([p,b,c+2],[p,b+M*.91,c+2],.19,.015,16773035,5)}t.box([p,g-1.11,c],[3.64,1.91,3.6],7876140),t.box([p,g+.68,c],[3.75,2.79,3.74],9911076),e.box([p,g+.68,c+1.92],[2.84,1.72,.082],16757825);for(let b=-2;b<=2;b++)t.box([p+b*.534,g+.68,c+1.97],[.12,1.75,.13],7612213);for(let b of[g-1.1,g+2.05]){let M=Array.from({length:13},(v,y)=>[p+(y-6)*.56,b+.88*((y-6)/6)**4,c+2.44]);t.tube(M,.43,2372697,17,8),t.tube(M.map(([v,y,T])=>[v,y+.25,T]),.31,14871295,17,7),e.tube(M.map(([v,y,T])=>[v,y-.29,T+.29]),.068,_,17,5)}for(let b of[-2.21,2.21])Th(t,e,p+b,g-1.14,c+2.33,1.36),Th(t,e,p+b*.84,l-1.02,c+1.94,1.54)}t.box([p,l+d+2.19,c],[.79,1.34,.79],10704688),e.ball([p,l+d+3,c],[.48,.62,.48],16760141)}for(let m=-16;m<=16;m++){let x=o+m*(r*3+12)/33;t.box([x,l+d+2.5,c],[.34,1.08,.38],f),m%4===0&&(t.rod([x,l+d+2.24,c],[x,l+d+3.86,c],.187,.132,9583385),t.face([[x,l+d+3.8,c],[x+1.459,l+d+3.67,c],[x,l+d+3.019,c]],14956055))}if(t.box([o,l+d+3.07,c],[r*3+12,.173,.45],11100468),t.box([o,l+d+1.6,c],[r*3+12,.5,3.7],f),!a){t.box([o,l+d+1.42,c],[r*3+12,.46,4.02],9519401),e.box([o,l+d+1.53,c+2.07],[r*3+12,.106,.11],16764796),t.box([o,l+d+1.86,c],[r*3+12,.37,4.07],16447743);for(let m of[-(d*.73),d*.73])Th(t,e,o+m,l+d*.81,c+1.87,2.7)}t.box([o,l+d+2,c],[r*3+12,.38,3.45],a?8297781:u)}function hv({art:n,run:t,key:e,rng:i,base:s}){let r={snow:0,bough:1,falls:2,cloud:3,meadow:3};for(let a=7;a<336;a+=22){let o=s+a,{x:h,y:c}=ye(t,o),l=i()<.5?-1:1;if(e in r&&a%3!==0){let u=16+29*i(),f=u*(.95+.49*i());n.put("islands",r[e],h+l*(26+u*.48+25*i()),c+f*(i()-.64),o,u,f,l*.25,i()<.5)}if(e!=="orbit"&&e!=="rift"){let u=38+46*i(),f=e==="cloud"?3:0;n.put("silk",e==="falls"?2:Math.floor(i()*2),h-l*(u*.45+11),c-9-18*i()+f,o,u,u*(.4+i()*.34),-l*.32)}}}function Jd(n,t,e,i,s,r,a,o){let h=o==="snow",c=o==="rift",l=12,u=h?[[-1,1.18],[-.16,1],[.32,.94],[.42,.98],[.6,.83],[.76,.42],[.82,.012]]:[[-1,1.63],[-.51,1.13],[-.29,.77],[-.18,.85],[-.043,.71],[.016,.636],[.089,.48],[.178,.09]],f=Array.from({length:l},()=>t()*.42+.78),d=h?[3164019,4675460,6978457,13557500,14804223,16774133,16774373]:[16756228,14961413,6492464,3739700,2561845,4728389,6627897,10434102];for(let m=0;m<u.length;m++){let[x,p]=u[m];for(let g=0;g<l;g++){let _=n.count,M=g*ie/l+.05*(t()-.5),v=f[g]*(.93+t()*.139),y=Math.cos(M),T=Math.sin(M),E=m>=u.length-3?.83:.19;if(n.point(e+r*(y*p*v+(c?(x+.24)*Math.sin(s)*1.47:0)),i+a*(x+(v-1)*(c?.39:.132)),-s+r*p*T*v,Yt(d[m],.69+v*.32+t()*.135),0,0,y,E,T),m){let w=g===0?_+l-1:_-1;n.quad(w-l,_-l,_,w)}}}}function uv(n){let{run:t,base:e,rng:i,art:s,stone:r}=n;for(let a of gi)for(let o=-4;o<336;o+=4+i()*5){let h=e+o,c=3.71+i()*7.6,l=a*(7+c*.31+i()*10),[u,f]=ee(t,h,l);if(s.put("foliage",i()<.3?1:0,u,f+c*.47-.74,h,c,c*1.21,a*(i()*.7+.06),i()<.5,a<0?13952255:16775152),a<0||i()<.27){let d=.48+i()*1.83;Jd(r,i,u,f-.32,h,d*1.51,d,"snow")}if(o%17<6){let[d,m]=ee(t,h,a*6.92);s.put("foliage",0,d,m+1.944,h,3.75,5.2,.25*a)}}for(let[a,o]of[[12,-1],[54,1],[116,-1],[202,1],[277,-1]])cv(n,e+a,o);Ah(n,e+94,3.1,20),Ah(n,e+298,8.6,21)}function*fv(n){let{run:t,base:e,rng:i,art:s,stone:r,glow:a}=n,o=0;for(let h=2;h<336;h+=9+i()*9){++o%4===0&&(yield);let c=e+h,l=i()<.5?-1:1,{x:u,y:f}=ye(t,c),d=19+22*i();s.put("foliage",2,u-l*(d*.44+6),f+d*(i()*.5-.23),c,d,d,.27*l,i()<.5);let m=[u+l*2,f-4,-c],x=[u+l*10,f-1.8,-c-3],p=[u+l*(14+i()*6),f+7,-c-7];if(r.rod(m,x,2.72,1.22,8736813,12),r.rod(x,p,1.38,.39,7946534,12),s.put("foliage",2,p[0],p[1]+2,c+7,d*.63,d*.54,-l*.43),i()>.37){let g=u+l*15;r.rod([g,f-38,-c],[g+l*2,f+33,-c],4.5,2.71,7553582,15);for(let M=0;M<6;M++){let v=M*1.047;r.tube([[g+4.5*Math.cos(v),f-26,-c+4.71*Math.sin(v)],[g+3.62*Math.cos(v+.37),f-3,-c+3.62*Math.sin(v+.37)],[g+2.81*Math.cos(v+.54),f+21,-c+2.81*Math.sin(v+.54)]],.302,M%2?8737583:5255473,9,5)}let _=u+l*6;r.rod([g,f+12,-c],[_,f+16,-c+2],1.88,.53,7619884),s.put("foliage",2,_,f+22,c-2,24,17,.12);let b=f+5+i()*3;r.rod([_,f+16,-c+2],[_,b,-c+2],.036,.036,15700785,4),a.ball([_,b,-c+2],[.53,.667,.53],16751399);for(let M of[-.61,.61])r.rod([_,b+M-.08,-c+2],[_,b+M+.08,-c+2],.28,.28,9381393,8);r.rod([_,b-.64,-c+2],[_,b-1.518,-c+2],.11,.062,15739926,5)}}for(let h=0;h<448;h++){let c=e+i()*336,l=i(),u=(l<.5?-1:1)*(4+i()*2.6),f=ee(t,c,u,.14),d=Yd[h%4];r.face([f,[f[0]+.22,f[1]+.11,f[2]-.08],[f[0]+.122,f[1],f[2]+.27]],d)}}function dv({run:n,group:t,stone:e,glow:i,art:s,base:r,rng:a},o){let h=new It;for(let c of gi)for(let l=0;l<7;l++){let u=r+13+l*48+(c===1?18:0),{x:f,y:d}=ye(n,u),m=10+a()*16,x=f+c*(16+m*.41+a()*8),p=d+(a()-.64)*23,g=u-m*.32,_=(l+c)%3===0;s.put("islands",_?3:2,x,p+1,u,m+9,m*1.35,.12*c,l%2===0),s.put("foliage",3,x+c*3,p+5,u-3,m*.64,m*.71,c*.57,l%2===0),s.put("islands",2,x+c*m*.085,p-m*.32,g,m*1.19,m*1.81,c*.61,l%2===0),s.put("silk",2,x-c*.14*m,p-28,u-12,m*2.46,m*1.61,c*.36);let b=h.count;for(let[M,v]of[[0,0],[1,0],[1,1],[0,1]]){let y=(1-v)*2.38;h.point(x+(M-.5)*(m*.42+y)-c*(.176*m+y),p+3-(1-v)*42,-g+m*.092+y,16777215,M,v)}h.quad(b,b+1,b+2,b+3),s.put("silk",2,x-c*.28*m,p-19,u-9,m*1.71,m*.83,c*.5)}h.attach(t,o),Ah({run:n,stone:e,glow:i},r+197,6.7,22,!0)}function Zd(n){return n.shader(`
    void main(){
      float strand=grit(tex*vec2(1.9,2.62)+vec2(.0,-clock*.69));
      float speed=grit(tex*vec2(6.82,.721)+vec2(.0,clock*.5));
      float alpha=smoothstep(.04,.27,tex.y)*(1.-smoothstep(.79,1.,tex.y));
      alpha*=smoothstep(.0,.11,min(tex.x,1.-tex.x));
      vec3 c=mix(vec3(.12,.69,.79),vec3(1.,1.,1.),smoothstep(.22,.93,strand+.46*speed));
      gl_FragColor=vec4(haze(c),alpha*(.61+speed*.31));
    }
  `,{transparent:!0,depthWrite:!1})}function pv({run:n,base:t,rng:e,art:i,stone:s,group:r,paint:a,mat:o}){if(t>0){let h=new It;for(let l=-65;l<=65;l+=2){let[u,f,d]=ee(n,t,l),m=h.count;if(h.point(u,f-.051,d-.25,Math.abs(l+1)<3?6214622:6527286),h.point(u,f-.41-e()*.64,d+.47,4683839),h.point(u,f-4-e()*4,d+.3+e(),6649474),h.point(u,f-16-e()*2,d-8,12235727),m)for(let x=m;x<m+3;x++)h.quad(x-4,x,x+1,x-3);if(Math.abs(l)>4&&(Dc(s,u,f+.13,d+1.49,3.8+Math.sin(l)*1.8,l),Math.abs(l)%8===1)){let x=15+3*Math.sin(l*.7),p=Math.abs(l)>12&&Math.cos(l*.4)>0;i.put("islands",p?3:2,u,f-x*(p?.29:.491),t-1.62,x,x*1.14,l*.004,l>0)}Math.abs(l)%8===1&&i.put("silk",1,u,f-11-2*Math.sin(l),t-6,31,16,.12)}h.attach(r,a.stone);let c=new It;for(let l=0;l<=18;l++){let u=l/18;for(let f=0;f<=12;f++){let d=f/12-.5,m=c.count,x=-.94+d*(5.23+u*2.64);c.point(x,-u*u*15+.043,-t+.11+3.91*u,Fe(4574719,1131123,u),x,l*.56),l&&f&&c.quad(m-14,m-13,m,m-1)}}c.attach(r,o("falls")),i.put("silk",2,-1.32,-12,t-5.63,28,19)}for(let h=0;h<44;h++){let c=t+e()*336,l=h%2?1:-1,f=((l<0?c-t>22&&c-t<123||c-t>238:c-t>142&&c-t<248)?24+e()*12:11+e()*20)*l,[d,m]=ee(n,c,f),x=4+e()*12;i.put("foliage",3,d,m+x*.372,c,x,x*(.93+e()*.35),e()*.5-.25,e()<.5)}for(let h=0;h<2400;h++){let c=t+e()*336,l=(5.53+e()*10)*(h%2?1:-1),u=6*Math.sin((c-t)*.032)-1;if(Math.abs(l-u)<4.35||c-t>311)continue;let[f,d,m]=ee(n,c,l,-.088),x=.21+e()*.47,p=Fe(2580531,16771415,e());if(s.face([[f-.18,d,m],[f+.092,d,m-.22],[f-.15,d+x,m-.08]],[3172664,7313702,p]),h%2===0){let g=Yd[h%5];s.face([[f-.18,d+x*.76,m],[f+.046,d+x,m+.03],[f-.12,d+x+.15,m],[f-.29,d+x+.12,m-.062]],g)}}}function*mv({base:n,run:t,key:e,art:i,stone:s,glow:r,rng:a}){let o=e==="city";for(let h of gi)for(let c=0;c<23;c++){c%8===0&&(yield);let l=c*15,u=n+l,{x:f,y:d}=ye(t,u),m=7+a()*14,x=(o?24:12)+a()*(o?39:25),p=f+h*((o?20:17)+m*.44+a()*10),g=d+x*(a()-.57);if(o&&c===0){let _=s.count;for(let b of[6,16])s.point(f+h*b,d+.043,-u,12355991),s.point(f+h*b,d-2.77,-u,3679057);s.quad(_,_+2,_+3,_+1),s.box([f+h*11,d-13,-u-1],[3.74,22,3.8],2169157),r.box([f+h*11,d-.19,-u+.06],[10,.126,.128],9298428)}if(o||c%4===1){let _=p+h*m*.32,b=o?Fe(1384259,5522793,a()):16759938;s.box([_,g-29,-u],[m,58,10],b),s.box([_,g-1.16,-u],[m+1,1,11],o?7108269:14447431);for(let v of[-1,1])r.box([_+m*.48*v,g-14,-u+5.052],[.123,27,.148],o?10026239:16767362);let M=o?[16750398,16770737,2074086,5525404]:[6631218,16772497];for(let v=0;v<11;v++)for(let y=1;y<6;y++){let T=_+(y/6-.5)*m,E=g-3.5-v*2.2,w=-u+5.052,S=m*.044,C=M[Math.floor(a()*M.length)],P=r.count;r.point(T-S,E-.63,w,C),r.point(T+S,E-.63,w,C),r.point(T+S,E+.63,w,C),r.point(T-S,E+.63,w,C),r.quad(P,P+1,P+2,P+3)}}if(i.put("port",o?3:c%5===1?0:1,p-h*(o?1:1.4),g-(o?8:5),u-6,m*(o?1.57:1.38),x,.37*h,c%2===0),o){let _=p-h,b=g-8-x*.481;s.box([_,b-27,-u+5.31],[m*1.43,54,7.2],1909574),s.box([_,b,-u+5.31],[m*1.51,1.17,7.88],7301509),r.box([_,b+.521,-u+9.27],[m*1.52,.134,.11],16764060);for(let M=-3;M<=3;M++)r.box([_+M*m*.214,b-16,-u+8.99],[.11,31,.081],M%2?4409234:15051632)}if(c%9===(h>0?4:0)&&i.put("port",2,f-h*24,d+11,u+5,19,12,-.42*h,h===1),!o){let[_,b]=ee(t,u,h*5.88);s.box([_,b+.09,-u],[.24,.26,.73],16758344)}}}function gv({run:n,base:t,art:e,stone:i,rng:s}){for(let r=0;r<12;r++){let a=t+r*27,{x:o,y:h}=ye(n,a),c=12+s()*20;if(e.put("silk",3,o-15-c*.58,h+.81,a,c,c*.81,.35),r%3===0){let l=o-(17+s()*13);i.rock([l,h-1,-a],[3,3.52,3],2373204),i.rod([l,h+1,-a],[l,h+12,-a],.127,.1,5580086),i.face([[l,h+12,-a],[l-4,h+3.5,-a],[l+.43,h+3,-a]],16771517)}}}function xv({run:n,base:t,stone:e,glow:i,rng:s,art:r}){for(let a=0;a<16;a++){let o=(a-7.5)*5.1,h=t+1.3+Math.cos(a*3.1)*4;r.put("silk",2,o,-6.18+.59*Math.abs(o%3.7),h,23,14,.22*Math.sin(a),a%2===0,16766131)}for(let a=0;a<142;a++){let o=t+s()*336,{x:h,y:c}=ye(n,o),l=a%2?1:-1,u=2.4+s()*6,f=c-6+Math.pow(s(),2)*24,d=h+l*(11+u+s()*22);if(Jd(e,s,d,f,o,u,39,"rift"),a%3===0){let m=d-l*u*.821,x=[[m+l*1.42,f,-o],[m,f-1.84,-o-1.7],[m+l*.37,f-4,-o],[m-l*1.42,c-13.7,-o-.54]];i.tube(x,.091,16742930,9,4);for(let p=0;p<8;p++){let g=1.17+p*.193,_=d-l*(u+Math.sin(p*4)*1.1),b=c-11+p*.7;e.rock([_,b,-o+.56*p],[g,g*2.3,g*1.2],Yt(5775673,.73+p*.08),[p*.143,p,p*.093])}r.put("silk",2,d,c-7,o-2,15,7,.16,l<0,16733472)}}}function*$d(n,t){switch(hv(n),n.key){case"snow":uv(n);break;case"bough":yield*fv(n);break;case"falls":dv(n,t);break;case"meadow":pv(n);break;case"rail":case"city":yield*mv(n);break;case"tide":gv(n);break;case"rift":xv(n);break}}var yv={transparent:!0,blending:yn,depthWrite:!1},Kd={fox:16748850,hare:7588607,deer:7864272,cat:15103487},Ch=16764757;function jd(n,t){let e,i,s,r,a={value:Te(Ch)},o={value:0},h=t.shader(`
    uniform float opacity;
    uniform vec3 tone;
    void main(){
      float v=abs(tex.y-.5)*2.;
      float shimmer=.75+.25*sin(tex.x*18.-clock*4.);
      float amount=(1.-v)*.51+pow(max(0.,1.-v),9.)*.95;
      gl_FragColor=vec4(mix(tone,ink,.43),amount*opacity*shimmer);
    }`,yv,{tone:a,opacity:o}),c=new It,l=52;for(let _ of[-1,1])for(let b=0;b<=l;b++){let M=c.count;for(let v of[-1,1])c.point(0,0,0,_<0?16772002:15989503,b/l,(v+1)*.5);b&&c.quad(M-2,M-1,M+1,M)}let u=c.attach(n,h);u.frustumCulled=!1;let f=u.geometry.attributes.position;f.setUsage(no);let d=new It;for(let _=0;_<=72;_++){let b=_/72,M=ie*b;for(let v of[-1,1])d.point((1+.19*v)*Math.sin(M),0,(1+.19*v)*Math.cos(M),16772030,b,.5+.5*v);_&&d.quad(_*2-2,_*2-1,_*2+1,_*2)}let m=Array.from({length:3},()=>{let _={value:0},b={value:Te(Ch)},M=h.clone();M.uniforms={...h.uniforms,opacity:_,tone:b};let v=d.attach(n,M);return v.visible=!1,{alpha:_,tone:b,wave:v,born:0}}),x=0;function p(_,b,M){let v=m[x++%m.length],{wave:y,alpha:T,tone:E}=v;y.visible=!0,y.position.copy(_),y.position.y+=.044,v.born=b.time,v.hurt=M,T.value=1,E.value.copy(Te(M?15604497:Kd[b.stats.hero]))}function g(_,b,M,v,y){if(_!==e||_.time<i){e=_,s="";for(let S of m)S.wave.visible=!1}if(i=_.time,u.visible=!1,M||_.status!=="playing"){for(let S of m)S.wave.visible=!1;return}for(let S of _.events)["jump","land","hit","skill","revive"].includes(S.type)&&p(b,_,S.type==="hit"),(S.type==="revive"||S.type==="skill"||S.type==="rush")&&(s=S.type==="skill"?_.stats.hero:S.type,r=i+{fox:1.41,hare:1.16,deer:2.99,cat:2.2,revive:1.62,rush:.72}[s],a.value.copy(Te(Kd[s]??Ch)));for(let S of m){if(!S.wave.visible)continue;let C=Xt((i-S.born)/.39,0,1);if(C>=1){S.wave.visible=!1;continue}S.wave.position.z=b.z+.5+C*2.3,S.wave.position.y=b.y+(S.hurt?.6:0)+.06,S.wave.rotation.set(S.hurt?1.39:v,0,y);let P=.36+3.1*C;S.wave.scale.set(P,1,P*(S.hurt?.71:1)),S.alpha.value=(1-C)*(1-C)*.89}if(!s||i>=r)return;u.visible=!0,u.position.copy(b),o.value=zt(0,.32,r-i)*.92;let T=s==="hare",E=s==="revive",w=s==="deer";for(let S=0;S<2;S++){let C=S?1:-1;for(let P=0;P<=l;P++){let L=P/l,U=i*3.91+C*.5+L*ie*.84,O=Math.sin(Math.PI*L),N,H,k;if(E){let rt=Math.abs(Math.sin(L*Math.PI*6));N=C*(.22+1.99*O+rt*.25*O),H=1.13+2.17*L-.52*Math.cos(Math.PI*L)-.51*rt*O,k=.4-.27*O}else if(w){let rt=ie*L,j=Math.sin(rt*3)*.22;N=C*(1.32+j)*Math.cos(rt+i),H=.97+.56*Math.sin(rt*3+i)+.33*C,k=C*1.18*Math.sin(rt+i)}else if(T)N=C*(.23+O*1.52),H=.22+L*1.23,k=.18+L*3.15;else{let rt=s==="cat"?1.18:.83;N=C*(.31+L*1.5+Math.sin(U)*O*rt),H=.32+rt*.59*(1+Math.cos(U))*O+L*.47,k=4.3*L-.21}let z=(T?.31:E?.45:.205)*O,X=(S*(l+1)+P)*2;f.setXYZ(X,N-z*.37*C,H-z,k),f.setXYZ(X+1,N+z*.37*C,H+z,k)}}f.needsUpdate=!0}return{update:g,dispose(){for(let _ of m)_.wave.material.dispose()}}}var vv=`
  void main(){
    vec2 q=tex*2.-1.;
    float l=length(q);
    float a=pow(max(0.,1.-l),2.);
    gl_FragColor=vec4(ink,a*.77);
  }`,Ih={transparent:!0,depthWrite:!1,blending:yn};function ho(n,t,e,i=0,s=0,r=0){let a=n.count;for(let[o,h]of[[0,0],[1,0],[1,1],[0,1]])n.point(i+(o-.5)*t,s+(h-.5)*t,r,e,o,h);n.quad(a,a+1,a+2,a+3)}function Rh(n,t,e,i=4,s=0,r=0){let a=e?[16775644,16753951,16770423,16774326]:[16730148,10752819,15076645,3739703];for(let o=0;o<i*2;o++){let h=u=>{let f=u*ie/(i*2),d=u%2?t*.278:t;return[s+d*Math.cos(f),r+d*Math.sin(f)*1.27,0]},c=h(o),l=h(o+1);n.face([c,l,[s,r,t*.244]],[a[o%4],a[o%4],e?16777215:16750361]),e&&n.rod(c,l,t*.028,t*.028,12869901,4),n.face([c,l,[s,r,-t*.244]],[a[o%4],a[o%4],e?16777215:16734278])}}function _v(n,t,e){let i=new It,s=new It,r=new de;if(n==="star")Rh(i,.526,!0),s.ring([0,0,0],.356,.012,16756291,[0,0,.41],16,ie*.79),ho(s,2.18,16157197);else if(n==="meteor"){let a=new de,o=new It,h=new It;o.ball([0,0,0],[.86,.89,.76],6427446);for(let c=0;c<11;c++){let l=Math.cos(c*2.4)*.75,u=Math.sin(c*2.4)*.75;o.ball([l,Math.sin(c)*.51,u],[.27,.36,.28],c%3?15156769:16756058),o.rod([l,0,u],[l*.5,2.8+Math.cos(c),u*.5],.19,.01,16737338)}ho(h,5.3,16732197),o.attach(a,t.porcelain),h.attach(a,e),r.add(a),i.ring([0,.14,0],1.35,.084,16725526,[1.57,0,0]),i.ring([0,.14,0],1.12,.05,16756036,[1.57,0,0]);for(let c of[-1,1])i.rod([c,.14,0],[c*1.7,.14,0],.1,.03,16749149)}else if(n==="shard"||n==="spire"){for(let[a,o]of[[-.53,.87],[0,1.49],[.55,.81]]){let h=Bt(a,o*.74-.61,0),c=Bt(a*1.38,o*1.72-.58,0);for(let l=0;l<6;l++){let u=f=>h.clone().add(Bt(.46*Math.cos(f*ie/6),0,.44*Math.sin(f*ie/6))).toArray();i.face([u(l),u(l+1),c.toArray()],[3937597,l%2?10753074:6624314,16726297]),i.face([u(l),u(l+1),[a*.87,-.73,0]],[15931681,7148854,3411765]),l%2===0&&i.rod(u(l),c.toArray(),.032,.012,16748072,4)}}i.ring([0,-.638,0],1.21,.047,16724770,[1.57,0,0]),ho(s,5.1,15670282);for(let a of[-1,1])i.rod([0,2.44,0],[a*.45,1.927,0],.072,.062,16724757,6)}else{let a=n==="red"?16728861:16761424;for(let o of[-1,1]){let h=o<0?Math.PI:0;i.ring([0,0,0],2.28,.049,a,[0,0,h+.085],32,Math.PI-.17),i.ring([0,0,0],2.42,.017,16772009,[0,0,h+.201],28,Math.PI-.402),Rh(i,.347,!0,4,o*2.36,0),ho(s,1.62,a,o*2.36);for(let c=0;c<13;c++){let l=h+.234+c*.221,u=c%3===0?2.66:2.52;i.rod([2.412*Math.cos(l),2.412*Math.sin(l),0],[u*Math.cos(l),u*Math.sin(l),0],.024,.019,a,4)}if(n==="red")for(let c of[.63,.12])i.rod([o*.65,c,0],[0,c-.32,0],.077,.08,16729885,6)}Rh(i,.468,!0,4,0,2.41),ho(s,2.11,a,0,2.41,0),s.ring([0,0,0],2.28,.141,a)}return i.attach(r,t.clear),s.attach(r,e),r}function bv(n,t){let e=t.shader(vv,Ih),i={},s={};for(let a of["star","shard","spire","meteor","ring","red"])i[a]=_v(a,t,e),s[a]=[];function r(a){let o={star:0,ring:0,shard:0,spire:0,meteor:0,red:0};for(let h of a.items){if(h.type==="gap"||h.passed||h.d>a.d+139)continue;let c=h.type==="gate"?a.speed>25?"red":"ring":h.type,l=o[c]++;if(!s[c][l]){let _=i[c].clone();n.add(_),s[c].push(_)}let u=s[c][l];u.visible=!0;let f=h.d-a.d,d=c==="star";if(c==="meteor"){let _=u.children[0];_.position.y=.92+Math.min(32,Math.pow(f/Math.max(14,a.speed),1.5)*7.3),_.rotation.y=a.time*3.9}let m=c==="meteor"?0:c==="spire"?1.6:d?.86+.12*Math.sin(a.time*3+h.d):c==="shard"?.769:1.43,x=d&&a.items.find(_=>_.type==="gap"&&h.d>=_.d-10&&h.d<=_.d+_.width+8),p=ei(a,h.d)+(x?2.7*Math.sin(Math.PI*(h.d-x.d+10)/(x.width+18)):0);u.position.fromArray(ee(a,h.d,h.x,p+m+.104)),u.rotation.set(0,Math.sin(a.time*1.7+h.d)*.175,d?Math.sin(h.d*4+a.time*2)*.183:0);let g=zt(139,99,f)*(d?Xt(.97+f*.012,1,1.75):1);u.scale.set(g,c==="spire"?g*2.22:g,g)}for(let h of Object.keys(s))for(let c=o[h];c<s[h].length;c++)s[h][c].visible=!1}return{update:r,dispose(){for(let a of Object.values(i))a.traverse(o=>o.geometry?.dispose())}}}var ds=32;function Qd(n){return n.ward>0?11206588:n.style?.\u7279\u6548==="ice-spark"?7462655:{fox:16756264,hare:9300735,deer:16746021,cat:15620863}[n.stats.hero]}function Mv(n,t){let e=[],i={value:Bt(1,1,1)},s=t.shader(`
    uniform vec3 tone;
    void main(){
      float w=pow(1.-abs(2.*tex.x-1.),1.6);
      float streak=grit(vec2(tex.x*4.1,tex.y*1.7-clock*.9));
      gl_FragColor=vec4(mix(ink,tone,.8),w*(1.-tex.y)*(.22+.45*streak));
    }`,Ih,{tone:i});for(let a of[-1,1,0]){let o=new It;for(let c=0;c<=ds;c++){let l=o.count,u=a===0?16218386:16768909;o.point(0,0,0,u,0,c/ds),o.point(0,0,0,u,1,c/ds),c&&o.quad(l-2,l-1,l+1,l)}let h=o.attach(n,s);h.frustumCulled=!1,e.push({offset:a,mesh:h,p:h.geometry.attributes.position})}let r=[];return(a,o,h,c)=>{i.value.copy(Te(Qd(a))),(!r.length||r[0].d>a.d||r[0].d+16<a.d)&&(r.length=0),(!r.length||r[0].d+.22<a.d)&&r.unshift({pos:o.clone(),lean:c,d:a.d,wing:h}),r.length>ds+1&&(r.length=ds+1);for(let{offset:l,p:u}of e){for(let f=0;f<=ds;f++){let d=f/ds,m=f===0?{pos:o,wing:h,lean:c}:r[Math.min(r.length-1,f-1)],x=l*(.217+m.wing*2.176),p=(l===0?.438:.089)*(1+d*.41+(a.boost?.51:0)),g=m.pos,_=g.x+x-.176+Math.sin(a.time*5+d*9)*d*.14,b=g.y+.104+x*m.lean+m.wing*Math.abs(l)*.28+.043*Math.sin(d*9),M=g.z+(m.wing&&l?.52:.563);u.setXYZ(f*2,_-p,b,M),u.setXYZ(f*2+1,_+p,b,M)}u.needsUpdate=!0}}}function Sv(n,t){let s=fn(1702),r=Array.from({length:680},()=>({x:0,y:0,z:0,v:Bt(),color:Bt(),age:0,life:0,size:0})),a=360,o=new Pe,h=new Float32Array(680*3),c=new Float32Array(680*4);o.setAttribute("position",new Ge(h,3)),o.setAttribute("shine",new Ge(c,4));let l=t.shader(`
    varying vec4 tint;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float r=length(p);
      float a=pow(clamp(1.-r,0.,1.),2.);
      float star=max(0.,1.-min(abs(p.x),abs(p.y))*17.);
      gl_FragColor=vec4(tint.rgb,(a*1.8+star*.47*(1.-r))*.76);
    }`,{...Ih,vertexShader:`
      attribute vec4 shine;
      uniform float height;
      varying vec4 tint;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(height*shine.a/max(1.,-mv.z),0.,42.);
        tint=shine;
      }`},{height:{value:600}}),u=new is(o,l);u.frustumCulled=!1,n.add(u);function f(d,m,x,p,g,_){for(let b=0;b<m;b++){let M=r[a++];a===680&&(a=360),M.x=d.x+(s()-.5)*x,M.y=d.y+.111,M.z=d.z+.528,M.v.set((s()-.5)*_,s()*_*.69,-(1.9+s()*7)),M.life=.17+s()*.53,M.age=0,M.size=g*(.6+s()*.88),M.color.copy(p)}}return(d,m,x,p,g,_)=>{l.uniforms.height.value=p;let b=Te(Re[d.key].dust),M=Te(Qd(d));if(!g){f(m,Math.min(10,Math.ceil(x*(d.boost?148:76))),.56,M,.124,3.4),_<.15&&(d.key==="snow"||d.key==="meadow"||d.key==="tide")&&f(m,Math.ceil(x*165),1.28,b,.16,4.96);for(let v of d.events)(v.type==="star"||v.type==="skim"||v.type==="ring")&&f(m.clone().add(Bt(0,.73,-.61)),v.type==="star"?12:47,.54,M,.193,8.7),["revive","jump","skill"].includes(v.type)&&f(m,v.type==="jump"?32:84,1.42,v.type==="revive"?Te(16773030):M,.248,11),(v.type==="hit"||v.type==="land")&&f(m,63,.64,v.type==="hit"?Te(16726040):b,.262,10.7)}for(let v=0;v<680;v++){let y=r[v];v<360?((!y.life||y.z>m.z+2||y.z<m.z-83)&&(y.x=m.x+(s()-.5)*52,y.y=m.y-4+s()*22,y.z=m.z-(y.life?63+s()*18:s()*78),y.color.copy(b),y.size=.031+s()*.185,y.life=1),y.x+=.68*x*Math.sin(v+d.time),y.y+=x*(d.key==="rift"?4:d.key==="orbit"?.04:-1.63)):y.age<y.life&&(y.age+=x,y.x+=y.v.x*x,y.y+=y.v.y*x,y.z+=y.v.z*x,y.v.y-=x*10);let T=v<360?!g||v<83:y.age<y.life;h[3*v]=y.x,h[3*v+1]=y.y,h[3*v+2]=T?y.z:m.z+30,c.set([y.color.x,y.color.y,y.color.z,y.size*(1-y.age/(y.life||1))],4*v)}o.attributes.position.needsUpdate=!0,o.attributes.shine.needsUpdate=!0}}function tp(n,t){let e=bv(n,t),i=jd(n,t),s=Mv(n,t),r=Sv(n,t),a=new Oe(new di(3.66,4.71),t.shader(`
    uniform float strength;
    void main(){
      float t=length(tex-.5)*2.;
      gl_FragColor=vec4(.03,.05,.20,.67*strength*pow(max(0.,1.-t),1.85));
    }`,{transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2},{strength:{value:1}}));return n.add(a),{update(o,h,c,l,u,f,d,m,x,p){e.update(o),i.update(o,c,d,m,l),s(o,c,u,l),p||r(o,c,h,f,d,u);let g=o.key==="city"&&o.d%336>147&&o.d%336<282;a.visible=u<.98&&!g&&!o.items.some(_=>_.type==="gap"&&_.d<=o.d&&_.d+_.width>o.d),a.position.fromArray(ee(o,o.d,o.x,.104)),a.material.uniforms.strength.value=(1-u)*Xt(1-x*.19,0,1),a.rotation.set(-Math.PI/2+m,0,0),a.rotateY(.01)},dispose(){e.dispose(),i.dispose()}}}var Rn=[-1,1],We=16758350,Be=1515835,uo=12338729,ps=544862,Ph=16771213;function Dh(n,t,e,i,s,r=!1){let a=ee(t,e-2,i,s),o=ee(t,e+2,i,s);n.position.fromArray(ee(t,e,i,s)),n.rotation.set((r?-1:1)*Math.atan2(o[1]-a[1],4),-Math.atan2(o[0]-a[0],4)+(r?Math.PI:0),0,"YXZ")}function ep(n,t){let e=new de,i=new It,s=new It;i.box([0,1.55,0],[4.28,.57,13],Be),i.box([0,1.77,0],[4.46,.24,13.2],uo),i.box([0,1.92,0],[4.51,.128,13.27],We);for(let h of Rn){for(let c of[-4.8,-2.4,2.4,4.8]){let l=h*1.91;i.rod([l-.25,.99,c],[l+.25,.99,c],1.01,1.01,Be,14),i.rod([l,.99,c],[l+h*.28,.99,c],.881,.881,uo,14),i.rod([l,.99,c],[l+h*.327,.99,c],.39,.39,We)}i.box([h*2.29,.72,0],[.11,.18,9.85],We),s.box([h*1.69,1.37,6.53],[.54,.42,.11],Ph)}let r=t?-2:6.3,a=(r-6.3)/2,o=r+6.3;if(i.box([0,3.54,a],[4.12,3.31,o],t?uo:ps),i.box([0,4.033,a],[4.17,1.72,o+.028],We),i.box([0,5.31,a],[4.57,.23,o+.33],Be),i.rod([0,5.26,a-o*.5],[0,5.26,a+o*.5],1.38,1.38,ps,16),!t)for(let h=-5.28;h<r;h+=2.06)i.rod([0,5.26,h-.71],[0,5.26,h-.632],1.405,1.405,11433283,16);for(let h of Rn){for(let c of[2.17,2.96,5.05,5.39])i.box([h*(c>5?2.28:2.08),c,a],[.075,.067,o+.05],We);for(let c=-5.28;c<r;c+=2.06){i.box([h*2.103,4.07,c],[.064,1.53,1.83],Be);let l=(f,d)=>[h*2.143,4.07+f,c+d],u=Yt(16756305,.84+.16*Math.sin(c*4.4));s.face([l(-.64,-.78),l(-.64,.78),l(.64,.78),l(.64,-.78)],[u,16772522,16766321,16756814]),i.box([h*2.165,4.36,c],[.061,.083,1.61],Be),i.box([h*2.175,3.36,c],[.166,.093,1.88],We),i.box([h*2.122,2.56,c],[.04,.42,.42],We,[.785,0,0]),i.box([h*2.161,2.56,c],[.048,.265,.265],ps,[.785,0,0]),i.box([h*2.12,4.07,c-.98],[.14,2.18,.131],Be),i.box([h*1.79,5.49,c],[.69,.14,1.94],Yt(4688e3,.81+.2*Math.sin(c))),i.box([h*2.18,4.07,c],[.08,1.35,.092],ps)}for(let c of[r+.045,-6.34])s.box([h*1.071,4.12,c],[1.41,1.27,.065],Ph),i.box([h*1.071,4.1,c],[.075,1.43,.11],ps),i.box([h*1.071,4.39,c],[1.53,.08,.11],ps),i.box([h*1.79,2.76,c],[.23,.95,.13],Be),s.box([h*1.79,2.85,c],[.19,.33,.16],16733984)}if(t){i.rod([0,3.36,-2.05],[0,3.36,6.27],1.64,1.64,ps,24);for(let h of[-1.91,.16,2.23,4.29,6.11])i.rod([0,3.36,h],[0,3.36,h+.137],1.69,1.69,We,24);i.rod([0,3.36,6.23],[0,3.36,6.58],1.56,1.43,Be,24),i.ring([0,3.36,6.59],1.22,.093,We),i.rod([0,3.36,6.52],[0,3.36,6.714],.57,.61,We,12),s.ball([0,3.36,6.711],[.49,.49,.21],16775084),i.ball([0,4.71,.39],[.71,1.4,.71],We),i.rod([0,4.74,4.39],[0,6.79,4.39],.69,.557,Be,14),i.rod([0,6.58,4.39],[0,7.46,4.39],.543,1.071,uo,14),i.rod([0,7.46,4.39],[0,7.61,4.39],1.13,1.13,We,14);for(let h=-5;h<=5;h++)i.rod([h*.347,1.67,6.574],[h*.42,.46,7.54],.081,.11,uo,5);for(let h of Rn)i.rod([h*1.69,3.51,-2],[h*1.69,3.51,6.4],.126,.126,We)}return i.attach(e,n.porcelain),s.attach(e,n.clear),e}function*wv({group:n,paint:t,run:e,base:i,stone:s,glow:r}){for(let l of Rn)for(let u=0;u<336;u+=3){u%84===0&&(yield);let f=i+u,d=l*11.51,m=(p,g,_=0)=>ee(e,f+_,d+p,-3.7+g),x=(p,g,_,b)=>{s.face([m(p-g,_),m(p+g,_),m(p+g,_,3),m(p-g,_,3)],b)};x(0,2.78,-.32,5978431);for(let p=0;p<3;p++)s.face([m(-2.47,-.183,p),m(2.47,-.183,p),m(2.47,-.183,p+.477),m(-2.47,-.183,p+.477)],10246192);for(let p of Rn)x(p*1.93,.161,0,We),s.face([m(p*2.78,-.33),m(p*2.78,-2.1),m(p*2.78,-2.1,3),m(p*2.78,-.33,3)],4796731),u%18===0&&s.box(m(p*1.32,-10),[.69,17,.96],5648441)}yield;let o=ep(t,!0);yield;let h=ep(t,!1),c=Rn.map((l,u)=>{let f=Array.from({length:6},(_,b)=>(b?h:o).clone());n.add(...f);let d=new de;n.add(d);let m=t.steam??(t.steam=t.shader(`
      void main(){
        vec2 uv=tex-.5;
        float eddy=grit(world.xy*.146+uv*.52-vec2(clock*.013,clock*.126));
        float opacity=1.-smoothstep(.18,.49,length(uv)+(eddy-.43)*.48);
        gl_FragColor=vec4(haze(mix(mist,vec3(.941,.862,.807),eddy)),opacity*.68);
      }`,{transparent:!0,depthWrite:!1})),x=new It;x.face([[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]],16777215);let p=x.mesh(m),g=Array.from({length:10},()=>p.clone());return d.add(...g),(_,b)=>{let M=u?184+_*.21:193-_*.62;for(let v=0;v<f.length;v++){let y=M+(u?-1:1)*v*13.7,T=f[v];T.visible=y>0&&y<331&&y-_>-14&&y-_<169,T.visible&&Dh(T,e,i+y,l*11.51,-3.68,!!u)}if(d.visible=M-_>-43&&M-_<140,d.visible)for(let v=0;v<g.length;v++){let y=(v*.1+b*.66)%1,T=i+M+(u?1:-1)*(4.4-y*22),E=ee(e,T,l*11.51+Math.sin(y*6)*1.17,4.12+y*10.2);g[v].position.fromArray(E),g[v].scale.setScalar((3.32+15*y)*(1-zt(.64,1,y)))}}});for(let l=3;l<69;l+=12)for(let u of Rn){let[f,d,m]=ee(e,i+l,u*5.61),x=1.17+l%7*.37;s.box([f,d+x*.5-.37,m],[1.19,x+1,1.42],12144178),s.box([f,d+x+.02,m],[1.48,.36,1.72],6043443),r.box([f,d+x-.49,m+.732],[.76,.42,.081],Ph)}for(let l=74;l<=174;l+=5){let u=i+l;for(let f of Rn){let d=(m,x)=>ee(e,u+x,m*f,.069);for(let m of[1.77,4.1])s.face([d(m-.097,0),d(m+.097,0),d(m+.097,5),d(m-.097,5)],We)}}return l=>{for(let u of c)u(l.d-i,l.time)}}function Ev(n,t){let e=new de,i=new It,s=new It,r=new It,a=13752554;function o(c,l){for(let f=0;f<l.length;f++){let[d,m,x,p,g]=l[f];for(let _=0;_<16;_++){let b=_*ie/16,M=Math.cos(b),v=Math.sin(b),y=C=>Math.abs(C)<.001?0:Math.sign(C)*Math.pow(Math.abs(C),.307),T=Math.sign(M)*Math.pow(Math.abs(M),2.3),E=Math.sign(v)*Math.pow(Math.abs(v),2.3),w=f===0?-.5:f===l.length-1?.99:f===l.length-2?.45:.09,S=c.count;if(c.point(m*y(M),d,x+p*y(v),g,0,0,T,w,E),f){let C=_===0?S+16-1:S-1;c.quad(C-16,S-16,S,C)}}}}o(i,[[.271,.966,0,2.119,Be],[.389,1.065,0,2.223,Be],[.429,1.076,0,2.266,a],[.47,1.079,0,2.261,Yt(t,.61)],[.571,1.121,0,2.297,t],[.876,1.13,0,2.296,t],[.968,1.115,0,2.251,Yt(t,.89)],[1.034,1.071,-.021,2.203,t],[1.107,1.031,-.018,1.722,t],[1.15,.127,-.01,.121,t]]),o(r,[[1.073,1.029,.136,1.624,1517384],[1.219,1.016,.146,1.53,2048612],[1.617,.94,.17,1.132,3164021],[1.66,.915,.161,1.05,5736098]]),o(i,[[1.603,.959,.17,1.146,3679826],[1.646,.944,.17,1.136,a],[1.694,.941,.159,1.079,t],[1.743,.87,.157,1.022,t],[1.784,.691,.146,.929,t],[1.79,.082,.13,.11,t]]);for(let c of Rn){for(let l of[-1.416,1.411]){let u=c*1.143;i.rod([u*.775,.391,l],[u,.391,l],.402,.402,1052193,12),i.rod([u,.391,l],[u*1.018,.391,l],.276,.276,a,12),i.rod([u*1.018,.391,l],[u*1.019,.391,l],.183,.183,Be,10),s.rod([u*1.019,.391,l],[u*1.024,.391,l],.069,.069,9238271,8)}i.rod([c*.892,1.648,-.839],[c*.993,1.061,-1.324],.043,.067,t,5),i.rod([c*.913,1.648,1.19],[c*.993,1.064,1.609],.058,.143,t,5),i.rod([c*.952,1.651,0],[c*1.044,1.046,0],.057,.07,Be,4),i.box([c*1.121,.805,.142],[.017,.029,3.72],a),i.ball([c*1.113,1.225,-.994],[.235,.093,.15],t),i.box([c*.694,.76,2.213],[.72,.198,.165],Be);for(let l=0;l<3;l++)s.box([c*(.476+l*.177),.747,2.31-l*.012],[.135,.129,.066],l===2?16750884:16720428);i.box([c*.736,.779,-2.215],[.618,.255,.22],Be),s.box([c*.748,.816,-2.326],[.553,.106,.039],10550015),i.box([c*.857,1.75,.169],[.036,.029,1.723],a)}i.box([0,.683,2.303],[.516,.217,.057],3486547),s.box([0,.692,2.339],[.43,.166,.032],16765850),i.box([0,.604,-2.275],[.96,.3,.124],Be);for(let c of[-2.35,2.35])s.box([0,.496,c],[1.6,.028,.032],16749639);let h=n.autoGlass??(n.autoGlass=n.shader(`
    void main(){
      vec3 reflection=distant()*vec3(.52,.65,.86);
      float glint=.46+.34*sin(world.x*.67-world.z*.081+N.y*5.2);
      vec3 c=mix(ink,reflection,.44+glint*.44)+vec3(.1,.168,.252)*glint;
      gl_FragColor=vec4(haze(c),1.);
    }`));return i.attach(e,n.porcelain),s.attach(e,n.clear),r.attach(e,h),e}function*Tv({run:n,base:t,group:e,paint:i,stone:s,glow:r}){let a=[];for(let l of[16726585,16755999,3964125,5961195,15627946])a.push(Ev(i,l)),yield;let o=[];for(let l of Rn){for(let u=0;u<11;u++){let f=a[(u+(l>0?0:3))%5].clone();e.add(f),f.scale.setScalar(1.64),o.push({side:l,obj:f,x:l*(u%2?10.04:13.14),start:u*36.461+(l>0?-87:38)})}for(let u=0;u<336;u+=21){let[f,d,m]=ee(n,t+u,l*15.2,-2.4);s.box([f,d+3.6,m],[.23,9.1,.231],5470356),s.rod([f,d+8,m],[f-l*3,d+9,m],.18,.11,8624837,5),r.box([f-l*3,d+8.94,m],[1.46,.211,.61],16756600)}}let h=[1,0,3].map(l=>{let u=a[l].clone();return u.scale.set(4.68,3.09,4.97),e.add(u),u}),c=[194,220,245].map(l=>{let u=n.items.find(f=>f.type==="star"&&Math.abs(f.d-t-l)<=6);return{s:l,x:(u?.x??0)*.54}});for(let l=0;l<22;l++){let u=t+107+l*1.447;for(let f of Rn){let d=ee(n,u,f*6.4,-.13),m=ee(n,u+1.49,f*6.4,-.13);s.face([d,m,[m[0],m[1]-.67,m[2]],[d[0],d[1]-.67,d[2]]],12352399)}}return l=>{let u=l.d-t;for(let{side:f,obj:d,x:m,start:x}of o){let p=x+u*(f>0?.47:-.392);if(d.visible=p-u>-9&&p-u<144&&p>=4&&p<=332,d.visible){let g=co(p);Dh(d,n,t+p,m,g-.019,f<0)}}for(let f=0;f<h.length;f++){let d=h[f],m=c[f],x=t+m.s+(u-m.s)*.124;d.visible=u>32&&u<269,d.visible&&Dh(d,n,x,m.x,-5.675)}}}function Av({group:n,run:t,base:e,paint:i,art:s}){let r=new It,a=16306586,o=10306091,h=1520724;r.rod([0,0,-9.2],[0,0,3],.824,2,a,21),r.rod([0,0,2],[0,0,5.73],2.06,1.62,a,21),r.rod([0,0,5.53],[0,0,6.07],1.7,1.48,o,21),r.rod([0,0,6.04],[0,0,6.51],1.48,1.32,Be,21),r.ball([0,1.46,2.61],[1.55,1.348,2.141],h),r.ball([0,1.798,2.25],[1.61,1.087,1.09],o),r.ball([0,0,6.67],[.67,.67,.68],We);for(let u of Rn){r.rod([0,.093,6.72],[u*2.51,u*2.972,6.94],.191,.367,Be,7),r.rod([u*2.31,u*2.81,6.94],[u*2.649,u*3.124,6.96],.399,.247,We,7),r.box([u*3.151,.1,-8.39],[6.28,.27,2.37],o,[0,u*.26,0]);let f=u>0?-.24:.146;r.box([u*5.22,.32,1.26],[10.28,.513,3.58],a,[0,u*.147,f]),r.box([u*8.61,.32+f*u*3.39,.76],[1.7,.58,3.63],o,[0,u*.147,f]);for(let d=0;d<5;d++){let m=.63-d*1.519;r.ball([u*(1.64+.099*m),.571,m],[.14,.393,.428],h)}}r.face([[0,0,-10],[0,4.84,-10],[0,5.08,-9.26],[0,0,-5.26]],o),r.box([0,3.426,-9.3],[.207,.38,1.77],a),r.rod([0,0,-6.25],[0,0,-5.48],1.217,1.299,o,21);let c=r.attach(n,i.stone),l=ee(t,e+289,-16,.55);c.position.fromArray(l),c.rotation.set(-.08,.95,-.28),c.scale.setScalar(1.39);for(let u=0;u<4;u++)s.put("foliage",3,l[0]-12+u*3,l[1]+2,e+294,14,12,u*.12)}function*np(n){if(n.key==="rail")return yield*wv(n);if(n.key==="city")return yield*Tv(n);n.key==="meadow"&&Av(n)}var Cv=`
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
`;function Rv(n,t=!1){let e=t?"wishAura":"wishPaper";return n[e]??(n[e]=n.shader(Mh+(t?`
    void main(){
      float a=pow(max(0.,1.-length(tex)*.28),3.4);
      gl_FragColor=vec4(ink,a*.47*(1.-smoothstep(100.,167.,range)));
    }`:"void main(){gl_FragColor=vec4(haze(ink),1.);}"),{vertexShader:Cv,...t?{transparent:!0,blending:yn,depthWrite:!1}:{}},{motion:{value:1}}))}function Lc(n,t,e,i,s){return(r,a)=>{let o=n.count;for(let h=0;h<r.length;h++){let[c,l,u=0]=r[h];n.point(...t,Array.isArray(a)?a[h]:a,e,i,c*s,l*s,u*s)}r.length===4?n.quad(o,o+1,o+2,o+3):n.indices.push(o,o+1,o+2)}}function Iv(n,t,e,i,s){let r=Lc(n,t,0,i,e),a=16767584;for(let o of[-1,1]){let h=[[0,1.06,0],[o*.16,.47,.1],[o*.56,.67,.15],[o*.47,.28,.1],[o*.84,.36,.27],[o*.46,-.14,.21],[o*.55,-.3,.1],[0,-.25,0]];for(let c=0;c<h.length-1;c++)r([[0,.03,.18],h[c],h[c+1]],[Yt(s,.66),s,c%2?a:s])}r([[0,.11,.19],[-.05,-.25],[.07,-.63]],a)}function Pv(n,t,e,i,s){for(let r of[-1,1]){let a=Lc(n,t,r,i,e),o=[0,0,.04],h=[r*.83,.11,.59];a([o,[r*.67,.16,.72],h,[r*.98,.08,.37]],[4732006,s,16774826,2828373]),a([o,[r*.98,.08,.37],[r*.86,0,-.04],[r*.39,.04,-.19]],[16774068,3483746,s,6504311]),a([o,[r*.54,.03,-.1],[r*.74,-.04,-.52],[r*.3,0,-.41]],[3221859,s,16772530,s]),a([o,[r*.06,.04,-.32],[0,0,-.63]],3547976)}}function Dv(n,t,e,i,s){let r=Lc(n,e,2,s,i);Lc(t,e,3,s,1)([[-3.55,-3.55],[3.55,-3.55],[3.55,3.55],[-3.55,3.55]],16754232);let o=[[-.54,.26,8398657],[-.47,.29,16759366],[-.37,.42,16740918],[-.08,.49,16759625],[.24,.52,16769418],[.49,.46,16733776],[.55,.4,10167856],[.62,.39,16759636]];for(let h=0;h<8;h++){let c=(l,u)=>[Math.cos(l*ie/8)*o[u][1],o[u][0],Math.sin(l*ie/8)*o[u][1]];for(let l=1;l<o.length;l++){let u=o[l-1][2],f=o[l][2];r([c(h,l-1),c(h+1,l-1),c(h+1,l),c(h,l)],[u,Yt(u,.84),Yt(f,.86),f])}}r([[-.1,-.51],[.1,-.51],[.06,-.81],[0,-.99]],[14041647,16738086,16760399,16767592])}function ip({base:n,key:t,group:e,paint:i,run:s}){let r=t==="bough",a=t==="meadow"||t==="falls";if(!r&&!a&&!(t==="rail"||t==="city"))return null;let h=fn(s.seed^Math.imul(n+11,7219555)),c=new It,l=new It,u=r?308:a?144:106;for(let d=0;d<u;d++){let m=ie*h(),x=d%2?1:-1,p=n+6+322*h();if(r){let g=x*(2.75+8*h());Iv(c,ee(s,p,g,1.5+7*h()),.07+h()*.17,m,[16737307,16759078,16749597,16537652][d%4])}else if(a){let g=x*(3.81+h()*6);Pv(c,ee(s,p,g,1.42+h()*(t==="falls"?6:2.5)),.14+.34*h(),m,[6616831,6917631,16231167,16763477][d%4])}else{let g=x*(8+18*h());Dv(c,l,ee(s,p,g,9+19*h()),.72+h()*.68,m)}}let f=[];for(let[d,m]of[[c,!1],[l,!0]]){if(!d.count)continue;let x=Rv(i,m),p=d.attach(e,x);p.geometry.boundingSphere.radius+=8,f.push(x)}return(d,m,x)=>{for(let p of f)p.uniforms.motion.value=x?0:1}}var vn=[-1,1];function ms(n,t,e,i=18){let s=Bt(1,0,0);for(let r=0;r<t.length;r++){let[a,o,h,c,l]=t[r],u=t[Math.max(r-1,0)],f=t[Math.min(t.length-1,r+1)],d=Bt(...f).sub(Bt(...u)).normalize(),m=d.clone().cross(s).normalize();s=m.clone().cross(d).normalize();let x=(f[3]-u[3])/Math.max(.01,Bt(...f).distanceTo(Bt(...u)));for(let p=0;p<i;p++){let g=p*ie/i,_=Math.cos(g),b=Math.sin(g),M=Bt(a,o,h).addScaledVector(s,_*c).addScaledVector(m,b*l),v=s.clone().multiplyScalar(_).addScaledVector(m,b).addScaledVector(d,-x).normalize(),y=n.count;if(n.point(...M.toArray(),e(r,p,_,b),p/i,r/(t.length-1),...v.toArray()),r){let T=p===0?y+i-1:y-1;n.quad(T-i,y-i,y,T)}}}}function Lh(n,t,e,i,s,r){for(let a of vn)n.ball([a*t,e,i],[s*.631,s,s*1.08],3152675),n.ball([a*(t+s*.29),e,i-.01],[s*.634,s*.77,s*.85],r),n.ball([a*(t+s*.57),e,i-s*.19],[s*.462,s*.655,s*.523],1052969),n.ball([a*(t+s),e+s*.35,i-s*.27],[s*.12,s*.166,s*.166],16775150)}function*Lv({group:n,paint:t,base:e,run:i}){let s=new de;n.add(s);let r=new It;ms(r,[[0,1,-9,.03,.03],[0,1.51,-8.52,.8,.92],[0,1.54,-7.45,1.27,1.41],[0,1.16,-6.7,1.51,1.6],[0,.67,-5.63,1.91,1.73],[0,.2,-4.28,2.58,2.1],[0,0,-2.1,3.2,2.34],[0,0,.2,3.33,2.44],[0,.04,2.41,2.6,1.85],[0,.23,4.64,1.07,.95],[0,.3,6,.21,.32]],(h,c,l,u)=>h<5?Fe(12683870,16775124,(u+1)*.49):Fe(4596024,10048809,(u+1)*.5),26),Lh(r,1.22,1.89,-7.84,.24,16759880),ms(r,[[0,1.04,-10.1,.018,.012],[0,1.612,-9.92,.219,.32],[0,1.685,-9.37,.51,.52],[0,1.46,-8.34,.87,.69]],()=>15903286);for(let h=0;h<11;h++){let c=(h-5)/5;r.ball([c*1.76,.37,7.04-Math.abs(c)*.62],[.64,.19,3.87],h%2?16769189:16773068,[.049,c*.397,0])}for(let h=0;h<9;h++){h%3===0&&(yield);let c=h/9;for(let l=-5;l<=5;l++){let u=l/5,f=-4.39+c*7.78,d=2.85-.97*Math.abs(c-.58),m=u*d,x=2.22-.71*Math.abs(c-.61)-.94*u*u,p=Fe(12018982,5841706,(h%2?.25:.35)+Math.abs(u)*.49);r.ball([m,x,f],[.39,.22,1.13],p,[.05+c*.199,.15*u,-.43*u])}}for(let h=0;h<3;h++)for(let c=-7;c<=7;c++){let l=(c+h*.38)*.188,u=Math.cos(l),f=Math.sin(l),d=f*(1.84+h*.28),m=.79-h*.195+u*(1.72+h*.23),x=Yt([16774359,16768141,12679227][h],.85+.108*u+.065*Math.cos(c*13.1)),p=-5.91+h*.51,g=[d*1.23,m-.25+.141*u,p+1.47+.15*Math.cos(c*3)],_=[d*.83,m-.138,p-.39],b=[d,m+.062,p+.32];for(let M of vn){let v=[d+M*.42*u,m-M*.432*f,p+.37];r.face([_,v,b],[x,Yt(x,.83),Yt(x,1.1)],M>0),r.face([b,v,g],[Yt(x,1.1),Yt(x,.83),x],M>0)}}let a=t.plumage??(t.plumage=t.shader(`
    void main(){
      float strands=grit(vec2(tex.x*1.7+tex.y*.38,tex.y*.44));
      float barbs=grit(vec2(tex.x*11.6+tex.y*4.1,tex.y*1.74));
      vec3 c=lit(ink,normalize(N),.43)*(.76+.28*strands+.23*barbs);
      gl_FragColor=vec4(haze(c),1.);
    }`));r.attach(s,a);let o=[];for(let h of vn){yield;let c=new It;for(let l=0;l<3;l++)for(let u=0;u<20;u++){let f=u/19,d=(1.68+f*(11.1-l*1.12))*h,m=d+h*(.78+5.41*f*f)*(1-.22*l),x=-3.1+Math.pow(f-.48,2)*4,p=x+(8.21-2.66*l)*(1-.22*f*f)+.29*Math.sin(u*6.7),g=1.14+.46*l+.21*Math.sin(f*4),_=g+.7*f*f-.56,M=Yt(l===2?14451769:l===1?9193768:6566467,.79+.13*Math.cos(u*3)+.14*Math.sin(u*.83)),v=[d,g+.149,x-.22],y=[m,_,p],T=[(d+m)*.5+h*.22,(g+_)*.5+.081,(x+p)*.5];for(let E of vn){let w=h*E*(.58+f*.29),S=[d+w,g,x],C=[T[0]+w,T[1]-.117,T[2]],P=[m+w*.67,_-.17,p-.71];c.face([v,T,C,S],[M,M,Yt(M,.64),M],E*h>0),c.face([T,y,P,C],[M,l===0?3152430:16759126,Yt(M,.77),M],E*h>0)}c.rod(v,T,.026,.031,l===2?13141833:10514763,4),c.rod(T,y,.041,.003,l===0?9920849:16764027,4)}c.ball([h*6,.77,-1.18],[6.78,.912,2.37],9390629,[0,-h*.024,.046*h]),o.push(c.attach(s,a))}return(h,c,l)=>{let u=h.d-e;if(s.visible=u>-70&&u<308,!s.visible)return;let f=zc(u),d=32*(1-zt(20,131,u))+zt(198,302,u)*67,m=ye(i,h.d+d),x=zt(198,302,u),p=(1-zt(11,136,u))*21-x*32,g=Math.sin(h.time*1.21);s.position.set(m.x+p,m.y-2.52+f*.02+(1-f)*(-4.23+g*3+x*21),-h.d-d),s.rotation.y=.18+x*.58,s.rotation.z=(1-f)*(.17*g+.27*x);for(let _=0;_<2;_++)o[_].rotation.z=vn[_]*(.12+g*(l?.05:.16))*(1-f*.78)}}function Nv({group:n,paint:t,base:e,run:i,rng:s,key:r}){let a=new It,h=r==="tide"||r==="falls"?16775407:3355726;a.ball([0,0,0],[.131,.136,.514],h),a.rod([0,.066,-.36],[0,.02,-.737],.1,.002,16764491,5),a.face([[0,0,.123],[-.22,.092,.71],[.22,.092,.71]],h);let c=new It;c.face([[0,0,-.24],[.38,.22,-.34],[1.31,.14,.231],[.54,.189,.152],[0,0,.177]],[h,h,5259352,h,h]);let l=new de;a.attach(l,t.porcelain);let u=c.attach(l,t.porcelain),f=u.clone();f.scale.x=-1,l.add(f);let d=r==="cloud"?21:10,m=[];for(let x=0;x<d;x++){let p=l.clone();p.scale.setScalar(.48+s()*.826);let g=x%2===0?-1:1;m.push({bird:p,offset:(x+2)*1.637*g,phase:s()*ie,level:s()*3.5}),n.add(p)}return x=>{let p=x.d-e,g=e+(r==="tide"?112:r==="cloud"?51:68)+p*.657,_=ye(i,g);for(let b=0;b<d;b++){let{bird:M,phase:v,offset:y,level:T}=m[b],E=g-Math.abs(y)*.57;if(M.visible=E-x.d>-4&&E-x.d<152,!M.visible)continue;let w=x.time+v;M.position.set(_.x+y+Math.sin(p*.017)*3.3,_.y+T+Math.cos(w*.841)*1.13+3.24,-E),M.rotation.set(.064,Math.sin(p*.021+v*.31)*.42,.203*Math.sin(w));let S=.217+.51*Math.cos(w*4.66);M.children[1].rotation.z=S,M.children[2].rotation.z=-S}}}function sp({group:n,run:t,base:e,paint:i},s,r,a){let o=new de;n.add(o);let h=new It,c=new It,l=(d,m,x,p)=>p<-.56?13876079:Fe(2316373,6199661,(p+1)*.42+Math.sin(d*4+m*3.25)*.118);ms(h,[[0,3.2,-3.11,.24,.29],[0,3.31,-2.44,1.41,1.66],[0,3.16,-.51,1.88,2.074],[0,3.24,1.1,1.91,1.95],[0,3.24,2.45,1.51,1.4],[0,3.38,3.98,.92,.85],[0,3.29,6.14,.45,.41],[0,3.01,9,.204,.192],[0,3.72,11.3,.031,.032]],l);for(let d of vn)for(let m of vn){let x=d*1.844,p=d===m?.49:-.24;h.ball([m*1.11,2.85,x],[.83,1.33,.888],4355930),h.rod([m*1.11,3.01,x],[m*1.125,1.06,x+p],.77,.441,4550483,12),h.rod([m*1.125,1.16,x+p],[m*1.15,.17,x+p*.71],.443,.491,4021066,12),h.ball([m*1.15,.219,x+p*.71],[.513,.23,.556],3957073);for(let g=-1;g<=1;g++)h.ball([m*1.15+g*.19,.181,x+p*.71-.45],[.112,.154,.212],15517044)}h.attach(o,i.stone),ms(c,[[0,8.26,-4.36,.017,.041],[0,8.37,-4.12,.349,.231],[0,8.41,-3.72,.377,.271],[0,8.59,-3.23,.546,.567],[0,8.53,-2.78,.484,.494],[0,8.14,-2.58,.358,.38],[0,7.53,-2.52,.37,.385],[0,5.76,-2.1,.432,.494],[0,3.94,-1.82,.513,.56],[0,2.43,-1.43,.626,.63],[0,1.06,-.69,.924,.906],[0,0,0,1,1.15]],l),Lh(c,.542,8.66,-3.29,.118,16761924);for(let d of vn)c.ball([.24*d,8.462,-4.1],[.056,.05,.062],2569536),c.tube([[.25*d,8.277,-4.28],[.384*d,8.285,-3.85],[.45*d,8.319,-3.51]],.018,3096648,8);let u=c.attach(o,i.porcelain);u.position.set(0,3.11,-2.22);let f=ee(t,e+s,r*12.5,-.61);return o.position.fromArray(f),o.rotation.y=r*1.164,o.scale.setScalar(a),d=>{let m=d.time*.67+r;u.rotation.x=Math.sin(m)*.187-.18,u.rotation.z=Math.sin(m*.72)*.09}}function Uv({group:n,run:t,base:e,paint:i}){let s=new de,r=new It;n.add(s);let a=16221979,o=16772549,h=3349033;ms(r,[[0,.891,-1.32,.13,.18],[0,.98,-1.05,.386,.46],[0,.926,-.646,.38,.487],[0,.88,.097,.277,.327],[0,.89,.63,.371,.416],[0,.91,.88,.167,.246]],(u,f,d,m)=>m<-.52?o:a),r.ball([0,1.156,-1.28],[.38,.363,.369],a);for(let u of vn){r.ball([u*.23,1.437,-1.187],[.134,.128,.086],h),r.ball([u*.101,1.107,-1.56],[.156,.141,.161],o),r.ball([u*.22,1.253,-1.53],[.041,.047,.042],h);for(let f=0;f<10;f++){let d=-.931+f*.172,m=.32+.07*Math.sin(f*1.053),x=[[u*.064,1.33,d],[u*m*.82,1.228,d+.021],[u*(m+.049),.95,d-.021],[u*(m+.038),.751,d+.12]];r.tube(x,.042,h,6,4)}for(let f=0;f<3;f++)r.rod([u*.338,1.27-f*.078,-1.44],[u*.399,1.39-f*.098,-1.269],.018,.034,h,4)}r.ball([0,1.19,-1.68],[.086,.051,.074],h),r.tube([[0,1,.73],[.163,1.34,1.1],[.38,1.26,1.65],[.501,1.49,1.92]],.078,a),r.ball([.501,1.49,1.92],[.096,.112,.107],h);let c=r.attach(s,i.porcelain),l=[];for(let u of vn)for(let f of vn){let d=new It;d.ball([0,-.101,0],[.137,.344,.223],a),d.rod([0,-.319,0],[0,-.86,.18*f],.123,.083,a),d.ball([0,-.872,.18*f-.061],[.116,.09,.178],o);let m=d.attach(c,i.porcelain);m.position.set(u*.234,1.061,f*.67-.131),l.push(m)}return s.scale.setScalar(2.11),u=>{let f=u.d-e;if(s.visible=f>12&&f<272,!s.visible)return;let d=e+45+f*.8,m=u.time*10,x=ee(t,d,7.8+.91*Math.sin(f*.039),-.24);s.position.fromArray(x),c.position.y=.17*Math.sin(2*m),c.rotation.x=.113*Math.sin(m);for(let p=0;p<l.length;p++)l[p].rotation.x=.72*Math.cos(m+p*1.756)}}function Ov({group:n,base:t,paint:e}){let i=new de,s=new It,r=new It;n.add(i);let a=[[-9.2,.13,.02,.04],[-8.91,.31,1.06,.95],[-8.29,.43,1.73,1.47],[-7,.42,2.15,1.87],[-5,.34,2.28,2.12],[-3,.22,2.18,2.05],[-1,.04,1.93,1.74],[1,-.07,1.44,1.36],[3,.13,.98,.82],[5,.56,.58,.49],[6.8,.94,.35,.27],[7.86,1.16,.04,.04]],o=new fi(a.map(([p,g])=>Bt(0,g,p))),h=new fi(a.map(([p,,g,_])=>Bt(g,_,p))),c=Array.from({length:45},(p,g)=>{let _=o.getPoint(g/44),b=h.getPoint(g/44);return[0,_.y,_.z,b.x,b.y]});ms(s,c,(p,g,_,b)=>Fe(6769815,16759457,zt(.22,-.58,b)),36);let l=16772005,u=16776153;for(let p of vn){let g=(b,M)=>{let[,v,y,T,E]=c[b];return[p*Math.cos(M)*(T+.025),v+Math.sin(M)*(E+.025),y]};for(let b=0;b<6;b++){let M=c.slice(2,28).map((v,y)=>g(y+2,-.15-b*.175*Math.sin(.105*y+.25)-.19*Math.sin(.102*y)));s.tube(M,b===0?.033:.021,b===0?u:l,34,4)}for(let b=0;b<3;b++){let M=c.slice(10,42).map((v,y)=>g(y+10,.46+.26*b+.26*Math.sin(y*.21+b*.85)));s.tube(M,.022,l,37,4);for(let v=1;v<32;v+=5)s.ball(M[v],[.07,.09,.083],u)}let _=g(15,-.025);s.ball(_,[.12,.181,.27],l),s.ball([_[0]+p*.054,_[1],_[2]],[.12,.136,.21],1250868),s.ball([_[0]+p*.166,_[1]+.034,_[2]-.072],[.04,.055,.066],u);for(let b of[!1,!0]){let M=(v,y)=>{let T=Math.sin(v*Math.PI),E=v*(1-v),w=(b?.36:.24)*(1-v)+T*(b?1.28:1.05),S=b?v*4.74:1.75+3.15*v+T*.68,C=b?.99+.62*v+.42*v*v-.31*T:-.36-2.94*v-.53*T,P=b?7.18+v*2.18-2.07*E:-3.35+5.34*v-2.1*E;return[p*(S-.26*y*w),C+.34*y*w+.21*T*(1-y*y),P+y*w]};for(let v=0;v<18;v++){let y=v/18,T=(v+1)/18;for(let E=0;E<6;E++){let w=E/3-1,S=(E+1)/3-1;s.face([M(y,w),M(T,w),M(T,S),M(y,S)],[8156348,9662372,15247273,9931980],p<0)}}for(let v of[-1,-.35,.45,1])s.tube(Array.from({length:18},(y,T)=>M(T/17,v)),Math.abs(v)===1?.047:.019,l,23,5)}for(let b=0;b<4;b++){let M=Array.from({length:25},(v,y)=>{let T=y/24;return[p*(.23+(1.2+b*.65)*T+.62*Math.sin(T*6+b)*T),1.12+T*(1+b*.55)*Math.sin(T*5+b*.72),6.9+T*(9+b*1.79)]});s.tube(M,.018+b*.004,l,36,4);for(let v=1;v<25;v+=3)s.ball(M[v],[.061,.08,.082],u),r.point(...M[v],l,.51,v)}}for(let p=0;p<160;p++){let g=p/160;r.point(Math.sin(p*14.2)*2.7,Math.cos(3.739*p)*(2.1+g*1.99)+.48,27*g-8,p%4?16768436:16775153,p%11===0?1.78:.39+.26*Math.sin(p),p*.94)}let f=`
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
      }`})),x=new Pe;return x.setAttribute("position",new he(r.positions,3)),x.setAttribute("color",new ns(r.colors,3,!0)),x.setAttribute("uv",new he(r.uvs,2)),i.add(new is(x,m)),i.scale.setScalar(2.68),(p,g,_)=>{let b=p.d-t;if(i.visible=b>-65&&b<195,!i.visible)return;let M=zt(93,137,b);i.position.set(92-.51*b-.0028*b*b,-3.8+4.1*Math.cos(b*.056)-.036*b-M*5,-t-134-b*.52),i.rotation.set(.105+.12*Math.cos(b*.071),1.23+.16*M,(_?.12:.27)*Math.sin(b*.043))}}function Fv({group:n,run:t,base:e,paint:i}){let s=new de,r=new It;n.add(s),ms(r,[[0,.1,-8.6,.4,.52],[0,.18,-8.26,1.632,1.41],[0,0,-7.3,2.11,2.02],[0,0,-5.1,2.43,2.396],[0,0,-2.12,2.07,2.22],[0,0,1.628,1.42,1.398],[0,.412,4.084,.778,.72],[0,.913,6.69,.496,.331],[0,1.037,7.24,.251,.072]],(a,o,h,c)=>c<-.18?10738134:Fe(555654,1196392,c),28),Lh(r,2.35,.018,-5.116,.174,3649511);for(let a of vn){r.ball([a*2.169,1.031,7.51],[2.73,.226,1.21],807007,[.16,-a*.5,.211*a]),r.ball([a*3.25,-.43,-1.13],[.845,.295,3.6],3638928,[.12,.62*a,0]);for(let o=0;o<7;o++)r.tube([[a*.39,-1,-8.4],[a*(.42+o*.233),-(1.95-o*.13),-7.25],[a*(.58+o*.285),-(2.47-o*.19),-5.01],[a*(.44+o*.27),-(2.21-o*.122),-2.05]],.041,5868953);for(let o=0;o<21;o++){let h=-5.8+o*.411;r.ball([a*(2-.091*h),.67+.322*Math.sin(o*3.4),h],[.087,.106,.133],12840945)}}return r.attach(s,i.porcelain),s.scale.setScalar(1.26),a=>{let o=a.d-e,h=e+106+o*.642,{x:c,y:l}=ye(t,h),u=Xt((o-102)/201,0,1);s.position.set(c-20+8*u,l-10+20*Math.sin(u*Math.PI),-h),s.rotation.set(1.01*Math.cos(u*Math.PI),.36,-.38-u*.86)}}function*rp(n){let t=[];return["snow","falls","cloud","tide"].includes(n.key)&&t.push(Nv(n)),n.key==="cloud"&&t.push(yield*Lv(n)),n.key==="meadow"&&(t.push(sp(n,99,-1,1.22)),yield,t.push(sp(n,214,1,1.18)),yield,t.push(Uv(n))),n.key==="tide"&&t.push(Fv(n)),n.key==="snow"&&t.push(Ov(n)),t}function kv({group:n,run:t,paint:e,base:i,stone:s,glow:r,rng:a}){let o=new It,h=new It,c=i+226,{x:l,y:u}=ye(t,c),f=9545677,d=15392989,m=2374508;for(let p of[13.72,15.8,19.22])o.ring([0,0,0],p,p===15.8?1.64:.21,d,[0,0,0],72),h.ring([0,0,1.11],p+.044,.086,6605311,[0,0,0],72);h.ring([0,0,1.6],15.8,.137,6414335,[0,0,0],72);for(let p=0;p<28;p++){let g=p*ie/28,_=(M,v=0,y=0)=>[M*Math.cos(g)-v*Math.sin(g),M*Math.sin(g)+v*Math.cos(g),y],b=[0,0,g];if(o.box(_(15.8),[4.4,1.41,3.9],p%2?f:m,b),o.rod(_(13),_(19.65),.361,.39,f,8),h.box(_(15.8,0,2.02),[2.54,.32,.11],p%4?5625599:16744542,b),p%7===0){o.rod(_(15.55),_(70),.94,.91,f);for(let M of[-1,1])for(let v=0;v<8;v++){let y=24+v*6,T=M*7;o.box(_(y,T),[5.69,11,.76],f,b),o.box(_(y,T,.45),[5.31,10.6,.19],1915272,b);for(let E=0;E<5;E++)h.box(_(y,T-4+E*2,.55),[5.27,.1,.032],5337789,b)}}}let x=new de;n.add(x),o.attach(x,e.stone),h.attach(x,e.clear),x.position.set(l,u+1.68,-c);for(let p=0;p<73;p++){let g=i+a()*336,_=p%2?1:-1,{x:b,y:M}=ye(t,g),v=b+_*(12+a()*54),y=M+(a()-.45)*46,T=.45+a()*5;s.rock([v,y,-g],[T,T*(.71+a()*.6),T*1.2],p%2?6639209:8817074,[g,.54,T]),p%3===0&&s.rock([v+_*T*.45,y+.25*T,-g+.35*T],[T*.38,T*.96,T],p%2?8278119:6510977,[g,T,.46])}return p=>{x.rotation.z=.29+p.time*.118}}function Bv({group:n,run:t,base:e,paint:i,rng:s,key:r}){let a=r==="rift",o=[],h=i.plume??(i.plume=i.shader(`
    void main(){
      float u=tex.x*2.-1.,v=tex.y;
      float cloud=grit(vec2(u*.57,v*2.4-clock*.77));
      float edge=smoothstep(.19,.94,cloud*.58+.68*(1.-abs(u)));
      float a=pow(max(0.,1.-abs(u)),1.8)*(1.-v);
      vec3 c=ink*(edge+.13+smoothstep(.8,1.,1.-abs(u))*.386);
      gl_FragColor=vec4(c,a*(1.-smoothstep(71.,173.,range)));
    }`,{blending:yn,transparent:!0,depthWrite:!1}));for(let c=0;c<(a?11:13);c++){let l=new It,u=new It,f=c%2?1:-1,d=!a&&c%3===0,m=d?9956863:16760171,x=a?.44+s()*.81:.51+s()*1.63,p=new de;n.add(p),l.rock([0,0,0],[.86,.928,1],a?16744756:d?14020607:16767651,[0,s(),1.7]);for(let M=0;M<10;M++){let v=ie*M/10,y=[Math.cos(v)*.742,Math.sin(v)*.741,.637];l.rock(y,[.37,.37,.54],Yt(a?8532811:6767457,.7+s()*.65),[M,1.6,-M])}l.attach(p,i.porcelain);for(let M=0;M<5;M++){let v=M/4,y=(a?4.4:20.2)*(.74+.51*s()),T=[(a?.69:1.03)*f*y,y*(.39+v*.56),-y*(.68+v*.48)],E=M===1?5:1.6,w=u.count;u.point(1.18,-1.04*f,0,16767650,0,0),u.point(-1.18,1.04*f,0,16775662,1,0),u.point(T[0]-E,T[1]+E*f,T[2],m,1,1),u.point(T[0]+E,T[1]-E*f,T[2],d?4553714:16731172,0,1),u.quad(w,w+1,w+2,w+3)}u.attach(p,h);let g=36+c*(a?29:23),_=e+g,b=ye(t,_);o.push({m:p,lead:g,d:_,frame:b,size:x,side:f,offset:9+s()*21,rise:s()*11})}return c=>{for(let{m:l,d:u,lead:f,frame:d,size:m,side:x,offset:p,rise:g}of o){let b=(c.d-e-f+23)/87,M=d.x+x*(p+Math.max(0,-b)*33),v=d.y+(a?-15+(g+11)*Math.sin(Math.PI*Xt(b+.32,0,1)):g-5-b*22);l.position.set(M,v,-u+b*(a?3:13)),l.scale.setScalar(m*(.82+.19*Math.sin(c.time*5+f))),l.visible=b>-1.45&&b<.61&&(!a||b>-.32)}}}function zv({run:n,group:t,base:e,paint:i}){let s=new It,r=new It,a=e+336+9;for(let h=0;h<3;h++){let c=9+h*.677,l=h===1?16768380:16751680;s.ring([0,0,0],c,h===1?.083:.039,l,[0,0,0],96);for(let u=0;u<36;u++){let f=ie*u/36,d=Math.cos(f),m=Math.sin(f);if(h===1&&s.rod([d*(c-.286),m*(c-.286),0],[d*(c+.29),m*(c+.29),0],.041,.041,16768410,4),h===2&&u%3===0){let x=[d*c,m*c,0],p=(g,_)=>[g*d-m*_,g*m+d*_,0];for(let g of[-1,1])r.face([p(8.42,0),p(c,.428*g),x],[16762474,16762726,16777215]),r.face([x,p(c,.428*g),p(u%9===0?14.36:12.23,0)],[16777215,16760394,16767582])}}}let o=new de;return s.attach(o,i.clear),r.attach(o,i.clear),o.position.set(0,1.15,-a),t.add(o),h=>{o.rotation.z=h.time*.13%ie}}function*Vv({run:n,group:t,base:e,paint:i,rng:s}){let r=i.funnel??(i.funnel=i.shader(`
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
    }`,{transparent:!0,depthWrite:!1})),a=[],o;for(let[h,c]of[[99,-1],[219,1]]){let l=e+h,{x:u,y:f}=ye(n,l),d=new It,m=new It,x=(g,_,b)=>{let M=ie*g,v=(2.13+Math.pow(_,2.97)*31.72)*b,y=.67*Math.cos(_*19.54+M*3)+.31*Math.sin(_*59+M*5);return[(v+y)*Math.cos(M)+2.83*Math.sin(_*7.3),_*76-39,(v+y)*Math.sin(M)+1.72*Math.sin(_*11.6)]};if(!o)for(let g of[.82,1,1.31]){yield;for(let _=0;_<=70;_++)for(let b=0;b<=48;b++){let M=_/70,v=b/48,y=d.count;d.point(...x(v,M,g),g===1?16777215:g<1?13553358:10132122,v,M,Math.cos(v*ie),-.63*M*M,Math.sin(v*ie)),_&&b&&d.quad(y-50,y-49,y,y-1)}}yield;for(let g=0;g<236;g++){let _=.12+s()*.76,b=s(),M=1.1+.99*s(),v=x(b,_,M),y=x(b+.003,_+.009,M+.027),T=x(b+.007+s()*.05,_+.004,M);m.face([v,y,T],[10650301,g%4?16772043:15960864,14019839])}let p=new de;t.add(p),o||(o=d.mesh(r)),p.add(o.clone()),m.attach(p,i.clear),p.position.set(u+c*24,f,-l),a.push(p)}return(h,c,l)=>a.forEach((u,f)=>{u.rotation.y+=c*(f?1.32:1.52)*(l?.25:1)})}function*op(n){let t=yield*rp(n);yield;let e=ip(n);e&&(t.push(e),yield);let i=yield*np(n);return i&&t.push(i),(n.key==="orbit"||n.key==="rift")&&t.push(Bv(n)),n.key==="orbit"&&(yield,t.push(kv(n)),n.base+336>=n.run.length&&t.push(zv(n))),n.key==="cloud"&&t.push(yield*Vv(n)),(...s)=>t.forEach(r=>r(...s))}function ap(n,t={}){let e=new Ac({canvas:n,context:t.context,antialias:t.antialias??!0,alpha:!1,powerPreference:"high-performance"});e.setClearColor(2703449);let i=new Fr,s=Eh(),{camera:r}=s,a=Fd(),o=qd(e,t),h=Xd(i,a,o),c,l,u=Eh(),f=Zd(a),d=tp(i,a),m=Gd(a,o),x=0,p=0,g=1,_=1,b=0,M=0,v,y=new Map;function T(U,O){x=U,p=O,g=Math.min(t.dpr||globalThis.devicePixelRatio||1,2,Math.sqrt((t.maxPixels||237e4)/(x*p)))*_,r.aspect=x/p,r.updateProjectionMatrix(),e.setSize(Math.max(2,Math.round((t.rotated?p:x)*g)),Math.max(2,Math.round((t.rotated?x:p)*g)),!1)}function E(U){let O=y.get(U);O&&(O.tasks?.return(),ro(O.group),y.delete(U))}function*w(U,O){let H={key:un(v,U),base:U*336,group:O,run:v,mat:m,paint:a,rng:fn((U+1)*1477^v.seed),stone:new It,glow:new It,art:new Pc(O,h.atlasMaterials)};yield*Hd(H),yield,yield*$d(H,f),yield;let k=yield*op(H);return yield,H.art.finish(),H.stone.count&&H.stone.attach(O,a.stone),yield,H.glow.count&&H.glow.attach(O,a.clear),k}function S(U,O){if(U*336>=v.length)return;let N=y.get(U);if(!N){let H=new de;N={group:H,tasks:w(U,H)},y.set(U,N)}if(N.tasks)do{let H=N.tasks.next();if(H.done){N.update=H.value,N.tasks=null,i.add(N.group);return}}while(--O>0)}async function C(U,O){await o.ready(U,O),h.bind()}function P(U){for(let O of y.keys())E(O);c&&ro(c.root),c=wh(a,U.stats,U.style),i.add(c.root),l&&ro(l.root),l=null,U.rival&&(u.reset(),l=wh(a,{...U.stats,hero:"hare"},{\u76AE\u80A4:"moonboard"}),l.side=1,i.add(l.root)),v=U,s.reset(),b=M=0,S(v.index,1/0)}function L(U,O,N=0){let{current:H,wing:k,jump:z,pos:X,rotation:rt,slope:j,roll:at,landing:yt,cameraYaw:vt,pitch:J,bank:it,boost:ut}=s.track(v,U,O);y.has(v.index)||S(v.index,1/0),H.s>25&&(E(v.index-1),S(v.index+1,H.s>=100?1/0:Math.ceil(20*U)));for(let Y of y.values())Y.update?.(v,U,O);if(N>0){let Y=1-Math.exp(-4*N);X.y-=13.5*N*N+N,X.z-=Y*2,X.x+=Y*.19*v.vx,rt.x-=N*1.61,rt.z+=N*.88,r.rotation.x-=.49*N,r.position.z-=Y*1.55,r.position.y-=Y*.44}if(c.root.position.copy(X),c.root.rotation.copy(rt),c.pose(v,k,z,yt,O),l){let Y=v.rival,nt=Y.d-v.d;if(l.root.visible=Y.status==="playing"&&nt>-3.6&&nt<80,l.root.visible){let F=u.track(Y,U,O),{scale:R,side:st}=Wd(F,v,Y,l.side);l.side=st,l.root.position.copy(F.pos),l.root.scale.setScalar(R),l.root.rotation.copy(F.rotation),l.pose(Y,F.wing,F.jump,0,O)}}let Ct=t.rotated?n.width:n.height;if(a.uniforms.viewport.value.set(t.rotated?n.height:n.width,Ct),h.update(v,r.aspect,vt,J,it,ut),d.update(v,U,X,at,k,Ct,O,j,z,N),t.render?t.render(e,i,r):e.render(i,r),U>0&&U<.119&&v.time>1&&(M+=U,b++,b>=90)){let Y=_;M>3.42?_=Math.max(.68,_-.12):M<1.67&&(_=Math.min(1,_+.06)),Y!==_&&T(x,p),b=M=0}}return{renderer:e,prepare:C,start:P,resize:T,draw:L,stats(){let{render:U,memory:O}=e.info;return{calls:U.calls,triangles:U.triangles,geometries:O.geometries,textures:O.textures,landscapes:y.size,preparing:[...y.values()].some(N=>N.tasks),pixels:[n.width,n.height]}},dispose(){for(let U of y.keys())E(U);ro(i),o.clear(),d.dispose(),h.dispose(),a.dispose(),e.dispose()}}}var xi=Math.PI/180;function Gv(n,t,e){let i=Math.sin(t*xi)*Math.cos(n*xi),s=Math.sin(n*xi),r=Math.cos(t*xi)*Math.cos(n*xi),a=Math.cos(e*xi),o=Math.sin(e*xi);return{roll:Math.asin(Xt(i*a+s*o,-1,1))/xi,pitch:Math.atan2(s*a-i*o,r)/xi}}function cp(n,t){let e=(n+540)%360-180;return Math.sign(e)*Xt((Math.abs(e)-2.2)/(t-2.2),0,1)}function Hv(n,t){return{steer:cp(t.roll-n.roll,17),throttle:cp(n.pitch-t.pitch,19)}}function Wv(n,t,e,i){let s=(t-n.left)/n.width,r=(e-n.top)/n.height;return i?{x:r,y:1-s}:{x:s,y:r}}function lp(n,t,e){function i(){let s=Math.max(innerWidth,1),r=Math.max(innerHeight,1),a=r>s,[o,h]=a?[r,s]:[s,r];n.dataset.rotated=String(a),n.dataset.tablet=String(o/h<1.67),n.style.width=o+"px",n.style.height=h+"px",n.style.setProperty("--u",Math.min(o/844,h/390)+"px"),t(o,h)}window.addEventListener("resize",i,{signal:e}),window.visualViewport?.addEventListener("resize",i,{signal:e}),screen.orientation?.addEventListener("change",i,{signal:e}),i()}function hp(n,t,{active:e,takeOver:i,notice:s,changed:r,signal:a}){let o=n.querySelector("#surface"),h=new Set,c=new Map,l=(N,H,k)=>N.addEventListener(H,k,{signal:a}),u=N=>Wv(n.getBoundingClientRect(),N.clientX,N.clientY,n.dataset.rotated==="true"),f=new Set(["ArrowLeft","ArrowRight","KeyA","KeyD","KeyS","KeyW","ArrowDown","ArrowUp","Space","KeyJ","KeyK","ShiftLeft","ShiftRight"]),d={jump:!1,skill:!1},m=N=>{e()&&(i(),d[N]=!0)};for(let N of Object.keys(d)){let H=n.querySelector("#"+N);l(H,"pointerdown",k=>{k.button===0&&(k.preventDefault(),m(N))}),l(H,"click",k=>{k.detail||m(N)})}l(window,"keydown",N=>{if(!(!e()||!f.has(N.code)||N.altKey||N.ctrlKey||N.metaKey)&&(N.preventDefault(),!N.repeat)){if(N.code==="Space"||N.code==="KeyJ")return m("jump");if(N.code==="KeyK"||N.code.startsWith("Shift"))return m("skill");h.add(N.code),i()}}),l(window,"keyup",N=>h.delete(N.code)),l(o,"pointerdown",N=>{if(!e()||N.button!==0)return;N.preventDefault();let H=u(N);o.setPointerCapture(N.pointerId),c.set(N.pointerId,{origin:H,point:H}),i()}),l(o,"pointermove",N=>{let H=c.get(N.pointerId);H&&(H.point=u(N))});for(let N of["pointerup","pointercancel","lostpointercapture"])l(o,N,H=>c.delete(H.pointerId));let x=!1,p=!1,g=null,_=null,b=0,M=0,v,y=0,T={steer:0,throttle:0},E=()=>(screen.orientation?.angle??window.orientation??0)+(n.dataset.rotated==="true"?90:0);function w(){g=null,_=null,T.steer=T.throttle=0}function S(N){if(!p||!Number.isFinite(N.beta)||!Number.isFinite(N.gamma))return;let H=E();M!==H&&(M=H,w()),_=Gv(N.beta,N.gamma,M),b=performance.now(),g||(g=_,clearTimeout(v),x&&(x=!1,t.tilt=!0,r(),s("\u5DF2\u6821\u51C6 \xB7 \u5DE6\u53F3\u503E\u659C\u8F6C\u5411")))}function C(N){y++,clearTimeout(v),window.removeEventListener("deviceorientation",S),x=p=!1,w(),N&&(t.tilt=!1,r(),s(N))}async function P(){if(x||p)return;let N=++y;x=!0;try{let H=window.DeviceOrientationEvent;if(!H||!window.isSecureContext)return C("\u4F53\u611F\u9700\u652F\u6301\u4F20\u611F\u5668\u7684\u5B89\u5168\u9875\u9762\uFF0C\u4ECD\u53EF\u62D6\u52A8");let k=typeof H.requestPermission=="function"?await H.requestPermission():"granted";if(y!==N||a.aborted)return;if(k!=="granted")return C("\u672A\u53D6\u5F97\u4F53\u611F\u6743\u9650\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8");p=!0,w(),window.addEventListener("deviceorientation",S,{signal:a}),v=setTimeout(()=>{x&&C("\u672A\u6536\u5230\u4F53\u611F\u6570\u636E\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8")},2500)}catch{N===y&&C("\u65E0\u6CD5\u4F7F\u7528\u4F53\u611F\uFF0C\u53EF\u76F4\u63A5\u62D6\u52A8")}}function L(){h.clear(),d.jump=d.skill=!1;for(let N of c.keys())o.hasPointerCapture(N)&&o.releasePointerCapture(N);c.clear(),T.steer=T.throttle=0}l(window,"blur",L),a.addEventListener("abort",()=>{C(),L()},{once:!0});let U=(...N)=>Number(N.some(H=>h.has(H)));function O(N){let k=p&&g&&performance.now()-b<480&&E()===M?Hv(g,_):{steer:0,throttle:0},z=1-Math.exp(-N*14);T.steer+=(k.steer-T.steer)*z,T.throttle+=(k.throttle-T.throttle)*z;let X=T.steer,rt=t.throttleTilt?T.throttle:0;if(c.size){let at=0,yt=!1,vt=0;for(let{origin:J,point:it}of c.values()){let ut=it.x-J.x,Ct=J.y-it.y;Math.abs(Ct)>.045&&(vt=Xt(Ct*5,-1,1)),Math.abs(ut)>.018?(at+=Xt(ut*8,-1,1),yt=!0):Math.abs(Ct)<.045&&(J.x<.39||J.x>.61)&&(at+=J.x<.39?-1:1,yt=!0)}yt&&(X=Xt(at,-1,1)),vt&&(rt=vt)}h.size&&(X=U("ArrowRight","KeyD")-U("ArrowLeft","KeyA")||X,rt=U("ArrowUp","KeyW")-U("ArrowDown","KeyS")||rt);let j={steer:Xt(X*t.sensitivity,-1,1),throttle:rt,...d};return d.jump=d.skill=!1,j}return{read:O,reset:L,calibrate:w,enable:P,stop:C,get ready(){return p&&!x},get pending(){return x}}}var up=n=>440*Math.pow(2,(n-69)/12),fp=[50,45,47,43,50,52,47,43,45,50],dp=[0,7,9,12,14,19,21,24,26,28],qv=[[0,7,16,21],[0,7,14,19],[0,7,15,22],[0,7,16,21]];function Xv(n){let t=(v,y)=>{let T=n.createGain();return T.gain.value=v,T.connect(y),T},e=n.createDynamicsCompressor();e.threshold.value=-17,e.ratio.value=4,e.connect(n.destination);let i=t(.79,e),s=t(.72,e);function r(v,y){if(!n.createStereoPanner)return v;let T=n.createStereoPanner();return T.pan.value=y,T.connect(v),T}let a=r(i,-.28),o=r(i,.31),h=[r(s,-.34),r(s,.34)],c=n.createDelay(2);c.delayTime.value=.368;let l=t(.28,c);c.connect(l),c.connect(t(.26,i));function u(v,y,T,E,w,S="sine",C=.012,P=0,L=!1){let U=n.createOscillator(),O=t(0,v);U.type=S,U.frequency.setValueAtTime(up(T),y),P&&U.frequency.exponentialRampToValueAtTime(up(T+P),y+w),O.gain.setValueAtTime(0,y),O.gain.linearRampToValueAtTime(E,y+C),O.gain.exponentialRampToValueAtTime(7e-5,y+w),U.connect(O),L&&O.connect(l),U.start(y),U.stop(y+w+.05)}let f=n.createBuffer(1,n.sampleRate*3,n.sampleRate),d=f.getChannelData(0),m=fn(7602);for(let v=0;v<d.length;v++)d[v]=m()*2-1;function x(v,y,T,E){let w=n.createBufferSource(),S=n.createBiquadFilter(),C=t(T,v);return w.buffer=f,w.loop=!0,w.connect(S),S.connect(C),S.frequency.value=E,S.type="lowpass",S.Q.value=.45,w.start(y),{src:w,filter:S,volume:C}}let p=x(s,0,0,300);function g(v,y,T,E=850){let w=x(s,v,0,E);w.volume.gain.setValueAtTime(0,v),w.volume.gain.linearRampToValueAtTime(y,v+T*.19),w.volume.gain.exponentialRampToValueAtTime(1e-4,v+T),w.filter.frequency.setValueAtTime(E,v),w.filter.frequency.exponentialRampToValueAtTime(E*.24,v+T),w.src.stop(v+T+.03)}function _(v,y,T){p.volume.gain.setTargetAtTime(y===0?0:.017+.119*Xt((y-14)/37,0,1),v,.111),p.filter.frequency.setTargetAtTime(180+y*15+T*304,v,.17)}function b(v,y,T){let E=Math.floor(y/8)%4,w=y%8,S=fp[T%10]+[0,-5,-3,-7][E],C=qv[E];if(!w){for(let O of C)u(i,v,S+O,.048,3.26,"sine",.43);u(i,v,S-12,.087,2.34,"triangle",.116)}if([0,3,5].includes(w)){let O=[[16,19,21],[19,16,14],[16,12,9],[7,9,14]],N=fp[T%10]+O[E][w===0?0:w===3?1:2];u(o,v,N,.06,w===0?1.78:1.29,"triangle",.103,.06,!0),u(o,v,N+12,.014,.88,"sine",.19,-.05)}let P=[0,12,12,12,0,12,12,12][w],L=S+C[[0,1,2,1,1,2,3,1][w]]+P,U=T===6||T===8;(w!==7||T%2)&&u(a,v,L,.038+(w%4===0?.022:0),1.27,"sine",.013,0,!0),(y%16===5||y%16===10)&&T!==8&&u(i,v,L+12,.029,1.72,"sine",.21),U&&w%2===0&&u(i,v,42,.092,.33,"sine",.011,-20)}function M(v,y){switch(v.type){case"count":{let T=[81,76,73,69][v.value]??69;u(s,y,T,.066,.49),u(s,y+.033,T+12,.024,.32),v.value||u(s,y+.096,88,.04,.78);break}case"tap":u(s,y,78,.047,.156),u(s,y+.035,85,.039,.221);break;case"star":{let T=(v.chime?78:66)+dp[(v.value-1)%dp.length],E=h[v.x<0?0:1];u(E,y,T,.041,.43),u(E,y,T+12,.011,.218);break}case"jump":g(y,.24,.59,1820),u(s,y,67,.081,.41,"sine",.012,9);break;case"cross":u(s,y,81,.048,.65,"sine",.012),u(s,y+.089,88,.027,.52);break;case"tired":u(s,y,62,.04,.25,"triangle",.017,-5);break;case"lift":u(s,y,79,.08,.28),u(s,y+.069,86,.065,.32);break;case"revive":case"skill":[69,76,81,85,88].forEach((T,E)=>u(s,y+E*.06,T,.055,.58));break;case"fail":g(y,.4,.73,740),[69,65,57].forEach((T,E)=>u(s,y+E*.115,T,.074,.9));break;case"land":g(y,.38,.427,680),u(s,y,45,.129,.226,"sine",.011,-12);break;case"hit":g(y,.47,.53,1150),u(s,y,57,.103,.49,"triangle",.015,-24);break;case"skim":g(y,.29,.477,2450);break;case"ring":case"landscape":case"rush":case"complete":{let T=v.type==="complete",E=T||v.type==="landscape";if(g(y,.146,E?1.8:.56,1460),v.type==="landscape"){if(v.value==="rail"){for(let S of[68,73,77])u(h[0],y+1.12,S,.032,1.68,"sine",.12,-1.3,!0),u(h[0],y+1.79,S,.019,1.21,"sine",.12,-2.2,!0);g(y+1.16,.17,2.24,2290)}if(["tide","falls","cloud"].includes(v.value)&&(g(y+.57,.29,3.12,1827),g(y+4.44,.29,2.86,1143)),["rift","cloud","orbit"].includes(v.value)&&u(s,y+.36,41,.138,2.24,"sine",.23,-12),["meadow","bough"].includes(v.value))for(let S=0;S<4;S++)u(h[S%2],y+1.22+S*.15,91+S%2*3,.024,.226,"sine",.043,6)}(E?[62,69,74,78,81,86]:[76,81,88]).forEach((S,C)=>u(s,y+C*(E?.133:.077),S,E?.063:.033,E?1.68:.76));break}}}return{beat:b,travel:_,cue:M,set(v){i.gain.setTargetAtTime(v.music?.79:0,n.currentTime,.022),s.gain.setTargetAtTime(v.sound?.72:0,n.currentTime,.022)}}}function pp(n,t=()=>new AudioContext){let e,i,s=0,r=0,a=0;function o(){if(!(!n.sound&&!n.music&&!e))try{e||(e=t(),i=Xv(e),i.set(n)),e.state!=="running"&&e.resume().catch(()=>{})}catch{i=null}}return{awake:o,tap(){o(),i&&i.cue({type:"tap"},e.currentTime)},start(){o(),r=e?.currentTime??0,s=0,a=-1},update(){o(),i?.set(n)},sample(h){o(),i?.cue({type:h,value:1,x:1,chime:!0},e.currentTime)},step(h,c){if(!i)return;let l=e.currentTime;for(r<l-.1&&(r=l);r<l+.116;)i.beat(r,s++,qi.indexOf(h.key)),r+=.298;a<l-.07&&(i.travel(l,h.speed,c),a=l);for(let u of h.events)i.cue(u.type==="star"&&h.style?.\u97F3\u6548?{...u,chime:!0}:u,l)},finish(){i&&i.travel(e.currentTime,0,0)},pause(){e&&e.state==="running"&&e.suspend().catch(()=>{})},dispose(){e&&e.state!=="closed"&&e.close().catch(()=>{})}}}var mp=()=>crypto.getRandomValues(new Uint32Array(1))[0],Yv="skybound-odyssey";async function Jv(n=Wu()){let t=$("game"),e="",i=new AbortController,{signal:s}=i,r=(I,A,V)=>I.addEventListener(A,V,{signal:s}),a="loading",o,h=0,c=0,l="home",u=!1,f,d,m="home",x,p,g,_=0,b=[],M=Sn("#game > section"),v=$("snow-progress"),y;function T(I,A){s.aborted||a!=="loading"||(v.childElementCount!==A&&(v.replaceChildren(...Array.from({length:A},()=>document.createElement("i"))),v.setAttribute("aria-valuemax",A)),v.setAttribute("aria-valuenow",I),[...v.children].forEach((V,Q)=>V.classList.toggle("lit",Q<I)),v.hidden=!1)}function E(){v.hidden=$("take-off").hidden=$("departure-back").hidden=$("first-bell").hidden=!0,$("loading-label").textContent="\u6B63\u5728\u5524\u9192\u4E91\u6D77"}function w(){a!=="loading"||$("departure-back").hidden||(y?.(!1),y=null,E(),F())}r($("departure-back"),"click",w),r($("take-off"),"click",()=>{y&&!X()&&(vt.awake(),u=!1,y(!0),y=null)});let S=I=>{E(),console.error(I),a="loading",t.dataset.screen="loading";for(let A of M)A.hidden=A.id!=="loading-screen";$("loading-label").textContent="\u672A\u80FD\u8F7D\u5165\u98DE\u884C\u573A\u666F\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u548C\u6D4F\u89C8\u5668\u7684 WebGL 2 \u652F\u6301",$("reload").hidden=!1};r($("reload"),"click",()=>location.reload()),lp(t,(I,A)=>{p=I,g=A,f?.resize(I,A),d?.resize(),o&&a==="pause"&&f.draw(0,!0)},s);let C="",P,L=window.SmallGamesDev,U=!!L?.isEnabled(),O=U?{}:null,N=[];function H(I){U&&(N.push(new Date().toLocaleTimeString()+" "+I),N.length>32&&N.shift())}let k=await qu(n,I=>{C=I,P?.notify(I)},matchMedia("(prefers-reduced-motion: reduce)").matches,U?"lab":"progress"),z=k.progress;z.localId||(z.localId=Array.from(crypto.getRandomValues(new Uint8Array(5)),I=>I.toString(16).padStart(2,"0")).join("").toUpperCase(),k.save());let X=()=>document.hidden||s.aborted,rt=()=>{s.aborted||(P?.profile(at.club?.wallet),$("inbox").hidden=!at.club,$("inbox").classList.toggle("unread",!!at.club?.unread),$("race").classList.toggle("waiting",!!nn(at.club?.seat)),d?.journal.changed())},j=I=>{a==="loading"?C=I:a==="lodge"?d.journal.notify(I):P?.notify(I)},at=Iu({prefs:z,storage:n.storage,dev:U,save:k.save,time:()=>performance.now(),notice:j,change:rt,isVisible:()=>!X()&&!["play","loading","pause"].includes(a),showRoom:()=>a!=="loading"&&d.open("room"),launchRoom:I=>R(I.mode,{duel:!0}),page:()=>d}),yt=Qh({port:()=>globalThis.SmallGamesRewardAds,trip:at,prefs:z,save:k.save,current:()=>o,visible:()=>!X()&&a==="result",dev:U});P=Xu(z,s,at,yt);let vt=pp(z);d=Yu(at.bind({warn:P.notify,show(){a!=="lodge"&&(m=a==="result"?"home":a),ut("lodge")},close(){ut(m)},fly:(I,A)=>R(I,{fair:A}),trial:I=>R("snowline",{trial:I,seed:1049,practice:!0}),race:(I,A,V)=>R(I,{race:{mode:A,level:V}}),update(){rt(),P.settings()},tap:()=>vt.tap(),play:I=>vt.sample(I)}),s);let J=()=>({page:a==="lodge"?d.journal.active:void 0,screen:a,stage:o?.key,route:o?.route.id,d:o?.d,x:o?.x,vx:o?.vx,speed:o?.speed,stars:o?.stars,streak:o?.streak,health:o?.health,energy:o?.energy,air:o?.air,jumps:o?.jumps,skills:o?.skills,gaps:o?.clearedGaps,status:o?.status,seed:o?.seed,practice:o?.practice,watch:o?.watch,progress:JSON.parse(JSON.stringify(z)),render:f?.stats(),...U?{tuning:O,stats:o?.stats,history:[...N]}:{}}),it=hp(t,z,{active:()=>a==="play"&&o?.status==="playing",signal:s,notice:P.notify,changed:()=>{P.settings(),k.save()},takeOver(){o?.watch&&(o.events.length=0,ru(o),z.tilt&&!it.ready&&it.enable(),P.hud(o,{}),o.events.length=0)}});function ut(I){I!=="lodge"&&d.close(),it.reset(),P.notify(""),a=I;let A=a==="home"?"home":"playing";(a!=="loading"||e==="home")&&e!==A&&window.parent!==window&&location.origin!=="null"&&(e=A,window.parent.postMessage({type:"small-games:display-state",gameId:Yv,screen:A},location.origin));for(let K of M)K.hidden=K.id!==a+"-screen";t.dataset.screen=a,a==="routes"&&P.routes(K=>R(K),at.club?.wallet),a==="help"&&P.guide(0),a==="settings"&&P.settings(),a==="home"&&(l="home",rt(),o=void 0,t.dataset.edge="false",C&&(P.notify(C),C=""));let Q=$(a+"-screen").querySelector("button:not([hidden]):not([disabled])");a==="play"?$("surface").focus({preventScroll:!0}):a==="home"?$("start-game").focus({preventScroll:!0}):Q?.focus({preventScroll:!0})}function Ct(){P.settings(),!(a!=="play"||!o.live)&&($("live-tools").hidden=!$("live-tools").hidden,$("leave-race").textContent="\u9000\u51FA\u7ADE\u9010",it.reset())}function Y(){if(!o?.live){if(a==="loading"){u=!0;return}a!=="play"||o.status!=="playing"||(cancelAnimationFrame(h),ut("pause"),vt.pause())}}function nt(){a!=="pause"||document.hidden||(ut("play"),c=performance.now(),vt.awake(),h=requestAnimationFrame(ot))}function F(){if(yt.busy)return;let I=o?.trial;o?.attempt&&!o.settled&&at.club.cancel(o.attempt),o?.live&&o.race.done&&!o.race.interrupted&&at.club.forget().catch(A=>j(A.message)),_++,cancelAnimationFrame(h),vt.pause(),ut("home"),I&&d.open("heroes",{index:be.findIndex(A=>A.id===I)})}async function R(I="dream",A={}){if(a==="loading"||a==="play"||s.aborted||yt.busy)return;let V=++_;u=!1,z.tilt&&!it.ready&&!A.watch&&it.enable(),vt.awake();let{club:Q}=at;if(!A.duel&&nn(Q?.seat)){await d.open("room");return}let K=a;E(),ut("loading");let Z,_t,dt=!1;try{if(A.duel)Z=Pu(Q,()=>performance.now());else if(Q&&!A.trial&&!A.race&&!A.watch&&!A.practice)try{_t=await at.begin(I,!!A.fair),dt=!_t}catch(Wt){if(s.aborted||V!==_)return;ut(K==="lodge"?"home":K),P.notify(Wt.message);return}let Tt=Q?.wallet??z.wallet,Pt=A.trial?zi():Tt;A.trial&&(Pt.equipped.\u82F1\u96C4=A.trial);let pt=A.watch?void 0:_t?.stats??Jh(Pn(Pt),A.trial?null:O),wt=U&&Object.values(O).some(Boolean),Nt=Z?.run??(A.race?pu(I,A.seed??mp(),A.race.mode,A.race.level,A.race.first):Xi(I,_t?.seed??A.seed??mp(),{stats:pt,...A,practice:dt||wt||!!A.practice}));H("\u542F\u7A0B "+Nt.key+" / "+Nt.stats.hero+" / "+(Nt.practice?"\u8BD5\u73A9":"\u72EC\u7ACB\u5B58\u6863")),Nt.live=Z,Nt.attempt=_t,Nt.offline=dt,Nt.trial=A.trial,Nt.style=go(Tt,Q?.now()??Date.now());let Rt=!at.enabled&&!A.duel,bt=performance.now();if(Rt&&($("departure-back").hidden=!1,$("first-bell").hidden=!!A.watch,$("loading-label").textContent="\u6B63\u5728\u94FA\u5F00"+Re[Nt.key].name),await f.prepare(Nt.key,Rt?(Wt,B)=>V===_&&T(Wt,B):void 0),V!==_||s.aborted){Z?.stop(),_t&&Q.cancel(_t);return}if(Rt&&!A.watch&&performance.now()-bt>=2200&&($("loading-label").textContent=Re[Nt.key].name+" \xB7 \u51C6\u5907\u5C31\u7EEA",$("take-off").hidden=!1,$("take-off").focus({preventScroll:!0}),!await new Promise(B=>{y=B})||V!==_||s.aborted))return;E(),o?.attempt&&!o.settled&&Q.cancel(o.attempt),o=Nt,f.start(o),P.begin(o),f.draw(0,z.reduced),P.hud(o,{}),ut("play"),vt.start(),c=performance.now(),h=requestAnimationFrame(ot),(u||document.hidden)&&Y()}catch(Tt){if(Z?.stop(),_t&&Q.cancel(_t),V!==_||s.aborted)return;if(!$("departure-back").hidden){w(),P.notify("\u672A\u80FD\u8F7D\u5165\u753B\u5377\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u518D\u8BD5");return}S(Tt)}}function st(){if(o.live)return d.open(o.race.interrupted?"race":"room");if(o.race){let{mode:I,level:A,first:V}=o.race;return R(o.route.id,{seed:o.seed,race:{mode:I,level:A,first:I==="relay"&&!V&&a==="result"?wo(o):V&&a==="pause"?V:null}})}return R(o.route.id,{seed:o.seed,trial:o.trial,fair:o.attempt?.fair,watch:o.watch,practice:o.practice&&!o.offline,scene:o.scene})}function ot(I){if(a!=="play"||s.aborted)return;let A=Math.min(.1,Math.max(0,(I-c)/1e3));c=I;let V=it.read(A);if(o.live?o.live.tick(V,A):fu(o,V,A,o.attempt?.input),mu(o),U)for(let K of o.events)K.type!=="star"&&H(Math.floor(K.d)+" m \xB7 "+K.type+" "+(K.value||""));f.draw(A,z.reduced),vt.step(o,yo(o,o.d));let Q=P.hud(o,V);if(Q&&at.learn(at.seen|Q),z.motion&&navigator.vibrate&&(o.events.some(K=>K.type==="hit")?navigator.vibrate(44):o.events.some(K=>["land","rush","ring"].includes(K.type))&&navigator.vibrate(16)),o.status!=="playing"&&(!o.live||o.race.done)){if(o.attempt){let K=o;K.settled=K.confirming=!0,at.club.settle(K.attempt).then(Z=>{K.gain=Z.gain,K.ranked=Z.accepted}).catch(Z=>{K.outstanding=Z.message,K.retired=Z.retired}).finally(()=>{K.confirming=!1,!s.aborted&&o===K&&a==="result"&&P.result(K)})}else Hu(z,o)&&k.save();if(vt.finish(),o.falling&&!z.reduced){t.dataset.fall="true";let K=o,Z=performance.now(),_t=Z,dt=Tt=>{s.aborted||o!==K||a!=="play"||(f.draw(Math.max(0,Math.min(.07,(Tt-_t)*.001)),!1,Math.min(.59,Math.max(0,Tt-Z)*.001)),_t=Tt,h=requestAnimationFrame(dt))};h=requestAnimationFrame(dt),x=setTimeout(()=>{s.aborted||o!==K||a!=="play"||(cancelAnimationFrame(h),P.result(o),ut("result"))},590)}else P.result(o),ut("result");return}h=requestAnimationFrame(ot)}function ft(I){l=a,ut(I)}function ht(){if(a==="loading")return w();if(a==="result"&&o?.reviewBonus)return Qt(!1);if(a==="lodge")return d.back();a==="settings"||a==="help"?ut(l):a==="play"?o.live?Ct():Y():a==="pause"?nt():a!=="loading"&&F()}function kt(){z.tilt||it.pending?it.stop("\u5DF2\u5207\u6362\u5230\u89E6\u5C4F\u63A7\u5236"):(P.notify("\u81EA\u7136\u6A2A\u63E1\u624B\u673A\uFF0C\u4FDD\u6301\u8212\u9002\u89D2\u5EA6"),it.enable())}let lt=(I,A)=>r($(I),"click",A);for(let[I,A]of Object.entries({port:"hub",profile:"profile",race:"race",tune:"tune",inbox:"inbox"}))lt(I,()=>d.open(A));lt("start-game",()=>R()),lt("routes-button",()=>ut("routes")),lt("tilt-home",kt),lt("watch",()=>R("dream",{watch:!0,seed:1049})),lt("settings-button",()=>ft("settings")),lt("help-button",()=>ft("help"));let St=$("pause-button");r(St,"pointerup",I=>{I.pointerType!=="touch"||a!=="play"||!o.live&&St.contains(document.elementFromPoint(I.clientX,I.clientY))&&Y()}),lt("pause-button",()=>o.live?Ct():Y()),lt("return-live",Ct),lt("leave-race",async()=>{let I=$("leave-race");if(I.textContent!=="\u786E\u8BA4\u9000\u51FA"){I.textContent="\u786E\u8BA4\u9000\u51FA";return}I.disabled=!0;try{await at.club.leave(),F()}catch(A){P.notify(A.message)}finally{I.disabled=!1}}),lt("resume-game",nt),lt("pause-retry",st),lt("next",()=>R(Po(o).id,{fair:o.attempt?.fair})),lt("retry",()=>o.practice&&!o.offline&&o.route.id==="dream"?R("dream",{seed:o.seed}):st());function Qt(I){o.reviewBonus=I,P.result(o),$(o.reviewBonus?"bonus-cancel":"retry").focus({preventScroll:!0})}lt("supplies",()=>Qt(!0)),lt("bonus-cancel",()=>Qt(!1)),lt("bonus-watch",async()=>{o.reviewBonus=!1;let I=o;if(!yt.available(o)){P.result(o),P.notify("\u8865\u7ED9\u5DF2\u622A\u6B62\u6216\u4ECA\u65E5\u6B21\u6570\u5DF2\u7528\u5B8C");return}let A=yt.watch(o);P.result(o);let V=await A;o===I&&a==="result"&&!s.aborted&&(P.result(o),V&&P.notify(V,4))}),lt("reroll",()=>R(o.route.id,{fair:o.attempt?.fair})),lt("calibrate",()=>{it.calibrate(),P.notify("\u4FDD\u6301\u5F53\u524D\u63E1\u59FF\uFF0C\u91C7\u96C6\u65B0\u7684\u4E2D\u5FC3\u4F4D\u7F6E")}),lt("tutorial",()=>{at.learn(63),$("tutorial").hidden=!0,k.save()}),lt("relearn",()=>{at.learn(0),z.guides=z.guides.filter(I=>!I.startsWith((at.club?.playerId||"local")+"/")),k.save(),P.notify("\u4E0B\u4E00\u6B21\u6ED1\u884C\u65F6\u4F1A\u91CD\u65B0\u63D0\u793A")});for(let I of Sn("[data-back]"))r(I,"click",ht);for(let I of Sn("[data-go]"))r(I,"click",()=>I.dataset.go==="home"?F():ft(I.dataset.go));for(let I of Sn("[data-choice],[data-live-pref]"))r(I,"click",()=>{let A=I.dataset.choice||I.dataset.livePref;if(A==="tilt"){kt();return}Kh(z,A),P.settings(),I.dataset.livePref&&rt(),k.save(),(A==="sound"||A==="music")&&(vt.update(),z.sound&&vt.tap(),l==="pause"&&vt.pause()),A==="motion"&&z.motion&&(navigator.vibrate?.(25)||P.notify("\u5F53\u524D\u8BBE\u5907\u4E0D\u652F\u6301\u632F\u52A8")),A==="throttleTilt"&&!z.tilt&&P.notify("\u5F00\u542F\u4F53\u611F\u540E\u751F\u6548\uFF0C\u4ECD\u53EF\u4E0A\u4E0B\u62D6\u52A8\u8C03\u901F")});r(t,"click",I=>{I.target.closest("button")&&!["play","pause","loading"].includes(a)&&l!=="pause"&&vt.tap()}),r(window,"pointerdown",()=>{t.dataset.keyboard="false"}),r(window,"keydown",I=>{I.key==="Tab"&&(t.dataset.keyboard="true"),!I.repeat&&(I.key==="Escape"?(I.preventDefault(),ht()):I.key==="Enter"&&a==="home"&&document.activeElement===document.body&&R())}),r(window,"blur",Y),r(document,"visibilitychange",()=>{document.hidden?(Y(),vt.pause(),it.reset()):(yt.show(),at.tick(),a==="play"&&o.live&&vt.awake())});function se(){if(!s.aborted){_++,i.abort(),y?.(!1),y=null,clearTimeout(x),cancelAnimationFrame(h);for(let I of b)I();f?.dispose(),vt.dispose(),yt.dispose(),at.close().then(()=>k.close())}}r(window,"pagehide",I=>I.persisted?Y():se()),r($("world"),"webglcontextlost",I=>{I.preventDefault(),Y(),P.notify("\u56FE\u5F62\u670D\u52A1\u4E2D\u65AD\uFF0C\u6062\u590D\u540E\u53EF\u7EE7\u7EED")}),r($("world"),"webglcontextrestored",()=>{o&&f.draw(0,!0),P.notify("\u753B\u9762\u5DF2\u6062\u590D")}),U&&(b.push(L.registerSnapshot(J)),b.push(L.registerActions([...Xh.map(({id:I,label:A})=>({id:"tune-"+I,label:"\u5F00\u5173 \xB7 "+A,run(){O[I]=!O[I];let V=A+(O[I]?" \u5DF2\u5F00\u542F":" \u5DF2\u5173\u95ED")+" \xB7 \u4E0B\u6B21\u8BD5\u98DE\u751F\u6548";return H(V),V}})),{id:"lab-kit",label:"\u8BD5\u88C5 \xB7 \u5168\u90E8\u89E3\u9501",dismiss:!0,async run(){if(a==="play"&&Y(),a==="loading")throw Error("\u8BF7\u7B49\u5F85\u753B\u5377\u52A0\u8F7D");o&&F(),Yh(z),H("\u8BD5\u88C5\u5168\u89E3\u9501"),await k.save(),rt(),await d.open("hub")}},{id:"flight-log",label:"\u8BD5\u98DE\u65E5\u5FD7",run(){return N.join(`
`)||"\u5C1A\u672A\u542F\u7A0B"}},...qi.map((I,A)=>({id:"fly-"+I,label:"\u8BD5\u73A9 \xB7 "+Re[I].name,dismiss:!0,async run(){a==="play"&&Y(),await R("dream",{practice:!0,seed:1049,scene:A}),requestAnimationFrame(()=>{a==="play"&&!s.aborted&&$("surface").focus({preventScroll:!0})})}}))])));try{f=ap($("world")),f.resize(p,g);let I=f.prepare("snow",at.enabled?T:void 0);if(at.enabled?await Promise.all([I,at.init()]):I.catch(()=>{}),!s.aborted){E(),ut("home");let A=nu(location.search);nn(at.club?.seat)?(await d.open("room"),at.tick()):A?.room?d.open("invite",{code:A.room}):A?.route&&d.open("records",{index:ze.findIndex(V=>V.id===A.route)})}}catch(I){S(I)}return{dispose:se}}Jv();export{Jv as mountSkybound};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
