const T=THREE;
const boxGeo=new T.BoxGeometry(1,1,1), cylGeo=new T.CylinderGeometry(.5,.5,1,14), leafGeo=new T.IcosahedronGeometry(.55,0), roundGeo=new T.SphereGeometry(.5,12,10);
const palette=new Map();
function material(color){if(typeof color!=='string')return color;if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.83}));return palette.get(color)}
function part(parent,geo,x,y,z,w,h,d,color){const m=new T.Mesh(geo,material(color));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(p,x,y,z,w,h,d,c){return part(p,boxGeo,x,y,z,w,h,d,c)}
function cyl(p,x,y,z,w,h,d,c){return part(p,cylGeo,x,y,z,w,h,d,c)}
function rng(seed){return()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
function rod(p,a,b,diam,color){const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start),mid=start.add(end).multiplyScalar(.5);const m=cyl(p,mid.x,mid.y,mid.z,diam,v.length(),diam,color);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m}
function batch(group){group.updateMatrixWorld(true);const batches=new Map();group.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;const key=m.geometry.uuid+m.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(m)});const out=new T.Group();for(const parts of batches.values()){const mesh=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length);parts.forEach((v,i)=>mesh.setMatrixAt(i,v.matrixWorld));mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();out.add(mesh)}return out}
const timber=['#b67d50','#c18b60','#aa734a','#c9956b','#bb8052'],metal='#3a4843',stone='#cbcbc0';
function bench(){const g=new T.Group();for(let j=0;j<5;j++)box(g,0,.47,(j-2)*.105,1.96,.07,.092,timber[j]);for(let j=0;j<3;j++)box(g,0,.67+j*.115,-.24,1.96,.092,.057,timber[j+1]);for(const x of [-.68,.68]){box(g,x,.24,0,.07,.44,.43,metal);box(g,x,.64,-.26,.052,.57,.055,metal)}return g}
function tree(seed=52){const g=new T.Group(),r=rng(seed),leaf=['#64794f','#778854','#869659','#596f49','#91a16b','#718452'];rod(g,[0,0,0],[.09,2.45,.05],.19,'#736448');const clusters=[];for(let i=0;i<8;i++){const angle=i*2.40,dist=.35+r()*.65,x=Math.cos(angle)*dist,z=Math.sin(angle)*dist,y=2.8+r()*.95;rod(g,[.05,1.5+r()*.5,.02],[x,y,z],.085,'#797154');clusters.push([x,y,z])}for(const [x,y,z] of clusters){for(let j=0;j<24;j++){const az=r()*Math.PI*2,v=r()*2-1,rad=Math.cbrt(r())*.91,span=.43+r()*.52;const m=part(g,leafGeo,x+rad*Math.sqrt(1-v*v)*Math.cos(az),y+rad*v*.85,z+rad*Math.sqrt(1-v*v)*Math.sin(az),span,span*.80,span,leaf[Math.floor(r()*leaf.length)]);m.rotation.set(r(),r(),r())}}return g}
function planter(){const g=new T.Group(),r=rng(5);box(g,0,.34,0,1.5,.65,.76,'#b3b3a5');box(g,0,.674,0,1.38,.02,.65,'#52483a');for(let i=0;i<78;i++){const x=(r()-.5)*1.21,z=(r()-.5)*.49,h=.19+r()*.43;const m=part(g,leafGeo,x,.65+h*.35,z,.085+h*.075,h,.09,['#687a4a','#88915c','#a0a16b'][i%3]);m.rotation.z=(r()-.5)*.9}return g}
function light(){const g=new T.Group();cyl(g,0,.07,0,.32,.14,.32,metal);cyl(g,0,.57,0,.18,1,.18,metal);cyl(g,0,1.06,0,.19,.16,.19,'#f2dfaf');cyl(g,0,1.17,0,.24,.065,.24,metal);return g}
const catalog={bench:{name:'Timber bench',make:bench,half:[1,.32]},tree:{name:'Coastal tree',make:tree,half:[.25,.25]},planter:{name:'Grass planter',make:planter,half:[.76,.39]},light:{name:'Path light',make:light,half:[.18,.18]}};
const blockers=[], site=new T.Group(),groundY=.055;
function wall(x,z,w,d){blockers.push({x,z,w:w/2,d:d/2})}
function architecture(){
 const g=new T.Group(),r=rng(140),glass=new T.MeshStandardMaterial({color:'#a6c8c0',transparent:true,opacity:.32,roughness:.18,metalness:.18,depthWrite:false,side:T.DoubleSide});
 // Flush terrace with individual rectangular paving stones.
 box(g,0,.005,1.4,26,.055,19,'#a5a79a');
 const paves=['#d4d0be','#cdcbba','#d2cebd','#d8d3c3','#cbcaba'];
 for(let i=0;i<16;i++)for(let j=0;j<12;j++)box(g,(i-7.5)*1.625,.039,(j-5.5)*(19/12)+1.4,1.61,.032,19/12-.014,paves[Math.floor(r()*5)]);
 // Main timber and glass volume. The front entrance is 2.8 m wide.
 box(g,0,1.68,-4.05,18,3.28,.17,'#d7cdb5');wall(0,-4.05,18,.17);
 box(g,-8.92,1.68,0,.17,3.28,8.1,'#b48a63');wall(-8.92,0,.17,8.1);
 for(let j=0;j<49;j++)box(g,-9.04,1.66,-3.96+j*.166,.105,3.22,.13,timber[j%5]);
 for(let j=0;j<35;j++)box(g,-8.94+j*.164,1.62,4.04,.144,3.13,.14,timber[(j*3)%5]);
 wall(-6.14,4.04,5.75,.15);
 function pane(x,z,w,d){box(g,x,1.68,z,w,3.22,d,glass);wall(x,z,w,d)}
 pane(-1.57,4.02,3.05,.045);pane(5.9,4.02,6.17,.045);pane(8.93,0,.045,8);
 for(const x of [-3.15,-1.6,-.04,2.82,4.36,5.9,7.44,8.98])box(g,x,1.67,4.02,.08,3.33,.115,metal);
 for(let z=-4;z<=4;z+=1.6)box(g,8.96,1.64,z,.11,3.28,.07,metal);
 for(const [x,w] of [[-1.6,3.1],[5.91,6.2]]){box(g,x,.13,4.03,w,.13,.11,metal);box(g,x,2.67,4.03,w,.055,.10,metal)}
 for(let j=0;j<40;j++)box(g,-8.87+j*.452,1.63,-3.93,.025,3.14,.055,'#b29a7a');
 for(const x of [-9,-3,3,9]){box(g,x,1.68,5.55,.18,3.3,.19,'#9b7955');wall(x,5.55,.18,.19)}
 for(let x=-9.85;x<10;x+=.59)box(g,x,3.29,.5,.095,.16,11.38,'#a98560');
 const roofAngle=-.048;
 function roofpart(x,y,z,w,h,d,c){const m=box(g,x,y,z,w,h,d,c);m.rotation.x=roofAngle;return m}
 roofpart(0,3.58,.51,20.2,.25,11.7,'#515a50');roofpart(0,3.425,.51,20.15,.075,11.64,'#ac8c68');
 for(let i=0;i<34;i++)roofpart(-9.95+i*.603,3.74,.51,.035,.07,11.7,'#657063');
 // Long clerestory and raised cap articulate the roof silhouette.
 box(g,-.9,3.99,-1.15,10.7,.73,2.60,'#56665d');
 box(g,-.9,4.05,.17,10.55,.48,.04,'#b6c8b9');
 for(let i=0;i<14;i++)box(g,-6.12+i*.80,4.06,.21,.05,.51,.07,metal);
 roofpart(-.9,4.43,-1.16,11.2,.16,3.1,'#717a6b');
 for(let i=0;i<17;i++)roofpart(-6.35+i*.68,4.52,-1.15,.034,.035,3.1,'#879080');
 for(const x of [-5.9,5.7]){box(g,x,.4,-2.62,2.8,.14,.62,timber[2]);for(const dx of [-1,1])box(g,x+dx,.23,-2.62,.12,.34,.47,metal);wall(x,-2.62,2.8,.62)}
 function install(make,x,z,scale=1,heading=0){const m=make();m.position.set(x,groundY,z);m.scale.setScalar(scale);m.rotation.y=heading;g.add(m)}
 for(const [x,z,s] of [[-15,-5,1.65],[-14,7,1.35],[13.2,-6.3,1.65],[15,-1.4,1.12],[-19,15,1.9],[20,-16,1.85],[-23,-21,2.2],[32,9,1.9],[-30,4,1.9],[4,-23,1.82]]){install(()=>tree(Math.floor(r()*10000)),x,z,s);wall(x,z,.35,.35)}
 for(const x of [-8,-5.7,6.3,8.6]){install(planter,x,8,1.28);wall(x,8,1.95,.98)}
 install(bench,-10.9,1.6,1,Math.PI/2);wall(-10.9,1.6,.65,2);
 for(const x of [-3.8,3.9]){install(light,x,9.3);wall(x,9.3,.33,.33)}
 return batch(g)
}
function avatarModel(){const g=new T.Group(),joints=[];const legColor='#364e52',shirt='#c36d40';for(const side of [-1,1]){const limb=new T.Group();limb.position.set(side*.13,.91,0);box(limb,0,-.39,0,.19,.79,.22,legColor);box(limb,0,-.804,.035,.21,.13,.32,'#393c35');g.add(limb);joints.push(limb)}
 box(g,0,1.20,0,.51,.56,.27,shirt);for(const side of [-1,1]){const limb=new T.Group();limb.position.set(side*.312,1.43,0);part(limb,roundGeo,0,-.12,0,.18,.34,.22,shirt);part(limb,roundGeo,0,-.365,.015,.137,.30,.15,'#bd8e6e');g.add(limb);joints.push(limb)}cyl(g,0,1.54,0,.17,.13,.17,'#b48160');part(g,roundGeo,0,1.67,0,.31,.34,.31,'#c39673');part(g,roundGeo,0,1.79,-.015,.34,.19,.32,'#c7ac66');box(g,0,1.77,.135,.30,.035,.21,'#bb9b53');return {group:g,joints}}
