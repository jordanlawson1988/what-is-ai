
/* ---------- reinforcement 201: an epsilon-greedy bandit ---------- */
(function(){
  var cv=document.getElementById('cv-bandit');if(!cv)return;
  var TRUE=[0.2,0.5,0.35,0.8,0.6],Q,Nc,tot,pulls,lastArm,show=false,scene,eps=document.getElementById('bd-eps');
  function init(){Q=[0,0,0,0,0];Nc=[0,0,0,0,0];tot=0;pulls=0;lastArm=-1;say();}
  function pull(){var a=0,k,best=-1;if(Math.random()<+eps.value)a=Math.floor(Math.random()*5);else for(k=0;k<5;k++){var v=Q[k]+Math.random()*1e-6;if(v>best){best=v;a=k;}}
    var r=Math.random()<TRUE[a]?1:0;Nc[a]++;Q[a]+=(r-Q[a])/Nc[a];tot+=r;pulls++;lastArm=a;}
  function say(){document.getElementById('bd-status').innerHTML='Pulls: <b>'+pulls+'</b>. Average reward so far: <b>'+(pulls?(tot/pulls).toFixed(2):'0.00')+'</b>. The best machine would average 0.80.<br>Pulls per machine, A to E: <b>'+Nc.join(', ')+'</b>.';if(scene)scene.dirty=true;}
  document.getElementById('bd-1').addEventListener('click',function(){pull();say();});
  document.getElementById('bd-100').addEventListener('click',function(){for(var k=0;k<100;k++)pull();say();});
  document.getElementById('bd-reset').addEventListener('click',init);
  var tb=document.getElementById('bd-true');tb.addEventListener('click',function(){show=!show;tb.setAttribute('aria-pressed',show?'true':'false');tb.textContent=show?'Hide the true odds':'Reveal the true odds';if(scene)scene.dirty=true;});
  eps.addEventListener('input',function(){document.getElementById('bd-eps-o').textContent=(+eps.value).toFixed(2);});
  var bl=rgb(C.blue),ye=rgb(C.yellow),bw=rgb(C.brown);
  scene=makeScene(cv,{yaw:0.4,pitch:0.42,spin:true,sway:true,cz:0.6,scale:function(s){return Math.min(s.w/4.8,s.h/3.2);},draw:function(s){
    var boxes=[],k,ctx=s.ctx;for(k=0;k<5;k++){boxes.push({x:(k-2)*0.62,y:-0.25,z:0,w:0.4,d:0.4,h:Math.max(0.015,Q[k]*1.6),rgb:k===lastArm?ye:bl});if(show)boxes.push({x:(k-2)*0.62,y:0.4,z:0,w:0.4,d:0.4,h:TRUE[k]*1.6,rgb:bw});}
    for(k=0;k<=4;k++)line(s,[-1.7,0.75,k*0.4],[1.7,0.75,k*0.4],'rgba(155,166,179,'+(k?0.2:0.5)+')',1);
    drawBoxes(s,boxes);ctx.font='italic 16px "STIX Two Text", Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
    for(k=0;k<5;k++){var p=s.project((k-2)*0.62,-0.75,0);ctx.fillStyle=k===lastArm?C.yellow:C.text;ctx.fillText('ABCDE'[k]+'  '+Q[k].toFixed(2),p[0],p[1]+(k%2?14:0));}
    label(s,[-1.95,0.75,1.6],'pays 100%',C.muted);if(show)label(s,[0,0.95,1.75],'true odds, in brown',C.brown);
  }});
  init();
})();
