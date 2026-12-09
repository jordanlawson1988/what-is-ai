
/* ---------- training 201: softmax with temperature ---------- */
(function(){
  var cv=document.getElementById('cv-temp');if(!cv)return;
  var W=['pizza','dinner','ice','a','drinks','tacos'],Zs=[2.6,2.1,1.3,1.0,0.6,0.2],sl=document.getElementById('temp-t'),P=[],scene,bl=rgb(C.blue),ye=rgb(C.yellow);
  function calc(){var T=+sl.value,e=Zs.map(function(z){return Math.exp(z/T);}),t=0;e.forEach(function(v){t+=v;});P=e.map(function(v){return v/t;});
    document.getElementById('temp-t-o').textContent=T.toFixed(2);document.getElementById('temp-status').textContent=T<0.5?'Low temperature. The top word takes almost every draw, so the writing is predictable and repeatable.':(T>1.4?'High temperature. Unlikely words get real chances, so the writing is more varied and more error-prone.':'Around 1 the model samples from the probabilities it learned in training.');if(scene)scene.dirty=true;}
  sl.addEventListener('input',calc);
  scene=makeScene(cv,{yaw:0.35,pitch:0.36,spin:true,sway:true,cz:0.6,scale:function(s){return Math.min(s.w/4.6,s.h/3);},draw:function(s){
    var ctx=s.ctx,boxes=[],k;for(k=0;k<=4;k++)line(s,[-1.8,0.4,k*0.4],[1.8,0.4,k*0.4],'rgba(155,166,179,'+(k?0.2:0.5)+')',1);
    for(k=0;k<6;k++)boxes.push({x:(k-2.5)*0.6,y:0,z:0,w:0.38,d:0.38,h:Math.max(0.01,P[k]*1.6),rgb:k===0?ye:bl});drawBoxes(s,boxes);
    ctx.font='italic 15px "STIX Two Text", Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
    for(k=0;k<6;k++){var p=s.project((k-2.5)*0.6,-0.5,0);ctx.fillStyle=C.text;ctx.fillText(W[k],p[0],p[1]+(k%2?15:0));p=s.project((k-2.5)*0.6,0,P[k]*1.6+0.16);ctx.fillStyle=k===0?C.yellow:C.muted;ctx.fillText(Math.round(P[k]*100)+'%',p[0],p[1]);}
  }});
  calc();
})();
