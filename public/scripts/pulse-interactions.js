(function(){var D=window.HUB,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* rolling digits */
[].forEach.call(document.querySelectorAll('.px-num'),function(n){var v=n.getAttribute('data-v'),spans=[];n.textContent='';n.setAttribute('role','img');n.setAttribute('aria-label',v);
 v.split('').forEach(function(ch,k){var reel=document.createElement('span');reel.className='px-reel';reel.setAttribute('aria-hidden','true');var st=document.createElement('span'),h='';for(var i=0;i<=10;i++)h+='<b>'+(i%10)+'</b>';st.innerHTML=h;reel.appendChild(st);n.appendChild(reel);spans.push([st,+ch===0?10:+ch,k])});
 function go(){spans.forEach(function(p){p[0].style.transitionDelay=(p[2]*.14)+'s';p[0].style.transform='translateY(-'+(p[1]*1)+'em)'})}
 if(reduce){spans.forEach(function(p){p[0].style.transform='translateY(-'+p[1]+'em)'});return}
 new IntersectionObserver(function(e,o){if(e[0].isIntersecting){go();o.disconnect()}},{threshold:.4}).observe(n)});
/* hero card: live department motif + label */
var cv=document.getElementById('px-cv');
if(cv&&D.card){D.card(cv,function(i,o,r){var n=document.querySelector('.px-front .px-name');if(!n)return;n.style.setProperty('--dc','rgb('+r.M.join(',')+')');n.querySelector('small').textContent=(i<9?'0':'')+(i+1)+' / 10';var s=n.querySelector('strong');s.style.opacity=0;setTimeout(function(){s.textContent=o.sh;s.style.opacity=1},180)})}
/* panel parallax: one CSS variable per frame, transforms only */
var pn=document.querySelector('.px-panel');
if(pn&&!reduce){var tk=0,vis=true;new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(pn);
 function upd(){tk=0;if(!vis)return;var b=pn.getBoundingClientRect(),c=(b.top+b.height/2-innerHeight/2)/innerHeight;pn.style.setProperty('--py',Math.max(-60,Math.min(60,c*-90)).toFixed(1)+'px')}
 addEventListener('scroll',function(){if(!tk)tk=requestAnimationFrame(upd)},{passive:true});upd()}
/* ribbon scale */
var rb=document.querySelector('.px-rib'),ri=document.querySelector('.px-rib-in');
function fit(){if(!rb)return;var s=Math.max(.45,rb.clientWidth/1600);ri.style.setProperty('--s',s);rb.style.height=(300*s)+'px'}
fit();addEventListener('resize',fit);

/* fan cards: static motif on every card, live animation only on the hovered one */
var keys=Object.keys(D.rooms),live=null,lraf=0;
function paintCard(cv,i,t){var cx=cv.getContext('2d');cx.clearRect(0,0,cv.width,cv.height);D.motif(cx,i,cv.width,cv.height,1.5,[255,255,255],D.rgb(D.rooms[keys[i]].hm),t)}
var cards=[].slice.call(document.querySelectorAll('.px-c'));
cards.forEach(function(a,i){var cv=a.querySelector('canvas');paintCard(cv,i);if(reduce)return;var t0=0,last=0;
 function tick(now){if(live!==a)return;if(now-last>33){last=now;paintCard(cv,i,6+(now-t0)/1000)}requestAnimationFrame(tick)}
 function on(){live=a;t0=performance.now();requestAnimationFrame(tick)}function off(){if(live===a){live=null;paintCard(cv,i)}}
 a.addEventListener('pointerenter',function(){document.documentElement.classList.add('cx-over')});a.addEventListener('pointerleave',function(){document.documentElement.classList.remove('cx-over')});a.addEventListener('pointerenter',on);a.addEventListener('focus',on);a.addEventListener('pointerleave',off);a.addEventListener('blur',off)});

/* stack studio: stage glow follows the room you just added */
var st=document.querySelector('.sk-stage'),skc=document.querySelector('.sk-cards');
if(st&&skc){new MutationObserver(function(ms){ms.forEach(function(m){var b=m.target;if(b.getAttribute('aria-pressed')==='true'){var li=b.closest('.sk-c');if(li&&D.rooms[li.dataset.slug])st.style.setProperty('--glow','rgba('+D.rgb(D.rooms[li.dataset.slug].hm).join(',')+',.62)')}else if(!document.querySelector('.sk-c.on'))st.style.removeProperty('--glow')})}).observe(skc,{attributes:true,attributeFilter:['aria-pressed'],subtree:true})}
})();
/* ===== hero: curved 3D ring of the ten service posters (raw WebGL, drag to spin) ===== */
(function(){var D=window.HUB,keys=Object.keys(D.rooms),N=keys.length,root=document.querySelector('.cx');if(!root||!D.motif)return;
var cv=root.querySelector('canvas'),tip=root.querySelector('.cx-tip'),links=[].slice.call(root.querySelectorAll('.cx-sr a')),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var TW=640,TH=760,TS=innerWidth>900?1024:512;
function rg(h){return D.rgb(h)}
function fillBg(c,col){c.fillStyle=col;c.fillRect(0,0,TW,TH)}
function lin(c,a,b){var g=c.createLinearGradient(0,0,0,TH);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,TW,TH)}
function fit(c,txt,tpl,max,sz){do{c.font=tpl.replace('S',sz);if(c.measureText(txt).width<=max)break;sz-=3}while(sz>24);return sz}
function mono(c,t,x,y,col,al){c.font='500 13px "JetBrains Mono",monospace';c.textAlign=al||'left';c.fillStyle=col;if('letterSpacing' in c)c.letterSpacing='2px';c.fillText(t,x,y);if('letterSpacing' in c)c.letterSpacing='0px'}
function head(c,r,i,col){mono(c,(i<9?'0':'')+(i+1)+' — '+r.stage.toUpperCase(),40,52,col);mono(c,'SLATOUT',TW-40,52,col,'right')}
function foot(c,t,col){mono(c,t,40,TH-40,col)}
function title(c,lines,tpl,x,y,col,max,lh){var sz=900;lines.forEach(function(t){sz=Math.min(sz,fit(c,t,tpl,max,tpl.indexOf('S')>-1?150:150))});c.fillStyle=col;c.textAlign='left';lines.forEach(function(t,k){c.font=tpl.replace('S',sz);c.fillText(t,x,y+k*sz*(lh||.98))});return sz}
var RB='"Roboto","Inter Tight",system-ui,sans-serif',SER='"Instrument Serif",Georgia,"Times New Roman",serif';
var POS=[
function(c,r,i){var L=rg(r.hi),Mc=rg(r.hm);fillBg(c,r.h);D.motif(c,0,TW,TH,2.2,L,Mc);head(c,r,i,r.hi);title(c,['Business','Setup.'],'700 Spx '+RB,40,170,'#111',560);foot(c,'REGISTRATION · LICENCES · IP',r.hi)},
function(c,r,i){var Mc=rg(r.hm);fillBg(c,'#151515');D.motif(c,1,TW,TH,1.5,[255,255,255],Mc);head(c,r,i,r.hm);var s=fit(c,'TECHNOLOGY','900 italic Spx '+RB,560,120);var g=c.createLinearGradient(0,TH-300,0,TH-40);g.addColorStop(0,'#fff');g.addColorStop(1,r.hm);c.fillStyle=g;c.font='900 italic '+s+'px '+RB;c.textAlign='left';c.fillText('TECHNOLOGY',40,TH-150);c.fillText('& AI',40,TH-150+s*.95)},
function(c,r,i){var L=rg(r.hi),Mc=rg(r.hm);fillBg(c,r.h);D.motif(c,2,TW,TH,2.4,L,Mc);head(c,r,i,r.hi);title(c,['Offline','launch'],'italic 400 Spx '+SER,40,200,'#111',560,.92);foot(c,'MARKET SETUP · LOCATION · LAUNCH',r.hi)},
function(c,r,i){var g=c.createLinearGradient(0,0,TW,TH);g.addColorStop(0,'#FF8E55');g.addColorStop(1,r.hm);c.fillStyle=g;c.fillRect(0,0,TW,TH);D.motif(c,3,TW,TH,2.2,[255,255,255],[255,255,255]);
 c.fillStyle='rgba(255,255,255,.2)';[[240,330,150],[400,300,110],[330,470,70]].forEach(function(p){c.beginPath();c.arc(p[0],p[1],p[2],0,6.2832);c.fill()});head(c,r,i,'#fff');var s=fit(c,'Branding.','900 italic Spx '+RB,560,130);c.fillStyle='#fff';c.font='900 italic '+s+'px '+RB;c.textAlign='left';c.fillText('Branding.',40,TH-80)},
function(c,r,i){var Mc=rg(r.hm);fillBg(c,'#151515');D.motif(c,4,TW,TH,1.4,[255,255,255],Mc);head(c,r,i,r.hm);var s=fit(c,'CONTENT','900 italic Spx '+RB,570,150);for(var k=0;k<5;k++){c.globalAlpha=1-k*.2;c.fillStyle=k===0?r.hm:'#B98A00';c.font='900 italic '+s+'px '+RB;c.textAlign='left';c.fillText('CONTENT',40,TH-250+k*s*.7)}c.globalAlpha=1},
function(c,r,i){var L=rg(r.hi),Mc=rg(r.hm);lin(c,r.h,r.hm);D.motif(c,5,TW,TH,2.4,L,[255,255,255]);head(c,r,i,r.hi);mono(c,'D I G I T A L',TW/2,150,r.hi,'center');c.font='500 46px '+RB;c.fillStyle='#111';c.textAlign='center';c.fillText('MARKETING',TW/2,208);foot(c,'SEO · ADS · SOCIAL · ANALYTICS',r.hi)},
function(c,r,i){var L=rg(r.hi),Mc=rg(r.hm);fillBg(c,r.h);D.motif(c,6,TW,TH,2.3,L,Mc);head(c,r,i,r.hi);title(c,['Marketplace','growth'],'italic 400 Spx '+SER,40,190,'#111',560,.92);foot(c,'AMAZON · FLIPKART · MYNTRA',r.hi)},
function(c,r,i){var L=rg(r.hi),Mc=rg(r.hm);fillBg(c,r.hm);D.motif(c,7,TW,TH,2.2,L,[255,255,255]);head(c,r,i,r.hi);title(c,['PROGRAMMATIC','ADS'],'900 italic Spx '+RB,40,170,'#0B0B0B',570,.9)},
function(c,r,i){var L=rg(r.hi),Mc=rg(r.hm);fillBg(c,'#FFB683');D.motif(c,8,TW,TH,2.2,[11,11,11],[255,255,255]);head(c,r,i,'#0B0B0B');c.fillStyle='#0B0B0B';c.font='900 italic 150px '+RB;c.textAlign='left';c.fillText('BD',40,210);c.font='500 54px '+RB;c.fillText('Outsourcing',40,TH-80)},
function(c,r,i){var Mc=rg(r.hm);fillBg(c,r.hi);D.motif(c,9,TW,TH,1.6,[255,255,255],Mc);head(c,r,i,r.hm);title(c,['Finance','& Tax'],'italic 400 Spx '+SER,40,TH-190,'#fff',560,.92);foot(c,'ACCOUNTS · GST · AUDIT · CFO',r.hm)}];
function makePoster(i){var cn=document.createElement('canvas');cn.width=cn.height=TS;var c=cn.getContext('2d');c.setTransform(TS/TW,0,0,TS/TH,0,0);c.textBaseline='alphabetic';POS[i](c,D.rooms[keys[i]],i);return cn}
var posters=keys.map(function(_,i){return makePoster(i)});
/* ---- WebGL ---- */
var gl=null;try{gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'})}catch(e){}
function fallback(){root.classList.add('cx-fb');var row=document.createElement('div');row.className='cx-row';keys.forEach(function(k,i){var a=document.createElement('a');a.href='/services/'+k+'/';a.setAttribute('aria-label',D.rooms[k].name);var im=new Image();im.alt='';im.src=posters[i].toDataURL('image/jpeg',.82);a.appendChild(im);row.appendChild(a)});root.insertBefore(row,cv);cv.remove()}
if(!gl){fallback();return}
var VS='attribute vec2 aUV;uniform mat4 uVP;uniform float uA,uPhi,uR,uH,uPad,uS,uYo,uTw;varying vec2 vUV;varying float vD;void main(){vec2 q=(aUV-.5)*(1.+2.*uPad)+.5;float ang=uA+(q.x-.5)*uPhi;float y=(q.y-.5)*uH+uYo+uTw*sin(ang*2.+1.);vec3 p=vec3(sin(ang)*uR,y,cos(ang)*uR)*uS;gl_Position=uVP*vec4(p,1.);vUV=q;vD=cos(ang)*.5+.5;}';
var FS='precision mediump float;uniform sampler2D uTex;uniform vec3 uTint;uniform float uMix,uShadow,uAR,uPx,uOp;varying vec2 vUV;varying float vD;float sd(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}'+
'void main(){vec2 p=(vUV-.5)*vec2(uAR,1.);float d=sd(p,vec2(uAR,1.)*.5,.07);if(uShadow>.5){float a=(1.-smoothstep(-.03,.07,d))*.2*mix(.45,1.,vD)*uOp;gl_FragColor=vec4(0.,0.,0.,a);return;}'+
'float a=(1.-smoothstep(-uPx,uPx,d))*uOp;vec2 uv=vUV;if(!gl_FrontFacing)uv.x=1.-uv.x;vec3 col=mix(uTint,texture2D(uTex,uv).rgb,uMix);float rim=smoothstep(-.014,-.006,d);col=mix(col,vec3(1.),rim*.85);col*=mix(.8,1.,vD);gl_FragColor=vec4(col*a,a);}';
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn('cx shader',gl.getShaderInfoLog(o));return null}return o}
var v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,FS);if(!v||!f){fallback();return}
var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){fallback();return}gl.useProgram(pr);
var SEG=18,uv=[],i,j;for(i=0;i<SEG;i++){var a0=i/SEG,a1=(i+1)/SEG;uv.push(a0,0,a1,0,a1,1,a0,0,a1,1,a0,1)}
var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);var pl=gl.getAttribLocation(pr,'aUV');gl.enableVertexAttribArray(pl);gl.vertexAttribPointer(pl,2,gl.FLOAT,false,0,0);
var U={};['uVP','uA','uPhi','uR','uH','uPad','uS','uYo','uTw','uTex','uTint','uMix','uShadow','uAR','uPx','uOp'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
var tex=posters.map(function(p){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,p);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t});
function reup(){posters=keys.map(function(_,i){return makePoster(i)});tex.forEach(function(t,i){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,posters[i]);gl.generateMipmap(gl.TEXTURE_2D)});dirty=true}
if(document.fonts&&document.fonts.load){Promise.race([Promise.all(['900 italic 40px Roboto','700 40px Roboto','500 40px Roboto','italic 40px "Instrument Serif"','500 13px "JetBrains Mono"'].map(function(x){return document.fonts.load(x)})),new Promise(function(r){setTimeout(r,2500)})]).then(function(){reup()})}
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
var tints=keys.map(function(k){return rg(D.rooms[k].hm).map(function(x){return x/255})});
/* matrices (column-major) */
function mul(a,b){var o=new Array(16);for(var c=0;c<4;c++)for(var r=0;r<4;r++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
function persp(fov,asp,n,fa){var f=1/Math.tan(fov/2);return[f/asp,0,0,0,0,f,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]}
function trans(x,y,z){return[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]}
function rotX(a){var c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]}
var R=3.3,PHI=6.2832/N*.9,AW=R*PHI,HH=AW/.84,FOV=34*Math.PI/180,VP=null,W=0,H=0,dpr=1,D0=8,TILT=.36;
var q=Math.min(devicePixelRatio||1,innerWidth<820?1:1.25);
function resize(){dpr=q;W=root.clientWidth;H=root.clientHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);gl.viewport(0,0,cv.width,cv.height);var asp=W/H;
 D0=asp>1.6?9.2:R+AW/(.66*2*Math.tan(FOV/2)*asp);dirty=true}
