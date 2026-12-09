
/* ---------- engine: a height-field surface, painted back to front ---------- */
function Surface(N,D,ext,H){this.N=N;this.D=D;this.ext=ext;this.H=H;var n=(N+1)*(N+1);this.t=new Float32Array(n);this.px=new Float32Array(n);this.py=new Float32Array(n);this.pd=new Float32Array(n);this.ord=[];for(var i=0;i<N*N;i++)this.ord.push(i);this.qd=new Float32Array(N*N);}
Surface.prototype.fill=function(fn){var N=this.N,D=this.D;for(var j=0;j<=N;j++)for(var i=0;i<=N;i++){this.t[j*(N+1)+i]=clamp(fn(-D+2*D*i/N,-D+2*D*j/N),0,1);}};
Surface.prototype.world=function(x,y,t){return[x*this.ext/this.D,y*this.ext/this.D,t*this.H];};
Surface.prototype.draw=function(s,rp){
  var N=this.N,M=N+1,ext=this.ext,H=this.H,ctx=s.ctx,t=this.t,px=this.px,py=this.py,pd=this.pd,i,j;
  for(j=0;j<=N;j++)for(i=0;i<=N;i++){var k=j*M+i,p=s.project(-ext+2*ext*i/N,-ext+2*ext*j/N,t[k]*H);px[k]=p[0];py[k]=p[1];pd[k]=p[2];}
  var qd=this.qd;for(j=0;j<N;j++)for(i=0;i<N;i++){var a=j*M+i;qd[j*N+i]=pd[a]+pd[a+1]+pd[a+M]+pd[a+M+1];}
  this.ord.sort(function(p,q){return qd[q]-qd[p];});
  var cell=2*ext/N;ctx.lineWidth=0.6;ctx.lineJoin='round';
  for(var n=0;n<this.ord.length;n++){var q=this.ord[n];i=q%N;j=(q-i)/N;var a0=j*M+i,b0=a0+1,c0=a0+M+1,d0=a0+M;
    var tt=(t[a0]+t[b0]+t[c0]+t[d0])/4;
    var gx=((t[b0]+t[c0])-(t[a0]+t[d0]))*H/(2*cell),gy=((t[d0]+t[c0])-(t[a0]+t[b0]))*H/(2*cell);
    var nl=1/Math.sqrt(gx*gx+gy*gy+1),lit=Math.max(0,(0.45*gx+0.35*gy+0.82)*nl),br=0.58+0.5*lit;
    var c=rp(tt);ctx.fillStyle='rgb('+Math.round(c[0]*br)+','+Math.round(c[1]*br)+','+Math.round(c[2]*br)+')';
    ctx.strokeStyle='rgba(255,255,255,0.13)';
    ctx.beginPath();ctx.moveTo(px[a0],py[a0]);ctx.lineTo(px[b0],py[b0]);ctx.lineTo(px[c0],py[c0]);ctx.lineTo(px[d0],py[d0]);ctx.closePath();ctx.fill();ctx.stroke();
  }
};
function line(s,a,b,style,w){var p=s.project(a[0],a[1],a[2]),q=s.project(b[0],b[1],b[2]);s.ctx.strokeStyle=style;s.ctx.lineWidth=w||1;s.ctx.beginPath();s.ctx.moveTo(p[0],p[1]);s.ctx.lineTo(q[0],q[1]);s.ctx.stroke();}
function label(s,pos,txt,color){var p=s.project(pos[0],pos[1],pos[2]);var ctx=s.ctx;ctx.font=LABEL;ctx.textAlign='center';ctx.textBaseline='middle';var hw=ctx.measureText(txt).width/2+8,x=clamp(p[0],hw,s.w-hw),y=clamp(p[1],14,s.h-14);ctx.lineWidth=3;ctx.strokeStyle='#0b0e13';ctx.strokeText(txt,x,y);ctx.fillStyle=color;ctx.fillText(txt,x,y);}
function floorFrame(s,e){var c=[[-e,-e,0],[e,-e,0],[e,e,0],[-e,e,0]];for(var i=0;i<4;i++)line(s,c[i],c[(i+1)%4],'rgba(155,166,179,0.45)',1);}
function axes(s,surf,xl,yl,zl,zc){var e=surf.ext,m=e*1.2,cs=[[-e,-e],[e,-e],[e,e],[-e,e]],best=cs[0],bx=1e9;
  cs.forEach(function(c){var p=s.project(c[0],c[1],0);if(p[0]<bx){bx=p[0];best=c;}});
  line(s,[best[0],best[1],0],[best[0],best[1],surf.H*1.08],'rgba(155,166,179,0.8)',1);
  label(s,[0,-m,0],xl,C.text);label(s,[-m,0,0],yl,C.text);label(s,[best[0]*1.06,best[1]*1.06,surf.H*1.08+0.2],zl,zc);}
