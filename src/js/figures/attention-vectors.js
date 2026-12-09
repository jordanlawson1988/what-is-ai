
/* ---------- attention: a word becomes an ID, then a vector (invented values) ---------- */
(function(){
  var cv=document.getElementById('cv-vec');if(!cv)return;
  var WORDS=['the','dog','chased','the','ball'],ID={the:12,dog:3714,chased:9085,ball:2260},GRP={the:'f',dog:'n',ball:'n',chased:'v'},D=24,FULL=512;
  function h(str,d){var x=d*7919+17;for(var i=0;i<str.length;i++)x=Math.imul(x^str.charCodeAt(i),2654435761);x^=x>>>15;x=Math.imul(x,2246822519);x^=x>>>13;return((x>>>0)/4294967296)*2-1;}
  var VEC={};Object.keys(ID).forEach(function(w){VEC[w]=[];for(var d=0;d<D;d++)VEC[w].push(Math.round((0.55*h(GRP[w],d)+0.45*h(w,d))*100)/100);});
  var sel=1,faces=[],scene,chips=document.getElementById('vec-chips'),out=document.getElementById('vec-out');
  var btns=WORDS.map(function(w,i){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=w;b.addEventListener('click',function(){select(i);});chips.appendChild(b);return b;});
  function fmt(v){return(v<0?'\u2212':'')+Math.abs(v).toFixed(2);}
  function select(i){sel=i;var w=WORDS[i];btns.forEach(function(b,k){b.setAttribute('aria-pressed',k===i?'true':'false');});
    out.innerHTML='';var a=document.createElement('span');a.innerHTML='The word <b></b> is looked up as token ID <b></b>, and that ID stands for this vector:';a.querySelectorAll('b')[0].textContent=w;a.querySelectorAll('b')[1].textContent=ID[w].toLocaleString('en-US');out.appendChild(a);
    var n=document.createElement('span');n.className='nums';n.appendChild(document.createTextNode('[ '));
    VEC[w].forEach(function(v,k){var e=document.createElement('span');if(v<0)e.className='neg';e.textContent=fmt(v)+(k<D-1?',':'');n.appendChild(e);n.appendChild(document.createTextNode(' '));});
    n.appendChild(document.createTextNode('\u2026 and '+(FULL-D)+' more ]'));out.appendChild(n);if(scene)scene.dirty=true;}
  var bl=rgb(C.blue),bw=rgb(C.brown);
  scene=makeScene(cv,{yaw:0.3,pitch:0.5,spin:true,sway:true,cz:0,scale:function(s){return Math.min(s.w/5.9,s.h/3.1);},
    tap:function(x,y){var i=boxAt(faces,x,y);if(i>=0)select(Math.floor(i/D));},
    hover:function(x,y){return boxAt(faces,x,y)>=0;},
    draw:function(s){var ctx=s.ctx,boxes=[],r,d,wide=s.w>700;
      for(r=0;r<WORDS.length;r++){var v=VEC[WORDS[r]],y=(2-r)*0.42;
        for(d=0;d<D;d++){var val=v[d],c=val<0?bw:bl,k=r===sel?1:0.5;boxes.push({x:0.5+(d-(D-1)/2)*0.16,y:y,z:Math.min(0,val*0.6),w:0.11,d:0.26,h:Math.max(0.015,Math.abs(val)*0.6),rgb:[c[0]*k,c[1]*k,c[2]*k],on:r===sel});}}
      faces=drawBoxes(s,boxes);
      ctx.font=(wide?'italic 17px ':'italic 14px ')+'"STIX Two Text", Georgia, serif';ctx.textAlign='right';ctx.textBaseline='middle';
      for(r=0;r<WORDS.length;r++){var p=s.project(0.5-(D/2)*0.16-0.22,(2-r)*0.42,0);ctx.fillStyle=r===sel?C.yellow:C.text;ctx.fillText(WORDS[r],p[0],p[1]);}
    }});
  select(1);
})();
