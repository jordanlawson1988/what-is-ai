
/* ---------- lifecycle: the life of a model ---------- */
(function(){
  var cv=document.getElementById('cv-life');if(!cv)return;
  var S=[
   {k:'Data',h:0.22,c:C.brown,t:'Data: collect the text',x:'Before any learning, a lab gathers the material: a large share of the public web, books, computer code and licensed collections. It is filtered and cleaned, then chopped into tokens, the word pieces a model reads as numbers.',w:'Words you will hear: dataset, corpus, token.'},
   {k:'Pre-training',h:1.5,c:C.blue,t:'Pre-training: learn language by predicting it',x:'The model reads the collected text and predicts the next token, over and over, adjusting its weights by gradient descent each time. Nobody labels anything, because the text supplies its own right answers. That is called self-supervised learning. This is the most expensive stage of building a model and can run for months on thousands of chips. Meta, for example, pre-trained its largest Llama 3 model on 15.6 trillion tokens using up to 16,000 graphics chips. What comes out is a base model. It can continue any text, but it does not yet behave like an assistant.',w:'Words you will hear: self-supervised, base model, pre-trained model, parameters.'},
   {k:'Post-training',h:0.62,c:C.deep,t:'Post-training: teach it how to behave',x:'Everything done to the base model afterward. Supervised fine-tuning continues training on curated examples of good answers. Preference optimization comes next. In classic RLHF, people compare pairs of answers, a separate reward model learns to predict which they prefer, and reinforcement learning tunes the main model to score well on that learned reward. A newer method called DPO reaches the same goal without the separate reward model. Reasoning models add reinforcement learning on tasks a computer can check, such as a maths answer or code that has to pass its tests. Large models are also distilled into smaller, cheaper ones. Some labs publish the written principles they train toward, such as Anthropic\u2019s constitution for Claude and OpenAI\u2019s Model Spec, but closed labs publish few details of their exact recipes.',w:'Words you will hear: supervised fine-tuning (SFT), RLHF, DPO, reward model, distillation.'},
   {k:'Evaluation',h:0.3,c:C.green,t:'Evaluation: test it, all the way through',x:'Evaluation runs throughout development and again before release. It includes the loss on held-out text during training, capability benchmarks (fixed sets of test questions), safety tests, and red teaming, where people try to make the model fail. One known trap is contamination, when benchmark questions leak into the training data and inflate the score.',w:'Words you will hear: evals, benchmark, held-out set, red teaming, contamination.'},
   {k:'Inference',h:0.34,c:C.yellow,t:'Inference: the model at work',x:'Inference is every time the finished model is used. Its weights are frozen. Your prompt goes in, the model predicts one token at a time, and the answer comes out. Nothing you type changes the weights of the model you are talking to. It can still adapt within a conversation by using what is in its context window, which is called in-context learning. One answer is cheap next to training, but added up over millions of users, the computing spent on inference can match or exceed what training cost.',w:'Words you will hear: prompt, context window, in-context learning, tokens per second, serving.'}
  ];
  var sel=1,hov=-1,faces=[],scene,chips=document.getElementById('lf-chips'),card=document.getElementById('lf-card');
  var boxes=S.map(function(o,i){return{x:(i-2)*1.15,y:0,z:0,w:0.8,d:0.8,h:o.h,rgb:rgb(o.c)};});
  var btns=S.map(function(o,i){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=o.k;b.addEventListener('click',function(){select(i);});chips.appendChild(b);return b;});
  function select(i){sel=i;btns.forEach(function(b,k){b.setAttribute('aria-pressed',k===i?'true':'false');});
    card.innerHTML='';var h=document.createElement('h3');h.textContent=S[i].t;var p=document.createElement('p');p.textContent=S[i].x;var w=document.createElement('p');w.className='where';w.textContent=S[i].w;
    [h,p,w].forEach(function(n){card.appendChild(n);});if(scene)scene.dirty=true;}
  scene=makeScene(cv,{yaw:0.22,pitch:0.42,spin:true,sway:true,cz:0.45,scale:function(s){return Math.min(s.w/6.2,s.h/3.3)/1.05;},
    live:function(){return !RM;},
    tap:function(x,y){var i=boxAt(faces,x,y);if(i>=0)select(i);},
    hover:function(x,y){var i=boxAt(faces,x,y);hov=i;return i>=0;},
    draw:function(s,t){var ctx=s.ctx,wide=s.w>700;
      line(s,[-2.95,-0.62,0],[2.95,-0.62,0],'rgba(155,166,179,0.5)',1);
      if(!RM){var u=(t*0.18)%1.2;if(u<=1){var p=s.project(-2.95+5.9*u,-0.62,0);ctx.beginPath();ctx.arc(p[0],p[1],3.5,0,6.283);ctx.fillStyle=C.yellow;ctx.fill();}}
      boxes.forEach(function(b,i){b.on=i===sel;});faces=drawBoxes(s,boxes);
      ctx.font=(wide?'italic 17px ':'italic 13.5px ')+'"STIX Two Text", Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
      var base=0,ps=boxes.map(function(b){var p=s.project(b.x,-0.62,0);if(p[1]>base)base=p[1];return p;});
      boxes.forEach(function(b,i){ctx.fillStyle=i===sel?C.yellow:C.text;ctx.fillText(S[i].k,ps[i][0],base+(wide?22:(i%2?36:18)));});
    }});
  select(1);
})();
