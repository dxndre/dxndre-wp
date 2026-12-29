export const node = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text, ...props });
export const action = (text, callback, className = '') => {
	const element = node('button', text, { type: 'button', className });
	element.addEventListener('click', callback);
	return element;
};
export const link = (text, href, className = '') => node('a', text, { href, className });
export const secureURL = (value) => {
	const url = new URL(value, location.href);
	if (url.hostname === location.hostname) url.protocol = location.protocol;
	return url;
};
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.appMotion === 'reduce';
export function uiIcon(kind){
 const paths={pause:'M8 5v14M16 5v14',play:'M8 4l12 8-12 8z',info:'M12 8h.01M12 11v6M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',copy:'M9 3h12v12H9zM5 9H3v12h12v-2',switch:'M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4',collections:'M3 6h7l2 3h9v12H3zM3 6V3h7l2 3',save:'M6 3h12v18l-6-4-6 4z',compare:'M4 5h10v14H4zM10 2h10v14h-3',share:'M12 16V3m-4 4 4-4 4 4M5 12v9h14v-9',gym:'M2 8v8m4-11v14M6 12h12m0-7v14m4-11v8',swim:'M2 16q3-3 6 0t6 0 6 0M2 21q3-3 6 0t6 0 6 0M8 12l4-5 6 5M14 3h.01',spa:'M12 21c-7-3-8-7-7-12 4 1 6 4 7 7 1-3 3-6 7-7 1 5 0 9-7 12zM12 15V3',cafe:'M4 5h12v10a5 5 0 0 1-10 0V5m10 2h3a3 3 0 0 1 0 6h-3M3 21h16',parking:'M6 21V3h7a6 6 0 0 1 0 12H6',padel:'M8 14c-8-4-2-16 6-11s4 12-2 13l-4 6-3-2 4-6M8 6h.01M12 6h.01M8 10h.01M12 10h.01',search:'M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0'};
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [k,v]of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[kind]||paths.gym);svg.append(path);return svg;
}
export function iconControl(control,kind,label){control.replaceChildren(uiIcon(kind));control.classList.add('dxp-icon-control');control.setAttribute('aria-label',label);control.dataset.tooltip=label;control.removeAttribute('title');return control;}
let modalSequence = 0;
export function dialog(title, className = '') {
	const prior = document.activeElement;
	const element = node('dialog', '', { className: 'dxp-dialog ' + className });
	const id = 'dxp-dialog-' + (++modalSequence);
	const heading = node('h2', title, { id });
	element.setAttribute('aria-labelledby', id);
	element.append(action('×', () => element.close(), 'dxp-close'), heading);
	element.querySelector('button').setAttribute('aria-label', 'Close ' + title);
	document.body.append(element);
	const previousState = history.state;
	const pop = (event) => {
		if (element.open && history.state?.dxpModal !== id) {
			event.stopImmediatePropagation();
			element.close();
		}
	};
	window.addEventListener('popstate', pop, true);
	element.addEventListener('close', () => {
		window.removeEventListener('popstate', pop, true);
		if (history.state?.dxpModal === id) history.back();
		element.remove();
		if (prior?.isConnected) prior.focus({ preventScroll: true });
	}, { once: true });
	const nativeClose=element.close.bind(element);let closing=false;
 element.close=async value=>{if(closing)return;closing=true;if(!reduced()&&element.open){element.classList.add('is-closing');await element.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(18px) scale(.97)'}],{duration:230,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});}nativeClose(value);};
 element.addEventListener('cancel',event=>{event.preventDefault();element.close();});
 element.showModal();if(!reduced())element.animate([{opacity:0,transform:'translateY(24px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});
	history.pushState({ ...previousState, dxpModal: id }, '', location.href);
	return element;
}
export function announce(message) {
	let status = document.querySelector('.dxp-announcement');
	if (!status) {
		status = node('p', '', { className: 'dxp-announcement screen-reader-text' });
		status.setAttribute('role', 'status');
		document.body.append(status);
	}
	status.textContent = message;
}
export function sheet(element, states = ['collapsed', 'preview', 'expanded']) {
	if (element.dataset.sheetBound) return;
	element.dataset.sheetBound = 'true';
	element.dataset.sheetState = 'preview';
	let dragged = false;
	const handle = action('', () => { if (dragged) { dragged = false; return; } set(states[(states.indexOf(element.dataset.sheetState) + 1) % states.length]); }, 'dxp-sheet-grip');
	handle.setAttribute('aria-label', 'Change information panel size');
	const controls = node('div', '', { className: 'dxp-sheet-actions dx-app-actions' });
	function set(state) {
		element.dataset.sheetState = state;
        handle.setAttribute('aria-expanded',String(state==='expanded'));
        handle.setAttribute('aria-label','Information panel '+state+'. Change panel size');
		controls.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.state === state)));
		announce('Information panel ' + state);
	}
	states.forEach(state => {
		const button = action(state[0].toUpperCase() + state.slice(1), () => set(state));
		button.dataset.state = state;
		controls.append(button);
	});
	let start = null;
	handle.addEventListener('pointerdown', event => { start = event.clientY; handle.setPointerCapture(event.pointerId); });
	handle.addEventListener('pointerup', event => {
		if (start === null) return;
		const delta = event.clientY - start;
		if (Math.abs(delta) > 35) {
			dragged = true;
			const index = states.indexOf(element.dataset.sheetState);
			set(states[Math.max(0, Math.min(states.length - 1, index + (delta < 0 ? 1 : -1)))]);
		}
		start = null;
	});
	handle.addEventListener('pointercancel', () => { start = null; });
	element.prepend(handle);
	element.append(controls);
	set('preview');
}
const colours = new Map();
export async function ambient(imageURL) {
	if (!imageURL) return;
	let url;
	try { url = secureURL(imageURL); } catch { return; }
	if (url.origin !== location.origin) return;
	if (colours.has(url.href)) {
		document.body.style.setProperty('--dxp-context', colours.get(url.href));
		return;
	}
	try {
		const image = new Image();
		image.src = url.href;
		await image.decode();
		const canvas = document.createElement('canvas');
		canvas.width = canvas.height = 8;
		const context = canvas.getContext('2d', { willReadFrequently: true });
		context.drawImage(image, 0, 0, 8, 8);
		const bytes = context.getImageData(0, 0, 8, 8).data;
		let brightness = 0;
		for (let i = 0; i < bytes.length; i += 4) brightness += (bytes[i] + bytes[i + 1] + bytes[i + 2]) / 3;
		const lightness = Math.max(17, Math.min(29, brightness / 64 / 255 * 35));
		const value = document.body.classList.contains('dx-app--fitness') ? `hsl(39 38% ${lightness}%)` : `hsl(158 52% ${lightness}%)`;
		if (colours.size >= 24) colours.delete(colours.keys().next().value);
		colours.set(url.href, value);
		document.body.style.setProperty('--dxp-context', value);
	} catch { /* Product identity remains the reliable fallback. */ }
}
export async function articleDetail(item, title, sourceSelector = 'article') {
	const url = secureURL(item.url || item);
	if (url.origin !== location.origin) return;
	const modal = dialog(title || item.name || 'Details', 'dxp-detail-dialog');
	const content = node('div', '', { className: 'dxp-detail-content' });
	const status = node('p', 'Loading the published content…');
	status.setAttribute('role', 'status');
	content.setAttribute('aria-busy','true');status.className='screen-reader-text';content.append(status);const skeleton=node('div','',{className:'dxp-review-skeleton'});skeleton.setAttribute('aria-hidden','true');for(const key of ['image','title','location','score','actions','metadata','body'])skeleton.append(node('span','',{className:'dxp-skeleton-'+key}));content.append(skeleton);
	modal.append(content);
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), 12000);
	modal.addEventListener('close', () => { clearTimeout(timeout); controller.abort(); }, { once: true });
	try {
		const response = await fetch(url, { credentials: 'omit', signal: controller.signal });
		if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('Unavailable');
		const html = await response.text();
		if (html.length > 2000000) throw Error('Content too large');
		const documentCopy = new DOMParser().parseFromString(html, 'text/html');
		const source = documentCopy.querySelector(sourceSelector) || documentCopy.querySelector('#main article, main article, #main, main');
		if (!source || !modal.isConnected) throw Error('Published content unavailable');
		source.querySelectorAll('script, style, .site-footer, #header, .gym-review-canvas, .gym-review-back').forEach(element => element.remove());
		source.querySelectorAll('*').forEach(element => { for (const attribute of [...element.attributes]) { if (attribute.name.startsWith('on') || ['href','src'].includes(attribute.name) && /^\s*javascript:/i.test(attribute.value)) element.removeAttribute(attribute.name); } });
		source.querySelectorAll('[href^="#"]').forEach(element => { element.setAttribute('href', '#dxp-detail-' + element.getAttribute('href').slice(1)); });
		source.querySelectorAll('[id]').forEach(element => { element.id = 'dxp-detail-' + element.id; });
		source.querySelectorAll('[src],[href],[srcset]').forEach(element => {
			for (const attribute of ['src', 'href']) if (element.hasAttribute(attribute)) {
				const value = element.getAttribute(attribute);
				if (value && !value.startsWith('#')) {
					try { element.setAttribute(attribute, secureURL(new URL(value, url)).href); } catch { /* Keep original public content. */ }
				}
			}
			if (element.hasAttribute('srcset')) element.setAttribute('srcset', element.getAttribute('srcset').replaceAll('http://' + location.host, location.origin));
		});
		source.querySelectorAll('img[data-photo-large],img[data-full]').forEach(image => {
   const value = image.dataset.photoLarge || image.dataset.full;
   if (value) image.src = secureURL(value).href;
  });
  source.querySelectorAll('.gym-review-gallery img').forEach(image => {
   const button = action('', () => {
    const zoom = dialog(image.alt || 'Gym photograph', 'dxp-photo-dialog');
    zoom.append(node('img', '', { src: secureURL(image.dataset.full || image.src).href, alt: image.alt || 'Gym photograph' }));
   }, 'dxp-photo-button');
   button.setAttribute('aria-label', 'Enlarge ' + (image.alt || 'gym photograph'));
   image.replaceWith(button); button.append(image);
  });
  if (source.matches('article.gym-review-single')) {
   const hero = source.querySelector('.gym-review-hero');
   if (hero) {
    const lead = node('header','',{className:'dxp-review-lead'});
    const portrait = node('figure','',{className:'dxp-review-portrait'});
    let image = hero.querySelector('img');if(!image&&item.image)image=node('img','',{src:item.image,alt:'Gym image unavailable — generic fitness illustration'});if(image){if(item.placeholder)image.addEventListener('error',()=>{if(image.src!==item.placeholder){image.removeAttribute('srcset');image.src=item.placeholder;image.alt='Gym image unavailable — generic fitness illustration';}});portrait.append(image);}
    const intro = node('div','',{className:'dxp-review-intro'});
    const existing = hero.querySelector('.gym-review-hero__content');
    if(existing)intro.append(...existing.children);
    lead.append(portrait,intro);hero.replaceWith(lead);
   }
   source.querySelectorAll('.gym-review-score[data-score]').forEach(row=>{
    const value=Number(row.dataset.score);
    if(Number.isFinite(value))row.style.setProperty('--dxp-score',Math.max(0,Math.min(100,value*10))+'%');
   });
  }
  if(source.matches('article.dx-journey')&&document.body.classList.contains('dx-app--transit')){
   modal.classList.add('dxp-story-reader');
   const storyTitle=source.querySelector('.dxj-entry-title')?.textContent.trim()||documentCopy.querySelector('h1')?.textContent.trim()||'Journey notes';
   const route=source.querySelector('.dxj-hero h1')?.textContent.match(/(?:ROUTE\s+)?([A-Z]{0,2}\d+)/i)?.[1]||document.querySelector('#dxb-route-number')?.textContent.trim()||'';
   const intro=source.querySelector('.dxj-hero-intro')?.textContent.trim()||'';
   const photo=source.querySelector('.dxj-hero img')||source.querySelector('img');
   const chapters=[...source.querySelectorAll('.dxj-step')];
   const reader=node('div','',{className:'dxp-story-layout'}),hero=node('header','',{className:'dxp-story-hero'}),cover=node('div','',{className:'dxp-story-cover'}),lead=node('div','',{className:'dxp-story-lead'});
   if(photo){const img=photo.cloneNode();img.loading='eager';cover.append(img);}
   lead.append(node('p','JOURNEY NOTES · '+route,{className:'dxp-story-eyebrow'}),node('h1',storyTitle),node('p',intro),node('span',chapters.length+' chapters',{className:'dxp-story-count'}));hero.append(cover,lead);
   const nav=node('nav','',{className:'dxp-story-chapters'});nav.setAttribute('aria-label','Story chapters');
   const body=node('div','',{className:'dxp-story-body'});
   chapters.forEach((chapter,index)=>{
    const section=node('section','',{className:'dxp-story-chapter',id:'dxp-story-chapter-'+index}),chapterTitle=chapter.querySelector('h2')?.textContent.trim()||'Chapter '+(index+1);
    section.append(node('p','CHAPTER '+String(index+1).padStart(2,'0'),{className:'dxp-story-eyebrow'}),node('h2',chapterTitle));
    const location=chapter.querySelector('.dxj-location-name');if(location)section.append(node('p',location.textContent,{className:'dxp-story-location'}));
    const prose=chapter.querySelector('.dxj-longform > div')?.cloneNode(true)||node('p',chapter.querySelector('.dxj-intro')?.textContent||'');
    prose.className='dxp-story-prose';prose.querySelectorAll('button,video,audio,iframe').forEach(e=>e.remove());
    prose.querySelectorAll('a[href^="#"]').forEach(a=>{a.href='/app/transit/route/'+route.toLowerCase()+'/?view=explorer';});section.append(prose);
    const gallery=chapter.querySelector('.dxj-gallery');if(gallery){const images=node('div','',{className:'dxp-story-images'});gallery.querySelectorAll('img').forEach(img=>{const copy=img.cloneNode();copy.loading='lazy';const enlarge=action('',()=>{const zoom=dialog(copy.alt||'Journey photograph','dxp-photo-dialog');zoom.append(node('img','',{src:secureURL(img.closest('a')?.href||img.src).href,alt:copy.alt||'Journey photograph'}));},'dxp-story-photo');enlarge.setAttribute('aria-label','Enlarge journey photograph');enlarge.append(copy);images.append(enlarge);});section.append(images);}
    const button=action(String(index+1).padStart(2,'0')+' '+chapterTitle,()=>{const target=section.getBoundingClientRect().top-modal.getBoundingClientRect().top+modal.scrollTop-100;modal.scrollTo({top:target,behavior:reduced()?'instant':'smooth'});},'dxp-story-chapter-link');nav.append(button);body.append(section);
   });
   const footer=node('footer','',{className:'dxp-story-footer'});footer.append(node('p','Continue the journey'),link('Explore route '+route+' ↗','/app/transit/route/'+route.toLowerCase()+'/?view=explorer','dxp-action'));
   reader.append(hero,nav,body,footer);source.className='dxp-story-article';source.replaceChildren(reader);
   modal.querySelector(':scope > h2').textContent='Journey notes';
   const progress=node('div','',{className:'dxp-story-progress'});progress.setAttribute('aria-hidden','true');modal.prepend(progress);
   const updateProgress=()=>{const total=modal.scrollHeight-modal.clientHeight;progress.style.setProperty('--progress',(total>0?modal.scrollTop/total*100:0)+'%');let active=0;body.querySelectorAll('section').forEach((section,index)=>{if(section.getBoundingClientRect().top<modal.getBoundingClientRect().top+180)active=index;});nav.querySelectorAll('button').forEach((button,index)=>button.setAttribute('aria-current',index===active?'step':'false'));};modal.addEventListener('scroll',updateProgress,{passive:true});requestAnimationFrame(updateProgress);
  }
  const original = link('View the original on the website ↗', url.href, 'dxp-action dxp-original-review');
  original.dataset.appWebsite='';original.target='_blank';original.rel='noopener';
  content.replaceChildren(source, original);
  if(source.matches('article.gym-review-single')) {
   modal.classList.add('dxp-detail-dialog--gym');
   source.querySelectorAll('a').forEach(anchor=>{if(anchor.textContent.trim().startsWith('Compare this gym'))iconControl(anchor,'compare','Compare this gym');});
   const portrait=source.querySelector('.dxp-review-portrait');if(portrait){portrait.classList.add('dxp-review-fixed-image');modal.prepend(portrait);const img=portrait.querySelector('img');if(img&&!img.complete){portrait.classList.add('is-image-loading');img.addEventListener('load',()=>portrait.classList.remove('is-image-loading'),{once:true});img.addEventListener('error',()=>portrait.classList.remove('is-image-loading'),{once:true});}}
   source.querySelectorAll('.gym-review-facility').forEach(pill=>{const text=pill.textContent.toLowerCase();const kind=/swim|pool/.test(text)?'swim':/spa|sauna/.test(text)?'spa':/club|café|cafe|work/.test(text)?'cafe':/park/.test(text)?'parking':/padel/.test(text)?'padel':'gym';pill.querySelector('.gym-review-facility__indicator')?.remove();pill.prepend(uiIcon(kind));});
   const radar=source.querySelector('.gym-review-radar svg');if(radar&&!reduced()){const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){radar.animate([{opacity:0,transform:'scale(.82)'},{opacity:1,transform:'scale(1)'}],{duration:1000,easing:'cubic-bezier(.22,1,.36,1)'});radar.querySelectorAll('polygon,circle').forEach(shape=>{shape.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1)'}],{duration:1200,easing:'cubic-bezier(.22,1,.36,1)'});shape.style.transformOrigin='center';shape.style.transformBox='view-box';});reveal.disconnect();}}),{threshold:.3});reveal.observe(radar);modal.addEventListener('close',()=>reveal.disconnect(),{once:true});}

   const score=source.querySelector('.gym-review-rating__number[data-overall-score]');
   if(score && !matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.appMotion!=='reduce') {
    const target=Number(score.dataset.overallScore),start=performance.now();
    if(Number.isFinite(target)) {score.setAttribute('aria-label',target.toFixed(1)+' percent');const tick=now=>{if(!modal.isConnected)return;const t=Math.min(1,(now-start)/1200);score.textContent=(target*(1-Math.pow(1-t,3))).toFixed(1)+'%';if(t<1)requestAnimationFrame(tick);};score.textContent='0.0%';requestAnimationFrame(tick);}
   }
  }

		ambient(item.image);
	} catch (error) {
		if (modal.isConnected) content.replaceChildren(node('p', navigator.onLine ? 'This content could not be loaded. The original remains available on the website.' : 'This review is not stored offline. Reconnect to read the full published content.'), action('Retry', () => { modal.close(); articleDetail(item, title, sourceSelector); }), link('Open the original ↗', url.href, 'dxp-action'));
	} finally { clearTimeout(timeout);content.removeAttribute('aria-busy'); }
	return modal;
}
