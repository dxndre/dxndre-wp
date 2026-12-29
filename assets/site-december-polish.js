import { createSiteGuide } from './site-guide-knowledge';
import { initPortraitRelief } from './portrait-relief';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.appMotion === 'reduce';
const themeURL = name => new URL(name, new URL('../', document.querySelector('link[href*="/themes/dxndre/build/"]')?.href || '/wp-content/themes/dxndre/build/index.css')).href;
const node = (tag, text = '', cls = '') => { const el = document.createElement(tag); el.textContent = text; el.className = cls; return el; };

function entrances(scope, selector) {
 if (!('IntersectionObserver' in window) || reduced()) return;
 const observer = new IntersectionObserver(entries => {
  const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
  visible.forEach((entry,index) => {
   observer.unobserve(entry.target);
   const el = entry.target;
   el.style.removeProperty('opacity');
   if (reduced()) return;
   const animation = el.animate([{opacity:0,translate:'0 34px',scale:'.985',filter:'blur(3px)'},{opacity:1,translate:'0 0',scale:'1',filter:'blur(0)'}], {duration:1000,delay:Math.min(index,5)*100,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
   animation.finished.catch(()=>{});
  });
 }, {threshold:.07,rootMargin:'0px 0px -25px 0px'});
 scope.querySelectorAll(selector).forEach(el => {
  if (el.dataset.dxPremiumEntrance) return;
  el.dataset.dxPremiumEntrance = 'true';
  if (el.getBoundingClientRect().top > innerHeight * .9) el.style.opacity='0';
  observer.observe(el);
 });
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{if(reduced()){observer.disconnect();scope.querySelectorAll('[data-dx-premium-entrance]').forEach(el=>el.style.removeProperty('opacity'));}});
}

function photographyCalculator() {
 const calculator=document.querySelector('.pricing-calculator'),experience=calculator?.closest('.calculator-experience');
 if(!calculator||!experience)return;
 const financingLink=()=>{const host=calculator.querySelector('.calculator-session')||calculator; if(host.querySelector('.dx-calculator-finance-help'))return;const a=node('a','Payment options · Pay in 3, monthly or upfront ↗','dx-calculator-finance-help');a.href='/financing/';host.append(a);};
 financingLink();new MutationObserver(financingLink).observe(calculator,{childList:true,subtree:true});

 const scene=node('div','','dx-calculator-photo-scene');scene.setAttribute('aria-hidden','true');
 const image=new Image(); image.alt=''; image.decoding='async'; image.loading='eager';
 image.src=window.dxDecemberVisuals?.scenic || themeURL('assets/img/n118-sunset.webp');
 scene.append(image);document.body.prepend(scene);
 image.decode().then(()=>scene.classList.add('is-decoded')).catch(()=>{});
 const update=()=>{
  const category=calculator.querySelector('[name="service_category"]:checked')?.value;
  const step=calculator.dataset.step;
  const photo=category==='photography';
  experience.classList.toggle('is-photography-pane',photo);
  document.body.classList.toggle('dx-calculator-photography',photo);
 };
 calculator.addEventListener('change',update);
 new MutationObserver(update).observe(calculator,{attributes:true,attributeFilter:['data-step']});update();
}

function serviceEditorial() {
 const page=document.querySelector('body.single-service .service-detail'),hero=page?.querySelector('.service-detail-hero');
 if(!hero)return;
 page.classList.add('dx-editorial-service');
 page.classList.add('dx-cinematic-service');
 const content=hero.querySelector('.service-detail-hero-content');
 if(content){
  const pitch=node('div','','dx-service-hero-pitch');
  content.querySelectorAll('.service-lead,.service-hero-description').forEach(el=>pitch.append(el));
  const enquiry=content.querySelector('.service-outline-button');if(enquiry)pitch.append(enquiry);
  content.append(pitch);
  const footer=node('div','','dx-service-hero-footer');
  const actions=content.querySelector('.service-detail-actions');if(actions)footer.append(actions);
  const tags=node('div','','dx-service-hero-tags');
  page.querySelectorAll('.service-detail-facts dd').forEach((el,index)=>{if(index<2)tags.append(node('span',el.textContent));});
  footer.append(tags);content.append(footer);
 }

 const source=hero.querySelector('.service-detail-art img');
 const scene=node('div','','dx-service-page-scene');scene.setAttribute('aria-hidden','true');
 const image=new Image();image.alt='';image.decoding='async';
 if(source){image.src=source.currentSrc||source.src;scene.append(image);image.decode().then(()=>scene.classList.add('is-ready')).catch(()=>{});source.addEventListener('load',()=>{image.src=source.currentSrc||source.src;});}
 scene.append(node('i','','dx-service-glow dx-service-glow--one'),node('i','','dx-service-glow dx-service-glow--two'));
 page.prepend(scene);
 let frame;
 const update=()=>{
  frame=0; const bounds=hero.getBoundingClientRect();
  page.classList.toggle('is-past-service-hero',bounds.bottom<=0);
  const pitch=hero.querySelector('.dx-service-hero-pitch');
  if(pitch){
   const desktop=innerWidth>700,top=desktop?145:110;
   const content=hero.querySelector('.service-detail-hero-content');
   const natural=content.getBoundingClientRect().top+parseFloat(getComputedStyle(content).paddingTop);
   const offset=Math.max(0,Math.min(top-natural,hero.offsetHeight-pitch.offsetHeight-top-48));
   pitch.style.transform='translateY('+offset+'px)';
  }

  const sections=[...page.querySelectorAll('.service-detail-body section,.service-detail-enquiry')];
  const active=Math.max(0,sections.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.6));
  scene.dataset.palette=String(active%4);
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update();
 entrances(page,'.service-detail-hero-content > *, .service-detail-art, .service-detail-facts dl > div, .service-detail-body section > .wp-block-group__inner-container > *, .service-detail-body .service-coverage-card, .service-detail-body .service-step, .dx-photo-selection figure, .dx-photo-features article, .service-detail-enquiry > *');
}

function homepageFinishes() {
 if(!document.body.classList.contains('home'))return;
 document.querySelectorAll('h1,h2,h3').forEach(heading=>{if(/^\s*\/\/\s*BUSES\./i.test(heading.textContent))heading.classList.add('dx-buses-red-title');});
 const personal=[...document.querySelectorAll('.text-image.right')].find(el=>/Work Hard|Play Harder/i.test(el.textContent));
 if(personal){
  personal.classList.remove('dx-personal-fixed');personal.classList.add('dx-personal-composed');
  personal.querySelectorAll('.dx-personal-original').forEach(image=>image.classList.remove('dx-personal-original'));
  const portrait=personal.querySelector('figure'),desktopPortrait=matchMedia('(min-width:781px)');if(portrait){const slot=document.createComment('Personal Life portrait');portrait.before(slot);const anchorPortrait=()=>{if(desktopPortrait.matches)personal.append(portrait);else slot.after(portrait);};desktopPortrait.addEventListener('change',anchorPortrait);anchorPortrait();}
  const backdrop=node('div','','dx-personal-pinned-background');backdrop.setAttribute('aria-hidden','true');personal.prepend(backdrop);
  let backgroundFrame,backgroundVisible=false;
  const pinBackground=()=>{backgroundFrame=null;backdrop.style.height=Math.max(innerHeight,personal.scrollHeight)+'px';backdrop.style.transform='translate3d(0,'+(-personal.getBoundingClientRect().top)+'px,0)';if(backgroundVisible)backgroundFrame=requestAnimationFrame(pinBackground);};
  const queueBackground=()=>{if(!backgroundFrame)backgroundFrame=requestAnimationFrame(pinBackground);};
  new IntersectionObserver(entries=>{backgroundVisible=entries[0].isIntersecting;queueBackground();}).observe(personal);addEventListener('resize',queueBackground);addEventListener('scroll',queueBackground,{passive:true});pinBackground();
 }

 initPortraitRelief(themeURL);
}

function siteGuide() {
 document.addEventListener('click',event=>{
  const trigger=event.target.closest('.dx-site-guide-open');if(!trigger)return;
  const command=document.querySelector('#dx-command');if(command?.open)command.close();
  if(document.querySelector('.dx-site-guide'))return;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease='cubic-bezier(.16,1,.3,1)';
  const reveal=(el,delay=0)=>{if(!calm)el.animate([{opacity:0,transform:'translateY(12px)',filter:'blur(2px)'},{opacity:1,transform:'translateY(0)',filter:'blur(0)'}],{duration:480,delay,easing:ease,fill:'backwards'});};
  const dialog=node('dialog','','dx-site-guide');dialog.setAttribute('aria-labelledby','dx-site-guide-title');
  const header=node('header'),portrait=new Image();portrait.src=themeURL('assets/img/menu-portrait.webp');portrait.alt='D’André Phillips';
  const identity=node('div');const title=node('h2','Ask my site guide');title.id='dx-site-guide-title';identity.append(title,node('p','About D’André’s work and services'));
  const close=node('button','×');close.type='button';close.setAttribute('aria-label','Close site guide');close.addEventListener('click',()=>dismiss());header.append(portrait,identity,close);
  const notice=node('p','A guide to published site information. Live AI replies are not connected yet.','dx-site-guide-disclosure');
  const log=node('div','','dx-site-guide-log');log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-label','Conversation');
  const add=(text,kind)=>{const message=node('p',text,'dx-guide-message '+kind);log.append(message);if(dialog.open)reveal(message);log.scrollTo({top:log.scrollHeight,behavior:calm?'instant':'smooth'});};
  add('Hi—what would you like to know about my websites, photography, fitness or bus projects?','is-guide');
  const suggestions=node('div','','dx-site-guide-suggestions');
  const form=node('form'),label=node('label','Your question'),input=node('input');input.id='dx-guide-question';input.type='text';input.maxLength=300;input.autocomplete='off';label.htmlFor=input.id;input.placeholder='Ask about my work…';
  const submit=node('button','Send');submit.type='submit';form.append(label,input,submit);
  const respond=createSiteGuide();
  const showSuggestions=texts=>{suggestions.replaceChildren();texts.forEach((text,index)=>{const button=node('button',text);button.type='button';button.addEventListener('click',()=>answer(text));suggestions.append(button);if(dialog.open)reveal(button,index*35);});};
  const answer=question=>{
   question=question.trim();if(!question)return;
   add(question,'is-user');const response=respond(question);add(response.text,'is-guide');
   response.links.forEach((item,index)=>{const a=node('a',item.label+' ↗','dx-guide-source');a.href=item.url;log.append(a);reveal(a,60+index*35);});
   showSuggestions(response.suggestions);log.scrollTo({top:log.scrollHeight,behavior:calm?'instant':'smooth'});
  };
  showSuggestions(['What services do you offer?','Photography prices','Tell me about DX Transit']);
  form.addEventListener('submit',event=>{event.preventDefault();const question=input.value;input.value='';answer(question);input.focus();});
  let closing=false;
  const dismiss=async()=>{
   if(closing)return;closing=true;dialog.classList.add('is-closing');
   if(!calm){dialog.getAnimations().forEach(a=>a.cancel());await dialog.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(14px) scale(.975)'}],{duration:240,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished.catch(()=>{});}
   dialog.close();
  };
  dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss();});
  dialog.append(header,notice,log,suggestions,form);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true});},{once:true});dialog.showModal();
  if(!calm){dialog.animate([{opacity:0,transform:'translateY(24px) scale(.965)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:560,easing:ease});[header,notice,log,...suggestions.children,form].forEach((el,i)=>reveal(el,60+i*40));}
  input.focus({preventScroll:true});
 });
}
function start(){Promise.resolve(window.dxPageReady).then(()=>{
 photographyCalculator();serviceEditorial();homepageFinishes();siteGuide();financingAtmosphere();shorelineBackground();sitemapDisclosures();sitemapAtmosphere();photographyGalleryFocus();gymReviewHeroEntrance();
 document.querySelectorAll('a,button').forEach(el=>{if(/plan your £40 shoot|explore the photo archive/i.test(el.textContent))el.classList.add('dx-square-photo-action');});
 document.querySelectorAll('.dx-photo-selection').forEach(section=>entrances(section,'figure'));
});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
function financingAtmosphere(){
 const page=document.querySelector('.dx-financing-page');if(!page)return;
 const backdrop=node('div','','dx-financing-atmosphere');backdrop.setAttribute('aria-hidden','true');backdrop.append(node('i'),node('i'),node('i'));document.body.prepend(backdrop);
 entrances(page,':scope > header > *, .dx-financing-options article, .dx-financing-details > div > *');
 let frame=0;
 const paint=()=>{frame=0;const progress=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));backdrop.dataset.palette=String(Math.min(2,Math.floor(progress*3)));backdrop.style.setProperty('--finance-drift',Math.round(progress*90)+'px');};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint);};addEventListener('scroll',schedule,{passive:true});paint();
}
function shorelineBackground(){
 document.querySelectorAll('.dx-photo-video').forEach(section=>{
  const video=section.querySelector('[data-shore-src]'),button=section.querySelector('.dx-photo-video-toggle');if(!video||!button)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');let visible=false,manualPause=false,explicitPlay=false;
  const background=section.querySelector('.dx-photo-video-background'),surface=node('div','','dx-photo-video-surface');
  surface.style.backgroundImage=background.style.backgroundImage;background.style.backgroundImage='none';background.append(surface);surface.append(video);
  let pinFrame;
  const pin=()=>{pinFrame=null;surface.style.transform='translate3d(0,'+(-section.getBoundingClientRect().top)+'px,0)';if(visible)pinFrame=requestAnimationFrame(pin);};
  const queuePin=()=>{if(!pinFrame)pinFrame=requestAnimationFrame(pin);};
  addEventListener('scroll',queuePin,{passive:true});addEventListener('resize',queuePin);pin();
  video.muted=true;video.defaultMuted=true;
  const label=()=>{const paused=video.paused;button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',(paused?'Play':'Pause')+' background video');button.replaceChildren(document.createTextNode(paused?'Play background ':'Pause background '));const icon=node('span',paused?'▷':'Ⅱ');icon.setAttribute('aria-hidden','true');button.append(icon);};
  const paint=()=>{const reveal=()=>section.classList.add('is-video-ready');if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(reveal);else reveal();label();};
  video.addEventListener('playing',paint);video.addEventListener('pause',label);video.addEventListener('error',()=>{section.classList.remove('is-video-ready');label();});
  const update=()=>{const allowed=explicitPlay||(!motion.matches&&!navigator.connection?.saveData);if(visible&&!document.hidden&&!manualPause&&allowed){if(!video.src)video.src=video.dataset.shoreSrc;video.play().catch(label);}else video.pause();label();};
  button.addEventListener('click',()=>{if(video.paused){explicitPlay=true;manualPause=false;}else manualPause=true;update();});
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;queuePin();update();},{rootMargin:'80px 0px',threshold:0});observer.observe(section);
  motion.addEventListener('change',()=>{explicitPlay=false;update();});document.addEventListener('visibilitychange',update);label();
 });
}

