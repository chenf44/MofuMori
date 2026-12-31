// Optional animation preview renderer. Requires @napi-rs/canvas. Write PNG frames outside the project.
const fs=require('fs'),vm=require('vm'),path=require('path'),{loadImage,createCanvas}=require('@napi-rs/canvas')
const out=path.resolve(process.argv[2]||'preview')
fs.mkdirSync(out,{recursive:true})
process.chdir(path.join(__dirname,'..'))
const read=s=>fs.readFileSync(s,'utf8')
const paths=JSON.parse(read('assets/frames.json'))
const scene=vm.runInNewContext(read('src/poses.js')+';scene')
;(async()=>{
 const imgs=await Promise.all(paths.map(f=>loadImage(f)))
 const cv=createCanvas(560,320),ctx=cv.getContext('2d')
 let j=0
 for(const [act,count] of [['idle',21],['carry',14],['land',12],['squabble',110],['yawn',44],['idle',8]]){
  for(let n=0;n<count;n++,j++){
   const t=n*.08,angle=2*Math.PI*n/count
   const gaze={x:Math.sin(angle),y:-Math.sin(2*angle)/2}
   const sprites=scene('both',act,t,j*.08,{gaze:{p:gaze,m:gaze},picked:'pip'})
   ctx.clearRect(0,0,560,320)
   for(const [id,x,y,w,h=w] of sprites)ctx.drawImage(imgs[id],.8*x,.8*y,.8*w,.8*h)
   fs.writeFileSync(path.join(out,String(j).padStart(3,'0')+'.png'),cv.toBuffer('image/png'))
  }
 }
})()
