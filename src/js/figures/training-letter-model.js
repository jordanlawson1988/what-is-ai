
/* ---------- training: a real letter-pair language model, trained live ---------- */
(function(){
  var cv=document.getElementById('cv-lm');if(!cv)return;
  var TEXT='the sun came up over the hill and the birds began to sing. a small dog ran down the road to the river and sat on the bank. the water was cold and clear. a boy with a red hat came to the river with a net and a pail. he saw the dog and the dog saw him. then the wind came and the rain began and they ran back up the hill to the house. the fire was warm and the bread was hot. the dog sat by the door and the boy sat by the fire and the rain ran down the glass all night ';
  var AB='abcdefghijklmnopqrstuvwxyz ',K=27,ids=[],i,j;
  for(i=0;i<TEXT.length;i++){var c=AB.indexOf(TEXT[i]);if(c<0)c=26;if(c===26&&ids.length&&ids[ids.length-1]===26)continue;ids.push(c);}
  var CN=[],CI=[],NT=ids.length-1,L,P,steps,written='',scene;
  for(i=0;i<K;i++){CN.push(new Float64Array(K));CI.push(0);}
  for(i=0;i<NT;i++){CN[ids[i]][ids[i+1]]++;CI[ids[i]]++;}
  var surf=new Surface(27,3,1.8,1.4),rp=ramp([C.deep,C.blue,C.yellow]);
  function soft(){P=L.map(function(r){var m=-1e9,t=0,o=[];for(var k=0;k<K;k++)if(r[k]>m)m=r[k];for(k=0;k<K;k++){o.push(Math.exp(r[k]-m));t+=o[k];}return o.map(function(v){return v/t;});});}
  function loss(){var t=0;for(var a=0;a<K;a++)for(var b=0;b<K;b++)if(CN[a][b])t-=CN[a][b]*Math.log(P[a][b])/Math.LN2;return t/NT;}
  function train(n){for(var k=0;k<n;k++){soft();for(var a=0;a<K;a++)for(var b=0;b<K;b++)L[a][b]-=10*(CI[a]*P[a][b]-CN[a][b])/NT;}steps+=n;soft();write();}
  function write(){var a=AB.indexOf('t'),o='t';for(var k=0;k<58;k++){var r=Math.random(),b=0;for(;b<K-1;b++){r-=P[a][b];if(r<=0)break;}o+=AB[b];a=b;}written=o;show();}
  function show(){surf.fill(function(x,y){return Math.sqrt(P[clamp(Math.floor((x+3)/6*K),0,K-1)][clamp(Math.floor((y+3)/6*K),0,K-1)]);});
    var st=document.getElementById('lm-status');st.innerHTML='Training steps: <b>'+steps+'</b>. Average surprise: <b>'+loss().toFixed(2)+'</b> bits per letter. Pure guessing scores 4.75.<br>It writes: ';
    var q=document.createElement('b');q.textContent=written;st.appendChild(q);if(scene)scene.dirty=true;}
  function init(){L=[];for(var a=0;a<K;a++)L.push(new Float64Array(K));steps=0;soft();write();}
  document.getElementById('lm-5').addEventListener('click',function(){train(5);});
  document.getElementById('lm-100').addEventListener('click',function(){train(100);});
  document.getElementById('lm-write').addEventListener('click',write);
  document.getElementById('lm-reset').addEventListener('click',init);
  init();
  scene=makeScene(cv,{yaw:0.7,pitch:0.55,spin:true,cz:0.55,draw:function(s){floorFrame(s,surf.ext);surf.draw(s,rp);axes(s,surf,'this letter','next letter','how likely',C.yellow);}});
})();
