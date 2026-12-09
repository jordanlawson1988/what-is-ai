
/* ---------- interp: the toy model of superposition, trained live ---------- */
(function(){
  var cv=document.getElementById('cv-sup');if(!cv)return;
  var n=5,m=3,W,b,steps,scene,sl=document.getElementById('sup-s'),COL=[C.blue,C.yellow,C.green,C.red,C.brown],IMP=[1,0.7,0.49,0.343,0.2401];
  function init(){W=[];for(var k=0;k<m;k++){W.push([]);for(var i=0;i<n;i++)W[k].push((Math.random()*2-1)*0.4);}b=[0,0,0,0,0];steps=0;say();}
  function train(T){var S=+sl.value,lr=0.1,B=48;for(var t=0;t<T;t++){var gW=[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],gb=[0,0,0,0,0];
      for(var q=0;q<B;q++){var x=[],h=[0,0,0],dy=[],i,k;for(i=0;i<n;i++)x.push(Math.random()>S?Math.random():0);
        for(k=0;k<m;k++)for(i=0;i<n;i++)h[k]+=W[k][i]*x[i];
        for(i=0;i<n;i++){var y=b[i];for(k=0;k<m;k++)y+=W[k][i]*h[k];dy.push(y>0?2*IMP[i]*(y-x[i]):0);gb[i]+=dy[i];}
        for(k=0;k<m;k++){var wd=0;for(i=0;i<n;i++)wd+=W[k][i]*dy[i];for(i=0;i<n;i++)gW[k][i]+=h[k]*dy[i]+wd*x[i];}}
      for(var k2=0;k2<m;k2++)for(var i2=0;i2<n;i2++)W[k2][i2]-=lr*gW[k2][i2]/B;for(var i3=0;i3<n;i3++)b[i3]-=lr*gb[i3]/B;}
    steps+=T;say();}
  function norm(i){return Math.sqrt(W[0][i]*W[0][i]+W[1][i]*W[1][i]+W[2][i]*W[2][i]);}
  function say(){var kept=0;for(var i=0;i<n;i++)if(norm(i)>0.5)kept++;document.getElementById('sup-status').innerHTML='Training steps: <b>'+steps+'</b>. Features the network has kept: <b>'+kept+' of 5</b>, in 3 dimensions.'+(steps?(kept>3?' More features than dimensions. That is superposition.':' It kept the most important features and dropped the rest.'):'');if(scene)scene.dirty=true;}
  document.getElementById('sup-train').addEventListener('click',function(){train(3000);});document.getElementById('sup-reset').addEventListener('click',init);
  sl.addEventListener('input',function(){document.getElementById('sup-s-o').textContent=(+sl.value).toFixed(2);});
  scene=makeScene(cv,{yaw:0.6,pitch:0.45,spin:true,cz:0,scale:function(s){return Math.min(s.w,s.h)/3.4;},draw:function(s){var ctx=s.ctx,i;
    line(s,[-1.2,0,0],[1.2,0,0],'rgba(155,166,179,0.3)',1);line(s,[0,-1.2,0],[0,1.2,0],'rgba(155,166,179,0.3)',1);line(s,[0,0,-1.2],[0,0,1.2],'rgba(155,166,179,0.3)',1);
    for(i=0;i<n;i++){var p=s.project(W[0][i],W[1][i],W[2][i]);line(s,[0,0,0],[W[0][i],W[1][i],W[2][i]],COL[i],3);ctx.beginPath();ctx.arc(p[0],p[1],8,0,6.283);ctx.fillStyle=COL[i];ctx.fill();ctx.fillStyle=C.bg;ctx.font='600 11px "IBM Plex Sans", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i+1,p[0],p[1]+0.5);}}});
  init();
})();
