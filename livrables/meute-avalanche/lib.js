// ---------- utilitaires ----------
const W=1920,H=1080,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const fr=x=>x-Math.floor(x);
const hash=n=>fr(Math.sin(n*127.1+11.7)*43758.5453);
const n1=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i+s*57.3),hash(i+1+s*57.3),u)*2-1};
const fbm1=(x,s=0)=>n1(x,s)*.55+n1(x*2.1,s+1)*.28+n1(x*4.3,s+2)*.17;
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

// ---------- decor : montagnes 3D (raymarching, une image par decor) ----------
const FS=`precision highp float;uniform vec2 R;uniform vec3 cp,ct,sun,sc,zen,hor,fogc;uniform float fov,seed,fogd,amp;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+seed*.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y*31.);}
vec3 nd(vec2 x){vec2 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+vec2(1,1));
return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
float ter(vec2 p,int oc){float a=0.,b=1.;vec2 d=vec2(0);p*=.32;
for(int i=0;i<13;i++){if(i>=oc)break;vec3 n=nd(p);float r=n.x;d+=n.yz;a+=b*r/(1.+dot(d,d)*.9);b*=.5;p=mat2(.8,-.6,.6,.8)*p*2.03;}return a*amp;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;vec3 f=normalize(ct-cp),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);
vec3 rd=normalize(u.x*r+u.y*up+fov*f);float t=.05;bool hit=false;
for(int i=0;i<420;i++){vec3 p=cp+rd*t;float d=p.y-ter(p.xz,9);if(d<.0006*t){hit=true;break;}t+=max(d*.32,.0004*t);if(t>45.)break;}
float sd=max(dot(rd,sun),0.);
vec3 sky=mix(hor,zen,pow(clamp(rd.y*1.7+.05,0.,1.),.6));
float cl=0.,am=.5;vec2 q=rd.xz/(abs(rd.y)+.18)*1.3;for(int i=0;i<6;i++){cl+=am*nd(q+seed).x;q=q*2.1+3.;am*=.5;}
sky=mix(sky,mix(hor,sc,.45)*1.05,smoothstep(.45,.85,cl)*.55*smoothstep(-.02,.25,rd.y));
sky+=sc*(pow(sd,900.)*2.+pow(sd,40.)*.35+pow(sd,6.)*.22);
vec3 col=sky;
if(hit){vec3 p=cp+rd*t;float e=.0012*t+.0008;
float hx=ter(p.xz+vec2(e,0),13)-ter(p.xz-vec2(e,0),13),hz=ter(p.xz+vec2(0,e),13)-ter(p.xz-vec2(0,e),13);
vec3 n=normalize(vec3(-hx,2.*e,-hz));float e2=.05;
float gx=ter(p.xz+vec2(e2,0),6)-ter(p.xz-vec2(e2,0),6),gz=ter(p.xz+vec2(0,e2),6)-ter(p.xz-vec2(0,e2),6);
vec3 n2=normalize(vec3(-gx,2.*e2,-gz));
float sh=1.,s=.02;for(int i=0;i<60;i++){vec3 q=p+sun*s;float d=q.y-ter(q.xz,8);sh=min(sh,14.*d/s);s+=clamp(d*.6,.012,.3);if(sh<.0||s>7.)break;}sh=clamp(sh,0.,1.);
float dif=max(dot(n,sun),0.)*sh;float snow=smoothstep(.36,.52,n.y*.6+n2.y*.4+.10*(nd(p.xz*22.).x-.5));
vec3 al=mix(vec3(.10,.105,.125)*(.7+.6*nd(p.xz*vec2(40.)+p.y*60.).x),vec3(.86,.9,.97),snow);
col=al*(sc*dif*1.75+zen*(.55+.45*n.y)*1.05+hor*.14*max(-dot(n.xz,sun.xz),0.));
float fa=1.-exp(-pow(t*fogd,1.35));vec3 fc=mix(fogc,sc,.35*pow(sd,5.));
fa=max(fa,(1.-exp(-t*.5))*smoothstep(.55*amp,.12*amp,p.y)*.75);col=mix(col,fc,clamp(fa,0.,1.));}
col=col/(col+.75)*1.55;col=pow(clamp(col,0.,1.),vec3(.4545*1.08));gl_FragColor=vec4(col,1.);}`;
let gl,gc,prog;
function terrain(o,w=2304,h=1296){
  if(!gl){gc=mk(w,h);gl=gc.getContext('webgl',{preserveDrawingBuffer:true});prog=gl.createProgram();
    for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(prog,x)}
    gl.linkProgram(prog);gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(prog,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(prog,'a'),2,gl.FLOAT,false,0,0)}
  const U=n=>gl.getUniformLocation(prog,n);gl.viewport(0,0,w,h);gl.uniform2f(U('R'),w,h);
  const l=Math.hypot(...o.sun);o={...o,sun:o.sun.map(x=>x/l)};
  for(const k of['cp','ct','sun','sc','zen','hor','fogc'])gl.uniform3f(U(k),...o[k]);
  for(const k of['fov','seed','fogd','amp'])gl.uniform1f(U(k),o[k]);
  gl.enable(gl.SCISSOR_TEST);for(let y=0;y<h;y+=72){gl.scissor(0,y,w,72);gl.drawArrays(gl.TRIANGLES,0,3);gl.finish()}
  const c=mk(w,h);c.getContext('2d').drawImage(gc,0,0);return c}

