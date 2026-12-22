(()=>{
'use strict';
const P=[null,
 ['pallet',['ABB IRB 1200 schematic','Gripper','Infeed fixture','Pallet','Cartons','RobotStudio workcell'],['Approach infeed','Grip carton','Lift and transfer','Place and retract']],
 ['weld',['ABB arm schematic','Welding torch','Clamped workpiece','Weld seam','RobotStudio workcell'],['Approach joint','Align torch','Follow weld seam','Retract and inspect']],
 ['gesture',['Gesture camera','Hand motion','Computer-vision mapping','Robot arm','RobotStudio'],['Acquire hand pose','Map hand to joints','Move robot','Return to neutral']],
 ['sort',['DOBOT Magician schematic','Feed belt','Vision camera','Gripper','Color bins','Vision controller'],['Feed part','Identify color','Pick and transfer','Release into bin']],
 ['draw',['ABB IRB 1200 schematic','Pen tool','Drawing surface','Calibrated path','RobotStudio'],['Approach drawing surface','Align pen','Trace path','Lift pen']],
 ['follow',['Master arm','Follower arm','ESP32 controller','LX-15 servos','Record/playback'],['Teach master motion','Mirror motion','Record position','Play back motion']],
 ['uav',['Delivery quadcopter','QR marker','Camera','Raspberry Pi / OpenCV','Gripper','ROS 2 / PX4 SITL'],['Take off','Approach delivery area','Read QR / monitor video','Simulated release and return']],
 ['twin',['Simulated quadcopter','Crop rows','IMU / GPS / LiDAR','PX4 SITL / Gazebo','MATLAB telemetry'],['Initialize twin','Fly coverage pass','Compare sensor estimates','Review telemetry']],
 ['ur',['Operator pendant','URCap node','Universal Robots cobot schematic','Vacuum cup and seal','Infeed and outfeed fixtures','Simulated gripper I/O'],['Enter parameters','Validate inputs','Move and actuate','Report status']],
 ['ros',['Simulated platform','Scan input','ROS 2 node','Avoidance state','Gazebo / PX4'],['Read sensor data','Evaluate scan','Update simulated state','Report telemetry']],
 ['gate',['RobotStudio / Gazebo model','Robot and workcell','Reachability','Collision check','Frame check'],['Check reach','Check collision','Check frames','Review before hardware']]
];
function get(id){return typeof id==='number'||/^p?\d+$/.test(String(id))?P[Number(String(id).replace(/^p/,''))]:P.find(p=>p&&p[0]===id);}
const sec=2.25,total=4*sec, colors=['#fb7d71','#7bdd9c','#76bdfc'], cy='#73ddd8', ink='#e8f7f7', amber='#f9bd6b';
const mix=(a,b,t)=>a+(b-a)*t, clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
function frame(t){const u=((t%total)+total)%total;return [Math.floor(u/sec),smooth((u%sec)/sec)];}
function draw(id,t,ctx,w,h){const data=get(id);if(!data||!w||!h)return false;
 const [kind,parts,steps]=data,[step,u]=frame(t),cycle=Math.floor(Math.max(0,t)/total);
 const zoom=Math.min(w/700,h/322), ox=(w-700*zoom)/2,oy=(h-322*zoom)/2;
 ctx.save();ctx.clearRect(0,0,w,h);ctx.fillStyle='#081722';ctx.fillRect(0,0,w,h);ctx.translate(ox,oy);ctx.scale(zoom,zoom);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const line=(points,c=cy,width=2)=>{ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();};
 const disk=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
 const txt=(s,x,y,c=ink,size=16)=>{ctx.fillStyle=c;ctx.font='600 '+size+'px system-ui, sans-serif';ctx.fillText(s,x,y);};
 const box=(x,y,w=34,h=30,c='#c79560')=>{rect(x,y,w,h,c);rect(x+4,y+3,w-8,4,'#ffffff38');rect(x+w-8,y+4,4,h-4,'#08172233');};
 const move=(points)=>{const a=points[step],b=points[step+1];return [mix(a[0],b[0],u),mix(a[1],b[1],u)];};
 function arm(base,end,c=cy,tool='jaw'){
   const [x,y]=base,[ex,ey]=end,dx=ex-x,dy=ey-y,d=Math.hypot(dx,dy)||1,side=dx<0?-1:1,ny=-side*dx/d,nx=side*dy/d;
   const arch=Math.max(14,Math.min(67,(190-d)*.55)),jx=(x+ex)/2+nx*arch,jy=(y+ey)/2+ny*arch;
   rect(x-28,y+5,56,13,'#394f5f');line([[x,y],[jx,jy],[ex,ey]],'#172f3c',28);
   line([[x,y],[jx,jy],[ex,ey]],c,19);line([[x-1,y-3],[jx-1,jy-3],[ex-1,ey-3]],'#e2f2ed66',3);
   [[x,y,15],[jx,jy,12],[ex,ey,9]].forEach(([a,b,r])=>{disk(a,b,r,'#244150');disk(a,b,r*.42,'#aac3c8');});
   rect(ex-8,ey+4,16,9,'#596f7c');
   if(tool==='jaw'){rect(ex-10,ey+12,4,12,ink);rect(ex+6,ey+12,4,12,ink);}
   else if(tool==='tip')line([[ex,ey+10],[ex,ey+25]],amber,4);
 }
 function camera(x,y,active){rect(x-22,y-11,44,24,'#425d6d');disk(x,y+6,10,'#071722');disk(x,y+6,5,active?amber:cy); if(active){ctx.fillStyle='#73ddd822';ctx.beginPath();ctx.moveTo(x,y+16);ctx.lineTo(x-45,y+91);ctx.lineTo(x+45,y+91);ctx.closePath();ctx.fill();}}
 function quad(x,y,c=cy){line([[x-53,y-14],[x+53,y+14]],'#7f9a9f',8);line([[x-53,y+14],[x+53,y-14]],'#7f9a9f',8);for(const i of [-1,1])for(const j of [-1,1]){disk(x+i*53,y+j*18,14,'#153542');line([[x+i*53-17,y+j*18],[x+i*53+17,y+j*18]],c,3);}rect(x-22,y-11,44,22,'#b5c9d3');rect(x-8,y+8,16,13,'#425d6d');disk(x,y+17,4,c);}
 function panel(x,y,width,title,status){rect(x,y,width,58,'#183344');line([[x,y],[x+width,y]],cy,2);txt(title,x+10,y+22,ink,15);txt(status,x+10,y+44,amber,14);}
 rect(26,57,648,202,'#112733');for(let x=40;x<670;x+=35)line([[x,57],[x,259]],'#193643',1);for(let y=70;y<259;y+=30)line([[26,y],[674,y]],'#193643',1);
 rect(26,249,648,16,'#1b3541');txt('WORKFLOW SIMULATION',35,28,cy,14);txt(steps[step],35,298,amber,18);
 if(kind==='pallet'||kind==='sort'){
  const sort=kind==='sort', c=sort?colors[cycle%3]:'#d3a16e', slots=sort?[425,500,575]:[457,498,539], destination=slots[cycle%3], row=sort?0:Math.floor(cycle/3)%3;
  rect(58,224,220,26,'#345566');for(let x=65;x<270;x+=18)disk(x,238,5,'#7c9299');
  if(sort){camera(236,128,step===1);line([[275,214],[275,135],[254,135]],'#a2b3b9',4);txt('Camera',194,106,cy);}
  else{rect(110,212,72,13,'#607781');txt('Infeed',109,192,cy);}
  if(sort){slots.forEach((x,i)=>{rect(x-25,222,50,27,'#274451');line([[x-25,220],[x+25,220]],colors[i],4);txt(['R','G','B'][i],x-5,242,colors[i]);});}
  else{rect(430,227,139,20,'#957756');for(let x=435;x<555;x+=27)rect(x,239,16,8,'#122434');for(let i=0;i<cycle%9;i++)box(slots[i%3]-14,201-Math.floor(i/3)*26,29,26);txt('Pallet',457,132,cy);}
  const pick=sort?236:145, drop=sort?195:201-row*26, base=sort?362:330;
  const grip=move([[base,124],[pick,176],[pick,176],[destination,drop-23],[base,124]]);
  arm([base,231],grip);if(step<2)box(step===0&&sort?mix(85,pick,u)-14:pick-14,197,29,27,c);else if(step===2)box(grip[0]-14,grip[1]+21,29,27,c);else box(destination-14,drop,29,23,c);
  txt(sort?'Color bins':'Gripper transfers carton',375,224,ink,13);
 }else if(kind==='weld'||kind==='draw'){
  const weld=kind==='weld', p=step<2?0:step===2?u:1, path=weld?[[353,213],[592,213]]:[[356,218],[356,167],[553,167],[553,221],[356,221]];
  rect(319,213,292,35,'#4c6573');rect(334,218,26,21,'#a4b7b9');rect(580,216,26,21,'#a4b7b9');txt(weld?'Clamped workpiece':'Drawing surface',456,245,ink,14);
  line(path,'#38566b',4);const i=Math.min(path.length-2,Math.floor(p*(path.length-1))),frac=p*(path.length-1)-i;
  const point=[mix(path[i][0],path[i+1][0],frac),mix(path[i][1],path[i+1][1],frac)];
  line([...path.slice(0,i+1),point],weld?amber:cy,3);
  const end=step===0?[mix(326,point[0],u),mix(139,point[1]-35,u)]:step===3?[point[0],mix(point[1]-25,point[1]-83,u)]:[point[0],point[1]-25];
  arm([268,233],end,cy,'tip');if(weld&&step===2)disk(point[0],point[1],7,amber);
 }else if(kind==='follow'||kind==='gesture'){
  const follow=kind==='follow', k=step===0?u:step===1?1-u*.4:step===2?.6+.4*u:1-u;
  if(follow)arm([149,230],[135+80*k,155-53*k],amber);else{camera(142,140,step<2);line([[87,217],[111,199],[143,187-30*k],[155,156-35*k],[164,157-35*k],[164,187-28*k],[188,175-22*k]],amber,7);}
  panel(273,97,161,follow?'ESP32 controller':'Vision mapping',follow?'Record / playback':'Joint commands');line([[211,157],[269,126]],cy,2);line([[434,126],[505,165]],cy,2);
  arm([553,230],[478+70*k,155-56*k]);txt(follow?'Follower arm':'Robot arm',510,246,ink,14);
 }else if(kind==='uav'||kind==='twin'){
  const twin=kind==='twin', q=move([[147,217],[167,119],[366,107],[442,123],[147,217]]);
  if(twin){for(let i=0;i<7;i++){line([[48,170+i*11],[463,156+i*11]],i%2?'#567b48':'#385a40',5);}txt('Crop coverage',57,242,ink,15);}
  else{rect(384,205,86,37,'#5d6b68');rect(411,209,29,25,'#dee4e1');[0,1,2,3,4,5,6,7].forEach((j)=>{const i=(j*7+2)%24;rect(413+5*(i%5),211+4*Math.floor(i/5),4,4,'#12303a');});txt('QR delivery pad',355,192,ink,15);}
  line([[147,217],[167,119],[366,107],[442,123],[147,217]],'#486e72',1);
  quad(q[0],q[1]);if(!twin&&step<3)box(q[0]-10,q[1]+24,20,15);if(!twin&&step===3)box(420,197,18,12);
  panel(486,91,166,twin?'Sensor telemetry':'Camera preview',twin?'IMU · GPS · LiDAR':'QR scan status');
  rect(486,157,166,67,'#132b39'); if(twin){[cy,amber].forEach((c,j)=>line(Array.from({length:32},(_,i)=>[492+i*4.9,190+Math.sin(i*.45+step+u)*12+Math.sin(i*2.11)*j*5]),c,2));}
  else{rect(495,164,148,53,'#263e4a');line([[540,202],[540,178],[594,178],[594,202],[540,202]],step===2?amber:cy,2);txt(step<2?'Seeking marker':step===2?'Marker detected':'Release shown',505,212,ink,12);}
 }else if(kind==='ur'){
  panel(56,122,144,'Operator pendant',['Enter options','Validate','Run selected step','Show result'][step]);panel(247,95,145,'URCap','Program node');
  line([[200,146],[245,122],[404,122],[472,163]],cy,2);disk(mix(200,470,u),132,5,amber);
  arm([527,230],step===2?[mix(474,583,u),mix(144,188,u)]:[470,139]);box(582,215,31,25);txt('Gripper / simulated I/O',420,249,ink,14);
 }else if(kind==='ros'){
  panel(53,111,169,'Scan input','Simulated range');panel(265,111,170,'ROS 2 node','Read → evaluate');panel(470,111,170,'Simulation state',['Read','Evaluate','Update','Report'][step]);
  line([[77,202],[618,202]],'#43697a',2);disk(77+541*((step+u)/4),202,6,amber);quad(350,76);
 }else if(kind==='gate'){
  arm([197,231],[251,140]);box(298,218,39,28);line([[91,242],[90,131],[326,131],[326,242]],'#5b7f8d',2);
  steps.forEach((s,i)=>{rect(378,83+i*40,17,17,i<=step?cy:'#37506b');txt(s,407,98+i*40,i===step?amber:ink,16);});
 }
 ctx.restore();return true;
}
const ABBrobot=['ABB IRB 1200','https://www.abb.com/global/en/areas/robotics/products/robots/articulated-robots/small-robots/irb-1200-next-generation'];
const ABBstudio=['ABB RobotStudio operating manual','https://library.e.abb.com/public/3d3149d9765241fc8014f08a612e29c7/3HAC032104%20OM%20RobotStudio-en.pdf'];
const PX4model=['PX4 Gazebo airframes and sensor models','https://docs.px4.io/main/en/sim_gazebo_gz/vehicles'];
const References = {
  1:[ABBrobot,['ABB packaging and palletizing','https://www.abb.com/ie/en/areas/robotics/applications/packaging-and-palletizing']],
  2:[['ABB RobotStudio ArcWelding specification','https://library.e.abb.com/public/557432cb9a1b4b68a6a6df7c5dd78181/3HAC026932-001_en_AP_Product%20Specification%2C%20RobotStudio.pdf#page=28']],
  3:[ABBstudio],
  4:[['DOBOT Magician','https://www.dobot-robots.com/products/education/magician.html'],['DOBOT mini conveyor','https://www.dobot-robots.com/products/conveyor-belt/conveyor.html']],
  5:[ABBrobot,ABBstudio],
  6:[['Hiwonder LX-15D form factor','https://www.hiwonder.com/products/lx-15d'],['Espressif ESP32 DevKitC','https://documentation.espressif.com/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html']],
  7:[PX4model,['OpenCV QRCodeDetector','https://docs.opencv.org/4.x/de/dc3/classcv_1_1QRCodeDetector.html']],
  8:[PX4model,['MathWorks UAV Toolbox','https://www.mathworks.com/help/uav/']],
  9:[['Universal Robots PolyScope X gripper contribution','https://docs.universal-robots.com/PolyScopeX_SDK_Documentation/build/SDK-v0.23/HowToGuides/gripper-contribution.html']],
  10:[['ROS 2 topic model','https://docs.ros.org/en/rolling/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Topics/Understanding-ROS2-Topics.html'],['Gazebo ROS 2 integration','https://gazebosim.org/docs/latest/ros2_integration/']],
  11:[['ABB RobotStudio collision detection','https://library.e.abb.com/public/d8d142186b6e45b7b5c8ab5174d3af12/3HAC032104-001_en_BC_Operating%20manual%20-%20RobotStudio.pdf#page=154']]
};
let dlg, raf=0, model, elapsed=0,last=0,running=false,prevFocus,viewer,viewport,canvas,drag,mode3d,failed,visiblePhase=-1,id=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const seconds={1:54,2:14,3:12,4:18,5:14,6:16,7:14.4,8:14.4,9:14,10:14,11:15};
const find=s=>dlg.querySelector(s);
const duration=()=>seconds[id]||14;
function destroy(restore){
 if(!dlg?.open)return; cancelAnimationFrame(raf);running=false;viewer?.dispose();viewer=null;drag=null;
 dlg.close(); if(restore&&prevFocus?.isConnected)prevFocus.focus({preventScroll:true});
}
function ensure(){if(dlg)return;
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='project-3d.css';document.head.append(sheet);
 dlg=document.createElement('dialog');dlg.className='pd-dialog';dlg.setAttribute('aria-labelledby','pd-title');dlg.setAttribute('aria-describedby','pd-limit');
 dlg.innerHTML=`<header class="pd-head"><div><p class="pd-kicker">PROJECT DEMO <span class="pd-badge">· 3D SIMULATION</span></p><h2 id="pd-title"></h2><p id="pd-limit" class="pd-note">Reference-based reconstruction. Not original CAD, live hardware, or a validated controller simulation.</p></div><button type="button" data-pd="close">Close</button></header>
 <div class="pd-body"><div class="pd-viewport"></div>
 <p class="pd-hint">Drag or use the arrow keys to rotate. Scroll or use + / − to zoom.</p>
 <div class="pd-phases"><p class="pd-phase"></p><div class="pd-detail"></div></div>
 <div class="pd-actions"><button type="button" data-pd="play">Pause</button><button type="button" data-pd="step">Next step</button><button type="button" data-pd="reset">Restart</button><button type="button" data-pd="view">Reset camera</button><button type="button" data-pd="mode">Show schematic</button></div>
 <label class="pd-scrub"><span>Timeline</span><input type="range" min="0" max="1000" value="0" aria-label="Seek through the workflow"></label>
 <details class="pd-resources"><summary>Components and references</summary><ul class="pd-components" aria-label="Shown components and software"></ul><div class="pd-links"></div></details></div>`;
 document.body.append(dlg); viewport=find('.pd-viewport');
 dlg.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});dlg.addEventListener('cancel',e=>{e.preventDefault();destroy(true)});
 find('input').addEventListener('input',e=>{elapsed=Number(e.target.value)/1000*duration();running=false;last=0;updateActions();});
 dlg.addEventListener('click',e=>{const b=e.target.closest('[data-pd]');if(!b)return;
  switch(b.dataset.pd){case 'close':destroy(true);return;case 'play':if(elapsed>=duration())elapsed=0; running=!running;last=0;break;
   case 'step':{const stops=stageStops();const next=stops.find(n=>n>elapsed/duration()+.001);elapsed=next===undefined?0:next*duration();running=false;last=0;break;}
   case 'reset':elapsed=0;last=0;break;
   case 'view':viewer?.reset();break;
   case 'mode':mode3d=!mode3d;mount();break;
  }updateActions();
 });
}
function stageStops(){
 if(!mode3d)return [0,.25,.5,.75];
 if(id===1||id===4)return [0,.195,.343,.495,.79].map(v=>v/(id===1?9:3)).concat(id===1?[2/9,4/9,6/9,8/9]:[1/3,2/3]);
 if(id===7||id===8)return [0,1/6,2/6,3/6,4/6,5/6];
 return [0,.25,.5,.75];
}
function captureControls(){
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag=[e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;viewer?.rotate(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,()=>{drag=null;});
 canvas.addEventListener('wheel',e=>{e.preventDefault();viewer?.zoom(e.deltaY*.001);},{passive:false});
 canvas.addEventListener('keydown',e=>{
  const d={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];
  if(d){viewer?.rotate(...d);e.preventDefault();}
  if(['+','=','-','_'].includes(e.key)){viewer?.zoom(['-','_'].includes(e.key)?.12:-.12);e.preventDefault();}
 });
}
function mount(){
 viewer?.dispose();viewer=null;drag=null;visiblePhase=-1;
 canvas=document.createElement('canvas');
 canvas.setAttribute('aria-label',mode3d?'Interactive 3D model; use arrow keys to rotate':'Illustrated project components and operations');
 viewport.replaceChildren(canvas);
 if(mode3d){
  try{viewer=window.GMSProject3D?.create(id,canvas);if(!viewer)throw Error('3D is unavailable');}
  catch(e){console.warn('Portfolio 3D fallback:',e); failed=true;mode3d=false;mount();return;}
  canvas.tabIndex=0;captureControls();
 }else canvas.setAttribute('role','img');
 find('.pd-badge').textContent=mode3d?'· 3D SIMULATION':'· WORKFLOW SCHEMATIC';
 find('.pd-hint').textContent=mode3d?'Drag or use the arrow keys to rotate. Scroll or use + / − to zoom.':failed?'3D is unavailable in this browser. The interactive schematic is shown instead.':'Workflow schematic. Switch to 3D to inspect the model.';
 find('[data-pd="mode"]').hidden=failed;
 find('[data-pd="mode"]').textContent=mode3d?'Show schematic':'Show 3D';
 find('[data-pd="view"]').hidden=!mode3d;
}
function updateActions(){find('[data-pd="play"]').textContent=running?'Pause':'Play';}
function tick(now){
 if(!dlg?.open)return;
 const span=duration();
 if(last&&running)elapsed+=Math.min((now-last)/1000,.1);
 if(elapsed>=span){elapsed=span;if(running){running=false;updateActions();}}last=now;
 const p=Math.min(elapsed/span,.999999), sample=p*total, i=frame(sample)[0];
 if(viewer) {
  try{const status=viewer.draw(p);if(status&&find('.pd-phase').textContent!==status)find('.pd-phase').textContent=status;}
  catch(e){console.warn('Portfolio 3D render fallback:',e);failed=true;mode3d=false;mount();}
 }
 if(!viewer) {
  const bounds=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.6),w=Math.round(bounds.width*dpr),h=Math.round(bounds.height*dpr);
  if(w&&h){if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;} const ctx=canvas.getContext('2d'); if(ctx)draw(model[0],sample,ctx,w,h);}
  find('.pd-detail').textContent='';
 }
 if(!viewer&&i!==visiblePhase){visiblePhase=i;find('.pd-phase').textContent=`Stage ${i+1} of 4 · ${model[2][i]}`;}
 find('input').value=Math.round(p*1000);
 raf=requestAnimationFrame(tick);
}
function open(project){
 const data=project&&get(project.id??project.demo); if(!data)return false;
 ensure(); if(!dlg.open)prevFocus=document.activeElement;else cancelAnimationFrame(raf);
 model=data;id=P.indexOf(data);elapsed=0;last=0;visiblePhase=-1;running=!reduced.matches;mode3d=true;failed=false;
 find('#pd-title').textContent=project.title||'Project demo';
 find('.pd-resources').open=false;
 find('.pd-components').replaceChildren(...model[1].map(name=>{const li=document.createElement('li');li.textContent=name;return li;}));
 find('.pd-links').replaceChildren(...(References[id]||[]).map(([name,url])=>{const a=document.createElement('a');a.textContent=name;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}));
 if(!dlg.open)dlg.showModal();
 mount();updateActions();find('[data-pd="close"]').focus();raf=requestAnimationFrame(tick);return true;
}
window.GMSWorkcells=Object.freeze({get,draw,open,references:id=>References[P.indexOf(get(id))]||[],isOpen:()=>!!dlg?.open});
})();
