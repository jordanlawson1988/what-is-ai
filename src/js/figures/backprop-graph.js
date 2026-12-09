
/* ---------- backprop 201: a computational graph, stepped by hand ---------- */
(function(){
  var cv=document.getElementById('cv-graph');if(!cv)return;
  var N={x:[-2.4,1.15,'x','2','12',0,8],w:[-2.4,-0.15,'w','3','8',0,8],m:[-1.2,0.5,'\u00d7','6','4',1,7],b:[-1.2,-1.05,'b','1','4',0,7],z:[0,-0.25,'+','7','4',2,6],y:[0,-1.6,'y','5','',0,99],d:[1.2,-0.9,'\u2212','2','4',3,5],L:[2.4,-0.9,'x\u00b2','4','1',4,5]};
  var E=[['x','m'],['w','m'],['m','z'],['b','z'],['z','d'],['y','d'],['d','L']];
  var MSG=['Start with the numbers. The input is 2, the weight is 3, the bias is 1 and the right answer is 5.','Multiply the weight by the input: 3 \u00d7 2 = 6.','Add the bias: 6 + 1 = 7. That is the network’s answer.','Compare it with the right answer: 7 \u2212 5 = 2. The network is off by 2.','Square the error. The loss is 4, and the forward pass is done.',
    'Now go backward from the loss. Squaring multiplies by twice the value, so the error gets a gradient of 2 \u00d7 2 = 4.','Subtraction passes the gradient straight back, so the answer also gets 4.','Addition passes it to both of its inputs. The product gets 4 and the bias gets 4.','Multiplication hands each input the gradient times its partner. The weight gets 4 \u00d7 2 = 8, and the input gets 4 \u00d7 3 = 12.',
    'Step downhill with a step size of 0.05. The weight goes from 3 to 2.6 and the bias from 1 to 0.8. Run it forward again and the answer is 6, so the loss has fallen from 4 to 1.'];
  var st=0,scene;function say(){document.getElementById('gp-status').innerHTML='Step <b>'+(st+1)+'</b> of '+MSG.length+'. '+MSG[st];document.getElementById('gp-next').disabled=st>=MSG.length-1;if(scene)scene.dirty=true;}
  document.getElementById('gp-next').addEventListener('click',function(){if(st<MSG.length-1){st++;say();}});
  document.getElementById('gp-reset').addEventListener('click',function(){st=0;say();});
  scene=makeScene(cv,{yaw:0.18,pitch:0.2,spin:true,sway:true,cz:-0.25,scale:function(s){return Math.min(s.w/6.3,s.h/4.2);},draw:function(s){
    var ctx=s.ctx,k,P={};for(k in N)P[k]=s.project(N[k][0],0,N[k][1]);
    E.forEach(function(e){var back=st>=N[e[0]][6]&&N[e[0]][4];ctx.strokeStyle=back?C.red:'rgba(155,166,179,0.6)';ctx.lineWidth=back?2.5:1.3;ctx.beginPath();ctx.moveTo(P[e[0]][0],P[e[0]][1]);ctx.lineTo(P[e[1]][0],P[e[1]][1]);ctx.stroke();});
    var big=s.w>700,r=big?22:15;
    for(k in N){var n=N[k],p=P[k],on=st>=n[5];ctx.beginPath();ctx.arc(p[0],p[1],r,0,6.283);ctx.fillStyle=C.bg;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=on?C.text:'rgba(155,166,179,0.5)';ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=(big?'italic 19px ':'italic 15px ')+'"STIX Two Text", Georgia, serif';ctx.fillStyle=C.text;ctx.fillText(n[2],p[0],p[1]);
      ctx.font=(big?'600 17px ':'600 14px ')+'"IBM Plex Sans", system-ui, sans-serif';
      if(on){ctx.fillStyle=C.yellow;ctx.fillText(st>=9&&k==='w'?'2.6':(st>=9&&k==='b'?'0.8':n[3]),p[0],p[1]-r-11);}
      if(st>=n[6]&&n[4]){ctx.fillStyle=C.red;ctx.fillText(n[4],p[0],p[1]+r+12);}}
    label(s,[2.4,0,-0.05],'loss',C.red);
  }});
  say();
})();
