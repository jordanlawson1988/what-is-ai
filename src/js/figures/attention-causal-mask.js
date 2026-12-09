
/* ---------- attention 201: the causal mask (invented weights) ---------- */
(function(){
  var cv=document.getElementById('cv-mask');if(!cv)return;
  var WD=['the','dog','chased','the','ball'],n=5,RAW=[[2.0,0.4,0.3,0.6,0.5],[1.1,1.6,0.5,0.7,0.9],[0.5,1.7,1.2,0.4,1.5],[0.9,0.6,0.7,1.5,1.3],[0.4,1.2,1.6,0.9,1.4]],on=false,a=0,scene;
  function row(i,m){var e=RAW[i].map(function(v,j){return j>i?Math.exp(v)*(1-m):Math.exp(v);}),t=0;e.forEach(function(v){t+=v;});return e.map(function(v){return v/t;});}
  var btn=document.getElementById('mask-btn');
  function say(){document.getElementById('mask-status').textContent=on?'Mask on. Each word can use only itself and the words before it, so the model cannot peek at the token it is being trained to predict.':'Mask off. Every word can draw on every other word, including the ones that come after it.';}
  btn.addEventListener('click',function(){on=!on;btn.setAttribute('aria-pressed',on?'true':'false');btn.textContent=on?'Remove the causal mask':'Apply the causal mask';say();if(scene)scene.dirty=true;});
  var bl=rgb(C.blue),bw=rgb(C.brown);
  scene=makeScene(cv,{yaw:0.55,pitch:0.6,spin:true,sway:true,cz:0.35,scale:function(s){return Math.min(s.w/4.8,s.h/3.1);},live:function(){return Math.abs(a-(on?1:0))>0.004;},draw:function(s,t,dt){
    a+=((on?1:0)-a)*Math.min(1,dt*6);if(RM)a=on?1:0;var boxes=[],i,j,ctx=s.ctx,wide=s.w>700;
    for(i=0;i<n;i++){var r=row(i,a);for(j=0;j<n;j++){var fut=j>i;boxes.push({x:(j-2)*0.5,y:(2-i)*0.5,z:0,w:0.34,d:0.34,h:Math.max(0.01,r[j]*1.8),rgb:fut?bw:bl});}}
    drawBoxes(s,boxes);ctx.font=(wide?'italic 16px ':'italic 13px ')+'"STIX Two Text", Georgia, serif';ctx.textBaseline='middle';
    for(i=0;i<n;i++){var p=s.project(-1.45,(2-i)*0.5,0);ctx.textAlign='right';ctx.fillStyle=C.text;ctx.fillText(WD[i],p[0],p[1]);p=s.project((i-2)*0.5,-1.45,0);ctx.textAlign='center';ctx.fillText(WD[i],p[0],p[1]+(i%2?14:0));}
  }});
  say();
})();
