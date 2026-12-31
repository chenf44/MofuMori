const vm=require('vm'),fs=require('fs'),a=require('node:assert/strict')
process.chdir(require('node:path').join(__dirname,'..'))
const code=fs.readFileSync('PipMimi.app/Contents/Resources/Desktop.js','utf8')
const $=x=>x
const R=(x,y,width,height)=>({origin:{x,y},size:{width,height}})
let clock=100000,methods,tick,shown=false,quit=false,menus=0,items=[],views=[],active=true
const screen={visibleFrame:R(0,0,1512,944)}
const panel={contentView:{addSubview(v){views.push(v)}},get orderFrontRegardless(){shown=true},setFrameOrigin(p){this.frame.origin=p},setFrameDisplay(r){this.frame=r}}
const png=data=>{a.equal(data.toString('ascii',1,4),'PNG');return {size:{width:data.readUInt32BE(16),height:data.readUInt32BE(20)},data}}
Object.assign($,{NSMakeRect:R,NSApplication:{sharedApplication:{setActivationPolicy(){},terminate(){quit=true}}},NSImageView:{alloc:{initWithFrame:frame=>({frame})}},NSImage:{alloc:{initWithData:png}},NSData:{alloc:{initWithBase64EncodedStringOptions:s=>Buffer.from(s,'base64')}},
 NSScreen:{mainScreen:screen,screens:{count:1,objectAtIndex:()=>screen}},NSPanel:{alloc:{initWithContentRectStyleMaskBackingDefer(r){panel.frame=r;return panel}}},NSColor:{clearColor:{}},
 NSTimer:{scheduledTimerWithTimeIntervalTargetSelectorUserInfoRepeats(dt,v,name,opt,rep){a.equal(dt,1/25);a(rep);tick=methods[name].implementation;return {get invalidate(){active=false}}}},
 NSMenuItem:{alloc:{initWithTitleActionKeyEquivalent:title=>({title})}},NSMenu:{alloc:{initWithTitle:()=>({addItem(i){if(i)items.push(i)},popUpMenuPositioningItemAtLocationInView(){menus++}})}},NSEvent:{mouseLocation:{x:1360,y:135}}})