// ---------- volutes de neige ----------
function puff(seed,S,li,mid,da,L=[.45,-.75,.48]){
  const N=70,sp=[];for(let i=0;i<N;i++){const a=hash(seed+i*3.1)*TAU,r=Math.sqrt(hash(seed+i*5.7))*.6,s=.13+.2*hash(seed+i*7.3)*(1.1-r);sp.push([Math.cos(a)*r,Math.sin(a)*r*.92,s,.5*(1-r*r)])}
  const hgt=new Float32Array(S*S),al=new Float32Array(S*S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let u=x/S*2-1,v=y/S*2-1;
    u+=.03*n1(v*7+u*4,seed)+.006*n1(v*23-u*17,seed+3);v+=.03*n1(u*7-v*4,seed+7)+.006*n1(u*21+v*19,seed+5);
    let z=0,a=0;for(const s of sp){const dx=u-s[0],dy=v-s[1],q=1-(dx*dx+dy*dy)/(s[2]*s[2]);if(q>0){z=Math.max(z,s[3]+Math.sqrt(q)*s[2]*1.1);a=Math.max(a,Math.min(1,q*1.7))}}
    hgt[y*S+x]=z;al[y*S+x]=a*ss(1,.62,Math.hypot(x/S*2-1,y/S*2-1))}
  const c=mk(S,S),g=c.getContext('2d'),im=g.createImageData(S,S),d=im.data,l=Math.hypot(...L);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,k=3,X0=hgt[y*S+Math.max(0,x-k)],X1=hgt[y*S+Math.min(S-1,x+k)],Y0=hgt[Math.max(0,y-k)*S+x],Y1=hgt[Math.min(S-1,y+k)*S+x];
    let nx=-(X1-X0)*S/(4*k),ny=-(Y1-Y0)*S/(4*k),nz=.9;const m=Math.hypot(nx,ny,nz);
    let q=(nx*L[0]+ny*L[1]+nz*L[2])/m/l;q=clamp(q*.62+.2-(y/S-.5)*.5+(hgt[i]-.45)*.35);
    const col=q<.5?mix3(da,mid,q*2):mix3(mid,li,q*2-1);d[i*4]=col[0];d[i*4+1]=col[1];d[i*4+2]=col[2];d[i*4+3]=al[i]*255}
  g.putImageData(im,0,0);const b=mk(S,S),bg=b.getContext('2d');bg.filter='blur(1.6px)';bg.drawImage(c,0,0);return b}
const puffSet=(seed,l,m,d,L)=>[0,1,2,3,4,5].map(i=>puff(seed+i*101,300,l,m,d,L));
function soft(c,S=128){const k=mk(S,S),g=k.getContext('2d'),q=g.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);q.addColorStop(0,rgb(c,1));q.addColorStop(.4,rgb(c,.5));q.addColorStop(1,rgb(c,0));g.fillStyle=q;g.fillRect(0,0,S,S);return k}

