const FPS=30,DUR=60;let A={};
const DAY={amb:[.93,.96,1.07],rim:[255,226,196],rimk:.62,dimc:[44,56,92],fogc:[186,200,226]};
const DAWN={amb:[.62,.62,.82],rim:[255,196,140],rimk:.95,dimc:[34,36,66],fogc:[190,176,196]};
const GOLD={amb:[1.0,.92,.88],rim:[255,214,150],rimk:.9,dimc:[60,52,78],fogc:[244,226,212]};
const PACK=[{coat:'gris',k:1,s:11},{coat:'noir',k:.98,s:22},{coat:'brun',k:.96,s:33},{coat:'clair',k:.93,s:44},{coat:'gris',k:.95,s:55}],PUP={coat:'brun',k:.64,s:66};
async function init(){
  const f=new FontFace('Titre','url(titre.woff2)');await f.load();document.fonts.add(f);const f2=new FontFace('Texte','url(texte.woff2)');await f2.load();document.fonts.add(f2);
  const B={sun:[.8,.28,-.5],sc:[1.5,1.0,.7],zen:[.22,.36,.62],hor:[.75,.6,.62],fogc:[.55,.6,.75],fov:1.8,fogd:.07,amp:2.4,cp:[0,3,0],ct:[3,2.45,-6]};
  A.dawn=terrain({...B,seed:53,sun:[.62,.13,-.6],sc:[1.7,.85,.45],zen:[.14,.2,.42],hor:[.85,.5,.45],fogc:[.62,.48,.55]});
  A.howl=terrain({...B,seed:2,sun:[.55,.17,-.6],sc:[1.7,.92,.55],zen:[.17,.26,.5],hor:[.85,.58,.52],fogc:[.62,.54,.62]});
  A.peak=terrain({...B,seed:61});A.run=terrain({...B,seed:71});A.wide=terrain({...B,seed:6});
  A.gold=terrain({...B,seed:37,sun:[.45,.16,-.7],sc:[1.9,1.1,.6],zen:[.24,.34,.6],hor:[1,.7,.55],fogc:[.85,.68,.62]});
  A.P=puffSet(5,[244,236,234],[164,180,214],[78,98,150]);A.Pg=puffSet(9,[255,236,212],[222,204,206],[150,136,170]);
  A.w=soft([240,244,252]);A.b=soft([28,38,72]);A.gd=soft([255,226,190]);
  A.pines=[1,2,3,4,5].map(i=>pine(i*13,520,[34,46,58],[214,224,242]));
  A.pinesFar=[1,2,3,4,5].map(i=>pine(i*17,300,[92,108,136],[204,216,236]));
  A.pinesB=[1,2,3].map(i=>{const p=pine(i*19,900,[22,30,44],[170,184,212]),c=mk(p.width+160,p.height+40),q=c.getContext('2d');q.filter='blur(9px)';q.save();q.scale((p.width+160)/p.width,1);q.drawImage(p,0,20);q.restore();return c});
  A.wall=[1,0].map(L=>{const m=mk(330,560),q=m.getContext('2d'),w0=A.peak.width,h0=A.peak.height;q.drawImage(A.peak,w0*.33,h0*.3,w0*.06,h0*.2,0,0,330,560);q.globalCompositeOperation='destination-in';const k=q.createLinearGradient(L?330:0,0,L?0:330,90);k.addColorStop(0,'rgba(0,0,0,.95)');k.addColorStop(.35,'rgba(0,0,0,.55)');k.addColorStop(.8,'rgba(0,0,0,0)');q.fillStyle=k;q.fillRect(0,0,330,560);const v=q.createLinearGradient(0,0,0,130);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'#000');q.fillStyle=v;q.fillRect(0,0,330,560);return m});
  A.grain=[0,1,2,3].map(()=>{const c=mk(480,270),q=c.getContext('2d'),d=q.createImageData(480,270);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=9}q.putImageData(d,0,0);return c});
}
const bg=(g,im,z=1,dx=0,dy=0,blur=0)=>{const w=W*z*1.04,h=H*z*1.04;if(blur)g.filter=`blur(${blur}px)`;g.drawImage(im,(W-w)/2+dx,(H-h)/2+dy,w,h);g.filter='none'};
const shake=(g,t,a)=>g.translate(n1(t*13,1)*a,n1(t*13,2)*a);
const fog=(g,c,a,y0=0,y1=H)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,rgb(c,0));q.addColorStop(1,rgb(c,a));g.fillStyle=q;g.fillRect(-400,y0,W+800,y1-y0+400)};
// sol neigeux; sc = defilement en px
function ground(g,f,sc,top,bot,o={}){const x0=-500,x1=W+500,d=o.depth||420;
  g.save();g.beginPath();g.moveTo(x0,f(x0));for(let x=x0;x<=x1;x+=14)g.lineTo(x,f(x));g.lineTo(x1,H+500);g.lineTo(x0,H+500);g.closePath();
  const y=f(W/2),q=g.createLinearGradient(0,y-40,0,y+d);q.addColorStop(0,rgb(top));q.addColorStop(.25,rgb(mix3(top,bot,.35)));q.addColorStop(1,rgb(bot));g.fillStyle=q;g.fill();g.clip();
  const per=x1-x0;for(let i=0;i<(o.n||90);i++){const v=hash(i+.3),yy=8+v*v*d*1.1,z=1+v*(o.par??.5),w=(60+220*hash(i+.6))*(.6+v),x=x0-300+((((hash(i+.9)*(per+600)-sc*z)%(per+600))+per+600)%(per+600)),yb=f(x)+yy,h=5+16*v*hash(i+.2)+3;
    g.fillStyle=hash(i+.44)>.45?rgb(mix3(top,[255,250,244],.6),.35):rgb(mix3(bot,[70,92,146],.45),.3);g.beginPath();g.moveTo(x-w,yb+h*.4);g.quadraticCurveTo(x-w*.2,yb-h,x+w,yb+h*.2);g.quadraticCurveTo(x,yb+h*.5,x-w,yb+h*.4);g.fill()}
  g.restore();g.strokeStyle='rgba(255,246,236,.75)';g.lineWidth=o.rim||3;g.beginPath();for(let x=x0;x<=x1;x+=14)g.lineTo(x,f(x)+1);g.stroke()}
