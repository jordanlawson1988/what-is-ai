
/* ---------- backprop 301: vanishing gradients, measured on a real deep network ---------- */
(function(){
  var cv=document.getElementById('cv-vg');if(!cv)return;
  var DEP=12,WID=10,R={},mode='sig',scene;
  function gauss(){var u=1-Math.random(),v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283*v);}
  function measure(m){var acc=[],t,l,i,j;for(l=0;l<DEP;l++)acc.push(0);
    for(t=0;t<30;t++){var Ws=[],h=[],zs=[],sd=Math.sqrt((m==='sig'?1:2)/WID);var x=[];for(i=0;i<WID;i++)x.push(gauss());h.push(x);
      for(l=0;l<DEP;l++){var Wm=[],z=[],o=[];for(i=0;i<WID;i++){Wm.push([]);var a=0;for(j=0;j<WID;j++){var w=gauss()*sd;Wm[i].push(w);a+=w*h[l][j];}z.push(a);var f=m==='sig'?sig(a):Math.max(0,a);o.push(m==='skip'?h[l][i]+f*0.5:f);}Ws.push(Wm);zs.push(z);h.push(o);}
      var g=[];for(i=0;i<WID;i++)g.push(1);var base=Math.sqrt(WID);
      for(l=DEP-1;l>=0;l--){var gz=[],gn=[];for(i=0;i<WID;i++){var dv=m==='sig'?sig(zs[l][i])*(1-sig(zs[l][i])):(zs[l][i]>0?1:0);gz.push(g[i]*dv*(m==='skip'?0.5:1));}
        for(j=0;j<WID;j++){var b=0;for(i=0;i<WID;i++)b+=Ws[l][i][j]*gz[i];gn.push(m==='skip'?g[j]+b:b);}g=gn;var nn=0;g.forEach(function(v){nn+=v*v;});acc[l]+=Math.log(Math.sqrt(nn)/base+1e-30)/Math.LN10;}}
    return acc.map(function(v){return v/30;});}
  ['sig','relu','skip'].forEach(function(m){R[m]=measure(m);});
  var btns=document.querySelectorAll('[data-vg]');
  function set(m){mode=m;btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.vg===m?'true':'false');});var e=R[m][0],x=Math.pow(10,-e);
    document.getElementById('vg-status').innerHTML='By the time it reaches the first layer, the signal is '+(e<-0.3?'about <b>'+(x>=1e6?Math.round(x/1e6)+' million':(x>=1000?(Math.round(x/100)*100).toLocaleString('en-US'):x.toFixed(x>=10?0:1)))+' times smaller</b> than at the last layer.':(e>0.3?'about <b>'+Math.pow(10,e).toFixed(1)+' times larger</b> than at the last layer, and stays usable.':'<b>about the same size</b> as at the last layer.'))+(m==='sig'?' The sigmoid\u2019s slope is never more than one quarter, so with typical starting weights each layer shrinks the signal several-fold.':(m==='relu'?' ReLU passes the signal through unchanged wherever a unit is active, so with suitable starting weights it keeps its size on average.':' The shortcut gives the signal a path around every layer.'));if(scene)scene.dirty=true;}
  btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.vg);});});
  var bl=rgb(C.blue),rd=rgb(C.red);
  scene=makeScene(cv,{yaw:0.3,pitch:0.36,spin:true,sway:true,cz:0.7,scale:function(s){return Math.min(s.w/5,s.h/3.2);},draw:function(s){
    var boxes=[],k,ctx=s.ctx;for(k=0;k<=6;k++)line(s,[-2,0.4,k*0.25],[2,0.4,k*0.25],'rgba(155,166,179,'+(k===6?0.5:0.18)+')',1);
    for(k=0;k<DEP;k++){var e=R[mode][k],h=clamp((e+6)/6,0.01,1.25)*1.5;boxes.push({x:(k-5.5)*0.31,y:0,z:0,w:0.2,d:0.3,h:h,rgb:e<-2?rd:bl});}drawBoxes(s,boxes);
    label(s,[-1.7,-0.55,0],'first layer',C.text);label(s,[1.7,-0.55,0],'last layer',C.text);label(s,[-2.3,0.4,1.5],'full size',C.muted);label(s,[-2.3,0.4,0.75],'1,000\u00d7 smaller',C.muted);
  }});
  set('sig');
})();
