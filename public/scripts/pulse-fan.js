(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var D=window.HUB,rooms=D.rooms;
/* ===== orbit ===== */
var orb=$('.hb-orbit'),hero=$('.hb-hero'),items=$$('.hb-orbs li'),peek=$('.hb-peek');
if(orb&&innerWidth>900){
 var NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('class','hb-rings');svg.setAttribute('aria-hidden','true');orb.prepend(svg);
 var e1=document.createElementNS(NS,'ellipse'),e2=document.createElementNS(NS,'ellipse');svg.appendChild(e1);svg.appendChild(e2);
 var ang=0,spd=.0014,dims=[],zs=[],tgt=.0014,paused=false,vis=true,w,h,rx,ry,cx,cy;
 function size(){var b=orb.getBoundingClientRect();w=b.width;h=b.height;rx=w*.43;ry=rx*.52;cx=w/2;cy=h*.5;
  [[e1,1],[e2,.62]].forEach(function(p){p[0].setAttribute('cx',cx);p[0].setAttribute('cy',cy);p[0].setAttribute('rx',rx*p[1]);p[0].setAttribute('ry',ry*p[1])})}
 function meas(){dims=items.map(function(li){return[li.offsetWidth,li.offsetHeight]})}
 size();meas();addEventListener('resize',function(){size();meas()});setTimeout(meas,400);
 new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(orb);
 orb.addEventListener('pointermove',function(e){if(paused)return;var b=orb.getBoundingClientRect();tgt=((e.clientX-b.left)/b.width-.5)*.006});
 orb.addEventListener('pointerleave',function(){tgt=.0014});
 var cur=null;
 function show(a){var r=rooms[Object.keys(rooms)[+a.dataset.i]];paused=true;tgt=0;peek.querySelector('b').textContent=r.n+' · '+r.name;peek.querySelector('p').textContent=r.one;peek.style.setProperty('--pk',r.hi);peek.style.setProperty('--pk-i',r.hi);peek.classList.add('on');hero.style.setProperty('--hh',r.hm+'66')}
 function hide(){paused=false;tgt=.0014;peek.classList.remove('on');hero.style.setProperty('--hh','transparent')}
 $$('.hb-o').forEach(function(a){a.addEventListener('pointerenter',function(){show(a)});a.addEventListener('focus',function(){show(a)});a.addEventListener('pointerleave',hide);a.addEventListener('blur',hide)});
 function frame(){if(vis){spd+=(tgt-spd)*.07;ang+=spd*16;
  items.forEach(function(li,i){var a=ang+i*(6.2832/items.length),x=Math.cos(a),z=Math.sin(a),sc=.8+.2*(z+1)/2,el=li.firstChild;
   var W=dims[i][0],Hh=dims[i][1];li.style.transform='translate3d('+(cx+x*rx-W/2).toFixed(1)+'px,'+(cy+z*ry-Hh/2).toFixed(1)+'px,0) scale('+sc.toFixed(3)+')';
   li.style.opacity=(.5+.5*(z+1)/2).toFixed(2);var zi=Math.round((z+1)*10)+(z<0?0:20);if(zs[i]!==zi){zs[i]=zi;li.style.zIndex=zi}});}
  if(!reduce)requestAnimationFrame(frame)}
 frame();if(reduce){addEventListener('resize',frame)}
}
/* ===== reveals ===== */
var rv=$$('.hb-fn>*,.hb-lh,.hb-c,.hb-cb,.hb-tw,.fq,.hh').filter(function(e){return !e.closest('.hb-hero')});
rv.forEach(function(e,i){e.setAttribute('data-rv','');e.style.setProperty('--rd',i%4)});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
rv.forEach(function(e){io.observe(e)});
/* ===== card tilt + spotlight ===== */
if(fine&&!reduce)$$('.hb-c article').forEach(function(c){c.addEventListener('pointermove',function(e){var b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;c.style.setProperty('--sx',(x*100)+'%');c.style.setProperty('--sy',(y*100)+'%');c.style.transform='perspective(900px) rotateX('+((.5-y)*5).toFixed(2)+'deg) rotateY('+((x-.5)*6).toFixed(2)+'deg) translateY(-3px)'});c.addEventListener('pointerleave',function(){c.style.transform=''})});
/* ===== room finder ===== */
var res=$('#hb-res'),slugs=Object.keys(rooms);
function pick(){var st=($('input[name=hb-stage]:checked')||{}).value,nd=$$('input[name=hb-need]:checked').map(function(i){return i.value});
 $$('input[name=hb-need]').forEach(function(i){i.disabled=!i.checked&&nd.length>=3});
 if(!st){res.innerHTML='<p class="hb-hint">Choose your stage to see your route.</p>';return}
 var sc={},why={};slugs.forEach(function(s){sc[s]=(D.boost[st][s]||0)});
 D.needs.forEach(function(n){if(nd.indexOf(n[0])>-1)for(var s in n[2]){sc[s]+=n[2][s]*(n[2][s]>=3?1:.6)+ (n[2][s]>=3?3:0);if(n[2][s]>=3)why[s]=n[1]}});
 var list=slugs.filter(function(s){return sc[s]>0}).sort(function(a,b){return sc[b]-sc[a]||rooms[a].n-rooms[b].n}).slice(0,nd.length?4:3);
 var stN={start:'Start',build:'Build',grow:'Grow',run:'Run & Protect'}[st];
 var q='service='+list.join(',')+'&stage='+st;
 res.innerHTML='<ol class="hb-route" style="--a:'+rooms[list[0]].hm+';--b:'+rooms[list[list.length-1]].hi+'">'+list.map(function(s,i){var r=rooms[s];return '<li class="hb-rs" style="--h:'+r.h+';--hm:'+r.hm+';--hi:'+r.hi+';--k:'+i+'"><b>'+r.n+'</b><div><em>'+(i===0?'Start here':'Then')+'</em><h3>'+r.name+'</h3><p>'+(why[s]?'Matches: '+why[s]+'.':'Fits the '+stN+' stage.')+' '+r.one+'</p></div><a class="btn btn-o btn-sm" href="/services/'+s+'/">Open room</a></li>'}).join('')+'</ol><div class="hb-resbar"><a class="btn btn-p" href="/contact/?'+q+'#enquire"><span>Plan this route with us</span></a><button type="button" class="link-btn" id="hb-reset">Start over</button></div>';
 var rs=$('#hb-reset');if(rs)rs.onclick=function(){$$('.hb-fn input').forEach(function(i){i.checked=false});pick()}}
$$('.hb-fn input').forEach(function(i){i.addEventListener('change',pick)});
/* ===== filter ===== */
var chips=$$('.tabs-row .tab-chip'),q=$('#hb-q'),cards=$$('.hb-c'),lanes=$$('.hb-lane'),cnt=$('#hb-count'),emp=$('#hb-empty'),fs='all';
function filt(){var t=(q.value||'').trim().toLowerCase(),n=0;cards.forEach(function(c){var ok=(fs==='all'||c.dataset.stage===fs)&&(!t||c.dataset.index.indexOf(t)>-1);c.hidden=!ok;if(ok)n++});
 lanes.forEach(function(l){l.hidden=!$$('.hb-c:not([hidden])',l).length});cnt.textContent=n===10?'Showing all 10 services':'Showing '+n+' of 10 services';emp.hidden=n>0}
chips.forEach(function(b){b.addEventListener('click',function(){fs=b.dataset.filter;chips.forEach(function(x){x.setAttribute('aria-pressed',x===b)});filt()})});
q&&q.addEventListener('input',filt);var cl=$('#hb-clear');cl&&cl.addEventListener('click',function(){q.value='';fs='all';chips.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.filter==='all')});filt()});
/* ===== burst ===== */
function burst(x,y){if(reduce)return;var C=['#FF8A00','#FF6A13','#FFC83D','#fff'];for(var i=0;i<16;i++){var d=document.createElement('i');d.style.cssText='position:fixed;left:0;top:0;width:'+(i%3?9:13)+'px;height:'+(i%3?9:13)+'px;border-radius:'+(i%3?'50%':'0')+';pointer-events:none;z-index:9999;background:'+C[i%4]+(i%3?'':';clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)');document.body.appendChild(d);var a=Math.random()*6.283,v=50+Math.random()*80;d.animate([{transform:'translate('+x+'px,'+y+'px)',opacity:1},{transform:'translate('+(x+Math.cos(a)*v)+'px,'+(y+Math.sin(a)*v+36)+'px) scale(.2)',opacity:0}],{duration:700+Math.random()*350,easing:'cubic-bezier(.15,.7,.3,1)'}).onfinish=(function(n){return function(){n.remove()}})(d)}}
document.addEventListener('change',function(e){if(e.target.closest&&e.target.closest('.hb-fn')&&e.target.checked){var r=e.target.parentNode.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2)}},true);
})();
/* ===== stack studio: a 3D tower tied to the site's My stack ===== */
(function(){
var D=window.HUB,rooms=D.rooms,$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var tower=$('.sk-tower'),stage=$('#sk-stage');if(!tower)return;
var cards=$$('.sk-c'),empty=$('#sk-empty'),tip=$('#sk-tip'),say=$('#sk-say'),pair=$('#sk-pair'),send=$('#sk-send'),copy=$('#sk-copy'),clr=$('#sk-clear'),cov=$$('#sk-cov span');
var plates={},ghost=document.createElement('div');ghost.className='sk-g';ghost.setAttribute('aria-hidden','true');tower.appendChild(ghost);
var STN={start:'Start',build:'Build',grow:'Grow',run:'Run & Protect'},ORD=Object.keys(rooms);
function selected(){var on=cards.filter(function(c){return $('.sk-tg',c).getAttribute('aria-pressed')==='true'}).map(function(c){return c.dataset.slug});
 var order=[];try{var st=JSON.parse(localStorage.getItem('slatout.v1')||'{}').stack||{};order=Object.keys(st)}catch(e){}
 on.sort(function(a,b){var i=order.indexOf(a),j=order.indexOf(b);if(i<0)i=99+ORD.indexOf(a);if(j<0)j=99+ORD.indexOf(b);return i-j});return on}
var prev=[];
function sync(){var on=selected(),gap=getComputedStyle(stage).getPropertyValue('--gap');
 cards.forEach(function(c){c.classList.toggle('on',on.indexOf(c.dataset.slug)>-1)});
 /* remove */
 prev.filter(function(s){return on.indexOf(s)<0}).forEach(function(s){var p=plates[s];if(!p)return;p.classList.add('out');setTimeout(function(){p.remove()},600);delete plates[s]});
 /* add / move */
 on.forEach(function(s,i){var p=plates[s];if(!p){var r=rooms[s];p=document.createElement('div');p.className='sk-p in';p.setAttribute('data-s',s);p.style.cssText='--h:'+r.h+';--hm:'+r.hm+';--hi:'+r.hi;p.innerHTML='<b>'+r.n+' · '+STN[r.stk].toUpperCase()+'</b><strong>'+r.sh+'</strong>';plates[s]=p;tower.appendChild(p);
  p.addEventListener('pointerenter',function(){showTip(s)});p.addEventListener('pointerleave',function(){tip.classList.remove('on')});p.addEventListener('click',function(){location.href='/services/'+s+'/'});
  void p.offsetWidth;requestAnimationFrame(function(){p.classList.remove('in')})}
  p.style.setProperty('--z',i)});
 ghost.style.setProperty('--z',on.length);ghost.style.display=on.length>=10?'none':'';
 tower.style.top=(60-Math.min(on.length,10)*1.6)+'%';
 empty.classList.toggle('gone',on.length>0);
 prev=on.slice();ui(on)}
function showTip(s){var r=rooms[s];tip.innerHTML='<b>'+r.name+'</b>We start with: '+(D.starts[s]||'a conversation about your goals')+'.';tip.classList.add('on')}
function ui(on){var sts={};on.forEach(function(s){sts[rooms[s].stk]=1});cov.forEach(function(c){c.classList.toggle('on',!!sts[c.dataset.st])});
 var miss=['start','build','grow','run'].filter(function(k){return !sts[k]});
 if(!on.length)say.innerHTML='Start anywhere. There is no wrong first layer.';
 else say.innerHTML='<strong>'+on.length+' room'+(on.length>1?'s':'')+' in your stack</strong>, covering '+Object.keys(sts).map(function(k){return STN[k]}).join(', ')+'.'+(miss.length&&on.length<10?' Still open: '+miss.map(function(k){return STN[k]}).join(', ')+'.':' A full-stage stack.');
 /* pair suggestions */
 var sug=[];on.forEach(function(s){(D.pair[s]||[]).forEach(function(p){if(on.indexOf(p)<0&&sug.indexOf(p)<0)sug.push(p)})});sug=sug.slice(0,3);
 pair.innerHTML=sug.length?'<small style="flex-basis:100%;font:500 .62rem/1 \'JetBrains Mono\',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3,#666)">Pairs well with your stack</small>'+sug.map(function(s){var r=rooms[s];return '<button type="button" data-stack-toggle="'+s+'" aria-pressed="false" style="--h:'+r.h+';--hm:'+r.hm+';--hi:'+r.hi+'"><b>'+r.n+'</b><span>Add <em>'+r.sh+'</em></span></button>'}).join(''):'';
 /* actions */
 var msg='My SLATOUT stack:\n'+on.map(function(s){return '- '+rooms[s].name}).join('\n');
 send.href=on.length?'/contact/?service='+on.join(',')+'&msg='+encodeURIComponent(msg)+'#enquire':'/contact/#enquire';send.setAttribute('aria-disabled',on.length?'false':'true');send.tabIndex=on.length?0:-1;
 copy.dataset.msg=msg;copy.disabled=!on.length;clr.hidden=!on.length}
copy.addEventListener('click',function(){var m=copy.dataset.msg,lab=$('span',copy);function ok(){lab.textContent='Copied ✓';setTimeout(function(){lab.textContent='Copy summary'},1600)}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(m).then(ok,ok);else{var t=document.createElement('textarea');t.value=m;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){}t.remove();ok()}});
clr.addEventListener('click',function(){cards.forEach(function(c){var b=$('.sk-tg',c);if(b.getAttribute('aria-pressed')==='true')b.click()})});
/* live tilt */
if(matchMedia('(pointer:fine)').matches)stage.addEventListener('pointermove',function(e){var b=stage.getBoundingClientRect();tower.style.setProperty('--rz',(((e.clientX-b.left)/b.width-.5)*26).toFixed(1)+'deg')});
stage.addEventListener('pointerleave',function(){tower.style.setProperty('--rz','0deg')});
/* hover a card previews its layer */
cards.forEach(function(c){c.addEventListener('pointerenter',function(){var p=plates[c.dataset.slug];p&&p.classList.add('hl')});c.addEventListener('pointerleave',function(){var p=plates[c.dataset.slug];p&&p.classList.remove('hl')})});
/* follow the rail's state */
new MutationObserver(function(){sync()}).observe($('.sk-cards'),{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
new MutationObserver(function(){sync()}).observe($('#sk-pair'),{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
addEventListener('storage',function(){setTimeout(sync,30)});
setTimeout(sync,60);setTimeout(sync,600);sync();
})();
/* ===== ten auras: one living line-art scene per department, drawn behind the page ===== */
(function(){
var D=window.HUB,keys=Object.keys(D.rooms),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var c=document.createElement('canvas');c.className='hb-au';c.setAttribute('aria-hidden','true');
var g=c.getContext('2d');if(!g)return;document.body.prepend(c);
function rgb(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function S(a,k){return'rgba('+k[0]+','+k[1]+','+k[2]+','+Math.max(0,Math.min(1,a)).toFixed(3)+')'}
function R(s){s=s*9301+49297;return function(){s=(s*9301+49297)%233280;return s/233280}}
function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2}
function cl(x,a,b){return Math.max(a,Math.min(b,x))}
function px(P,x,y,r){var dx=P.x-x,dy=P.y-y;return Math.exp(-(dx*dx+dy*dy)/(r*r))}
function dot(a,x,y,r,k,al){g.fillStyle=S(al,k);g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()}
function ring(x,y,r,k,al,w){g.strokeStyle=S(al,k);g.lineWidth=w||1;g.beginPath();g.arc(x,y,r,0,6.2832);g.stroke()}
function line(x1,y1,x2,y2,k,al,w){g.strokeStyle=S(al,k);g.lineWidth=w||1;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
var M=[];
/* 01 Business Setup: a skyline that builds itself, floor by floor, under a crane */
(function(){var r=R(11),B=[];for(var i=0;i<14;i++)B.push({f:3+Math.floor(r()*8),w:.04+r()*.035,o:r()*16});
M[0]=function(W,H,t,a,L,Mc,P){var base=H*.9,fh=H*.046,x=W*.03,i,k;
 g.strokeStyle=S(.07*a,L);g.lineWidth=1;g.beginPath();for(k=0;k<=24;k++){g.moveTo(W*k/24,0);g.lineTo(W*k/24,base)}for(k=base;k>0;k-=fh){g.moveTo(0,k);g.lineTo(W,k)}g.stroke();
 line(0,base,W,base,L,.4*a,1.4);
 for(i=0;i<14&&x<W*.98;i++){var b=B[i],bw=W*b.w*1.5,ph=(t*.9+b.o)%17,n=Math.min(b.f,ph),fd=ph>14?1-(ph-14)/3:1,fl=Math.floor(n);
  for(k=0;k<fl;k++){var y=base-(k+1)*fh;g.strokeStyle=S(.42*a*fd,L);g.lineWidth=1.2;g.strokeRect(x,y,bw,fh);
   if((k+i)%2===0){g.fillStyle=S(.35*a*fd,Mc);g.fillRect(x+bw*.18,y+fh*.3,bw*.2,fh*.38);g.fillRect(x+bw*.58,y+fh*.3,bw*.2,fh*.38)}}
  if(fl<b.f){var fr=n-fl;g.fillStyle=S(.5*a*fd,Mc);g.fillRect(x,base-(fl+fr)*fh,bw,fr*fh)}
  x+=bw+W*.008}
 var cx=W*.72,top=base-H*.62,arm=W*.14,sw=Math.cos(t*.4)*arm*.9;
 line(cx,base,cx,top,L,.5*a,2);line(cx-arm*.4,top,cx+arm,top,L,.5*a,2);line(cx,top,cx-arm*.25,top-H*.05,L,.3*a,1);
 line(cx+sw*.9+arm*.1,top,cx+sw*.9+arm*.1,top+H*.2+Math.sin(t*.8)*H*.03,L,.45*a,1);g.fillStyle=S(.6*a,Mc);g.fillRect(cx+sw*.9+arm*.1-9,top+H*.2+Math.sin(t*.8)*H*.03,18,12)}})();
/* 02 Technology & AI: a network whose nodes light as signals pass through */
(function(){var r=R(23),N=[],PU=[],i,j,l;for(l=0;l<5;l++)for(j=0;j<6;j++)N.push({l:l,x:.1+l*.2+(r()-.5)*.05,y:.14+j*.145+(r()-.5)*.07,p:r()*6.28});
for(i=0;i<18;i++){var p=[];for(l=0;l<5;l++)p.push(l*6+Math.floor(r()*6));PU.push({s:r()*10,sp:.3+r()*.25,p:p})}
var lit=new Array(30);
M[1]=function(W,H,t,a,L,Mc,P){var X=[],Y=[],i,j;for(i=0;i<30;i++){var n=N[i];X[i]=n.x*W+Math.sin(t*.3+n.p)*W*.007;Y[i]=n.y*H+Math.cos(t*.27+n.p)*H*.008;lit[i]=px(P,X[i],Y[i],150)*.9}
 g.strokeStyle=S(.1*a,L);g.lineWidth=1;g.beginPath();for(i=0;i<24;i++)for(j=0;j<6;j++){var q=Math.floor(i/6)*6+6+j;g.moveTo(X[i],Y[i]);g.lineTo(X[q],Y[q])}g.stroke();
 for(i=0;i<18;i++){var u=(t*PU[i].sp+PU[i].s)%4,sg=Math.floor(u),f=u-sg,a1=PU[i].p[sg],b1=PU[i].p[sg+1],x=X[a1]+(X[b1]-X[a1])*f,y=Y[a1]+(Y[b1]-Y[a1])*f;
  lit[b1]=Math.max(lit[b1],f>.8?1:0);dot(0,x,y,9,Mc,.14*a);dot(0,x,y,2.8,Mc,.95*a)}
 for(i=0;i<30;i++){ring(X[i],Y[i],4+lit[i]*4,L,(.4+lit[i]*.5)*a,1.3);if(lit[i]>.2)dot(0,X[i],Y[i],3+lit[i]*3,Mc,lit[i]*.7*a)}}})();
/* 03 Offline Launch: pins drop onto a street map, ripples spread, a route links them */
(function(){var r=R(5),P=[];for(var i=0;i<9;i++)P.push({x:.08+r()*.84,y:.2+r()*.62,o:r()*9});P.sort(function(a,b){return a.x-b.x});
M[2]=function(W,H,t,a,L,Mc,Pt){var i,k;g.strokeStyle=S(.07*a,L);g.lineWidth=1;g.beginPath();for(k=-H;k<W;k+=W/16){g.moveTo(k,H);g.lineTo(k+H,0);g.moveTo(k,0);g.lineTo(k+H,H)}g.stroke();
 g.setLineDash([6,9]);g.lineDashOffset=-t*18;g.strokeStyle=S(.4*a,L);g.lineWidth=1.5;g.beginPath();for(i=0;i<9;i++){var p=P[i];i?g.lineTo(p.x*W,p.y*H):g.moveTo(p.x*W,p.y*H)}g.stroke();g.setLineDash([]);
 for(i=0;i<9;i++){var p=P[i],x=p.x*W,y=p.y*H,ph=(t+p.o)%9,dr=ph<.9?ease(1-ph/.9)*H*.35:0,al=ph<.9?ph/.9:1,hv=px(Pt,x,y,110);
  if(ph>.9&&ph<5.5){var q=(ph-.9)/4.6;ring(x,y,q*W*.07,Mc,(1-q)*.6*a,1.6);ring(x,y,q*W*.04,L,(1-q)*.35*a,1)}
  g.fillStyle=S((.55+hv*.3)*a*al,Mc);g.strokeStyle=S(.7*a*al,L);g.lineWidth=1.4;var yy=y-dr,s=1+hv*.3;
  g.beginPath();g.arc(x,yy-15*s,8*s,Math.PI*.82,Math.PI*2.18);g.lineTo(x,yy);g.closePath();g.fill();g.stroke();dot(0,x,yy-15*s,2.6*s,L,.8*a*al)}}})();
/* 04 Branding: a rotating identity system, rings, overlaps, a morphing mark, swatches */
M[3]=function(W,H,t,a,L,Mc,P){var cx=W*(W>820?.62:.5),cy=H*.5,R0=Math.min(W,H)*.19,k,m;
 for(k=0;k<6;k++){var an=t*.1+k*Math.PI/3,x=cx+Math.cos(an)*R0*.8,y=cy+Math.sin(an)*R0*.8;dot(0,x,y,R0,Mc,.05*a);ring(x,y,R0,L,.3*a,1.2)}
 ring(cx,cy,R0*.8,L,.22*a,1);
 for(m=0;m<3;m++){var sc=R0*(1.5+m*.4);g.strokeStyle=S((.4-m*.1)*a,m===1?Mc:L);g.lineWidth=m===1?2:1.2;g.beginPath();for(k=0;k<=96;k++){var th=k/96*6.2832,rr=sc*(1+.1*Math.sin(5*th+t*(.6+m*.2))+.07*Math.sin(3*th-t*.5+m));k?g.lineTo(cx+Math.cos(th)*rr,cy+Math.sin(th)*rr):g.moveTo(cx+Math.cos(th)*rr,cy+Math.sin(th)*rr)}g.closePath();g.stroke()}
 var cols=[Mc,L,Mc,L,Mc,L,Mc];for(k=0;k<7;k++){var th=-1.2+k*.4+t*.08,x=cx+Math.cos(th)*R0*2.7,y=cy+Math.sin(th)*R0*2.7,h=px(P,x,y,120);dot(0,x,y,7+h*7,cols[k],(.55+h*.3)*a);ring(x,y,11+h*8,L,.3*a,1)}};
/* 05 Content Strategy: columns of copy that write themselves, with highlights and a cursor */
(function(){var r=R(9),C=[];for(var c2=0;c2<4;c2++){var Ls=[];for(var j=0;j<16;j++)Ls.push({w:j===0?.75:.35+r()*.65,h:j>0&&r()<.14});C.push(Ls)}
M[4]=function(W,H,t,a,L,Mc,P){g.lineCap='round';for(var c2=0;c2<4;c2++){var x0=W*(.05+c2*.235),cw=W*.2,fr=(t*2.1+c2*6)%27,fd=cl((27-fr)/6,0,1);
  for(var j=0;j<16;j++){var ln=C[c2][j],f=cl(fr-j,0,1),y=H*(.1+j*.053);if(f<=0)continue;var w=cw*ln.w*f;
   if(ln.h){g.strokeStyle=S(.28*a*fd,Mc);g.lineWidth=14;g.beginPath();g.moveTo(x0,y);g.lineTo(x0+w,y);g.stroke()}
   g.strokeStyle=S((j===0?.5:.26)*a*fd,L);g.lineWidth=j===0?4:2;g.beginPath();g.moveTo(x0,y);g.lineTo(x0+w,y);g.stroke()}
  var cj=Math.floor(fr);if(cj<16&&Math.sin(t*7)>0){g.fillStyle=S(.8*a*fd,Mc);g.fillRect(x0+cw*(C[c2][cj].w)*(fr-cj)+3,H*(.1+cj*.053)-8,2.5,16)}}g.lineCap='butt'}})();
/* 06 Digital Marketing: an audience pours through a funnel and converts at the bottom */
(function(){var r=R(31),Q=[];for(var i=0;i<130;i++)Q.push({s:r()*2-1,o:r()});
M[5]=function(W,H,t,a,L,Mc,P){var cx=W*(W>820?.64:.5),wt=Math.min(W*.6,H*1.05),top=H*.1,bot=H*.88,i;
 function hw(u){return wt*(1-.82*u)/2}
 g.strokeStyle=S(.35*a,L);g.lineWidth=1.4;g.beginPath();g.moveTo(cx-hw(0),top);g.lineTo(cx-hw(1),bot);g.moveTo(cx+hw(0),top);g.lineTo(cx+hw(1),bot);g.stroke();
 for(i=1;i<4;i++){var u=i*.22;line(cx-hw(u),top+u*(bot-top),cx+hw(u),top+u*(bot-top),L,.22*a,1)}
 for(i=0;i<130;i++){var q=Q[i],u=(t*.09+q.o)%1,y=top+u*(bot-top),x=cx+q.s*hw(u)*.92+Math.sin(t+i)*3,h=px(P,x,y,90);
  if(u<.9)dot(0,x,y,1.6+h*2,u>.55?Mc:L,(.3+u*.4+h*.4)*a);else{dot(0,x,y,7,Mc,.15*a);dot(0,x,y,2.8,Mc,.95*a)}}
 var ph=(t%1.5)/1.5;ring(cx,bot,ph*W*.07,Mc,(1-ph)*.6*a,1.5);ring(cx,bot,ph*W*.045,L,(1-ph)*.35*a,1)}})();
/* 07 Marketplace Growth: product tiles light up as orders land, parcels ride the lanes */
M[6]=function(W,H,t,a,L,Mc,P){var cols=6,rows=4,tw=W*.135,th=H*.15,gx=(W-cols*tw)/(cols+1),i,j;
 for(j=0;j<rows;j++){var y=H*(.1+j*.22),ly=y+th+H*.03;line(0,ly,W,ly,L,.16*a,1);
  for(i=0;i<cols;i++){var x=gx+i*(tw+gx),v=Math.pow(Math.max(0,Math.sin(t*.8+(i*7.3+j*3.1))),14),h=px(P,x+tw/2,y+th/2,140);
   g.fillStyle=S((.04+v*.38+h*.12)*a,Mc);g.strokeStyle=S((.28+v*.4)*a,L);g.lineWidth=1.2;g.beginPath();g.roundRect?g.roundRect(x,y,tw,th,8):g.rect(x,y,tw,th);g.fill();g.stroke();
   dot(0,x+tw*.28,y+th*.4,th*.2,L,.12*a);line(x+tw*.55,y+th*.33,x+tw*.88,y+th*.33,L,.3*a,2);line(x+tw*.55,y+th*.5,x+tw*.8,y+th*.5,L,.18*a,2);
   if(v>.5){ring(x+tw*.9,y+th*.8,5+v*9,Mc,.5*a*(1-v*.4),1.2);dot(0,x+tw*.9,y+th*.8,3,Mc,.9*a)}}
  for(i=0;i<5;i++){var px2=((t*(40+j*14)+i*W*.22+j*90)%(W+80))-40;g.fillStyle=S(.55*a,Mc);g.fillRect(px2-8,ly-14,16,14);line(px2,ly-14,px2,ly,L,.5*a,1)}}};
/* 08 Programmatic Ads: a live bid auction, the winning bar locks on under a targeting reticle */
M[7]=function(W,H,t,a,L,Mc,P){var n=48,base=H*.86,bw=W*.9/n,x0=W*.05,best=0,bv=0,i,hs=[];
 for(i=0;i<n;i++){var v=.35+.3*Math.abs(Math.sin(t*1.1+i*.7)*Math.sin(t*.37+i*.21))+.25*Math.abs(Math.sin(t*.6+i*1.9));hs.push(v);if(v>bv){bv=v;best=i}}
 line(x0,base,x0+W*.9,base,L,.35*a,1.4);
 for(i=0;i<n;i++){var h=hs[i]*H*.5,x=x0+i*bw;g.fillStyle=S((i===best?.55:.14)*a,i===best?Mc:L);g.fillRect(x+1.5,base-h,bw-3,h)}
 var wx=x0+best*bw+bw/2,wy=base-bv*H*.5;g.setLineDash([5,7]);line(x0,wy,x0+W*.9,wy,Mc,.5*a,1);g.setLineDash([]);
 g.fillStyle=S(.8*a,Mc);g.beginPath();g.moveTo(wx,wy-8);g.lineTo(wx-7,wy-20);g.lineTo(wx+7,wy-20);g.fill();
 var tx=P.x>0?P.x:W*(.5+.3*Math.sin(t*.3)),ty=P.x>0?P.y:H*(.34+.12*Math.cos(t*.43));
 for(i=0;i<3;i++){var rr=18+i*20;g.setLineDash([10,8]);g.lineDashOffset=t*(i%2?-24:24);ring(tx,ty,rr,i===1?Mc:L,(.5-i*.1)*a,1.4)}g.setLineDash([]);
 line(tx-90,ty,tx-26,ty,L,.45*a,1);line(tx+26,ty,tx+90,ty,L,.45*a,1);line(tx,ty-90,tx,ty-26,L,.45*a,1);line(tx,ty+26,tx,ty+90,L,.45*a,1);dot(0,tx,ty,2.6,Mc,.9*a)};
/* 09 BD Outsourcing: a hub hands work out to a ring of partners and takes results back */
M[8]=function(W,H,t,a,L,Mc,P){var cx=W*(W>820?.62:.5),cy=H*.48,R0=Math.min(W,H)*.34,k;
 ring(cx,cy,R0*1.18,L,.2*a,1);g.setLineDash([4,10]);g.lineDashOffset=-t*10;ring(cx,cy,R0*.55,L,.25*a,1);g.setLineDash([]);
 for(k=0;k<12;k++){var an=k*Math.PI/6+t*.05,rr=R0*(.9+.1*Math.sin(k*2.1+t*.3)),x=cx+Math.cos(an)*rr,y=cy+Math.sin(an)*rr,h=px(P,x,y,120);
  line(cx,cy,x,y,L,.14*a,1);ring(x,y,7+h*6,L,.5*a,1.4);dot(0,x,y,3+h*3,Mc,.5*a);
  var u=(t*.33+k*.37)%1,out=u<.5,f=out?u*2:(1-u)*2,fx=cx+(x-cx)*f,fy=cy+(y-cy)*f;dot(0,fx,fy,8,out?L:Mc,.1*a);dot(0,fx,fy,2.6,out?L:Mc,.9*a)}
 dot(0,cx,cy,26+Math.sin(t*2)*2,Mc,.25*a);ring(cx,cy,26,L,.6*a,1.6);ring(cx,cy,10,Mc,.9*a,2)};
/* 10 Finance & Tax: a live candlestick ledger, trend line, and numbers rising up the margin */
(function(){var r=R(77),T=[];for(var c2=0;c2<4;c2++){var A=[];for(var j=0;j<12;j++)A.push((1000+Math.floor(r()*98000)).toLocaleString('en-IN'));T.push(A)}
function V(k){return .5+.2*Math.sin(k*.21)+.11*Math.sin(k*.53+1)+.05*Math.sin(k*1.3+2)}
M[9]=function(W,H,t,a,L,Mc,P){var n=26,cw=W*.9/n,x0=W*.05,bot=H*.86,sc=H*.62,i,j;
 g.font='11px "JetBrains Mono",monospace';g.fillStyle=S(.16*a,L);
 for(i=0;i<4;i++)for(j=0;j<12;j++){var y=H-((t*14+j*H/12+i*37)%H);g.fillText(T[i][j],W*(.04+i*.24),y)}
 for(i=1;i<5;i++)line(x0,bot-i*sc/5,x0+W*.9,bot-i*sc/5,L,.07*a,1);line(x0,bot,x0+W*.9,bot,L,.35*a,1.4);
 var off=t*2.2,k0=Math.floor(off),fr=off-k0;
 for(i=0;i<n+1;i++){var k=k0+i,o=V(k),cl2=V(k+.6)+.03*Math.sin(k*2.7),hi=Math.max(o,cl2)+.02+.02*Math.abs(Math.sin(k*3.1)),lo=Math.min(o,cl2)-.02-.02*Math.abs(Math.sin(k*1.7)),x=x0+(i-fr)*cw,up=cl2>=o;
  var al=cl(Math.min(i,n-i)/3,0,1)*a;line(x+cw/2,bot-hi*sc,x+cw/2,bot-lo*sc,L,.4*al,1);
  g.fillStyle=S((up?.55:.12)*al,up?Mc:L);g.strokeStyle=S(.5*al,L);g.lineWidth=1;var yy=bot-Math.max(o,cl2)*sc,hh=Math.max(2,Math.abs(cl2-o)*sc);g.fillRect(x+cw*.2,yy,cw*.6,hh);g.strokeRect(x+cw*.2,yy,cw*.6,hh)}
 g.strokeStyle=S(.75*a,Mc);g.lineWidth=2.2;g.beginPath();for(i=0;i<=n;i++){var x=x0+(i-fr)*cw+cw/2,y=bot-(V(k0+i+.3)+.04)*sc;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}})();
/* ---- conductor: the aura wakes only when you point at a room, and sleeps (zero cost) otherwise ---- */
var rooms=keys.map(function(k,i){var o=D.rooms[k];return{k:k,L:rgb(o.hi),M:rgb(o.hm),hm:o.hm}});
var W=0,H=0,P={x:-999,y:-999},hov=-1,cur=-1,prev=-1,fa=1,sel=[],forceI=-1,forceT=0,run=false,shown=false,hideT=0,showT=0,dwell=0,t0=performance.now(),last=0,fps=33;
var wash=document.createElement('div');wash.className='hb-wash';wash.setAttribute('aria-hidden','true');document.body.prepend(wash);
function size(){W=innerWidth;H=innerHeight;c.width=W;c.height=H}
size();addEventListener('resize',function(){size();if(run||reduce)draw(performance.now())});
/* Show music-equalizer pulse (room 7) on page load; fades when hovering off rooms (original behavior) */
var defaultRoom=7;
setTimeout(function(){go(defaultRoom)},80);
addEventListener('pointermove',function(e){P.x=e.clientX;P.y=e.clientY},{passive:true});
function slugOf(el){var a=el.closest&&el.closest('a[href^="/services/"],[data-slug]');if(!a)return -1;var s=a.dataset&&a.dataset.slug;if(!s){var m=/^\/services\/([^\/?#]+)/.exec(a.getAttribute('href')||'');s=m&&m[1]}return keys.indexOf(s)}
function want(i){clearTimeout(dwell);if(i<0){hov=-1;clearTimeout(showT);hideT=setTimeout(function(){if(hov<0&&!(forceI>-1&&performance.now()<forceT))off()},350);return}
 clearTimeout(hideT);hov=i;if(cur===i&&shown)return;clearTimeout(showT);showT=setTimeout(function(){go(i)},shown?60:140)}
document.addEventListener('pointerover',function(e){want(slugOf(e.target))},true);
document.addEventListener('pointerout',function(e){if(!e.relatedTarget||slugOf(e.relatedTarget)<0)want(-1)},true);
document.addEventListener('focusin',function(e){want(slugOf(e.target))});document.addEventListener('focusout',function(){want(-1)});
setInterval(function(){var s=[].slice.call(document.querySelectorAll('.sk-c.on')).map(function(x){return keys.indexOf(x.dataset.slug)});
 if(s.join()!==sel.join()){s.forEach(function(i){if(sel.indexOf(i)<0&&i>-1){forceI=i;forceT=performance.now()+2600;go(i);clearTimeout(hideT);hideT=setTimeout(function(){if(hov<0)off()},2700)}});sel=s}},300);
function go(i){if(i===cur&&shown)return;if(cur>-1&&shown){prev=cur;fa=0}else{prev=-1;fa=1}cur=i;var m=rooms[i];
 wash.style.setProperty('--wc','rgba('+m.M.join(',')+',.30)');wash.classList.add('on');c.classList.add('on');shown=true;if(!run&&!reduce){run=true;last=0;requestAnimationFrame(loop)}if(reduce)draw(0)}
function off(){shown=false;wash.classList.remove('on');c.classList.remove('on');setTimeout(function(){if(!shown){run=false;g.clearRect(0,0,W,H)}},700)}
function scene(i,al,t){if(i<0||al<.01)return;var m=rooms[i];g.save();M[i](W,H,t,al,m.L,m.M,P);g.restore()}
function draw(now){var t=reduce?6:(now-t0)/1000;g.clearRect(0,0,W,H);if(fa<1)scene(prev,1-ease(fa),t);scene(cur,ease(fa),t)}
function loop(now){if(!run)return;if(!document.hidden&&now-last>fps){last=now;fa=Math.min(1,fa+.06);draw(now)}requestAnimationFrame(loop)}
D.card=function(cv,label){var cx=cv.getContext('2d');if(!cx)return;var w=cv.width,h=cv.height,idx=0,prev=-1,fa=1,vis=false,raf=0,last=0,t0=performance.now(),cyc=performance.now(),Pn={x:-999,y:-999};
 function info(i){var o=D.rooms[keys[i]];label(i,o,rooms[i])}
 function paint(i,al,t){var m=rooms[i],o=g;g=cx;try{M[i](w,h,t,al,[255,255,255],m.M,Pn)}finally{g=o}}
 function one(now){var t=reduce?6:(now-t0)/1000;cx.clearRect(0,0,w,h);if(fa<1&&prev>-1)paint(prev,1-ease(fa),t);paint(idx,ease(fa),t)}
 function tick(now){raf=0;if(!vis||document.hidden)return;if(now-last>33){last=now;if(now-cyc>5200){prev=idx;idx=(idx+1)%keys.length;fa=0;cyc=now;info(idx)}fa=Math.min(1,fa+.05);one(now)}raf=requestAnimationFrame(tick)}
 info(0);if(reduce){one(0);return}
 new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf){last=0;raf=requestAnimationFrame(tick)}}).observe(cv)};
D.motif=function(cx,i,w,h,a,L,Mc,t){var o=g;g=cx;try{M[i](w,h,t==null?6:t,a,L,Mc,{x:-999,y:-999})}finally{g=o}};D.rgb=rgb;
D.aura=function(i){if(i==null){off()}else go(i)};
})();
