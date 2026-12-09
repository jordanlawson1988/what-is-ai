
/* ---------- path: the switch that opens or closes every 201 and 301 block ---------- */
(function(){
  var bs=document.querySelectorAll('.levels [data-open]');
  bs.forEach(function(b){b.addEventListener('click',function(){var n=+b.dataset.open;bs.forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false');});
    document.querySelectorAll('.tiers').forEach(function(t){var d=t.querySelectorAll('.tier');d[0].open=n>=1;d[1].open=n>=2;});});});
})();