
/* ---------- attention 201: the parts of a Transformer ---------- */
(function(){
  var cv=document.getElementById('cv-tfb');if(!cv)return;
  var PT=[
   {k:'Tokens to vectors',h:0.32,c:C.brown,x:'Each token ID is swapped for its vector, and information about its position in the passage is added. From here on the model works only with these lists of numbers.'},
   {k:'Self-attention',h:0.5,c:C.blue,x:'Every token gathers information from the other tokens. A layer runs many attention patterns side by side, called heads, and each head can track a different kind of relationship. The result is added to the residual stream.'},
   {k:'Add and normalize',h:0.16,c:'#b9b6ae',x:'The output of each part is added back onto the vector that came in, instead of replacing it. This shortcut is the residual connection, and it is what keeps gradients flowing through a deep stack. Normalization then rescales the numbers so they stay in a stable range.'},
   {k:'Feed-forward network',h:0.6,c:C.deep,x:'A small two-layer network is applied to each token’s vector separately. Attention moves information between tokens, and this part processes what each token now holds. It contains most of a Transformer’s weights, typically two-thirds or more.'},
   {k:'Repeat, many layers',h:0.5,c:C.green,x:'Attention and feed-forward together make one layer. The original Transformer stacked 6 of them. Models with published designs now stack roughly 30 to 130: GPT-3 has 96 and the largest Llama 3 has 126. Probing studies suggest a rough trend in which word-level grammar is easiest to read out of lower layers and more abstract relations out of higher ones, though the information is spread across many layers.'},
   {k:'Scores for the next token',h:0.3,c:C.yellow,x:'The final vector at the last position is turned into one score for every token in the vocabulary. Softmax converts the scores into probabilities, one is chosen, and the whole process runs again with that token added.'}];
  var sel=1,faces=[],scene,chips=document.getElementById('tf-chips'),card=document.getElementById('tf-card'),TOT=0;PT.forEach(function(o){TOT+=o.h+0.05;});
  var btns=PT.map(function(o,i){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=o.k;b.addEventListener('click',function(){pick(i);});chips.appendChild(b);return b;});
  function pick(i){sel=i;btns.forEach(function(b,k){b.setAttribute('aria-pressed',k===i?'true':'false');});card.innerHTML='';var h=document.createElement('h3');h.textContent=PT[i].k;var p=document.createElement('p');p.textContent=PT[i].x;card.appendChild(h);card.appendChild(p);if(scene)scene.dirty=true;}
  scene=makeScene(cv,{yaw:0.5,pitch:0.3,spin:true,sway:true,cz:TOT/2,scale:function(s){return Math.min(s.w/4.6,s.h/3.9);},live:function(){return !RM;},
    tap:function(x,y){var i=boxAt(faces,x,y);if(i>=0)pick(i);},hover:function(x,y){return boxAt(faces,x,y)>=0;},
    draw:function(s,t){var ctx=s.ctx,wide=s.w>700,cx=wide?-0.4:-0.9,z=0,boxes=[];
      PT.forEach(function(o,i){boxes.push({x:cx,y:0,z:z,w:1.1,d:1.1,h:o.h,rgb:rgb(o.c),on:i===sel});z+=o.h+0.05;});faces=drawBoxes(s,boxes);
      line(s,[cx-0.8,-0.55,0],[cx-0.8,-0.55,TOT],C.yellow,2);if(!RM){var p=s.project(cx-0.8,-0.55,((t*0.25)%1)*TOT);ctx.beginPath();ctx.arc(p[0],p[1],4,0,6.283);ctx.fillStyle=C.yellow;ctx.fill();}
      ctx.font=(wide?'italic 17px ':'italic 14px ')+'"STIX Two Text", Georgia, serif';ctx.textAlign='left';ctx.textBaseline='middle';
      boxes.forEach(function(b,k){var best=null;[[b.x+0.55,-0.55],[b.x+0.55,0.55],[b.x-0.55,0.55],[b.x-0.55,-0.55]].forEach(function(c){var q=s.project(c[0],c[1],b.z+b.h/2);if(!best||q[0]>best[0])best=q;});
        ctx.fillStyle=k===sel?C.yellow:C.text;ctx.fillText(PT[k].k,Math.min(best[0]+10,s.w-ctx.measureText(PT[k].k).width-6),best[1]);});
    }});
  pick(1);
})();
