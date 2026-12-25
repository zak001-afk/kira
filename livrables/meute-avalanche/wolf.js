// ---------- loup articule, pelage dessine poil par poil. repere: sol y=0, garrot ~ -100, regarde vers +x ----------
const COATS={
 chef:{saddle:[70,74,86],flank:[150,153,162],belly:[228,226,222],leg:[196,194,190],mask:[236,234,230]},
 gris:{saddle:[58,54,54],flank:[122,113,106],belly:[196,184,170],leg:[158,143,126],mask:[205,196,184]},
 brun:{saddle:[54,42,36],flank:[118,90,68],belly:[190,164,136],leg:[142,108,80],mask:[202,180,154]},
 noir:{saddle:[26,26,32],flank:[50,49,56],belly:[92,88,90],leg:[56,54,58],mask:[98,94,96]},
 clair:{saddle:[118,106,94],flank:[176,163,146],belly:[226,216,202],leg:[198,182,160],mask:[232,224,212]}};
const cr=(P,u)=>{const n=P.length-1,x=clamp(u)*n,i=Math.min(n-1,Math.floor(x)),f=x-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)],r=[];
  for(let k=0;k<b.length;k++)r.push(.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f));return r};
// tube : P=[x,y,rayonHaut,rayonBas]
function tube(g,P,o){const M=o.m||22,S=[];for(let i=0;i<=M;i++){const u=i/M,p=cr(P,u),q=cr(P,Math.min(1,u+.01)),r=cr(P,Math.max(0,u-.01));let tx=q[0]-r[0],ty=q[1]-r[1],l=Math.hypot(tx,ty)||1;S.push([p[0],p[1],p[2],p[3],tx/l,ty/l])}
  const at=(u,v)=>{const x=clamp(u)*M,i=Math.min(M-1,x|0),f=x-i,a=S[i],b=S[i+1],r=v<0?lerp(a[2],b[2],f):lerp(a[3],b[3],f),tx=lerp(a[4],b[4],f),ty=lerp(a[5],b[5],f);return[lerp(a[0],b[0],f)-ty*r*v,lerp(a[1],b[1],f)+tx*r*v,tx,ty]};
  // fond : bandes de couleur
  g.lineJoin='round';const B=o.bands||6;if(!o.nofill){
  g.beginPath();for(let i=0;i<=M;i++){const p=at(i/M,-1);g.lineTo(p[0],p[1])}for(let i=M;i>=0;i--){const p=at(i/M,1);g.lineTo(p[0],p[1])}g.closePath();
  g.fillStyle=o.col(.5,0,.5);g.fill();
  if(P[0][2]>1){for(const e of[0,M]){const s=S[e];g.beginPath();g.arc(s[0],s[1],Math.min(s[2],s[3])*.98,0,TAU);g.fillStyle=o.col(e/M,0,.5);g.fill()}}
  for(let b=0;b<B;b++){const v0=-1+2*b/B,v1=-1+2*(b+1)/B+.04;for(let k=0;k<4;k++){const u0=k/4,u1=(k+1)/4+.01;g.fillStyle=o.col((u0+u1)/2,(v0+v1)/2,.5);g.beginPath();for(let i=0;i<=5;i++){const p=at(lerp(u0,u1,i/5),v0);g.lineTo(p[0],p[1])}for(let i=5;i>=0;i--){const p=at(lerp(u0,u1,i/5),v1);g.lineTo(p[0],p[1])}g.fill()}}}
  // poils
  const n=o.hairs;g.lineCap='round';for(let i=0;i<n;i++){const s=o.seed+i*1.618,u=o.rev?1-(i+hash(s))/n:(i+hash(s))/n,v=hash(s+.31)*2.06-1.03,p=at(u,v),len=o.len*(.6+.8*hash(s+.5))*(o.lenf?o.lenf(u,v):1),sg=o.rev?1:-1,dr=(o.drop??.35)*(v+.25)+(hash(s+.9)-.5)*.5;
    let dx=sg*p[2]-p[3]*dr,dy=sg*p[3]+p[2]*dr;dx+=(o.wind||0)*.3*(n1(i+o.t*7,2));
    g.strokeStyle=o.col(u,v,hash(s+.77));g.lineWidth=o.hw*(.6+.8*hash(s+.2));g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[0]+dx*len*.55,p[1]+dy*len*.55-.4,p[0]+dx*len,p[1]+dy*len+len*.12);g.stroke()}
  return at}
