
/* ---------- tokens: byte-pair encoding, run for real ---------- */
(function(){
  var cv=document.getElementById('cv-bpe');if(!cv)return;
  var W0={hug:10,pug:5,pun:12,bun:4,hugs:5},words,merges,pairs=[],scene,inp=document.getElementById('bpe-in');
  function count(){var m={};words.forEach(function(w){for(var i=0;i<w.s.length-1;i++){var k=w.s[i]+' '+w.s[i+1];m[k]=(m[k]||0)+w.c;}});pairs=Object.keys(m).map(function(k){return[k,m[k]];}).sort(function(a,b){return b[1]-a[1];}).slice(0,5);}
  function tok(str){var t=str.toLowerCase().replace(/[^a-z]/g,'').split('');merges.forEach(function(m){for(var i=0;i<t.length-1;i++)if(t[i]===m[0]&&t[i+1]===m[1]){t.splice(i,2,m[0]+m[1]);i--;}});return t;}
  function say(){var st=document.getElementById('bpe-status');st.innerHTML='Merges learned: <b>'+(merges.length?merges.map(function(m){return m[0]+m[1];}).join(', '):'none yet')+'</b>.<br>The training words are now: <b>'+words.map(function(w){return w.s.join(' + ');}).join('</b>, <b>')+'</b>.<br>Your word splits as: ';var b=document.createElement('b');b.textContent=tok(inp.value).join(' + ')||'(type a word)';st.appendChild(b);document.getElementById('bpe-merge').disabled=!pairs.length;if(scene)scene.dirty=true;}
  function init(){words=Object.keys(W0).map(function(w){return{s:w.split(''),c:W0[w]};});merges=[];count();say();}
  document.getElementById('bpe-merge').addEventListener('click',function(){if(!pairs.length)return;var p=pairs[0][0].split(' ');merges.push(p);words.forEach(function(w){for(var i=0;i<w.s.length-1;i++)if(w.s[i]===p[0]&&w.s[i+1]===p[1])w.s.splice(i,2,p[0]+p[1]);});count();say();});
  document.getElementById('bpe-reset').addEventListener('click',init);inp.addEventListener('input',say);
  var bl=rgb(C.blue),ye=rgb(C.yellow);
  scene=makeScene(cv,{yaw:0.04,pitch:0.34,spin:true,sway:true,cz:0.6,scale:function(s){return Math.min(s.w/4.3,s.h/3);},draw:function(s){var ctx=s.ctx,boxes=[],k;
    for(k=0;k<pairs.length;k++)boxes.push({x:(k-2)*0.74,y:0,z:0,w:0.4,d:0.4,h:Math.max(0.02,pairs[k][1]/20*1.5),rgb:k===0?ye:bl});drawBoxes(s,boxes);
    ctx.font='italic 14px "STIX Two Text", Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
    for(k=0;k<pairs.length;k++){var p=s.project((k-2)*0.74,-0.5,0);ctx.fillStyle=k===0?C.yellow:C.text;ctx.fillText(pairs[k][0].replace(' ','+'),p[0],p[1]+(k%2?17:0));p=s.project((k-2)*0.74,0,pairs[k][1]/20*1.5+0.15);ctx.fillStyle=C.muted;ctx.fillText(pairs[k][1],p[0],p[1]);}
    if(!pairs.length)label(s,[0,0,0.6],'nothing left to merge',C.muted);}});
  init();
})();
