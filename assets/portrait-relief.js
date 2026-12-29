/** A textured, genuinely three-dimensional relief of the supplied portrait.
 * It deliberately keeps the original photograph as the non-WebGL fallback.
 */
export function initPortraitRelief(themeURL) {
 const host=document.querySelector('body.home .hero-foreground'),original=host?.querySelector('img');
 if(!host||!original||host.dataset.reliefReady)return;
 host.dataset.reliefReady='pending';host.classList.add('is-portrait-sequencing');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const run=async()=>{
  try {
   const photo=new Image();photo.decoding='async';photo.src=themeURL('assets/img/home-hero-portrait-1920.webp');await photo.decode();
   const canvas=document.createElement('canvas');canvas.className='dx-portrait-relief';canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive particle portrait of D’André. Move your pointer to explore, or use arrow keys to rotate. Press Home to reset.');
   const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl){host.classList.remove('is-portrait-sequencing');return;}
   const compile=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Portrait shader unavailable');return shader;};
   const vertex=compile(gl.VERTEX_SHADER,`attribute vec3 aPosition;attribute vec2 aUV;uniform vec2 uRotation;uniform vec2 uPointer;uniform float uProgress;uniform float uAspect;varying vec2 vUV;varying float vLight;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 p=aPosition;float seed=hash(aUV);p.xy+=(1.-uProgress)*vec2(sin(seed*45.),cos(seed*31.))*.28;p.xy+=vec2(seed-.5,hash(aUV.yx)-.5)*.003;vec2 delta=p.xy-uPointer;float force=exp(-dot(delta,delta)*28.);p.xy+=normalize(delta+vec2(.001))*force*.035;p.z+=force*.025;p.x*=uAspect;float cy=cos(uRotation.x),sy=sin(uRotation.x),cx=cos(uRotation.y),sx=sin(uRotation.y);p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);gl_Position=vec4(p.x/uAspect,p.y,0.,1.);gl_PointSize=2.1+seed*.8;vUV=aUV;vLight=uProgress;}`);
   const fragment=compile(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D uTexture;varying vec2 vUV;varying float vLight;void main(){vec4 color=texture2D(uTexture,vUV);float l=dot(color.rgb,vec3(.2126,.7152,.0722));if(color.a<.1||l<.065)discard;float circle=1.-smoothstep(.28,.5,length(gl_PointCoord-vec2(.5)));vec3 tint=mix(vec3(.64,.46,.21),vec3(.96,.94,.86),smoothstep(.08,.55,l));gl_FragColor=vec4(tint,circle*color.a*smoothstep(.035,.3,l)*vLight);}`);
   const program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Portrait rendering unavailable');gl.useProgram(program);
   const sample=document.createElement('canvas');sample.width=256;sample.height=Math.round(256*photo.naturalHeight/photo.naturalWidth);const ctx=sample.getContext('2d',{willReadFrequently:true});ctx.drawImage(photo,0,0,sample.width,sample.height);const pixels=ctx.getImageData(0,0,sample.width,sample.height).data;
   const positionBuffer=gl.createBuffer(),uvBuffer=gl.createBuffer(),indexBuffer=gl.createBuffer();
   const position=gl.getAttribLocation(program,'aPosition'),uv=gl.getAttribLocation(program,'aUV'),rotation=gl.getUniformLocation(program,'uRotation'),aspect=gl.getUniformLocation(program,'uAspect');
   const pointer=gl.getUniformLocation(program,'uPointer'),progress=gl.getUniformLocation(program,'uProgress');let pointerX=4,pointerY=4;let began=null;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   let triangles=0,frame=0,currentX=0,currentY=0,targetX=0,targetY=0,visible=true,dragging=false,lastX=0,lastY=0,disposed=false;
   const render=()=>{frame=0;if(disposed||!visible||document.hidden)return;currentX+=motion.matches?targetX-currentX:(targetX-currentX)*.13;currentY+=motion.matches?targetY-currentY:(targetY-currentY)*.13;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(rotation,currentX,currentY);if(began===null)began=performance.now();const arrival=motion.matches?1:Math.min(1,(performance.now()-began)/1800);gl.uniform1f(progress,1-Math.pow(1-arrival,3));gl.uniform2f(pointer,pointerX,pointerY);gl.drawArrays(gl.POINTS,0,triangles);if(arrival===1)host.classList.add('is-portrait-formed');if(arrival<1||Math.abs(currentX-targetX)+Math.abs(currentY-targetY)>.0001)frame=requestAnimationFrame(render);};
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(render);};
   const resize=()=>{
    if(disposed)return;const box=host.getBoundingClientRect();if(!box.width||!box.height)return;
    const ratio=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(box.width*ratio);canvas.height=Math.round(box.height*ratio);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(aspect,box.width/box.height);
    const imageRatio=photo.naturalWidth/photo.naturalHeight,viewRatio=box.width/box.height;
    const styles=getComputedStyle(original),parts=styles.objectPosition.split(' '),anchorX=parts[0]?.endsWith('%')?parseFloat(parts[0])/100:.5,anchorY=parts[1]?.endsWith('%')?parseFloat(parts[1])/100:.5;
    const visibleU=viewRatio<imageRatio?viewRatio/imageRatio:1,visibleV=viewRatio>imageRatio?imageRatio/viewRatio:1;
    const startU=(1-visibleU)*anchorX,startV=(1-visibleV)*(1-anchorY),columns=400,rows=280,vertices=[],coords=[],indices=[];
    for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){
     const u=startU+x/columns*visibleU,v=startV+y/rows*visibleV,px=Math.max(0,Math.min(sample.width-1,Math.round(u*(sample.width-1)))),py=Math.max(0,Math.min(sample.height-1,Math.round((1-v)*(sample.height-1)))),i=(py*sample.width+px)*4;
     const luminance=(pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722)/255;
     const head=Math.exp(-(((u-.72)/.19)**2+((1-v-.34)/.30)**2)*2),nose=Math.exp(-(((u-.69)/.045)**2+((1-v-.39)/.055)**2)*2);
     const z=(head*.14+nose*.055+luminance*.025)*(pixels[i+3]/255);
     vertices.push(x/columns*2-1,y/rows*2-1,z);coords.push(u,v);
     if(x<columns&&y<rows){const a=y*(columns+1)+x,b=a+columns+1;indices.push(a,a+1,b,b,a+1,b+1);}
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,positionBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,uvBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(coords),gl.STATIC_DRAW);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);triangles=vertices.length/3;schedule();
   };
   const atmosphere=document.createElement('div');atmosphere.className='dx-portrait-atmosphere';atmosphere.setAttribute('aria-hidden','true');atmosphere.innerHTML='<i></i><i></i><i></i>';host.append(atmosphere);
   host.append(canvas);host.classList.add('has-portrait-relief');host.dataset.reliefReady='true';
   const controls=document.createElement('div');controls.className='dx-portrait-relief-controls';const hint=document.createElement('span');hint.textContent='Move to explore · Particle portrait';const reset=document.createElement('button');reset.type='button';reset.textContent='Reset view';reset.addEventListener('click',()=>{targetX=targetY=0;schedule();});controls.append(hint,reset);host.append(controls);
   canvas.addEventListener('pointerdown',event=>{if(event.button!==0)return;dragging=true;lastX=event.clientX;lastY=event.clientY;canvas.setPointerCapture(event.pointerId);});
   canvas.addEventListener('pointerleave',()=>{pointerX=pointerY=4;if(!motion.matches)targetX=targetY=0;schedule();});
   canvas.addEventListener('pointermove',event=>{const rect=canvas.getBoundingClientRect();pointerX=(event.clientX-rect.left)/rect.width*2-1;pointerY=1-(event.clientY-rect.top)/rect.height*2;if(!dragging){if(!motion.matches){targetX=pointerX*.055;targetY=-pointerY*.025;}schedule();return;}targetX=Math.max(-.24,Math.min(.24,targetX+(event.clientX-lastX)*.002));targetY=Math.max(-.12,Math.min(.12,targetY+(event.clientY-lastY)*.001));lastX=event.clientX;lastY=event.clientY;schedule();});
   const release=()=>{dragging=false;};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
   canvas.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key))return;event.preventDefault();if(event.key==='Home')targetX=targetY=0;if(event.key==='ArrowLeft')targetX-=.04;if(event.key==='ArrowRight')targetX+=.04;if(event.key==='ArrowUp')targetY-=.03;if(event.key==='ArrowDown')targetY+=.03;targetX=Math.max(-.24,Math.min(.24,targetX));targetY=Math.max(-.12,Math.min(.12,targetY));schedule();});
   canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();host.classList.remove('has-portrait-relief','is-portrait-sequencing','is-portrait-formed');controls.hidden=true;});
   const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule();});observer.observe(host);document.addEventListener('visibilitychange',schedule);
   addEventListener('pageshow',event=>{if(event.persisted){visible=true;resize();schedule();}});
   addEventListener('pagehide',event=>{if(event.persisted)return;disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect();gl.deleteBuffer(positionBuffer);gl.deleteBuffer(uvBuffer);gl.deleteBuffer(indexBuffer);gl.deleteTexture(texture);gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);},{once:true});resize();
  }catch{host.classList.remove('has-portrait-relief','is-portrait-sequencing','is-portrait-formed');host.dataset.reliefReady='unavailable';}
 };
 if(window.requestIdleCallback)requestIdleCallback(run,{timeout:2000});else setTimeout(run,500);
}
