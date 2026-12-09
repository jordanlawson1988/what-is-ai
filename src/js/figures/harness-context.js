
/* ---------- harness: the context window filling up ---------- */
(function(){
  var cv=document.getElementById('cv-ctx');if(!cv)return;
  var ST=[
   {k:'System prompt and tool list',h:0.45,c:C.deep,who:'The harness',t:'The harness sets the stage',x:'Before you type anything, the harness writes the opening of the context: the system prompt, the list of tools the model may ask for, and a one-line description of every skill it could load.'},
   {k:'Your request',h:0.2,c:'#b9b6ae',who:'You',t:'You ask',x:'Your request is added. The model reads everything in the context so far, from the top.'},
   {k:'Skill instructions',h:0.42,c:C.brown,who:'The model, then the harness',t:'A skill loads',x:'One skill description matches the job, so the model asks for that skill and the harness adds its full instructions. Until now those instructions took up no room at all.'},
   {k:'Tool request',h:0.13,c:C.blue,who:'The model',t:'The model asks for a tool',x:'The model cannot open a file. It writes a short, structured request that names a tool and what to give it: read the March sales file. The harness checks that the request is allowed.'},
   {k:'Tool result',h:0.6,c:C.green,who:'The harness',t:'The harness runs it',x:'The harness opens the file and adds its contents to the context as a tool result. The model reads the whole context again and decides what to do next.'},
   {k:'Another tool round',h:0.4,c:C.blue,who:'The model and the harness',t:'The loop repeats',x:'Same cycle. The model asks to run a calculation comparing March with February, and the harness runs it and returns the output. An agent is this loop, repeated until the job is done.'},
   {k:'The answer',h:0.3,c:C.yellow,who:'The model',t:'The answer',x:'With the evidence in its context, the model writes the summary. A good harness has it check the work first, for example by re-running the numbers.'}
  ];
  var n=1,scene,card=document.getElementById('cx-card'),next=document.getElementById('cx-next'),FR=2.9;
  function show(){var o=ST[n-1];card.innerHTML='';var h=document.createElement('h3');h.textContent=o.t;var w=document.createElement('p');w.className='where';w.textContent='Step '+n+' of '+ST.length+'. Acting: '+o.who+'.';var p=document.createElement('p');p.textContent=o.x;
    [h,w,p].forEach(function(e){card.appendChild(e);});next.disabled=n>=ST.length;if(scene)scene.dirty=true;}
  next.addEventListener('click',function(){if(n<ST.length){n++;show();}});
  document.getElementById('cx-reset').addEventListener('click',function(){n=1;show();});
  scene=makeScene(cv,{yaw:0.55,pitch:0.3,spin:true,sway:true,cz:FR/2,scale:function(s){return Math.min(s.w/4.4,s.h/4.1);},draw:function(s){
    var ctx=s.ctx,wide=s.w>700,cx=wide?-0.3:-0.95,z=0,boxes=[],i,e=0.62;
    var cs=[[cx-e,-e],[cx+e,-e],[cx+e,e],[cx-e,e]];
    cs.forEach(function(c,k){var d=cs[(k+1)%4];line(s,[c[0],c[1],0],[d[0],d[1],0],'rgba(155,166,179,0.55)',1);line(s,[c[0],c[1],FR],[d[0],d[1],FR],'rgba(155,166,179,0.55)',1);line(s,[c[0],c[1],0],[c[0],c[1],FR],'rgba(155,166,179,0.3)',1);});
    for(i=0;i<n;i++){boxes.push({x:cx,y:0,z:z,w:1,d:1,h:ST[i].h,rgb:rgb(ST[i].c),on:i===n-1});z+=ST[i].h+0.03;}
    drawBoxes(s,boxes);
    ctx.font=(wide?'italic 17px ':'italic 14px ')+'"STIX Two Text", Georgia, serif';ctx.textAlign='left';ctx.textBaseline='middle';
    boxes.forEach(function(b,k){var best=null;[[b.x+0.5,-0.5],[b.x+0.5,0.5],[b.x-0.5,0.5],[b.x-0.5,-0.5]].forEach(function(c){var p=s.project(c[0],c[1],b.z+b.h/2);if(!best||p[0]>best[0])best=p;});
      ctx.fillStyle=k===n-1?C.yellow:C.text;ctx.fillText(ST[k].k,Math.min(best[0]+10,s.w-ctx.measureText(ST[k].k).width-6),best[1]);});
    label(s,[cx,0,FR+0.2],'context window',C.muted);
  }});
  show();
})();
