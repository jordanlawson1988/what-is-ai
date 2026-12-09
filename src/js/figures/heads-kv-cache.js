
/* ---------- heads 201: the KV cache, real arithmetic for Llama 3 with 70 billion weights ---------- */
(function(){
  var cv=document.getElementById('cv-kv');if(!cv)return;
  var sl=document.getElementById('kv-n'),scene,PER=2*80*8*128*2,PER64=2*80*64*128*2,MAX=PER64*128000/1e9,bl=rgb(C.blue),br=rgb(C.brown);
  function f(v){return v<10?v.toFixed(1):Math.round(v).toLocaleString('en-US');}
  function say(){var N=+sl.value,a=PER*N/1e9,b=PER64*N/1e9;document.getElementById('kv-n-o').textContent=N.toLocaleString('en-US');
    document.getElementById('kv-status').innerHTML='At <b>'+N.toLocaleString('en-US')+'</b> tokens the cache holds <b>'+f(a)+' GB</b> as the model is built, with 8 shared sets of keys and values. With a separate set for each of the 64 heads it would hold <b>'+f(b)+' GB</b>.';if(scene)scene.dirty=true;}
  sl.addEventListener('input',say);
  scene=makeScene(cv,{yaw:0.3,pitch:0.32,spin:true,sway:true,cz:0.75,scale:function(s){return Math.min(s.w/4.2,s.h/2.9);},draw:function(s){var N=+sl.value,a=PER*N/1e9,b=PER64*N/1e9,k;
    for(k=0;k<=4;k++)line(s,[-1.5,0.45,k*0.4],[1.5,0.45,k*0.4],'rgba(155,166,179,'+(k?0.2:0.5)+')',1);
    drawBoxes(s,[{x:-0.65,y:0,z:0,w:0.62,d:0.62,h:Math.max(0.012,a/MAX*1.6),rgb:bl},{x:0.65,y:0,z:0,w:0.62,d:0.62,h:Math.max(0.012,b/MAX*1.6),rgb:br}]);
    label(s,[-0.65,0,a/MAX*1.6+0.16],f(a)+' GB',C.text);label(s,[0.65,0,b/MAX*1.6+0.16],f(b)+' GB',C.text);
    label(s,[-0.65,-0.62,0],'8 shared',C.blue);label(s,[0.65,-0.62,0],'64 separate',C.brown);label(s,[-1.75,0.45,1.6],f(MAX)+' GB',C.muted);}});
  say();
})();