function ik(A,B,l1,l2,s){let dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy);const m=(l1+l2)*.992;if(d>m){dx*=m/d;dy*=m/d;d=m}d=Math.max(d,Math.abs(l1-l2)+2);
  const a=Math.atan2(dy,dx),c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),k=a+s*c;return[[A[0]+Math.cos(k)*l1,A[1]+Math.sin(k)*l1],[A[0]+dx,A[1]+dy]]}

// allures -> pied {x,y,a}, x relatif a l'articulation
const GALLOP={T:.5,duty:.24,off:{hn:0,hf:.09,fn:.47,ff:.37},stroke:84},WALK={T:1.15,duty:.62,off:{hn:0,fn:.24,hf:.5,ff:.74},stroke:44};
const gspeed=G=>G.stroke/(G.duty*G.T);
function foot(G,k,ph){const run=G===GALLOP,fore=k[0]=='f',p=fr(ph-G.off[k]),s=G.stroke,c=fore?(run?6:0):(run?6:0);
  if(p<G.duty){const q=p/G.duty;return{x:c+s*(.5-q),y:0,a:lerp(run?-.45:-.12,run?.75:.4,q*q),on:1}}
  const q=(p-G.duty)/(1-G.duty),e=q*q*(3-2*q),lift=run?(fore?34:27):(fore?11:8);
  return{x:c+s*(e-.5)+(run?Math.sin(q*Math.PI*2)*-7:0),y:-lift*Math.pow(Math.sin(Math.PI*Math.pow(q,.8)),1.1),a:lerp(run?.75:.4,run?-.45:-.12,ss(.3,1,q))+Math.sin(Math.PI*Math.min(1,q*1.25))*(run?(fore?1.35:.7):(fore?.8:.35)),on:0}}

