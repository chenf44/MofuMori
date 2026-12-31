// Repackage the existing hug sprite as a Finder icon.
const fs=require('fs'),{createCanvas,loadImage}=require('@napi-rs/canvas')
process.chdir(require('path').join(__dirname,'..'))
function rec(type,buf) {
 const h=Buffer.alloc(8);h.write(type);h.writeUInt32BE(8+buf.length,4)
 return Buffer.concat([h,buf])
}
;(async()=>{
 const pair=await loadImage('assets/duo/hug.png')
 const chunks=Object.entries({icp4:16,icp5:32,icp6:64,ic07:128,ic08:256,ic09:512,ic10:1024}).map(([type,n])=>{
   const c=createCanvas(n,n),g=c.getContext('2d')
   g.imageSmoothingQuality='high';g.drawImage(pair,137,0,426,400,0,n*13/426,n,n*400/426)
   return rec(type,c.toBuffer('image/png'))
 })
 fs.writeFileSync('mac/PipMimi.icns',rec('icns',Buffer.concat(chunks)))
})()