function pines(g,set,f,sc,gap,hh,seed,a=1){const i0=Math.floor((sc-600)/gap),i1=Math.ceil((sc+W+600)/gap);g.globalAlpha=a;for(let i=i0;i<=i1;i++){if(hash(i+seed)<.25)continue;const x=(i+hash(i+seed+.5)*.8)*gap-sc,p=set[Math.floor(hash(i*3+seed)*set.length)],h=hh*(.6+.6*hash(i+seed+.7)),w=h*p.width/p.height;g.drawImage(p,x-w/2,f(x)-h*.97,w,h)}g.globalAlpha=1}
const shadow=(g,x,y,s,a=1)=>{g.globalAlpha=.42*a;g.drawImage(A.b,x-105*s,y-11*s,210*s,26*s);g.globalAlpha=1};
// neige soulevee par les pattes ; pos(age) -> [x,y] ecran
function kick(g,s,ph,pos,seed,amt=1){for(const k in GALLOP.off){const fore=k[0]=='f',p=fr(ph-GALLOP.off[k]);for(let e=0;e<3;e++){const age=(p-GALLOP.duty*.7+e)*GALLOP.T;if(age<0||age>.95)continue;const id=Math.floor(ph-GALLOP.off[k])-e,[X,Y]=pos(age),x0=X+(fore?25:-65)*s;
    for(let i=0;i<9*amt;i++){const h=seed+id*7.1+i*2.3+(k.charCodeAt(0)+k.charCodeAt(1))*1.9,vx=(-60-230*hash(h))*s,vy=(-60-190*hash(h+1))*s,a=age,x=x0+vx*a*(1-a*.35),y=Y+Math.min(6*s,vy*a+260*s*a*a),fa=1-a/.95;
      if(i%3==0){const r=(9+30*a+16*hash(h+2))*s;g.globalAlpha=.5*fa;g.drawImage(A.w,x-r,y-r,2*r,2*r)}else{g.globalAlpha=.95*fa;g.fillStyle='#f6f8ff';g.beginPath();g.arc(x,y,(.8+2*hash(h+3))*s*(.4+.6*fa),0,TAU);g.fill()}}}}g.globalAlpha=1}
function mist(g,im,t,n,y,h,a,seed,v=40){for(let i=0;i<n;i++){const r=h*(.7+.9*hash(i+seed)),m=W+4*r,x=(((hash(i+seed+.4)*m+v*t*(.5+hash(i+seed+.2)))%m)+m)%m-2*r,yy=y+(hash(i+seed+.6)-.5)*h;g.globalAlpha=a*(.4+.6*hash(i+seed+.8));g.drawImage(im,x-r*1.7,yy-r*.7,r*3.4,r*1.4)}g.globalAlpha=1}
function breath(g,x,y,t,d,s,a=1){for(let i=0;i<14;i++){const q=fr(t*.9+i/14),r=(5+26*q)*s;g.globalAlpha=.3*a*Math.sin(Math.PI*q);g.drawImage(A.w,x+(d[0]*q*46+n1(q*3+i,4)*7)*s-r,y+(d[1]*q*46+n1(q*3+i,5)*7)*s-r,2*r,2*r)}g.globalAlpha=1}
function text(g,s,y,sz,a,ft='Titre'){if(a<=0)return;g.save();g.globalAlpha=a;g.font=`${sz}px ${ft}`;g.textAlign='center';g.direction='rtl';g.shadowColor='rgba(16,20,44,.75)';g.shadowBlur=34;g.fillStyle='#fffaf2';g.fillText(s,W/2,y);g.fillText(s,W/2,y);g.restore()}

