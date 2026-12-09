
/* ---------- neuron: a network running forward passes ---------- */
(function(){
  var cv=document.getElementById('cv-net');if(!cv)return;
  var sizes=[5,8,8,4],xs=[-3,-1,1,3],seed=11;
  function rnd(){seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  var nodes=sizes.map(function(n,l){var r=0.3+0.07*n,off=l*0.55;var a=[];for(var i=0;i<n;i++){var th=off+i/n*Math.PI*2;a.push({x:xs[l],y:r*Math.cos(th),z:1.9*r*Math.sin(th),l:l,i:i});}return a;});
  var W=[];for(var l=0;l<3;l++){var m=[];for(var j=0;j<sizes[l+1];j++){var row=[];for(var i=0;i<sizes[l];i++)row.push((rnd()*2-1)*1.6);m.push(row);}W.push(m);}
  var act=[];
  function pass(r){act=[[]];for(var i=0;i<sizes[0];i++)act[0].push(r()<0.45?r()*0.2:0.6+r()*0.4);
    for(var l=0;l<3;l++){act.push(W[l].map(function(row){var z=0;for(var i=0;i<row.length;i++)z+=row[i]*act[l][i];return sig(z*1.5-0.2);}));}}
  pass(rnd);
  var T=3.8,SPAN=5.4,cyc=-1,flat=[];nodes.forEach(function(a){a.forEach(function(n){flat.push(n);});});
  makeScene(cv,{yaw:0.42,pitch:0.3,spin:true,sway:true,scale:function(s){return Math.min(s.w*0.14,s.h*0.3);},live:function(){return !RM;},draw:function(s,t){
    var ctx=s.ctx,c=Math.floor(t/T);if(!RM&&c!==cyc){if(cyc!==-1)pass(Math.random);cyc=c;}
    var ph=RM?4:(t%T)/T*SPAN,fade=RM?1:clamp((SPAN-ph)/0.5,0,1);
    function lit(l){return(l===0?clamp(ph/0.3,0,1):clamp((ph-(l-0.2))/0.3,0,1))*fade;}
    flat.forEach(function(n){n.p=s.project(n.x,n.y,n.z);});
    var bl=rgb(C.blue),bw=rgb(C.brown),l,i,j;
    for(l=0;l<3;l++){var L=lit(l),q=(ph-(l+0.3))/0.7;
      for(j=0;j<sizes[l+1];j++)for(i=0;i<sizes[l];i++){var w=W[l][j][i],aw=Math.abs(w)/1.6,A=nodes[l][i],B=nodes[l+1][j],col=w>0?bl:bw;
        var al=0.06+0.15*aw+0.5*aw*act[l][i]*L;
        ctx.strokeStyle='rgba('+col[0]+','+col[1]+','+col[2]+','+al.toFixed(3)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(A.p[0],A.p[1]);ctx.lineTo(B.p[0],B.p[1]);ctx.stroke();
        if(!RM&&q>0&&q<1&&aw*act[l][i]>0.5){ctx.fillStyle='rgba('+col[0]+','+col[1]+','+col[2]+',0.95)';ctx.beginPath();ctx.arc(A.p[0]+(B.p[0]-A.p[0])*q,A.p[1]+(B.p[1]-A.p[1])*q,2.2,0,6.283);ctx.fill();}
      }}
    var order=flat.slice().sort(function(a,b){return b.p[2]-a.p[2];}),ye=rgb(C.yellow);
    order.forEach(function(n){var a=act[n.l][n.i]*lit(n.l),r=Math.max(4,s.sc*0.085*n.p[3]);
      ctx.beginPath();ctx.arc(n.p[0],n.p[1],r,0,6.283);ctx.fillStyle=C.bg;ctx.fill();
      ctx.fillStyle='rgba('+ye[0]+','+ye[1]+','+ye[2]+','+a.toFixed(3)+')';ctx.fill();
      ctx.lineWidth=1.4;ctx.strokeStyle='rgba(233,230,221,'+(0.5+0.5*a).toFixed(3)+')';ctx.stroke();});
    label(s,[xs[0],0,-1.7],'inputs',C.muted);label(s,[xs[3],0,-1.55],'outputs',C.muted);
  }});
})();
