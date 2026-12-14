const test = require('node:test');
const assert = require('node:assert/strict');
const {analyze,ink} = require('../geometry.js');

// Synthetic receiver frames. No screenshots or private fixtures are needed.
function frame(w,h,{x=0,y=0,missing='',noise=0}={}){
  const data = new Uint8ClampedArray(w*h*4);
  const dx = Math.round((w-2*x)*0.04), dy = Math.round((h-2*y)*0.04);
  for(let j=y;j<h-y;j++) for(let i=x;i<w-x;i++){
    const side = i<x+dx?'left':i>=w-x-dx?'right':j<y+dy?'top':j>=h-y-dy?'bottom':'';
    if(!side || side===missing) continue;
    const p=(j*w+i)*4;
    for(let k=0;k<3;k++) data[p+k]=ink[side][k]+noise*((i+j)%2?1:-1);
    data[p+3]=255;
  }
  return {data,width:w,height:h};
}
for(const [sw,sh,w,h] of [[3440,1440,2580,1080],[5120,1440,1920,540],[1080,1920,540,960],[1920,1080,1280,720],[2560,1080,854,360]]){
  test('preserves '+sw+'x'+sh+' at '+w+'x'+h,()=>{
    const r=analyze(frame(w,h),sw,sh);
    assert.equal(r.status,'Shape preserved');
    assert.deepEqual(r.content,[w,h]);
  });
}
test('detects letterboxing with color noise',()=>{
  const r=analyze(frame(1920,1080,{y:270,noise:20}),5120,1440);
  assert.equal(r.status,'Padding');
  assert.deepEqual(r.offsets,{left:0,right:0,top:270,bottom:270});
});
test('detects pillarboxing',()=>{
  const r=analyze(frame(1440,720,{x:80}),1920,1080);
  assert.equal(r.status,'Padding');
  assert.deepEqual(r.content,[1280,720]);
});
test('reports horizontal compression',()=>{
  const r=analyze(frame(1920,1080),5120,1440);
  assert.equal(r.status,'Distortion');
  assert.equal(r.aspectErrorPercent,-50);
});
test('reports simultaneous distortion and padding',()=>{
  assert.equal(analyze(frame(960,540,{x:30}),3440,1440).status,'Padding + Distortion');
});
for(const side of Object.keys(ink)){
  test('withholds dimensions when '+side+' is missing',()=>{
    const r=analyze(frame(860,360,{missing:side}),3440,1440);
    assert.deepEqual(r.missing,[side]);
    assert.equal(r.content,undefined);
  });
}
test('transparent image is inconclusive',()=>{
  const r=analyze({data:new Uint8Array(640*360*4),width:640,height:360},1920,1080);
  assert.equal(r.missing.length,4);
});
test('rejects truncated pixel buffers',()=>{
  assert.throws(()=>analyze({data:[],width:640,height:360},1920,1080));
});
