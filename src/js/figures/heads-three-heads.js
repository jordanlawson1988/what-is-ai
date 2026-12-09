
/* ---------- heads: three attention heads on one sentence (drawn by hand) ---------- */
(function(){
  var cv=document.getElementById('cv-heads');if(!cv)return;
  var W=['the','cat','sat','on','the','mat','because','it','was','tired'],n=W.length,sel='all',scene;
  var H=[{k:'a',n:'A',c:rgb(C.blue),y:0.6,a:[[1,0],[2,1],[3,2],[4,3],[5,4],[6,5],[7,6],[8,7],[9,8]]},{k:'b',n:'B',c:rgb(C.green),y:0,a:[[0,1],[4,5]]},{k:'c',n:'C',c:rgb(C.yellow),y:-0.6,a:[[7,1]]}];
  var MSG={all:'Three heads read the same sentence, and each draws different lines. Pick one to see it alone.',a:'Head A links every word to the word just before it. Heads like this keep track of word order.',b:'Head B links each “the” to the noun it belongs to: the cat, the mat.',c:'Head C links “it” back to “cat”, the thing the pronoun stands for.'};
  var btns=document.querySelectorAll('[data-h]');
  function set(k){sel=k;btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.h===k?'true':'false');});document.getElementById('heads-status').textContent=MSG[k];if(scene)scene.dirty=true;}
  btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.h);});});
  function X(i){return (i-(n-1)/2)*0.38;}
  scene=makeScene(cv,{yaw:0.02,pitch:0.55,spin:true,sway:true,cz:0.35,scale:function(s){return Math.min(s.w/5.3,s.h/3);},draw:function(s){var ctx=s.ctx,i;
    for(i=0;i<n;i++)line(s,[X(i),-0.95,0],[X(i),0.6,0],'rgba(155,166,179,0.13)',1);
    H.forEach(function(h){var on=sel==='all'||sel===h.k,col='rgba('+h.c[0]+','+h.c[1]+','+h.c[2]+','+(on?1:0.13)+')';
      line(s,[X(0)-0.2,h.y,0],[X(n-1)+0.2,h.y,0],'rgba(155,166,179,'+(on?0.5:0.14)+')',1);
      for(i=0;i<n;i++){var d=s.project(X(i),h.y,0);ctx.beginPath();ctx.arc(d[0],d[1],2.5,0,6.283);ctx.fillStyle=col;ctx.fill();}
      h.a.forEach(function(a){var x0=X(a[0]),x1=X(a[1]),hg=0.3+0.13*Math.abs(a[0]-a[1]);ctx.beginPath();for(var t=0;t<=18;t++){var u=t/18,q=s.project(x0+(x1-x0)*u,h.y,hg*4*u*(1-u));if(t)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1]);}
        ctx.strokeStyle=col;ctx.lineWidth=on?2.5:1.5;ctx.stroke();var e=s.project(x1,h.y,0);ctx.beginPath();ctx.arc(e[0],e[1],on?5:3,0,6.283);ctx.fillStyle=col;ctx.fill();});
      if(on)label(s,[X(n-1)+0.34,h.y,0],h.n,'rgb('+h.c.join(',')+')');});
    ctx.font='italic 14px "STIX Two Text", Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=C.text;
    for(i=0;i<n;i++){var p=s.project(X(i),-1.1,0);ctx.fillText(W[i],p[0],p[1]+(i%2?17:0));}}});
  set('all');
})();