// ===== PLANS =====
function s1(g,t){ // la meute sur la crete
  bg(g,A.dawn,1.05+t*.008,-t*5,20);mist(g,A.w,t,9,700,210,.22,3,26);
  const f=x=>812+34*Math.sin(x*.0021+.6)+7*Math.sin(x*.009),sl=x=>Math.atan((f(x+20)-f(x-20))/40);
  ground(g,f,0,[206,196,220],[74,82,130]);const v=gspeed(WALK),x0=1090;
  const L=[{coat:'chef',k:1.12,s:1},...PACK.slice(0,3),PUP,...PACK.slice(3)];
  L.forEach((w,i)=>{const s=1.2*w.k,x=x0+v*1.2*t-(i?90+i*178:0),y=f(x)+7;shadow(g,x-14,y+2,s,.8);wolf(g,{x,y,s,rot:sl(x)*.8,coat:w.coat,gait:'walk',ph:t*1.2/w.k/WALK.T+hash(i+.4),env:DAWN,seed:w.s,t,neck:i?.42:.72})});
  mist(g,A.w,t,8,960,200,.25,8,60);flakes(g,t,{n:130,wx:-60,wy:90,a:.7});
  text(g,'قائد القطيع',395,150,ss(1.3,2.6,t)*(1-ss(5.2,6.3,t)))}
function rock(g,pts){const w0=A.peak.width,h0=A.peak.height;g.beginPath();pts.forEach(p=>g.lineTo(...p));g.closePath();const q=g.createLinearGradient(0,620,0,1080);q.addColorStop(0,'#59597a');q.addColorStop(1,'#23263f');g.fillStyle=q;g.fill();g.save();g.clip();g.globalAlpha=.8;g.drawImage(A.peak,w0*.325,h0*.3,w0*.09,h0*.17,980,730,900,420);g.globalAlpha=.5;g.fillStyle='#2a2748';g.fillRect(900,600,1100,500);g.globalAlpha=1;const q2=g.createLinearGradient(1040,0,1860,0);q2.addColorStop(0,'rgba(20,18,44,.55)');q2.addColorStop(1,'rgba(255,190,140,.22)');g.fillStyle=q2;g.fillRect(900,600,1100,500);g.restore()}
function s2(g,t){ // le hurlement
  bg(g,A.howl,1.08+t*.012,-30-t*3,30);mist(g,A.w,t,9,760,220,.25,5,30);
  const f=x=>905+18*Math.sin(x*.004);ground(g,x=>f(x)-60+x*.03,0,[196,186,214],[80,88,136]);
  const ans=ss(4.1,4.7,t)*(1-ss(6.3,6.6,t));
  [[130,1.3],[350,1.38],[560,1.3],[745,1.42]].forEach(([x,s],i)=>{const w=PACK[i],y=f(x)-44+i%2*28,h=i%2?ans:ans*.2;shadow(g,x,y,s,.8);wolf(g,{x,y,s:s*w.k,coat:w.coat,gait:'stand',env:DAWN,seed:w.s,t,fog:.12,neck:.8+.3*h,headA:.05-.9*h,jaw:.32*h})});
  {const x=905,y=f(x)+22;shadow(g,x,y,.85);wolf(g,{x,y,s:.9,coat:'brun',gait:'stand',env:DAWN,seed:66,t,neck:.95+.2*ans,headA:-.1-.75*ans,jaw:.3*ans})}
  const top=[[1010,1100],[1040,960],[1085,850],[1130,792],[1220,770],[1480,762],[1640,768],[1700,800],[1730,870],[1790,940],[1860,1100]];rock(g,top);
  g.fillStyle='#d9d0e2';g.beginPath();g.moveTo(1112,812);g.quadraticCurveTo(1150,762,1260,757);g.quadraticCurveTo(1450,742,1640,757);g.quadraticCurveTo(1700,768,1716,824);for(let x=1700;x>1110;x-=26)g.quadraticCurveTo(x+13,772+44*hash(x),x,782+16*hash(x+3));g.fill();g.strokeStyle='rgba(255,222,190,.85)';g.lineWidth=3;g.beginPath();g.moveTo(1150,778);g.quadraticCurveTo(1450,738,1690,780);g.stroke();
  const h=ss(1.5,2.4,t)*(1-ss(5.6,6.2,t)),al=ss(6.25,6.5,t),vib=.02*Math.sin(t*31)*h;
  shadow(g,1390,766,3,.9);const r=wolf(g,{x:1390,y:768,s:3.25,coat:'chef',gait:'stand',env:DAWN,seed:1,t,neck:.72+.42*h+al*.32+vib*.4,headA:.1-1.05*h+vib,jaw:.36*ss(1.9,2.4,t)*(1-ss(5.5,5.9,t)),eye:1-.75*h,ears:.55*h,flip:lerp(1,-1,al)});
  if(h>.3)breath(g,r.head[0]+75,r.head[1]-105,t,[.5,-1],2.6,h);flakes(g,t,{n:150,wx:-70,wy:100,a:.75})}
