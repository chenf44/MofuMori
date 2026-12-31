// Local, user-initiated update. Only the current bundle's installer is invoked.
var currentBundle='',wantsUpdate=false,updating=false
function compareVersion(a,b){
 var rx=/^(0|[1-9][0-9]{0,4})\.(0|[1-9][0-9]{0,4})\.(0|[1-9][0-9]{0,4})$/
 if(!rx.test(a)||!rx.test(b))throw Error('版本信息无效，请选择完整的 PipMimi.app。')
 var x=a.split('.'),y=b.split('.')
 for(var j=0;j<3;j++)if(+x[j]!==+y[j])return +x[j]>+y[j]?1:-1
 return 0
}
function message(title,body,affirm){
 var alert=$.NSAlert.alloc.init
 alert.messageText=$(title);alert.informativeText=$(body)
 alert.addButtonWithTitle(affirm?'取消':'好')
 if(affirm)alert.addButtonWithTitle(affirm)
 return Number(alert.runModal)===1001
}
function versionAt(path){
 var file=path+'/Contents/Resources/version.txt'
 var fm=$.NSFileManager.defaultManager
 if(!fm.fileExistsAtPath($(file)))throw Error('没有找到版本信息，请先解压并选中新版 PipMimi.app。')
 var data=fm.contentsAtPath($(file))
 if(!data||Number(data.length)>32)throw Error('版本信息无效。')
 var str=$.NSString.alloc.initWithDataEncoding(data,$.NSUTF8StringEncoding)
 var version=ObjC.unwrap(str)
 if(typeof version!=='string')throw Error('无法读取版本信息。')
 return version.trim()
}
function runInstaller(path,version){
 var task=$.NSTask.alloc.init
 task.launchPath=$('/bin/bash')
 task.arguments=$([currentBundle+'/Contents/Resources/install.sh',currentBundle,path,VERSION,version])
 task.launch;task.waitUntilExit
 return Number(task.terminationStatus)
}
function updateLocal(){
 app.activateIgnoringOtherApps(true)
 if(!currentBundle||currentBundle.indexOf('/AppTranslocation/')!==-1){
   message('请先移动桌宠','请退出后，在访达中把 PipMimi.app 拖进「应用程序」或个人文件夹，重新打开再更新。');return
 }
 var picker=$.NSOpenPanel.openPanel
 picker.title=$('更新 PIP & MIMI · 当前 '+VERSION)
 picker.message=$('请选择已下载并解压的新版 PipMimi.app。只安装你信任的来源。')
 picker.prompt=$('选择新版')
 picker.canChooseFiles=true;picker.canChooseDirectories=false
 picker.allowsMultipleSelection=false;picker.treatsFilePackagesAsDirectories=false
 picker.allowedFileTypes=$(['app'])
 if(Number(picker.runModal)!==1)return
 var path=ObjC.unwrap(picker.URLs.objectAtIndex(0).path)
 if(!path||!/\.app$/.test(path))throw Error('请选择已解压的 PipMimi.app。')
 var version=versionAt(path)
 if(compareVersion(version,VERSION)<=0){
   message('没有安装更新','当前版本 '+VERSION+'，所选版本 '+version+'。请选择更高的版本。');return
 }
 if(!message('更新到 '+version+'？','当前版本 '+VERSION+'。旧版会保存在应用旁的 PipMimi Backup 文件夹中。\n\n'+path+'\n\n本地校验不能证明发布者身份。请确认文件来源可信。','更新并重新打开'))return
 var result=runInstaller(path,version)
 if(result===0){choose('quit');return}
 var errors={10:'请先将应用移到可写文件夹，再重新打开。',11:'当前应用文件不完整，无法就地更新。',12:'所选应用不匹配或校验失败，请重新下载。',13:'请选择更高的版本。',14:'当前位置不可写，请将桌宠移到个人文件夹后重试。',15:'无法复制或校验新版，请确认文件完整并检查剩余空间。',16:'无法移动旧版，请检查当前应用所在目录的权限。',17:'安装失败，旧版已恢复。',18:'请到应用旁的 PipMimi Backup 文件夹中找到旧版 PipMimi.app。',19:'系统未能打开新版，已恢复旧版。'}
 message('未完成更新',errors[result]||('更新程序返回 '+result+'。'))
}
function updateStep(){
 if(updating)return true
 if(!wantsUpdate)return false
 wantsUpdate=false;updating=true
 try{updateLocal()}catch(e){message('未完成更新',String(e))}
 finally{updating=false;schedule()}
 return true
}
