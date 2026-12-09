
(function(){
'use strict';
var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function sig(z){return 1/(1+Math.exp(-z));}
function tok(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
var C={bg:tok('--bg'),text:tok('--text'),muted:tok('--muted'),rule:tok('--rule'),blue:tok('--blue'),deep:tok('--blue-deep'),brown:tok('--brown'),yellow:tok('--yellow'),green:tok('--green'),red:tok('--red')};
function rgb(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function ramp(stops){var cs=stops.map(rgb);return function(t){t=clamp(t,0,1)*(cs.length-1);var i=Math.min(cs.length-2,Math.floor(t)),f=t-i,a=cs[i],b=cs[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];};}
var LABEL='italic 16px "STIX Two Text", Georgia, serif';
