
/* ---------- attention: word space and attention (hand-placed, illustrative) ---------- */
(function(){
  var cv=document.getElementById('cv-attn');if(!cv)return;
  var WD=[['cat',-1.2,-0.7,0.3,0],['dog',-0.9,-1.05,0.55,0],['horse',-1.5,-0.35,0.7,0],['lion',-0.75,-0.4,0.95,0],
   ['apple',1.1,-0.9,0.25,1],['bread',1.45,-0.4,0.5,1],['cheese',0.9,-0.45,0.75,1],['pizza',1.5,-1.05,0.85,1],
   ['Paris',0.8,1.0,1.2,2],['Tokyo',1.35,0.7,1.5,2],['Atlanta',0.45,1.35,1.5,2],['London',1.2,1.35,1.0,2],
   ['man',-1.5,0.5,1.5,3],['woman',-1.5,0.5,0.85,3],['king',-0.65,1.15,1.7,3],['queen',-0.65,1.15,1.05,3]];
  var COL=[C.blue,C.brown,C.green,C.yellow];
  var SEN={s1:[['The','dog','chased','the','ball','until','it','got','tired'],[2,62,5,2,14,2,0,3,10]],s2:[['The','dog','chased','the','ball','until','it','rolled','away'],[2,15,4,2,60,2,0,11,4]]};
  var NOTE={space:'Animals, foods, cities and people each form their own neighborhood.',king:'The arrow from man to woman matches the arrow from king to queen. The same direction means the same change in meaning.',
    s1:'Dogs get tired and balls do not, so “it” puts most of its attention on “dog”.',s2:'Balls roll away and dogs do not, so the same word now attends mostly to “ball”.'};
  var mode='space',scene,note=document.getElementById('attn-note'),btns=document.querySelectorAll('[data-av]');
  function set(m){mode=m;btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.av===m?'true':'false');});note.textContent=NOTE[m];if(scene){scene.cz=(m==='space'||m==='king')?0.8:0.55;scene.dirty=true;}}
  btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.av);});});
  function arrow(s,a,b){line(s,a,b,C.yellow,2.5);var p=s.project(b[0],b[1],b[2]);s.ctx.beginPath();s.ctx.arc(p[0],p[1],4,0,6.283);s.ctx.fillStyle=C.yellow;s.ctx.fill();}
  scene=makeScene(cv,{yaw:0.5,pitch:0.42,spin:true,sway:true,cz:0.8,scale:function(s){return(mode==='space'||mode==='king')?Math.min(s.w,s.h*1.1)*0.165:Math.min(s.w/4.9,s.h/2.6);},draw:function(s){
    var ctx=s.ctx,small=s.w<700;
    if(mode==='space'||mode==='king'){floorFrame(s,1.8);
      WD.forEach(function(w){var dim=mode==='king'&&w[4]!==3;ctx.globalAlpha=dim?0.3:1;line(s,[w[1],w[2],0],[w[1],w[2],w[3]],'rgba(155,166,179,0.35)',1);
        var p=s.project(w[1],w[2],w[3]);ctx.beginPath();ctx.arc(p[0],p[1],4.5*p[3],0,6.283);ctx.fillStyle=COL[w[4]];ctx.fill();
        ctx.font=(small?'italic 14px ':'italic 17px ')+'"STIX Two Text", Georgia, serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=C.text;ctx.fillText(w[0],p[0]+8,p[1]-2);ctx.globalAlpha=1;});
      if(mode==='king'){arrow(s,[-1.5,0.5,1.5],[-1.5,0.5,0.85]);arrow(s,[-0.65,1.15,1.7],[-0.65,1.15,1.05]);}
    }else{var S=SEN[mode],n=S[0].length,k,ye=rgb(C.yellow);
      line(s,[-2.2,0,0],[2.2,0,0],'rgba(155,166,179,0.4)',1);
      for(k=0;k<n;k++){var a=S[1][k]/100;if(!a)continue;var x0=(6-4)*0.5,x1=(k-4)*0.5,h=0.45+0.17*Math.abs(k-6);
        ctx.strokeStyle='rgba('+ye[0]+','+ye[1]+','+ye[2]+','+(0.25+0.75*a/0.62).toFixed(3)+')';ctx.lineWidth=1+11*a;ctx.beginPath();
        for(var q=0;q<=20;q++){var u=q/20,p=s.project(x0+(x1-x0)*u,0,h*Math.sin(Math.PI*u));if(q)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);}ctx.stroke();
        if(a>=0.1)label(s,[(x0+x1)/2,0,h+0.16],S[1][k]+'%',C.yellow);}
      var base=0,ps=[];for(k=0;k<n;k++){var pp=s.project((k-4)*0.5,0,0);ps.push(pp);if(pp[1]>base)base=pp[1];ctx.beginPath();ctx.arc(pp[0],pp[1],k===6?5:3.5,0,6.283);ctx.fillStyle=k===6?C.yellow:C.blue;ctx.fill();}
      ctx.font=(small?'italic 14px ':'italic 18px ')+'"STIX Two Text", Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
      for(k=0;k<n;k++){ctx.fillStyle=k===6?C.yellow:C.text;ctx.fillText(S[0][k],ps[k][0],base+(small?(k%2?36:18):22));}
    }
  }});
  set('space');
})();
