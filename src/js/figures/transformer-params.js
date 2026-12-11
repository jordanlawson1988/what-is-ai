
/* ---------- transformer 201: where the weights live, counted with Kaplan et al.'s formula ----------
   Per layer: attention 4·d² (queries, keys, values, output) and feed-forward 8·d² (two matrices, inner width 4·d).
   Plus the embedding table, vocabulary × d, with GPT-2's vocabulary of 50,257 tokens. Biases, normalization and position tables are left out. */
(function(){
  var cv=document.getElementById('cv-tfp');if(!cv)return;
  var V=50257,sl=document.getElementById('tp-l'),sd=document.getElementById('tp-d'),out=document.getElementById('tp-status'),scene;
  var PRE=[{l:12,d:768,n:'GPT-3 Small',pub:'125 million'},{l:48,d:1600,n:'GPT-2, largest',pub:'1,542 million'},{l:96,d:12288,n:'GPT-3',pub:'175.0 billion'}];
  var pb=[].slice.call(document.querySelectorAll('#tp-pre [data-p]'));
  function big(n){return n>=1e9?(n/1e9).toFixed(1)+' billion':n>=1e6?(n/1e6).toFixed(1)+' million':Math.round(n/1e3)+' thousand';}
  function count(){var l=+sl.value,d=+sd.value;return {l:l,d:d,at:4*l*d*d,ff:8*l*d*d,em:V*d};}
  function say(){var c=count(),tot=c.at+c.ff+c.em,p=PRE.filter(function(x){return x.l===c.l&&x.d===c.d;})[0];
    document.getElementById('tp-l-o').textContent=c.l;document.getElementById('tp-d-o').textContent=c.d.toLocaleString('en-US');
    pb.forEach(function(b){b.setAttribute('aria-pressed',p&&PRE[+b.dataset.p]===p?'true':'false');});
    out.innerHTML='With <b>'+c.l+'</b> layers of width <b>'+c.d.toLocaleString('en-US')+'</b>: attention holds <b>'+big(c.at)+'</b> weights, the feed-forward networks <b>'+big(c.ff)+'</b> and the embedding table <b>'+big(c.em)+'</b>. Total about <b>'+big(tot)+'</b>.'+(p?' The published count for '+p.n+' is '+p.pub+'.':'');
    if(scene)scene.dirty=true;}
  sl.addEventListener('input',say);sd.addEventListener('input',say);
  pb.forEach(function(b){b.addEventListener('click',function(){var p=PRE[+b.dataset.p];sl.value=p.l;sd.value=p.d;say();});});
  var H=2.0,PARTS=[['embedding table','em',C.muted],['attention','at',C.blue],['feed-forward','ff',C.deep]];
  scene=makeScene(cv,{yaw:0.35,pitch:0.3,spin:true,sway:true,cz:H/2,scale:function(s){return s.w>700?Math.min(s.w/5,s.h/2.9):Math.min(s.w/3.9,s.h/2.9);},
    draw:function(s){var c=count(),tot=c.at+c.ff+c.em,z=0,boxes=[],tags=[];
      PARTS.forEach(function(pt){var h=c[pt[1]]/tot*H;boxes.push({x:-0.5,y:0,z:z,w:0.8,d:0.8,h:Math.max(h,0.004),rgb:rgb(pt[2]),on:false});var sh=c[pt[1]]/tot*100;tags.push([z+h/2,pt[0]+', '+(sh<1?'under 1%':Math.round(sh)+'%'),pt[2]]);z+=h;});
      drawBoxes(s,boxes);
      var last=-9;tags.forEach(function(t){var zz=Math.max(t[0],last+0.24);last=zz;label(s,[s.w>700?1.35:1.2,0,zz],t[1],t[2]===C.blue?C.blue:C.text);});}});
  say();
})();
