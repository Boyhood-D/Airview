const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),pkg=require('../package.json'),info=require('../src/app-info.cjs');
test('version and project page come only from package.json',()=>{
 assert.equal(info.userAgent,`Airview/${pkg.version} (+https://github.com/Boyhood-D/Airview)`);
 for(const dir of ['src','scripts'])for(const name of fs.readdirSync(path.join(root,dir)))if(!name.endsWith('.bundle.js')){const text=fs.readFileSync(path.join(root,dir,name),'utf8');assert.doesNotMatch(text,/Boyhood-Project-Airview/,name);assert.ok(!text.includes(pkg.version),name);}
});
