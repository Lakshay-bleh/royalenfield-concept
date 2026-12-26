import * as T from 'three'
const root=document.documentElement,$=q=>document.querySelector(q),still=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still/.test(location.search)
const ban=()=>root.style.setProperty('--ban',$('.banner').offsetHeight+'px');ban();addEventListener('resize',ban)
let gl;if(!still)try{gl=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,depth:false,powerPreference:'high-performance'})}catch(e){}
if(gl){root.classList.add('live');Promise.all([import('./thump.js'),Promise.race([document.fonts.load('900 40px Anybody','THUMP'),new Promise(r=>setTimeout(r,2500))])]).then(([m])=>m.start(gl))}
else{$('#big').textContent='Kick it, on a real one.';$('#sub').textContent='The kick-start game needs motion and WebGL. The four strokes above are the whole idea.'}
