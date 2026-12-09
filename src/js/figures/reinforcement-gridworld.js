
/* ---------- reinforcement: Q-learning on a small floor ---------- */
(function(){
  var cv=document.getElementById('cv-rl');if(!cv)return;
  var N=6,PIT={'2,2':1,'3,2':1,'4,4':1},Q,ep,msg,anim=null,scene,MV=[[1,0],[-1,0],[0,1],[0,-1]];
  var surf=new Surface(24,3,1.8,1.5),rp=ramp([C.brown,C.deep,C.blue,C.yellow]);
  function term(x,y){return x===5&&y===5?1:(PIT[x+','+y]?-1:0);}
  function V(x,y){var t=term(x,y);if(t)return t;var q=Q[y*N+x];return Math.max(q[0],q[1],q[2],q[3]);}
  function refill(){surf.fill(function(px,py){return(V(clamp(Math.floor(px+3),0,5),clamp(Math.floor(py+3),0,5))+1)/2;});if(scene)scene.dirty=true;}
  function move(x,y,greedy){var q=Q[y*N+x],a=0,k;if(!greedy&&Math.random()<0.25)a=Math.floor(Math.random()*4);else{var best=-1e9;for(k=0;k<4;k++){var v=q[k]+Math.random()*1e-6;if(v>best){best=v;a=k;}}}
    var nx=clamp(x+MV[a][0],0,5),ny=clamp(y+MV[a][1],0,5),t=term(nx,ny),r=t?t:-0.02;if(!greedy)q[a]+=0.5*((t?r:r+0.92*V(nx,ny))-q[a]);return[nx,ny,t];}
  function episode(greedy){var x=0,y=0,path=[[0,0]],t=0,n=0;while(!t&&n<80){var r=move(x,y,greedy);x=r[0];y=r[1];t=r[2];path.push([x,y]);n++;}return{path:path,t:t,n:n};}
  function init(){Q=[];for(var i=0;i<N*N;i++)Q.push([0,0,0,0]);ep=0;msg='The agent has not played yet.';anim=null;refill();say();}
  function say(){document.getElementById('rl-status').innerHTML='Episodes played: <b>'+ep+'</b>.<br>'+msg;}
  function outcome(e,greedy){return(greedy?'Following what it has learned, the agent ':'Exploring, the agent ')+(e.t===1?'reached the reward in '+e.n+' moves.':(e.t===-1?'fell into a pit after '+e.n+' moves.':'wandered for '+e.n+' moves without finishing.'));}
  function play(greedy){var e=episode(greedy);if(!greedy)ep++;msg=outcome(e,greedy);refill();anim={path:e.path,u:RM?e.path.length:0};say();}
  document.getElementById('rl-one').addEventListener('click',function(){play(false);});
  document.getElementById('rl-many').addEventListener('click',function(){var e;for(var k=0;k<200;k++)e=episode(false);ep+=200;msg=outcome(e,false);anim=null;refill();say();});
  document.getElementById('rl-show').addEventListener('click',function(){play(true);});
  document.getElementById('rl-reset').addEventListener('click',init);
  function at(c,lift){var w=surf.world(c[0]-2.5,c[1]-2.5,(V(c[0],c[1])+1)/2);return[w[0],w[1],w[2]+lift];}
  scene=makeScene(cv,{yaw:-0.6,pitch:0.62,spin:true,cz:0.7,live:function(){return !!anim;},draw:function(s,t,dt){
    var ctx=s.ctx,i,p;floorFrame(s,surf.ext);surf.draw(s,rp);
    var path=anim?anim.path:[[0,0]],upto=anim?Math.min(path.length-1,Math.floor(anim.u)):0;
    if(anim){anim.u+=dt/0.09;if(anim.u>=path.length+6)anim=null;}
    ctx.strokeStyle='rgba(246,220,107,0.9)';ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
    for(i=0;i<=upto;i++){p=at(path[i],0.05);p=s.project(p[0],p[1],p[2]);if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);}ctx.stroke();
    p=at(path[upto],0.1);p=s.project(p[0],p[1],p[2]);ctx.beginPath();ctx.arc(p[0],p[1],Math.max(5,s.sc*0.06*p[3]),0,6.283);ctx.fillStyle=C.yellow;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#3a3208';ctx.stroke();
    p=at([5,5],0.3);label(s,p,'reward',C.yellow);p=at([0,0],0.32);if(upto>0||!anim)label(s,[p[0]-0.1,p[1]-0.1,p[2]],'start',C.text);
  }});
  init();
})();
