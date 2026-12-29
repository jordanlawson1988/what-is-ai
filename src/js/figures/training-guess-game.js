/* ---------- training: Shannon's guessing game, the reader against a letter model trained on this page ---------- */
(function(){
  var root=document.getElementById('gg-game');if(!root)return;
  var fig=root.closest('figure')||root,
      sentEl=document.getElementById('gg-sent'),score=document.getElementById('gg-score'),kb=document.getElementById('gg-kb'),
      status=document.getElementById('gg-status'),reveal=document.getElementById('gg-reveal'),next=document.getElementById('gg-new');
  var SENTENCES=['we walked home in the rain','the dog slept by the front door','please close the window tonight',
    'my sister baked a lemon cake','they planted roses in the garden','she forgot her keys on the table'];
  /*model-start*/
  /* Interpolated letter model, contexts of up to 4 characters, Witten-Bell weights:
     P(c|h) = (count(h c) + kinds(h) * P(c|shorter h)) / (count(h) + kinds(h)). */
  var AB='abcdefghijklmnopqrstuvwxyz ',ORDER=4;
  function clean(s){return s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z]+/g,' ').trim();}
  function train(corpus){
    var s=' '+clean(corpus)+' ',table=new Map();
    for(var i=1;i<s.length;i++){
      var c=AB.indexOf(s.charAt(i));
      for(var n=0;n<=ORDER&&n<=i;n++){
        var h=s.substring(i-n,i),e=table.get(h);
        if(!e){e={n:0,kinds:0,c:new Int32Array(27)};table.set(h,e);}
        if(!e.c[c])e.kinds++;
        e.c[c]++;e.n++;
      }
    }
    return table;
  }
  function probs(table,before){
    var P=new Float64Array(27),c;for(c=0;c<27;c++)P[c]=1/27;
    for(var n=0;n<=ORDER&&n<=before.length;n++){
      var e=table.get(before.slice(before.length-n));if(!e)break;
      for(c=0;c<27;c++)P[c]=(e.c[c]+e.kinds*P[c])/(e.n+e.kinds);
    }
    return P;
  }
  /* The model's ordering of the 27 characters, most likely first; ties go alphabetically, space last. */
  function ordering(P){var o=[];for(var c=0;c<27;c++)o.push(c);o.sort(function(a,b){return P[b]-P[a]||a-b;});return o.map(function(i){return AB.charAt(i);});}
  /*model-end*/

  var table=null,at=-1,sent='',free=0,pos=0,tried={},nTried=0,done=[],model=[],keys={};

  function el(tag,cls,txt){var x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x;}
  function name(c){return c===' '?'space':c;}
  function said(c){return c===' '?'a space':'“'+c+'”';}
  function times(n){return n+(n===1?' guess':' guesses');}

  function modelAt(i){
    if(!table)table=train(pageText());
    if(!model[i]){var o=ordering(probs(table,(' '+sent).slice(0,i+1)));model[i]={rank:o.indexOf(sent.charAt(i))+1,first:o[0]};}
    return model[i];
  }
  function ready(){if(!table){table=train(pageText());}}

  function load(k){
    at=(k+SENTENCES.length)%SENTENCES.length;sent=SENTENCES[at];
    free=sent.indexOf(' ')+1;pos=free;tried={};nTried=0;done=[];model=[];
    say(['The first word is free. Guess the next character: a letter or a space.']);
    draw();
  }
  function cell(c,cls){return el('span','gg-c'+(cls?' '+cls:''),c);}
  function draw(){
    sentEl.textContent='';
    var word=el('span','gg-w');
    for(var i=0;i<pos;i++){
      if(sent.charAt(i)===' '){word.appendChild(cell(' ','gg-sp'));sentEl.appendChild(word);word=el('span','gg-w');}
      else word.appendChild(cell(sent.charAt(i),i<free?'free':''));
    }
    sentEl.appendChild(word);
    /* The hidden part gives away its length and nothing about where the words break. */
    for(i=pos;i<sent.length;i++){var b=cell(i===pos?'?':'',i===pos?'now':'blank');(i===pos?word:sentEl).appendChild(b);}
    sentEl.setAttribute('aria-label',(pos<sent.length?'So far: '+sent.slice(0,pos)+'. '+(sent.length-pos)+' characters still hidden.':'The sentence was: '+sent+'.'));
    Object.keys(keys).forEach(function(c){
      var off=!!tried[c]||pos>=sent.length;
      keys[c].setAttribute('aria-disabled',off?'true':'false');
      keys[c].classList.toggle('tried',!!tried[c]);
      keys[c].setAttribute('aria-label',name(c)+(tried[c]?', tried, not it':''));
    });
    reveal.disabled=pos>=sent.length;
    var t=totals();
    score.textContent='';
    [['You',t.you],['Model',t.model]].forEach(function(r){
      var d=el('div','gg-s');d.appendChild(el('span','label',r[0].toUpperCase()));
      d.appendChild(el('b',null,t.n?(r[1]/t.n).toFixed(1):'-'));
      d.appendChild(el('span',null,'guesses per letter'));score.appendChild(d);
    });
  }
  function say(lines){status.textContent='';lines.forEach(function(t){status.appendChild(el('div',null,t));});}

  /* Revealed characters are left out of both averages, and then no winner is named. */
  function totals(){
    var t={n:0,you:0,model:0,yf:0,mf:0,rev:0};
    done.forEach(function(d){if(d.revealed){t.rev++;return;}t.n++;t.you+=d.you;t.model+=d.model;if(d.you===1)t.yf++;if(d.model===1)t.mf++;});
    return t;
  }
  function summary(){
    var t=totals(),lines=[];
    if(!t.n)return ['You revealed every character, so there is nothing to compare. Try a new sentence.'];
    var over=t.you+' guesses against the model’s '+t.model+' over '+t.n+(t.n===1?' character':' characters');
    if(t.rev)lines.push('You revealed '+t.rev+(t.rev===1?' character':' characters')+', so no winner this time. On the ones you guessed yourself: '+over+'.');
    else lines.push((t.you<t.model?'You needed fewer guesses than the model: ':t.you>t.model?'The model needed fewer guesses than you: ':'You and the model tied: ')+over+'.');
    lines.push('Right on the first try: you '+Math.round(100*t.yf/t.n)+'%, the model '+Math.round(100*t.mf/t.n)+'%.');
    return lines;
  }

  function advance(revealed){
    var c=sent.charAt(pos),m=modelAt(pos),you=nTried+1;
    done.push({you:you,model:m.rank,revealed:revealed});
    pos++;tried={};nTried=0;
    var lines=[(revealed?'It was '+said(c)+'. ':'Yes, '+said(c)+', in '+times(you)+'. ')+'The model needed '+times(m.rank)+'. Its first choice was '+(m.first===' '?'a space':m.first)+'.'];
    if(pos>=sent.length)lines=lines.concat(summary());
    say(lines);draw();
  }
  function guess(c){
    ready();if(at<0)load(0);
    if(pos>=sent.length||tried[c])return;
    if(c===sent.charAt(pos))advance(false);
    else{tried[c]=1;nTried++;say(['Not '+said(c)+'. Try another.']);draw();}
  }

  ['qwertyuiop','asdfghjkl','zxcvbnm',' '].forEach(function(row){
    var r=el('div','gg-row');
    row.split('').forEach(function(c){var b=el('button','gg-key'+(c===' '?' gg-space':''),name(c));b.type='button';b.dataset.c=c;keys[c]=b;r.appendChild(b);});
    kb.appendChild(r);
  });
  kb.addEventListener('click',function(ev){var b=ev.target.closest('button[data-c]');if(b)guess(b.dataset.c);});
  reveal.addEventListener('click',function(){ready();if(pos<sent.length){advance(true);if(reveal.disabled)next.focus({preventScroll:true});}});
  next.addEventListener('click',function(){ready();load(at+1);});
  /* Physical typing, only while focus is inside the figure. Shortcuts, Tab and button activation pass through. */
  fig.addEventListener('keydown',function(ev){
    if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.isComposing)return;
    var c=ev.key.length===1?ev.key.toLowerCase():'';
    if(!c||AB.indexOf(c)<0)return;
    if(c===' '&&ev.target.closest('button'))return;
    ev.preventDefault();if(!ev.repeat)guess(c);
  });

  load(0);
  /* Train when the figure comes into view, or at the first guess if that happens sooner. */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){if(en.some(function(x){return x.isIntersecting;})){io.disconnect();setTimeout(ready,0);}});
    io.observe(root);
  }
})();
