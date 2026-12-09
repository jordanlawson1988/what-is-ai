
/* ---------- training 301: the Chinchilla law, loss over parameters and data ---------- */
(function(){
  var cv=document.getElementById('cv-chin');if(!cv)return;
  function L(n,d){return 1.8172+482.01/Math.pow(10,0.3478*n)+2085.43/Math.pow(10,0.3658*d);}
  var LO=1.88,HI=3.7,surf=new Surface(26,3,1.8,1.5),rp=ramp([C.deep,C.blue,'#8fb3a6',C.brown]),sl=document.getElementById('chin-c'),pts=[],best=null,scene;
  surf.fill(function(x,y){return(L(10+x*2/3,11+y*2/3)-LO)/(HI-LO);});
  function big(e){var v=Math.pow(10,e),u=[[1e12,'trillion'],[1e9,'billion'],[1e6,'million']];for(var i=0;i<3;i++)if(v>=u[i][0]){var q=v/u[i][0];return(q>=100?Math.round(q):q.toFixed(q>=10?0:1))+' '+u[i][1];}return Math.round(v)+'';}
  function calc(){var c=+sl.value;pts=[];best=null;for(var n=8;n<=12.001;n+=0.05){var d=c-Math.log(6)/Math.LN10-n;if(d<9||d>13)continue;var l=L(n,d);pts.push([n,d,l]);if(!best||l<best[2])best=[n,d,l];}
    document.getElementById('chin-c-o').textContent='10^'+c.toFixed(1);
    document.getElementById('chin-status').innerHTML=best?'With 10<sup>'+c.toFixed(1)+'</sup> operations of compute, the formula\u2019s best split is a model of about <b>'+big(best[0])+'</b> parameters trained on <b>'+big(best[1])+'</b> tokens, about <b>'+Math.round(Math.pow(10,best[1]-best[0]))+'</b> tokens per parameter. Predicted loss: <b>'+best[2].toFixed(2)+'</b>.':'That budget falls outside the range drawn here.';if(scene)scene.dirty=true;}
  sl.addEventListener('input',calc);
  function W(q,lift){var w=surf.world((q[0]-10)*1.5,(q[1]-11)*1.5,(q[2]-LO)/(HI-LO));return[w[0],w[1],w[2]+lift];}
  scene=makeScene(cv,{yaw:0.9,pitch:0.6,spin:true,cz:0.55,draw:function(s){var ctx=s.ctx,p;floorFrame(s,surf.ext);surf.draw(s,rp);axes(s,surf,'bigger model \u2192','more data \u2192','loss',C.red);
    if(pts.length){ctx.strokeStyle=C.yellow;ctx.lineWidth=2.5;ctx.beginPath();pts.forEach(function(q,i){var w=W(q,0.04);p=s.project(w[0],w[1],w[2]);if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});ctx.stroke();
      var b=W(best,0.08);p=s.project(b[0],b[1],b[2]);ctx.beginPath();ctx.arc(p[0],p[1],6,0,6.283);ctx.fillStyle=C.yellow;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#3a3208';ctx.stroke();}
  }});
  calc();
})();