function sitemapDisclosures(){
 document.querySelectorAll('.dx-sitemap details').forEach(details=>{
  const summary=details.querySelector(':scope > summary');if(!summary)return;
  let animation,targetOpen=details.open;
  summary.addEventListener('click',event=>{
   event.preventDefault();targetOpen=!targetOpen;
   const from=details.getBoundingClientRect().height;
   if(animation){animation.cancel();animation=null;}
   details.style.height='';details.open=true;
   const to=targetOpen?details.getBoundingClientRect().height:summary.getBoundingClientRect().height;
   summary.setAttribute('aria-expanded',String(targetOpen));details.classList.toggle('is-expanded',targetOpen);
   if(reduced()){details.open=targetOpen;return;}
   details.style.overflow='hidden';
   animation=details.animate([{height:from+'px'},{height:to+'px'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
   const current=animation;
   animation.onfinish=()=>{if(animation!==current)return;details.open=targetOpen;details.style.overflow='';animation=null;};
  });
  summary.setAttribute('aria-expanded',String(details.open));details.classList.toggle('is-expanded',details.open);
 });
}

function photographyGalleryFocus(){
 const page=document.querySelector('.service-detail--photography');if(!page)return;
 const galleries=[...page.querySelectorAll('.dx-photo-selection__grid')];if(!galleries.length)return;
 let frame;
 const paint=()=>{frame=null;const h=innerHeight;let focus=0;galleries.forEach(gallery=>{const box=gallery.getBoundingClientRect();focus=Math.max(focus,Math.max(0,Math.min(1,(h*.9-box.top)/(h*.3),(box.bottom-h*.1)/(h*.3))));});page.style.setProperty('--dx-gallery-focus',focus.toFixed(3));};
 const queue=()=>{if(!frame)frame=requestAnimationFrame(paint);};addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);paint();
}

function gymReviewHeroEntrance(){
 const hero=document.querySelector('.gym-review-hero');if(!hero||reduced()||hero.dataset.cascadeReady)return;
 hero.dataset.cascadeReady='true';
 const selectors=['.gym-review-hero__eyebrow > span','.gym-review-hero__eyebrow > strong','.gym-review-hero__title','.gym-review-hero__location','.gym-review-rating__number','.gym-review-rating__status','.gym-review-badges'];
 const elements=selectors.map(selector=>hero.querySelector(selector)).filter(Boolean);let played=false;
 const play=()=>{if(played||reduced())return;played=true;elements.forEach((element,index)=>{element.dataset.gymCascade='true';element.animate([{opacity:0,translate:'0 22px',filter:'blur(3px)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],{duration:1050,delay:index*115,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});});};
 if(hero.getBoundingClientRect().top<innerHeight&&hero.getBoundingClientRect().bottom>0)play();else{const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();play();}},{threshold:.12});observer.observe(hero);}
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{if(reduced())elements.forEach(element=>element.getAnimations().forEach(animation=>animation.cancel()));});
}

function sitemapAtmosphere(){
 const map=document.querySelector('.dx-sitemap'),page=map?.closest('.dx-legal-page');if(!page)return;
 const sections=[...map.querySelectorAll(':scope > section')];if(!sections.length)return;
 const palettes=[['93,48,153','52,35,104'],['168,24,43','94,13,27'],['35,87,151','30,51,99'],['25,124,97','23,72,80'],['77,70,166','28,83,134'],['148,100,38','84,54,36'],['65,90,115','39,50,76'],['144,77,101','85,43,104']];
 const backdrop=node('div','','dx-sitemap-atmosphere');backdrop.setAttribute('aria-hidden','true');
 palettes.forEach(([a,b])=>{const layer=node('i');layer.style.background=`radial-gradient(ellipse at 5% 25%,rgba(${a},.46),transparent 67%),radial-gradient(ellipse at 95% 78%,rgba(${b},.42),transparent 68%)`;backdrop.append(layer);});page.prepend(backdrop);page.classList.add('has-sitemap-atmosphere');
 let frame=0,current=-1;
 const paint=()=>{frame=0;let active=null;const anchor=innerHeight*.42;for(const section of sections){if(section.getBoundingClientRect().top<=anchor)active=section;else break;}
 const id=active?.id||'';const palette=!active?0:/buses|bus-routes/.test(id)?1:/general/.test(id)?2:/fitness/.test(id)?3:/apps/.test(id)?4:/portfolio/.test(id)?5:/legal/.test(id)?6:/photography/.test(id)?7:0;
 if(current===palette)return;current=palette;backdrop.dataset.section=id||'overview';[...backdrop.children].forEach((layer,i)=>layer.classList.toggle('is-active',i===palette));};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint);};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);new ResizeObserver(schedule).observe(map);paint();
}
