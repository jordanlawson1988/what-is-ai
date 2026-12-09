
/* ---------- engine: boxes in 3D ---------- */
function quadHit(q,x,y){var sg=0;for(var i=0;i<4;i++){var a=q[i],b=q[(i+1)%4],cr=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(cr!==0){var g=cr>0?1:-1;if(sg===0)sg=g;else if(g!==sg)return false;}}return true;}
function drawBoxes(s,list){
  var faces=[],ctx=s.ctx;
  list.forEach(function(b,bi){var x0=b.x-b.w/2,x1=b.x+b.w/2,y0=b.y-b.d/2,y1=b.y+b.d/2,z0=b.z,z1=b.z+b.h;
    var v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(function(q){return s.project(q[0],q[1],q[2]);});
    [[4,5,6,7,1],[0,1,5,4,0.7],[1,2,6,5,0.55],[2,3,7,6,0.7],[3,0,4,7,0.55]].forEach(function(f){var q=[v[f[0]],v[f[1]],v[f[2]],v[f[3]]];faces.push({q:q,d:(q[0][2]+q[1][2]+q[2][2]+q[3][2])/4,sh:f[4],b:b,bi:bi});});});
  faces.sort(function(a,b){return b.d-a.d;});
  faces.forEach(function(f){var c=f.b.rgb;ctx.beginPath();f.q.forEach(function(q,j){if(j)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1]);});ctx.closePath();
    ctx.fillStyle='rgb('+Math.round(c[0]*f.sh)+','+Math.round(c[1]*f.sh)+','+Math.round(c[2]*f.sh)+')';ctx.fill();
    ctx.lineWidth=f.b.on?2.2:1;ctx.strokeStyle=f.b.on?C.yellow:'rgba(255,255,255,0.28)';ctx.stroke();});
  return faces;
}
function boxAt(faces,x,y){for(var i=faces.length-1;i>=0;i--)if(quadHit(faces[i].q,x,y))return faces[i].bi;return -1;}
