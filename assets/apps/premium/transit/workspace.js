import { node, action, link, announce, sheet, articleDetail, secureURL, dialog, uiIcon } from '../shared/ui';
const discoveryObservers = new WeakMap();
function routeBadge(id,tag='b'){
 const badge=node(tag);badge.dataset.routeLength=String(String(id).length);badge.setAttribute('aria-label','Route '+id);const prefix=String(id).toUpperCase().match(/^(SL|BL|EL)/)?.[1];if(prefix)badge.dataset.routePrefix=prefix;
 if(/^N\d/i.test(id))badge.append(node('sup','N'),node('span',id.slice(1)));else badge.textContent=id;
 return badge;
}
const transitBackgrounds=new WeakMap();
function transitBackdrop(root,items){
 const existing=transitBackgrounds.get(root);if(existing){if(!existing.control.isConnected)root.querySelector(':scope > .dx-app-actions')?.append(existing.control);return;}
 const photos=[...new Set(items.filter(item=>item.image&&item.image!==item.placeholder).map(item=>item.image))];if(!photos.length)return;
 for(let i=photos.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[photos[i],photos[j]]=[photos[j],photos[i]];}
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),surface=node('div','',{className:'dxp-transit-slideshow'});surface.setAttribute('aria-hidden','true');
 const layers=[node('img','',{alt:'',decoding:'async'}),node('img','',{alt:'',decoding:'async'})];surface.append(...layers);document.body.prepend(surface);document.body.classList.add('has-transit-slideshow');
 let index=-1,active=0,busy=false,paused=motion.matches||document.documentElement.dataset.appMotion==='reduce';
 const control=action('',()=>{paused=!paused;sync();},'dxp-transit-background-toggle');
 function sync(){const label=paused?'Play background':'Pause background';control.replaceChildren(uiIcon(paused?'play':'pause'),node('span',label));control.setAttribute('aria-label',label);control.setAttribute('aria-pressed',String(!paused));layers.forEach(layer=>layer.getAnimations().filter(a=>a.effect.getTiming().duration===10000).forEach(animation=>paused?animation.pause():animation.play()));}
 async function next(){if(busy)return;busy=true;const target=layers[1-active],nextIndex=(index+1)%photos.length;target.src=photos[nextIndex];try{await target.decode();target.getAnimations().forEach(a=>a.cancel());if(!motion.matches&&document.documentElement.dataset.appMotion!=='reduce'){const zoom=target.animate([{transform:'scale(1)'},{transform:'scale(1.12)'}],{duration:10000,easing:'linear',fill:'forwards'});if(paused)zoom.pause();}target.classList.add('is-visible');layers[active].classList.remove('is-visible');active=1-active;index=nextIndex;}catch{}finally{busy=false;}}
 const timer=setInterval(()=>{if(!paused&&!document.hidden)next();},6500);
 motion.addEventListener('change',()=>{paused=motion.matches;sync();});addEventListener('pagehide',()=>clearInterval(timer),{once:true});
 root.querySelector(':scope > .dx-app-actions')?.append(control);transitBackgrounds.set(root,{control});sync();next();
}
export function transit({ items, config, store }) {
	const app = document.querySelector('.dxbus-app');
	const root = document.querySelector('#dx-app-root');
	let frame = 0;
 const pane=new URLSearchParams(location.search).get('pane');
 if(root&&!app&&['map','stories'].includes(pane)){
  if(root.dataset.routeChooser===pane)return;root.dataset.routeChooser=pane;root.dataset.appView='route-chooser';
  const heading=node('h1',pane==='map'?'Choose a route to map.':'Choose a route for stories.');const description=node('p',pane==='map'?'Search a route number or destination to open its map.':'Find a route to explore its published stories and photographs.');
  const input=node('input','',{type:'search',placeholder:'Route number or destination',maxLength:80});input.setAttribute('aria-label','Choose a route');
  const results=node('div','',{className:'dxp-route-discovery'}),status=node('p','Enter a route to begin.');status.setAttribute('role','status');
  const search=node('div','',{className:'dxp-central-search'});search.append(uiIcon('search'),input);root.replaceChildren(heading,description,search,status,results);
  input.addEventListener('input',()=>{const query=input.value.trim().toLowerCase();results.replaceChildren();if(!query){status.textContent='Enter a route to begin.';return;}const matches=items.filter(item=>(item.id+' '+item.name+' '+item.location).toLowerCase().includes(query)).sort((a,b)=>Number(b.id.toLowerCase()===query)-Number(a.id.toLowerCase()===query)||a.id.localeCompare(b.id,undefined,{numeric:true})).slice(0,12);status.textContent=matches.length?'Select a route.':'No matching routes.';matches.forEach(item=>{const a=link('',config.scope+'route/'+encodeURIComponent(item.id.toLowerCase())+'/?view='+(pane==='map'?'explorer':'stories'));a.append(routeBadge(item.id),node('strong',item.location||item.name),node('span','↗'));results.append(a);});});return;
 }

	if (root && !app && !/\/(saved|settings|nearby|updates)\/?$/.test(location.pathname)) {
  transitBackdrop(root,items);
		const input = root.querySelector('input[type="search"]');
  if (!discoveryObservers.has(root)) {
   const observer = new MutationObserver(() => {
    const next = root.querySelector('input[type="search"]');
    if (next && !next.dataset.dxpDiscovery) transit({items,config,store});
   });
   observer.observe(root,{childList:true,subtree:true}); discoveryObservers.set(root,observer);
  }
  if (input && !input.dataset.dxpDiscovery) {
   input.dataset.dxpDiscovery = 'true';
			const title = root.querySelector('h1'); if (title) title.textContent = 'Routes';
			input.placeholder = 'Search route or destination';
			input.setAttribute('aria-label', 'Search route, destination or operator');
			input.nextElementSibling.hidden = true;const searchHost=node('div','',{className:'dxp-central-search'});input.before(searchHost);searchHost.append(uiIcon('search'),input);
			const controls = node('div', '', { className: 'dxp-route-types' });
			controls.setAttribute('role', 'group');
			controls.setAttribute('aria-label', 'Route service type');
			const results = node('div', '', { className: 'dxp-route-discovery' });
			const heading = node('h2', 'Explore routes');
			const status = node('p', '', { className: 'dxp-route-results-status' });
			status.setAttribute('role', 'status');
			let type = 'all', timer, visibleLimit=24, resultRevision=0;
   const reduceResults=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.appMotion==='reduce';
   const more=action('Load more routes',async()=>{const firstNew=results.children.length;visibleLimit+=24;await render(false);results.children[firstNew]?.focus({preventScroll:true});},'dxp-load-more-routes');
			const recent = store.state.recent.map(entry => entry.id);
			async function render(reset=true) {
    const revision=++resultRevision;
    if(reset)visibleLimit=24;
				const query = input.value.trim().toLocaleLowerCase('en-GB');
				const matches = items.filter(item => {
					const night = /^N\d/i.test(item.id);
					const classification = type === 'all' || type === 'night' && night || type === 'day' && !night || type === '24h' && item.allDay;
					return classification && (item.id + ' ' + item.name + ' ' + item.location + ' ' + (item.operators || []).join(' ')).toLocaleLowerCase('en-GB').includes(query);
				}).sort((a, b) => {
					if (!query && recent.length) {
						const ai = recent.indexOf(a.id), bi = recent.indexOf(b.id);
						if (ai >= 0 || bi >= 0) return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
					}
					return a.id.localeCompare(b.id, undefined, { numeric: true });
				});
				if(reset){
     const outgoing=[...results.children];
     if(!reduceResults()&&outgoing.length){
      results.setAttribute('aria-busy','true');
      await Promise.all(outgoing.map((row,i)=>{row.getAnimations().forEach(a=>a.cancel());return row.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-8px)'}],{duration:180,delay:Math.min(i,5)*12,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});}));
     }
     if(revision!==resultRevision)return;
     results.replaceChildren();results.removeAttribute('aria-busy');
    }
				heading.textContent = query ? 'Matching routes' : recent.length ? 'Recent routes & discovery' : 'Explore routes';
				matches.slice(results.children.length, visibleLimit).forEach((item,index) => {
					const anchor = link('', config.scope + 'route/' + item.id.toLowerCase() + '/');
					anchor.dataset.night = String(/^N\d/i.test(item.id));
					const info = node('div');
					info.append(node('strong', item.location || item.name), node('small', (item.operators || []).join(' / ') || (/^N\d/i.test(item.id) ? 'Night bus' : item.allDay ? '24-hour service' : 'London bus route')));
					anchor.append(routeBadge(item.id), info, node('span', '↗'));
					results.append(anchor);
     if(!reduceResults())anchor.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,delay:Math.min(index,7)*35,easing:'cubic-bezier(.2,.65,.3,1)',fill:'backwards'});
				});
                status.classList.toggle('is-empty',!matches.length);
                status.replaceChildren();
                if(matches.length)status.textContent=`Showing ${Math.min(visibleLimit,matches.length)} of ${matches.length} routes`;
                else {const message=node('span','',{className:'dxp-empty-copy'});message.append(node('strong','No matching routes'),node('span','Try another route number, destination or operator.'));const clear=action('Clear search',()=>{input.value='';type='all';render();input.focus({preventScroll:true});},'dxp-empty-clear');status.append(uiIcon('search'),message,clear);}

				more.hidden=visibleLimit>=matches.length;more.textContent='Load more routes · '+Math.min(24,Math.max(0,matches.length-visibleLimit))+' more';
				controls.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.type === type)));
				document.body.dataset.dxpNight = String(type === 'night');
			}
			for (const [key, label] of [['all', 'All'], ['day', 'Day'], ['night', 'Night'], ['24h', '24h']]) {
				const button = action(label, () => { type = key; render(); });
				button.dataset.type = key;
				controls.append(button);
			}
			searchHost.after(controls, heading, results, status,more);
			input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(render, 150); });
			input.addEventListener('keydown', event => {
				if (event.key === 'ArrowDown') { event.preventDefault(); results.querySelector('a')?.focus(); }
				if (event.key === 'Escape' && input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
			});
			results.addEventListener('keydown', event => {
				const current = event.target.closest('a');
				if (!current) return;
				if (event.key === 'ArrowDown') { event.preventDefault(); current.nextElementSibling?.focus(); }
				if (event.key === 'ArrowUp') { event.preventDefault(); (current.previousElementSibling || input).focus(); }
			});
			render();
		}
	}
	if (!app) return;
 if(!app.dataset.dxpRouteAtmosphere){
  app.dataset.dxpRouteAtmosphere='true';
  let overviewFrame;
  const sizeOverview=()=>{overviewFrame=0;if(document.body.dataset.dxpScreen!=='overview')return;const hero=app.querySelector('.dxbus-hero'),stats=app.querySelector('.dxbus-stats'),notes=app.querySelector('.dxbus-stat-notes');if(!hero)return;const top=hero.getBoundingClientRect().top+scrollY;const trailing=(stats?.getBoundingClientRect().height||0)+(notes?.getBoundingClientRect().height||0)+42;const height=Math.max(120,innerHeight-top-trailing);const value=Math.round(height)+'px';if(hero.style.getPropertyValue('--dxp-overview-fit')!==value)hero.style.setProperty('--dxp-overview-fit',value);};
  const scheduleOverview=()=>{if(!overviewFrame)overviewFrame=requestAnimationFrame(sizeOverview);};
  new ResizeObserver(scheduleOverview).observe(app);addEventListener('resize',scheduleOverview);new MutationObserver(scheduleOverview).observe(document.body,{attributes:true,attributeFilter:['data-dxp-screen']});scheduleOverview();

  const heroImage=app.querySelector('.dxbus-hero__image img');
  if(heroImage){const backdrop=node('div','',{className:'dxp-route-photo-glow'});backdrop.setAttribute('aria-hidden','true');backdrop.style.backgroundImage='url('+JSON.stringify(secureURL(heroImage.currentSrc||heroImage.src).href)+')';document.body.prepend(backdrop);const paintBackdrop=()=>{if(heroImage.naturalWidth>2)backdrop.style.backgroundImage='url('+JSON.stringify(secureURL(heroImage.currentSrc||heroImage.src).href)+')';};heroImage.addEventListener('load',paintBackdrop);paintBackdrop();
   let scrollFrame;const parallax=()=>{scrollFrame=0;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.appMotion==='reduce';backdrop.style.transform='translate3d(0,'+(reduce?0:Math.min(scrollY*.045,70))+'px,0) scale(1.15)';};
   addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(parallax);},{passive:true});parallax();
  }
  const notice=node('aside','',{className:'dxp-christmas-notice'});notice.setAttribute('role','note');notice.append(uiIcon('info'),node('strong','Christmas Day · No bus service'),node('span','No London bus services run on 25 December.'));
  const syncHoliday=()=>{const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',month:'numeric',day:'numeric'}).formatToParts(new Date());const day=parts.find(p=>p.type==='day')?.value,month=parts.find(p=>p.type==='month')?.value;notice.hidden=!(Number(day)===25&&Number(month)===12);};
  app.querySelector('.dxbus-main')?.prepend(notice);syncHoliday();const holidayTimer=setInterval(syncHoliday,60000);addEventListener('pagehide',()=>clearInterval(holidayTimer),{once:true});document.addEventListener('visibilitychange',syncHoliday);
 }

 const toggle=app.querySelector('#dxb-advanced');
 if(toggle){const state=node('span','',{className:'dxp-switch-state'});toggle.parentElement.append(state);const updateState=()=>{state.textContent=toggle.checked?'On':'Off';toggle.setAttribute('aria-checked',String(toggle.checked));};toggle.addEventListener('change',updateState);updateState();}

	const context = node('div', '', { className: 'dxp-route-context' });
	const tabs = node('nav', '', { className: 'dxp-route-tabs' });
	tabs.setAttribute('aria-label', 'Current route sections');
	const oldLinks = [...app.querySelectorAll('.dxbus-sidebar [data-dxbus-nav]')];
	oldLinks.forEach(source => {
		const anchor = source.cloneNode(true);
		anchor.removeAttribute('id');
		anchor.querySelectorAll('svg,small').forEach(element => element.remove());
		anchor.removeAttribute('aria-controls');
		anchor.removeAttribute('aria-labelledby');
		anchor.removeAttribute('role');
		anchor.removeAttribute('aria-selected');
		anchor.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); source.click(); });
		tabs.append(anchor);
	});
	const controls = node('div', '', { className: 'dxp-route-actions' });
	context.append(tabs, controls);
	app.querySelector('.dxbus-main')?.prepend(context);
	new ResizeObserver(() => document.body.style.setProperty('--dxp-route-context-height', context.offsetHeight + 'px')).observe(context);
 function fitWorkspace() {
  const body=app.querySelector('#panel-line > .dxbus-card > .dxbus-card__body');
  body?.style.removeProperty('height');
 }

 window.addEventListener('resize', fitWorkspace);
 let signature = '';
	function update() {
		frame = 0;
		const visible = [...app.querySelectorAll('[data-dxbus-view]')].find(panel => !panel.hidden);
		const view = visible?.dataset.dxbusView || app.dataset.routeView || 'overview';
		document.body.dataset.dxpScreen = view;
  if (view === 'explorer') {
   const map = app.querySelector('#dxbus-explorer-map'), stops = app.querySelector('#dxb-line-stops');
   if (map?.hidden) map.hidden = false;
   if (stops?.hidden) stops.hidden = false;
  }
		document.body.dataset.dxpNight = String(app.dataset.serviceType === 'night' || /^n/i.test(app.dataset.route));
		tabs.querySelectorAll('[data-dxbus-nav]').forEach(anchor => {
			const active = anchor.dataset.dxbusNav === view;
			if (active) anchor.setAttribute('aria-current', 'page'); else anchor.removeAttribute('aria-current');
		});
		const actions = app.querySelector('.dxbus-topbar__actions');
		if (actions?.children.length) [...actions.children].filter(element => !element.matches('[data-dxbus-menu]')).forEach(element => controls.append(element));
		controls.querySelectorAll('[data-dxbus-switch],#dxb-share').forEach(button => {
   const label = button.matches('[data-dxbus-switch]') ? 'Change route' : 'Copy route link';
   if (button.textContent.trim() !== label) button.textContent = label;
  });
  controls.querySelectorAll('button,a').forEach(button=>{
   if(button.querySelector('svg'))return;
   const text=button.textContent.trim();
   const kind=button.matches('[data-dxbus-switch]')?'switch':button.id==='dxb-share'?'copy':text==='Collections'?'collections':/^(Save route|Saved)/.test(text)?'save':null;
   if(kind){button.prepend(uiIcon(kind));if(kind==='save')button.setAttribute('aria-pressed',String(text.startsWith('Saved')));}
  });
  app.querySelectorAll('.dxbus-route-badge').forEach(tile=>{const prefix=tile.textContent.trim().toUpperCase().match(/^(SL|BL|EL)/)?.[1];if(prefix&&tile.dataset.routePrefix!==prefix)tile.dataset.routePrefix=prefix;});
  app.querySelectorAll('.dxbus-hero__image img').forEach(image=>{const align=()=>{if(image.naturalWidth)image.classList.toggle('dxp-portrait-route-image',image.naturalHeight>image.naturalWidth);};if(image.complete)align();else if(!image.dataset.orientationBound){image.dataset.orientationBound='true';image.addEventListener('load',align);}});
  const toolbar = app.querySelector('.dxbus-explorer-toolbar');
		const badge = app.querySelector('#dxb-route-number')?.textContent.trim();
		const from=app.dataset.directionFrom,to=app.dataset.directionTo;
        const destination = from&&to?from+' → '+to:app.querySelector('[data-dxbus-route-title]')?.dataset.dxbusRouteTitle||app.querySelector('[data-dxbus-route-title]')?.textContent.trim();
		const nextSignature = badge + '|' + destination;
		if (toolbar && nextSignature !== signature) {
			signature = nextSignature;
			let summary = toolbar.querySelector('.dxp-route-summary');
			if (!summary) { summary = node('header', '', { className: 'dxp-route-summary' }); toolbar.prepend(summary); }
			const title=node('h1');if(from&&to){const arrow=node('span','',{className:'dxp-route-direction-arrow'});arrow.setAttribute('aria-hidden','true');arrow.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>';title.setAttribute('aria-label',from+' to '+to);title.append(node('span',from),arrow,node('span',to));}else title.textContent=destination||'Route information';summary.replaceChildren(routeBadge(badge || app.dataset.route?.toUpperCase() || '', 'strong'),title);
		}
		if (toolbar && !toolbar.querySelector('.dxp-route-sheet-controls')) {
			const sizes = node('div', '', { className: 'dxp-route-sheet-controls' });
			sizes.setAttribute('aria-label', 'Route panel size');
			for (const [key, label] of [['map', 'More map'], ['balanced', 'Balanced'], ['expanded', 'More stops']]) {
				const button = action(label, () => {
					document.body.dataset.dxpSheet = key;
					sizes.querySelectorAll('button').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
					window.dispatchEvent(new Event('resize'));
					announce(label + ' view selected');
				});
				button.setAttribute('aria-pressed', String(key === 'balanced'));
				sizes.append(button);
			}
			toolbar.append(sizes);
			let start;
			sizes.addEventListener('pointerdown', event => { start = event.clientY; });
			sizes.addEventListener('pointerup', event => {
				if (start === undefined || Math.abs(event.clientY - start) < 40) return;
				sizes.querySelectorAll('button')[event.clientY < start ? 2 : 0].click();
				start = undefined;
			});
		}
		const primaryMap = document.querySelector('.dxp-header [data-dxp-nav="map"]');
		const primaryStories = document.querySelector('.dxp-header [data-dxp-nav="stories"]');
		if (primaryMap) primaryMap.href = config.scope + 'route/' + encodeURIComponent(app.dataset.route || '') + '/?view=explorer';
		if (primaryStories) primaryStories.href = config.scope + 'route/' + encodeURIComponent(app.dataset.route || '') + '/?view=stories';
		fitWorkspace();
	}
	new MutationObserver(mutations => {
		if (mutations.every(change => change.type === 'attributes' && !['hidden','data-service-type','data-direction-from','data-direction-to','data-selected-direction'].includes(change.attributeName))) return;
		if (!frame) frame = requestAnimationFrame(update);
	}).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-service-type','data-direction-from','data-direction-to','data-selected-direction'] });
 app.addEventListener('click', event => {
  if (!event.target.closest('[data-dxbus-switch]')) return;
  event.preventDefault(); event.stopImmediatePropagation();
  const picker = dialog('Change route', 'dxp-route-picker');
  const search = node('input', '', {type:'search', placeholder:'Search route or destination', maxLength:80});
  search.setAttribute('aria-label','Search route or destination');
  const results = node('div','',{className:'dxp-route-picker-results'});
  const status = node('p'); status.setAttribute('role','status');
  let limit=24,revision=0,searchTimer;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.appMotion==='reduce';
  const more=action('Load more routes',async()=>{const first=results.children.length;limit+=24;await render(false);results.children[first]?.focus({preventScroll:true});},'dxp-picker-more');
  const render = async(reset=true) => {
   const token=++revision;
   if(reset)limit=24;
   const query = search.value.trim().toLocaleLowerCase('en-GB');
   const matches = items.filter(item => (item.id+' '+item.name+' '+item.location).toLocaleLowerCase('en-GB').includes(query)).sort((a,b)=>Number(b.id.toLowerCase()===query)-Number(a.id.toLowerCase()===query)||a.id.localeCompare(b.id,undefined,{numeric:true}));
   if(reset){
    picker.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});
    const old=[...results.children];
    if(!reduced()&&old.length)await Promise.all(old.map((row,i)=>{row.getAnimations().forEach(a=>a.cancel());return row.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-6px)'}],{duration:160,delay:Math.min(i,4)*12,fill:'forwards',easing:'ease-in'}).finished.catch(()=>{});}));
    if(token!==revision||!picker.isConnected)return;
    results.replaceChildren();
   }
   matches.slice(results.children.length,limit).forEach((item,index)=>{const row=link('',config.scope+'route/'+item.id.toLowerCase()+'/');row.dataset.night=String(/^N\d/i.test(item.id));const info=node('div');info.append(node('strong',item.location||item.name),node('small',(item.operators||[]).join(' / ')||'London bus route'));row.append(routeBadge(item.id),info,node('span','↗'));results.append(row);if(!reduced())row.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:350,delay:Math.min(index,6)*30,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});});
   status.textContent = matches.length ? 'Showing '+Math.min(limit,matches.length)+' of '+matches.length+' routes' : 'No matching routes.';
   more.hidden=limit>=matches.length;
  };
  search.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>render(),120);});
  search.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();results.querySelector('a')?.focus();}});
  const header=node('header','',{className:'dxp-picker-head'}),searchBox=node('div','',{className:'dxp-picker-search'});
  searchBox.append(uiIcon('search'),search);header.append(picker.querySelector('h2'),picker.querySelector('.dxp-close'),searchBox);
  picker.append(header,results,status,more);render();search.focus();
 }, true);
	app.addEventListener('click', event => {
		const mode = event.target.closest('[data-dxbus-explorer-mode]');
  if (mode) {
   document.body.dataset.dxpSheet = mode.dataset.dxbusExplorerMode === 'list' ? 'expanded' : 'map';
   requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }
  const stop = event.target.closest('.dxbus-stop-select');
		if (stop) {
			app.querySelectorAll('.is-dxp-selected').forEach(element => element.classList.remove('is-dxp-selected'));
			stop.closest('li')?.classList.add('is-dxp-selected');
		}
		const anchor = event.target.closest('a[href]');
		if (anchor && !event.metaKey && !event.ctrlKey && anchor.closest('[data-dxbus-view="stories"], [data-dxbus-view="updates"]')) {
			const url = secureURL(anchor.href);
			if (url.origin === location.origin && !url.pathname.startsWith('/app/') && !url.hash && !url.search) {
				event.preventDefault();
				articleDetail({ url: url.href }, anchor.textContent.trim() || 'From the bus diary', 'main article, #main article');
			}
		}
	});
	update();
}
