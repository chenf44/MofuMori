'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
process.chdir(path.join(__dirname,'..'))
const version='0.3.0'
const dir='PipMimi.app/Contents/'
const frames=JSON.parse(fs.readFileSync('assets/frames.json','utf8'))
if(frames.length!==34)throw Error('Expected 34 sprites')
const data=frames.map(f=>{
  const png=fs.readFileSync(f)
  if(png.toString('hex',0,8)!=='89504e470d0a1a0a')throw Error(f)
  return '[\n'+png.toString('base64').match(/.{1,2048}/g).map(x=>"'"+x+"'").join(',\n')+"\n].join('')"
})
const source=['src/poses.js','src/update.js','src/app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
const js="var VERSION='"+version+"'\n"+source+'\nfunction embeddedPNGs(){return [\n'+data.join(',\n')+'\n]}\n'
for (const d of ['MacOS','Resources'])fs.mkdirSync(dir+d,{recursive:true})
const bundle={
 'Info.plist':fs.readFileSync('mac/Info.plist','utf8').replaceAll('@VERSION@',version),
 'MacOS/PipMimi':fs.readFileSync('mac/PipMimi'),
 'Resources/Desktop.js':js,
 'Resources/PipMimi.icns':fs.readFileSync('mac/PipMimi.icns'),
 'Resources/install.sh':fs.readFileSync('mac/install.sh'),
 'Resources/version.txt':version+'\n'
}
let manifest=''
for (const [name,content] of Object.entries(bundle)){
 fs.writeFileSync(dir+name,content)
 fs.chmodSync(dir+name,name==='MacOS/PipMimi'?0o755:0o644)
 manifest+=crypto.createHash('sha256').update(content).digest('hex')+'  '+name+'\n'
}
fs.writeFileSync(dir+'Resources/manifest.sha256',manifest)
