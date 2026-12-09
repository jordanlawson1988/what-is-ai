
/* ---------- what-is-llm: next-word demo (illustrative numbers) ---------- */
(function(){
  var text=document.getElementById('nw-text');if(!text)return;
  var bars=document.getElementById('nw-bars'),add=document.getElementById('nw-add'),reset=document.getElementById('nw-reset');
  var START='After the game, the whole team went out for';
  var STEPS=[[['pizza',46],['dinner',27],['ice',12],['a',9]],[['and',38],['.',31],['at',17],['to',8]],[['ice',41],['then',22],['wings',14],['a',11]],[['cream',96],['water',2],['skating',1],['cubes',1]],[['.',71],['at',12],['to',9],['afterward',5]]];
  var at=0;
  function render(){
    text.textContent=START;
    for(var i=0;i<at;i++){var w=STEPS[i][0][0],b=document.createElement('b');b.textContent=(w==='.'?'':' ')+w;text.appendChild(b);}
    bars.innerHTML='';
    if(at>=STEPS.length){var d=document.createElement('p');d.className='nw-done';d.textContent='Five predictions made one sentence. A chat answer is built the same way, a piece at a time.';bars.appendChild(d);add.disabled=true;return;}
    var c=document.createElement('span');c.className='caret';text.appendChild(c);add.disabled=false;
    STEPS[at].forEach(function(o,k){var r=document.createElement('div');r.className='nw-row'+(k===0?' top':'');
      var w=document.createElement('span');w.className='w';w.textContent=o[0]==='.'?'end the sentence':o[0];
      var bar=document.createElement('span');bar.className='bar';var f=document.createElement('i');f.style.width=o[1]+'%';bar.appendChild(f);
      var pc=document.createElement('span');pc.className='pc';pc.textContent=o[1]+'%';
      r.appendChild(w);r.appendChild(bar);r.appendChild(pc);bars.appendChild(r);});
  }
  add.addEventListener('click',function(){if(at<STEPS.length){at++;render();}});
  reset.addEventListener('click',function(){at=0;render();});
  render();
})();