// front d'avalanche : nuage qui bouillonne. front=x du pied, sol=fonction y(x)
function avalanche(g,P,o){const{front,sol,h,t,n=170,seed=1,spread=1.6,size=.34,speed=.35}=o;
  const L=[];for(let i=0;i<n;i++){const s=seed*91+i,r=speed*(.6+.8*hash(s+.3)),c=t*r+hash(s+.7),k=Math.floor(c),a=c-k,e=s*7.7+k*13.1;
    const d=Math.pow(hash(e+.1),1.35)*h*spread,hh=h*(1-Math.exp(-(d+.06*h)/(.42*h)))*(.86+.2*n1(d/h*3+t*.5,seed));
    const v=Math.pow(hash(e+.2),.8);
    const x=front-d-a*.16*h+Math.sin(a*3)*.05*h,base=sol(x),y=base-hh*(v*.85+a*.13);
    const sz=h*size*(.5+.75*hash(e+.4))*(.55+.6*a)*(.55+.6*clamp(d/(h*.7)));
    L.push([v-(d/h)*.25+a*.1,x,y,sz,Math.sin(Math.PI*a),(hash(e+.5)-.5)*1.1+a*.5,i%6])}
  L.sort((a,b)=>b[0]-a[0]);
  // masse opaque derriere les volutes
  if(o.fill){g.fillStyle=o.fill;g.beginPath();g.moveTo(front-h*spread*3,sol(front)+h*.3);for(let j=0;j<=40;j++){const d=h*spread*3*(1-j/40),x=front-d-h*.12;g.lineTo(x,sol(x)-h*.8*(1-Math.exp(-d/(.5*h)))*(.85+.1*n1(d/h*3+t*.5,seed)))}g.lineTo(front-h*.1,sol(front)+h*.3);g.fill()}
  for(const[,x,y,s,a,r,k]of L){g.globalAlpha=clamp(a*1.6)*(o.alpha??1);g.save();g.translate(x,y);g.rotate(r);g.drawImage(P[k],-s,-s,s*2,s*2);g.restore()}
  // blocs projetes au pied
  g.globalAlpha=1;const nb=o.blocs??60;for(let i=0;i<nb;i++){const s=seed*31+i*1.7,c=t*(1.1+hash(s)*.9)+hash(s+2),k=Math.floor(c),a=c-k,e=s+k*3.3;
    const x=front-h*.25+a*h*(.25+.35*hash(e)),y=sol(x)-h*(.05+.38*hash(e+1))*4*a*(1-a),z=h*(.006+.018*hash(e+3)**2)*(1-a*.4);
    g.save();g.translate(x,y);g.rotate(a*9+i);g.fillStyle=o.bloc||'#dfe8f4';g.beginPath();for(let q=0;q<6;q++){const A=q/6*TAU,R=z*(.7+.5*hash(e+q));g.lineTo(Math.cos(A)*R,Math.sin(A)*R)}g.fill();g.fillStyle='rgba(60,80,120,.35)';g.fillRect(-z*.6,z*.1,z*1.2,z*.5);g.restore()}
}
// flocons
function flakes(g,t,o){const{n=160,wx=-120,wy=170,size=2.4,a=.8,seed=3,streak=0}=o;g.strokeStyle=g.fillStyle=o.col||'#fff';g.lineCap='round';
  for(let i=0;i<n;i++){const s=seed*77+i,z=.35+.9*hash(s+.1)**2,mx=W+200,my=H+120;
    let x=hash(s+.2)*mx+wx*z*t+30*Math.sin(t*1.3+i),y=hash(s+.3)*my+wy*z*t;x=((x%mx)+mx)%mx-100;y=((y%my)+my)%my-60;
    g.globalAlpha=a*(.35+.65*hash(s+.4));const r=size*z*(.6+.7*hash(s+.5));
    if(streak){g.lineWidth=r*1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x-wx*z*streak,y-wy*z*streak);g.stroke()}else{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}}
  g.globalAlpha=1}
// sapin enneige (sprite)
function pine(seed,hh,dark,snow){const w=hh*.62,c=mk(w,hh),g=c.getContext('2d');g.translate(w/2,0);
  g.fillStyle=rgb(mix3(dark,[0,0,0],.3));g.fillRect(-hh*.014,hh*.1,hh*.028,hh*.9);const L=15;g.fillStyle=rgb(dark);g.beginPath();g.moveTo(0,0);g.lineTo(hh*.03,hh*.13);g.lineTo(-hh*.03,hh*.13);g.fill();
  for(let i=L;i>=0;i--){const y=hh*(.07+.81*i/L),wd=w*.47*Math.pow((i+.4)/(L+.4),.85)*(.8+.4*hash(seed+i));
    for(const sd of[-1,1])for(let j=0;j<9;j++){const f=(j+.5)/9,x=sd*wd*f,yy=y+hh*.075*f*f+hh*.012*hash(seed+i*9+j),l=hh*.075*(1.05-f*.5);
      g.fillStyle=rgb(mix3(dark,[0,0,0],.35*hash(seed+i*5+j)));g.beginPath();g.moveTo(x-l*.5,yy);g.lineTo(x+l*.5,yy);g.lineTo(x+sd*l*.35,yy+l*1.05);g.fill();
      if(hash(seed+i*17+j*3+sd)>.22){g.fillStyle=rgb(mix3(snow,dark,.3*hash(seed+j+i)),.95);g.beginPath();g.ellipse(x,yy+l*.05,l*.62,l*.22,sd*.38,0,TAU);g.fill()}}}
  return c}
