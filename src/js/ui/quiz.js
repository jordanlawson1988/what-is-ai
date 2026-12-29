/* ---------- check yourself: a quiz at the end of a section, and a guess before some figures ----------
   QUIZ and GUESS are data files listed before this one. Runs after chapters.js, which builds .ch-end. */
(function(){
  var quiz=typeof QUIZ!=='undefined'?QUIZ:{},guesses=typeof GUESS!=='undefined'?GUESS:{},KEY='wia-quiz';
  function mk(tag,cls,txt){var x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x;}
  function btn(cls,txt){var b=mk('button',cls,txt);b.type='button';return b;}
  function load(){try{var o=JSON.parse(localStorage.getItem(KEY));return o&&typeof o==='object'?o:{};}catch(e){return {};}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(results));}catch(e){}}
  var results=load();

  /* ----- the marks on the path ----- */
  var line=null;
  function progress(){
    var cards=[].filter.call(document.querySelectorAll('#path .ch-card'),function(a){return quiz[a.getAttribute('href').slice(1)];});
    var n=0,numbered=true;
    cards.forEach(function(a){
      var id=a.getAttribute('href').slice(1),badge=a.querySelector('.badge');
      if(!badge||!/^\d+$/.test(badge.textContent))numbered=false;
      if(!results[id])return;
      n++;
      var top=a.querySelector('.ch-card-top');
      if(top&&!top.querySelector('.quiz-done'))top.insertBefore(mk('span','quiz-done','Done'),top.querySelector('.depths'));
    });
    var head=document.querySelector('#path .path-head');
    if(!head||!n)return;
    if(!line){line=mk('p','quiz-count');head.appendChild(line);}
    line.textContent=n+' of '+cards.length+(numbered?' chapters':' sections')+' checked';
  }

  /* ----- the quiz ----- */
  function build(id,sec,list){
    var box=mk('div','quiz'),answered=0,right=0,groups=[];
    box.appendChild(mk('h3','sub','Check yourself'));
    var past=results[id],was=past?mk('p','quiz-was','You have checked this one before: '+past.r+' of '+past.n+' right.'):null;
    if(was)box.appendChild(was);
    var foot=mk('div','quiz-foot'),tally=mk('p','quiz-tally'),again=btn('btn','Try again');
    tally.setAttribute('aria-live','polite');again.hidden=true;
    list.forEach(function(item,qi){
      var g=mk('div','quiz-q'),qid='quiz-'+id+'-'+qi,q=mk('p','quiz-ask',item.q),opts=mk('div','quiz-opts'),why=mk('div','quiz-why'),locked=false,bs=[];
      q.id=qid;g.setAttribute('role','group');g.setAttribute('aria-labelledby',qid);why.setAttribute('aria-live','polite');
      item.a.forEach(function(text,i){
        var b=btn('quiz-opt');b.appendChild(mk('span','quiz-t',text));
        b.addEventListener('click',function(){
          if(locked)return;locked=true;answered++;
          var ok=i===item.c;if(ok)right++;
          bs.forEach(function(o,j){
            o.setAttribute('aria-disabled','true');
            if(j===i){o.classList.add(ok?'is-right':'is-wrong');o.setAttribute('aria-pressed','true');o.appendChild(mk('span','quiz-mark',ok?'Right':'Wrong'));}
            else if(j===item.c){o.classList.add('is-right');o.appendChild(mk('span','quiz-mark','Right answer'));}
          });
          why.appendChild(mk('p',null,(ok?'Right. ':'Not this one. ')+item.w));
          count();
        });
        bs.push(b);opts.appendChild(b);
      });
      g.appendChild(q);g.appendChild(opts);g.appendChild(why);box.appendChild(g);
      groups.push(function(){locked=false;why.textContent='';bs.forEach(function(o){o.removeAttribute('aria-disabled');o.removeAttribute('aria-pressed');o.classList.remove('is-right','is-wrong');var m=o.querySelector('.quiz-mark');if(m)m.remove();});});
    });
    function count(){
      tally.textContent=answered?right+' of '+answered+' right'+(answered<list.length?' so far':''):'';
      if(answered===list.length){again.hidden=false;if(was){was.remove();was=null;}results[id]={r:right,n:list.length};save();progress();}
    }
    again.addEventListener('click',function(){
      answered=0;right=0;groups.forEach(function(f){f();});again.hidden=true;count();
      var first=box.querySelector('.quiz-opt');if(first)first.focus();
    });
    foot.appendChild(tally);foot.appendChild(again);box.appendChild(foot);
    var end=sec.querySelector(':scope > .ch-end');
    if(end)sec.insertBefore(box,end);else sec.appendChild(box);
  }

  /* ----- guess first ----- */
  function ahead(id,g){
    var target=document.getElementById(g.fig),figure=target&&target.closest('figure');
    if(!figure)return;
    var box=mk('div','guess'),qid='guess-'+id,q=mk('p','quiz-ask',g.q),opts=mk('div','quiz-opts'),out=mk('div','guess-out'),go=mk('p'),res=mk('div','quiz-why'),
        ask=btn('btn','Was I right?'),chosen=-1,shown=false,bs=[];
    q.id=qid;box.setAttribute('role','group');box.setAttribute('aria-labelledby',qid);out.setAttribute('aria-live','polite');res.setAttribute('aria-live','polite');ask.hidden=true;
    box.appendChild(mk('span','label','GUESS FIRST'));box.appendChild(q);
    g.a.forEach(function(text,i){
      var b=btn('quiz-opt');b.appendChild(mk('span','quiz-t',text));b.setAttribute('aria-pressed','false');
      b.addEventListener('click',function(){
        if(shown)return;chosen=i;
        bs.forEach(function(o,j){o.setAttribute('aria-pressed',j===i?'true':'false');var m=o.querySelector('.quiz-mark');if(m)m.remove();});
        b.appendChild(mk('span','quiz-mark','Your guess'));
        if(!go.textContent){go.textContent=g.go;out.appendChild(go);}
        ask.hidden=false;
      });
      bs.push(b);opts.appendChild(b);
    });
    ask.addEventListener('click',function(){
      if(shown||chosen<0)return;shown=true;
      var ok=chosen===g.c;
      bs.forEach(function(o,j){
        o.setAttribute('aria-disabled','true');var m=o.querySelector('.quiz-mark');
        if(j===chosen){o.classList.add(ok?'is-right':'is-wrong');m.textContent=ok?'Your guess: right':'Your guess: wrong';}
        else if(j===g.c){o.classList.add('is-right');o.appendChild(mk('span','quiz-mark','Right answer'));}
      });
      res.appendChild(mk('p',null,(ok?'You were right. ':'Not quite. ')+g.w));
      /* The button goes away, so focus moves to the chosen option. */
      bs[chosen].focus({preventScroll:true});ask.hidden=true;
    });
    box.appendChild(opts);box.appendChild(out);box.appendChild(ask);box.appendChild(res);
    figure.parentNode.insertBefore(box,figure);
  }

  Object.keys(guesses).forEach(function(id){ahead(id,guesses[id]);});
  Object.keys(quiz).forEach(function(id){var sec=document.getElementById(id);if(sec&&quiz[id].length)build(id,sec,quiz[id]);});
  progress();
})();
