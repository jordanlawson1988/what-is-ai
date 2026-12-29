/* ---------- evals: two models on a test of n questions, every answer drawn at random ---------- */
(function(){
  var cv=document.getElementById('cv-exam');if(!cv)return;
  var PA=0.8,SIZES=[50,100,200,500,1000,2000,5000],RUNS=1000;
  var $=function(id){return document.getElementById(id);};
  var gS=$('ex-gap'),nS=$('ex-n'),st=$('ex-status');
  var one=null,hist=null,view='',scene;

  function num(x){return x.toLocaleString('en-US');}
  function redraw(){if(scene)scene.dirty=true;}
  /* number of right answers in n questions, one random draw per question */
  function exam(p,n){var r=0,i;for(i=0;i<n;i++)if(Math.random()<p)r++;return r;}
  function pts(k,n){var v=100*k/n;return(v>0?'+':'')+v.toFixed(v===Math.round(v)?0:v*10===Math.round(v*10)?1:2);}
  function clear(){one=null;hist=null;view='';st.textContent='No results yet. Model A is right 80% of the time and model B '+(80-gS.value).toFixed(1)+'% of the time.';redraw();}
  function give(){
    var n=SIZES[+nS.value],gap=+gS.value,a=exam(PA,n),b=exam(PA-gap/100,n);
    one={n:n,a:a,b:b};view='one';
    st.innerHTML='On '+num(n)+' questions, model A scored <b>'+(100*a/n).toFixed(1)+'%</b> and model B scored <b>'+(100*b/n).toFixed(1)+'%</b>. '+
      (a>b?'A came out ahead, so this test picked the better model.':a<b?'B came out ahead, so this test picked the worse model.':'The scores tied, so this test picked neither.');
    redraw();
  }
  function repeat(){
    var n=SIZES[+nS.value],gap=+gS.value,d=[],i,k,worse=0,tie=0,max=0;
    for(i=0;i<RUNS;i++){k=exam(PA,n)-exam(PA-gap/100,n);d.push(k);if(k<0)worse++;else if(k===0)tie++;max=Math.max(max,Math.abs(k));}
    /* bins of equal width on each side of zero; ties belong to neither side */
    var pb=PA-gap/100,sd=Math.sqrt(n*(PA*(1-PA)+pb*(1-pb)));
    max=Math.max(max,Math.ceil(n*gap/100+3.5*sd));
    var m=Math.max(1,Math.ceil(max/17)),H=Math.ceil(max/m),bins=[],top=1;
    for(i=0;i<2*H;i++)bins.push(0);
    d.forEach(function(k){if(!k)return;var j=Math.ceil(Math.abs(k)/m)-1,at=k>0?H+j:H-1-j;bins[at]++;});
    bins.forEach(function(c){top=Math.max(top,c);});
    hist={n:n,m:m,H:H,bins:bins,top:top};view='many';
    st.innerHTML='The worse model won <b>'+num(worse)+'</b> of '+num(RUNS)+' times. The better model won <b>'+num(RUNS-worse-tie)+'</b> times, and <b>'+num(tie)+'</b> '+(tie===1?'was a tie':'were ties')+'. Each test had '+num(n)+' questions.';
    redraw();
  }
  function outs(){$('ex-gap-o').textContent=(+gS.value).toFixed(1);$('ex-n-o').textContent=num(SIZES[+nS.value]);nS.setAttribute('aria-valuetext',SIZES[+nS.value]+' questions');}
  function slid(){outs();clear();}
  gS.addEventListener('input',slid);nS.addEventListener('input',slid);
  $('ex-one').addEventListener('click',give);
  $('ex-many').addEventListener('click',repeat);
  $('ex-reset').addEventListener('click',function(){gS.value=2;nS.value=1;slid();});

  var bl=rgb(C.blue),re=rgb(C.red),SMALL='13px "STIX Two Text", Georgia, serif';
  function text(s,p,t,color,font,dy){var ctx=s.ctx;ctx.font=font||LABEL;ctx.textAlign='center';ctx.textBaseline='middle';var hw=ctx.measureText(t).width/2+4;ctx.fillStyle=color;ctx.fillText(t,clamp(p[0],hw,s.w-hw),p[1]+(dy||0));}
  function scores(s){
    var boxes=[],i,r=one?[one.a/one.n,one.b/one.n]:[0,0],H=1.9;
    for(i=0;i<=4;i++){var z=i/4*H;line(s,[-1.2,0.35,z],[1.3,0.35,z],'rgba(155,166,179,'+(i?0.22:0.5)+')',1);text(s,s.project(-1.48,0.35,z),i*25+'%',C.muted,SMALL);}
    for(i=0;i<2;i++)boxes.push({x:i?0.65:-0.45,y:0,z:0,w:0.6,d:0.45,h:Math.max(0.015,r[i]*H),rgb:i===1&&one&&one.b>one.a?re:bl,on:!!one&&(i?one.b>one.a:one.a>one.b)});
    drawBoxes(s,boxes);
    for(i=0;i<2;i++){var x=i?0.65:-0.45;
      text(s,s.project(x,-0.4,0),i?'model B':'model A',C.text,LABEL,10);
      if(one)text(s,s.project(x,0,r[i]*H),(100*r[i]).toFixed(1)+'%',C.text,LABEL,-16);}
    var head=!one?'Scores on the test':one.a>one.b?'A ahead: right winner':one.a<one.b?'B ahead: wrong winner':'Tie: no winner';
    text(s,[s.w/2,22],head,one&&one.b>one.a?C.red:C.text);
  }
  function histogram(s){
    var h=hist,boxes=[],i,W=3.3,bw=W/(2*h.H),Z=1.6,reach=h.H*h.m;
    function X(k){return k/reach*W/2;}
    for(i=0;i<2*h.H;i++)if(h.bins[i])boxes.push({x:(i-h.H+0.5)*bw,y:0,z:0,w:bw*0.82,d:0.34,h:Math.max(0.02,h.bins[i]/h.top*Z),rgb:i<h.H?re:bl});
    line(s,[-W/2,0,0],[W/2,0,0],'rgba(155,166,179,0.55)',1);
    line(s,[0,0.3,0],[0,0.3,Z+0.15],'rgba(155,166,179,0.8)',1);
    drawBoxes(s,boxes);
    [-reach,0,reach].forEach(function(k){text(s,s.project(X(k),-0.3,0),k?pts(k,h.n):'0',C.muted,SMALL,10);});
    text(s,[s.w/2,s.project(0,-0.3,0)[1]+32],'A’s score minus B’s score, in points',C.muted,SMALL);
    text(s,[s.w*0.25,20],'B ahead:',C.red);text(s,[s.w*0.25,39],'wrong winner',C.red);
    text(s,[s.w*0.75,20],'A ahead:',C.blue);text(s,[s.w*0.75,39],'right winner',C.blue);
    text(s,[s.w/2,60],'tallest bar: '+num(h.top)+' of '+num(RUNS)+' tests',C.muted,SMALL);
    if(one&&one.n===h.n){var k=one.a-one.b,x=clamp(X(k),-W/2,W/2);
      line(s,[x,-0.22,0],[x,-0.22,Z+0.25],C.yellow,3);
      text(s,s.project(x,-0.22,Z+0.25),'latest single test: '+(k?pts(k,h.n):'tie'),C.yellow,SMALL,-10);}
  }
  scene=makeScene(cv,{yaw:0,pitch:0.32,spin:true,sway:true,cz:0.75,scale:function(s){return Math.min(s.w/3.9,s.h/3.2);},draw:function(s){
    if(view==='many')histogram(s);else scores(s);
  }});
  outs();clear();
})();
