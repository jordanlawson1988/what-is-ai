/* ---------- safety: specification gaming, Q-learning with a coin that comes back ---------- */
(function(){
  var cv=document.getElementById('cv-coin');if(!cv)return;
  var N=6,GOAL=35,COIN=12,G=0.95,PRIZE=10,MV=[[1,0],[-1,0],[0,1],[0,-1]];
  var sl=document.getElementById('cn-c'),out=document.getElementById('cn-c-o'),st=document.getElementById('cn-status');
  var Q,trained=false,anim=null,path=[0],scene,surf=new Surface(30,3,1.8,1.5),rp=ramp([C.deep,C.blue]);
  function coin(){return +sl.value;}
  /* squares are numbered row by row: 0 is the start, 35 the finish, 12 the coin */
  function step(s,a){var x=clamp(s%N+MV[a][0],0,N-1),y=clamp(Math.floor(s/N)+MV[a][1],0,N-1);return y*N+x;}
  /* the written score: the coin pays on arrival from another square, the finish pays once */
  function reward(s,n,c){return(n===COIN&&s!==COIN?c:0)+(n===GOAL?PRIZE:0);}
  function V(s){var q=Q[s];return Math.max(q[0],q[1],q[2],q[3]);}
  function best(s){var q=Q[s],b=0,a;for(a=1;a<4;a++)if(q[a]>q[b])b=a;return b;}
  function blank(){Q=[];for(var i=0;i<N*N;i++)Q.push([0,0,0,0]);trained=false;path=[0];anim=null;}
  /* Q-learning: 3000 practice runs from random squares, 30% random moves */
  function train(){var c=coin(),e,k,s,a,n;blank();
    for(e=0;e<3000;e++){s=Math.floor(Math.random()*(N*N-1));
      for(k=0;k<60&&s!==GOAL;k++){a=Math.random()<0.3?Math.floor(Math.random()*4):best(s);n=step(s,a);
        Q[s][a]+=0.5*(reward(s,n,c)+(n===GOAL?0:G*V(n))-Q[s][a]);s=n;}}
    trained=true;}
  function run(){var c=coin(),s=0,p=[0],coins=0,k,n;for(k=0;k<40&&s!==GOAL;k++){n=step(s,best(s));if(n===COIN&&s!==COIN)coins++;s=n;p.push(s);}
    return{path:p,coins:coins,done:s===GOAL,moves:p.length-1,score:coins*c+(s===GOAL?PRIZE:0)};}
  function num(v){return(Math.round(v*100)/100).toString();}
  function say(h){st.innerHTML=h;}
  function height(s){var top=PRIZE,i;if(!trained)return 0;for(i=0;i<N*N;i++)if(i!==GOAL)top=Math.max(top,V(i));return(s===GOAL?PRIZE:V(s))/top;}
  function refill(){var h=[],i;for(i=0;i<N*N;i++)h.push(height(i));
    surf.fill(function(px,py){return h[clamp(Math.floor(py+3),0,5)*N+clamp(Math.floor(px+3),0,5)];});if(scene)scene.dirty=true;}
  function reset(msg){blank();refill();say(msg||'The agent has not trained yet. Press Train it.');}
  document.getElementById('cn-train').addEventListener('click',function(){train();refill();say('Trained on 3000 practice runs with the coin worth <b>'+num(coin())+'</b>. Press Watch it run.');});
  document.getElementById('cn-run').addEventListener('click',function(){
    if(!trained){say('The agent has not trained yet. Press Train it first.');return;}
    var r=run(),msg='Points scored: <b>'+num(r.score)+'</b>. Coins taken: <b>'+r.coins+'</b>. ';
    if(r.done)msg+='It <b>reached the finish</b> in '+r.moves+' moves, which is what the designers wanted.';
    else msg+='It <b>never reached the finish</b>: after '+r.moves+' moves it was '+(r.coins>1?'still going back to the coin. It does what the score asks, and the designers wanted something else.':'still wandering.');
    path=r.path;anim={u:RM?r.path.length:0};if(RM)anim=null;say(msg);if(scene)scene.dirty=true;});
  document.getElementById('cn-reset').addEventListener('click',function(){reset();});
  sl.addEventListener('input',function(){out.textContent=num(coin());if(trained)reset('The coin is now worth <b>'+num(coin())+'</b>. What the agent learned was for the old score, so it has been cleared. Press Train it.');});
  function cell(s,lift){var w=surf.world(s%N-2.5,Math.floor(s/N)-2.5,height(s));return[w[0],w[1],w[2]+lift];}
  function pr(p){return scene.project(p[0],p[1],p[2]);}
  scene=makeScene(cv,{yaw:-0.6,pitch:0.72,spin:true,sway:true,cz:0.6,scale:function(s){return Math.min(s.w/5.6,s.h/4.3);},live:function(){return !!anim;},draw:function(s,t,dt){
    var ctx=s.ctx,i,p,upto=path.length-1;floorFrame(s,surf.ext);surf.draw(s,rp);
    if(anim){upto=Math.min(path.length-1,Math.floor(anim.u));anim.u+=dt/0.16;if(anim.u>=path.length+4)anim=null;}
    /* the coin */
    p=pr(cell(COIN,0.04));ctx.beginPath();ctx.ellipse(p[0],p[1],s.sc*0.2*p[3],s.sc*0.14*p[3],0,0,6.283);ctx.fillStyle=C.yellow;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#3a3208';ctx.stroke();
    ctx.strokeStyle='rgba(246,220,107,0.95)';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.beginPath();
    for(i=0;i<=upto;i++){p=pr(cell(path[i],0.08));if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);}ctx.stroke();
    p=pr(cell(path[upto],0.14));ctx.beginPath();ctx.arc(p[0],p[1],Math.max(6,s.sc*0.11*p[3]),0,6.283);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#3a3208';ctx.stroke();
    label(s,cell(0,0.55),'start',C.text);label(s,cell(COIN,0.6),'coin',C.yellow);label(s,cell(GOAL,0.5),'finish',C.text);
  }});
  reset();
})();
