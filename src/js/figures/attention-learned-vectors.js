/* ---------- attention: word vectors learned live by skip-gram with negative sampling ---------- */
(function(){
  var cv=document.getElementById('cv-lv');if(!cv)return;
  var GR=[['animal',['dog','cat','horse','lion','rabbit']],['food',['bread','soup','rice','cheese','apple']],
    ['city',['Paris','London','Tokyo','Cairo','Lima']],['person',['teacher','doctor','writer','farmer','pilot']]];
  var TEXT=[
    'the dog chased the cat','the cat chased the rabbit','the lion chased the horse','the dog barked and ran','the horse ran across the field',
    'the cat slept all day','the dog slept by the door','the lion slept under a tree','the rabbit ran into the grass','the hungry lion ran fast',
    'a young rabbit slept in the grass','the horse slept in the barn','the dog ran after the rabbit','the cat ran from the dog','the lion roared and the horse ran',
    'we fed the dog','we fed the cat','we fed the horse','we fed the rabbit','the zoo keeper fed the lion',
    'we ate fresh bread','we ate hot soup','she cooked the rice','he cooked the soup','they served bread with cheese',
    'they served soup with bread','the rice was cooked and served','she ate a sweet apple','he sliced the apple','he sliced the cheese',
    'she sliced the bread','we ate rice for dinner','we ate cheese for lunch','the soup tasted good','the bread tasted fresh',
    'the apple tasted sweet','the cheese was served for dinner','they cooked apple and rice','fresh soup was served for lunch','the fresh cheese tasted good',
    'we visited Paris in spring','we visited London in June','they flew to Tokyo','they flew to Cairo','she lived in Lima',
    'he lived in London','she flew to Paris','he visited Tokyo last year','the train arrived in Paris','the train arrived in London',
    'the streets of Cairo are busy','the streets of Tokyo are busy','the streets of Lima are busy','we flew from London to Lima','many people live in Tokyo',
    'many people live in Cairo','they moved to Paris for work','she visited Cairo and Lima',
    'the teacher wrote a letter','the writer wrote a book','the doctor wrote a note','the teacher spoke to the class','the doctor spoke to the family',
    'the writer spoke about the book','the farmer works early','the pilot works late','the doctor works at night','the teacher works hard',
    'the farmer spoke with the teacher','the pilot wrote a report','the writer works at home','the pilot spoke to the passengers','the farmer wrote a list',
    'the doctor read the report','the teacher read the book'];
  var SKIP={the:1,a:1,and:1,to:1,in:1,of:1,for:1,was:1,are:1,at:1};
  var COL=[C.blue,C.brown,C.green,C.yellow],WORDS=[],GROUP=[],id={},count=[],PAIRS=[],table=[],total=0,IN,OUT,passes,sel=0,pos,from,u=1,scene,hits=[];
  var st=document.getElementById('lv-status'),chips=[].slice.call(document.querySelectorAll('[data-lv]'));
  function idx(w){if(id[w]===undefined){id[w]=count.length;count.push(0);}return id[w];}
  GR.forEach(function(g,k){g[1].forEach(function(w){idx(w);WORDS.push(w);GROUP.push(k);});});
  /* training pairs: each word with its neighbors up to 2 places away, small words left out */
  TEXT.forEach(function(line){var t=line.split(' ').filter(function(w){return !SKIP[w];}).map(function(w){var i=idx(w);count[i]++;return i;});
    t.forEach(function(c,i){for(var j=Math.max(0,i-2);j<=Math.min(t.length-1,i+2);j++)if(j!==i)PAIRS.push([c,t[j]]);});});
  count.forEach(function(n){total+=Math.pow(n,0.75);table.push(total);});
  function noise(){var r=Math.random()*total,i=0;while(table[i]<r)i++;return i;}
  /* one pass of stochastic gradient descent: 1 real pair against 5 random words */
  function pass(){
    var rate=Math.max(0.005,0.05/(1+passes/100)),i,j,q,k,d,t;
    for(i=PAIRS.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=PAIRS[i];PAIRS[i]=PAIRS[j];PAIRS[j]=t;}
    for(q=0;q<PAIRS.length;q++){var x=PAIRS[q][1],v=IN[PAIRS[q][0]],g=[0,0,0];
      for(k=0;k<=5;k++){var o=k?noise():x;if(k&&o===x)continue;var w=OUT[o],e=((k?0:1)-sig(v[0]*w[0]+v[1]*w[1]+v[2]*w[2]))*rate;
        for(d=0;d<3;d++){g[d]+=e*w[d];w[d]+=e*v[d];}}
      for(d=0;d<3;d++)v[d]+=g[d];}
    passes++;}
  /* all vectors lean one shared way early on, so compare them after taking away the average of the 20 */
  function unit(i){var m=[0,0,0],j,d;for(j=0;j<WORDS.length;j++)for(d=0;d<3;d++)m[d]+=IN[j][d]/WORDS.length;
    var v=[IN[i][0]-m[0],IN[i][1]-m[1],IN[i][2]-m[2]],n=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;return[v[0]/n,v[1]/n,v[2]/n];}
  function cos(a,b){var p=unit(a),q=unit(b);return p[0]*q[0]+p[1]*q[1]+p[2]*q[2];}
  function near(i){var l=[],j;for(j=0;j<WORDS.length;j++)if(j!==i)l.push([j,cos(i,j)]);l.sort(function(a,b){return b[1]-a[1];});return l.slice(0,3);}
  function now(){var k=RM?1:u,out=[],i,d,p,n;for(i=0;i<WORDS.length;i++){p=[0,0,0];for(d=0;d<3;d++)p[d]=from[i][d]+(pos[i][d]-from[i][d])*k;
      n=Math.sqrt(p[0]*p[0]+p[1]*p[1]+p[2]*p[2])||1;out.push([p[0]/n*1.4,p[1]/n*1.4,p[2]/n*1.4]);}return out;}
  function place(jump){var to=WORDS.map(function(w,i){return unit(i);});from=jump?to:now().map(function(p){return[p[0]/1.4,p[1]/1.4,p[2]/1.4];});pos=to;u=jump||RM?1:0;if(scene)scene.dirty=true;}
  function say(){var own=0,i;for(i=0;i<WORDS.length;i++)if(GROUP[near(i)[0][0]]===GROUP[i])own++;
    var h=(passes?'Sentences read <b>'+passes+'</b> times. ':'Nothing read yet, so the positions are random. ')+'Words whose nearest neighbor is in their own group: <b>'+own+' of '+WORDS.length+'</b>.<br>';
    h+='Nearest to <b>'+WORDS[sel]+'</b> ('+GR[GROUP[sel]][0]+'): '+near(sel).map(function(n){return WORDS[n[0]]+' ('+GR[GROUP[n[0]]][0]+') '+n[1].toFixed(2);}).join(', ')+'.';
    st.innerHTML=h;}
  function pick(i){sel=i;chips.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-lv')===WORDS[i]?'true':'false');});say();if(scene)scene.dirty=true;}
  function init(){var i;IN=[];OUT=[];for(i=0;i<count.length;i++){IN.push([Math.random()-0.5,Math.random()-0.5,Math.random()-0.5]);OUT.push([0,0,0]);}passes=0;place(true);pick(0);}
  document.getElementById('lv-read').addEventListener('click',function(){for(var k=0;k<5;k++)pass();place(false);say();});
  document.getElementById('lv-reset').addEventListener('click',init);
  chips.forEach(function(b){b.addEventListener('click',function(){pick(WORDS.indexOf(b.getAttribute('data-lv')));});});
  function ring(s,a,b){var p=[],q;for(q=0;q<=48;q++){var t=q/48*6.2832,v=[0,0,0];v[a]=1.4*Math.cos(t);v[b]=1.4*Math.sin(t);p.push(s.project(v[0],v[1],v[2]));}
    s.ctx.strokeStyle='rgba(155,166,179,0.22)';s.ctx.lineWidth=1;s.ctx.beginPath();p.forEach(function(c,i){if(i)s.ctx.lineTo(c[0],c[1]);else s.ctx.moveTo(c[0],c[1]);});s.ctx.stroke();}
  scene=makeScene(cv,{yaw:0.5,pitch:0.35,spin:true,sway:true,cz:0,scale:function(s){return Math.min(s.w,s.h)/3.45;},live:function(){return u<1;},
    tap:function(x,y){var b=-1,d=28,i;for(i=0;i<hits.length;i++){var e=Math.sqrt((hits[i][0]-x)*(hits[i][0]-x)+(hits[i][1]-y)*(hits[i][1]-y));if(e<d){d=e;b=i;}}if(b>=0)pick(b);},
    draw:function(s,t,dt){
      var ctx=s.ctx,P=now(),mark={},i;if(u<1)u=Math.min(1,u+dt/0.7);
      ring(s,0,1);ring(s,0,2);ring(s,1,2);
      hits=P.map(function(p){return s.project(p[0],p[1],p[2]);});
      near(sel).forEach(function(n){mark[n[0]]=1;line(s,P[sel],P[n[0]],'rgba(246,220,107,0.8)',1.5);});
      var order=WORDS.map(function(w,i){return i;}).sort(function(a,b){return hits[b][2]-hits[a][2];});
      order.forEach(function(i){var p=hits[i];ctx.beginPath();ctx.arc(p[0],p[1],(i===sel?7:5)*p[3],0,6.283);ctx.fillStyle=COL[GROUP[i]];ctx.fill();
        if(i===sel){ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.stroke();}});
      /* labels: the chosen word and its neighbors first, then the rest nearest first, skipping any that would overlap */
      var boxes=[],rank=order.slice().reverse().sort(function(a,b){return(b===sel?2:mark[b]?1:0)-(a===sel?2:mark[a]?1:0);});
      ctx.textAlign='left';ctx.textBaseline='middle';
      rank.forEach(function(i){var p=hits[i],must=i===sel||mark[i];ctx.font=(i===sel?'bold ':'')+'italic '+(s.w<600?14:16)+'px "STIX Two Text", Georgia, serif';
        var w=ctx.measureText(WORDS[i]).width,spots=[[p[0]+9,p[1]],[p[0]-9-w,p[1]],[p[0]-w/2,p[1]-15],[p[0]-w/2,p[1]+15]],k,pickd=null;
        for(k=0;k<4&&!pickd;k++){var x=clamp(spots[k][0],3,s.w-w-3),y=clamp(spots[k][1],10,s.h-10),hit=boxes.some(function(b){return x<b[0]+b[2]&&x+w>b[0]&&Math.abs(y-b[1])<14;});if(!hit)pickd=[x,y];}
        if(!pickd){if(!must)return;pickd=[clamp(p[0]+9,3,s.w-w-3),clamp(p[1],10,s.h-10)];}
        boxes.push([pickd[0],pickd[1],w]);ctx.lineWidth=3;ctx.strokeStyle='#0b0e13';ctx.strokeText(WORDS[i],pickd[0],pickd[1]);ctx.fillStyle=must?C.yellow:C.text;ctx.fillText(WORDS[i],pickd[0],pickd[1]);});
    }});
  init();
})();