/* state */
var rot=0,vel=0,AUTO=reduce?0:.075,drag=false,lx=0,ly=0,moved=0,tilt=TILT,tiltT=TILT,tgt=null,hover=-1,mx=-1,my=-1,vis=true,dirty=true,t0=performance.now(),last=0;
var INTRO=reduce?0:2.0;
function ease(x){return 1-Math.pow(1-x,3)}
function render(now){var t=(now-t0)/1000,dt=Math.min(.05,Math.max(.001,(now-last)/1000||.016));last=now;
 var ip=INTRO?Math.min(1,t/INTRO):1,ie=ease(ip),sc=INTRO?.42+.58*ease(Math.min(1,t/1.5)):1,op=INTRO?Math.min(1,t/.35):1;
 if(!drag){if(tgt!==null){var df=tgt-rot;rot+=df*Math.min(1,dt*5);vel=0;if(Math.abs(df)<.002)tgt=null}else{vel+=((AUTO)-vel)*Math.min(1,dt*1.6);rot+=vel*dt}}
 tilt+=(tiltT-tilt)*Math.min(1,dt*6);if(!drag)tiltT+=(TILT-tiltT)*Math.min(1,dt*1.5);
 var spin=INTRO?(1-ie)*1.3:0;
 VP=mul(persp(FOV,W/H,.5,60),mul(trans(0,.35,-D0),rotX(tilt)));
 gl.clear(gl.COLOR_BUFFER_BIT);gl.uniformMatrix4fv(U.uVP,false,new Float32Array(VP));gl.uniform1f(U.uPhi,PHI);gl.uniform1f(U.uR,R);gl.uniform1f(U.uH,HH);gl.uniform1f(U.uS,sc);gl.uniform1f(U.uAR,AW/HH);gl.uniform1f(U.uPx,1.4/Math.max(1,H*.45));gl.uniform1f(U.uTw,.1);gl.uniform1i(U.uTex,0);
 var ord=[];for(i=0;i<N;i++){var a=i*6.2832/N+rot+spin;ord.push([i,a,Math.cos(a)])}ord.sort(function(p,q){return p[2]-q[2]});
 for(j=0;j<N;j++){var o=ord[j],k=o[0],mixv=INTRO?Math.max(0,Math.min(1,(t-.9-k*.06)/.55)):1;
  gl.uniform1f(U.uA,o[1]);gl.uniform1f(U.uOp,op);
  gl.uniform1f(U.uShadow,1);gl.uniform1f(U.uPad,.14);gl.uniform1f(U.uYo,-.12);gl.drawArrays(gl.TRIANGLES,0,SEG*6);
  gl.uniform1f(U.uShadow,0);gl.uniform1f(U.uPad,0);gl.uniform1f(U.uYo,0);gl.uniform3fv(U.uTint,tints[k]);gl.uniform1f(U.uMix,mixv);gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.drawArrays(gl.TRIANGLES,0,SEG*6)}
 pick(ord,sc);dirty=false}
