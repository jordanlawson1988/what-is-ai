

if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){scenes.forEach(function(s){s.dirty=true;});});
requestAnimationFrame(frame);
})();
