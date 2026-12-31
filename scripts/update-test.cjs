// Filesystem integration test. Only macOS ditto and open are stubbed on the temporary copy.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process')
const a=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(path.join(__dirname,'..'))
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pipmimi test '))
try{
 const from=path.join(tmp,'PIP & MIMI.app'),to=path.join(tmp,"新版 'PipMimi'.app")
 fs.cpSync('PipMimi.app',from,{recursive:true})
 fs.cpSync('PipMimi.app',to,{recursive:true})
 const src=fs.readFileSync('mac/install.sh','utf8')
 const test=src.replace('ditto --rsrc --extattr --qtn','cp -R').replace('/usr/bin/open -n "$root"','test "$TEST_LAUNCH" = ok')
 a(test.includes('cp -R'));a(test.includes('test "$TEST_LAUNCH"'))
 const installer=path.join(tmp,'installer.sh')
 fs.writeFileSync(installer,test)
 function install(v,ok=true){
  const r=cp.spawnSync('/bin/bash',[installer,from,to,'0.3.0',v],{env:{...process.env,TEST_LAUNCH:ok?'ok':'fail'},encoding:'utf8'})
  if(![0,12,13,19].includes(r.status))throw Error('status '+r.status+' '+r.stderr)
  return r.status
 }
 a.equal(install('0.3.0'),13)
 a.equal(install('0.2.0'),13)
 a.equal(install('0.4.0'),12)
 const bundle=to+'/Contents/',manifest=bundle+'Resources/manifest.sha256'
 const version=app=>fs.readFileSync(app+'/Contents/Resources/version.txt','utf8').trim()
 for(const file of ['Info.plist','Resources/version.txt','Resources/Desktop.js']){
   const f=bundle+file;fs.writeFileSync(f,fs.readFileSync(f,'utf8').replaceAll('0.3.0','0.4.0'))
 }
 a.equal(install('0.4.0'),12)
 const sum=fs.readFileSync(manifest,'utf8').trim().split('\n').map(line=>{
   const f=line.split('  ')[1];return crypto.createHash('sha256').update(fs.readFileSync(bundle+f)).digest('hex')+'  '+f
 }).join('\n')+'\n'
 fs.writeFileSync(manifest,sum)
 a.equal(install('0.4.0',false),19);a.equal(version(from),'0.3.0')
 a.equal(install('0.4.0'),0);a.equal(version(from),'0.4.0')
 const old=fs.readdirSync(tmp).filter(x=>x.startsWith('PipMimi Backup')).map(x=>path.join(tmp,x,'PipMimi.app')).find(x=>fs.existsSync(x))
 a(old);a.equal(version(old),'0.3.0')
 console.log('PASS: version and checksum checks, failed launch rollback, replacement and backup')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