const ObjC={import(x){a.equal(x,'Cocoa')},registerSubclass(def){methods=def.methods;$[def.name]={alloc:{initWithFrame:frame=>({frame})}}}}
const errors=[]
const h=vm.createContext({$,ObjC,console:{log(x){console.log(x);if(!x.includes('轻点互动'))errors.push(x)}},Date:{now:()=>clock}})
vm.runInContext(code,h)
h.run(["/Applications/PipMimi.app"])
a(shown);a.equal(h.images.length,34);a.equal(views.length,6)
const call=(method,e={modifierFlags:0})=>methods[method+':'].implementation(e)
function choose(key){let idx=h.keys.indexOf(key);a(idx>=0);call('petChoice',items.find(i=>i.tag===idx))}
let seen=new Set()
function run(ticks){
  for(let i=0;i<ticks;i++){
    clock+=40;tick()
    const expected={both:3,pip:2,mimi:1}
    const vis=h.layers.filter(v=>!v.hidden)
    a(vis.length>=1&&vis.length<=5); if(h.mode!=="both")a(vis.length<=expected[h.mode]+1)
    for(let v of vis){
      let id=h.images.indexOf(v.image)
      a(id>=0);seen.add(id)
      a(Number.isFinite(v.frame.origin.x+v.frame.origin.y))
    }
  }
}
a.equal(h.action,'berry');run(400);a.equal(h.action,'idle')
call('rightMouseDown');a.equal(menus,1)
for(const mode of ['pip','mimi','both']){
 choose(mode);a.equal(h.mode,mode)
 for(const size of [150,270,200]){choose('size'+size);a.equal(h.size,size);run(6)}
}
for(const key of ['berry','peek','orbit','bounce','sleep','wake','idle']){
 choose(key);a.equal(h.action,key);run(220)
 a.equal(h.action,key==='sleep'?'sleep':'idle')
}
function tap(side,delay=0,n=1){
 $.NSEvent.mouseLocation={x:panel.frame.origin.x+h.width()*side,y:panel.frame.origin.y+100}
 call('mouseDown',{clickCount:n,modifierFlags:0});clock+=delay;call('mouseUp');run(7)
}
tap(.25);a.equal(h.action,'patP');run(60)
tap(.75);a.equal(h.action,'patM');run(60)
tap(.75,650);a.equal(h.action,'sleep');run(30)
tap(.25);a.equal(h.action,'wake');run(40)
tap(.25,0,2);a.equal(h.action,'bounce')
call('mouseDown');$.NSEvent.mouseLocation={x:-1000,y:-1000};call('mouseDragged');call('mouseUp')
a.equal(panel.frame.origin.x,0);a.equal(panel.frame.origin.y,0)
choose('mimi');run(5);choose('berry');a.equal(h.mode,'both');run(220)
const visible=()=>Array.from(h.layers).filter(v=>!v.hidden).map(v=>h.images.indexOf(v.image))
a.equal(h.submenus.length,6)
a.equal(h.keys.filter(x=>x.startsWith('face')).length,26)
for(let id of [...Array(24).keys(),30,31]){
 choose('face'+id);run(3);a(visible().includes(id))
}
choose('face7');choose('face14')
run(1200);a.equal(h.action,'pose');a.deepEqual(visible(),[14,7,24])
choose('idle');run(5);a.equal(h.state.pinP,null);a.equal(h.state.pinM,null)
for(const key of ['hold','hug','squabble','peace','glance','yawn','dream']){
 choose(key);a.equal(h.action,key);run(230);a.equal(h.action,'idle')
}
for(const [side,picked] of [[.25,'pip'],[.75,'mimi']]){
 $.NSEvent.mouseLocation={x:panel.frame.origin.x+h.width()*side,y:panel.frame.origin.y+100}
 call('mouseDown');$.NSEvent.mouseLocation.x+=55;call('mouseDragged')
 run(35);a.equal(h.action,'carry');a.equal(h.state.picked,picked)
 call('mouseUp');a.equal(h.action,'land');run(28);a.equal(h.action,'idle')
}
choose('auto');a(!h.autoPlay);run(1300);a.equal(h.action,'idle')
$.NSEvent.mouseLocation={x:-440,y:200};run(20);a(h.state.gaze.m.x<-.8)
$.NSEvent.mouseLocation={x:1320,y:200};run(20);a(h.state.gaze.m.x>.8)
choose('follow');run(30);a(!visible().some(x=>x>=32));choose('follow')
choose('auto');a(h.autoPlay)
for(let mode of ['pip','mimi','both']){
 choose(mode)
 for(let i=0;i<24;i++){
   const last=h.lastAuto
   a(h.nextAuto-h.since>=20000&&h.nextAuto-h.since<=40000)
   clock=h.nextAuto;run(1);a.notEqual(h.action,'idle');a.notEqual(last,h.action)
   a.equal(h.mode,mode)
   if(mode!=='both')a(!h.isDuet(h.action))
   run(225);a.equal(h.action,'idle')
 }
}
choose('sleep');run(1400);a.equal(h.action,'sleep')
choose('mimi');choose('face4');run(2);a.equal(h.mode,'both');a(visible().includes(4))
a(h.keys.includes('update'));a.equal(h.compareVersion('0.10.0','0.9.0'),1)
a.throws(()=>h.compareVersion('0.3','0.3.0'))
a.throws(()=>h.compareVersion('0.3.4;echo','0.3.0'))
a.equal(h.compareVersion('0.3.0','0.3.0'),0)
const messages=[]
let version='0.4.0',status=0,confirm=false,installed=0,select=0
$.NSApplication.sharedApplication.activateIgnoringOtherApps=()=>{}
ObjC.unwrap=x=>x
$.NSOpenPanel={openPanel:{get runModal(){return select},URLs:{objectAtIndex:()=>({path:"/path/是 MIMI/PipMimi.app"})}}}
$.NSFileManager={defaultManager:{fileExistsAtPath:()=>true,contentsAtPath:()=>version}}
$.NSString={alloc:{initWithDataEncoding:d=>d}}
$.NSAlert={alloc:{get init(){return{addButtonWithTitle(){},get runModal(){messages.push(this.messageText);return confirm?1001:1000}}}}}
$.NSTask={alloc:{get init(){return{get launch(){installed++;a.equal(this.arguments[2],"/path/是 MIMI/PipMimi.app")},get terminationStatus(){return status}}}}}
function update(){choose('update');run(1);a(!h.updating)}
update();a.equal(installed,0)
select=1;version='0.2.0';update();a.equal(messages.pop(),'没有安装更新')
version='0.3.0';update();a.equal(messages.pop(),'没有安装更新')
version='0.4.0';update();a.equal(installed,0)
confirm=true;status=12;update();a.equal(installed,1);a(!quit);a.equal(messages.pop(),'未完成更新')
status=0;update();a.equal(installed,2);a(quit)
console.log('Update menu passed: cancel, version rejection, confirm, failure, successful handover')
choose('quit');a(quit);a(!active);a.deepEqual(errors,[]);a.equal(seen.size,34)
console.log('OK: 34 sprites, 26 expression choices, paired actions, 72 random idle cycles, modes, sleep, gaze, gestures, menus, exit (simulated Cocoa)')
