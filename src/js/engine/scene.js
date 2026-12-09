
/* ---------- engine: a small 3D stage on a 2D canvas (yaw, pitch, weak perspective) ---------- */
var scenes=[];
function makeScene(canvas,o){
  var ctx=canvas.getContext('2d');
  var s={ctx:ctx,o:o,w:0,h:0,yaw:o.yaw,pitch:o.pitch,cz:o.cz||0,zoom:o.zoom||1,auto:!RM&&!!o.spin,dirty:true,visible:false,sc:1};
  var ca=1,sa=0,ce=1,se=0;
  function resize(){var w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;var d=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);s.w=w;s.h=h;s.dirty=true;}
  s.begin=function(){ca=Math.cos(s.yaw);sa=Math.sin(s.yaw);ce=Math.cos(s.pitch);se=Math.sin(s.pitch);s.sc=o.scale?o.scale(s):Math.min(s.w,s.h*1.1)*0.165*s.zoom;ctx.clearRect(0,0,s.w,s.h);};
  s.project=function(x,y,z){var x1=x*ca-y*sa,y1=x*sa+y*ca,z1=z-s.cz;var d=y1*ce-z1*se,u=z1*ce+y1*se,k=9/(9+d);return[s.w/2+x1*k*s.sc,s.h*0.52-u*k*s.sc,d,k];};
  var drag=null;
  canvas.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',moved:0};s.auto=false;try{canvas.setPointerCapture(e.pointerId);}catch(_){}});
  function local(e){var r=canvas.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];}
  canvas.addEventListener('pointermove',function(e){if(!drag){if(o.hover&&e.pointerType==='mouse'){var q=local(e);canvas.style.cursor=o.hover(q[0],q[1])?'pointer':'';}return;}drag.moved+=Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y);s.yaw+=(e.clientX-drag.x)*0.01;if(!drag.touch)s.pitch=clamp(s.pitch+(e.clientY-drag.y)*0.006,0.12,1.25);drag.x=e.clientX;drag.y=e.clientY;s.dirty=true;});
  function end(){drag=null;}
  canvas.addEventListener('pointerup',function(e){if(drag&&drag.moved<8&&o.tap){var q=local(e);o.tap(q[0],q[1]);}end();});canvas.addEventListener('pointercancel',end);
  canvas.addEventListener('keydown',function(e){var k=e.key;if(k==='ArrowLeft'||k==='ArrowRight'){s.yaw+=(k==='ArrowLeft'?-0.12:0.12);}else if(k==='ArrowUp'||k==='ArrowDown'){s.pitch=clamp(s.pitch+(k==='ArrowUp'?0.08:-0.08),0.12,1.25);}else return;s.auto=false;s.dirty=true;e.preventDefault();});
  if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
  resize();
  if(window.IntersectionObserver)new IntersectionObserver(function(en){s.visible=en[0].isIntersecting;if(s.visible)s.dirty=true;},{rootMargin:'120px'}).observe(canvas);else s.visible=true;
  scenes.push(s);return s;
}
var last=performance.now();
function frame(now){
  var dt=Math.min(0.05,(now-last)/1000);last=now;var t=now/1000;
  for(var i=0;i<scenes.length;i++){var s=scenes[i];if(!s.visible||!s.w)continue;
    var live=s.o.live?s.o.live():false;
    if(s.auto){if(s.o.sway)s.yaw=s.o.yaw+0.38*Math.sin(t*0.28);else s.yaw+=dt*0.11;}
    if(s.auto||s.dirty||live){s.begin();s.o.draw(s,t,dt);s.dirty=false;}
  }
  requestAnimationFrame(frame);
}
