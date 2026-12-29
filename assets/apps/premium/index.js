import './style.scss';
import { node, action, link, dialog, announce } from './shared/ui';
import { fitness } from './fitness/workspace';
import { transit } from './transit/workspace';
const contextNode = document.querySelector('#dx-app-context') || document.querySelector('#dx-app-root');
if (document.body.classList.contains('dx-app-premium')) {
	let started = false;
	function start(context) {
		if (started || !context?.items || !context?.store) return;
		started = true;
		const { config } = context;
		const isFitness = config.slug === 'fitness';
		if (!document.querySelector('.dxp-header')) {
			const header = node('header', '', { className: 'dxp-header' });
			const brand = link('', config.scope, 'dxp-wordmark');
			brand.append(node('b', 'dx.'), node('span', isFitness ? 'Fitness' : 'Transit'));
			const nav = node('nav', '', { className: 'dxp-navigation' });
			nav.setAttribute('aria-label', config.name + ' primary');
			const paths = isFitness ? [['overview', 'Overview', ''], ['league', 'League', 'workspace/#view=league'], ['map', 'Explore', 'workspace/#view=map'], ['compare', 'Compare', 'workspace/#view=compare']] : [['routes', 'Routes', ''], ['map', 'Map', '?pane=map'], ['saved', 'Saved', 'saved/'], ['stories', 'Stories', '?pane=stories']];
			paths.forEach(([key, label, suffix]) => { const anchor = link(label, config.scope + suffix); anchor.dataset.dxpNav = key; nav.append(anchor); });
			const more = action('More', () => {}); more.dataset.dxpMore = ''; more.setAttribute('aria-haspopup', 'dialog'); nav.append(more);
			header.append(brand, nav, link('Settings', config.scope + 'settings/', 'dxp-settings'));
			document.body.prepend(header);
		}

		function current() {
			const path = location.pathname;
			let active = 'overview';
			if (isFitness) {
				const view = document.querySelector('#dxgym-app')?.dataset.currentView || new URLSearchParams(location.hash.slice(1)).get('view');
				active = path.includes('/workspace/') ? (view === 'league' ? 'league' : view === 'compare' ? 'compare' : ['map', 'explorer'].includes(view) ? 'map' : 'more') : /\/(saved|settings|nearby|updates)\/?$/.test(path) ? 'more' : 'overview';
			} else {
				const view = [...document.querySelectorAll('[data-dxbus-view]')].find(element => !element.hidden)?.dataset.dxbusView || new URLSearchParams(location.search).get('view');
				active = ['map','stories'].includes(new URLSearchParams(location.search).get('pane'))?new URLSearchParams(location.search).get('pane'):path.includes('/saved/') ? 'saved' : path.includes('/route/') ? view === 'explorer' ? 'map' : ['stories', 'gallery'].includes(view) ? 'stories' : 'routes' : /\/(settings|nearby|updates)\/?$/.test(path) ? 'more' : 'routes';
			}
			document.querySelectorAll('[data-dxp-nav]').forEach(anchor => {
				if (anchor.dataset.dxpNav === active) anchor.setAttribute('aria-current', 'page'); else anchor.removeAttribute('aria-current');
			});
			document.querySelector('[data-dxp-more]')?.setAttribute('aria-current', active === 'more' ? 'page' : 'false');
		}
		document.querySelector('[data-dxp-more]')?.addEventListener('click', () => {
			const modal = dialog('More from ' + config.name);
			const links = node('nav', '', { className: 'dxp-more-links' });
			links.setAttribute('aria-label', 'All application features');
			const entries = isFitness ? [
				['Dashboard overview', 'workspace/#view=overview'], ['Gym Explorer', 'workspace/#view=explorer'], ['Find my gym', 'workspace/#view=finder'], ['Map view', 'workspace/#view=map'], ['Reviews', 'workspace/#view=reviews'], ['Insights', 'workspace/#view=insights'], ['Saved gyms', 'saved/'], ['Nearby gyms', 'nearby/'], ['Settings', 'settings/'], ['What’s new', 'updates/'],
			] : [
				['All routes', ''], ['Nearby stops', 'nearby/'], ['Saved routes & collections', 'saved/'], ['Settings', 'settings/'], ['What’s new', 'updates/'],
			];
			if (!isFitness) {
				const route = document.querySelector('.dxbus-app')?.dataset.route;
				if (route) [...document.querySelectorAll('.dxbus-sidebar [data-dxbus-nav]')].forEach(anchor => entries.push([anchor.querySelector('span')?.textContent.trim() || anchor.textContent.trim(), 'route/' + route + '/?view=' + anchor.dataset.dxbusNav, anchor.dataset.dxbusNav==='pinned' ? Number(anchor.querySelector('[data-dxbus-pinned-count]')?.textContent)||0 : undefined]));
			}
			entries.forEach(([label, suffix, count]) => {const anchor=link(label,config.scope+suffix);if(count!==undefined){const badge=node('small',String(count),{className:'dxp-pinned-count'});badge.dataset.dxbusPinnedCount='';anchor.append(badge);}links.append(anchor);});
			const website = link('Take me back to the website ↗', new URL(config.website, config.publicOrigin).href);
   website.className = 'dxp-website-exit';
   website.dataset.appWebsite = '';
   website.target = '_blank';
   website.rel = 'noopener';
   links.append(website, link('Privacy & accessibility ↗', config.privacy));
   const command = document.querySelector('#dx-command-open');
   if (command) links.append(action('Search the website', () => { modal.close(); setTimeout(() => command.click(), 0); }));
   modal.append(links);
		});
		document.querySelector('.dxp-header')?.addEventListener('click', event => {
			const anchor = event.target.closest('a[data-dxp-nav]');
			if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey) return;
			if (isFitness && document.querySelector('#dxgym-app') && ['league', 'map', 'compare'].includes(anchor.dataset.dxpNav)) {
				const target = document.querySelector('#dxgym-app .dxgym-sidebar [data-gym-view="' + anchor.dataset.dxpNav + '"]');
				if (target) { event.preventDefault(); target.click(); }
			} else if (!isFitness && document.querySelector('.dxbus-app') && ['map', 'stories'].includes(anchor.dataset.dxpNav)) {
				const target = document.querySelector('.dxbus-sidebar [data-dxbus-nav="' + (anchor.dataset.dxpNav === 'map' ? 'explorer' : 'stories') + '"]');
				if (target) { event.preventDefault(); target.click(); }
			}
		});
		if (isFitness) fitness(context); else {
			const root = document.querySelector('#dx-app-root');
			if (root && location.pathname === new URL(config.scope).pathname && !root.querySelector('input[type=search]')) {
				const ready = new MutationObserver(() => { if (root.querySelector('input[type=search]')) { ready.disconnect(); transit(context); } });
				ready.observe(root, { childList: true, subtree: true });
			} else transit(context);
		}
		const target = document.querySelector('#dxgym-content, .dxbus-app');
		if (target) new MutationObserver(current).observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
		window.addEventListener('hashchange', current);
		window.addEventListener('popstate', current);
		document.addEventListener('keydown', event => {
			if ((event.metaKey || event.ctrlKey) && event.key === '/' && !document.querySelector('dialog[open]')) {
				event.preventDefault();
				document.querySelector('input[type="search"]')?.focus();
				announce('Search focused');
			}
		});
		current();
	}
	document.addEventListener('dx:app-data', event => start(event.detail), { once: true });
	if (contextNode?.dxpData) start(contextNode.dxpData);
}