/* o:{x,y,s,coat,ph,gait:'run'|'walk'|'stand',neck,headA,jaw,ears,flip,pitch,env,seed,t,lod,air} */
function wolf(g,o){const env=o.env,C=COATS[o.coat||'gris'],run=o.gait==='run',stand=o.gait==='stand',G=run?GALLOP:WALK,ph=o.ph||0,t=o.t||0,sd=(o.seed||1)*37;
  g.save();g.translate(o.x,o.y);if(o.rot)g.rotate(o.rot);g.scale(o.s*(o.mir?-1:1),o.s);
  const px=o.s,lod=o.lod??clamp(px/1.6,.2,5),hw=Math.max(.17,px<1?.8/Math.sqrt(px):.72/Math.pow(px,.62));
  const breathe=Math.sin(t*2.2+sd)*.8;
  const gat=run?Math.cos(TAU*(ph-.87)):0; // 1=rassemble, -1=etendu
  const bob=run?-5*Math.cos(TAU*2*(ph-.36))+5:stand?0:1.4*Math.cos(TAU*2*ph);
  const pit=(o.pitch||0)+(run?.075*Math.sin(TAU*(ph-.62)):stand?0:.012*Math.sin(TAU*2*ph));
  const cp=Math.cos(pit),sp=Math.sin(pit),X=(x,y)=>{const dx=x,dy=y+82;return[dx*cp-dy*sp,dx*sp+dy*cp-82+bob]};
  const hx=-42+gat*5,sx=38-gat*6,ar=gat*5; // colonne
  const na=(o.neck??(run?.28:.62))+(run?.06*Math.sin(TAU*(ph-.1)):stand?0:.03*Math.sin(TAU*2*ph)); // angle cou au dessus horizontale
  const sh=X(sx,-83),nk=l=>[sh[0]+Math.cos(na)*l,sh[1]-3-Math.sin(na)*l-Math.sin(l/50*Math.PI)*2];
  const n1_=nk(17),n2=nk(33),n3=nk(47);
  const P=[[...X(hx-17,-84+ar*.3),9,11],[...X(hx-2,-86),14,24],[...X(-15,-87-ar),13,19+(run?-1:1)],[...X(12,-85-ar*.6),16,27+breathe*.5],[...sh,20,32],[...n1_,20,26],[...n2,17,20],[...n3,13,14]];
  const K=env.shade||(c=>c);
  const paint=(sel,dim=0,rk=1)=>(u,v,r)=>{let c=sel(u,v,r);const j=.80+.4*r;c=[c[0]*j,c[1]*j,c[2]*j];
    let li=lerp(1.08,.62,clamp(v*.5+.5));c=[c[0]*env.amb[0]*li,c[1]*env.amb[1]*li,c[2]*env.amb[2]*li];
    const rim=ss(-.62,-1,v)*rk*env.rimk*(.5+r);c=mix3(c,env.rim,clamp(rim*(1-dim)));if(dim)c=mix3(c,env.dimc||[20,26,44],dim);if(env.fog)c=mix3(c,env.fogc,clamp(env.fog+(o.fog||0)));else if(o.fog)c=mix3(c,env.fogc,o.fog);return rgb(c)};
  const body=(u,v,r)=>{const e=v+(r-.5)*.55+.15*Math.sin(u*9+sd);let c=e<-.15?mix3(C.saddle,C.flank,ss(-1.1,-.15,e)):mix3(C.flank,C.belly,ss(-.05,.85,e));
    if(u>.6)c=mix3(c,C.belly,ss(.6,.95,u)*ss(-.1,.5,v)*.7);if(u>.45&&u<.75&&v<-.1)c=mix3(c,C.saddle,.35);return c};
  const legc=(u,v,r)=>u<.3?mix3(C.flank,C.saddle,.25*(1-u/.3)):mix3(mix3(C.flank,C.leg,ss(0,.45,u)),C.saddle,ss(.2,-.9,v)*.22);
  const base={t,hw,wind:run?1.2:.6};
  // pattes
  const legs={};for(const k of['ff','hf','fn','hn']){const fore=k[0]=='f',far=k[1]=='f',J=fore?X(sx-3,-73):X(hx+1,-79);
    let f=o.feet?o.feet(k,foot(G,k,ph)):stand?{x:({ff:7,fn:-1,hf:6,hn:-9})[k],y:0,a:fore?.02:.0,on:1}:foot(G,k,ph);
    const jx=(fore?sx-3:hx+1)+(far?4:0);J[0]+=far?4:0;const paw=[jx+f.x+(fore?0:-3),f.y-3+(far?-3:0)+(o.air||0)*0];
    const pl=fore?15:21,a0=fore?-.08:.32,ang=f.a+a0; // articulation basse au dessus du pied
    const low=[paw[0]+Math.sin(ang)*pl*(fore?1:-1)*(fore?1:1)*(fore?1:1),paw[1]-Math.cos(ang)*pl];
    if(!fore){const h=f.a-.32;low[0]=paw[0]+Math.sin(h)*pl;low[1]=paw[1]-Math.cos(h)*pl}
    const[kn,lw]=ik(J,low,fore?27:29,fore?34:33,fore?1:-1);const dx=lw[0]-low[0],dy=lw[1]-low[1];paw[0]+=dx;paw[1]+=dy;
    legs[k]={J,kn,lw,paw,f,fore,far}}
  const leg=L=>{const{J,kn,lw,paw,fore,far}=L,dim=far?.42:0,col=paint(legc,dim,.25),md=(a,b,f)=>[lerp(a[0],b[0],f),lerp(a[1],b[1],f)];
    // pied
    const pa=L.f.on?0:clamp(L.f.a*.7,-.3,1.3);g.save();g.translate(paw[0],paw[1]);g.rotate(pa);g.fillStyle=col(1,.3,.45);g.beginPath();g.ellipse(3,.2,7,3.9,.08,0,TAU);g.fill();g.fillStyle=col(1,-.5,.7);g.beginPath();g.ellipse(2,-1.6,5,2.4,.1,0,TAU);g.fill();g.strokeStyle=paint(()=>[30,28,30],dim)(1,0,.5);g.lineWidth=.8;for(const q of[5,8]){g.beginPath();g.moveTo(q,-.8);g.lineTo(q+1.3,2.6);g.stroke()}g.restore();
    const T=fore?[[...J,7,8],[...md(J,kn,.55),9.5,9.5],[...kn,6.8,6.8],[...md(kn,lw,.5),5,5],[...lw,4.3,4.3],[...paw,3.8,3.8]]
      :[[...J,11,11],[...md(J,kn,.5),14,14],[...md(kn,J,.06),10,9],[...md(kn,lw,.5),6.2,6.2],[...lw,4.4,4.6],[...paw,3.7,3.7]];
    tube(g,T,{...base,col,hairs:(far?70:170)*lod|0,len:far?5:5.5,lenf:(u)=>u<.35?1.35:.62,seed:sd+(fore?500:900),rev:1,drop:.1,m:20,bands:3,wind:0})};
  leg(legs.hf);leg(legs.ff);
  // queue
  const tb=X(hx-15,-88),ta=o.tail??(run?.05:-.95),tw=(run?.22:.12)*Math.sin(TAU*(run?ph:t*.35)+1);const TP=[];for(let i=0;i<6;i++){const f=i/5,a=ta+tw*f*1.8+(run?-.1:-.25)*f,l=56*f;TP.push([tb[0]-Math.cos(a)*l,tb[1]-Math.sin(a)*l+(run?3*Math.sin(f*4-TAU*ph):0),lerp(6,9.5,Math.sin(f*2.6))*(f>.95?.35:1),lerp(6,10,Math.sin(f*2.6))*(f>.95?.35:1)])}
  tube(g,TP,{...base,col:paint((u,v)=>mix3(mix3(C.flank,C.saddle,v<0?.6:.1),C.saddle,ss(.75,1,u))),hairs:200*lod|0,len:12,seed:sd+300,rev:1,drop:.3,m:16});
  // corps + cou
  const far=o.flip!==undefined&&o.flip<0;
  const at=tube(g,P,{...base,col:paint(body),hairs:900*lod|0,len:9.5,lenf:(u,v)=>(u>.52?1.45:1)*(v>.6?1.25:1)*(v<-.7?.8:1),seed:sd,drop:.45,m:34,bands:8});
  leg(legs.hn);leg(legs.fn);
  // raccord epaule/cuisse
  tube(g,[[...X(hx-9,-88),7,11],[...X(hx+1,-80),13,15],[...X(hx+9,-70),8,10]],{...base,col:paint((u,v,r)=>mix3(mix3(C.saddle,C.flank,.55+.45*u),C.leg,u*.3),0,.1),hairs:230*lod|0,len:9,seed:sd+40,rev:1,drop:.7,m:8,nofill:1});
  tube(g,[[...X(sx-2,-92),7,8],[...X(sx-1,-79),11,12],[...X(sx-6,-66),8,9]],{...base,col:paint((u,v,r)=>mix3(mix3(C.saddle,C.flank,.5+.5*u),C.leg,u*.35),0,.1),hairs:240*lod|0,len:9,seed:sd+60,rev:1,drop:.5,m:8,nofill:1});
  // tete
  g.save();g.translate(n3[0],n3[1]);const ha=o.headA??(run?.1:.12);const fl=o.flip??1;if(fl<0)g.translate(-2,0);g.scale(fl*1.16,1.16);g.rotate(ha);
  head(g,{C,paint,lod,hw:hw*.8,sd,jaw:o.jaw??(run?.32+.1*Math.sin(TAU*ph):0),ears:o.ears??(run?.75:0),env,eye:o.eye??1,look:o.look||0,scar:o.coat=='chef'});g.restore();
  g.restore();return{legs,head:[o.x+n3[0]*o.s*(o.mir?-1:1),o.y+n3[1]*o.s]}}