/* picking: project each card's quad and test the pointer, nearest first */
function proj(a,u,vv,sc){var ang=a+(u-.5)*PHI,y=(vv-.5)*HH+.1*Math.sin(ang*2+1),p=[Math.sin(ang)*R*sc,y*sc,Math.cos(ang)*R*sc,1],o=[0,0,0,0];for(var r=0;r<4;r++)o[r]=VP[r]*p[0]+VP[4+r]*p[1]+VP[8+r]*p[2]+VP[12+r]*p[3];return[(o[0]/o[3]*.5+.5)*W,(1-(o[1]/o[3]*.5+.5))*H]}
function inQ(q,x,y){var s=0;for(var k=0;k<4;k++){var a=q[k],b=q[(k+1)%4],c=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(c>0)s|=1;else s|=2}return s!==3}
function pick(ord,sc){var h=-1;if(mx>=0&&!drag){for(var k=N-1;k>=0;k--){var o=ord[k],q=[proj(o[1],0,0,sc),proj(o[1],1,0,sc),proj(o[1],1,1,sc),proj(o[1],0,1,sc)];if(inQ(q,mx,my)){h=o[0];break}}}
 if(h!==hover){hover=h;root.classList.toggle('cx-hot',h>-1);if(h>-1){tip.textContent=D.rooms[keys[h]].sh;tip.classList.add('on')}else tip.classList.remove('on')}}
