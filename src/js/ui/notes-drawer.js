/* ---------- community notes: a drawer of reader notes, votes and replies, served by /api ---------- */
(function(){
  var tab=document.getElementById('nt-tab'),dr=document.getElementById('nt-drawer');if(!tab||!dr)return;
  /* Opened from a file there is no API, so the feature is not rendered at all. */
  if(!/^https?:$/.test(location.protocol)||!window.fetch){tab.remove();dr.remove();return;}
  tab.hidden=false;
  /* The tab floats over the page. While it would sit on one of the opening buttons it steps aside. */
  var ways=document.querySelector('.routes'),due=false;
  function yieldTab(){
    due=false;var t=tab.getBoundingClientRect();
    tab.classList.toggle('nt-yield',[].some.call(ways.children,function(a){var r=a.getBoundingClientRect();return t.left<r.right&&t.right>r.left&&t.top+6<r.bottom&&t.bottom-6>r.top;}));
  }
  function askYield(){if(!due){due=true;requestAnimationFrame(yieldTab);}}
  if(ways){addEventListener('scroll',askYield,{passive:true});addEventListener('resize',askYield);askYield();}
  function $(id){return document.getElementById(id);}
  function h(tag,cls,txt){var x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x;}
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k)||'';if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return '';}
  var GENERIC='That did not go through. Try again.';
  var COPY={rate_limited:'You are posting quickly. Try again in a few minutes.',bad_name:'Add a display name of 2 to 32 characters.',bad_body:'Write something first, and keep it under the limit.',too_many_links:'A note can hold up to 2 links.',own_note:'You cannot vote on your own note.'};
  var PLACEHOLDER={note:'Add a note about this section.',suggestion:'Suggest a change to this section.'};
  var root=document.documentElement,list=$('nt-list'),sel=$('nt-section'),live=$('nt-live'),err=$('nt-err'),nameIn=$('nt-name'),bodyIn=$('nt-body'),scroller=$('nt-scroll');
  var IDS=[];SECTIONS.forEach(function(g){g[1].forEach(function(e){IDS.push(e[0]);});});
  var token=store('wia-mod');
  var st={section:IDS[0],chosen:false,open:false,notes:[],config:null,mod:false,filter:'all',sort:'top',kind:null,replyTo:null,replyText:'',ask:null,pick:null,truncated:false,state:'loading',name:store('wia-name'),counts:{},built:false,posting:false};
  nameIn.value=st.name;

  /* ----- section list, read from the one shared list the contents menu uses ----- */
  SECTIONS.forEach(function(g){var og=h('optgroup');og.label=g[0];g[1].forEach(function(e){var o=h('option',null,e[1]);o.value=e[0];og.appendChild(o);});sel.appendChild(og);});
  sel.value=st.section;

  /* ----- talking to the API ----- */
  function api(path,method,body,withToken){
    var hd={},o={method:method||'GET',credentials:'same-origin',headers:hd};
    if(withToken&&token)hd['x-mod-token']=token;
    if(body!==undefined){hd['Content-Type']='application/json';o.body=JSON.stringify(body);}
    return fetch(path,o).then(function(r){return r.json().catch(function(){return {};}).then(function(j){
      if(!r.ok){var e=new Error('http '+r.status);e.status=r.status;e.code=j&&j.error&&j.error.code;throw e;}return j;});});
  }
  function msg(e){return (e&&COPY[e.code])||GENERIC;}
  var liveTimer=0;
  function say(text,bad){clearTimeout(liveTimer);live.textContent='';setTimeout(function(){live.textContent=text;live.classList.toggle('bad',!!bad);},30);liveTimer=setTimeout(function(){live.textContent='';},7000);}

  /* ----- the tab and its count ----- */
  var viewId=null;
  function inView(){var best=IDS[0];IDS.forEach(function(id){var t=document.getElementById(id);if(t&&t.getBoundingClientRect().top<=innerHeight*0.45)best=id;});return best;}
  function updateTab(){
    var n=st.counts[viewId||IDS[0]]||0;$('nt-tab-n').textContent=n?String(n):'';
    tab.setAttribute('aria-label',n?'Open notes, '+n+(n===1?' note':' notes')+' on this section':'Open notes');}
  var scrollQueued=false;
  addEventListener('scroll',function(){if(st.open||scrollQueued)return;scrollQueued=true;requestAnimationFrame(function(){scrollQueued=false;var v=inView();if(v!==viewId){viewId=v;updateTab();}});},{passive:true});
  function loadCounts(){api('/api/notes?counts=1').then(function(j){st.counts=j.counts||{};updateTab();}).catch(function(){});}
  function afterLoad(f){if(document.readyState==='complete')f();else addEventListener('load',f,{once:true});}
  afterLoad(function(){viewId=inView();if(window.requestIdleCallback)requestIdleCallback(loadCounts,{timeout:3000});else setTimeout(loadCounts,1500);});

  /* ----- open and close ----- */
  function setSection(id,keepScroll){st.section=id;sel.value=id;st.replyTo=null;st.ask=null;st.pick=null;$('nt-go').href='#'+id;load(false);if(!keepScroll)scroller.scrollTop=0;}
  function open(){
    st.open=true;var moved=false;if(!st.chosen){var v=inView();if(v!==st.section){moved=true;setSection(v);}}
    $('nt-go').href='#'+st.section;if(bodyIn.value.trim())setComp(true,false);
    dr.removeAttribute('inert');root.classList.add('nt-open');tab.setAttribute('aria-expanded','true');tab.classList.add('nt-away');
    if(!moved)load(st.state==='ready');
    startLive();$('nt-close').focus();}
  function close(focusTab){
    st.open=false;stopLive();root.classList.remove('nt-open');tab.classList.remove('nt-away');tab.setAttribute('aria-expanded','false');
    viewId=inView();updateTab();if(focusTab!==false)tab.focus();dr.setAttribute('inert','');}
  tab.addEventListener('click',open);
  /* Other ways in (the top bar button, the path card, the end of each chapter) call this. With an id it opens on that section. */
  openNotes=function(id){var c=st.chosen;if(id&&IDS.indexOf(id)>=0){st.chosen=true;if(id!==st.section)setSection(id);}open();st.chosen=c;};
  $('nt-close').addEventListener('click',function(){close();});
  dr.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&st.open){ev.preventDefault();close();}});
  sel.addEventListener('change',function(){st.chosen=true;setSection(sel.value);});
  $('nt-go').addEventListener('click',function(ev){ev.preventDefault();var t=document.getElementById(st.section);if(!t)return;
    if(innerWidth<=600)close(false);t.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});});

  /* ----- loading a section ----- */
  var seq=0,lastFetch=0;
  function load(quiet){
    var my=++seq,sec=st.section;lastFetch=Date.now();
    if(!quiet){st.state='loading';draw();}
    return api('/api/notes?section='+encodeURIComponent(sec),'GET',undefined,true).then(function(j){
      if(my!==seq)return;
      st.config=j.config||st.config;st.mod=!!(j.you&&j.you.mod);st.notes=j.notes||[];st.truncated=!!j.truncated;st.state='ready';
      if(token&&!st.mod){token='';store('wia-mod',null);say('That moderator token was not accepted.',true);}
      if(!st.truncated)st.counts[sec]=countVisible(st.notes);
      build();drawMod();draw();updateTab();
    }).catch(function(){if(my!==seq)return;if(quiet&&st.state==='ready')return;st.state='error';draw();});
  }
  function countVisible(ns){var c=0;ns.forEach(function(n){if(n.hidden)return;c++;(n.replies||[]).forEach(function(r){if(!r.hidden)c++;});});return c;}

  /* ----- what depends on the server's config: kinds, reactions, limits ----- */
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function build(){
    var c=st.config;if(!c||st.built)return;st.built=true;
    var f=$('nt-filter'),k=$('nt-kind'),em=$('nt-emoji');
    function chip(label,val){var b=h('button','btn',label);b.type='button';b.dataset.filter=val;b.setAttribute('aria-pressed','false');f.appendChild(b);}
    chip('All','all');c.kinds.forEach(function(x){chip(cap(x)+'s',x);});
    c.kinds.forEach(function(x){var b=h('button','btn',cap(x));b.type='button';b.dataset.kind=x;b.setAttribute('aria-pressed','false');k.appendChild(b);});
    st.kind=c.kinds[0];
    c.reactions.forEach(function(e){var b=h('button',null,e);b.type='button';b.dataset.emoji=e;b.setAttribute('aria-label','Insert '+e);em.appendChild(b);});
    paintControls();syncCount();}
  function paintControls(){
    $('nt-filter').querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.filter===st.filter?'true':'false');});
    $('nt-sort').querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.sort===st.sort?'true':'false');});
    $('nt-kind').querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.kind===st.kind?'true':'false');});
    bodyIn.placeholder=PLACEHOLDER[st.kind]||PLACEHOLDER.note;}
  $('nt-filter').addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;st.filter=b.dataset.filter;paintControls();draw();});
  $('nt-sort').addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;st.sort=b.dataset.sort;paintControls();draw();});
  $('nt-kind').addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;st.kind=b.dataset.kind;paintControls();});

  /* ----- drawing notes ----- */
  function plen(s){return Array.from(s).length;}
  function ago(iso){var s=Math.max(0,(Date.now()-new Date(iso).getTime())/1000);
    if(s<60)return 'just now';var m=Math.floor(s/60);if(m<60)return m+' min ago';var hr=Math.floor(m/60);if(hr<24)return hr+' h ago';var d=Math.floor(hr/24);if(d<30)return d+' d ago';
    return new Date(iso).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});}
  /* Only http and https addresses become links. Everything else stays text. */
  function linkify(p,text){
    var re=/https?:\/\/[^\s<>"]+/g,last=0,m;
    while((m=re.exec(text))){
      var url=m[0],t;
      while((t=/[.,;:!?'"\]]$/.exec(url))||(/\)$/.test(url)&&url.indexOf('(')<0))url=url.slice(0,-1);
      var ok=false;try{ok=/^https?:$/.test(new URL(url).protocol);}catch(e){}
      if(!ok||url.length<9)continue;
      if(m.index>last)p.appendChild(document.createTextNode(text.slice(last,m.index)));
      var a=h('a',null,url);a.href=url;a.target='_blank';a.rel='nofollow ugc noopener noreferrer';p.appendChild(a);
      last=m.index+url.length;re.lastIndex=last;}
    if(last<text.length)p.appendChild(document.createTextNode(text.slice(last)));}
  function find(id){var r=null;st.notes.forEach(function(n){if(n.id===id)r=n;(n.replies||[]).forEach(function(x){if(x.id===id)r=x;});});return r;}
  function act(label,a,key,cls){var b=h('button',cls||'nt-act',label);b.type='button';b.dataset.act=a;b.dataset.k=key;return b;}
  function voteBtn(n,v){
    var b=h('button','nt-v');b.type='button';b.dataset.act=v>0?'up':'down';b.dataset.k=n.id+':'+b.dataset.act;
    b.setAttribute('aria-pressed',(n.myVote||0)===v?'true':'false');b.setAttribute('aria-label',(v>0?'Vote up':'Vote down')+', score '+n.score);
    if(n.mine){b.disabled=true;b.title='You cannot vote on your own note.';}return b;}
  function noteEl(n,isReply){
    var a=h('article','nt-note'+(n.hidden?' nt-hidden':''));a.dataset.id=n.id;
    var v=h('div','nt-vote');v.appendChild(voteBtn(n,1));var sc=h('span','nt-score',n.score);sc.setAttribute('aria-hidden','true');v.appendChild(sc);v.appendChild(voteBtn(n,-1));a.appendChild(v);
    var m=h('div','nt-main'),hd=h('div','nt-head');hd.appendChild(h('span','nt-by',n.author));
    var tm=h('time','nt-time',ago(n.createdAt));tm.dateTime=n.createdAt;tm.title=new Date(n.createdAt).toLocaleString();hd.appendChild(tm);
    if(!isReply)hd.appendChild(h('span','nt-badge'+(n.kind!==(st.config&&st.config.kinds[0])?' sug':''),cap(n.kind)));
    if(n.hidden)hd.appendChild(h('span','nt-badge hid','Hidden'));
    m.appendChild(hd);
    var tx=h('p','nt-text');linkify(tx,n.body);m.appendChild(tx);
    /* reactions */
    var rr=h('div','nt-row');
    (n.reactions||[]).forEach(function(r){var c=h('button','nt-chip');c.type='button';c.dataset.act='react';c.dataset.emoji=r.emoji;c.dataset.k=n.id+':r:'+r.emoji;
      c.setAttribute('aria-pressed',r.mine?'true':'false');c.setAttribute('aria-label',(r.mine?'Remove your ':'React with ')+r.emoji+', '+r.count);
      c.appendChild(h('span',null,r.emoji));c.appendChild(h('span','nt-chip-n',r.count));rr.appendChild(c);});
    var ad=h('button','nt-add','+');ad.type='button';ad.dataset.act='react-add';ad.dataset.k=n.id+':ra';ad.setAttribute('aria-label','Add a reaction');ad.setAttribute('aria-expanded',st.pick===n.id?'true':'false');rr.appendChild(ad);
    m.appendChild(rr);
    if(st.pick===n.id&&st.config){var pk=h('div','nt-pick');pk.setAttribute('role','group');pk.setAttribute('aria-label','Choose a reaction');
      st.config.reactions.forEach(function(e){var b=h('button',null,e);b.type='button';b.dataset.act='react';b.dataset.emoji=e;b.dataset.k=n.id+':p:'+e;b.setAttribute('aria-label','React with '+e);pk.appendChild(b);});m.appendChild(pk);}
    /* actions */
    var asking=st.ask&&st.ask.id===n.id?st.ask.type:null;
    if(asking){var q=h('div','nt-ask');
      q.appendChild(h('span',null,asking==='report'?'Report this note?':(n.mine?'Delete this note?':'Delete this note for good?')));
      q.appendChild(act(asking==='report'?'Report':'Delete',asking+'-yes',n.id+':'+asking+'-yes','btn'));q.appendChild(act(asking==='report'?'Cancel':'Keep',asking+'-no',n.id+':'+asking+'-no','btn'));m.appendChild(q);}
    else{var ac=h('div','nt-acts');
      if(!isReply)ac.appendChild(act('Reply','reply',n.id+':reply'));
      ac.appendChild(act('Report','report',n.id+':report'));
      if(n.mine||st.mod)ac.appendChild(act('Delete','delete',n.id+':delete'));
      if(st.mod)ac.appendChild(n.hidden?act('Unhide','unhide',n.id+':unhide'):act('Hide','hide',n.id+':hide'));
      m.appendChild(ac);}
    if(!isReply){
      if((n.replies||[]).length){var rp=h('div','nt-replies');n.replies.forEach(function(r){rp.appendChild(noteEl(r,true));});m.appendChild(rp);}
      if(st.replyTo===n.id){var f=h('div','nt-reply-form');
        var ni=h('input','nt-field');ni.type='text';ni.placeholder='Display name';ni.setAttribute('aria-label','Display name');ni.value=st.name;ni.dataset.k=n.id+':rname';ni.dataset.role='rname';ni.maxLength=64;f.appendChild(ni);
        var ta=h('textarea','nt-field');ta.rows=3;ta.placeholder='Write a reply.';ta.setAttribute('aria-label','Your reply');ta.value=st.replyText;ta.dataset.k=n.id+':ta';ta.dataset.role='rtext';ta.style.marginTop='8px';f.appendChild(ta);
        var rc=h('span','nt-count');rc.dataset.role='rcount';rc.setAttribute('aria-hidden','true');countText(rc,st.replyText,'reply');f.appendChild(rc);var rw=h('div','nt-row');rw.appendChild(act('Post reply','reply-send',n.id+':send','btn go'));rw.appendChild(act('Cancel','reply-cancel',n.id+':rc','btn'));f.appendChild(rw);m.appendChild(f);}
    }
    a.appendChild(m);return a;}
  function countText(c,text,which){var lim=(st.config&&st.config.limits[which])||0,n=plen(text);c.textContent=lim?n+' / '+lim:'';c.classList.toggle('over',!!lim&&n>lim);}
  function sorted(ns){var c=ns.slice();c.sort(function(a,b){var t=new Date(b.createdAt)-new Date(a.createdAt);return st.sort==='top'?((b.score-a.score)||t):t;});return c;}
  function draw(){
    var fe=document.activeElement,key=null,selS=0,selE=0;
    if(fe&&list.contains(fe)&&fe.dataset.k){key=fe.dataset.k;try{selS=fe.selectionStart;selE=fe.selectionEnd;}catch(e){}}
    list.textContent='';list.dataset.state=st.state;list.dataset.section=st.section;list.setAttribute('aria-busy',st.state==='loading'?'true':'false');
    if(st.state==='loading'){list.appendChild(h('p','nt-msg','Loading notes.'));return;}
    if(st.state==='error'){var p=h('div','nt-msg');p.appendChild(h('span',null,GENERIC));var b=h('button','btn','Try again');b.type='button';b.dataset.act='retry';p.appendChild(b);list.appendChild(p);return;}
    if(!st.notes.length){var e=h('p','nt-msg');e.appendChild(document.createTextNode('No notes on this section yet. '));var w=h('button','nt-act','Add the first one.');w.type='button';w.dataset.act='compose';w.style.color='var(--blue)';e.appendChild(w);list.appendChild(e);}
    else{var vis=sorted(st.notes.filter(function(n){return st.filter==='all'||n.kind===st.filter;}));
      if(!vis.length)list.appendChild(h('p','nt-msg','No notes match this filter.'));
      vis.forEach(function(n){list.appendChild(noteEl(n,false));});}
    if(st.truncated)list.appendChild(h('p','nt-more','Showing the newest notes.'));
    if(key){var t=list.querySelector('[data-k="'+key+'"]');if(t){t.focus({preventScroll:true});try{if(selS!=null)t.setSelectionRange(selS,selE);}catch(e2){}}}
  }

  /* ----- acting on notes ----- */
  function vote(n,v){
    var next=(n.myVote||0)===v?0:v,old={s:n.score,m:n.myVote||0};n.score+=next-old.m;n.myVote=next;draw();
    api('/api/vote','POST',{noteId:n.id,value:next}).then(function(r){var t=find(n.id);if(t){t.score=r.score;t.myVote=r.myVote;draw();}})
      .catch(function(e){var t=find(n.id);if(t){t.score=old.s;t.myVote=old.m;draw();}say(msg(e),true);});}
  function react(n,emoji){
    var old=JSON.stringify(n.reactions||[]),rs=n.reactions=n.reactions||[],cur=null;rs.forEach(function(r){if(r.emoji===emoji)cur=r;});
    if(cur&&cur.mine){cur.count--;cur.mine=false;if(cur.count<=0)n.reactions=rs.filter(function(r){return r!==cur;});}
    else if(cur){cur.count++;cur.mine=true;}
    else{rs.push({emoji:emoji,count:1,mine:true});var order=st.config.reactions;rs.sort(function(a,b){return order.indexOf(a.emoji)-order.indexOf(b.emoji);});}
    st.pick=null;draw();
    api('/api/react','POST',{noteId:n.id,emoji:emoji}).then(function(r){var t=find(n.id);if(t){t.reactions=r.reactions;draw();}})
      .catch(function(e){var t=find(n.id);if(t){t.reactions=JSON.parse(old);draw();}say(msg(e),true);});}
  function moderate(n,action,done){api('/api/moderate','POST',{noteId:n.id,action:action},true).then(function(){say(done);return load(true);}).catch(function(e){say(msg(e),true);});}
  function sendReply(n){
    var name=st.name.trim();
    api('/api/notes','POST',{section:st.section,kind:n.kind,author:name,body:st.replyText,parentId:n.id}).then(function(r){
      store('wia-name',name);st.replyTo=null;st.replyText='';var t=find(n.id);if(t){(t.replies=t.replies||[]).push(r.note);}
      st.counts[st.section]=(st.counts[st.section]||0)+1;updateTab();draw();say('Reply posted.');})
    .catch(function(e){say(msg(e),true);});}
  list.addEventListener('click',function(ev){
    var b=ev.target.closest('[data-act]');if(!b||b.disabled||!list.contains(b))return;
    var a=b.dataset.act,box=b.closest('.nt-note'),n=box&&find(box.dataset.id),k=b.dataset.k;
    if(a==='retry'){load(false);return;}
    if(a==='compose'){setComp(true,true);return;}
    if(!n)return;
    function focusKey(x){var t=list.querySelector('[data-k="'+x+'"]');if(t)t.focus({preventScroll:true});}
    if(a==='up')vote(n,1);else if(a==='down')vote(n,-1);
    else if(a==='react-add'){st.pick=st.pick===n.id?null:n.id;draw();focusKey(n.id+':ra');}
    else if(a==='react')react(n,b.dataset.emoji);
    else if(a==='reply'){st.replyTo=n.id;st.replyText='';draw();focusKey(n.id+(st.name.trim()?':ta':':rname'));}
    else if(a==='reply-cancel'){st.replyTo=null;draw();focusKey(n.id+':reply');}
    else if(a==='reply-send')sendReply(n);
    else if(a==='report'||a==='delete'){st.ask={id:n.id,type:a};draw();focusKey(n.id+':'+a+'-no');}
    else if(a==='report-no'||a==='delete-no'){st.ask=null;draw();focusKey(n.id+':'+(a==='report-no'?'report':'delete'));}
    else if(a==='report-yes'){st.ask=null;draw();api('/api/report','POST',{noteId:n.id}).then(function(){say('Reported. Thank you.');}).catch(function(e){say(msg(e),true);});}
    else if(a==='delete-yes'){st.ask=null;
      var p=n.mine?api('/api/notes?id='+encodeURIComponent(n.id),'DELETE'):api('/api/moderate','POST',{noteId:n.id,action:'delete'},true);
      p.then(function(){say('Deleted.');return load(true);}).then(function(){updateCountsAfterRemoval();}).catch(function(e){say(msg(e),true);});}
    else if(a==='hide')moderate(n,'hide','Hidden.');
    else if(a==='unhide')moderate(n,'unhide','Shown again.');
  });
  function updateCountsAfterRemoval(){updateTab();}
  list.addEventListener('input',function(ev){var t=ev.target;
    if(t.dataset.role==='rtext'){st.replyText=t.value;var rc=t.parentNode.querySelector('[data-role="rcount"]');if(rc)countText(rc,t.value,'reply');}
    else if(t.dataset.role==='rname'){st.name=t.value;nameIn.value=t.value;}});

  /* ----- composer: one line until the reader wants it ----- */
  var compOpenBtn=$('nt-comp-open'),compBody=$('nt-comp-body');
  function setComp(on,focus){compBody.hidden=!on;compOpenBtn.hidden=on;compOpenBtn.setAttribute('aria-expanded',on?'true':'false');
    if(on&&focus)(nameIn.value.trim()?bodyIn:nameIn).focus();
    if(!on&&focus)compOpenBtn.focus();}
  compOpenBtn.addEventListener('click',function(){setComp(true,true);});
  $('nt-cancel').addEventListener('click',function(){setComp(false,true);});
  function syncCount(){countText($('nt-count'),bodyIn.value,'body');}
  bodyIn.addEventListener('input',function(){syncCount();err.textContent='';});
  nameIn.addEventListener('input',function(){st.name=nameIn.value;var r=list.querySelector('[data-role="rname"]');if(r)r.value=nameIn.value;});
  $('nt-emoji').addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;
    var s=bodyIn.selectionStart,e=bodyIn.selectionEnd;if(s==null){s=e=bodyIn.value.length;}
    bodyIn.value=bodyIn.value.slice(0,s)+b.dataset.emoji+bodyIn.value.slice(e);var c=s+b.dataset.emoji.length;bodyIn.focus();bodyIn.setSelectionRange(c,c);syncCount();});
  $('nt-comp').addEventListener('submit',function(ev){
    ev.preventDefault();if(st.posting)return;
    if(!st.config||!st.kind){err.textContent=GENERIC;return;}
    var name=nameIn.value.trim(),body=bodyIn.value;err.textContent='';st.posting=true;$('nt-post').disabled=true;
    api('/api/notes','POST',{section:st.section,kind:st.kind,author:name,body:body}).then(function(r){
      store('wia-name',name);bodyIn.value='';syncCount();setComp(false,false);
      var n=r.note;n.replies=n.replies||[];st.notes.unshift(n);
      if(st.filter!=='all'&&st.filter!==n.kind){st.filter='all';paintControls();}
      st.counts[st.section]=(st.counts[st.section]||0)+1;updateTab();draw();say('Posted.');
      var el=list.querySelector('.nt-note[data-id="'+n.id+'"]');if(el)el.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'});
    }).catch(function(e){err.textContent=msg(e);}).then(function(){st.posting=false;$('nt-post').disabled=false;});
  });

  /* ----- moderator ----- */
  var modOpen=false;
  function drawMod(){
    var box=$('nt-modbox');box.textContent='';
    if(token&&st.mod){box.appendChild(h('span','nt-count','Moderator tools are on.'));var o=h('button','btn','Sign out');o.type='button';o.id='nt-mod-out';o.addEventListener('click',function(){token='';store('wia-mod',null);st.mod=false;modOpen=false;drawMod();load(true);});box.appendChild(o);return;}
    if(!modOpen){var l=h('button','btn','Moderator');l.type='button';l.id='nt-mod-link';l.setAttribute('aria-expanded','false');l.addEventListener('click',function(){modOpen=true;drawMod();$('nt-mod-input').focus();});box.appendChild(l);return;}
    var i=h('input','nt-field');i.type='password';i.id='nt-mod-input';i.placeholder='Moderator token';i.setAttribute('aria-label','Moderator token');i.autocomplete='off';box.appendChild(i);
    var s=h('button','btn go','Save');s.type='button';s.id='nt-mod-save';box.appendChild(s);
    var c=h('button','btn','Cancel');c.type='button';box.appendChild(c);
    function save(){var v=i.value.trim();if(!v)return;token=v;store('wia-mod',v);modOpen=false;load(true).then(function(){if(st.mod)say('Moderator tools are on.');drawMod();});}
    s.addEventListener('click',save);i.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();save();}});
    c.addEventListener('click',function(){modOpen=false;drawMod();$('nt-mod-link').focus();});}
  drawMod();

  /* ----- live updates: an event stream when the server offers one, otherwise polling ----- */
  var es=null,poll=0,trail=0;
  function stopLive(){if(es){es.close();es=null;}clearInterval(poll);poll=0;clearTimeout(trail);trail=0;}
  function startPoll(){if(poll||!st.open)return;poll=setInterval(function(){if(!document.hidden)load(true);},20000);}
  function schedule(){if(trail)return;trail=setTimeout(function(){trail=0;if(st.open)load(true);},Math.max(0,5000-(Date.now()-lastFetch)));}
  function onMessage(ev){
    var d=null;
    try{var m=JSON.parse(ev.data);d=typeof m.data==='string'?JSON.parse(m.data):m.data;}catch(e){return;}
    if(d&&d.section&&d.section===st.section)schedule();}
  /* An address lasts an hour. On a stream error ask once more, then fall back to polling. */
  function startLive(again){
    if(!again)stopLive();
    api('/api/realtime').then(function(j){
      if(!st.open)return;
      if(j&&j.enabled&&j.url&&window.EventSource){
        es=new EventSource(j.url);es.onmessage=onMessage;
        es.onerror=function(){if(es){es.close();es=null;}if(again)startPoll();else startLive(true);};}
      else startPoll();
    }).catch(function(){startPoll();});}
  document.addEventListener('visibilitychange',function(){if(st.open&&!document.hidden&&st.state==='ready')load(true);});
})();
