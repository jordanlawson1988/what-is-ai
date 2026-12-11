
/* ---------- transformer: a tiny, untrained Transformer, run for real ----------
   Two layers, vectors of 8 numbers, one attention head, a feed-forward network 32 wide, normalization first (as in GPT-2).
   The weights are seeded random numbers. The arithmetic is the real thing. */
(function(){
  var cv=document.getElementById('cv-tfrun');if(!cv)return;
  var D=8,F=32,L=2;
  var seed=20170612;function R(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  function rn(){var u=R()||1e-9,v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185307*v);}
  function mat(r,c,sc){var m=[],i,j;for(i=0;i<r;i++){var row=[];for(j=0;j<c;j++)row.push(rn()*sc);m.push(row);}return m;}
  function mv(m,x){return m.map(function(r){var t=0;for(var j=0;j<x.length;j++)t+=r[j]*x[j];return t;});}
  function add(a,b){return a.map(function(v,i){return v+b[i];});}
  function rms(x){var m=0;x.forEach(function(v){m+=v*v;});m=Math.sqrt(m/x.length+1e-6);return x.map(function(v){return v/m;});}
  function dist(a,b){var t=0;a.forEach(function(v,i){t+=(v-b[i])*(v-b[i]);});return Math.sqrt(t);}
  var EMB={};['the','cat','dog','sat','on'].forEach(function(w){EMB[w]=mat(1,D,0.7)[0];});
  function pos(p){var v=[];for(var i=0;i<D;i++){var f=Math.pow(10000,-2*Math.floor(i/2)/D);v.push(i%2?Math.cos(p*f):Math.sin(p*f));}return v;}
  var g=1/Math.sqrt(D),LY=[];for(var l=0;l<L;l++)LY.push({q:mat(D,D,g),k:mat(D,D,g),v:mat(D,D,g),o:mat(D,D,g),w1:mat(F,D,Math.sqrt(2/D)),w2:mat(D,F,1/Math.sqrt(F))});

  /* Runs the whole sentence and records the last word's vector after every step, and who it attended to. */
  function run(toks){
    var n=toks.length,x=toks.map(function(w,p){return add(EMB[w],pos(p));}),st=[x[n-1].slice()],at=[];
    LY.forEach(function(ly){
      var h=x.map(rms),Q=h.map(function(v){return mv(ly.q,v);}),K=h.map(function(v){return mv(ly.k,v);}),V=h.map(function(v){return mv(ly.v,v);});
      x=x.map(function(xp,p){var sc=[],mx=-1e9,j,i,t,z=0;
        for(j=0;j<=p;j++){t=0;for(i=0;i<D;i++)t+=Q[p][i]*K[j][i];t/=Math.sqrt(D);sc.push(t);if(t>mx)mx=t;}   /* j<=p: the causal mask */
        sc=sc.map(function(s){var e=Math.exp(s-mx);z+=e;return e;}).map(function(e){return e/z;});
        if(p===n-1)at.push(sc);
        var a=[];for(i=0;i<D;i++)a.push(0);sc.forEach(function(w,j){for(var i=0;i<D;i++)a[i]+=w*V[j][i];});
        return add(xp,mv(ly.o,a));});
      st.push(x[n-1].slice());
      x=x.map(function(xp){var u=mv(ly.w1,rms(xp)).map(function(v){return Math.max(0,v);});return add(xp,mv(ly.w2,u));});
      st.push(x[n-1].slice());});
    return {toks:toks,st:st,at:at};}
  var S=[run(['the','cat','sat','on','the']),run(['the','dog','sat','on','the'])];

  var NAME=['vectors in','layer 1, attention','layer 1, feed-forward','layer 2, attention','layer 2, feed-forward'];
  var TAG=['in','attention 1','feed-forward 1','attention 2','feed-forward 2'];
  var step=0,which=0,scene,nextB=document.getElementById('tr-next'),out=document.getElementById('tr-status');
  var sB=[].slice.call(document.querySelectorAll('#tr-sent [data-s]'));
  function pct(v){return Math.round(v*100)+'%';}
  function say(){
    var a=S[which],b=S[1-which],d=dist(a.st[step],b.st[step]).toFixed(3),h='Step <b>'+(step+1)+'</b> of 5: <b>'+NAME[step]+'</b>. ';
    if(step===0)h+='Each word’s vector plus a pattern that marks its position. The last word is “the” in both sentences, so its vector is the same in both: they differ by <b>'+d+'</b>.';
    else if(step%2){var w=a.at[(step-1)/2];h+='The last word takes '+a.toks.map(function(t,j){return pct(w[j])+' from “'+t+'”';}).join(', ')+'. Its vector now differs between the two sentences by <b>'+d+'</b>.';}
    else h+='This part works on the last word’s vector by itself and sees no other word. The two sentences differ by <b>'+d+'</b>.';
    out.innerHTML=h;nextB.disabled=step>=4;sB.forEach(function(x){x.setAttribute('aria-pressed',+x.dataset.s===which?'true':'false');});if(scene)scene.dirty=true;}
  nextB.addEventListener('click',function(){if(step<4){step++;say();}});
  document.getElementById('tr-reset').addEventListener('click',function(){step=0;say();});
  sB.forEach(function(x){x.addEventListener('click',function(){which=+x.dataset.s;say();});});

  var bl=rgb(C.blue),br=rgb(C.brown),GAP=0.62,K=0.12,CAP=0.28;
  function hv(v){return clamp(v*K,-CAP,CAP);}
  scene=makeScene(cv,{yaw:0.22,pitch:0.32,spin:true,sway:true,cz:1.2,scale:function(s){return s.w>700?Math.min(s.w/5.6,s.h/3.3):Math.min(s.w/4.3,s.h/3.6);},
    draw:function(s){var a=S[which],b=S[1-which],wide=s.w>700,k,i,boxes=[];
      for(k=0;k<5;k++){var z=k*GAP;line(s,[-1.75,0,z],[1.5,0,z],k<=step?'rgba(233,230,221,0.35)':'rgba(155,166,179,0.14)',1);
        if(k>step)continue;
        for(i=0;i<D;i++){var x=-1.26+i*0.36,v=hv(a.st[k][i]);boxes.push({x:x,y:0,z:v<0?z+v:z,w:0.22,d:0.22,h:Math.abs(v)||0.004,rgb:v<0?br:bl,on:k===step});}}
      drawBoxes(s,boxes);
      for(k=0;k<=step;k++)for(i=0;i<D;i++){var xx=-1.26+i*0.36,o=k*GAP+hv(b.st[k][i]);line(s,[xx-0.15,0,o],[xx+0.15,0,o],'rgba(233,230,221,0.9)',2);}
      for(k=0;k<5;k++)label(s,[wide?-2.15:-1.95,0,k*GAP],TAG[k],k===step?C.yellow:k<step?C.text:C.muted);}});
  say();
})();
