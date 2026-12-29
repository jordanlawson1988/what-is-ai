/* ---------- the reading text of the page, for the small models that learn from it ----------
   pageText() is the prose of <main>: paragraphs, list items, definitions and captions, one block per line.
   The elements are noted here, before any script has added to the page, and read on first use.
   This file must stay ahead of every script that writes into <main>. */
function pageText(){
  if(pageText.cache!=null)return pageText.cache;
  var SKIP='.srcline,.eq,.code,table,nav,.toc,.path-head,.part,.ppl,.quiz,.guess,#nt-drawer,script,style,button';
  var BLOCK={P:1,LI:1,DD:1,DT:1,DIV:1,UL:1,OL:1,DL:1,BR:1,FIGCAPTION:1};
  var out='';
  function walk(n){
    for(var c=n.firstChild;c;c=c.nextSibling){
      if(c.nodeType===3)out+=c.nodeValue.replace(/\s+/g,' ');
      else if(c.nodeType===1){
        if(c.matches(SKIP)){out+=' ';continue;}
        if(BLOCK[c.tagName]){out+='\n';walk(c);out+='\n';}
        else if(c.tagName==='SUP'){out+=' ';walk(c);}
        else walk(c);
      }
    }
  }
  pageText.els.forEach(function(el){
    if(el.closest(SKIP))return;
    for(var a=el.parentElement;a;a=a.parentElement)if(pageText.els.indexOf(a)>=0)return;
    out+='\n';walk(el);
  });
  pageText.cache=out.split('\n').map(function(l){return l.replace(/\s+/g,' ').trim();}).filter(Boolean).join('\n');
  return pageText.cache;
}
pageText.els=[].filter.call(document.querySelectorAll('main p,main li,main dd,main figcaption'),function(el){return /\S/.test(el.textContent);});

/* Lower-case word tokens; a sentence end is the token ".". With no argument, the page (every block ends a
   sentence). With a string, only that string, and an end is marked only where the string has one. */
function pageWords(str){
  var own=str==null;
  if(own&&pageWords.cache)return pageWords.cache;
  var out=[];
  (own?pageText():String(str)).split('\n').forEach(function(line){
    var m=line.toLowerCase().replace(/’/g,"'").replace(/\b(e\.g|i\.e|et al|vs)\./g,'$1')
      .match(/[a-z0-9\u00c0-\u024f\u0370-\u03ff]+(?:['.,\-][a-z0-9\u00c0-\u024f\u0370-\u03ff]+)*|[.!?]/g)||[];
    for(var i=0;i<m.length;i++){
      var w=/^[.!?]$/.test(m[i])?'.':m[i];
      if(w!=='.'||out[out.length-1]!=='.')out.push(w);
    }
    if(own&&out.length&&out[out.length-1]!=='.')out.push('.');
  });
  if(own)pageWords.cache=out;
  return out;
}