function s3(g,t){ // la montagne cede
  g.save();shake(g,t,ss(1,3,t)*9);const z=1.5+t*.03,w=W*z,h=H*z,ox=-w*.30+W*.42,oy=-h*.24+H*.23;g.drawImage(A.peak,ox,oy,w,h);
  const Q=(u,v)=>[ox+u*w,oy+v*h],path=s=>[.262-.06*s-.05*s*s,.43+.62*s],wd=s=>.022+.13*Math.pow(s,.9);
  const c=ss(.5,1.3,t);if(t<4.6){g.strokeStyle=`rgba(30,42,80,${.85*(1-ss(2.2,3,t))})`;g.lineJoin='round';for(const lw of[3.5,1.6]){g.lineWidth=lw;g.beginPath();for(let i=0;i<=90*c;i++){const q=i/90;g.lineTo(...Q(.243+.075*q,.425+.018*Math.sin(q*3)-.03*q+.007*n1(i*.33,3)+.003*n1(i*1.1,5)))}g.stroke()}}
  const F=Math.pow(clamp((t-1.2)/3.5),1.5)*1.0;
  if(t>1.2){const L=[];for(let i=0;i<330;i++){const r=.35+.5*hash(i+.2),cy=t*r+hash(i+.4),k=Math.floor(cy),a=cy-k,e=i*3.3+k*7.7,s=Math.pow(hash(e),.65)*F,p=path(s),l=(hash(e+.3)-.5)*2;if(s<.004)continue;
      const u=p[0]+l*wd(s),v=p[1]-.02*(1-l*l)*(.4+s)-a*.03*s*2,sz=w*(.014+.052*s)*(.6+.8*hash(e+.5))*(.7+.5*a)*Math.min(1,.4+F*3);L.push([v,...Q(u,v),sz,Math.sin(Math.PI*a),(hash(e+.6)-.5)+a*.3,i%6])}
    L.sort((a,b)=>a[0]-b[0]);for(const[,x,y,s,a,r,k]of L){g.globalAlpha=clamp(a*1.8);g.save();g.translate(x,y);g.rotate(r);g.drawImage(A.P[k],-s,-s,2*s,2*s);g.restore()}
    for(let i=0;i<(F>.05?90:0);i++){const s=F*(.55+.55*hash(i+.1+Math.floor(t*3+hash(i)))),p=path(s),l=(hash(i+.7)-.5)*2.2,[x,y]=Q(p[0]+l*wd(s),p[1]+.03);g.globalAlpha=.9;g.fillStyle='#e6ecf8';const q=2+7*hash(i+.8);g.save();g.translate(x,y);g.rotate(t*5+i);g.fillRect(-q/2,-q/2,q,q*.8);g.restore()}g.globalAlpha=1}
  g.restore();flakes(g,t,{n:110,wx:-110,wy:110,a:.7})}
function s4(g,t){ // regard du chef
  bg(g,A.peak,1.5,160-t*14,60,13);g.save();shake(g,t,3+9*ss(1,3.5,t));const z=1+t*.035;g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);
  const turn=ss(2.35,2.55,t),bark=ss(2.6,2.75,t)*(1-ss(3.15,3.3,t)),al=ss(.35,.6,t);
  const r=wolf(g,{x:1330,y:1560,s:8.4,mir:1,coat:'chef',gait:'stand',env:{...DAY,rimk:.5},seed:1,t:t*1.5,lod:5,neck:.72+.1*al,headA:.12-.08*al-.12*bark,ears:lerp(.35,-.02,al)+.5*bark,eye:lerp(.6,1.3,al),look:-.15+.3*al,jaw:.42*bark,flip:lerp(1,-1,turn)});
  breath(g,r.head[0]+(turn>.5?300:-300),r.head[1]+45,t,[turn>.5?1:-1,-.1],5,.5+bark);g.restore();
  for(let i=0;i<8;i++){const x=((i*330+t*900)%2700)-400;g.globalAlpha=.32*ss(.8,3.3,t);g.drawImage(A.w,x-400,700+90*n1(i)-300,900,700)}g.globalAlpha=1;
  flakes(g,t,{n:170,wx:lerp(120,900,ss(.8,3,t)),wy:150,size:4,a:.85,streak:.012})}
