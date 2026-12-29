
/* ---------- contents: routes by interest, with links straight into 201 and 301 ---------- */
/* One list of sections, shared by the contents menu and the notes drawer: [id, title, description, chapter number, has 201 and 301]. */
var SECTIONS=[
 ['The big picture',[
  ['grown','Written software and grown software','The opening figure: how an AI model differs from an ordinary program.'],
  ['what-is-ai','What is AI?','Plain definitions, and why a model is judged on data it has not seen.'],
  ['what-is-llm','What is an LLM?','A next-word predictor, with a small one you can type into.'],
  ['lifecycle','How a model is made, then used','Pre-training, post-training and inference, in order.'],
  ['history','Where the idea came from','A timeline from Alan Turing in 1936 to today.'],
  ['compute','Why it works now: compute','How much computing power the recent progress took, and what it uses in electricity.'],
  ['map','How it all fits together','The whole system as a tower you can tap through, layer by layer.'],
  ['path','The path','All seventeen chapters in order, with a switch that opens every 201 or 301 block.']]],
 ['The chapters',[
  ['neuron','A neuron is a small function','The building block, and how layers of them make a network.',1,1],
  ['descent','Gradient descent (rolling downhill)','How a model improves by taking many small steps downhill.',2,1],
  ['backprop','Backpropagation','How each weight finds out its share of a mistake.',3,1],
  ['conv','Convolutional networks','How machines learned to see.',4,1],
  ['diffusion','Diffusion','How machines learned to draw, by removing noise.',5,1],
  ['tokens','Tokenization','How text is cut into the pieces a model reads.',6,1],
  ['attention','Words as vectors, and attention','How words become numbers, and how a Transformer relates them.',7,1],
  ['heads','Attention heads','Many questions asked of a sentence at once, and what they cost in memory.',8,1],
  ['transformer','The Transformer','Attention and feed-forward layers stacked into one model, and where its weights live.',9,1],
  ['training','Training a language model','Learning to predict the next word, and what scale adds.',10,1],
  ['reinforcement','Reinforcement learning','Learning from reward, and how human feedback shapes a model.',11,1],
  ['reasoning','Reasoning models','Writing out the working before answering, and what that buys.',12,1],
  ['retrieval','Retrieval','Giving a model something to read before it answers.',13,1],
  ['harness','Skills and harnesses','Getting better answers, and the software that lets a model use tools.',14,1],
  ['evals','Evaluation','How to tell whether a model is any good.',15,1],
  ['interp','Interpretability','Looking inside a trained model.',16,1],
  ['safety','Safety and alignment','Getting a model to do what we mean, and what happens when it does not.',17,1]]],
 ['Reference',[
  ['people','The people','Who did what, and where to read more about each.'],
  ['terms','The vocabulary','The field’s common terms in plain words.']]]
];
/* Set by notes-drawer.js when the notes API is reachable: openNotes(sectionId) opens the drawer on that section. */
var openNotes=null;
(function(){
  var host=document.getElementById('toc'),host2=document.getElementById('toc2'),dlg=document.getElementById('toc-dlg'),fab=document.getElementById('toc-fab');if(!host)return;
  SECTIONS[1][1].map(function(e){return e[0];}).forEach(function(id){var t=document.querySelectorAll('#'+id+' .tiers > .tier');if(t[0])t[0].id=id+'-201';if(t[1])t[1].id=id+'-301';});
  var S=SECTIONS;
  var R=[
   ['new','I’m new to AI','Start with the big picture, in this order. Every chapter opens at its 101 level.',['grown','what-is-ai','what-is-llm','lifecycle','history','map','neuron','terms']],
   ['learn','How models learn','The math builds up in this order. Tap 201 on any row to go straight to the working.',['neuron','descent','backprop','conv','diffusion','transformer','training','reinforcement','reasoning']],
   ['chat','How chatbots work','From the text you type to the answer you get back.',['what-is-llm','tokens','attention','heads','transformer','training','lifecycle','reasoning','retrieval','harness']],
   ['trust','Can I trust it?','Why models make things up, how they are tested, and what could go wrong.',['training','reasoning','evals','interp','safety','compute']],
   ['hist','History and people','Who built this, when, and what made it possible.',['history','compute','conv','people']],
   ['work','Using AI at work','What surrounds a model in a real product, and the words people use for it.',['lifecycle','tokens','retrieval','harness','evals','safety','terms']],
   ['deb','Research debates','Each link opens a chapter’s 301 block, which ends with points and counterpoints from published papers.',SECTIONS[1][1].map(function(e){return e[0]+'-301';})],
   ['all','Everything','',null]
  ];
  var E={},ORDER=[];S.forEach(function(g){g[1].forEach(function(e){E[e[0]]={t:e[1],d:e[2],n:e[3]||0,lv:!!e[4]};ORDER.push(e[0]);});});
  ORDER.forEach(function(id){if(!E[id].lv)return;var d=document.getElementById(id+'-301'),tt=d&&d.querySelector('.tt');if(tt)E[id+'-301']={t:tt.textContent,d:'The 301 block of chapter '+E[id].n+', '+E[id].t+'.',n:0,lv:false};});
  function el(tag,cls,txt){var x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x;}
  function row(id){var e=E[id],li=el('li');if(!e)return li;li.dataset.id=id;if(e.n)li.appendChild(el('span','toc-n',e.n));
    var a=el('a','toc-a');a.href='#'+id;a.dataset.go=id;a.appendChild(el('span','t',e.t));a.appendChild(el('span','d',e.d));li.appendChild(a);
    if(e.lv){var w=el('span','toc-lvs');['201','301'].forEach(function(l){var b=el('a','toc-lv',l);b.href='#'+id+'-'+l;b.dataset.go=id+'-'+l;b.setAttribute('aria-label',e.t+', '+l+' level');w.appendChild(b);});li.appendChild(w);}
    return li;}
  function go(id){var t=document.getElementById(id);if(!t)return;if(t.tagName==='DETAILS')t.open=true;if(dlg&&dlg.open)dlg.close();
    var f=t.tagName==='DETAILS'?t.querySelector('summary'):t;if(f.tagName!=='SUMMARY'&&!f.hasAttribute('tabindex'))f.setAttribute('tabindex','-1');
    requestAnimationFrame(function(){requestAnimationFrame(function(){var far=Math.abs(t.getBoundingClientRect().top)>innerHeight*3;
      t.scrollIntoView({behavior:(RM||far)?'instant':'smooth',block:'start'});try{f.focus({preventScroll:true});}catch(err){}});});}
  function build(root,inline){var cur=inline?null:'all',chips=el('div','toc-chips'),out=el('div');chips.setAttribute('role','group');chips.setAttribute('aria-label','Show sections by interest');
    if(inline){root.appendChild(el('h2','toc-h','Contents'));root.appendChild(el('p','toc-sub','Pick what you are here for, and the page lists where to go.'));}
    R.forEach(function(r){var b=el('button','btn',r[1]);b.type='button';b.dataset.r=r[0];b.setAttribute('aria-pressed','false');chips.appendChild(b);});
    root.appendChild(chips);root.appendChild(out);
    function draw(here){out.textContent='';chips.querySelectorAll('.btn').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.r===cur?'true':'false');});if(!cur)return;
      var r=R.filter(function(x){return x[0]===cur;})[0];
      if(r[3]){out.appendChild(el('p','toc-note',r[2]));var ul=el('ol','toc-list');r[3].forEach(function(id){ul.appendChild(row(id));});out.appendChild(ul);}
      else S.forEach(function(g){out.appendChild(el('h3','toc-g',g[0]));var ul=el('ul','toc-list');g[1].forEach(function(e){ul.appendChild(row(e[0]));});out.appendChild(ul);});
      if(here){var li=out.querySelector('li[data-id="'+here+'"]');if(li){li.classList.add('cur');li.scrollIntoView({block:'center'});}}}
    chips.addEventListener('click',function(ev){var b=ev.target.closest('.btn');if(!b)return;cur=(inline&&cur===b.dataset.r)?null:b.dataset.r;draw();});
    root.addEventListener('click',function(ev){var a=ev.target.closest('a[data-go]');if(!a)return;ev.preventDefault();go(a.dataset.go);});
    draw();return{show:function(k,here){cur=k;draw(here);}};}
  var inline=build(host,true);
  /* Route buttons in the hero: pick that route in the menu, then go to its first section outside the hero. */
  document.querySelectorAll('[data-route]').forEach(function(a){a.addEventListener('click',function(ev){
    var r=R.filter(function(x){return x[0]===a.dataset.route;})[0];if(!r||!r[3])return;ev.preventDefault();inline.show(r[0]);
    var first=r[3].filter(function(id){var t=document.getElementById(id);return t&&!t.closest('.hero');})[0];if(first)go(first);});});
  if(!dlg||!fab||!dlg.showModal)return;
  var panel=build(host2,false);
  function where(){var best=null;ORDER.forEach(function(id){var t=document.getElementById(id);if(t&&t.getBoundingClientRect().top<=innerHeight*0.45)best=id;});return best;}
  function openMenu(){var h=where();dlg.showModal();panel.show('all',h);}
  fab.addEventListener('click',openMenu);
  var tb=document.getElementById('tb-contents');if(tb)tb.addEventListener('click',openMenu);
  document.getElementById('toc-close').addEventListener('click',function(){dlg.close();});
  dlg.addEventListener('click',function(ev){if(ev.target===dlg)dlg.close();});
  if('IntersectionObserver' in window)new IntersectionObserver(function(en){fab.hidden=en[0].isIntersecting;}).observe(host);else fab.hidden=false;
})();
