
/* ---------- conv: real convolution on a small image ---------- */
(function(){
  var cv=document.getElementById('cv-conv');if(!cv)return;
  var N=24,IMG=[],i,j,K={sx:[[-1,0,1],[-2,0,2],[-1,0,1]],sy:[[-1,-2,-1],[0,0,0],[1,2,1]],bl:[[1,2,1],[2,4,2],[1,2,1]]},OUT,scene;
  var MSG={id:'The image itself. Bright areas are high ground.',sx:'The Sobel kernel for vertical edges. It responds only where brightness changes from left to right, and gives zero on flat areas.',sy:'The same kernel turned on its side. Now only the top and bottom edges respond.',bl:'A blur kernel averages each pixel with its neighbors, which softens every edge.'};
  for(i=0;i<N;i++){IMG.push([]);for(j=0;j<N;j++){var dx=i-8,dy=j-9;IMG[i].push((dx*dx+dy*dy<30)||(i>14&&i<20&&j>5&&j<20)?1:0.08);}}
  var surf=new Surface(N,3,1.8,1.2),rp=ramp([C.deep,C.blue,C.yellow]),btns=document.querySelectorAll('[data-k]');
  function px(a,b){return IMG[clamp(a,0,N-1)][clamp(b,0,N-1)];}
  function set(k){btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===k?'true':'false');});OUT=[];var mx=1e-9;
    for(i=0;i<N;i++){OUT.push([]);for(j=0;j<N;j++){var v=0;if(k==='id')v=IMG[i][j];else{for(var a=0;a<3;a++)for(var b=0;b<3;b++)v+=K[k][a][b]*px(i+b-1,j+a-1);v=k==='bl'?v/16:Math.abs(v);}OUT[i].push(v);if(v>mx)mx=v;}}
    surf.fill(function(x,y){return OUT[clamp(Math.floor((x+3)/6*N),0,N-1)][clamp(Math.floor((y+3)/6*N),0,N-1)]/mx;});document.getElementById('conv-status').textContent=MSG[k];if(scene)scene.dirty=true;}
  btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.k);});});
  scene=makeScene(cv,{yaw:0.6,pitch:0.7,spin:true,cz:0.4,draw:function(s){floorFrame(s,surf.ext);surf.draw(s,rp);}});
  set('id');
})();