const RV=gspeed(GALLOP);
function runner(g,w,x,y,s,t,ph,sc,o={}){shadow(g,x,y+3,s);wolf(g,{x,y,s,coat:w.coat,gait:'run',ph,env:DAY,seed:w.s,t,...o});kick(g,s,ph,a=>[x-sc*a,y],w.s)}
function s5(g,t){ // la fuite
  const S=1.75,v=RV*S,sc=v*t+4000;bg(g,A.run,1.12,60-t*9,10);
  g.save();shake(g,t,3+t*.9);g.translate(W/2,H/2);g.rotate(.07);g.scale(1.06,1.06);g.translate(-W/2,-H/2);
  const f1=x=>640+30*n1((x+sc*.18)*.003,4),f2=x=>720+26*n1((x+sc*.42)*.004,7),f=x=>800+13*n1((x+sc)*.0035,9);
  ground(g,f1,sc*.18,[196,208,232],[150,166,204]);pines(g,A.pinesFar,f1,sc*.18,95,190,3);fog(g,[190,204,230],.5,520,760);
  avalanche(g,A.P,{front:lerp(-80,690,ss(0,7.5,t)),sol:x=>830,h:lerp(520,690,t/7.5),t:t*1.25,fill:'#a9b8da',spread:2,n:210,seed:2,blocs:0,size:.3});
  ground(g,f2,sc*.42,[214,222,240],[160,174,210]);pines(g,A.pines,f2,sc*.42,330,330,5);
  avalanche(g,A.P,{front:lerp(-250,520,ss(0,7.5,t)),sol:x=>860,h:lerp(330,430,t/7.5),t:t*1.5,spread:2.4,n:130,seed:4,blocs:80,size:.36});
  ground(g,f,sc,[232,234,244],[128,146,194]);
  const pos=[[1000,-26,.84,1],[640,-22,.84,3],[840,8,.96,0],[470,12,.95,2],[1130,34,.98,4]];
  const dr=i=>28*Math.sin(t*.9+i*2.1);
  for(const[x,y,k,i]of pos.slice(0,2)){const w=PACK[i],X=x+dr(i);runner(g,w,X,f(X)+y,S*k*w.k,t,t/GALLOP.T+hash(i+.2),v)}
  {const X=1430+20*Math.sin(t);runner(g,{coat:'chef',s:1},X,f(X)+4,S*1.13,t,t/GALLOP.T,v)}
  for(const[x,y,k,i]of pos.slice(2)){const w=PACK[i],X=x+dr(i);runner(g,w,X,f(X)+y,S*k*w.k,t,t/GALLOP.T+hash(i+.2),v)}
  {const X=300-t*9;runner(g,PUP,X,f(X)+44,S*.68,t,t/GALLOP.T*1.15+.3,v)}
  g.restore();pines(g,A.pinesB,x=>1220,sc*1.9,5600,1150,8);
  mist(g,A.w,t,8,900,170,.35,2,-900);flakes(g,t,{n:220,wx:-1100,wy:230,size:2.8,a:.8,streak:.022})}
function s6(g,t){ // plan large
  bg(g,A.wide,1.12,-t*8,-30);g.save();shake(g,t,5);g.translate(-80*t,-21*t);const f=x=>330+x*.27+16*Math.sin(x*.004+1)+5*Math.sin(x*.017),ro=Math.atan(.27);
  g.save();const D=lerp(-20,1420,t/5);
  avalanche(g,A.P,{front:D-60,sol:f,h:lerp(520,760,t/5),t:t*.8,fill:'#a4b3d6',spread:2.2,n:260,seed:6,blocs:0,size:.32,speed:.45});g.restore();
  ground(g,f,0,[228,232,244],[112,132,186],{depth:640});pines(g,A.pines,x=>f(x)+9,0,210,120,31);
  avalanche(g,A.P,{front:D,sol:x=>f(x)+30+Math.max(0,D-x)*.16,h:lerp(250,370,t/5),t:t*1.1,spread:4,n:260,seed:8,blocs:130,size:.42,speed:.5});
  for(let i=0;i<46;i++){const d=hash(i+.3)*1500,x=D+30-d,y=f(x)+45+d*.16+18*n1(t*2+i),r=70+90*hash(i+.6);g.globalAlpha=.75;g.drawImage(A.w,x-r*1.6,y-r*.6,r*3.2,r*1.2)}g.globalAlpha=1;
  const s=.46,vx=RV*.42;const L=[[0,'chef',1.12,1],...PACK.map((w,i)=>[62+i*50,w.coat,w.k,w.s]),[345,'brun',.66,66]];
  L.forEach(([d,c,k,sd],i)=>{const x=440+vx*t-d*.84,y=f(x)+34+(i%3)*9,ph=t/GALLOP.T+hash(i+.2);shadow(g,x,y,s*k);wolf(g,{x,y,s:s*k,rot:ro,coat:c,gait:'run',ph,env:DAY,seed:sd,t,lod:.3});kick(g,s*1.3,ph,a=>[x-vx*a,f(x-vx*a)+34+(i%3)*9],sd,.7)});
  pines(g,A.pines,x=>f(x)+470,0,420,330,43);g.restore();flakes(g,t,{n:180,wx:-300,wy:220,a:.75})}
