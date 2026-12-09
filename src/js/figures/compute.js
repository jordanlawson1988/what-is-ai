
/* ---------- compute: compute, on a log scale ---------- */
(function(){
  var cv=document.getElementById('cv-compute');if(!cv)return;
  var U=0.42,boxes=[{x:-0.85,y:0,z:0,w:0.9,d:0.9,h:Math.log(7)/Math.LN10*U,rgb:rgb(C.deep)},{x:0.85,y:0,z:0,w:0.9,d:0.9,h:Math.log(300000)/Math.LN10*U,rgb:rgb(C.yellow)}];
  makeScene(cv,{yaw:0.35,pitch:0.34,spin:true,sway:true,cz:1.15,scale:function(s){return Math.min(s.w/4.6,s.h/3.5)/1.1;},draw:function(s){
    var ctx=s.ctx,k;
    for(k=0;k<=6;k++){line(s,[-1.7,0.6,k*U],[1.7,0.6,k*U],'rgba(155,166,179,'+(k?0.22:0.5)+')',1);}
    drawBoxes(s,boxes);
    [[1,'10\u00d7'],[3,'1,000\u00d7'],[5,'100,000\u00d7']].forEach(function(q){label(s,[-1.95,0.6,q[0]*U],q[1],C.muted);});
    label(s,[boxes[0].x,0,boxes[0].h+0.22],'7\u00d7',C.text);label(s,[boxes[1].x,0,boxes[1].h+0.22],'300,000\u00d7',C.yellow);
    label(s,[boxes[0].x,-0.75,-0.2],'Moore’s law pace',C.text);label(s,[boxes[1].x,-0.75,-0.2],'AI training runs',C.text);
  }});
})();
