ObjC.import('Cocoa')
var app,panel,container,overlay,menu,timer,images=[],layers=[],keys=[],drag=null
var mode='both',action='idle',size=200,epoch=0,since=0,pending=null,reported=false
function width(){return mode==='both'?size*1.75:size}
function bounds(x,y){
 var best,distance=Infinity,ss=$.NSScreen.screens,w=width()
 for(var i=0;i<ss.count;i++){
   var r=ss.objectAtIndex(i).visibleFrame
   var X=Math.max(r.origin.x,Math.min(x,r.origin.x+r.size.width-w))
   var Y=Math.max(r.origin.y,Math.min(y,r.origin.y+r.size.height-size))
   var d=(X-x)*(X-x)+(Y-y)*(Y-y)
   if(d<distance){distance=d;best=$.NSMakeRect(X,Y,w,size)}
 }
 return best
}
function layout(next,n){
 var f=panel.frame
 mode=next;size=n
 panel.setFrameDisplay(bounds(f.origin.x+f.size.width-width(),f.origin.y),true)
 overlay.frame=$.NSMakeRect(0,0,width(),size)
 play('idle')
}
var autoPlay=true,follow=true,nextAuto=0,lastAuto='',buttons={},submenus=[]
var state={pinP:null,pinM:null,picked:'pip',gaze:{p:{x:0,y:0},m:{x:0,y:0}}}
function schedule(){nextAuto=Date.now()+20000+Math.floor(Math.random()*20000)}
function pickActivity(){
 var pool=mode==='both'?['yawn','dream','glance','glance','hold','hug','squabble','peace','peek','berry','bounce','orbit']:
   mode==='pip'?['dream','yawn','orbit','bounce']:['dream','yawn','bounce']
 pool=pool.filter(function(k){return k!==lastAuto})
 lastAuto=pool[Math.floor(Math.random()*pool.length)]
 return lastAuto
}
function gazeAtCursor(){
 var mouse=follow?$.NSEvent.mouseLocation:null
 var f=panel.frame.origin
 function aim(g,cx,cy){
   var dx=mouse?(mouse.x-f.x)*400/size-cx:0,dy=mouse?400-(mouse.y-f.y)*400/size-cy:0
   var radius=Math.sqrt(dx*dx+dy*dy+10000)
   g.x+=.33*(dx/radius-g.x);g.y+=.33*(dy/radius-g.y)
 }
 aim(state.gaze.p,mode==='both'?186:211,223)
 aim(state.gaze.m,mode==='both'?531:206,194)
}
function play(key){
 if(key!=='pose'){state.pinP=null;state.pinM=null}
 action=key;since=Date.now();pending=null
 if(action==='idle')schedule()
 draw()
}
function draw(){
 var now=Date.now(),t=Math.max(0,(now-since)/1000),age=(now-epoch)/1000
 if(duration[action]&&t>=duration[action]){action='idle';since=now;t=0;schedule()}
 if(action==='idle')gazeAtCursor()
 var frames=scene(mode,action,t,age,state),s=size/400
 for(var i=0;i<layers.length;i++){
  var f=frames[i],v=layers[i]
  if(!f){if(cache[i]!==null){v.hidden=true;cache[i]=null}continue}
  var w=s*f[3],h=s*(f[4]||f[3])
  var x=Math.round(2*s*f[1])/2,y=Math.round(2*(size-s*f[2]-h))/2
  var prev=cache[i]
  if(!prev)v.hidden=false
  if(!prev||prev[0]!==f[0])v.image=images[f[0]]
  if(!prev||prev[1]!==x||prev[2]!==y||prev[3]!==w||prev[4]!==h)v.frame=$.NSMakeRect(x,y,w,h)
  cache[i]=[f[0],x,y,w,h]
 }
}
var cache=[]
function step(){
 if(updateStep())return
 if(pending&&!drag&&Date.now()>=pending.at){play(pending.key);return}
 if(autoPlay&&!drag&&!pending&&action==='idle'&&Date.now()>=nextAuto){play(pickActivity());return}
 draw()
}
function choose(key){
 if(key==='update'){wantsUpdate=true;return}
 if(key==='quit'){if(timer)timer.invalidate;app.terminate(overlay);return}
 if(key==='both'||key==='pip'||key==='mimi'){layout(key,size);return}
 if(key.indexOf('size')===0){layout(mode,Number(key.slice(4)));return}
 if(key==='auto'){autoPlay=!autoPlay;schedule();refresh();return}
 if(key==='follow'){follow=!follow;refresh();return}
 if(key.indexOf('face')===0){
   var id=Number(key.slice(4)),isP=id<12||id===30
   if((isP&&mode==='mimi')||(!isP&&mode==='pip'))layout('both',size)
   if(isP)state.pinP=id;else state.pinM=id
   play('pose');return
 }
 if((isDuet(key)||key==='berry'||key==='peek'||key==='glance')&&mode!=='both')layout('both',size)
 if(key==='orbit'&&mode==='mimi')layout('both',size)
 play(key)
}
function refresh(){
 for(var k in buttons){
   var marked=k===mode||k==='size'+size||(k==='auto'&&autoPlay)||(k==='follow'&&follow)||
      k==='face'+state.pinP||k==='face'+state.pinM
   buttons[k].state=marked?1:0
 }
}
function menuAtMouse(){
 drag=null;pending=null
 if(action==='carry')play('land')
 refresh()
 menu.popUpMenuPositioningItemAtLocationInView($(),$.NSEvent.mouseLocation,$())
}
function down(e){
 if(Number(e.modifierFlags)&(1<<18)){menuAtMouse();return}
 var p=$.NSEvent.mouseLocation,f=panel.frame.origin
 drag={x:p.x,y:p.y,ox:f.x,oy:f.y,at:Date.now(),clicks:Number(e.clickCount)||1,moved:false}
}
function move(){
 if(!drag)return
 var p=$.NSEvent.mouseLocation,x=p.x-drag.x,y=p.y-drag.y
 if(!drag.moved&&x*x+y*y<16)return
 if(!drag.moved){
  state.picked=mode==='pip'||(mode==='both'&&drag.x-drag.ox<width()/2)?'pip':'mimi'
  drag.moved=true;play('carry')
 }
 panel.setFrameOrigin(bounds(drag.ox+x,drag.oy+y).origin)
}
function up(){
 if(!drag)return
 var d=drag;drag=null
 if(d.moved){play('land');return}
 if(action==='sleep'){play('wake');return}
 if(Date.now()-d.at>=550){play('sleep');return}
 if(d.clicks>1||pending){play('bounce');return}
 var isPip=mode==='pip'||(mode==='both'&&d.x-d.ox<width()/2)
 pending={at:Date.now()+220,key:isPip?'patP':'patM'}
}
function handler(fn){
 return {types:['void',['id']],implementation:function(sender){try{fn(sender)}catch(e){if(!reported)console.log('PIP & MIMI '+String(e)+' line '+e.line);reported=true}}}
}
function fillMenu(parent,entries){
 parent.autoenablesItems=false
 entries.forEach(function(entry){
  if(!entry){parent.addItem($.NSMenuItem.separatorItem);return}
  var child=Array.isArray(entry[1])
  var item=$.NSMenuItem.alloc.initWithTitleActionKeyEquivalent(entry[0],'petChoice:','')
  item.target=overlay;item.tag=keys.length
  keys.push(child?'group':entry[1])
  parent.addItem(item)
  if(child){
   var sub=$.NSMenu.alloc.initWithTitle(entry[0])
   submenus.push(sub);fillMenu(sub,entry[1]);item.submenu=sub
  }else buttons[entry[1]]=item
 })
}
function createMenu(){
 var pip=['待机脸','闭眼','吃惊','眨眼','气鼓鼓','害羞','跳起来','嘴馋','打盹','伸手','咬草莓','吃饱啦']
 var mimi=['待机脸','闭眼','吃惊','招手','捂脸','微笑','跳起来','好奇','打盹','捧草莓','递草莓','委屈']
 function faces(arr,n){
  var group=arr.map(function(label,i){return [label,'face'+(i+n)]})
  group.push(['打哈欠',n?'face31':'face30'])
  return group
 }
 menu=$.NSMenu.alloc.initWithTitle('PIP & MIMI')
 fillMenu(menu,[
  ['PIP 的表情',faces(pip,0)],['MIMI 的表情',faces(mimi,12)],['回到待机','idle'],null,
  ['双人互动',[['牵牵手','hold'],['抱一抱','hug'],['拌嘴又和好','squabble'],['送爱心','peace'],['偷偷看对方','glance'],['草莓去哪了？','berry'],['躲猫猫','peek']]],
  ['小动作',[['小行星绕圈','orbit'],['一起蹦','bounce'],['发呆','dream'],['打哈欠','yawn']]],
  ['睡一会儿','sleep'],['起床','wake'],null,
  ['自动互动','auto'],['眼睛跟随鼠标','follow'],null,
  ['显示角色',[['PIP 和 MIMI','both'],['只看 PIP','pip'],['只看 MIMI','mimi']]],
  ['大小',[['小号','size150'],['中号','size200'],['大号','size270']]],null,['更新…','update'],['退出桌宠','quit']
 ])
 refresh()
}
function run(argv){
 currentBundle=argv&&argv[0]?String(argv[0]):''
 app=$.NSApplication.sharedApplication
 app.setActivationPolicy(1)
 var data=embeddedPNGs()
 for(var i=0;i<data.length;i++){
  var raw=$.NSData.alloc.initWithBase64EncodedStringOptions($(data[i]),0)
  var im=$.NSImage.alloc.initWithData(raw)
  if(!im||!(im.size.width>0))throw Error('图像读取失败 '+i)
  images.push(im)
 }
 var sc=$.NSScreen.mainScreen.visibleFrame
 var rect=bounds(sc.origin.x+sc.size.width-width()-16,sc.origin.y+12)
 panel=$.NSPanel.alloc.initWithContentRectStyleMaskBackingDefer(rect,128,2,false)
 panel.opaque=false;panel.hasShadow=false;panel.hidesOnDeactivate=false
 panel.backgroundColor=$.NSColor.clearColor;panel.level=3;panel.collectionBehavior=1|256
 container=panel.contentView
 for(var j=0;j<5;j++){
  var v=$.NSImageView.alloc.initWithFrame($.NSMakeRect(0,0,size,size))
  v.imageScaling=3;v.editable=false;v.imageFrameStyle=0
  container.addSubview(v);layers.push(v)
 }
 ObjC.registerSubclass({name:'PipMimiSurface',superclass:'NSView',methods:{
   'acceptsFirstMouse:':{types:['bool',['id']],implementation:function(){return true}},
   'mouseDown:':handler(down),'mouseDragged:':handler(move),'mouseUp:':handler(up),
   'rightMouseDown:':handler(menuAtMouse),'tickPets:':handler(step),
   'petChoice:':handler(function(item){choose(keys[Number(item.tag)])})
 }})
 overlay=$.PipMimiSurface.alloc.initWithFrame($.NSMakeRect(0,0,width(),size))
 container.addSubview(overlay)
 createMenu()
 epoch=since=Date.now();action='berry';draw();panel.orderFrontRegardless
 timer=$.NSTimer.scheduledTimerWithTimeIntervalTargetSelectorUserInfoRepeats(1/25,overlay,'tickPets:',overlay,true)
 console.log('PIP & MIMI · 轻点互动，双击跳跃，长按后松开睡觉。右键可选表情、双人互动、开关眼神跟随或退出。')
 app.run
}