function s7(g,t){ // le chef attend le louveteau
  const S=3,v=RV*S*.86,sc=v*t+9000;bg(g,A.run,1.45,-120-t*10,40,5);
  g.save();shake(g,t,8);g.translate(W/2,H/2);g.rotate(.045);g.scale(1.05,1.05);g.translate(-W/2,-H/2);
  const f2=x=>700+20*n1((x+sc*.35)*.004,7),f=x=>845+10*n1((x+sc)*.002,9);
  ground(g,f2,sc*.35,[208,218,238],[156,172,210]);pines(g,A.pines,f2,sc*.35,420,470,15);
  const surge=ss(0,3,t)*(1-.35*ss(4,6,t));
  avalanche(g,A.P,{front:lerp(-60,640,surge),sol:x=>900,h:760,t:t*1.4,fill:'#a9b8da',spread:1.7,n:210,seed:12,blocs:50,size:.32});
  ground(g,f,sc,[234,236,246],[126,144,194]);
  const px=lerp(330,235,ss(0,1.8,t))+ss(3.2,5.6,t)*1010,cx=1270-ss(1.7,3.2,t)*560+ss(4.6,6,t)*110;
  const lb=ss(1.15,1.35,t)*(1-ss(3.6,3.8,t)),bk=ss(1.5,1.6,t)*(1-ss(2.2,2.4,t))+ss(3.2,3.3,t)*(1-ss(3.7,3.8,t));
  runner(g,{coat:'chef',s:1},cx,f(cx)-14,S,t,t/GALLOP.T,v,{flip:t<3.4?lerp(1,-1,lb):1,jaw:.25+.25*bk,neck:.3+.68*lb,eye:1.15});
  const st=ss(.9,1.1,t)*(1-ss(1.5,2,t));runner(g,PUP,px,f(px)+58+st*10,S*.62,t,t/GALLOP.T*1.15,v,{pitch:.16*st,neck:.28-.3*st,eye:1.3});
  g.restore();pines(g,A.pinesB,x=>1230,sc*1.5,7000,1200,28);mist(g,A.w,t,9,880,220,.42,2,-1500);flakes(g,t,{n:230,wx:-1500,wy:260,size:3.4,a:.8,streak:.02})}
// saut : trajectoire d'un loup, t0 = instant d'appel
const E0=800,E1=1210,GY=720,AIR=.74;
function leap(t,t0,s,yo){const v=RV*s*.92,xa=E0-34*s,xb=E1+62*s,yb=GY+24+yo,ya=GY+yo;
  if(t<t0)return{x:xa-(t0-t)*v,y:ya,ph:.28-(t0-t)/GALLOP.T,air:0,p:0};
  if(t<t0+AIR){const q=(t-t0)/AIR;return{x:lerp(xa,xb,q),y:lerp(ya,yb,q)-430*s*.6*q*(1-q),ph:lerp(.28,.44,q),air:1,p:lerp(-.26,.24,q)*ss(0,.12,q)*(1-ss(.93,1,q))}}
  const d=t-t0-AIR;return{x:xb+d*v,y:yb,ph:.44+d/GALLOP.T,air:0,p:0}}
