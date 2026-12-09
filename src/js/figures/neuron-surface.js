
/* ---------- neuron: the neuron as a surface ---------- */
(function(){
  var cv=document.getElementById('cv-neuron');if(!cv)return;
  var surf=new Surface(28,3,1.8,1.5),rp=ramp([C.deep,C.blue,C.yellow]),mode=1,scene;
  var w1=document.getElementById('n-w1'),w2=document.getElementById('n-w2'),b=document.getElementById('n-b');
  var live=document.getElementById('n-live'),fixed=document.getElementById('n-fixed'),sl=document.getElementById('n-sliders');
  function num(v){v=+v;return(v<0?'−':'')+Math.abs(v).toFixed(1);}
  function term(v,x,first){v=+v;var sign=v<0?' − ':(first?'':' + ');if(first&&v<0)sign='−';return sign+'<span class="cw">'+Math.abs(v).toFixed(1)+'</span>'+x;}
  function update(){
    var a=+w1.value,c=+w2.value,d=+b.value;
    if(mode===1){surf.fill(function(x,y){return sig(a*x+c*y+d);});
      live.innerHTML='<var class="co">output</var> = σ( '+term(a,'<var>x</var><sub>1</sub>',true)+term(c,'<var>x</var><sub>2</sub>',false)+term(d,'',false)+' )';
    }else if(mode===2){surf.fill(function(x){return sig(3*(x+1))-sig(3*(x-1));});
      live.innerHTML='<var class="co">output</var> = σ(3<var>x</var><sub>1</sub> + 3) − σ(3<var>x</var><sub>1</sub> − 3)';
    }else{surf.fill(function(x,y){return sig(9*(sig(3*(x+1))-sig(3*(x-1))+sig(3*(y+1))-sig(3*(y-1))-1.5));});
      live.innerHTML='<var class="co">output</var> = σ( 9 × (ridge along <var>x</var><sub>1</sub> + ridge along <var>x</var><sub>2</sub> − 1.5) )';}
    document.getElementById('n-w1-o').textContent=num(a);document.getElementById('n-w2-o').textContent=num(c);document.getElementById('n-b-o').textContent=num(d);
    if(scene)scene.dirty=true;
  }
  [w1,w2,b].forEach(function(el){el.addEventListener('input',update);});
  var btns=document.querySelectorAll('[data-mode]');
  btns.forEach(function(bt){bt.addEventListener('click',function(){mode=+bt.dataset.mode;btns.forEach(function(o){o.setAttribute('aria-pressed',o===bt?'true':'false');});
    sl.hidden=mode!==1;fixed.hidden=mode===1;
    fixed.textContent=mode===2?'Two neurons facing opposite ways. One switches on at the left edge of the ridge, and subtracting the other switches it off at the right edge.':'Four hidden neurons make two crossing ridges. A fifth neuron reads their sum and only fires where the ridges overlap.';
    update();});});
  update();
  scene=makeScene(cv,{yaw:0.65,pitch:0.5,spin:true,cz:0.6,draw:function(s){floorFrame(s,surf.ext);surf.draw(s,rp);axes(s,surf,'x₁','x₂','output',C.yellow);}});
})();
