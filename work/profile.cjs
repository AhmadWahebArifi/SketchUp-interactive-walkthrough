const fs=require('fs'),esbuild=require('esbuild'),{chromium}=require('playwright-core');
(async()=>{
const source="import * as THREE from 'three';\n"+fs.readFileSync('work/models.js','utf8')+"\n"+fs.readFileSync('work/app.js','utf8')+"\nwindow.probe={renderer,scene,walker,keys,sun};";
const build=await esbuild.build({stdin:{contents:source,resolveDir:__dirname,loader:'js'},bundle:true,write:false,format:'iife',minify:true});
const html=fs.readFileSync('work/layout.html','utf8').replace('/*STYLE*/',()=>fs.readFileSync('work/styles.css','utf8')).replace('<script>/*THREE*/</script><script>/*ASSETS*/</script><script>/*MODELS*/</script><script>/*APP*/</script>',()=>'<script>'+build.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>');
fs.writeFileSync('work/profile.html',html);
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-precise-memory-info']});
const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1.5});
page.on('pageerror',e=>console.log('ERROR',e.message));
await page.goto('file:///'+__dirname.replaceAll('\\','/')+'/profile.html');
await page.locator('[data-mode=walk]').click();
console.log('GPU',await page.evaluate(()=>{const gl=probe.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'}));
for(const setting of ['baseline','cached-shadows','lower-resolution']){
await page.evaluate(setting=>{probe.walker.set(1.4,0,12);probe.keys.clear();probe.keys.add('s');probe.renderer.shadowMap.autoUpdate=setting==='baseline';probe.renderer.shadowMap.needsUpdate=true;probe.renderer.setPixelRatio(setting==='lower-resolution'?.8:1.25)},setting);
const samples=await page.evaluate(()=>new Promise(resolve=>{let begin=performance.now(),previous=begin,frames=[],results=[],bucket=begin;function frame(now){frames.push(now-previous);previous=now;if(now-bucket>=5000){frames.sort((a,b)=>a-b);results.push({seconds:Math.round((now-begin)/1000),fps:Math.round(frames.length*1000/(now-bucket)),p90:Math.round(frames[Math.floor(frames.length*.9)]),heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),geometries:probe.renderer.info.memory.geometries,textures:probe.renderer.info.memory.textures,calls:probe.renderer.info.render.calls,triangles:probe.renderer.info.render.triangles});frames=[];bucket=now}if(results.length===3)resolve(results);else requestAnimationFrame(frame)}requestAnimationFrame(frame)}));
console.log(setting,JSON.stringify(samples));
}
await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