function s8(g,T){ // le ravin
  const K=4.62,t=T<K?T:T<7.4?K+(T-K)*.2:K+.556+(T-7.4)*.9;
  bg(g,A.wide,1.3,-T*7,-40,2);g.save();const zz=1.02+.24*ss(4.2,7,T);shake(g,T,T>K&&T<7.4?3:8);g.translate(1010,600);g.scale(zz,zz);g.translate(-1010,-600+20*ss(4,7,T));
  const edgeL=x=>GY+(x>E0-60?(x-E0+60)*.12:0)+6*Math.sin(x*.01);
  // paroi du fond du ravin
  g.fillStyle='#8c9cc6';g.beginPath();g.moveTo(-300,660);for(let x=-300;x<2300;x+=40)g.lineTo(x,655+16*n1(x*.006,2));g.lineTo(2300,1400);g.lineTo(-300,1400);g.fill();pines(g,A.pinesFar,x=>665,300,130,170,51);
  const q=g.createLinearGradient(0,690,0,1150);q.addColorStop(0,'#6f80b0');q.addColorStop(1,'#141a38');g.fillStyle=q;g.fillRect(E0-60,690,E1-E0+120,600);g.globalAlpha=.4;g.drawImage(A.peak,A.peak.width*.32,A.peak.height*.4,A.peak.width*.08,A.peak.height*.12,E0-60,676,E1-E0+120,480);g.globalAlpha=1;{const k=g.createLinearGradient(0,690,0,1000);k.addColorStop(0,'rgba(20,26,60,0)');k.addColorStop(1,'rgba(14,18,44,.95)');g.fillStyle=k;g.fillRect(E0-60,690,E1-E0+120,600)}
  const fr0=lerp(-560,190,ss(0,K,t))+ss(K-.45,K+.55,t)*680+Math.max(0,t-K-.556)*1500;
  avalanche(g,A.P,{front:fr0,sol:x=>GY+15,h:lerp(520,720,T/8.5),t:t*1.3,fill:'#a9b8da',spread:2,n:230,seed:14,blocs:0,size:.3});
  const wall=(L)=>{g.save();g.beginPath();if(L){g.moveTo(-400,edgeL(-400));for(let x=-400;x<=E0;x+=16)g.lineTo(x,edgeL(x));for(let i=1;i<=12;i++)g.lineTo(E0-14-60*hash(i*1.3)-i*3,GY+10+i*52)}else{g.moveTo(2400,GY+24);for(let x=2400;x>=E1;x-=16)g.lineTo(x,GY+24+5*Math.sin(x*.012));for(let i=1;i<=12;i++)g.lineTo(E1+14+60*hash(i*2.7)+i*3,GY+34+i*52)}
    g.lineTo(L?-400:2400,1400);g.closePath();const q=g.createLinearGradient(0,GY,0,GY+430);q.addColorStop(0,'#e9ebf6');q.addColorStop(.2,'#a9b8dc');q.addColorStop(1,'#46568e');g.fillStyle=q;g.fill();g.clip();
    {const w0=A.peak.width,h0=A.peak.height,X=L?E0-330:E1;const m=A.wall[L?0:1];g.drawImage(m,X,GY+34)}
    g.restore();g.strokeStyle='rgba(255,246,236,.85)';g.lineWidth=4;g.beginPath();if(L)for(let x=-400;x<=E0;x+=16)g.lineTo(x,edgeL(x)+1);else for(let x=E1;x<=2400;x+=16)g.lineTo(x,GY+25+5*Math.sin(x*.012));g.stroke()};
  wall(true);wall(false);
  const S=1.3,jump=(w,t0,s,yo,o={})=>{const p=leap(t,t0,s,yo);if(p.x<-300||p.x>2300)return p;if(!p.air)shadow(g,p.x,p.y+3,s);wolf(g,{x:p.x,y:p.y,s,coat:w.coat,gait:'run',ph:p.ph,pitch:p.p,env:DAY,seed:w.s,t,...o});
    kick(g,s,p.ph,a=>{const z=leap(t-a,t0,s,yo);return z.air?[-999,-999]:[z.x,z.y]},w.s);
    const dl=t-t0-AIR;if(dl>0&&dl<1)for(let i=0;i<16;i++){const r=(14+50*dl)*s,h=w.s+i;g.globalAlpha=.6*(1-dl);g.drawImage(A.w,E1+80*s+(hash(h)-.4)*230*dl*s-r,GY+20+yo-hash(h+1)*110*dl*s-r,2*r,2*r)}g.globalAlpha=1;return p};
  const tL=4.32,LS=S*1.14,go=tL-.52;
  const chef=()=>{if(t<go){const x=leap(go,tL,LS,8).x,b=.5+.5*Math.sin(t*9);shadow(g,x,GY+12,LS);wolf(g,{x,y:GY+9,s:LS,coat:'chef',gait:'stand',env:DAY,seed:1,t,neck:1.02,flip:fr(t*.42)<.55?-1:1,jaw:.35*ss(.5,.8,b),headA:-.05})}else jump({coat:'chef',s:1},tL,LS,8,{eye:1.2})};
  const od=[0,1,3,2,4];od.slice(0,2).forEach((i,k)=>jump(PACK[i],.75+k*.62,S*PACK[i].k,-6));chef();od.slice(2).forEach((i,k)=>jump(PACK[i],1.95+k*.55,S*PACK[i].k,22));jump(PUP,3.62,S*.68,30);
  // l'avalanche au premier plan puis chute dans le ravin
  avalanche(g,A.P,{front:Math.min(fr0-60,E0+30),sol:x=>GY+50,h:300,t:t*1.6,spread:4,n:190,seed:16,blocs:90,size:.36});
  const fall=ss(K-.1,K+1,t);if(fall>0){for(let i=0;i<130;i++){const c=t*(1+.7*hash(i))+hash(i+.2),k=Math.floor(c),a=c-k,e=i*2.7+k*5.1,x=E0-60+a*(130+230*hash(e)),y=GY+20+a*a*560,s=(50+90*hash(e+.3))*(.6+a);if(t-a*.8<K+.2)continue;g.globalAlpha=Math.sin(Math.PI*a)*.95;g.drawImage(A.P[i%6],x-s,y-s,2*s,2*s)}g.globalAlpha=1}
  g.restore();const wh=ss(7.55,8.35,T);if(wh>0){avalanche(g,A.P,{front:lerp(-100,2700,wh),sol:x=>1150,h:1500,t:T,fill:'#c3cee6',spread:1.6,n:200,seed:18,blocs:0,size:.3});g.fillStyle=`rgba(238,242,250,${ss(7.9,8.45,T)})`;g.fillRect(0,0,W,H)}
  flakes(g,t,{n:210,wx:-500,wy:230,size:3,a:.8,streak:.012})}
