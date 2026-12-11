
/* ---------- map: the whole build as a stack of layers ---------- */
(function(){
  var cv=document.getElementById('cv-stack');if(!cv)return;
  var L=[
   {k:'History',d:'eighty years of research',t:'Eighty years of research',x:'None of this is new. The first mathematical model of a neuron was published in 1943. The idea was dropped and revived twice before it worked.',ch:2,href:'#history',built:1},
   {k:'Neurons',d:'the building block',t:'Neurons, the building block',x:'A neuron is a tiny calculation that takes a few numbers in and gives one number out. A model is a huge number of them wired together in layers.',ch:1,href:'#neuron',built:1},
   {k:'Learning',d:'improving from mistakes',t:'Learning from mistakes',x:'The network measures how wrong its answer was and nudges every setting a little in the direction that makes it less wrong. The method is called gradient descent.',ch:3,href:'#descent',built:1},
   {k:'Backprop',d:'tracing the blame',t:'Backpropagation',x:'A model has billions of settings. Backpropagation works out how much each one contributed to a mistake, so every setting can be corrected at once.',ch:4,href:'#backprop',built:1},
   {k:'Prediction',d:'guess the next word',t:'Predicting the next word',x:'The training task. The network guesses what comes next in a piece of text, is scored on the guess, and adjusts. Chapter 10 does this with a tiny model you can train yourself.',ch:10,href:'#training',more:[['chapter 6, Tokenization','#tokens']],built:1},
   {k:'Attention',d:'reading whole passages',t:'Words as numbers, and attention',x:'Each word becomes a list of numbers, and attention lets every word in a passage draw on the others. This design, the Transformer, is what lets next-word training scale to an enormous amount of text on thousands of chips.',ch:7,href:'#attention',more:[['chapter 8, Attention heads','#heads'],['chapter 9, The Transformer','#transformer']],built:1},
   {k:'Feedback',d:'coaching by people',t:'Feedback from people',x:'The coaching phase. People rate the model’s answers, and it is adjusted toward the kind of answer that gets rated well. The method comes from reinforcement learning.',ch:11,href:'#reinforcement',built:1},
   {k:'Harness',d:'the model put to work',t:'Harness and skills',x:'What turns a model into a tool. The harness is the software around the model that hands it your files, runs the tools it asks for and checks the results. Skills are instructions it loads for a particular kind of job.',ch:12,href:'#harness',more:[['chapter 13, Retrieval','#retrieval']],built:1}
  ];
  var n=L.length,HW=1.5,HD=0.75,DZ=0.8,TOP=(n-1)*DZ,sel=1,hov=-1,quads=[],scene;
  var YEARS=[1943,1949,1951,1958,1969,1974,1982,1986,1989,1997,2012,2017,2022,2024];
  var chips=document.getElementById('st-chips'),card=document.getElementById('st-card');
  var btns=L.map(function(l,i){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=l.k;b.addEventListener('click',function(){select(i);});chips.appendChild(b);return b;});
  function select(i){sel=i;var l=L[i];
    btns.forEach(function(b,k){b.setAttribute('aria-pressed',k===i?'true':'false');});
    card.innerHTML='';
    var h=document.createElement('h3');h.textContent=l.t;
    var p=document.createElement('p');p.textContent=l.x;
    var w=document.createElement('p');w.className='where';w.textContent='Chapter '+l.ch+' in the path'+(l.built?'.':', outlined so far.');
    var a=document.createElement('a');a.className='btn go';a.href=l.href;a.textContent=l.built?'Go to this chapter':'See the outline';
    if(!l.built)a.addEventListener('click',function(){var li=document.querySelector(l.href),d=li&&li.querySelector('details');if(d)d.open=true;});
    var parts=[h,p,w];if(l.more){var r=document.createElement('p');r.className='where';r.appendChild(document.createTextNode('Goes with '));l.more.forEach(function(m){var k=document.createElement('a');k.href=m[1];k.textContent=m[0];r.appendChild(k);});r.appendChild(document.createTextNode('.'));parts.push(r);}
    parts.push(a);parts.forEach(function(x){card.appendChild(x);});
    if(scene)scene.dirty=true;}
  function inQuad(q,x,y){var sg=0;for(var i=0;i<4;i++){var a=q[i],b=q[(i+1)%4],cr=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(cr!==0){var g=cr>0?1:-1;if(sg===0)sg=g;else if(g!==sg)return false;}}return true;}
  function hit(x,y){for(var i=n-1;i>=0;i--)if(quads[i]&&inQuad(quads[i],x,y))return i;return -1;}
  function motif(s,i,z,col){
    var ctx=s.ctx;function P(u,v){return s.project(u,v,z);}
    function path(pts,close){ctx.beginPath();pts.forEach(function(q,j){var p=P(q[0],q[1]);if(j)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});if(close)ctx.closePath();ctx.stroke();}
    function dot(u,v,r,fill){var p=P(u,v);ctx.beginPath();ctx.arc(p[0],p[1],r*p[3],0,6.283);ctx.fillStyle=fill||col;ctx.fill();}
    function ell(cx,cy,rx,ry,a0,a1){var pts=[];for(var k=0;k<=30;k++){var a=a0+(a1-a0)*k/30;pts.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)]);}path(pts);}
    ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.lineJoin='round';ctx.lineCap='round';var j,k;
    if(i===0){path([[-1.2,0],[1.2,0]]);YEARS.forEach(function(y){dot(-1.2+2.4*(y-1940)/86,0,2.6);});}
    else if(i===1){var cols=[[-0.9,[-0.32,0.32]],[0,[-0.48,0,0.48]],[0.9,[-0.32,0.32]]];
      for(j=0;j<2;j++)cols[j][1].forEach(function(a){cols[j+1][1].forEach(function(b){path([[cols[j][0],a],[cols[j+1][0],b]]);});});
      cols.forEach(function(c){c[1].forEach(function(v){dot(c[0],v,3.4);});});}
    else if(i===2){[[1.05,0.55],[0.68,0.36],[0.32,0.17]].forEach(function(r){ell(0.25,0,r[0],r[1],0,6.283);});
      var tr=[[-1.15,0.5],[-0.75,0.38],[-0.4,0.25],[-0.12,0.13],[0.1,0.05],[0.25,0]];ctx.strokeStyle=C.yellow;path(tr);tr.forEach(function(q,m){dot(q[0],q[1],m===tr.length-1?3.6:2,C.yellow);});}
    else if(i===3){ctx.lineWidth=2;[0.85,0.05,-0.75].forEach(function(u){path([[u+0.25,-0.42],[u-0.25,0],[u+0.25,0.42]]);});}
    else if(i===5){var us=[];for(k=0;k<6;k++)us.push(-1.1+k*0.44);
      [[0,3],[1,4],[2,5],[0,5],[3,4]].forEach(function(pr){var pts=[],hgt=0.2+0.11*(pr[1]-pr[0]);for(k=0;k<=16;k++){var q=k/16;pts.push([us[pr[0]]+(us[pr[1]]-us[pr[0]])*q,0.3-hgt*Math.sin(Math.PI*q)]);}path(pts);});
      us.forEach(function(u){dot(u,0.3,3);});}
    else if(i===4){ctx.lineWidth=3;[-0.4,0,0.4].forEach(function(v,r){var e=[[-1.2,-0.75],[-0.62,-0.15],[-0.02,0.35+0.08*r]];e.forEach(function(b){path([[b[0],v],[b[1],v]]);});
      ctx.strokeStyle=C.yellow;path([[0.5+0.08*r,v],[0.95+0.08*r,v]]);ctx.strokeStyle=col;});}
    else if(i===6){ell(0,0,0.85,0.44,0.6,6.283);path([[0.72,-0.14],[0.85,0],[0.99,-0.13]]);dot(0,0,3.6);}
    else{var sat=[[-0.95,-0.36],[0.95,-0.36],[0.95,0.36],[-0.95,0.36]];sat.forEach(function(q){path([[0,0],q]);});
      sat.forEach(function(q){var a=0.13,b=0.11;ctx.fillStyle=C.bg;var pts=[[q[0]-a,q[1]-b],[q[0]+a,q[1]-b],[q[0]+a,q[1]+b],[q[0]-a,q[1]+b]];ctx.beginPath();pts.forEach(function(r,m){var p=P(r[0],r[1]);if(m)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});ctx.closePath();ctx.fill();ctx.stroke();});
      dot(0,0,4.5,C.yellow);}
  }
  scene=makeScene(cv,{yaw:0.5,pitch:0.42,spin:true,sway:true,cz:TOP/2,scale:function(s){return Math.min(s.w/5.2,s.h/7)/1.1;},
    live:function(){return !RM;},
    tap:function(x,y){var i=hit(x,y);if(i>=0)select(i);},
    hover:function(x,y){var i=hit(x,y);if(i!==hov){hov=i;scene.dirty=true;}return i>=0;},
    draw:function(s,t){
      var ctx=s.ctx,wide=s.w>700,i,zf=RM?-1:Math.min(1,(t*0.16)%1.3)*TOP;quads=[];
      for(i=0;i<n;i++){var z=i*DZ,c=[[-HW,-HD],[HW,-HD],[HW,HD],[-HW,HD]].map(function(q){return s.project(q[0],q[1],z);});quads.push(c);
        var on=i===sel,col=on?C.yellow:(i===0?C.brown:C.blue);
        ctx.beginPath();c.forEach(function(p,j){if(j)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});ctx.closePath();
        ctx.fillStyle=on?'rgba(46,44,28,0.95)':'rgba(23,29,39,0.92)';ctx.fill();
        ctx.lineWidth=on?2.4:(i===hov?2:1.1);ctx.strokeStyle=on||i===hov?col:(i===0?'rgba(201,138,91,0.8)':'rgba(88,196,221,0.7)');ctx.stroke();
        motif(s,i,z,on?C.yellow:(i===0?C.brown:C.blue));
        if(i<n-1){line(s,[0,0,z],[0,0,z+DZ],'rgba(155,166,179,0.45)',1);
          if(zf>=z&&zf<z+DZ){var p=s.project(0,0,zf);ctx.beginPath();ctx.arc(p[0],p[1],3.5,0,6.283);ctx.fillStyle=C.yellow;ctx.fill();}}
      }
      ctx.font=(wide?'italic 17px ':'italic 15px ')+'"STIX Two Text", Georgia, serif';ctx.textBaseline='middle';
      for(i=0;i<n;i++){var q=quads[i],lf=q[0],rt=q[0];q.forEach(function(p){if(p[0]<lf[0])lf=p;if(p[0]>rt[0])rt=p;});
        var tw=ctx.measureText(L[i].k).width;ctx.textAlign='right';ctx.fillStyle=i===sel?C.yellow:C.text;ctx.fillText(L[i].k,Math.max(tw+6,lf[0]-10),lf[1]);
        if(wide){ctx.textAlign='left';ctx.fillStyle=i===sel?C.yellow:C.muted;ctx.fillText(L[i].d,rt[0]+12,rt[1]);}}
    }});
  select(1);
})();
