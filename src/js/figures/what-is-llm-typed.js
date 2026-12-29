/* ---------- what-is-llm: a word model that has read this page and nothing else (counted live) ---------- */
(function(){
  var text=document.getElementById('nwt-text');if(!text)return;
  var bars=document.getElementById('nwt-bars'),status=document.getElementById('nwt-status'),
      top1=document.getElementById('nwt-add'),pick=document.getElementById('nwt-pick'),reset=document.getElementById('nwt-reset');
  var START='a language model';
  /* Interpolated backoff: the weights of the pair, single-word and overall estimates. Where a context has
     never been seen its weight is dropped and the rest are rescaled, so the probabilities still add to 1. */
  var L3=0.85,L2=0.12,L1=0.03;
  var M=null,now=null;

  function build(){
    if(M)return M;
    var words=pageWords(),id=Object.create(null),V=[],seq=[],i;
    function add(w){if(id[w]===undefined){id[w]=V.length;V.push(w);}return id[w];}
    add('.');seq.push(0);
    for(i=0;i<words.length;i++)seq.push(add(words[i]));
    var uni=new Float64Array(V.length),one=new Map(),two=new Map(),pairs=new Set(),nWords=0,total=0;
    function count(map,key,next){var e=map.get(key);if(!e){e={n:0,next:new Map()};map.set(key,e);}e.n++;e.next.set(next,(e.next.get(next)||0)+1);}
    for(i=1;i<seq.length;i++){
      var w=seq[i];uni[w]++;total++;if(w)nWords++;
      count(one,seq[i-1],w);
      if(i>1)count(two,seq[i-2]+' '+seq[i-1],w);
      if(w&&seq[i-1])pairs.add(seq[i-1]+' '+w);
    }
    /* Show names the way the page writes them (AI, LLM, Turing): a word never seen in lower case keeps its usual form. */
    var form={},raw=pageText().replace(/’/g,"'"),re=/[A-Za-z0-9\u00c0-\u024f]+(?:['.,\-][A-Za-z0-9\u00c0-\u024f]+)*/g,m;
    while((m=re.exec(raw))){
      /* A capital at the start of a sentence says nothing about the word, so those are not counted. */
      if(/(^|[.!?:]["”)]?\s+|\n["“(]?)$/.test(raw.slice(Math.max(0,m.index-3),m.index))||!m.index)continue;
      var f=form[m[0].toLowerCase()]||(form[m[0].toLowerCase()]={});f[m[0]]=(f[m[0]]||0)+1;
    }
    var shown=V.map(function(v){var f=form[v];if(!f||f[v])return v;return Object.keys(f).sort(function(a,b){return f[b]-f[a];})[0];});
    M={id:id,V:V,shown:shown,uni:uni,total:total,one:one,two:two,nPairs:pairs.size,nWords:nWords};
    return M;
  }

  /* The probability of every word in the vocabulary after the given tokens. */
  function predict(toks){
    var n=toks.length,b=n?toks[n-1]:'.',a=n>1?toks[n-2]:'.';
    var ib=M.id[b],ia=M.id[a];
    var s=ib===undefined?null:M.one.get(ib),p=(ib===undefined||ia===undefined)?null:M.two.get(ia+' '+ib);
    var w3=p?L3:0,w2=s?L2:0,sum=w3+w2+L1,P=new Float64Array(M.V.length),i;
    for(i=0;i<P.length;i++)P[i]=L1/sum*M.uni[i]/M.total;
    if(s)s.next.forEach(function(c,w){P[w]+=w2/sum*c/s.n;});
    if(p)p.next.forEach(function(c,w){P[w]+=w3/sum*c/p.n;});
    return {P:P,level:p?3:s?2:1,a:a,b:b};
  }
  function best(P,k){
    var out=[];
    for(var i=0;i<P.length;i++){
      var j=out.length;while(j>0&&(P[i]>P[out[j-1]]||(P[i]===P[out[j-1]]&&M.uni[i]>M.uni[out[j-1]])))j--;
      if(j<k){out.splice(j,0,i);if(out.length>k)out.pop();}
    }
    return out;
  }

  function el(tag,cls,txt){var x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x;}
  function pct(p){var v=p*100;return v>=10?Math.round(v)+'%':v>=0.1?v.toFixed(1)+'%':'<0.1%';}
  function quoted(w){return '“'+(M.id[w]===undefined?w:M.shown[M.id[w]])+'”';}
  function fmt(n){return n.toLocaleString('en-US');}

  function looping(toks){
    var n=toks.length;if(n<8)return false;
    return (' '+toks.slice(0,n-1).join(' ')+' ').indexOf(' '+toks.slice(n-4).join(' ')+' ')>=0;
  }

  /* The guesses change with every key. The sentence under them waits for a pause in typing, so a screen reader is not flooded. */
  var later=0;
  function render(typing){
    build();
    var toks=pageWords(text.value);
    now=predict(toks);
    var rows=best(now.P,5);
    bars.textContent='';
    rows.forEach(function(w,k){
      var r=el('button','nw-row'+(k===0?' top':''));r.type='button';r.dataset.w=w;
      var name=w===0?'end the sentence':M.shown[w];
      r.setAttribute('aria-label','Add '+name+', '+pct(now.P[w]));
      var bar=el('span','bar'),f=el('i');f.style.width=(now.P[w]*100)+'%';bar.appendChild(f);
      r.appendChild(el('span','w',name));r.appendChild(bar);r.appendChild(el('span','pc',pct(now.P[w])));bars.appendChild(r);
    });
    var from;
    if(now.level===3)from='This guess comes from a pair: what followed '+(now.a==='.'?quoted(now.b)+' at the start of a sentence':now.b==='.'?quoted(now.a)+' at the end of a sentence':'“'+(M.shown[M.id[now.a]])+' '+M.shown[M.id[now.b]]+'”')+'.';
    else if(now.level===2)from=now.b==='.'?'This guess comes from how sentences on the page begin.':'It has never seen that pair, so this guess comes from a single word: what followed '+quoted(now.b)+'.';
    else from=quoted(now.b)+' is not a word it has read, so this guess comes from overall frequency.';
    clearTimeout(later);
    if(typing===true)later=setTimeout(function(){tell(from,toks);},600);else tell(from,toks);
  }
  function tell(from,toks){
    status.textContent='';
    status.appendChild(el('div',null,'It has read '+fmt(M.nWords)+' words and counted '+fmt(M.nPairs)+' different pairs. '+from));
    if(looping(toks))status.appendChild(el('div','nwt-loop','The text is repeating itself: the last four words already appeared above. Try picking the next one by chance.'));
  }

  function addWord(w){
    var v=text.value.replace(/\s+$/,'');
    if(w===0)v=v.replace(/[.!?]+$/,'')+'.';
    else{var s=M.shown[w];if(!v||/[.!?]$/.test(v))s=s.charAt(0).toUpperCase()+s.slice(1);v+=(v?' ':'')+s;}
    text.value=v;text.scrollTop=text.scrollHeight;render();
  }

  text.addEventListener('input',function(){render(true);});
  top1.addEventListener('click',function(){render();addWord(best(now.P,1)[0]);});
  pick.addEventListener('click',function(){
    render();
    var r=Math.random(),i=0;for(;i<now.P.length-1;i++){r-=now.P[i];if(r<=0)break;}
    addWord(i);
  });
  bars.addEventListener('click',function(ev){
    var b=ev.target.closest('button[data-w]');if(!b)return;
    var k=[].indexOf.call(bars.children,b);
    addWord(+b.dataset.w);
    if(bars.children[k])bars.children[k].focus({preventScroll:true});
  });
  reset.addEventListener('click',function(){text.value=START;render();});

  text.value=START;
  /* Count the page when the figure is first needed, not while it loads. */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){if(en.some(function(x){return x.isIntersecting;})){io.disconnect();if(!M)render();}},{rootMargin:'200px 0px'});
    io.observe(text);
  }else setTimeout(render,0);
  text.addEventListener('focus',function(){if(!M)render();});
})();