function s9(g,t){ // il est vivant
  bg(g,A.gold,1.06+t*.006,-t*3,10);const f=x=>815+15*Math.sin(x*.003+1);
  mist(g,A.gd,t,10,660,260,.35,4,24);ground(g,f,0,[250,232,220],[168,156,190]);
  const how=ss(7.2,7.9,t),sm=1.55;
  [[1210,-22,0],[1420,-30,3],[1630,-16,1],[1330,20,2],[1590,30,4]].forEach(([x,y,i],k)=>{const w=PACK[i],s=sm*w.k,h=how*ss(0,1,(t-7.3-k*.13)*2);shadow(g,x,f(x)+y+4,s,.8);wolf(g,{x,y:f(x)+y,s,mir:1,coat:w.coat,gait:'stand',env:GOLD,seed:w.s,t,fog:.25*(1-ss(0,3,t)),neck:lerp(.62+.1*ss(1.5,2.2,t),1.15,h),headA:lerp(.08,-.92,h),jaw:.34*h,eye:1-.7*h})});
  // le chef sort de la brume
  const S=2.15,v=gspeed(WALK)*S,tw=Math.min(t,5.3),x=740-(5.3-tw)*v,wk=t<5.3,nz=ss(5.4,5.9,t)*(1-ss(6.7,7.2,t));
  const fg=.93*(1-ss(1.6,4.4,t));shadow(g,x,f(x)+12,S,1-fg);const r=wolf(g,{x,y:f(x)+10,s:S,coat:'chef',gait:wk?'walk':'stand',ph:tw/WALK.T,env:GOLD,seed:1,t,fog:fg,neck:lerp(lerp(.6,-.05,nz),1.16,how),headA:lerp(.12+.25*nz,-.95,how),jaw:.36*how,eye:1-.7*how-.3*nz,ears:.4*nz+.4*how});
  // le louveteau court vers lui
  const pt0=4.1,pv=RV*1.0,px=Math.max(990,1080+ (1-ss(pt0,pt0+.9,t))*0-ss(pt0,pt0+.8,t)*90),run=t>pt0&&t<pt0+.8;
  shadow(g,px,f(px)+20,1.05);wolf(g,{x:px,y:f(px)+18,s:1.05,mir:1,coat:'brun',gait:run?'walk':'stand',ph:t*2.4,env:GOLD,seed:66,t,neck:lerp(.8,1.12,how)+.1*nz,headA:lerp(-.1-.2*nz,-.85,how),jaw:.32*how,eye:1-.6*how,tail:-.6+.35*Math.sin(t*16)*ss(3.4,4,t)*(1-how)});
  if(how>.4)breath(g,r.head[0]+48,r.head[1]-70,t,[.5,-1],1.9,how);
  // brume
  const cl=1-ss(.3,4.6,t);for(let i=0;i<26;i++){const R=330+300*hash(i+.1),X=hash(i+.2)*1500-350-t*14*(1+hash(i)),Y=480+hash(i+.3)*480;g.globalAlpha=.85*cl;g.drawImage(A.w,X-R*1.4,Y-R,R*2.8,R*2)}g.globalAlpha=1;
  mist(g,A.gd,t,8,960,190,.35,8,36);flakes(g,t,{n:120,wx:-40,wy:62,a:.85,col:'#fff6ea'});
  g.fillStyle=`rgba(238,242,250,${1-ss(0,1.5,t)})`;g.fillRect(0,0,W,H);
  text(g,'القائد ما يخلّي حدّ وراه',330,92,ss(7.5,8.3,t)*(1-ss(10.1,10.6,t)),'Texte')}

const SH=[[0,s1],[7,s2],[14.2,s3],[19,s4],[22.6,s5],[30.1,s6],[35.1,s7],[41.1,s8],[49.6,s9],[60.01]];
function render(g,t){let i=0;while(t>=SH[i+1][0]-1e-6)i++;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.save();SH[i][1](g,t-SH[i][0]);g.restore();
  // etalonnage
  g.globalCompositeOperation='soft-light';g.fillStyle=i<2?'rgba(255,150,90,.14)':i==8?'rgba(255,190,110,.16)':'rgba(40,80,160,.20)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
  const v=g.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.62);v.addColorStop(0,'rgba(8,10,30,0)');v.addColorStop(1,'rgba(8,10,30,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);
  const fn=Math.round(t*FPS);g.globalCompositeOperation='overlay';g.drawImage(A.grain[fn%4],-(hash(fn)*200),-(hash(fn+.5)*100),W+200,H+100);g.globalCompositeOperation='source-over';
  const b=(1-ss(0,1.2,t))+ss(59,59.9,t);if(b>0){g.fillStyle=`rgba(4,5,12,${clamp(b)})`;g.fillRect(0,0,W,H)}
  g.fillStyle='#000';g.fillRect(0,0,W,110);g.fillRect(0,H-110,W,110)}