var fN=0,fA=0,fP=0,dead=false,warm=0;
function watch(now){if(fP&&now-fP<400&&++warm>8){fA+=now-fP;fN++;if(fN>=14){var av=fA/fN;fN=0;fA=0;
  if(av>36){if(q>.6){q=.6;resize()}else if(av>48){dead=true;gl.getExtension('WEBGL_lose_context')&&gl.getExtension('WEBGL_lose_context').loseContext();fallback();return}}}}fP=now}
function loop(now){if(dead)return;if(vis&&!document.hidden&&(!reduce||dirty||drag||tgt!==null||Math.abs(vel)>.001)){render(now);watch(now)}else{last=now;fP=0}requestAnimationFrame(loop)}
new IntersectionObserver(function(e){vis=e[0].isIntersecting;dirty=true}).observe(root);
resize();addEventListener('resize',resize);
/* input */
cv.addEventListener('pointerenter',function(){document.documentElement.classList.add('cx-over')});cv.addEventListener('pointerdown',function(e){drag=true;moved=0;lx=e.clientX;ly=e.clientY;tgt=null;cv.setPointerCapture(e.pointerId);root.classList.add('cx-drag')});
cv.addEventListener('pointermove',function(e){var b=cv.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top;tip.style.transform='translate3d('+(mx+16)+'px,'+(my+14)+'px,0)';
 if(drag){var dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);rot+=dx*.0062;vel=dx*.0062*60;tiltT=Math.max(.12,Math.min(.62,tiltT+dy*.003));dirty=true}});
function up(e){if(!drag)return;drag=false;root.classList.remove('cx-drag');if(moved<7&&hover>-1&&links[hover])links[hover].click();dirty=true}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',function(){document.documentElement.classList.remove('cx-over');mx=-1;if(hover>-1){hover=-1;tip.classList.remove('on');root.classList.remove('cx-hot')}});
root.addEventListener('keydown',function(e){var s=6.2832/N;if(e.key==='ArrowRight'){tgt=(tgt===null?rot:tgt)-s;e.preventDefault()}if(e.key==='ArrowLeft'){tgt=(tgt===null?rot:tgt)+s;e.preventDefault()}dirty=true});
links.forEach(function(a,i){a.addEventListener('focus',function(){var base=-i*6.2832/N,k=Math.round((rot-base)/6.2832);tgt=base+k*6.2832;tip.textContent=D.rooms[keys[i]].sh;dirty=true})});
requestAnimationFrame(loop);
})();
