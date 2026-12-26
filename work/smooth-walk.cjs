const fs=require('fs');
let source=fs.readFileSync('work/app.js','utf8');
source=source.replace('Math.min(devicePixelRatio,1.8)','Math.min(devicePixelRatio,1.25)');
source=source.replace('sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(1024,1024)');
source=source.replace('const group=item.make();','const group=batch(item.make());');
source=source.replace("pitch=Math.max(-1,Math.min(.5,pitch-dy*.004));camera.rotation.set(pitch,yaw,0)","pitch=Math.max(-1,Math.min(.5,pitch-dy*.004))");
const start=source.indexOf('function tick(t){'),end=source.indexOf("requestAnimationFrame(tick);",source.indexOf("enterMode('orbit');",start))+"requestAnimationFrame(tick);".length;
if(start<0||end<start)throw Error('Animation boundary missing');
source=source.slice(0,start)+`
const velocity = new T.Vector2();
const followPosition = new T.Vector3();
let smoothYaw = 0;
let smoothPitch = -.12;
let wasWalking = false;
function blockedAt(x, z) {
  return blockers.some(b => Math.abs(x - b.x) < b.w + .25 && Math.abs(z - b.z) < b.d + .25);
}
function tick(t) {
  const dt = Math.min(.15, Math.max(0, (t - (last || t)) / 1000));
  last = t;
  if (mode === 'walk') {
    if (!wasWalking) {
      smoothYaw = yaw;
      smoothPitch = pitch;
      velocity.set(0, 0);
    }
    const blend = 1 - Math.exp(-18 * dt);
    smoothYaw += (yaw - smoothYaw) * blend;
    smoothPitch += (pitch - smoothPitch) * blend;
    const forward = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'));
    const sideways = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    const length = Math.max(1, Math.hypot(forward, sideways));
    const speed = keys.has('shift') ? 10 : 6;
    const targetX = (-Math.sin(smoothYaw) * forward + Math.cos(smoothYaw) * sideways) * speed / length;
    const targetZ = (-Math.cos(smoothYaw) * forward - Math.sin(smoothYaw) * sideways) * speed / length;
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const step = dt / steps;
    for (let i = 0; i < steps; i++) {
      const acceleration = 1 - Math.exp(-20 * step);
      velocity.x += (targetX - velocity.x) * acceleration;
      velocity.y += (targetZ - velocity.y) * acceleration;
      const x = walker.x + velocity.x * step;
      const z = walker.z + velocity.y * step;
      if (!blockedAt(x, walker.z)) walker.x = x;
      else velocity.x = 0;
      if (!blockedAt(walker.x, z)) walker.z = z;
      else velocity.y = 0;
    }
    avatar.position.set(walker.x, 0, walker.z);
    avatar.rotation.y = smoothYaw + Math.PI;
    followPosition.set(walker.x + Math.sin(smoothYaw) * 4.8, 3.2 - smoothPitch * 2, walker.z + Math.cos(smoothYaw) * 4.8);
    if (!wasWalking) camera.position.copy(followPosition);
    else camera.position.lerp(followPosition, 1 - Math.exp(-22 * dt));
    camera.lookAt(walker.x, 1.2, walker.z);
    bob += velocity.length() * dt * 2.2;
    const amplitude = Math.min(1, velocity.length() / 6) * .45;
    person.joints.forEach((joint, i) => joint.rotation.x = Math.sin(bob + i * Math.PI) * amplitude);
  }
  wasWalking = mode === 'walk';
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
enterMode('orbit');
requestAnimationFrame(tick);
`+source.slice(end);
source += "\nwindow.addEventListener('blur',()=>{velocity.set(0,0);last=0});\ndocument.addEventListener('visibilitychange',()=>{keys.clear();velocity.set(0,0);last=0});\n";
fs.writeFileSync('work/app.js',source);
