/* ---------- diffusion: an exact denoiser on points in 3D, run for real ---------- */
(function(){
  var cv=document.getElementById('cv-diff');if(!cv)return;
  /* diffusion math: begin */
  var NDOT=360,NC=160,SD=0.03,STEPS=[1,2,4,8,16,32,50],NAMES=['ring','star','ai'];

  /* n points spread evenly along straight strokes [x0,z0,x1,z1] */
  function along(strokes,n){var len=strokes.map(function(q){return Math.sqrt((q[2]-q[0])*(q[2]-q[0])+(q[3]-q[1])*(q[3]-q[1]));}),total=0,out=[],i,k;
    for(i=0;i<len.length;i++)total+=len[i];
    for(i=0;i<n;i++){var d=(i+0.5)*total/n;for(k=0;k<len.length-1&&d>len[k];k++)d-=len[k];var f=d/len[k],q=strokes[k];out.push([q[0]+(q[2]-q[0])*f,q[1]+(q[3]-q[1])*f]);}
    return out;}
  function shapes(){
    var ring=[],star=[],sides=[],i,a,b;
    for(i=0;i<NC;i++){a=2*Math.PI*i/NC;ring.push([-0.66+0.5*Math.cos(a),0.22*Math.sin(a),0.6+0.5*Math.sin(a)]);}
    for(i=0;i<10;i++){a=Math.PI/2+i*Math.PI/5;b=a+Math.PI/5;var r=i%2?0.25:0.6,r2=i%2?0.6:0.25;sides.push([r*Math.cos(a),r*Math.sin(a),r2*Math.cos(b),r2*Math.sin(b)]);}
    along(sides,NC).forEach(function(p){star.push([0.68+p[0],0.25*p[0],0.57+p[1]]);});
    var ai=along([[-0.6,-0.45,-0.27,0.45],[-0.27,0.45,0.06,-0.45],[-0.453,-0.05,-0.087,-0.05],[0.44,-0.45,0.44,0.45],[0.26,0.45,0.62,0.45],[0.26,-0.45,0.62,-0.45]],NC)
      .map(function(p){return[p[0],0.2*p[0],-0.68+p[1]];});
    return[ring,star,ai];
  }
  /* center the whole data set on zero and scale it so each coordinate has spread of order 1 */
  var RAW=shapes(),MID=[0,0,0],K,SETS;
  (function(){var n=3*NC,v=0;
    RAW.forEach(function(set){set.forEach(function(p){MID[0]+=p[0]/n;MID[1]+=p[1]/n;MID[2]+=p[2]/n;});});
    RAW.forEach(function(set){set.forEach(function(p){for(var j=0;j<3;j++)v+=(p[j]-MID[j])*(p[j]-MID[j]);});});
    K=1/Math.sqrt(v/(3*n));
    SETS=RAW.map(function(set){var f=new Float64Array(3*set.length);set.forEach(function(p,i){for(var j=0;j<3;j++)f[3*i+j]=(p[j]-MID[j])*K;});return f;});
    var all=new Float64Array(9*NC);SETS.forEach(function(f,i){all.set(f,3*NC*i);});SETS.push(all);
  })();

  /* share of signal kept at time u: 1 is clean, 0 is pure noise (cosine schedule) */
  function abar(u){if(u<=0)return 1;var c=Math.cos((u+0.008)/1.008*Math.PI/2)/Math.cos(0.008/1.008*Math.PI/2);return Math.max(1e-4,c*c);}

  /* One deterministic DDIM step for every dot, from signal share ab to ab2, using the exact
     E[x0 | x_t] of an equal mixture of Gaussians (spread SD) at the centers c. */
  var EX=new Float64Array(3*NC);
  function step(x,c,ab,ab2,out){
    var n=c.length/3,sa=Math.sqrt(ab),vr=ab*SD*SD+1-ab,g=sa*SD*SD/vr,s2=Math.sqrt(ab2),n2=Math.sqrt(1-ab2),ns=Math.sqrt(1-ab),i,k;
    for(i=0;i<x.length;i+=3){var x0=x[i],x1=x[i+1],x2=x[i+2],top=-Infinity;
      for(k=0;k<n;k++){var d0=x0-sa*c[3*k],d1=x1-sa*c[3*k+1],d2=x2-sa*c[3*k+2],e=-(d0*d0+d1*d1+d2*d2)/(2*vr);EX[k]=e;if(e>top)top=e;}
      var sw=0,m0=0,m1=0,m2=0;
      for(k=0;k<n;k++){var de=EX[k]-top;if(de<-30)continue;var w=Math.exp(de);sw+=w;m0+=w*c[3*k];m1+=w*c[3*k+1];m2+=w*c[3*k+2];}
      m0/=sw;m1/=sw;m2/=sw;
      var h0=m0+g*(x0-sa*m0),h1=m1+g*(x1-sa*m1),h2=m2+g*(x2-sa*m2);
      out[i]=s2*h0+n2*(x0-sa*h0)/ns;out[i+1]=s2*h1+n2*(x1-sa*h1)/ns;out[i+2]=s2*h2+n2*(x2-sa*h2)/ns;
    }
    return out;
  }
  function gauss(){return Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());}
  function noise(){var f=new Float64Array(3*NDOT);for(var i=0;i<f.length;i++)f[i]=gauss();return f;}
  function nearest(x,c){var sum=0,i,k;
    for(i=0;i<x.length;i+=3){var best=Infinity;for(k=0;k<c.length;k+=3){var a=x[i]-c[k],b=x[i+1]-c[k+1],d=x[i+2]-c[k+2],q=a*a+b*b+d*d;if(q<best)best=q;}sum+=Math.sqrt(best);}
    return sum/(x.length/3);}
  function meanOf(c){var m=[0,0,0],n=c.length/3;for(var i=0;i<c.length;i++)m[i%3]+=c[i]/n;return m;}
  function far(x,m){var worst=0;for(var i=0;i<x.length;i+=3){var a=x[i]-m[0],b=x[i+1]-m[1],d=x[i+2]-m[2];worst=Math.max(worst,Math.sqrt(a*a+b*b+d*d));}return worst;}
  /* diffusion math: end */

  var prompt=3,start=noise(),x=new Float64Array(start),ab=abar(1),taken=0,did='noise',anim=null,scene,said=0;
  var el=function(id){return document.getElementById(id);};
  var go=el('df-go'),fresh=el('df-new'),add=el('df-add'),sl=el('df-steps'),out=el('df-steps-o'),status=el('df-status');
  var tabs=Array.prototype.slice.call(cv.closest('figure').querySelectorAll('button[data-df]'));
  var WHAT=['the ring','the star','the letters','all three shapes'];
  var grey=rgb(C.muted),yellow=rgb(C.yellow);

  function count(){return STEPS[+sl.value];}
  function percent(a){var p=100*(1-a);return(p>0&&p<1?'under 1':(p>99&&p<99.9?'over 99':Math.round(p)))+'%';}
  function say(){
    var c=SETS[prompt],tail='<br>Average distance from a dot to its nearest target point: <b>'+nearest(x,c).toFixed(2)+'</b>.',head;
    if(did==='add')head='Noise: <b>'+percent(ab)+'</b>. '+(anim?'Adding noise to real samples of '+WHAT[prompt]+'.':'The shape is gone. This cloud is ready to have its noise removed.');
    else{head='Noise left: <b>'+percent(ab)+'</b>. Steps taken: <b>'+taken+' of '+count()+'</b>.';
      if(taken===1&&count()===1&&!anim){var m=meanOf(c);if(far(x,m)<0.15)tail+=' In one step, every dot went to the average of '+WHAT[prompt]+'.';}}
    /* The numbers tick during the animation; a screen reader hears only the result. */
    status.setAttribute('aria-live',anim?'off':'polite');status.innerHTML=head+tail;
  }
  /* aria-disabled keeps keyboard focus on the button that was pressed; remove() and forward() ignore presses while running. */
  function lock(on){[go,add].forEach(function(b){if(on)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled');});}
  function redraw(){if(scene)scene.dirty=true;}
  function reset(){anim=null;x=new Float64Array(start);ab=abar(1);taken=0;did='noise';lock(false);say();redraw();}

  function remove(){
    if(anim)return;
    var n=count(),c=SETS[prompt];x=new Float64Array(start);ab=abar(1);taken=0;did='remove';
    if(RM){for(var k=0;k<n;k++)step(x,c,abar(1-k/n),abar(1-(k+1)/n),x);ab=1;taken=n;say();redraw();return;}
    anim={kind:'remove',n:n,c:c,k:0,u:0,dur:(n===1?1.4:2.5)/n,from:x,to:step(x,c,abar(1),abar(1-1/n),new Float64Array(x.length))};
    lock(true);said=0;say();
  }
  function forward(){
    if(anim)return;
    var c=SETS[prompt],n=c.length/3,x0=new Float64Array(3*NDOT),e=noise(),i,j;
    for(i=0;i<NDOT;i++){var k=Math.floor(Math.random()*n);for(j=0;j<3;j++)x0[3*i+j]=c[3*k+j]+SD*gauss();}
    did='add';taken=0;anim={kind:'add',x0:x0,e:e,t:-0.6,dur:2.6};
    if(RM){noisy(1);finish();return;}
    noisy(0);lock(true);said=0;say();
  }
  function noisy(u){ab=abar(u);var a=Math.sqrt(ab),b=Math.sqrt(1-ab);for(var i=0;i<x.length;i++)x[i]=a*anim.x0[i]+b*anim.e[i];}
  function finish(){if(anim.kind==='add')start=new Float64Array(x);anim=null;lock(false);say();redraw();}

  function advance(dt){
    said+=dt;
    if(anim.kind==='add'){anim.t+=dt;noisy(clamp(anim.t/anim.dur,0,1));if(anim.t>=anim.dur){finish();return;}}
    else{anim.u+=dt/anim.dur;
      while(anim.u>=1){anim.u-=1;anim.k++;taken=anim.k;x=anim.to;ab=abar(1-anim.k/anim.n);
        if(anim.k>=anim.n){finish();return;}
        anim.from=x;anim.to=step(x,anim.c,ab,abar(1-(anim.k+1)/anim.n),new Float64Array(x.length));}}
    if(said>0.3){said=0;say();}
  }

  function at(i,arr){return[arr[i]/K,arr[i+1]/K,arr[i+2]/K];}
  function draw(s,t,dt){
    var ctx=s.ctx,i,j,p;if(anim)advance(dt);
    var shown=x,level=ab;
    if(anim&&anim.kind==='remove'){var f=anim.u;shown=new Float64Array(x.length);for(i=0;i<x.length;i++)shown[i]=anim.from[i]+(anim.to[i]-anim.from[i])*f;level=ab+(abar(1-(anim.k+1)/anim.n)-ab)*f;}
    ctx.fillStyle='rgba(88,196,221,0.4)';
    for(j=0;j<3;j++){if(prompt!==3&&prompt!==j)continue;for(i=0;i<3*NC;i+=3){var q=at(i,SETS[j]);p=s.project(q[0],q[1],q[2]);ctx.fillRect(p[0]-1,p[1]-1,2,2);}}
    var col=[0,1,2].map(function(k){return Math.round(grey[k]+(yellow[k]-grey[k])*level);});
    ctx.fillStyle='rgba('+col.join(',')+','+(0.7+0.25*level)+')';
    for(i=0;i<shown.length;i+=3){var w=at(i,shown);p=s.project(w[0],w[1],w[2]);ctx.beginPath();ctx.arc(p[0],p[1],2.4*p[3],0,6.283);ctx.fill();}
    var names=[['ring',[-0.66,0,1.25]],['star',[0.68,0,1.32]],['letters AI',[0,0,-1.3]]];
    for(j=0;j<3;j++){if(prompt!==3&&prompt!==j)continue;var lp=names[j][1];label(s,[lp[0]-MID[0],0,lp[2]-MID[2]],names[j][0],C.text);}
    if(!anim&&did==='remove'&&taken===1){var m=meanOf(SETS[prompt]);if(far(x,m)<0.15){var mw=at(0,m);p=s.project(mw[0],mw[1],mw[2]);
      ctx.strokeStyle=C.yellow;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p[0],p[1],11,0,6.283);ctx.stroke();
      label(s,[mw[0],mw[1],mw[2]-0.2],'all '+NDOT+' dots are here',C.yellow);}}
    ctx.font='500 13px "IBM Plex Mono", monospace';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillStyle=C.text;
    ctx.fillText('noise '+percent(level),10,s.h-10);
  }

  tabs.forEach(function(b){b.addEventListener('click',function(){
    prompt=b.getAttribute('data-df')==='none'?3:NAMES.indexOf(b.getAttribute('data-df'));
    tabs.forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false');});reset();});});
  go.addEventListener('click',remove);
  add.addEventListener('click',forward);
  fresh.addEventListener('click',function(){start=noise();reset();});
  sl.addEventListener('input',function(){out.textContent=count();sl.setAttribute('aria-valuetext',count()+(count()===1?' step':' steps'));reset();});

  scene=makeScene(cv,{yaw:0,pitch:0.2,spin:true,sway:true,cz:-0.1,live:function(){return !!anim;},scale:function(s){return Math.min(s.w,s.h)/3.25;},draw:draw});
  out.textContent=count();say();
})();
