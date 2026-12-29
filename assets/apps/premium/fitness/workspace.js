import { node, action, link, ambient, announce, articleDetail, sheet, secureURL, iconControl } from '../shared/ui';
import { leagueMap, fullscreenMap } from '../shared/maps';
const scoreGrade = value => value >= 85 ? '#b9eaff' : value >= 71 ? '#6ed9c5' : value >= 57 ? '#82c995' : value >= 43 ? '#e5a653' : value >= 29 ? '#ef8585' : value >= 15 ? '#d85b70' : '#8c354b';
const categories = { gym: 'Gym', swim: 'Wetside', spa: 'Spa', cafe: 'Café', clean: 'Cleanliness', parking: 'Parking' };
// Delegation also covers review content fetched after the workspace loads.
const categoryDisclosures=new WeakMap();
document.addEventListener('click',event=>{
 const summary=event.target.closest('.dxgym-radar details > summary');
 if(!summary||event.defaultPrevented||event.button||event.target.closest('a,button,input')||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.appMotion==='reduce')return;
 const details=summary.parentElement;if(details.dataset.dxDisclosureMotion)return;
 event.preventDefault();
 const previous=categoryDisclosures.get(details),opening=previous?!previous.opening:!details.open;
 const from=details.getBoundingClientRect().height;
 const saved=previous?.saved||{height:details.style.height,overflow:details.style.overflow};
 previous?.animation.cancel();
 details.style.height=saved.height;details.style.overflow=saved.overflow;
 details.open=opening;
 const to=details.getBoundingClientRect().height;
 details.open=true;details.style.overflow='hidden';
 const animation=details.animate([{height:from+'px'},{height:to+'px'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
 const state={animation,opening,saved};categoryDisclosures.set(details,state);
 animation.finished.then(()=>{if(categoryDisclosures.get(details)!==state)return;details.open=opening;animation.cancel();details.style.height=saved.height;details.style.overflow=saved.overflow;categoryDisclosures.delete(details);},()=>{});
});
export function fitness(context) {
	const { items, store, config } = context;
	const byId = new Map(items.map(item => [String(item.id), item]));
	const byPath = new Map(items.map(item => [new URL(item.url, location.href).pathname, item]));
	const content = document.querySelector('#dxgym-content');
	const app = document.querySelector('#dxgym-app');
	let currentMap = null;
	let mapHost = null;
	let mapGeneration = 0;
	let pending = 0;
	const compareIds = () => (new URLSearchParams(location.hash.slice(1)).get('compare') || '').split(',').filter(id => byId.has(id)).slice(0, 3);
	function navigate(url) {
		if (!app) { location.assign(url); return; }
		const anchor = link('', url);
		anchor.dataset.gymNav = '';
		anchor.hidden = true;
		app.append(anchor);
		anchor.click();
		anchor.remove();
	}
	function compare(item) {
		const selected = compareIds();
		const id = String(item.id);
		const next = selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id];
		if (next.length > 3) { announce('Compare up to three gyms. Remove a gym before adding another.'); return; }
		const params = new URLSearchParams(location.hash.slice(1));
		params.set('view', 'compare');
		params.set('compare', next.join(','));
		navigate(config.scope + 'workspace/#' + params);
	}
	function save(item, button) {
		const id = String(item.id), index = store.state.saved.indexOf(id);
		if (index < 0 && store.state.saved.length < 200) store.state.saved.push(id);
		else if (index >= 0) store.state.saved.splice(index, 1);
		store.save();
		button.setAttribute('aria-pressed', String(store.state.saved.includes(id)));
		button.textContent = store.state.saved.includes(id) ? 'Saved ✓' : 'Save gym';
		announce(button.textContent + ': ' + item.name);if(button.classList.contains('dxp-icon-control'))iconControl(button,'save',store.state.saved.includes(id)?'Unsave gym':'Save gym');
	}
 async function openReview(item) {
  store.visit(String(item.id));
  const modal = await articleDetail(item, item.name, 'article.gym-review-single');
  if (!modal?.isConnected) return;
  const controls = node('div', '', { className: 'dx-app-actions dxp-review-actions' });
  const saved = action(store.state.saved.includes(String(item.id)) ? 'Saved ✓' : 'Save gym', () => save(item, saved));
  saved.setAttribute('aria-pressed',String(store.state.saved.includes(String(item.id))));
  controls.append(saved, action('Compare gym', async () => { const returned=new Promise(resolve=>{window.addEventListener('popstate',resolve,{once:true});setTimeout(resolve,600);});await modal.close();await returned;compare(item); }), action('Share review ↗', async () => {
   const url = secureURL(item.url).href;
   try { if (navigator.share) await navigator.share({title:item.name,url}); else { await navigator.clipboard.writeText(url); announce('Review link copied'); } }
   catch (error) { if(error.name !== 'AbortError') announce('Use the original website link to copy or share this review.'); }
  }));
  [...controls.children].forEach((control,i)=>iconControl(control,['save','compare','share'][i],['Save gym','Compare gym','Share review'][i]));(modal.querySelector('.dxp-review-intro') || modal.querySelector('.dxp-detail-content'))?.append(controls);
 }
	function selectedGym(item) {
		if (!content) return;
		let detail = content.querySelector('.dxp-gym-selection');
		if (!detail) {
			detail = node('section', '', { className: 'dxp-sheet dxp-gym-selection' });
			detail.setAttribute('aria-label', 'Selected gym');
			const map = content.querySelector('[data-gym-map]');
			(map || content.querySelector('.dxp-league-layout') || content).after(detail);
		}
		if (detail.dataset.item !== String(item.id)) {
			detail.dataset.item = String(item.id);
			detail.replaceChildren();
            content.querySelector('.dxp-gym-map-placeholder')?.remove();
			delete detail.dataset.sheetBound;
			if (item.image) detail.append(node('img', '', { src: secureURL(item.image).href, alt: '', loading: 'lazy', width: 600, height: 240 }));
			detail.append(node('h2', item.name), node('p', item.location || 'Location not recorded'), node('strong', typeof item.overall === 'number' ? item.overall.toFixed(1) + '%' : 'Not assessed', { className: 'dxp-selected-score' }));
			const bars = node('div', '', { className: 'dxp-category-bars' });
			Object.entries(categories).forEach(([key, label]) => {
				const value = item.scores?.[key];
				const row = node('div');
				row.style.setProperty('--dxp-score', typeof value === 'number' ? Math.max(0, Math.min(100, value * 10)) + '%' : '0%');
				row.append(node('span', label), node('strong', typeof value === 'number' ? value.toFixed(1) + '/10' : 'Not assessed'));
                const assessed=Number.isFinite(value);
                row.dataset.assessed=String(assessed);
                row.style.setProperty('--score-grade',assessed?scoreGrade(value*10):'var(--dxp-muted)');
                const track=node('span','',{className:'dxp-category-track'}),fill=node('i');
                track.setAttribute('aria-hidden','true');fill.style.width=assessed?Math.max(0,Math.min(100,value*10))+'%':'0%';track.append(fill);row.append(track);
                bars.append(row);
			});
			detail.append(bars);
			const controls = node('div', '', { className: 'dx-app-actions' });
			const saved = action(store.state.saved.includes(String(item.id)) ? 'Saved ✓' : 'Save gym', () => save(item, saved));
			saved.setAttribute('aria-pressed', String(store.state.saved.includes(String(item.id))));
			controls.append(action('Read review ↗', () => { openReview(item); }), action('＋ Compare', () => compare(item), 'dxp-detail-compare'), saved);
			if (Number.isFinite(item.lat) && Number.isFinite(item.lng)) controls.append(link('Directions ↗', 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(item.lat + ',' + item.lng)));
			detail.append(controls);
			sheet(detail);
            const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.appMotion==='reduce';
            const selectionId=String(item.id),score=detail.querySelector('.dxp-selected-score');
            if(score&&Number.isFinite(item.overall))score.style.setProperty('color',/^#[0-9a-f]{6}$/i.test(item.band?.color||'')?item.band.color:scoreGrade(item.overall),'important');
            [...bars.children].forEach((row,i)=>{
                const fill=row.querySelector('.dxp-category-track i'),value=row.querySelector('strong');
                if(!reduce){
                    row.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,delay:220+i*80,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
                    if(row.dataset.assessed==='true'){
                        const grade=getComputedStyle(row).getPropertyValue('--score-grade').trim();
                        fill.animate([{transform:'scaleX(0)',backgroundColor:'#8d9691'},{transform:'scaleX(1)',backgroundColor:grade}],{duration:1100,delay:320+i*90,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
                        value.animate([{color:'var(--dxp-secondary)'},{color:grade}],{duration:1100,delay:320+i*90,fill:'backwards'});
                    }
                }
            });
            if(!reduce){
                detail.getAnimations().forEach(a=>a.cancel());
                detail.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,easing:'cubic-bezier(.16,1,.3,1)'});
                [...detail.children].filter(el=>!el.matches('img,.dxp-sheet-grip')).forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:700,delay:90+i*65,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));
                if(score&&Number.isFinite(item.overall)){
                    score.setAttribute('aria-label',item.overall.toFixed(1)+' percent');score.setAttribute('aria-live','off');
                    const started=performance.now();const count=now=>{if(detail.dataset.item!==selectionId||!score.isConnected)return;const t=Math.min(1,(now-started)/1350),value=item.overall*(1-Math.pow(1-t,3));score.textContent=value.toFixed(1)+'%';if(t<1)requestAnimationFrame(count);};requestAnimationFrame(count);
                }
            }
		}
  detail.hidden = false;
  const nativeMap = content.querySelector('[data-gym-map]');
  if (nativeMap) {
   const marker = [...nativeMap.querySelectorAll('[role="button"][aria-label]')].find(element => element.getAttribute('aria-label').startsWith(item.name));
   nativeMap.querySelectorAll('.is-dxp-selected-marker').forEach(element => element.classList.remove('is-dxp-selected-marker'));
   marker?.classList.add('is-dxp-selected-marker');
   const popupURL = nativeMap.querySelector('.dxgym-map-popup a')?.href;
   if (marker && (!popupURL || new URL(popupURL).pathname !== new URL(item.url).pathname)) marker.dispatchEvent(new MouseEvent('click', { bubbles:true }));
  }
		content.querySelectorAll('tr[data-gym-record]').forEach(row => row.classList.toggle('is-map-selected', row.dataset.gymRecord === String(item.id)));
		ambient(item.image);
		announce(item.name + ' selected. ' + (item.overall ?? 'Unassessed') + ' percent overall.');
	}
	function enhance() {
		pending = 0;
		if (!content) return;
		const params = new URLSearchParams(location.hash.slice(1));
		const view = app.dataset.currentView || params.get('view') || new URLSearchParams(location.search).get('view') || 'overview';
		document.body.dataset.dxpScreen = view;
		const title = content.querySelector('#dxgym-heading, .dxgym-hero h1');
		const titleText = ({ league: 'Gym League', map: 'Explore', explorer: 'Explore gyms', compare: 'Compare gyms', finder: 'Find my gym' })[view];
		if (title && titleText && title.textContent !== titleText) title.textContent = titleText;
		const hero = content.querySelector('.dxgym-hero');
		if (hero && !hero.querySelector('.dxp-finder-link') && view !== 'finder') {
			const finder = link('Find my gym', config.scope + 'workspace/#view=finder', 'dxp-finder-link');
			finder.dataset.gymNav = '';
			finder.append(node('span', '→'));
			hero.append(finder);
		}
		content.querySelectorAll('.dxgym-filters').forEach(form => {
			if (form.querySelector('.dxp-filter-toggle')) return;
			const button = action('Filters & sort', () => {
				const toolbar=form.closest('.dxp-gym-map-toolbar'),before=toolbar?.getBoundingClientRect().height;
                toolbar?.getAnimations().forEach(a=>a.cancel());
                const expanded = form.classList.toggle('is-expanded');
                button.setAttribute('aria-expanded', String(expanded));
                if(toolbar&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.appMotion!=='reduce'){
                    const after=toolbar.getBoundingClientRect().height;
                    toolbar.animate([{height:before+'px'},{height:after+'px'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
                }
			}, 'dxp-filter-toggle');
			button.setAttribute('aria-expanded', 'false');
			const fields = [...form.elements].filter(field => !['view', 'q', 'compare', 'sort'].includes(field.name) && field.value && (field.type !== 'checkbox' || field.checked));
			if (fields.length) button.textContent = 'Filters · ' + fields.length;
			form.append(button);
		});
		content.querySelectorAll('[src],[href]').forEach(element => {
   const attr = element.hasAttribute('href') ? 'href' : 'src';
   try {
    const url = secureURL(element.getAttribute(attr));
    if (attr === 'href' && url.pathname === '/fitness/gyms/' && url.hash) url.pathname = new URL(config.scope + 'workspace/').pathname;
    if (element.getAttribute(attr) !== url.href) element.setAttribute(attr, url.href);
   } catch { /* Native validation retains control of invalid values. */ }
  });
  const rows = [...content.querySelectorAll('.dxgym-table tbody tr')];
		rows.forEach(row => {
			const source = row.querySelector('.dxgym-table-name');
			if (source && !row.dataset.gymRecord) row.dataset.gymRecord = String(byPath.get(new URL(source.href).pathname)?.id || '');
   const item = byId.get(row.dataset.gymRecord);
   source?.querySelectorAll('.dxgym-image-empty').forEach(empty=>empty.remove());
   let image = source?.querySelector('img');
   if (source && !image && config.placeholder) {
    image=node('img','',{src:config.placeholder,alt:'Gym image unavailable — generic fitness illustration',loading:'lazy'});
    source.prepend(image);source.querySelector('.dxgym-image-empty')?.remove();
   }
   if (image && !image.dataset.dxpFallbackBound) {
    image.dataset.dxpFallbackBound='true';
    const fallback=()=>{if(config.placeholder&&image.src!==config.placeholder){image.dataset.dxpFallback='true';image.removeAttribute('srcset');image.src=config.placeholder;image.alt='Gym image unavailable — generic fitness illustration';}};image.addEventListener('error',fallback);if(image.complete&&!image.naturalWidth)fallback();
   }
   if (item?.image && image && !image.dataset.dxpFallback && image.src !== secureURL(item.image).href) image.src = secureURL(item.image).href;
   if (source && image) {
    let thumbnail = source.querySelector('.dxp-ranked-thumbnail');
    if (!thumbnail) {thumbnail=node('span','',{className:'dxp-ranked-thumbnail'});image.before(thumbnail);thumbnail.append(image,node('b','',{className:'dxp-thumbnail-rank'}));}
    const rank=row.querySelector('.dxgym-table-rank')?.textContent.trim() || '';
    let badge=source.querySelector('.dxp-thumbnail-rank');if(!badge){badge=node('b','',{className:'dxp-thumbnail-rank'});source.append(badge);}const name=source.querySelector('.dxgym-gym-identity');if(name&&badge.nextElementSibling!==name)name.before(badge);
    if(badge.textContent!==rank)badge.textContent=rank;
    if(thumbnail.getAttribute('aria-label')!=='League position '+rank)thumbnail.setAttribute('aria-label','League position '+rank);
   }
   const tools = row.querySelector('.dx-app-context-tools');
   if (source && tools && !source.closest('.dxp-gym-row-identity')) {
    const identity = node('div','',{className:'dxp-gym-row-identity'});
    source.before(identity);identity.append(source,tools);
   }
   const saved = row.querySelector('.dx-app-context-tools button');
   if (saved && item) {
    saved.classList.add('dxp-save-icon');
    saved.setAttribute('aria-pressed', String(store.state.saved.includes(String(item.id))));
    saved.setAttribute('aria-label', (store.state.saved.includes(String(item.id)) ? 'Unsave ' : 'Save ') + item.name);
    saved.title = saved.getAttribute('aria-label');
    if (!saved.querySelector('svg')) {
     const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
     icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
     icon.innerHTML = '<path d="M6 3h12v18l-6-4-6 4z"/>';
     saved.append(icon);
    }
   }
			row.querySelectorAll('[data-label]').forEach(cell => {
				if (['Location', 'Overall'].includes(cell.dataset.label) || cell.querySelector('.dxp-score-track')) return;
				const value = parseFloat(cell.querySelector('.dxgym-score')?.textContent || '');
				if (!Number.isFinite(value)) return;
				const track = node('span', '', { className: 'dxp-score-track' });
				track.setAttribute('aria-hidden', 'true');
				track.append(node('i', '', { style: 'width:' + Math.max(0, Math.min(100, value * 10)) + '%' }));
				cell.append(track);
			});
			row.querySelector('.dxp-row-expand')?.remove();const compareButton=row.querySelector('[data-compare-id]');if(compareButton&&!compareButton.querySelector('svg'))iconControl(compareButton,'compare','Compare gym');
		});
		const table = content.querySelector('.dxgym-table-scroll');
        if(view==='league'&&table&&!content.querySelector('.dxp-league-heading')){
            const heading=node('div','',{className:'dxp-league-heading'});heading.append(node('h2','Rankings'));table.before(heading);
        }
        const nativeCanvas=content.querySelector('[data-gym-map]');
        if(view==='map'&&nativeCanvas&&!nativeCanvas.closest('.dxp-gym-map-workspace')){
            const workspace=node('section','',{className:'dxp-gym-map-workspace'});
            workspace.setAttribute('aria-label','Gym map explorer');
            const toolbar=node('div','',{className:'dxp-gym-map-toolbar'});
            const heading=node('header','',{className:'dxp-gym-map-title'});
            heading.append(node('span','GYM EXPLORER'),node('h1','Explore gyms'));
            const filters=content.querySelector('.dxgym-filters'),switcher=content.querySelector('.dxgym-view-switch');
            const layout=node('div','',{className:'dxp-gym-map-layout'});
            const placeholder=node('aside','',{className:'dxp-gym-map-placeholder'});
            placeholder.append(node('span','YOUR NEXT VISIT'),node('h2','Find your place.'),node('p','Select a gym on the map to explore its scores, read the review or add it to your shortlist.'));
            nativeCanvas.before(workspace);toolbar.append(heading);if(filters)toolbar.append(filters);if(switcher)toolbar.append(switcher);
            workspace.append(toolbar,layout);layout.append(nativeCanvas,placeholder);
            const list=node('div','',{className:'dxp-gym-map-list'});workspace.append(list);
            content.querySelectorAll(':scope > .dxgym-results-heading,:scope > .dxgym-card-grid,:scope > .dxgym-incremental,:scope > .dxgym-pagination').forEach(part=>list.append(part));
            workspace.dataset.display=nativeCanvas.hidden?'list':'map';
            new ResizeObserver(()=>workspace.style.setProperty('--explorer-toolbar-bottom',(toolbar.offsetTop+toolbar.offsetHeight+16)+'px')).observe(toolbar);
            const note=content.querySelector('.dxgym-map-note');if(note)workspace.append(note);
            const selection=content.querySelector('.dxp-gym-selection');if(selection){placeholder.remove();layout.append(selection);}
            requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
        }
		if (mapHost && !mapHost.isConnected) { ++mapGeneration; currentMap?.remove(); currentMap = null; mapHost = null; }
		const selected = compareIds();
		let tray = document.querySelector('.dxp-compare-tray');
		if (selected.length && view !== 'compare') {
			if (!tray) { tray = node('aside', '', { className: 'dxp-compare-tray' }); tray.setAttribute('aria-label', 'Comparison shortlist'); document.body.append(tray); }
			if (tray.dataset.ids !== selected.join(',')) {
				tray.dataset.ids = selected.join(',');
				tray.replaceChildren(node('span', selected.length + ' of 3 gyms'), link('Compare line-up →', config.scope + 'workspace/#view=compare&compare=' + selected.join(','), 'dxp-action'));
			}
		} else tray?.remove();
		const popup = content.querySelector('.dxgym-map-popup');
		if (popup?.querySelector('a[href]')) {
			const item = byPath.get(new URL(popup.querySelector('a[href]').href).pathname);
			if (item && content.querySelector('.dxp-gym-selection')?.dataset.item !== String(item.id)) selectedGym(item);
		}
	}
	if (content) {
		new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(enhance); }).observe(content, { childList: true, subtree: true });
		content.addEventListener('pointerover', event => {
			const row = event.target.closest('tr[data-gym-record]');
			if (row) currentMap?.highlight(row.dataset.gymRecord);
		});
		content.addEventListener('focusin', event => {
			const row = event.target.closest('tr[data-gym-record]');
			if (row) currentMap?.highlight(row.dataset.gymRecord);
		});
		content.addEventListener('click', event => {
			const row = event.target.closest('[data-gym-record]');
			if (row && !event.target.closest('a,button,input,select')) {
				const item = byId.get(row.dataset.gymRecord);
   source?.querySelectorAll('.dxgym-image-empty').forEach(empty=>empty.remove());
				if (item) selectedGym(item);
			}
		});
		enhance();
	}
	document.addEventListener('click', event => {
		const anchor = event.target.closest('a[href]');
		if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || anchor.hasAttribute('download') || anchor.closest('.dxp-detail-dialog')) return;
		if (anchor.matches('[data-compare-id]')) {
			const selected = byId.get(anchor.dataset.compareId);
			if (selected) { event.preventDefault(); event.stopImmediatePropagation(); compare(selected); }
			return;
		}
		const item = byPath.get(new URL(anchor.href).pathname);
		if (!item) return;
		event.preventDefault();
		event.stopPropagation();
		openReview(item);
	}, true);
	window.addEventListener('pagehide', () => { ++mapGeneration; currentMap?.remove(); });
}
