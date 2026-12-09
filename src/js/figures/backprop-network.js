
/* ---------- backprop: backpropagation on a tiny real network ---------- */
(function(){
  var cv=document.getElementById('cv-bp');if(!cv)return;
  var sizes=[2,3,3,1],xs=[-1.9,-0.63,0.63,1.9],X=[[0,0],[0,1],[1,0],[1,1]],Y=[0,1,1,0],W,B,stepN,ex,anim=null,scene,seed;
  function rnd(){seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  var nodes=sizes.map(function(n,l){var a=[];for(var i=0;i<n;i++){var th=i/n*6.283+1.571,r=n===1?0:0.3*n;a.push({x:xs[l],y:r*Math.cos(th)*0.8,z:r*Math.sin(th)});}return a;});
  function init(){seed=3;W=[];B=[];for(var l=0;l<3;l++){W.push([]);B.push([]);for(var j=0;j<sizes[l+1];j++){var row=[];for(var i=0;i<sizes[l];i++)row.push((rnd()*2-1)*1.3);W[l].push(row);B[l].push((rnd()*2-1)*0.4);}}stepN=0;ex=1;anim=null;}
  function fwd(x){var a=[x];for(var l=0;l<3;l++){a.push(W[l].map(function(row,j){var z=B[l][j];for(var i=0;i<row.length;i++)z+=row[i]*a[l][i];return l===2?sig(z):Math.tanh(z);}));}return a;}
  function grads(x,y){var a=fwd(x),d=[],g=[],l;d[2]=[(a[3][0]-y)*a[3][0]*(1-a[3][0])];
    for(l=1;l>=0;l--){d[l]=a[l+1].map(function(v,j){var t=0;for(var k=0;k<d[l+1].length;k++)t+=W[l+1][k][j]*d[l+1][k];return t*(1-v*v);});}
    for(l=0;l<3;l++)g[l]=d[l].map(function(dj){return a[l].map(function(ai){return dj*ai;});});return{a:a,d:d,g:g,y:y};}
  function apply(G,lr){for(var l=0;l<3;l++)for(var j=0;j<W[l].length;j++){B[l][j]-=lr*G.d[l][j];for(var i=0;i<W[l][j].length;i++)W[l][j][i]-=lr*G.g[l][j][i];}}
  function say(){var o=X.map(function(x){return fwd(x)[3][0];}),e=0;o.forEach(function(v,k){e+=(v-Y[k])*(v-Y[k]);});
    document.getElementById('bp-status').innerHTML='Step <b>'+stepN+'</b>. Error <b>'+(e/4).toFixed(3)+'</b>.<br>Answers for inputs 00, 01, 10, 11: <b>'+o.map(function(v){return v.toFixed(2);}).join(', ')+'</b>. Wanted: 0, 1, 1, 0.';if(scene)scene.dirty=true;}
  document.getElementById('bp-slow').addEventListener('click',function(){if(anim)return;anim={G:grads(X[ex],Y[ex]),u:RM?1.999:0};});
  document.getElementById('bp-fast').addEventListener('click',function(){anim=null;for(var n=0;n<50;n++)for(var k=0;k<4;k++)apply(grads(X[k],Y[k]),0.7);stepN+=50;say();});
  document.getElementById('bp-reset').addEventListener('click',function(){init();say();});
  init();
  scene=makeScene(cv,{yaw:0.35,pitch:0.28,spin:true,sway:true,scale:function(s){return Math.min(s.w/5.6,s.h/3.2);},live:function(){return !!anim;},draw:function(s,t,dt){
    var ctx=s.ctx,G=anim?anim.G:null,u=anim?anim.u:0,l,i,j,bl=rgb(C.blue),bw=rgb(C.brown),ye=rgb(C.yellow),rd=rgb(C.red);
    if(anim){anim.u+=dt/1.3;if(anim.u>=2.25){apply(G,0.7);stepN++;ex=(ex+1)%4;anim=null;say();G=null;}}
    var f=G?Math.min(1,u)*3.6:0,bk=G?clamp(u-1,0,1)*3.4:0,gm=1e-9;
    if(G)G.g.forEach(function(m){m.forEach(function(r){r.forEach(function(v){gm=Math.max(gm,Math.abs(v));});});});
    nodes.forEach(function(a){a.forEach(function(n){n.p=s.project(n.x,n.y,n.z);});});
    for(l=0;l<3;l++)for(j=0;j<sizes[l+1];j++)for(i=0;i<sizes[l];i++){var w=W[l][j][i],A=nodes[l][i],Bn=nodes[l+1][j],c=w>0?bl:bw;
      ctx.strokeStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(0.18+0.6*Math.min(1,Math.abs(w)/3)).toFixed(3)+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(A.p[0],A.p[1]);ctx.lineTo(Bn.p[0],Bn.p[1]);ctx.stroke();
      if(G&&bk>(2-l)+0.2){var gw=Math.abs(G.g[l][j][i])/gm;ctx.strokeStyle='rgba('+rd[0]+','+rd[1]+','+rd[2]+','+(0.25+0.7*gw).toFixed(3)+')';ctx.lineWidth=1+7*gw;ctx.beginPath();ctx.moveTo(A.p[0],A.p[1]);ctx.lineTo(Bn.p[0],Bn.p[1]);ctx.stroke();}}
    for(l=0;l<4;l++)nodes[l].forEach(function(n,k){var r=Math.max(6,s.sc*0.11*n.p[3]),a=G?Math.min(1,Math.abs(G.a[l][k]))*clamp(f-l+0.4,0,1):0;
      ctx.beginPath();ctx.arc(n.p[0],n.p[1],r,0,6.283);ctx.fillStyle=C.bg;ctx.fill();ctx.fillStyle='rgba('+ye[0]+','+ye[1]+','+ye[2]+','+a.toFixed(3)+')';ctx.fill();
      var red=G&&l>0&&bk>(3-l)-0.1;ctx.lineWidth=red?3:1.5;ctx.strokeStyle=red?C.red:'rgba(233,230,221,0.75)';ctx.stroke();});
    var x=G?X[ex]:null;
    if(x){label(s,[xs[0]-0.55,nodes[0][0].y,nodes[0][0].z],'in '+x[0],C.text);label(s,[xs[0]-0.55,nodes[0][1].y,nodes[0][1].z],'in '+x[1],C.text);
      if(f>=3)label(s,[xs[3],0,0.62],'answer '+G.a[3][0].toFixed(2),C.yellow);if(f>=3)label(s,[xs[3],0,-0.62],'wanted '+G.y,C.red);}
    else{label(s,[xs[0],0,-1.25],'inputs',C.muted);label(s,[xs[3],0,-0.6],'answer',C.muted);}
  }});
  say();
})();
