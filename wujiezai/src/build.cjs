const fs=require('fs'),path=require('path')
function bundle(n){
let f=path.join(__dirname,n)
if(/\.(webp|png)$/.test(n))return 'data:image/'+n.split('.').pop()+';base64,'+fs.readFileSync(f).toString('base64')
let data=fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replace(/<%([\w.]+)%>/g,(_,name)=>bundle(name))
if(n.endsWith('.js'))new Function(data)
return data
}
let s=bundle('page.html')
fs.writeFileSync(path.join(__dirname,'../index.html'),s)
