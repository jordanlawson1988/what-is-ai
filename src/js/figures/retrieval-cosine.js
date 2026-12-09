
/* ---------- retrieval: cosine retrieval over word-count vectors ---------- */
(function(){
  var cv=document.getElementById('cv-rag');if(!cv)return;
  var DOCS=['Gradient descent lowers the loss by stepping downhill','Backpropagation tells each weight how much it contributed to the mistake','A tokenizer splits text into pieces called tokens','Reinforcement learning learns from reward by trial and error','The harness runs the tools a model asks for'];
  var STOP={the:1,a:1,an:1,by:1,to:1,of:1,how:1,doe:1,it:1,from:1,and:1,for:1,into:1,each:1,i:1,what:1,is:1,are:1,do:1};
  function vec(t){var m={};t.toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/).forEach(function(w){w=w.replace(/(ing|s)$/,'');if(w.length>1&&!STOP[w])m[w]=(m[w]||0)+1;});return m;}
  function cos(a,b){var d=0,na=0,nb=0,k;for(k in a){na+=a[k]*a[k];if(b[k])d+=a[k]*b[k];}for(k in b)nb+=b[k]*b[k];return na&&nb?d/Math.sqrt(na*nb):0;}
  var LAB=['descent','backprop','tokenizer','reward','harness'],DV=DOCS.map(vec),SC=[0,0,0,0,0],best=0,q=document.getElementById('rag-q'),scene;
  function calc(){var v=vec(q.value);SC=DV.map(function(d){return cos(v,d);});best=0;SC.forEach(function(x,i){if(x>SC[best])best=i;});var st=document.getElementById('rag-status');st.innerHTML=SC[best]>0?'Highest cosine similarity: <b>'+SC[best].toFixed(2)+'</b>. Retrieved and placed in the context: ':'No stored sentence shares a word with the question, so nothing is retrieved. ';if(SC[best]>0){var b=document.createElement('b');b.textContent='“'+DOCS[best]+'.”';st.appendChild(b);}if(scene)scene.dirty=true;}
  q.addEventListener('input',calc);var bl=rgb(C.blue),ye=rgb(C.yellow);
  scene=makeScene(cv,{yaw:0.04,pitch:0.34,spin:true,sway:true,cz:0.6,scale:function(s){return Math.min(s.w/4.3,s.h/3);},draw:function(s){var ctx=s.ctx,boxes=[],k;for(k=0;k<=4;k++)line(s,[-1.7,0.4,k*0.375],[1.7,0.4,k*0.375],'rgba(155,166,179,'+(k?0.2:0.5)+')',1);
    for(k=0;k<5;k++)boxes.push({x:(k-2)*0.65,y:0,z:0,w:0.4,d:0.4,h:Math.max(0.015,SC[k]*1.5),rgb:k===best&&SC[k]>0?ye:bl});drawBoxes(s,boxes);
    ctx.font='italic 14px "STIX Two Text", Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
    for(k=0;k<5;k++){var p=s.project((k-2)*0.65,-0.5,0);ctx.fillStyle=k===best&&SC[k]>0?C.yellow:C.text;ctx.fillText(LAB[k],p[0],p[1]+(k%2?17:0));p=s.project((k-2)*0.65,0,SC[k]*1.5+0.15);ctx.fillStyle=C.muted;ctx.fillText(SC[k].toFixed(2),p[0],p[1]);}
    label(s,[-1.95,0.4,1.5],'1.0',C.muted);}});
  calc();
})();
