/* ---------- reasoning: self-consistency, a majority vote over sampled answers ---------- */
(function(){
  var cv=document.getElementById('cv-vote');if(!cv)return;
  var RIGHT=7,SHARED=3,SHARE=0.7,RUNS=2000;
  var $=function(id){return document.getElementById(id);};
  var pS=$('vt-p'),nS=$('vt-n'),bS=$('vt-scatter'),bA=$('vt-agree'),st=$('vt-status');
  var agree=false,V,shown,win,head,scene;

  function attempt(p){
    if(Math.random()<p)return RIGHT;
    var d;
    if(agree){if(Math.random()<SHARE)return SHARED;d=Math.floor(Math.random()*8);if(d>=SHARED)d++;if(d>=RIGHT)d++;return d;}
    d=Math.floor(Math.random()*9);if(d>=RIGHT)d++;return d;
  }
  /* one question: n attempts, the most common answer wins, ties broken at random */
  function question(p,n){
    var c=[0,0,0,0,0,0,0,0,0,0],i,best=0,w=0,ties=0;
    for(i=0;i<n;i++)c[attempt(p)]++;
    for(i=0;i<10;i++){
      if(c[i]>best){best=c[i];w=i;ties=1;}
      else if(c[i]===best&&best>0){ties++;if(Math.random()*ties<1)w=i;}
    }
    return{c:c,w:w,ties:ties};
  }
  function count(x){return x.toLocaleString('en-US');}
  function pct(x){return(100*x).toFixed(1)+'%';}
  function redraw(){if(scene)scene.dirty=true;}
  function clear(){V=[0,0,0,0,0,0,0,0,0,0];shown='';win=-1;head='No attempts yet';st.textContent='No attempts yet. Ask the question to collect votes.';redraw();}
  function once(){
    var p=+pS.value,n=+nS.value,q=question(p,n),right=q.w===RIGHT;
    V=q.c;shown='one';win=q.w;head='Vote winner: '+q.w+(right?', right':', wrong');
    var t=n===1?'One attempt, and it answered <b>'+q.w+'</b>':'<b>'+n+'</b> attempts. <b>'+q.c[RIGHT]+'</b> of them answered '+RIGHT+', the right answer. The vote picked <b>'+q.w+'</b>';
    if(q.ties>1)t+=' after a '+q.ties+'-way tie broken at random';
    st.innerHTML=t+(right?', which is right.':', which is wrong.');redraw();
  }
  function many(){
    var p=+pS.value,n=+nS.value,i,k,q,single=0,voted=0,W=[0,0,0,0,0,0,0,0,0,0];
    for(i=0;i<RUNS;i++){q=question(p,n);single+=q.c[RIGHT];W[q.w]++;if(q.w===RIGHT)voted++;}
    V=W;shown='many';win=-1;head='Winners of '+count(RUNS)+' questions';
    st.innerHTML='Asked '+count(RUNS)+' questions, '+n+(n===1?' attempt':' attempts')+' each. A single attempt was right <b>'+pct(single/(RUNS*n))+'</b> of the time. The vote was right <b>'+pct(voted/RUNS)+'</b> of the time.';
    redraw();
  }
  function setMode(a){agree=a;bS.setAttribute('aria-pressed',a?'false':'true');bA.setAttribute('aria-pressed',a?'true':'false');clear();}
  function slid(){$('vt-p-o').textContent=(+pS.value).toFixed(2);$('vt-n-o').textContent=nS.value;clear();}
  pS.addEventListener('input',slid);nS.addEventListener('input',slid);
  bS.addEventListener('click',function(){setMode(false);});
  bA.addEventListener('click',function(){setMode(true);});
  $('vt-once').addEventListener('click',once);
  $('vt-many').addEventListener('click',many);
  $('vt-reset').addEventListener('click',function(){pS.value=0.4;nS.value=1;$('vt-p-o').textContent='0.40';$('vt-n-o').textContent='1';setMode(false);});

  var bl=rgb(C.blue),ye=rgb(C.yellow),GAP=0.36;
  scene=makeScene(cv,{yaw:0,pitch:0.34,spin:true,sway:true,cz:0.7,scale:function(s){return Math.min(s.w/3.95,s.h/3.1);},draw:function(s){
    var ctx=s.ctx,boxes=[],k,x,h,p,top=0,total=0;
    for(k=0;k<10;k++){top=Math.max(top,V[k]);total+=V[k];}
    for(k=0;k<10;k++){h=top?V[k]/top*1.5:0;boxes.push({x:(k-4.5)*GAP,y:0,z:0,w:0.24,d:0.3,h:Math.max(0.015,h),rgb:k===RIGHT?ye:bl,on:k===win});}
    line(s,[-1.8,0.2,0],[1.8,0.2,0],'rgba(155,166,179,0.5)',1);
    drawBoxes(s,boxes);
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(k=0;k<10;k++){
      x=(k-4.5)*GAP;h=top?V[k]/top*1.5:0;
      p=s.project(x,-0.3,0);ctx.font='600 16px "STIX Two Text", Georgia, serif';ctx.fillStyle=k===RIGHT?C.yellow:C.text;ctx.fillText(String(k),p[0],p[1]+6);
      if(V[k]){p=s.project(x,0.15,h);ctx.font='13px "STIX Two Text", Georgia, serif';ctx.fillStyle=C.text;
        ctx.fillText(shown==='many'?(V[k]/total<0.005?'<1%':Math.round(100*V[k]/total)+'%'):String(V[k]),p[0],p[1]-13);}
    }
    label(s,[0,0,2.25],head,C.text);
    p=s.project((RIGHT-4.5)*GAP,-0.3,0);ctx.font=LABEL;ctx.fillStyle=C.yellow;ctx.textAlign='center';ctx.fillText('7 is right',p[0],p[1]+28);
    if(agree){p=s.project((SHARED-4.5)*GAP,-0.3,0);ctx.fillStyle=C.blue;ctx.fillText('shared mistake',p[0],p[1]+28);}
    ctx.font='13px "STIX Two Text", Georgia, serif';ctx.fillStyle=C.muted;
    ctx.fillText(shown==='many'?'share of questions each answer won':'votes for each answer',s.w/2,s.h-14);
  }});
  clear();once();
})();
