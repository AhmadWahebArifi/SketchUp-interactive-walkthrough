const fs=require('fs');
const p='work/build.cjs';let s=fs.readFileSync(p,'utf8');s=s.replace(",'<script>'+bundle+'</script>')",",()=>'<script>'+bundle+'</script>')");fs.writeFileSync(p,s);
let a=fs.readFileSync('work/app.js','utf8');
a=a.replace("camera.position.copy(home.pos)}}","camera.position.copy(home.pos);if(m==='map')camera.position.set(0,100,.01);camera.lookAt(controlsTarget)}}");
a=a.replace("let walker=new T.Vector3(-3.6,0,-9.5)","let walker=new T.Vector3(1.4,0,12)");
a=a.replace("if(mode==='walk')return;const p=point(e)","const p=point(e)");
a=a.replace("walker.x+=Math.sin(yaw)*f*dt*4+Math.cos(yaw)*s*dt*4;walker.z-=Math.cos(yaw)*f*dt*4-Math.sin(yaw)*s*dt*4;","const nx=walker.x-Math.sin(yaw)*f*dt*4+Math.cos(yaw)*s*dt*4,nz=walker.z-Math.cos(yaw)*f*dt*4-Math.sin(yaw)*s*dt*4;const hit=(x,z)=>blockers.some(b=>Math.abs(x-b.x)<b.w+.25&&Math.abs(z-b.z)<b.d+.25);if(!hit(nx,walker.z))walker.x=nx;if(!hit(walker.x,nz))walker.z=nz;");
a=a.replace("avatar.rotation.y=yaw;camera.position.set(walker.x,1.65,walker.z)","avatar.rotation.y=yaw+Math.PI;camera.position.set(walker.x+Math.sin(yaw)*3,2.8,walker.z+Math.cos(yaw)*3);camera.lookAt(walker.x,1.2,walker.z);person.joints.forEach((j,i)=>j.rotation.x=(f||s)?Math.sin(t*.009+i*Math.PI)*.45:0)");
a+="\ncanvas.addEventListener('wheel',e=>{e.preventDefault();if(mode!=='walk'){camera.position.sub(controlsTarget).multiplyScalar(Math.exp(e.deltaY*.001)).clampLength(12,700).add(controlsTarget);camera.lookAt(controlsTarget)}},{passive:false});\nwindow.addEventListener('blur',()=>keys.clear());\ndocument.querySelector('#mapPreview').onclick=()=>enterMode('map');\n";
const tileSize=40075016.686/65536*Math.cos(37.80435*Math.PI/180);
for(let y=25323;y<=25325;y++)for(let x=10473;x<=10475;x++){
const data='data:image/jpeg;base64,'+fs.readFileSync('work/m'+x+'_'+y+'.jpg').toString('base64');
a+="\n{const texture=new T.TextureLoader().load("+JSON.stringify(data)+");texture.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry("+tileSize+","+tileSize+"),new T.MeshBasicMaterial({map:texture}));m.rotation.x=-Math.PI/2;m.position.set("+((x+.5-10474.090951111111)*tileSize)+",-.035,"+((y+.5-25324.252052573884)*tileSize)+");scene.add(m);}\n";
if(x===10474&&y===25324)a+="document.querySelector('#mapPreview').style.backgroundImage='url("+data+")';\n";
}
fs.writeFileSync('work/app.js',a);
