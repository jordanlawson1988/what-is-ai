
/* ---------- descent: gradient descent on a loss surface ---------- */
(function(){
  var cv=document.getElementById('cv-descent');if(!cv)return;
  var G=[[-1.1,1.3,0.9,1.2],[-0.75,-1.4,-1.0,0.9],[0.35,-0.2,1.6,0.6]];
  function loss(x,y){var v=0.08*(x*x+y*y)+1.2;for(var i=0;i<3;i++){var g=G[i],dx=x-g[1],dy=y-g[2];v+=g[0]*Math.exp(-(dx*dx+dy*dy)/g[3]);}return v;}
  function grad(x,y){var gx=0.16*x,gy=0.16*y;for(var i=0;i<3;i++){var g=G[i],dx=x-g[1],dy=y-g[2],e=g[0]*Math.exp(-(dx*dx+dy*dy)/g[3]);gx+=e*-2*dx/g[3];gy+=e*-2*dy/g[3];}return[gx,gy];}
  var LO=0.2,HI=2.66;function nt(v){return(v-LO)/(HI-LO);}
  var surf=new Surface(30,3,1.8,1.7),rp=ramp([C.deep,C.blue,'#8fb3a6',C.brown]);
  surf.fill(function(x,y){return nt(loss(x,y));});
  var lr=document.getElementById('d-lr'),lro=document.getElementById('d-lr-o'),runB=document.getElementById('d-run'),stepB=document.getElementById('d-step'),dropB=document.getElementById('d-drop'),status=document.getElementById('d-status');
  var pos=[-2.3,2.2],from=pos.slice(),trail=[pos.slice()],n=0,running=false,animT=1,lastStep=0,msg='',scene;
  function say(){var g=grad(pos[0],pos[1]),m=Math.sqrt(g[0]*g[0]+g[1]*g[1]);
    status.innerHTML='Step <b>'+n+'</b>. Loss <b>'+loss(pos[0],pos[1]).toFixed(3)+'</b>. Slope <b>'+m.toFixed(3)+'</b>.'+(msg?'<br>'+msg:'');}
  function setRun(v){running=v;runB.textContent=v?'Pause':'Run';}
  function step(){var g=grad(pos[0],pos[1]),eta=+lr.value;from=pos.slice();
    pos=[clamp(pos[0]-eta*g[0],-3,3),clamp(pos[1]-eta*g[1],-3,3)];trail.push(pos.slice());if(trail.length>400)trail.shift();n++;animT=0;
    var g2=grad(pos[0],pos[1]),m=Math.sqrt(g2[0]*g2[0]+g2[1]*g2[1]);msg='';
    if(m<0.004){msg='Settled at the bottom of a valley.';setRun(false);}
    else if(n>=300&&running){msg=eta>0.9?'Still bouncing after 300 steps. The step size is too large to settle.':'Still moving after 300 steps. The step size is too small to get there quickly.';setRun(false);}
    say();if(scene)scene.dirty=true;}
  function drop(){setRun(false);var x,y;do{x=(Math.random()*2-1)*2.7;y=(Math.random()*2-1)*2.7;}while(nt(loss(x,y))<0.35);
    pos=[x,y];from=pos.slice();trail=[pos.slice()];n=0;animT=1;msg='';say();if(scene)scene.dirty=true;}
  runB.addEventListener('click',function(){if(!running&&n>=300){n=0;}msg='';setRun(!running);say();});
  stepB.addEventListener('click',function(){setRun(false);step();});
  dropB.addEventListener('click',drop);
  lr.addEventListener('input',function(){lro.textContent=(+lr.value).toFixed(2);});
  say();
  function W(x,y,lift){return surf.world(x,y,nt(loss(x,y))).map(function(v,i){return i===2?v+lift:v;});}
  scene=makeScene(cv,{yaw:0.75,pitch:0.62,spin:true,cz:0.62,live:function(){return running||animT<1;},draw:function(s,t,dt){
    if(running&&t-lastStep>0.2){lastStep=t;step();}
    if(animT<1)animT=RM?1:Math.min(1,animT+dt/0.16);
    var ctx=s.ctx;floorFrame(s,surf.ext);surf.draw(s,rp);axes(s,surf,'w₁','w₂','loss',C.red);
    var ye=rgb(C.yellow),i,p;
    if(trail.length>1){ctx.strokeStyle='rgba('+ye[0]+','+ye[1]+','+ye[2]+',0.85)';ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
      for(i=0;i<trail.length;i++){var last=i===trail.length-1,tx=trail[i][0],ty=trail[i][1];
        if(last){var e=animT*(2-animT);tx=from[0]+(pos[0]-from[0])*e;ty=from[1]+(pos[1]-from[1])*e;}
        p=W(tx,ty,0.03);p=s.project(p[0],p[1],p[2]);if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}
      ctx.stroke();
      ctx.fillStyle=C.yellow;for(i=0;i<trail.length-1;i++){p=W(trail[i][0],trail[i][1],0.03);p=s.project(p[0],p[1],p[2]);ctx.beginPath();ctx.arc(p[0],p[1],2,0,6.283);ctx.fill();}}
    var e2=animT*(2-animT),bx=from[0]+(pos[0]-from[0])*e2,by=from[1]+(pos[1]-from[1])*e2;
    p=W(bx,by,0.07);p=s.project(p[0],p[1],p[2]);var r=Math.max(5,s.sc*0.055*p[3]);
    ctx.beginPath();ctx.arc(p[0],p[1],r,0,6.283);ctx.fillStyle=C.yellow;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#3a3208';ctx.stroke();
  }});
})();
