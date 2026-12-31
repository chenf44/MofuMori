// Coordinates use a 400-unit square per character, with y measured from the top.
var duration={berry:8.4,bounce:2.6,peek:3.1,patP:2.1,patM:2.15,orbit:3.2,wake:1.4,
 hold:3.9,hug:4.5,squabble:8.8,peace:5.35,land:.94,yawn:3.45,glance:3.72,dream:3.65}
function isDuet(k){return k==='hold'||k==='hug'||k==='squabble'||k==='peace'}
function clamp(k){return Math.min(1,Math.max(0,k))}
function ease(k){k=clamp(k);return k*k*(3-2*k)}
function hop(t,start,span,height){
 var k=clamp((t-start)/span);return 4*k*(1-k)*height
}
function between(t,start,stop){return t>=start&&t<stop}
function scene(mode,action,t,age,state){
 state=state||{}
 if(duration[action]&&t>=duration[action])action='idle'
 var dual=mode==='both',P=dual?175:200,M=dual?525:200
 var p=between(age%5.5,3.1,3.29)?1:0,m=between(age%4.6,1.66,1.84)?13:12
 var a=0,b=0,dx=0,dy=0,rest=0
 var held=action==='pose',pair=-1,sway=0,lift=0
 if(held){
   if(state.pinP!=null)p=state.pinP
   if(state.pinM!=null)m=state.pinM
   if(p===8)rest=1
 }else if(dual&&isDuet(action)){
   // The two sets of feet meet at a common baseline. Use the paired sprites only at contact.
   var end=duration[action],closing=ease((t-.12)/.55),leaving=ease((t-end+.62)/.57)
   var near=closing-leaving
   dx=49*near;dy=-dx
   a=hop(t,.12,.5,13)+hop(t,end-.6,.52,14)
   b=hop(t,.22,.43,9)+hop(t,end-.56,.5,10)
   p=t<.7?9:5;m=t<.7?19:17
   if(between(t,.65,end-.6)){
     if(action==='hold')pair=25
     if(action==='hug')pair=t<1.13||t>end-1.1?25:26
     if(action==='peace')pair=t<1.15?28:t<3.05?29:t<4.1?26:25
     if(action==='squabble')pair=t<2.06?27:t<3.62?28:t<4.52?25:t<6.08?29:t<7.6?26:25
     sway=4*Math.sin((t-.65)*3.9)
     lift=2+2*Math.sin(t*3)
     if(pair===27){lift=hop(t,.73,.32,14)+hop(t,1.28,.31,12);sway=3*Math.sin(t*23)}
     if(pair===28){sway=0;lift=0}
     if(pair===29)lift=hop(t,action==='peace'?1.15:4.52,.54,17)
   }
 }else if(action==='yawn'){
   p=t<.4?1:t<2.05?30:t<2.7?1:0
   m=t<.48?19:t<.88?13:t<2.63?31:t<3.1?13:12
   a=6*(ease((t-.4)/.8)-ease((t-1.35)/.65))
   b=5*(ease((t-.88)/.7)-ease((t-1.95)/.65))
 }else if(action==='dream'){
   p=t<.45||between(t,2.6,2.76)?1:0
   m=t<.26||between(t,2.38,2.58)?13:12
 }else if(action==='glance'){
   if(between(t,1.95,2.12))p=1
   if(between(t,2.66,2.82))m=13
   dx=12*(ease(t/.72)-ease((t-2.95)/.65));dy=-dx
 }else if(action==='carry'||action==='land'){
   var pick=state.picked||'pip',left=pick==='pip',land=action==='land'
   var amp=land?1-ease(t/.22):ease(t/.12)
   var wobble=land?0:Math.sin(t*11)*7
   var h=land?28*amp+hop(t,.22,.28,10)+hop(t,.50,.19,3):amp*(28+5*Math.sin(t*14))
   var flail=!land&&t>.17&&t%.54<.24
   var contact=land&&between(t,.18,.4)
   p=left?(contact?1:land&&t>.4?4:flail?6:2):9
   m=!left?(contact?13:land&&t>.4?15:flail?18:14):19
   if(left){a=h;dx=wobble;b=land?hop(t,.18,.35,8):0}
   else{b=h;dy=wobble;a=land?hop(t,.18,.35,8):0}
 }else if(action==='berry'){
   // Sleep, smell the berry, lunge, munch, sheepish apology, reconciliation.
   p=t<1.85?8:t<2.14?9:t<2.97?7:t<3.44?9:t<4.44?10:t<5.48?11:t<6.42?2:t<7.6?5:3
   m=t<.56?19:t<1.45?21:t<3.44?22:t<4.58?14:t<6.4?23:t<7.2?19:t<7.6?17:18
   rest=1-ease((t-1.5)/.53)
   dx=86*ease((t-2.93)/.48)-86*ease((t-3.46)/.6)+36*(ease((t-5.8)/.56)-ease((t-7.32)/.52))
   dy=-34*(ease((t-.9)/.7)-ease((t-3.46)/.35))
   a=hop(t,2.97,.64,38)+hop(t,3.72,.25,7)+hop(t,4.05,.24,5)+hop(t,7.57,.56,29)
   b=hop(t,.22,.57,11)+hop(t,3.44,.49,33)+hop(t,7.61,.58,41)
   if(between(t,4.62,5.12))dy+=3*Math.sin(t*43)
 }else if(action==='sleep'){
   p=t<.38?1:8;m=t<.45?13:20;rest=ease(t/.9)
 }else if(action==='wake'){
   p=t<.26?1:t<.84?2:3;m=t<.38?13:t<.94?19:15;rest=1-ease(t/.65)
   a=hop(t,.26,.59,39);b=hop(t,.55,.56,15)
 }else if(action==='patP'){
   p=t<.33?2:t<1.05?4:t<1.84?5:3;m=t<1.08?19:17
   a=hop(t,0,.35,22);dx=6*Math.sin(25*t)*clamp(1-t/1.1)
 }else if(action==='patM'){
   m=t<.28?14:t<1?16:t<1.78?17:15;p=t<.83?0:3
   b=hop(t,1,.55,18)
 }else if(action==='bounce'){
   var k=t%.8
   p=k<.14?5:k<.69?6:3;m=k<.25?17:k<.79?18:15
   a=hop(k,.14,.55,42);b=hop(k,.25,.54,37)
   dx=10*Math.sin(t*7.85);dy=-dx
 }else if(action==='peek'){
   p=t<.65?3:t<1.85?1:t<2.42?2:6
   m=t<.28?19:t<1.68?16:t<2.32?15:18
   a=hop(t,1.85,.47,36);b=hop(t,2.29,.57,39)
 }else if(action==='orbit'){
   p=t<.53?4:t<2.3?9:2;m=t<1.48?19:t<2.4?14:17
   a=hop(t,2.3,.6,37);b=hop(t,1.48,.47,19)
 }
 P+=dx;M+=dy
 var out=[]
 var my=Math.min(0,-b-1.6*Math.sin(age*2+.7)),py=Math.min(0,-a-1.7*Math.sin(age*2.1))
 if(pair>=0)out.push([pair,sway,-lift,700,400])
 else if(mode!=='pip')out.push([m,M-200,my,400])
 if(mode!=='mimi'){
  if(pair<0)out.push([p,P-200,py,400])
  var sx=P-117+Math.sin(age*1.45)*8,sy=93+Math.sin(age*2.32)*9-a*.34
  if(action==='orbit'){
    var v=ease(t/3.18)*Math.PI*2
    sx=P-118*Math.cos(v)+34*Math.sin(v);sy=189-100*Math.cos(v)-106*Math.sin(v)
  }
  if(action==='berry'){
   var gift=ease((t-5.35)/1.05)-ease((t-7.13)/1.17)
   sx+=(dual?338:215)*gift;sy+=gift*30
  }
  sx=sx*(1-rest)+(P-125)*rest;sy=sy*(1-rest)+332*rest
  out.push([24,Math.max(1,sx-42),Math.max(0,sy-42),84])
 }
 // Eye tiles travel only while the toy faces the viewer. Blinking hides the tiles.
 function look(id,X,Y,left){
   var gx=0,gy=0
   if(action==='idle'&&state.gaze){
     var gaze=left?state.gaze.p:state.gaze.m
     gx=gaze.x;gy=gaze.y
   }
   if(action==='glance'){
     var q=t-(left?0:.56)
     gx=(left?1:-1)*(ease(q/.35)-ease((q-2.35)/.48));gy=-.19*gx
   }
   if(action==='dream'){
     gx=.38*(ease((t-.4)/.95)-ease((t-2.45)/.85));gy=-1.1*gx
   }
   if(Math.abs(gx)+Math.abs(gy)>.035)
     out.push([left?32:33,X-200+(left?131:126)+gx*6,Y+(left?191:162)+gy*4,160,64])
 }
 if(pair<0&&mode!=='mimi'&&p===0)look(p,P,py,true)
 if(pair<0&&mode!=='pip'&&m===12)look(m,M,my,false)
 return out
}