function head(g,o){const{C,paint,lod,hw,sd,jaw,ears,env}=o;
  const P2=(pts)=>{g.beginPath();const n=pts.length;for(let i=0;i<n;i++){const a=pts[(i-1+n)%n],b=pts[i],c=pts[(i+1)%n],d=pts[(i+2)%n];if(!i)g.moveTo(b[0],b[1]);g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}g.closePath()};
  const mask=(x,y,r)=>{ // couleur selon la zone
    const line=-1.5+clamp((x-10)/20)*2.2;let c=mix3(C.saddle,C.flank,ss(-14,-3,y+(r-.5)*5));c=mix3(c,C.mask,ss(line-1,line+3.5,y+(r-.5)*3));
    c=mix3(c,C.mask,.8*Math.exp(-((x-9)**2/14+(y+8)**2/3)));c=mix3(c,C.saddle,.45*Math.exp(-((x-22)**2/90+(y+2.4)**2/2)));c=mix3(c,C.saddle,.5*Math.exp(-((x-6)**2/14+(y+3)**2/2.5)));return c};
  const pc=(x,y,r,dim)=>paint(()=>mask(x,y,r),dim)(0,clamp((y+5)/14,-1,1)*.8+(y<-9?-.3:0),r);
  const ear=(ox,oy,dim)=>{g.save();g.translate(ox,oy);g.rotate(-ears*1.15-.05);const c1=paint(()=>mix3(C.saddle,C.flank,.35),dim),c2=paint(()=>mix3(C.mask,[90,60,60],.45),dim);
    g.fillStyle=c1(0,-.2,.5);g.beginPath();g.moveTo(-5.5,3);g.quadraticCurveTo(-5.5,-8,-.5,-16);g.quadraticCurveTo(5,-9,5.5,3);g.fill();
    g.fillStyle=c2(0,.2,.35);g.beginPath();g.moveTo(-1.6,2);g.quadraticCurveTo(-1.8,-7,.2,-12.8);g.quadraticCurveTo(3.8,-7,4,2);g.fill();
    for(let i=0;i<46*lod;i++){const s=sd+i*2.3,f=hash(s),q=hash(s+1),x=lerp(-5,4.8,q)*(1-f*.9),y=3-f*17;g.strokeStyle=(q>.35&&q<.85&&f<.7?c2:c1)(0,q<.25?-.95:-.1,hash(s+2));g.lineWidth=hw;g.beginPath();g.moveTo(x,y);g.lineTo(x-.6+q,y-2.6);g.stroke()}g.restore()};
  ear(1.5,-9.5,.38);
  // machoire
  if(jaw>.02){g.fillStyle=paint(()=>[70,22,28])(0,.2,.4);g.beginPath();g.moveTo(8,3);g.lineTo(28,2);g.lineTo(8+18*Math.cos(jaw),4+18*Math.sin(jaw));g.fill()}
  g.save();g.translate(7,4);g.rotate(jaw);
  if(jaw>.12){g.fillStyle=paint(()=>[206,96,104])(0,-.1,.5);g.beginPath();g.moveTo(3,1);g.quadraticCurveTo(12,-3.2,19,-.6);g.quadraticCurveTo(21,1.5,17,2);g.lineTo(3,3);g.fill()}
  P2([[-6,-1],[4,1.2],[13,.8],[19,.2],[20.5,1.6],[18.5,3.4],[10,5],[0,7.5],[-8,8]]);g.fillStyle=pc(14,6,.5);g.fill();
  if(jaw>.12){g.fillStyle=paint(()=>[240,236,222])(0,-.4,.5);for(const[x,h]of[[18,3.2],[14,1.2],[11.5,1.3],[9,1.4]]){g.beginPath();g.moveTo(x-.8,1);g.lineTo(x+.2,1-h);g.lineTo(x+.8,1);g.fill()}}
  for(let i=0;i<60*lod;i++){const s=sd+i*3.7+.5,x=-6+24*hash(s),y=1.8+hash(s+1)*(4.6-x*.12);g.strokeStyle=pc(x+7,y+5,hash(s+2));g.lineWidth=hw;g.beginPath();g.moveTo(x,y);g.lineTo(x-3.4,y+1.2);g.stroke()}g.restore();
  const top=[[-12,-7],[-5,-11],[2,-11.6],[8,-9.6],[12.5,-5.8],[18,-3.8],[25,-3.2],[30,-3],[32.4,-.9],[31.4,2.2],[26,3.9],[18,4.4],[12,5.2],[6,9],[-4,13],[-12,11]];
  if(jaw>.12){g.fillStyle=paint(()=>[245,241,228])(0,-.4,.5);for(const[x,h]of[[27.2,4.4],[23,1.6],[20,1.8],[17,1.8]]){g.beginPath();g.moveTo(x-1.1,3);g.lineTo(x+.1,3.4+h);g.lineTo(x+1.1,3);g.fill()}}
  P2(top);g.fillStyle=pc(8,0,.5);g.fill();
  g.save();P2(top);g.clip();for(let i=0;i<9;i++)for(let j=0;j<8;j++){const x=-13+i*5,y=-13+j*3.4;g.fillStyle=pc(x+2.5,y+1.7,.5);g.fillRect(x,y,5.3,3.7)}g.restore();
  // poils de la tete, du nez vers l'arriere
  const N=520*lod|0;for(let i=0;i<N;i++){const s=sd+i*1.37+.2,f=(i+hash(s))/N,x=lerp(-12,29,f),tp=x<2?-11.2+(x<-5?(-5-x)*.5:0):x<12.5?lerp(-11.4,-5.8,Math.pow((x-2)/10.5,1.5)):lerp(-5.6,-3,Math.min(1,(x-12.5)/10)),bt=x<6?11.5-(x+4)*.25:x<12?lerp(9,5,(x-6)/6):4;
    const y=lerp(tp,bt,hash(s+.4));if(Math.hypot((x-11.6)*.75,(y+4.6)*1.3)<2)continue;const l=lerp(8,1.7,clamp((x+12)/32))*(.7+.6*hash(s+.6))*(y>4&&x<4?1.4:1),a=Math.PI-(y+2)*.075*(x<8?1:.4)+(hash(s+.8)-.5)*.4;
    g.strokeStyle=pc(x,y,hash(s+.9));g.lineWidth=hw*(x>16?.7:1);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  ear(-4,-8.6,0);
  // truffe, bouche, oeil
  const dk=paint(()=>[24,22,26]);g.fillStyle=dk(0,0,.5);P2([[29,-3.4],[32,-3],[33.4,-1],[32,1.4],[30,.8],[28.8,-1.2]]);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(31.2,-2.3,1.1,.45,.3,0,TAU);g.fill();
  g.strokeStyle=dk(0,0,.5);g.lineWidth=.55;g.beginPath();g.moveTo(31,1.4);g.quadraticCurveTo(28.5,3.9,22,3.9);g.quadraticCurveTo(17,4,13.5,5.4);g.stroke();
  g.save();g.translate(11.6,-4.7);g.rotate(.32);const op=o.eye;g.fillStyle=dk(0,0,.3);g.beginPath();g.moveTo(-3.6,-.2);g.quadraticCurveTo(-.4,-2.5*op-.4,3.4,.9);g.quadraticCurveTo(0,2*op+.4,-3.6,-.2);g.fill();
  g.save();g.beginPath();g.moveTo(-2.5,-.1);g.quadraticCurveTo(-.2,-1.9*op,2.5,.6);g.quadraticCurveTo(0,1.5*op,-2.5,-.1);g.clip();g.fillStyle=rgb(mix3([238,176,52],env.eyec||[238,176,52],.3));g.fillRect(-3,-3,6,6);g.fillStyle='rgba(120,60,10,.6)';g.beginPath();g.arc(.1+o.look,-.1,1.7,0,TAU);g.lineWidth=.5;g.strokeStyle='rgba(80,40,10,.8)';g.stroke();g.fillStyle='#0b0a0c';g.beginPath();g.arc(.1+o.look,-.1,.78,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(.65+o.look,-.65,.33,0,TAU);g.fill();g.restore();g.restore();
  if(o.scar){g.strokeStyle='rgba(120,70,70,.75)';g.lineWidth=.7;g.beginPath();g.moveTo(14.5,-5.2);g.lineTo(17.2,1.4);g.stroke()}
}
