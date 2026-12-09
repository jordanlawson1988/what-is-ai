
/* ---------- what-is-ai: overfitting, a real polynomial fit ---------- */
(function(){
  var cv=document.getElementById('cv-fit');if(!cv)return;
  var seed=5;function rnd(){seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  function gen(n,off){var a=[];for(var i=0;i<n;i++){var x=-1+2*(i+off)/n;a.push([x,Math.sin(3*x)+(rnd()-0.5)*0.7]);}return a;}
  var TR=gen(10,0.5),TE=gen(12,0.2);
  function fit(d){var m=d+1,M=[],i,j,k;for(i=0;i<m;i++){M.push([]);for(j=0;j<=m;j++)M[i].push(0);}
    TR.forEach(function(q){var pw=[1];for(i=1;i<m;i++)pw.push(pw[i-1]*q[0]);for(i=0;i<m;i++){for(j=0;j<m;j++)M[i][j]+=pw[i]*pw[j];M[i][m]+=pw[i]*q[1];}});
    for(i=0;i<m;i++)M[i][i]+=1e-7;
    for(i=0;i<m;i++){var pv=i;for(k=i+1;k<m;k++)if(Math.abs(M[k][i])>Math.abs(M[pv][i]))pv=k;var tmp=M[i];M[i]=M[pv];M[pv]=tmp;for(k=i+1;k<m;k++){var f=M[k][i]/M[i][i];for(j=i;j<=m;j++)M[k][j]-=f*M[i][j];}}
    var c=[];for(i=m-1;i>=0;i--){var t=M[i][m];for(j=i+1;j<m;j++)t-=M[i][j]*c[j];c[i]=t/M[i][i];}return c;}
  function ev(c,x){var y=0;for(var i=c.length-1;i>=0;i--)y=y*x+c[i];return y;}
  function mse(c,P){var t=0;P.forEach(function(q){var e=ev(c,q[0])-q[1];t+=e*e;});return t/P.length;}
  var F=[];for(var d=1;d<=9;d++){var c=fit(d);F.push({c:c,tr:mse(c,TR),te:mse(c,TE)});}
  var sl=document.getElementById('fit-d'),deg=3,scene,bl=rgb(C.blue),bw=rgb(C.brown);
  function say(){deg=+sl.value;document.getElementById('fit-d-o').textContent=deg;var f=F[deg-1];document.getElementById('fit-status').innerHTML='Error on the training dots: <b>'+f.tr.toFixed(3)+'</b>. Error on the unseen dots: <b>'+f.te.toFixed(3)+'</b>.'+(deg<=1?' Too stiff to follow the pattern. This is underfitting.':(f.te>F[2].te*1.6?' It has memorized its own dots and is getting worse on new ones. This is overfitting.':''));if(scene)scene.dirty=true;}
  sl.addEventListener('input',say);
  function Z(y){return 0.65+clamp(y,-1.6,2.2)*0.42;}
  scene=makeScene(cv,{yaw:0.32,pitch:0.34,spin:true,sway:true,cz:0.6,scale:function(s){return Math.min(s.w/4.5,s.h/3.3);},draw:function(s){
    var ctx=s.ctx,boxes=[],k,p;for(k=0;k<9;k++){var X=(k-4)*0.36,on=k===deg-1;boxes.push({x:X,y:0.35,z:0,w:0.2,d:0.2,h:Math.max(0.01,Math.min(1.5,Math.sqrt(F[k].tr)*1.5)),rgb:bl,on:on});boxes.push({x:X,y:0.85,z:0,w:0.2,d:0.2,h:Math.max(0.01,Math.min(1.5,Math.sqrt(F[k].te)*1.5)),rgb:bw,on:on});}
    line(s,[-1.7,-1,Z(0)],[1.7,-1,Z(0)],'rgba(155,166,179,0.35)',1);drawBoxes(s,boxes);
    ctx.strokeStyle=C.yellow;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.beginPath();for(k=0;k<=80;k++){var x=-1+k/40;p=s.project(x*1.6,-1,Z(ev(F[deg-1].c,x)));if(k)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);}ctx.stroke();
    [[TE,C.brown],[TR,C.blue]].forEach(function(g){g[0].forEach(function(q){p=s.project(q[0]*1.6,-1,Z(q[1]));ctx.beginPath();ctx.arc(p[0],p[1],4.2,0,6.283);ctx.fillStyle=g[1];ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#0b0e13';ctx.stroke();});});
    label(s,[-1.95,0.35,0.1],'training',C.blue);label(s,[-1.95,0.85,0.3],'unseen',C.brown);
  }});
  say();
})();
