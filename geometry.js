// The four colored strips occupy the outside 4% of each edge.
(function (root) {
  'use strict';
  const ink = {left:[17,204,247], right:[250,82,145], top:[255,187,30], bottom:[61,226,143]};
  const strip = 0.04;
  function analyze({data, width:w, height:h}, sourceWidth, sourceHeight) {
    if (![w,h,sourceWidth,sourceHeight].every(n=>Number.isSafeInteger(n) && n>=64) ||
        !data || data.length!==4*w*h) throw Error('Expected an RGBA image and source dimensions of at least 64 pixels.');
    // Vote across the middle of each edge. Ignore isolated matches and
    // allow for both mild color loss and a few overlaid player controls.
    function edge(name) {
      const vertical = name==='left' || name==='right';
      const reverse = name==='right' || name==='bottom';
      const [length, across] = vertical ? [w,h] : [h,w];
      const [r,g,b] = ink[name];
      let run=0, start=0;
      for(let pos=0;pos<length*0.49;pos++){
        let hits=0;
        const axis=reverse ? length-1-pos : pos;
        for(let k=0;k<15;k++){
          const cross=Math.floor(across*(0.34+k*0.32/14));
          const i=4*(vertical ? cross*w+axis : axis*w+cross);
          if(data[i+3]>200 && (data[i]-r)**2+(data[i+1]-g)**2+(data[i+2]-b)**2<65**2) hits++;
        }
        if(hits>=9){
          if(!run) start=pos;
          run++;
          if(run>=Math.max(2,Math.ceil(length*0.005))) return start;
        } else run=0;
      }
      return null;
    }
    const offsets=Object.fromEntries(Object.keys(ink).map(e=>[e,edge(e)]));
    const missing=Object.keys(offsets).filter(e=>offsets[e]===null);
    const report={source:[sourceWidth,sourceHeight], frame:[w,h],offsets,missing};
    if(missing.length) return {...report,status:'Edges missing',detail:'Possible crop, obstruction, or wrong image. Check the marked edges before drawing conclusions.'};
    const width=w-offsets.left-offsets.right, height=h-offsets.top-offsets.bottom;
    const error=100*((width*sourceHeight)/(height*sourceWidth)-1);
    const padded=Object.values(offsets).some(v=>v>2);
    const distorted=Math.abs(error)>Math.max(1,100*(1/width+1/height));
    const status=[padded?'Padding':'',distorted?'Distortion':''].filter(Boolean).join(' + ') || 'Shape preserved';
    return {...report,status,content:[width,height],aspectErrorPercent:+error.toFixed(3),
      detail:distorted?'The marked area has a different aspect ratio from the source. Check the source preset and scaling mode.':
        padded?'The marked area keeps its shape. The surrounding space may come from the encoder or the viewer.':
        'All four markers are visible. Shape and margins are within tolerance.'};
  }
  const api={ink,strip,analyze};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.Frameproof=api;
})(globalThis);
