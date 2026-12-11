
/* ---------- chapter chrome: part stepper, eyebrow, read-at switch, figure windows, end-of-chapter links, top bar ----------
   Everything here is generated from the page itself: titles and chapter numbers from SECTIONS, parts and field tags
   from the cards in #path, figure numbers from DOM order. Nothing is typed twice. */
(function(){
  function mk(tag,cls,txt){var x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x;}
  function pad(n){return n<10?'0'+n:String(n);}
  var WORDS=['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE','THIRTEEN','FOURTEEN','FIFTEEN','SIXTEEN','SEVENTEEN','EIGHTEEN','NINETEEN','TWENTY'];
  var SEP=' / ';

  /* ----- what each section is ----- */
  var info={},order=[],total=0;
  SECTIONS.forEach(function(g){g[1].forEach(function(e){info[e[0]]={id:e[0],t:e[1],d:e[2],n:e[3]||0};if(e[3])total++;if(e[0]!=='path'&&document.getElementById(e[0]))order.push(e[0]);});});
  var partOf={},cardOf={};
  document.querySelectorAll('#path .part').forEach(function(p){
    var P={key:p.dataset.part,name:p.dataset.name,title:p.dataset.title,ids:[]};
    p.querySelectorAll('.ch-card').forEach(function(a){var id=a.getAttribute('href').slice(1);P.ids.push(id);partOf[id]=P;cardOf[id]=a;});
  });
  var APPX={people:'A',terms:'B'};
  function badge(id){var e=info[id];if(!e)return '';if(e.n)return pad(e.n);var c=cardOf[id];if(c)return c.querySelector('.badge').textContent;return APPX[id]||'';}
  function chip(id){var P=partOf[id];if(P)return P.key;if(id==='people'||id==='terms')return id;return 'start';}
  function short(id){var b=badge(id);return (b?b+' / ':'')+(info[id]?info[id].t:'');}

  /* ----- figure windows ----- */
  function frame(fig,num){
    if(fig.querySelector(':scope > .win-head'))return;
    var tryIt=fig.hasAttribute('data-try'),name=(fig.dataset.fig||'').toUpperCase(),h=mk('div','win-head'),l=mk('span','win-l');
    if(tryIt){fig.classList.add('try');l.appendChild(mk('span','win-k','TRY IT'));}
    if(num){if(tryIt)l.appendChild(document.createTextNode(SEP));l.appendChild(mk('span','win-n','FIG. '+num));}
    if(name){var nm=mk('span','win-name',((tryIt||num)?SEP:'')+name);l.appendChild(nm);}
    h.appendChild(l);
    if(tryIt){var r=mk('span','win-live');r.appendChild(mk('span','win-wide','RUNS '));r.appendChild(document.createTextNode('IN YOUR BROWSER'));h.appendChild(r);}
    else if(fig.querySelector('canvas'))h.appendChild(mk('span','win-hint','DRAG TO ROTATE'));
    fig.insertBefore(h,fig.firstChild);
    /* The caption's first sentence becomes its bold takeaway, when it is plain text. */
    var cap=fig.querySelector(':scope > figcaption'),first=cap&&cap.firstChild;
    if(first&&first.nodeType===3){var t=first.nodeValue,m=t.match(/^\s*([^]*?[.!?])(\s|$)/);
      if(m){var b=mk('strong','take',m[1]);first.nodeValue=t.slice(m[0].length-m[2].length);cap.insertBefore(b,first);}}
  }
  var hero=document.getElementById('grown');if(hero)frame(hero,0);

  /* ----- one section at a time ----- */
  var DEPTHS=[['101','Core idea','Core idea'],['+201','Working detail','Detail'],['+301','Theory, debates','Debates']];
  document.querySelectorAll('main section.sec').forEach(function(sec){
    var id=sec.id,e=info[id];if(!e||id==='path')return;
    var P=partOf[id],h2=sec.querySelector(':scope > h2'),lead=sec.querySelector(':scope > p.lead'),lvl=sec.querySelector(':scope > p.lvl'),top=sec.firstChild;
    if(lvl)lvl.remove();
    sec.classList.add('chap');

    /* the part stepper */
    if(P){var nav=mk('nav','stepper');nav.setAttribute('aria-label',(P.key==='start'?'Sections before chapter 1':'Chapters in part '+P.name.replace('PART ','')));
      nav.appendChild(mk('span','stepper-l',(P.key==='start'?'':P.name+': ')+P.title.toUpperCase()));
      var ol=mk('ol');P.ids.forEach(function(x){var li=mk('li'),a=mk('a',null,badge(x));a.href='#'+x;a.setAttribute('aria-label',info[x]?info[x].t:x);if(x===id)a.setAttribute('aria-current','page');li.appendChild(a);ol.appendChild(li);});
      nav.appendChild(ol);sec.insertBefore(nav,top);}

    /* the opener: eyebrow, title, lead, borrowed-from tags */
    var op=mk('header','opener'),eb=mk('span','eyebrow');eb.appendChild(mk('span','badge',badge(id)));
    eb.appendChild(document.createTextNode(e.n?'CHAPTER '+WORDS[e.n-1]:APPX[id]?'APPENDIX':'BEFORE CHAPTER 1'));
    op.appendChild(eb);if(h2){h2.classList.add('ch-title');op.appendChild(h2);}if(lead)op.appendChild(lead);
    var tags=e.n&&cardOf[id]?cardOf[id].querySelectorAll('.tag'):[];
    if(tags.length){var bf=mk('div','borrowed');bf.appendChild(mk('span',null,'Borrowed from'));[].forEach.call(tags,function(t){bf.appendChild(mk('span','tag',t.textContent));});op.appendChild(bf);}
    sec.insertBefore(op,top);

    /* the read-at switch, for chapters with a 201 and a 301 block (level-switch.js makes it work) */
    if(sec.querySelectorAll(':scope > .tiers > .tier').length===2){
      var ra=mk('div','readat'),seg=mk('div','seg');ra.appendChild(mk('span','label','READ AT'));seg.setAttribute('role','group');seg.setAttribute('aria-label','How deep to read this chapter');
      DEPTHS.forEach(function(d,i){var b=mk('button');b.type='button';b.dataset.depth=i;b.setAttribute('aria-pressed',i?'false':'true');b.appendChild(mk('b',null,d[0]));b.appendChild(mk('span','seg-lg',d[1]));b.appendChild(mk('span','seg-sm',d[2]));seg.appendChild(b);});
      ra.appendChild(seg);sec.insertBefore(ra,top);}

    /* figure windows, numbered in page order within the section */
    sec.querySelectorAll('figure.fig').forEach(function(f,i){frame(f,i+1);});

    /* end of the section: where it sits, a note button, and the way on */
    var k=order.indexOf(id),prev=order[k-1],next=order[k+1],end=mk('div','ch-end'),et=mk('div','ch-end-top');
    var where=e.n?'CHAPTER '+e.n+' OF '+total:APPX[id]?'APPENDIX '+APPX[id]:'THE BIG PICTURE'+SEP+(P?P.ids.indexOf(id)+1:1)+' OF '+(P?P.ids.length:1);
    et.appendChild(mk('span','label',where));
    if(openNotes){var nb=mk('button','btn','Add a note on this '+(e.n?'chapter':'section'));nb.type='button';nb.addEventListener('click',function(){openNotes(id);});et.appendChild(nb);}
    end.appendChild(et);
    var nx=mk('div','ch-next');
    if(prev){var pa=mk('a','card prev');pa.href='#'+prev;pa.appendChild(mk('span','label','← BEFORE THIS'));pa.appendChild(mk('span','t',info[prev].t));nx.appendChild(pa);}
    var nid=next||'path',na=mk('a','card next');na.href='#'+nid;
    na.appendChild(mk('span','label',next?'UP NEXT'+(badge(next)?SEP+badge(next):'')+' →':'BACK TO THE PATH →'));
    na.appendChild(mk('span','t',info[nid].t));var c=cardOf[nid],dsc=c?c.querySelector('.f').textContent:info[nid].d;if(dsc)na.appendChild(mk('span','d',dsc));
    nx.appendChild(na);end.appendChild(nx);sec.appendChild(end);

    /* phones: a bar that sticks to the bottom while this section is on screen */
    var ps=mk('nav','phone-steps');ps.setAttribute('aria-label','Previous and next section');
    if(prev){var pb=mk('a',null,'← Back');pb.href='#'+prev;pb.setAttribute('aria-label','Back to '+info[prev].t);ps.appendChild(pb);}else ps.appendChild(mk('span'));
    ps.appendChild(mk('span','ps-n',e.n?e.n+' of '+total:APPX[id]?'Appendix '+APPX[id]:P?badge(id)+' of '+badge(P.ids[P.ids.length-1]):''));
    var fb=mk('a','next','Next →');fb.href='#'+nid;fb.setAttribute('aria-label','Next: '+info[nid].t);ps.appendChild(fb);
    sec.appendChild(ps);
  });

  /* ----- top bar: the part chip, the section name on phones, reading progress ----- */
  var chips=document.getElementById('navchips'),whereEl=document.getElementById('where'),bar=document.getElementById('progress');
  var cur=null;
  function setCurrent(id){if(id===cur)return;cur=id;var key=id==='top'?'start':chip(id);
    if(chips)chips.querySelectorAll('a').forEach(function(a){var on=a.dataset.part===key;if(on){a.setAttribute('aria-current','true');var l=a.offsetLeft-chips.offsetLeft;if(l<chips.scrollLeft||l+a.offsetWidth>chips.scrollLeft+chips.clientWidth)chips.scrollTo({left:Math.max(0,l-12),behavior:RM?'auto':'smooth'});}else a.removeAttribute('aria-current');});
    if(whereEl)whereEl.textContent=id==='top'?'Start':id==='path'?'The path':short(id);}
  var watched=[].slice.call(document.querySelectorAll('#top, main section.sec'));
  if('IntersectionObserver' in window){var seen={};
    var io=new IntersectionObserver(function(en){en.forEach(function(x){seen[x.target.id]=x.isIntersecting;});
      var best=null;watched.forEach(function(w){if(seen[w.id])best=w.id;});
      /* Nothing crosses the line (a jump past the last section, or a gap): take the last one that starts above it. */
      if(!best)watched.forEach(function(w){if(w.getBoundingClientRect().top<innerHeight*0.4)best=w.id;});if(best)setCurrent(best);},{rootMargin:'-38% 0px -60% 0px'});
    watched.forEach(function(w){io.observe(w);});}
  setCurrent('top');
  if(bar){var queued=false;function prog(){queued=false;var d=document.documentElement,max=d.scrollHeight-innerHeight;bar.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')';}
    addEventListener('scroll',function(){if(!queued){queued=true;requestAnimationFrame(prog);}},{passive:true});addEventListener('resize',prog);prog();}

  /* ----- notes: the top bar button and the path card, only where the notes API is reachable ----- */
  [document.getElementById('tb-notes'),document.getElementById('appx-notes')].forEach(function(b){if(!b||!openNotes)return;b.hidden=false;b.addEventListener('click',function(){openNotes();});});

  /* ----- footer: copy the site's address ----- */
  var cp=document.getElementById('copy-link');
  if(cp)cp.addEventListener('click',function(){var m=document.querySelector('meta[property="og:url"]'),u=(m&&m.content)||location.href.split('#')[0];
    function done(ok){cp.textContent=ok?'Link copied':'Copy failed';setTimeout(function(){cp.textContent='Copy link';},2200);}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(function(){done(true);},function(){done(false);});else done(false);});
})();
