
/* ---------- opening: written software beside a grown model ---------- */
(function(){
  var cv=document.getElementById('cv-grow');if(!cv)return;
  var CARDS=[
   ['Python',['def total(prices):','    t = 0','    for p in prices:','        t += p','    return t'],'Python is a general-purpose language, and the one most AI research code is written in.'],
   ['SQL',['SELECT SUM(price)','FROM orders','WHERE month = 3;'],'SQL describes the data you want, and the database works out how to fetch it.'],
   ['JavaScript',['function total(prices) {','  let t = 0;','  for (const p of prices) t += p;','  return t;','}'],'JavaScript runs inside every major web browser.'],
   ['C++',['int total(vector<int> p) {','  int t = 0;','  for (int x : p) t += x;','  return t;','}'],'C++ is fast, low-level code. Game engines and the libraries underneath AI frameworks are written in it.'],
   ['HTML',['<button id="buy">','  Add to cart','</button>'],'HTML describes the structure and content of a web page. A companion language, CSS, styles it.'],
   ['Rust',['fn total(p: &[i32]) -> i32 {','    p.iter().sum()','}'],'Rust runs at speeds comparable to C++ and checks memory safety when the program is compiled.'],
   ['Go',['func total(p []int) (t int) {','  for _, x := range p {','    t += x','  }','  return','}'],'Go was built at Google for servers and cloud software.']];
  var NC=CARDS.length,ST=[
   {k:'Random weights',n:5,x:'Engineers build the whole network and set its weights at random. It can do nothing useful yet.',h:'#neuron',c:'Chapter 1'},
   {k:'A way to improve',n:12,x:'Gradient descent gives the network a rule for getting less wrong, one small step at a time.',h:'#descent',c:'Chapter 3'},
   {k:'Blame for every weight',n:24,x:'Backpropagation tells each weight which way to move.',h:'#backprop',c:'Chapter 4'},
   {k:'A task: predict the next word',n:46,x:'The network is trained to guess what comes next in text. You can train a tiny one yourself.',h:'#training',c:'Chapter 10'},
   {k:'Attention, at scale',n:140,x:'Attention lets the network use a whole passage, and the same training is run across an enormous amount of text. Nearly all of the growth happens here.',h:'#attention',c:'Chapter 7'},
   {k:'Feedback from people',n:140,x:'People rate its answers and it is tuned toward the helpful ones. The yellow tips mark what changed.',h:'#reinforcement',c:'Chapter 11'},
   {k:'Put to work',n:140,x:'A harness surrounds the model with tools, files and skills so it can carry out real tasks.',h:'#harness',c:'Chapter 12'}];
  var seed=29,T=[{x:0,y:0,z:0,p:-1}],i;
  function rnd(){seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  for(i=1;i<140;i++){var par=Math.min(i-1,Math.floor(i*(1-rnd()*rnd()))),q0=T[par],dx=rnd()-0.5,dy=rnd()-0.5,dz=0.3+rnd()*0.5,m=0.22/Math.sqrt(dx*dx+dy*dy+dz*dz);T.push({x:q0.x+dx*m,y:q0.y+dy*m,z:q0.z+dz*m,p:par});}
  var mz=0,mr=0;T.forEach(function(n){mz=Math.max(mz,n.z);mr=Math.max(mr,Math.abs(n.x),Math.abs(n.y));});
  T.forEach(function(n){n.x*=1.05/mr;n.y*=1.05/mr;n.z*=2.3/mz;});
  var stage=RM?6:0,vis=ST[stage].n,scene,pop=-1,last=0,pa=0,zoomOn=false,za=0,quads=[],treeP=null;
  var auto=0;
  /* Grow one stage every 1.7 s until the reader takes over. Not with reduced motion. */
  function play(){stop();if(!RM)auto=setInterval(function(){if(stage<6)go(stage+1);else stop();},1700);}
  function stop(){if(auto){clearInterval(auto);auto=0;}}
  function go(k){stage=k;var o=ST[k];document.getElementById('gr-status').innerHTML='Stage <b>'+(k+1)+'</b> of 7: <b>'+o.k+'</b>. '+o.x+' <a href="'+o.h+'">'+o.c+'</a>.';
    document.getElementById('gr-next').disabled=k>=6;if(scene)scene.dirty=true;}
  document.getElementById('gr-next').addEventListener('click',function(){stop();if(stage<6)go(stage+1);});
  /* Start over: put away any open code card and the zoom, return to stage 1 and grow again. */
  document.getElementById('gr-reset').addEventListener('click',function(){setPop(-1);setZoom(false);vis=ST[0].n;go(0);play();});
  var zb=document.getElementById('gr-zoom');
  function setZoom(v){zoomOn=v;zb.setAttribute('aria-pressed',v?'true':'false');zb.textContent=v?'Zoom back out':'Zoom in on the grown model';if(v)setPop(-1);if(scene)scene.dirty=true;}
  zb.addEventListener('click',function(){setZoom(!zoomOn);});
  var langs=document.getElementById('gr-langs'),code=document.getElementById('gr-code');
  var lb=CARDS.map(function(c,k){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=c[0];b.addEventListener('click',function(){setPop(pop===k?-1:k);});langs.appendChild(b);return b;});
  var back=document.createElement('button');back.type='button';back.className='btn go';back.textContent='Back to the 3D view';back.hidden=true;back.addEventListener('click',function(){setPop(-1);});langs.appendChild(back);
  function setPop(k){pop=k;if(k>=0){last=k;if(zoomOn)setZoom(false);}lb.forEach(function(b,j){b.setAttribute('aria-pressed',j===k?'true':'false');});back.hidden=k<0;code.hidden=k<0;code.innerHTML='';
    if(k>=0){var p1=document.createElement('p');p1.textContent=CARDS[k][2];var pre=document.createElement('div');pre.className='code';pre.textContent=CARDS[k][1].join('\n');var p2=document.createElement('p');p2.textContent='Whatever the language, a person typed every step, and the computer does only what the lines say.';[p1,pre,p2].forEach(function(e){code.appendChild(e);});}
    if(scene)scene.dirty=true;}
  function mat(s,tl,cs){var P0=s.project(tl[0],tl[1],tl[2]),Px=s.project(tl[0]+cs,tl[1],tl[2]),Pz=s.project(tl[0],tl[1],tl[2]-cs);return[(Px[0]-P0[0])/200,(Px[1]-P0[1])/200,(Pz[0]-P0[0])/200,(Pz[1]-P0[1])/200,P0[0],P0[1]];}
  function card(s,M,c,front){var ctx=s.ctx;ctx.save();ctx.transform(M[0],M[1],M[2],M[3],M[4],M[5]);
    ctx.fillStyle='#171d27';ctx.fillRect(0,0,300,200);ctx.lineWidth=3;ctx.strokeStyle=front?'rgba(88,196,221,0.95)':'rgba(88,196,221,0.55)';ctx.strokeRect(0,0,300,200);ctx.beginPath();ctx.rect(4,4,292,192);ctx.clip();
    ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillStyle=C.blue;ctx.font='600 22px "IBM Plex Sans", system-ui, sans-serif';ctx.fillText(c[0],14,30);
    ctx.fillStyle=C.text;ctx.font='14.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';c[1].forEach(function(l,k){ctx.fillText(l,14,62+k*24);});ctx.restore();}
  function overTree(x,y){return treeP&&Math.abs(x-treeP[0])<treeP[2]&&Math.abs(y-treeP[1])<treeP[2]*1.2;}
  function cardAt(x,y){for(var k=0;k<NC;k++)if(quads[k]&&quadHit(quads[k],x,y))return k;return -1;}
  scene=makeScene(cv,{yaw:0.3,pitch:0.22,spin:true,sway:true,cz:0.1,scale:function(s){var w=s.w>700;return(w?Math.min(s.w/7.6,s.h/3.5):Math.min(s.w/3.6,s.h/8.8))*(1+za*(w?0.75:1.15));},
    live:function(){return Math.abs(vis-ST[stage].n)>0.5||Math.abs(za-(zoomOn?1:0))>0.004||Math.abs(pa-(pop>=0?1:0))>0.004;},
    tap:function(x,y){if(pop>=0){setPop(-1);return;}var k=cardAt(x,y);if(k>=0){setPop(k);return;}if(!zoomOn&&overTree(x,y))setZoom(true);},
    hover:function(x,y){return pop>=0||cardAt(x,y)>=0||(!zoomOn&&overTree(x,y));},
    draw:function(s,t,dt){
      var ctx=s.ctx,wide=s.w>700,cs=wide?1:1.4,k,n,p,q;
      za+=((zoomOn?1:0)-za)*Math.min(1,dt*7);pa+=((pop>=0?1:0)-pa)*Math.min(1,dt*9);if(RM){za=zoomOn?1:0;pa=pop>=0?1:0;}
      var gx=wide?-1.95-7*za:0,gz=wide?-0.6:1.45+9*za,tx=wide?1.8*(1-za):0,tb=wide?-1.15:-2.9+1.75*za;s.cz=wide?0.15:0.1;
      var target=ST[stage].n;if(vis<target)vis=Math.min(target,vis+dt*(target-vis>40?70:16));else if(vis>target)vis=target;
      var M=[];for(k=NC-1;k>=0;k--){var tl=[gx+(-0.75+k*0.1)*cs,k*0.3,gz+(0.55+k*0.17)*cs];M[k]=mat(s,tl,cs);
        quads[k]=[s.project(tl[0],tl[1],tl[2]),s.project(tl[0]+1.5*cs,tl[1],tl[2]),s.project(tl[0]+1.5*cs,tl[1],tl[2]-cs),s.project(tl[0],tl[1],tl[2]-cs)];card(s,M[k],CARDS[k],k===0);}
      if(za<0.5){ctx.globalAlpha=1-za*2;label(s,[gx+0.25*cs,0.6,gz+1.85*cs],'Written by people',C.text);label(s,[gx,0,gz-0.45*cs-0.27],'every instruction typed out',C.muted);ctx.globalAlpha=1;}
      var nv=Math.floor(vis),kids=[];for(k=1;k<nv;k++)kids[T[k].p]=1;
      ctx.lineWidth=1;ctx.strokeStyle='rgba(155,166,179,0.22)';ctx.fillStyle='rgba(155,166,179,0.4)';
      for(k=1;k<T.length;k++){n=T[k];q=T[n.p];p=s.project(tx+n.x,n.y,tb+n.z);var pd=s.project(tx+q.x,q.y,tb+q.z);ctx.beginPath();ctx.moveTo(pd[0],pd[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();ctx.beginPath();ctx.arc(p[0],p[1],1.8*p[3]*(1+za*0.7),0,6.283);ctx.fill();}
      ctx.lineWidth=1.3+za;ctx.strokeStyle='rgba(88,196,221,0.7)';
      for(k=1;k<nv;k++){n=T[k];q=T[n.p];p=s.project(tx+n.x,n.y,tb+n.z);var pq=s.project(tx+q.x,q.y,tb+q.z);ctx.beginPath();ctx.moveTo(pq[0],pq[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();}
      for(k=0;k<nv;k++){n=T[k];p=s.project(tx+n.x,n.y,tb+n.z);var tip=stage>=5&&!kids[k];ctx.beginPath();ctx.arc(p[0],p[1],(tip?3.4:2.6)*p[3]*(1+za*0.7),0,6.283);ctx.fillStyle=tip?C.yellow:C.blue;ctx.fill();}
      if(stage>=6){var e=1.2,z0=tb-0.05,z1=tb+2.42,cr=[[tx-e,-e],[tx+e,-e],[tx+e,e],[tx-e,e]];
        cr.forEach(function(c,j){var d=cr[(j+1)%4];line(s,[c[0],c[1],z0],[d[0],d[1],z0],'rgba(246,220,107,0.6)',1);line(s,[c[0],c[1],z1],[d[0],d[1],z1],'rgba(246,220,107,0.6)',1);line(s,[c[0],c[1],z0],[c[0],c[1],z1],'rgba(246,220,107,0.35)',1);});
        label(s,[tx-e,-e,tb+1.5],'tools',C.yellow);label(s,[tx+e,-e,tb+0.8],'files',C.yellow);label(s,[tx+e,e,tb+1.9],'skills',C.yellow);}
      label(s,[tx,0,tb+2.72],'Grown by training',C.text);label(s,[tx,0,tb-0.3],ST[stage].k,C.yellow);
      var tc=s.project(tx,0,tb+1.15);treeP=[tc[0],tc[1],s.sc*1.2];
      if(pa>0.01){var e2=pa*(2-pa),W=Math.min(s.w*0.9,560),sc2=W/300,M1=[sc2,0,0,sc2,(s.w-W)/2,(s.h-200*sc2)/2],M0=M[last],Mx=[];
        ctx.fillStyle='rgba(11,14,19,'+(0.82*pa).toFixed(3)+')';ctx.fillRect(0,0,s.w,s.h);
        for(k=0;k<6;k++)Mx.push(M0[k]+(M1[k]-M0[k])*e2);card(s,Mx,CARDS[last],true);}
    }});
  go(stage);play();
})();
