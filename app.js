'use strict';
const get = id => document.getElementById(id);
const chart = get('chart');
let currentReport, revision = 0;

function draw() {
  revision++;
  currentReport = null;
  get('result').hidden = true;
  const [w,h] = get('preset').value.split('x').map(Number);
  chart.width = w;
  chart.height = h;
  const ctx = chart.getContext('2d');
  const unit = Math.min(w,h)/20;
  const x = Math.round(w*Frameproof.strip), y = Math.round(h*Frameproof.strip);
  const color = side => 'rgb('+Frameproof.ink[side].join(',')+')';
  ctx.fillStyle = '#101b2d';
  ctx.fillRect(0,0,w,h);
  ctx.translate(w/2,h/2);
  ctx.strokeStyle = '#31455d';
  ctx.lineWidth = unit/38;
  ctx.beginPath();
  for(let i=0; i*unit<Math.max(w,h)/2; i++){
    for(const sign of [-1,1]){
      const p = i*unit*sign;
      ctx.moveTo(p,-h/2);ctx.lineTo(p,h/2);
      ctx.moveTo(-w/2,p);ctx.lineTo(w/2,p);
    }
  }
  ctx.stroke();
  ctx.lineWidth = unit/12;
  ctx.strokeStyle = '#f4f8ff';
  ctx.beginPath();
  ctx.arc(0,0,6.5*unit,0,2*Math.PI);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  function label(text,size,px,py,fill){
    ctx.font = 'bold '+size*unit+'px monospace';
    ctx.fillStyle = fill;
    ctx.fillText(text,px,py);
  }
  label('FRAMEPROOF',0.8,0,-2*unit,'#72e6d6');
  label(w+' × '+h,1.35,0,0,'#ffffff');
  label('SOURCE',0.65,0,2*unit,'#adbbcd');
  ctx.translate(-w/2,-h/2);
  for(const [side,rect] of Object.entries({
    left:[0,0,x,h],right:[w-x,0,x,h],top:[x,0,w-2*x,y],bottom:[x,h-y,w-2*x,y]
  })){
    ctx.fillStyle=color(side);
    ctx.fillRect(...rect);
  }
  label('L',1.1,x+unit,h/2,color('left'));
  label('R',1.1,w-x-unit,h/2,color('right'));
  label('TOP',0.7,w/2,y+unit,color('top'));
  label('BOTTOM',0.7,w/2,h-y-unit,color('bottom'));
}

function download(blob,name){
  if(!blob) return problem('Could not create file.');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function problem(message){
  get('result').hidden = false;
  get('headline').textContent = 'Unable to check image';
  get('summary').textContent = message;
  get('stats').replaceChildren();
  get('json').hidden = true;
  currentReport = null;
}
function measure(canvas,sample){
  const {width,height} = canvas;
  const pixels = canvas.getContext('2d').getImageData(0,0,width,height);
  const r = Frameproof.analyze(pixels,chart.width,chart.height);
  currentReport = {version:'0.1.0',sample,...r};
  get('result').hidden = false;
  get('json').hidden = false;
  get('headline').textContent = (sample?'Sample · ':'') + r.status;
  get('summary').textContent = r.detail;
  const stats = get('stats');
  stats.replaceChildren();
  function add(label,value){
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    stats.append(dt,dd);
  }
  add('Frame',r.frame.join(' × '));
  if(r.content){
    add('Marked area',r.content.join(' × '));
    add('Ratio error',r.aspectErrorPercent+'%');
  }
  for(const [side,offset] of Object.entries(r.offsets)) add(side,offset===null?'Missing':offset+' px');
}
async function check(file){
  const id = ++revision;
  if(!file || !['image/png','image/jpeg'].includes(file.type) || file.size>32*1024*1024)
    return problem('Choose a PNG or JPEG file up to 32 MiB.');
  let image;
  try {
    image = await createImageBitmap(file);
    if(id!==revision) return;
    const {width,height} = image;
    if(width*height>33554432 || Math.max(width,height)>16384 || Math.min(width,height)<64)
      return problem('Use an image with sides from 64 to 16,384 pixels, up to 32 megapixels.');
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(image,0,0);
    measure(canvas,false);
  } catch {
    if(id===revision) problem('Could not decode this image. Try a smaller PNG or JPEG.');
  } finally { image?.close(); }
}
get('preset').onchange = draw;
get('png').onclick = ()=>{
  const name='frameproof-'+chart.width+'x'+chart.height+'.png';
  chart.toBlob(blob=>download(blob,name));
};
get('json').onclick = ()=>{
  if(currentReport) download(new Blob([JSON.stringify(currentReport,null,2)],{type:'application/json'}),'frameproof.json');
};
get('full').onclick = async ()=>{
  try { await chart.requestFullscreen(); }
  catch { get('hint').textContent = 'Fullscreen unavailable. Save the test PNG and open it fullscreen in a picture viewer.'; }
};
get('demo').onclick = ()=>{
  revision++;
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0,0,1920,1080);
  const scale = Math.min(1720/chart.width,960/chart.height);
  const w = Math.round(chart.width*scale), h = Math.round(chart.height*scale);
  ctx.drawImage(chart,Math.floor((1920-w)/2),Math.floor((1080-h)/2),w,h);
  measure(canvas,true);
};
get('file').onchange = event=>{
  const file = event.target.files[0];
  event.target.value = '';
  if(file) check(file);
};
document.addEventListener('paste',event=>{
  const file = event.clipboardData?.files[0];
  if(file) check(file);
});
draw();
