const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
const root=__dirname,out=path.join(root,'..','outputs');
async function main(){
 const js="import * as THREE from 'three';\n"+fs.readFileSync(path.join(root,'models.js'),'utf8')+"\n"+fs.readFileSync(path.join(root,'app.js'),'utf8');
 const result=await esbuild.build({stdin:{contents:js,resolveDir:root,loader:'js',sourcefile:'app.js'},bundle:true,minify:true,write:false,platform:'browser',target:['es2020'],format:'iife',legalComments:'none'});
 const html=fs.readFileSync(path.join(root,'layout.html'),'utf8');
 const bundle=result.outputFiles[0].text.replaceAll('</script','<\\/script');
 const page=html.replace('<style>/*STYLE*/</style>','<style>'+fs.readFileSync(path.join(root,'styles.css'),'utf8')+'</style>').replace('<script>/*THREE*/</script><script>/*ASSETS*/</script><script>/*MODELS*/</script><script>/*APP*/</script>',()=>'<script>'+bundle+'</script>');
 fs.writeFileSync(path.join(out,'Fieldwork Studio.html'),page,'utf8');
}
main().catch(e=>{console.error(e);process.exitCode=1});
