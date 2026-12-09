
/* ---------- descent 201: gradient descent, momentum and Adam on a ravine ---------- */
(function(){
  var cv=document.getElementById('cv-race');if(!cv)return;
  function f(x,y){return 0.005*x*x+0.9*y*y;}function g(x,y){return[0.01*x,1.8*y];}
  var surf=new Surface(26,3,1.8,1.5),rp=ramp([C.deep,C.blue,'#8fb3a6',C.brown]);surf.fill(function(x,y){return Math.min(1,f(x,y)/3.2);});
  var R,n,run=false,lastT=0,scene,COL=[C.red,C.green,C.yellow],NAME=['Plain','Momentum','Adam'];
  function init(){R=[0,1,2].map(function(){return{p:[-2.7,1.6],tr:[[-2.7,1.6]],v:[0,0],m:[0,0],s:[0,0]};});n=0;run=false;say();}
  function step(){n++;R.forEach(function(r,k){var d=g(r.p[0],r.p[1]),i;
    if(k===0){for(i=0;i<2;i++)r.p[i]-=1.0*d[i];}
    else if(k===1){for(i=0;i<2;i++){r.v[i]=0.85*r.v[i]+d[i];r.p[i]-=0.9*r.v[i];}}
    else{for(i=0;i<2;i++){r.m[i]=0.9*r.m[i]+0.1*d[i];r.s[i]=0.999*r.s[i]+0.001*d[i]*d[i];var mh=r.m[i]/(1-Math.pow(0.9,n)),sh=r.s[i]/(1-Math.pow(0.999,n));r.p[i]-=0.3*mh/(Math.sqrt(sh)+1e-8);}}
    r.tr.push(r.p.slice());});if(n>=40)run=false;say();}
  function say(){document.getElementById('race-status').innerHTML='Step <b>'+n+'</b> of 40. Distance still to go to the lowest point: '+R.map(function(r,k){return NAME[k]+' <b>'+Math.sqrt(r.p[0]*r.p[0]+r.p[1]*r.p[1]).toFixed(2)+'</b>';}).join(', ')+'.';if(scene)scene.dirty=true;}
  document.getElementById('race-go').addEventListener('click',function(){if(n>=40)init();run=true;if(RM){while(n<40)step();}});
  document.getElementById('race-reset').addEventListener('click',init);
  scene=makeScene(cv,{yaw:0.5,pitch:0.6,spin:false,cz:0.5,live:function(){return run;},draw:function(s,t){
    if(run&&t-lastT>0.09){lastT=t;step();}
    var ctx=s.ctx;floorFrame(s,surf.ext);surf.draw(s,rp);axes(s,surf,'w\u2081','w\u2082','loss',C.red);
    R.forEach(function(r,k){ctx.strokeStyle=COL[k];ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();var p;
      r.tr.forEach(function(q,i){var w=surf.world(clamp(q[0],-3,3),clamp(q[1],-3,3),Math.min(1,f(q[0],q[1])/3.2));p=s.project(w[0],w[1],w[2]+0.04);if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});ctx.stroke();
      ctx.beginPath();ctx.arc(p[0],p[1],5,0,6.283);ctx.fillStyle=COL[k];ctx.fill();});
  }});
  init();
})();
