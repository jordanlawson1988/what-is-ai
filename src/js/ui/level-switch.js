
/* ---------- the 101/201/301 switches: one on the path for every chapter, and one at the top of each chapter ---------- */
(function(){
  function tiers(sec){return sec.querySelectorAll(':scope > .tiers > .tier');}
  function depthOf(d){return d[1]&&d[1].open?2:d[0]&&d[0].open?1:0;}
  function mark(group,n){group.querySelectorAll('button').forEach(function(b){var v=b.dataset.depth!=null?b.dataset.depth:b.dataset.open;b.setAttribute('aria-pressed',+v===n?'true':'false');});}
  function setChapter(sec,n){var d=tiers(sec);if(d.length<2)return;d[0].open=n>=1;d[1].open=n>=2;var g=sec.querySelector(':scope > .readat .seg');if(g)mark(g,n);}

  /* The path switch opens or closes every 201 and 301 block, and lights the depth badges on the chapter cards. */
  var bs=document.querySelectorAll('.levels [data-open]');
  bs.forEach(function(b){b.addEventListener('click',function(){var n=+b.dataset.open;mark(b.parentNode,n);
    document.querySelectorAll('section.sec').forEach(function(sec){setChapter(sec,n);});
    document.querySelectorAll('.ch-card .depths').forEach(function(ds){ds.querySelectorAll('span').forEach(function(s,i){s.classList.toggle('on',i<=n);});});});});

  /* Each chapter's own switch, kept in step when a reader opens or closes a block by hand. */
  document.querySelectorAll('section.sec > .readat .seg').forEach(function(g){var sec=g.closest('section.sec');
    g.addEventListener('click',function(ev){var b=ev.target.closest('button[data-depth]');if(b)setChapter(sec,+b.dataset.depth);});
    tiers(sec).forEach(function(t){t.addEventListener('toggle',function(){mark(g,depthOf(tiers(sec)));});});});
})();
