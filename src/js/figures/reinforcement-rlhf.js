
/* ---------- reinforcement 301: the RLHF pipeline ---------- */
(function(){
  var cv=document.getElementById('cv-rlhf');if(!cv)return;
  var S=[{k:'Two answers',h:0.4,c:C.blue,x:'The language model, already fine-tuned on good examples, is given a prompt and writes two or more different answers to it.'},
   {k:'A person picks',h:0.3,c:'#b9b6ae',x:'A human rater compares the answers and says which is better. This is repeated for many thousands of prompts. Comparisons are used because choosing between two answers is easier and more consistent than scoring one, though raters still disagree. In OpenAI\u2019s InstructGPT study, trained raters agreed with each other about 73 percent of the time.'},
   {k:'Reward model',h:0.8,c:C.brown,x:'A second neural network, the reward model, is trained on those comparisons until it can predict which answer a person would prefer. It turns any answer into a single score. From here on it stands in for the people.'},
   {k:'Tuning',h:1.2,c:C.yellow,x:'Reinforcement learning, usually an algorithm called PPO, adjusts the language model so that its answers score higher with the reward model. A penalty keeps it from drifting too far from where it started, because a model that chases the score too hard learns to exploit the reward model\u2019s blind spots.'}];
  var sel=2,faces=[],scene,chips=document.getElementById('rh-chips'),card=document.getElementById('rh-card');
  var boxes=S.map(function(o,i){return{x:(i-1.5)*1.25,y:0,z:0,w:0.85,d:0.85,h:o.h,rgb:rgb(o.c)};});
  var btns=S.map(function(o,i){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=o.k;b.addEventListener('click',function(){pick(i);});chips.appendChild(b);return b;});
  function pick(i){sel=i;btns.forEach(function(b,k){b.setAttribute('aria-pressed',k===i?'true':'false');});card.innerHTML='';var h=document.createElement('h3');h.textContent=(i+1)+'. '+S[i].k;var p=document.createElement('p');p.textContent=S[i].x;card.appendChild(h);card.appendChild(p);if(scene)scene.dirty=true;}
  scene=makeScene(cv,{yaw:0.22,pitch:0.4,spin:true,sway:true,cz:0.4,scale:function(s){return Math.min(s.w/5.6,s.h/3.2)/1.05;},live:function(){return !RM;},
    tap:function(x,y){var i=boxAt(faces,x,y);if(i>=0)pick(i);},hover:function(x,y){return boxAt(faces,x,y)>=0;},
    draw:function(s,t){var ctx=s.ctx,wide=s.w>700;line(s,[-2.6,-0.65,0],[2.6,-0.65,0],'rgba(155,166,179,0.5)',1);line(s,[2.6,-0.65,0],[2.6,0.9,0],'rgba(246,220,107,0.5)',1);line(s,[2.6,0.9,0],[-2.6,0.9,0],'rgba(246,220,107,0.5)',1);line(s,[-2.6,0.9,0],[-2.6,-0.65,0],'rgba(246,220,107,0.5)',1);
      if(!RM){var u=(t*0.16)%1,q=u<0.5?[-2.6+10.4*u,-0.65]:[2.6-10.4*(u-0.5),0.9],p=s.project(q[0],q[1],0);ctx.beginPath();ctx.arc(p[0],p[1],3.5,0,6.283);ctx.fillStyle=C.yellow;ctx.fill();}
      boxes.forEach(function(b,i){b.on=i===sel;});faces=drawBoxes(s,boxes);
      ctx.font=(wide?'italic 17px ':'italic 13.5px ')+'"STIX Two Text", Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
      var base=0,ps=boxes.map(function(b){var p=s.project(b.x,-0.65,0);if(p[1]>base)base=p[1];return p;});boxes.forEach(function(b,i){ctx.fillStyle=i===sel?C.yellow:C.text;ctx.fillText(S[i].k,ps[i][0],base+(wide?22:(i%2?36:18)));});
    }});
  pick(2);
})();
