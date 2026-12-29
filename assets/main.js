import './home-section-scroll';
import './site-december-polish';
const loadJourneyComponents = () => {
 if (document.querySelector("[data-dx-journey]")) import("./journey-engine");
 if (document.querySelector("[data-dxj-editor]")) import("./journey-engine-admin");
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", loadJourneyComponents, {once:true}); else loadJourneyComponents();
import "./editorial-refinements";
import "./dx-pulse";
import "regenerator-runtime/runtime.js";
import "./main.scss";
import Collapse from "bootstrap/js/src/collapse";
import Modal from "bootstrap/js/src/modal";
import Popover from "bootstrap/js/src/popover";
import "bootstrap/js/src/dropdown";
import "bootstrap/js/src/tab";

function dxOnPageReady(callback) {
	const run = () => Promise.resolve(window.dxPageReady).then(callback);
	if (document.readyState === "loading")
		document.addEventListener("DOMContentLoaded", run, { once: true });
	else run();
}

// DX_CONSOLIDATED_FRONTEND_BEGIN
if (document.body && !document.body.classList.contains("wp-admin")) {
// DX_EARLY_SCRIPT_BEGIN:legal-views
/** Legal presentation preference; never changes consent or policy content. */
(() => {
	if (document.body && !document.querySelector('[data-legal-views]')) return;
	if (document.documentElement.dataset.dxLegalReady) return;
	document.documentElement.dataset.dxLegalReady = 'true';
	const key = 'dx.legal.view';
	let current = 'immersive';
	try { if (localStorage.getItem(key) === 'plain') current = 'plain'; } catch (_) {}
	document.documentElement.dataset.legalView = current;
	const start = () => {
		const toolbar = document.querySelector('[data-legal-views]');
		if (!toolbar) return;
		const buttons = [...toolbar.querySelectorAll('[data-legal-choice]')];
		const status = toolbar.querySelector('[data-legal-status]');
		const render = () => {
			document.documentElement.dataset.legalView = current;
			buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.legalChoice === current)));
			if (status) status.textContent = current === 'plain' ? 'Plain text view · Light background' : 'Immersive view · Soft background glow';
		};
		buttons.forEach(button => button.addEventListener('click', () => {
			current = button.dataset.legalChoice === 'plain' ? 'plain' : 'immersive';
			try { localStorage.setItem(key, current); } catch (_) {}
			render();
		}));
		render();
		toolbar.hidden = false;
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
	else start();
})();
// DX_EARLY_SCRIPT_END:legal-views
// DX_EARLY_SCRIPT_BEGIN:adaptive-home
/* Runs after homepage content, before existing DOM-ready animation setup. */
(() => {
	'use strict';
	const selector = document.querySelector('[data-home-paths]');
	const parent = selector?.parentElement;
	if (!parent || parent.dataset.homeJourneyReady) return;
	parent.dataset.homeJourneyReady = 'true';
	const STORAGE_KEY = 'dx.home.journey.explicit.v2';
	const labels = { client: 'I need a website', hiring: 'I\u2019m hiring', exploring: 'Just exploring', fitness: 'Fitness & coaching' };
	// Configure personalised priorities only. Capture the original DOM below.
	const priorities = {
		client: ['services', 'projects', 'pricing', 'about', 'contact', 'personal', 'buses', 'fitness', 'n118'],
		hiring: ['about', 'projects', 'services', 'contact', 'pricing', 'personal', 'fitness', 'n118', 'buses'],
		exploring: ['about', 'personal', 'buses', 'fitness', 'n118', 'projects', 'services', 'pricing', 'contact'],
		fitness: ['fitness', 'n118', 'personal', 'about', 'buses', 'projects', 'services', 'pricing', 'contact'],
	};
	const valid = value => Object.prototype.hasOwnProperty.call(labels, value);
	const readSaved = () => {
		try { const value = localStorage.getItem(STORAGE_KEY); return valid(value) ? value : null; }
		catch (_) { return null; }
	};
	const store = value => {
		try { if (value) localStorage.setItem(STORAGE_KEY, value); else localStorage.removeItem(STORAGE_KEY); }
		catch (_) { /* Blocked storage does not prevent personalisation. */ }
	};
	const fromURL = () => {
		const value = new URL(location.href).searchParams.get('journey');
		return valid(value) ? value : null;
	};
	const identify = node => {
		if (node.matches('.portfolio')) return 'projects';
		if (node.matches('.what-i-do')) return 'services';
		if (node.matches('.pricing')) return 'pricing';
		if (node.matches('.start-something')) return 'contact';
		if (node.matches('.dx-fitness-pair')) return 'fitness';
		if (node.matches('.dx-fitness-promo')) return 'fitness';
		if (node.matches('.dx-n118-teaser')) return 'n118';
		if (node.matches('.text-image.right')) return 'personal';
		if (node.matches('.text-image') && node.querySelector('a[href*="/buses/"]')) return 'buses';
		if (node.matches('.text-image')) return 'about';
		return node.dataset.dxSection || 'additional';
	};
	// Whitespace/comments are preserved too. The small identity divider travels
	// with the following personal section, without changing either one's wrapper.
	const originalNodes = Array.from(parent.childNodes);
	const selectorIndex = originalNodes.indexOf(selector);
	const script = document.currentScript;
	const boundaryIndex = originalNodes.indexOf(script);
	const end = boundaryIndex > selectorIndex ? boundaryIndex : originalNodes.length;
	const groups = [];
	let pending = [];
	for (let index = selectorIndex + 1; index < end; index += 1) {
		const node = originalNodes[index];
		if (node.nodeType === 1 && node.matches("[data-home-journey-hero]")) continue;
		pending.push(node);
		if (node.nodeType !== 1 || node.matches('script,style,.identity-scale')) continue;
		const key = identify(node);
		node.dataset.dxSection = key;
		groups.push({ key, element: node, nodes: pending, index: groups.length,
			// Retain the existing ticker reference if a layout controller relocates it.
			companions: node.matches('.text-image.right') ? [...node.querySelectorAll('.footline-ticker')] : [],
		});
		pending = [];
	}
	const trailing = pending;
	if (!groups.length) return;
	const boundary = script?.parentElement === parent ? script : null;
	const choices = Array.from(selector.querySelectorAll('[data-home-journey]'));
	const switcher = selector.querySelector('[data-home-switcher]');
	const status = selector.querySelector('[data-home-journey-status]');
	const currentLabel = selector.querySelector('[data-home-current]');
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	// Divider copy belongs to the captured original experience, too. Only an
	// active journey changes it, and reset restores the actual CMS wording.
	const dividerLabels = [...parent.querySelectorAll('.identity-scale__label')].map(node => ({ node, original: node.textContent }));
	let scrollFrame = 0;
	let current = null;
	let selectionConfirmed = false;
	let transition = [];
	const journeyHero = parent.querySelector('[data-home-journey-hero]');
	let gateFooter = document.querySelector('#footer, footer.site-footer');
	const gateState = new Map();
	let heroAnimations = [];
	const cancelHeroAnimations = () => { heroAnimations.forEach(animation => animation.cancel()); heroAnimations = []; };
	let heroGhost;
	let heroKey = '';
	let gateFrame = 0;
	const measureGate = () => {
		gateFrame = 0;
		if (current) return;
		const bottom = selector.getBoundingClientRect().bottom - parent.getBoundingClientRect().top;
		parent.style.setProperty('--dx-journey-gate-height', `${Math.ceil(bottom)}px`);
	};
	const clampJourneyScroll = () => {
		if (current || selectionConfirmed || document.documentElement.classList.contains('dx-home-scrolling')) return;
		const limit = Math.max(0, scrollY + selector.getBoundingClientRect().bottom - innerHeight);
		if (scrollY > limit + 1) window.scrollTo({ top: limit, behavior: 'instant' });
	};
	window.addEventListener('scroll', clampJourneyScroll, { passive: true });
	const updateJourneyPresentation = () => {
		const gated = !current && !selectionConfirmed;
		gateFooter ||= document.querySelector('#footer, footer.site-footer');
		gateState.forEach((original, element) => { element.inert = original; });
		parent.toggleAttribute('data-home-selection-required', gated);
		groups.forEach(group => {
			const element = group.element.closest('.dx-fitness-pair') || group.element;
			if (!gateState.has(element)) gateState.set(element, element.inert);
			element.inert = gated || gateState.get(element);
		});
		if (gateFooter) { gateFooter.toggleAttribute('data-home-gated-footer', gated); gateFooter.inert = gated; }
		if (gated) measureGate();
		if (!journeyHero) return;
		journeyHero.hidden = !current;
		if (heroKey === current) return;
		const previousScene = [...journeyHero.querySelectorAll('[data-journey-hero-scene]')].find(scene => !scene.hidden);
		heroGhost?.remove();
		if (previousScene && !gated && !reducedMotion.matches) {
			const ghost = previousScene.cloneNode(true);
			ghost.style.setProperty('--journey-background', getComputedStyle(previousScene).getPropertyValue('--journey-background'));
			ghost.removeAttribute('data-journey-hero-scene');
			ghost.setAttribute('aria-hidden', 'true');
			ghost.inert = true;
			Object.assign(ghost.style, {position:'absolute',inset:'0',width:'100%',zIndex:'3',pointerEvents:'none'});
			journeyHero.append(ghost);
			heroGhost = ghost;
			ghost.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'}).finished.then(() => ghost.remove(), () => ghost.remove());
		}
		heroKey = current;
		cancelHeroAnimations();
		journeyHero.querySelectorAll('[data-journey-hero-scene]').forEach(scene => {
			const selected = scene.dataset.journeyHeroScene === current;
			scene.hidden = !selected;
			if (selected) {
				const art = scene.querySelector('[data-journey-hero-image]');
				if (art && !art.style.backgroundImage) art.style.backgroundImage = `url(${JSON.stringify(art.dataset.journeyHeroImage)})`;
				if (!reducedMotion.matches) {
					const enter = (element, frames, duration, delay = 0) => {
						if (!element) return;
						heroAnimations.push(element.animate(frames, { duration, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
					};
					// Fade the complete scene, including its gradient background and overlay.
					enter(scene, [{ opacity: 0 }, { opacity: 1 }], 850);
					enter(art, [{ opacity: 0, transform: 'translateX(36px) scale(1.035)' }, { opacity: getComputedStyle(art).opacity, transform: 'translateX(0) scale(1)' }], 1100, 60);
					const copy = scene.querySelector('.dx-journey-hero__copy');
					const parts = [...copy.children].flatMap(element => element.matches('.dx-journey-hero__actions') ? [...element.children] : [element]);
					parts.forEach((element, index) => enter(element, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'translateY(0)' }], 700, 140 + index * 100));
				}
			}
		});
	};
	addEventListener('resize', () => { if (!current && !gateFrame) gateFrame = requestAnimationFrame(measureGate); }, {passive:true});
	document.addEventListener('DOMContentLoaded', updateJourneyPresentation, {once:true});
	document.fonts?.ready.then(() => { if (!current) measureGate(); });
	const gateObserver = 'ResizeObserver' in window ? new ResizeObserver(() => { if (!current) measureGate(); }) : null;
	gateObserver?.observe(selector);
	addEventListener('pagehide', () => { gateObserver?.disconnect(); cancelHeroAnimations(); heroGhost?.remove(); if (gateFrame) cancelAnimationFrame(gateFrame); }, {once:true});
	reducedMotion.addEventListener('change', () => { cancelHeroAnimations(); heroGhost?.remove(); });
	const effectiveGroups = () => {
		// The existing theme later wraps Fitness + its N118 teaser in one shared
		// sticky-portrait scene. Resolve that live animation wrapper at the moment
		// of a change: extracting the captured sections would orphan its portrait.
		const liveGroups = groups.map(group => {
			const companions = group.companions.filter(node => node.parentElement === parent);
			return companions.length ? { ...group, nodes: [...group.nodes, ...companions] } : group;
		});
		const fitness = liveGroups.find(group => group.key === 'fitness');
		const pair = fitness?.element.closest('.dx-fitness-pair');
		if (!pair || pair.parentElement !== parent) return liveGroups;
		const members = liveGroups.filter(group => pair.contains(group.element));
		const primary = members[0];
		const merged = {
			key: 'fitness', element: pair, index: primary.index,
			nodes: members.flatMap(group => group.nodes.map(node =>
				node === group.element ? (group === primary ? pair : null) : node,
			)).filter(Boolean),
		};
		return liveGroups.flatMap(group => group === primary ? [merged] : members.includes(group) ? [] : [group]);
	};
	const anchorBeforeMove = activeGroups => {
		const atTop = document.elementFromPoint?.(innerWidth / 2, Math.min(160, innerHeight / 3));
		return activeGroups.find(group => group.element.contains(atTop)) || activeGroups.find(group => {
			const rect = group.element.getBoundingClientRect();
			return rect.top < innerHeight && rect.bottom > 160;
		});
	};
	const nextJourneySection = () => {
		const elements = new Set(effectiveGroups().map(group => group.element));
		return [...parent.children].find(node => elements.has(node));
	};
	journeyHero?.addEventListener('click', event => {
		const link = event.target.closest('[data-journey-next]');
		if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
		const target = nextJourneySection();
		if (!target) return;
		event.preventDefault();
		event.stopPropagation();
		const header = document.querySelector('#header')?.getBoundingClientRect();
		const offset = header && header.height < innerHeight / 2 ? Math.max(0, header.bottom) : 0;
		const focus = target.querySelector('h1,h2,h3') || target;
		if (!focus.hasAttribute('tabindex')) focus.setAttribute('tabindex', '-1');
		focus.focus({ preventScroll: true });
		if (document.documentElement.classList.contains('dx-home-scrolling')) window.dispatchEvent(new CustomEvent('dx:homegotosection', { detail: { scene: target } }));
		else window.scrollTo({ top: Math.max(0, scrollY + target.getBoundingClientRect().top - offset - 24), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
	}, true);
	const sync = () => {
		updateJourneyPresentation();
		if (journeyHero) journeyHero.dataset.navTitle = current ? labels[current] : '';
		const nextSection = nextJourneySection();
		if (nextSection && journeyHero) {
			if (!nextSection.id) nextSection.id = `dx-journey-section-${nextSection.dataset.dxSection || 'next'}`;
			journeyHero.querySelectorAll('[data-journey-next]').forEach(link => link.setAttribute('href', `#${nextSection.id}`));
		}
		if (current) parent.dataset.homeJourney = current;
		else delete parent.dataset.homeJourney;
		dividerLabels.forEach(({ node, original }, index) => {
			const text = current && index < 2 ? ['Your Experience', 'Explore More'][index] : original;
			if (node.textContent !== text) node.textContent = text;
		});
		choices.forEach(choice => {
			if (choice.dataset.homeJourney === current) choice.setAttribute('aria-current', 'true');
			else choice.removeAttribute('aria-current');
		});
		if (currentLabel) currentLabel.textContent = current ? labels[current] : 'Original homepage';
	};
	const apply = (value, { initial = false, save = false, updateURL = false, announce = true, navigate = false } = {}) => {
		const next = valid(value) ? value : null;
		if (next) selectionConfirmed = true;
		if (next !== current) {
			const activeGroups = effectiveGroups();
			const anchor = !initial && !navigate ? anchorBeforeMove(activeGroups) : null;
			const anchorTop = anchor?.element.getBoundingClientRect().top;
			const before = new Map(activeGroups.map(group => [group.element, group.element.getBoundingClientRect().top]));
			const rank = key => priorities[next]?.includes(key) ? priorities[next].indexOf(key) : Number.MAX_SAFE_INTEGER;
			const ordered = next ? [...activeGroups].sort((a, b) => rank(a.key) - rank(b.key) || a.index - b.index) : activeGroups;
			transition.forEach(animation => animation.cancel());
			transition = [];
			// The state-preserving move API keeps embedded media alive where supported.
			const move = node => typeof parent.moveBefore === 'function' ? parent.moveBefore(node, boundary) : parent.insertBefore(node, boundary);
			ordered.forEach(group => group.nodes.forEach(move));
			trailing.forEach(move);
			current = next;
			if (anchor && typeof anchorTop === 'number') {
				const distance = anchor.element.getBoundingClientRect().top - anchorTop;
				if (Math.abs(distance) > 1) window.scrollTo({ top: Math.max(0, scrollY + distance), behavior: 'instant' });
			}
			if (!initial && !reducedMotion.matches) {
				let visibleIndex = 0;
				ordered.forEach(group => {
					const rect = group.element.getBoundingClientRect();
					if (rect.bottom <= 0 || rect.top >= innerHeight || !group.element.animate) return;
					const delta = Math.max(-28, Math.min(28, (before.get(group.element) ?? rect.top) - rect.top));
					transition.push(group.element.animate(
						[{ opacity: .78, translate: `0 ${Math.abs(delta) > 3 ? delta : 16}px` }, { opacity: 1, translate: '0 0' }],
						{ duration: 600, delay: Math.min(visibleIndex++, 3) * 35, easing: 'cubic-bezier(.22,1,.36,1)' },
					));
				});
			}
			if (!initial) {
				// Remeasure existing controllers without recreating listeners/media
				// or resetting any entrance-state classes.
				window.dispatchEvent(new Event('resize'));
				window.dispatchEvent(new CustomEvent('dx:journeychange', { detail: { journey: current } }));
			}
		}
		sync();
		if (scrollFrame) { cancelAnimationFrame(scrollFrame); scrollFrame = 0; }
		if (navigate && current && !initial) {
			const selectedJourney = current;
			scrollFrame = requestAnimationFrame(() => {
				scrollFrame = 0;
				if (current !== selectedJourney) return;
				// Read the actual reordered DOM, including the runtime fitness pair.
				const elements = new Set(effectiveGroups().map(group => group.element));
				const target = journeyHero && !journeyHero.hidden ? journeyHero : [...parent.children].find(node => elements.has(node));
				if (!target) return;
				const header = document.querySelector('#header')?.getBoundingClientRect();
				const offset = header && header.height < innerHeight / 2 ? Math.max(0, header.bottom) : 0;
				if (document.documentElement.classList.contains('dx-home-scrolling')) window.dispatchEvent(new CustomEvent('dx:homegotosection', { detail: { scene: target } }));
		else window.scrollTo({ top: Math.max(0, scrollY + target.getBoundingClientRect().top - offset - 24), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
			});
		}
		if (save) store(current);
		if (updateURL) {
			const url = new URL(location.href);
			if (current) url.searchParams.set('journey', current);
			else url.searchParams.delete('journey');
			url.searchParams.delete('focus'); // Superseded promotional chooser.
			const state = { ...(history.state || {}), dxHomeJourney: current };
			if (url.href !== location.href) history.pushState(state, '', url);
			else history.replaceState(state, '', url);
		}
		if (status && announce && !initial) status.textContent = current ? `${labels[current]}. Homepage sections prioritised; all content is still available.` : 'Original homepage restored. No journey selected.';
	};
	// Invalid URLs fall through to saved preference. With neither, not a single
	// node is moved and no animation or scrolling is introduced on initial load.
	const initial = fromURL() || readSaved();
	apply(initial, { initial: true, save: Boolean(initial), announce: false });
	history.replaceState({ ...(history.state || {}), dxHomeJourney: current }, '', location.href);
	const options = switcher?.querySelector('.dx-home-journey-switcher__options');
	let switcherExpanded = Boolean(switcher?.open);
	let switcherAnimation;
	const setSwitcherOpen = opening => {
		if (!switcher || switcherExpanded === opening) return;
		switcherExpanded = opening;
		const opacity = options && switcher.open ? getComputedStyle(options).opacity : '0';
		const transform = options && switcher.open ? getComputedStyle(options).transform : 'translateY(8px)';
		switcherAnimation?.cancel();
		if (options) options.inert = !opening;
		if (!options || reducedMotion.matches || !options.animate) {
			switcher.open = opening;
			return;
		}
		switcher.open = true;
		const animation = options.animate([
			{ opacity, transform },
			{ opacity: opening ? 1 : 0, transform: opening ? 'translateY(0)' : 'translateY(8px)' },
		], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
		switcherAnimation = animation;
		animation.finished.then(() => {
			if (switcherAnimation !== animation) return;
			switcher.open = opening;
			animation.cancel();
			switcherAnimation = null;
		}, () => {});
	};
	const handleSelection = event => {
		// The selected journey also lives on the containing section; only links are controls.
		const choice = event.target.closest('a[data-home-journey]');
		const reset = event.target.closest('[data-home-original]');
		if ((!choice && !reset) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
		event.preventDefault();
		selectionConfirmed = true;
		apply(reset ? null : choice.dataset.homeJourney, { save: true, updateURL: true, navigate: Boolean(choice) });
		if (switcher?.contains(event.target)) {
			setSwitcherOpen(false);
			switcher.querySelector('summary').focus({ preventScroll: true });
		}
	};
	selector.addEventListener('click', handleSelection);
	window.addEventListener('popstate', event => {
		const direct = fromURL();
		const hasState = event.state && Object.prototype.hasOwnProperty.call(event.state, 'dxHomeJourney');
		apply(direct || (hasState ? event.state.dxHomeJourney : readSaved()), { save: true });
	});
	window.addEventListener('pagehide', () => { transition.forEach(animation => animation.cancel()); if (scrollFrame) cancelAnimationFrame(scrollFrame); });
	if (switcher) {
		// Keep the fixed switcher outside section isolation/transform contexts.
		// This moves the existing control only; homepage content is unchanged.
		document.body.append(switcher);
		switcher.addEventListener('click', handleSelection);
		switcher.querySelector('summary').addEventListener('click', event => {
			event.preventDefault();
			setSwitcherOpen(!switcherExpanded);
		});
		switcher.hidden = false;
		const updateVisibility = () => {
			const bounds = switcher.getBoundingClientRect();
			const footer = document.querySelector('footer.site-footer, #footer, footer[role="contentinfo"]');
			const footerBounds = footer?.getBoundingClientRect();
			const overlapsFooter = Boolean(footerBounds && footerBounds.top <= bounds.bottom + 16 && footerBounds.bottom >= bounds.top - 16);
			const fixedScene = document.querySelector('.is-home-scene-active');
			const visible = document.documentElement.classList.contains('dx-home-scrolling')
				? Boolean(current && fixedScene && fixedScene !== selector && fixedScene !== parent.firstElementChild && !fixedScene.matches('footer'))
				: selector.getBoundingClientRect().bottom < 100 && !overlapsFooter;
			switcher.dataset.visible = String(visible);
			switcher.inert = !visible;
			if (!visible) setSwitcherOpen(false);
		};
		let scheduled = false;
		const schedule = () => {
			if (scheduled) return;
			scheduled = true;
			requestAnimationFrame(() => { scheduled = false; updateVisibility(); });
		};
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
		window.addEventListener('dx:journeychange', schedule);
		document.addEventListener('DOMContentLoaded', schedule, { once: true });
		window.addEventListener('load', schedule, { once: true });
		switcher.addEventListener('toggle', schedule);
		switcher.addEventListener('keydown', event => {
			if (event.key === 'Escape') { setSwitcherOpen(false); switcher.querySelector('summary').focus({ preventScroll: true }); }
		});
		document.addEventListener('click', event => { if (!switcher.contains(event.target)) setSwitcherOpen(false); });
		updateVisibility();
	}
})();
// DX_EARLY_SCRIPT_END:adaptive-home
// Consolidated bus-evening: private helpers retain their original scope.
const { dxBusHistoryPeriods, dxBusAppendHistory, dxBusServiceWarning, dxBusAnimateMapTooltip } = (() => {
/** Scoped bus dashboard helpers; content continues to come from the route profile. */
function dxBusHistoryPeriods(history = {}) {
	const periods = Array.isArray(history.periods) ? history.periods.filter(period => period && (period.start || period.end)) : [];
	if (periods.length) return periods.map(period => ({ start: String(period.start || ''), end: String(period.end || '') }));
	return history.start || history.end ? [{ start: String(history.start || ''), end: String(history.end || '') }] : [];
}

function displayDate(value) {
	const raw = String(value || '').trim();
	if (!/^\d{1,2}\s+[A-Za-z]+\s+\d{4}$/.test(raw)) return raw;
	const date = new Date(raw + ' 12:00:00 GMT');
	return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: '2-digit', month: '2-digit', year: 'numeric' }).format(date) : raw;
}

function dxBusAppendHistory(host, history = {}) {
	const periods = dxBusHistoryPeriods(history);
	periods.forEach(period => {
		const line = document.createElement('span');
		line.className = 'dxbus-route-tenure__period';
		line.textContent = period.start && period.end ? `${displayDate(period.start)} – ${displayDate(period.end)}` : period.start ? `Introduced ${displayDate(period.start)}` : `RAN UNTIL ${displayDate(period.end)}`;
		host.append(line);
	});
	if (!periods.length) {
		const fallback = document.createElement('span');
		fallback.className = 'dxbus-route-tenure__period';
		fallback.textContent = history.tenure ? `In Service · ${history.tenure}` : 'Former Route · Operating dates not confirmed';
		host.append(fallback);
	}
	return periods;
}

function dxBusServiceWarning(hero, profile = {}) {
	if (!hero) return;
	const notes = [...new Set((Array.isArray(profile.serviceNotes) ? profile.serviceNotes : []).filter(note => typeof note === 'string').map(note => note.trim()).filter(Boolean))];
	let warning = hero.querySelector('.dxbus-service-warning');
	if (!notes.length) { warning?.remove(); hero.classList.remove('has-service-warning'); return; }
	const badge = hero.querySelector('#dxb-route-number');
	if (!badge) return;
	let wrapper = badge.closest('.dxbus-route-badge-wrap');
	if (!wrapper) {
		wrapper = document.createElement('div'); wrapper.className = 'dxbus-route-badge-wrap';
		const plate = badge.closest('.dxbus-route-memorial') || badge;
		plate.before(wrapper); wrapper.append(plate);
	}
	if (!warning) { warning = document.createElement('div'); warning.className = 'dxbus-service-warning'; }
	if (warning.parentElement !== wrapper) wrapper.append(warning);
	hero.classList.add('has-service-warning');
	warning.replaceChildren();
	const button = document.createElement('button');
	button.type = 'button'; button.className = 'dxbus-service-warning__badge'; button.setAttribute('aria-label', 'Limited Service'); button.setAttribute('aria-describedby', 'dxbus-service-warning-detail');
	const icon = document.createElement('span'); icon.textContent = '⚠'; icon.setAttribute('aria-hidden', 'true');
	button.append(icon);
	const detail = document.createElement('div'); detail.className = 'dxbus-service-warning__detail'; detail.id = 'dxbus-service-warning-detail'; detail.setAttribute('role', 'tooltip');
	const heading = document.createElement('strong'); heading.textContent = 'Operating Restrictions'; detail.append(heading);
	const list = document.createElement('ul'); notes.forEach(note => { const item = document.createElement('li'); item.textContent = note; list.append(item); }); detail.append(list);
	const source = document.createElement('small'); source.textContent = profile.updated && profile.updated !== 'Source date unavailable' ? `Route directory · ${profile.updated}` : 'Published route directory'; detail.append(source);
	warning.append(button, detail);
	button.addEventListener('keydown', event => { if (event.key === 'Escape') { warning.dataset.dismissed = 'true'; warning.classList.remove('is-open'); event.stopPropagation(); } });
	button.addEventListener('focus', () => { delete warning.dataset.dismissed; });
	warning.addEventListener('pointerenter', () => { delete warning.dataset.dismissed; });
	warning.addEventListener('pointerleave', () => { if (!warning.contains(document.activeElement)) delete warning.dataset.dismissed; });
	button.addEventListener('click', () => { delete warning.dataset.dismissed; warning.classList.toggle('is-open'); });
	button.addEventListener('blur', () => { warning.classList.remove('is-open'); });
}

/** Keep the readable tooltip inside its map's visible horizontal bounds. */
function clampMapTooltip(marker, tip) {
	const map = tip.closest?.('.leaflet-container') || marker.getElement?.()?.closest?.('.leaflet-container');
	const body = tip.querySelector?.('.dxbus-map-bus-tooltip__body');
	if (!map || !body || !tip.isConnected) return;
	const bounds = map.getBoundingClientRect();
	const viewport = document.documentElement.clientWidth || window.innerWidth;
	const left = Math.max(0, bounds.left) + 8;
	const right = Math.min(viewport, bounds.right) - 8;
	if (right <= left) return;
	const maximum = `${Math.min(330, right - left)}px`;
	if (tip.style.maxWidth !== maximum || body.style.maxWidth !== maximum) {
		tip.style.maxWidth = maximum;
		body.style.maxWidth = maximum;
		// Leaflet's public update recalculates the centered position after width changes.
		marker.getTooltip()?.update?.();
	}
	const rect = tip.getBoundingClientRect();
	const previous = Number(tip.dataset.dxbusShiftX) || 0;
	const natural = rect.left - previous;
	const shift = Math.round(Math.max(left, Math.min(natural, right - rect.width)) - natural);
	if (shift !== previous) {
		tip.dataset.dxbusShiftX = String(shift);
		tip.style.marginLeft = `${shift}px`;
		tip.style.setProperty('--dxbus-tooltip-shift-x', `${shift}px`);
	}
}

/** Public Leaflet methods defer removal just long enough for the close animation. */
function dxBusAnimateMapTooltip(marker) {
	if (!marker?.openTooltip || !marker?.closeTooltip || !marker?.getTooltip) return;
	const open = marker.openTooltip.bind(marker), close = marker.closeTooltip.bind(marker);
	let closing, revision = 0, observed = null, observer = null, resized = null, pending = false;
	const element = () => marker.getTooltip()?.getElement?.();
	const scheduleClamp = () => {
		if (pending || !observed) return;
		pending = true;
		requestAnimationFrame(() => {
			pending = false;
			if (observed && observed === element()) clampMapTooltip(marker, observed);
		});
	};
	const unwatch = () => {
		observer?.disconnect(); resized?.disconnect();
		window.removeEventListener('resize', scheduleClamp);
		observed = null;
	};
	const watch = (tip) => {
		if (observed !== tip) {
			unwatch(); observed = tip;
			if (typeof MutationObserver !== 'undefined') {
				observer = new MutationObserver(scheduleClamp);
				observer.observe(tip, { attributes: true, attributeFilter: ['style'], childList: true, characterData: true, subtree: true });
				const pane = tip.closest?.('.leaflet-map-pane');
				if (pane) observer.observe(pane, { attributes: true, attributeFilter: ['style'] });
			}
			const map = tip.closest?.('.leaflet-container');
			if (map && typeof ResizeObserver !== 'undefined') { resized = new ResizeObserver(scheduleClamp); resized.observe(map); }
			window.addEventListener('resize', scheduleClamp);
		}
		clampMapTooltip(marker, tip);
	};
	const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	marker.openTooltip = function(...args) {
		const opening = ++revision;
		clearTimeout(closing);
		const result = open(...args);
		const tip = element();
		if (tip) {
			watch(tip);
			if (reduced()) tip.classList.add('is-visible');
			else { tip.classList.remove('is-visible'); void tip.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => { if (opening === revision && element() === tip) tip.classList.add('is-visible'); })); }
		}
		return result;
	};
	marker.closeTooltip = function(...args) {
		revision++;
		clearTimeout(closing);
		const tip = element();
		if (!tip || tip.isConnected === false || reduced()) { unwatch(); return close(...args); }
		tip.classList.remove('is-visible');
		closing = setTimeout(() => { unwatch(); close(...args); }, 180);
		return marker;
	};
	// Leaflet binds hover handlers before this helper runs; animate the layer
	// lifecycle too so native hover/blur removal cannot bypass the transition.
	const tooltip = marker.getTooltip();
	if (tooltip && !tooltip.dxMotionBound) {
		tooltip.dxMotionBound = true;
		tooltip.on('add', () => {
			const tip = element(); if (!tip) return;
			watch(tip); tip.classList.remove('is-visible');
			if (reduced()) tip.classList.add('is-visible');
			else { void tip.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => { if (tip.isConnected) tip.classList.add('is-visible'); })); }
		});
		const nativeRemove = tooltip.onRemove;
		tooltip.onRemove = function(map) {
			const tip = this.getElement();
			if (tip?.isConnected && !reduced() && getComputedStyle(tip).opacity > .01) {
				const ghost = tip.cloneNode(true); ghost.classList.add('dxbus-tooltip-exit'); ghost.setAttribute('aria-hidden', 'true');
				tip.parentNode.append(ghost); setTimeout(() => ghost.remove(), 220);
			}
			unwatch(); return nativeRemove.call(this, map);
		};
	}
	marker.on('move', scheduleClamp);
	marker.on('remove', () => { revision++; clearTimeout(closing); unwatch(); close(); });
}
	return { dxBusHistoryPeriods, dxBusAppendHistory, dxBusServiceWarning, dxBusAnimateMapTooltip };
})();
// Consolidated bus-oct30: private helpers retain their original scope.
const { dxBusApplyDirections, dxBusRegistration, dxBusSyncMapPins, dxBusInitShareDialogs } = (() => {
/** TfL's published stop sequences determine direction availability, never route category. */
function dxBusApplyDirections(root, labels, route) {
 const orderedStops=route?.stops||[];root.dataset.directionFrom=orderedStops[0]?.name||'';root.dataset.directionTo=orderedStops.at(-1)?.name||'';root.dataset.selectedDirection=route?.direction||'';
	const available = Object.keys(labels || {}).filter((direction) =>
		['inbound', 'outbound'].includes(direction) && typeof labels[direction] === 'string' && labels[direction].trim(),
	);
	if (!available.length) return;
	root.dataset.directionCount = String(available.length);
	const single = available.length === 1;
	root.querySelectorAll('#dxb-direction, #dxbus-overview-direction, #dxb-line-direction').forEach((select) => {
		const options = [...select.options];
		// Explorer options may still belong to the previous route until its request completes.
		if (options.length !== available.length || !options.every((option) => available.includes(option.value))) return;
		select.disabled = single;
		select.classList.toggle('is-single-direction', single);
	});
	if (!single) return;
	const title = root.querySelector('[data-dxbus-route-title]');
	const stops = route?.stops || [];
	if (title && /↔|⇆/.test(title.textContent)) title.textContent = title.textContent.replace(/↔|⇆/g, '→');
	else if (title && stops.length > 1 && !title.textContent.includes('→')) title.textContent = `${stops[0].name} → ${stops[stops.length - 1].name}`;
}

function dxBusRegistration(value) {
	return String(value || '').replace(/\s+/g, '').toUpperCase();
}

/** Keep Leaflet's existing markers and open popovers while a saved pin changes. */
function dxBusSyncMapPins(maps, saved) {
	const pins = new Set(saved.map(dxBusRegistration));
	maps.forEach((state) => (state.pinMarkers || []).forEach(({ marker, registration, badge }) => {
		const pinned = pins.has(dxBusRegistration(registration));
		marker.getElement()?.classList.toggle('is-pinned', pinned);
		if (marker.options?.icon?.options) {
			marker.options.icon.options.className = 'dxbus-map-bus' + (pinned ? ' is-pinned' : '');
		}
		badge.hidden = !pinned;
	}));
}

/** Dashboard sharing is a dialog; route switching retains its existing handler. */
function dxBusInitShareDialogs() {
	document.querySelectorAll('.dxbus-app').forEach((root) => {
		const trigger = root.querySelector('#dxb-share');
		if (!trigger || trigger.dataset.shareDialogReady) return;
		trigger.dataset.shareDialogReady = 'true';
		trigger.textContent = 'COPY ROUTE LINK ↗';
		trigger.setAttribute('aria-haspopup', 'dialog');
		trigger.setAttribute('aria-controls', 'dxbus-share-dialog');
		root.querySelectorAll('[data-dxbus-switch]').forEach((button) => {
			[...button.childNodes].filter((node) => node.nodeType === 3).forEach((node) => { node.textContent = node.textContent.toUpperCase(); });
		});
		let dialog, field, copy, status, closer, timer, previousFocus, originalInert;
		let revision = 0, closing = false, fallback = false, finishing = false;
		const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		const make = (tag, className, value) => {
			const node = document.createElement(tag);
			if (className) node.className = className;
			if (value) node.textContent = value;
			return node;
		};
		const currentLink = () => {
			field.value = window.location.href;
			return field.value;
		};
		const finish = (restore = true) => {
			if (finishing || (!dialog?.open && !closing && !document.body.classList.contains('dxbus-share-open'))) return;
			finishing = true;
			clearTimeout(timer); revision++; closing = false;
			dialog.classList.remove('is-visible', 'is-closing');
			if (dialog.open && typeof dialog.close === 'function') dialog.close();
			else dialog.removeAttribute('open');
			if (fallback) { root.inert = originalInert; fallback = false; }
			document.body.classList.remove('dxbus-share-open');
			copy.disabled = false; copy.removeAttribute('aria-busy');
			if (restore) (trigger.isConnected ? trigger : previousFocus)?.focus?.({ preventScroll: true });
			finishing = false;
		};
		const close = () => {
			if (!dialog?.open || closing) return;
			closing = true;
			dialog.classList.remove('is-visible'); dialog.classList.add('is-closing');
			if (reduced()) finish();
			else timer = setTimeout(finish, 200);
		};
		const create = () => {
			dialog = make('dialog', 'dxbus-share-dialog'); dialog.id = 'dxbus-share-dialog';
			dialog.setAttribute('aria-labelledby', 'dxbus-share-heading');
			dialog.setAttribute('aria-describedby', 'dxbus-share-description');
			const head = make('header', 'dxbus-share-dialog__head');
			const eyebrow = make('span', 'dxbus-share-dialog__eyebrow', 'SHARE THIS VIEW');
			closer = make('button', 'dxbus-share-dialog__close', '×'); closer.type = 'button'; closer.setAttribute('aria-label', 'Close route link dialog');
			head.append(eyebrow, closer);
			const heading = make('h2', '', 'Share your route.'); heading.id = 'dxbus-share-heading';
			const description = make('p', '', 'Send someone straight to this route and dashboard view.'); description.id = 'dxbus-share-description';
			const label = make('label', '', 'CURRENT PAGE LINK'); label.htmlFor = 'dxbus-share-link';
			field = make('input', 'dxbus-share-dialog__link'); field.id = 'dxbus-share-link'; field.type = 'url'; field.readOnly = true; field.spellcheck = false;
			const actions = make('div', 'dxbus-share-dialog__actions');
			status = make('p', 'dxbus-share-dialog__status', 'The link is ready to copy.'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); status.setAttribute('aria-atomic', 'true');
			copy = make('button', 'dxbus-share-dialog__copy', 'COPY LINK'); copy.type = 'button';
			actions.append(status, copy); dialog.append(head, heading, description, label, field, actions); document.body.append(dialog);
			closer.addEventListener('click', close);
			field.addEventListener('focus', () => field.select()); field.addEventListener('click', () => field.select());
			dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
			dialog.addEventListener('close', () => { if (document.body.classList.contains('dxbus-share-open')) finish(); });
			dialog.addEventListener('keydown', (event) => {
				if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
				if (event.key !== 'Tab') return;
				const focusable = [closer, field, copy].filter((node) => !node.disabled);
				const first = focusable[0], last = focusable[focusable.length - 1];
				if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
				else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
			});
			dialog.addEventListener('click', (event) => {
				if (event.target !== dialog) return;
				const rect = dialog.getBoundingClientRect();
				if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
			});
			document.addEventListener('focusin', (event) => { if (dialog.open && !dialog.contains(event.target)) field.focus(); });
			copy.addEventListener('click', async () => {
				if (closing || copy.disabled) return;
				const token = revision, link = currentLink();
				copy.disabled = true; copy.setAttribute('aria-busy', 'true'); status.textContent = 'Copying…';
				try {
					if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(link);
					else { field.focus(); field.select(); if (!document.execCommand?.('copy')) throw new Error('Copy unavailable'); }
					if (token === revision) { status.textContent = 'Link copied. Ready to share.'; copy.textContent = 'COPIED ✓'; }
				} catch {
					if (token === revision) { status.textContent = 'Select the link and copy it using your browser or keyboard.'; field.focus(); field.select(); }
				} finally { if (token === revision) { copy.disabled = false; copy.removeAttribute('aria-busy'); } }
			});
			const refreshLink = () => {
				if (!dialog.open || field.value === window.location.href) return;
				revision++; currentLink(); status.textContent = 'The current page link has been updated.'; copy.textContent = 'COPY LINK'; copy.disabled = false; copy.removeAttribute('aria-busy');
			};
			window.addEventListener('popstate', refreshLink);
			if (typeof MutationObserver !== 'undefined') new MutationObserver(refreshLink).observe(root, { attributes: true, attributeFilter: ['data-route', 'data-view', 'data-route-view'] });
			window.addEventListener('pagehide', () => finish(false));
		};
		trigger.addEventListener('click', (event) => {
			// Retire the previous direct-copy listener without replacing the route-switch control.
			event.preventDefault(); event.stopImmediatePropagation();
			if (!dialog) create();
			if (dialog.open && !closing) { field.focus(); return; }
			clearTimeout(timer); closing = false; revision++;
			previousFocus = document.activeElement;
			currentLink(); status.textContent = 'The link is ready to copy.'; copy.textContent = 'COPY LINK'; copy.disabled = false; copy.removeAttribute('aria-busy');
			dialog.classList.remove('is-closing');
			if (!dialog.open) {
				if (typeof dialog.showModal === 'function') dialog.showModal();
				else { fallback = true; originalInert = root.inert; root.inert = true; dialog.setAttribute('open', ''); dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true'); }
			}
			document.body.classList.add('dxbus-share-open'); field.focus(); field.select();
			const token = revision;
			if (reduced()) dialog.classList.add('is-visible');
			else requestAnimationFrame(() => { if (token === revision && dialog.open && !closing) dialog.classList.add('is-visible'); });
		}, true);
	});
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dxBusInitShareDialogs, { once: true });
else dxBusInitShareDialogs();
	return { dxBusApplyDirections, dxBusRegistration, dxBusSyncMapPins, dxBusInitShareDialogs };
})();
// Consolidated editorial-refinements: private helpers retain their original scope.
const { dxSlideshowControl, initEditorialRefinements } = (() => {
/** Small enhancements around the existing editorial pages. */
function initOct30Public(reduced) {
	const active = new Map();
	const savedStyles = element => ['height','overflow'].map(name => [name, element.style.getPropertyValue(name), element.style.getPropertyPriority(name)]);
	const restoreStyles = (element, saved) => saved.forEach(([name,value,priority]) => value ? element.style.setProperty(name,value,priority) : element.style.removeProperty(name));
	const run = (element, from, to, cleanup, saved) => {
		element.style.overflow = 'hidden';
		const animation = element.animate([{ height: `${from}px` },{ height: `${to}px` }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
		const record = { saved, finish(commit = true) {
			if (active.get(element) !== record) return;
			active.delete(element);
			animation.cancel();
			restoreStyles(element,saved);
			cleanup(commit);
		} };
		active.set(element,record);
		animation.finished.then(() => record.finish(), () => {});
	};
	document.querySelectorAll('.dx-n118-faq > details,#cmplz-document details.cmplz-dropdown-cookiepolicy,.gym-review-radar details').forEach(details => {
		const summary = [...details.children].find(node => node.tagName === 'SUMMARY');
		if (!summary || details.dataset.dxDisclosureMotion) return;
		details.dataset.dxDisclosureMotion = 'true';
		summary.addEventListener('click', event => {
			// Native controls in a Complianz summary keep their own behavior.
			if (event.defaultPrevented || event.button || event.target.closest('a,button,input,label,select,textarea,[role="switch"]') || reduced.matches || typeof details.animate !== 'function') return;
			event.preventDefault();
			const prior = active.get(details);
			const opening = prior ? details.dataset.dxDisclosureState === 'closing' : !details.open;
			const from = details.getBoundingClientRect().height;
			const saved = prior?.saved || savedStyles(details);
			prior?.finish(false);
			details.open = true;
			details.dataset.dxDisclosureState = opening ? 'opening' : 'closing';
			const style = getComputedStyle(details);
			const borders = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
			const padding = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
			let to;
			if (details.closest('.dx-n118-faq')) {
				// Measure the actual final layout, including disclosure margins.
				details.style.height = 'auto';
				details.open = opening;
				to = details.getBoundingClientRect().height;
				details.open = true;
			} else {
				to = opening ? details.scrollHeight + borders : summary.getBoundingClientRect().height + borders + padding;
			}
			run(details,from,to,commit => {
				if (commit) details.open = opening;
				delete details.dataset.dxDisclosureState;
			},saved);
		});
	});
	// Complianz owns category state. Observe its disclosure button after its own
	// handler updates aria-expanded/hidden; switches and consent events are untouched.
	const consent = document.querySelector('#cmplz-manage-consent-container');
	if (consent && !consent.dataset.dxDisclosureMotion && 'MutationObserver' in window) {
		consent.dataset.dxDisclosureMotion = 'true';
		const starts = new WeakMap();
		consent.addEventListener('click', event => {
			const button = event.target.closest('.cmplz-category-toggle');
			if (!button || !consent.contains(button)) return;
			const description = button.closest('.cmplz-category')?.querySelector('.cmplz-description');
			if (description) starts.set(button,description.getBoundingClientRect().height);
		},true);
		const observer = new MutationObserver(records => records.forEach(mutation => {
			const button = mutation.target;
			if (mutation.type !== 'attributes' || !button.matches('.cmplz-category-toggle') || !starts.has(button)) return;
			const description = button.closest('.cmplz-category')?.querySelector('.cmplz-description');
			const from = starts.get(button);
			starts.delete(button);
			if (!description || reduced.matches || typeof description.animate !== 'function') return;
			const opening = button.getAttribute('aria-expanded') === 'true';
			const prior = active.get(description);
			const saved = prior?.saved || savedStyles(description);
			prior?.finish(false);
			const aria = description.getAttribute('aria-hidden');
			if (!opening) {
				description.dataset.dxConsentClosing = 'true';
				description.setAttribute('aria-hidden','true');
			}
			const style = getComputedStyle(description);
			const borders = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
			const to = opening ? description.scrollHeight + borders : 0;
			run(description,from,to,() => {
				delete description.dataset.dxConsentClosing;
				if (aria === null) description.removeAttribute('aria-hidden');
				else description.setAttribute('aria-hidden',aria);
			},saved);
		}));
		observer.observe(consent,{ subtree: true, attributes: true, attributeFilter: ['aria-expanded'] });
	}
	const finishAll = () => [...active.values()].forEach(record => record.finish());
	addEventListener('resize',finishAll,{ passive: true });
	addEventListener('pagehide',finishAll);
	reduced.addEventListener('change',() => { if (reduced.matches) finishAll(); });
	if (!reduced.matches && 'IntersectionObserver' in window) {
		const entrances = [...document.querySelectorAll('.dx-n118-faq > details,.gym-review-radar')];
		const observer = new IntersectionObserver(entries => entries.forEach(entry => {
			if (!entry.isIntersecting) return;
			entry.target.animate?.([{ opacity: 0, translate: '0 18px' },{ opacity: 1, translate: '0 0' }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
			observer.unobserve(entry.target);
		}),{ threshold: .12 });
		entrances.forEach(node => observer.observe(node));
	}
}

function initEveningScenes(reduced) {
	const reveal = (nodes, stagger = 70) => {
		if (reduced.matches || !('IntersectionObserver' in window)) return;
		const observer = new IntersectionObserver(entries => entries.forEach(entry => {
			if (!entry.isIntersecting) return;
			const node = entry.target;
			const children = [...node.children].filter(child => !child.matches('script,style,.dx-editorial-canvas'));
			(children.length ? children : [node]).forEach((child, index) => child.animate([
				{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' },
			], { duration: 850, delay: Math.min(index, 5) * stagger, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
			observer.unobserve(node);
		}), { threshold: 0, rootMargin: '0px 0px -5% 0px' });
		nodes.forEach(node => observer.observe(node));
	};
	// Observe the aside's first visible pixels, including WordPress's inner wrapper.
	if (!reduced.matches && 'IntersectionObserver' in window) {
		const asideObserver = new IntersectionObserver(entries => entries.forEach(entry => {
			if (!entry.isIntersecting) return;
			const aside = entry.target;
			aside.animate?.([{ opacity: 0, translate: '-24px 0' }, { opacity: 1, translate: '0 0' }], { duration: 850, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
			const inner = aside.querySelector(':scope > .wp-block-group__inner-container') || aside;
			[...inner.children].forEach((node, index) => node.animate?.([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 650, delay: 100 + Math.min(index,6) * 65, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
			asideObserver.unobserve(aside);
		}), { threshold: 0, rootMargin: '0px 0px -3% 0px' });
		document.querySelectorAll('.dx-contact-aside').forEach(aside => asideObserver.observe(aside));
	}
	Promise.resolve(window.dxPageReady).then(() => {
	const portfolio = document.querySelector('.dx-portfolio-hero');
	if (portfolio && !reduced.matches) {
		const background = portfolio.querySelector('.dx-project-slides');
		background?.animate([{ opacity: 0, scale: '1.06' }, { opacity: 1, scale: '1' }], { duration: 1600, easing: 'cubic-bezier(.22,1,.36,1)' });
		const portrait = portfolio.querySelector(':scope > img');
		if (portrait && !portrait.dataset.entrancePlayed) {
			portrait.dataset.entrancePlayed = 'true';
			portrait.animate([{ opacity: 0, translate: '45px 25px' }, { opacity: 1, translate: '0 0' }], { duration: 1200, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' });
		}
	}
	});

	const roots = [...document.querySelectorAll('.dx-n118-waitlist,body.single-service .service-detail:not(.service-detail--photography)')];
	roots.forEach(root => {
		if (root.dataset.editorialScenes) return;
		const sections = [...root.querySelectorAll('.dx-n118-section,.service-detail-section,.service-detail-enquiry')];
		if (!sections.length) return;
		root.dataset.editorialScenes = 'true';
		root.classList.add('dx-has-editorial-canvas');
		const canvas = document.createElement('div');
		const serviceScenes = root.matches('.service-detail');
		canvas.className = 'dx-editorial-canvas' + (serviceScenes ? ' dx-service-scenes' : '');
		canvas.setAttribute('aria-hidden', 'true');
		canvas.inert = true;
		const palette = serviceScenes
			? [['#40312266','#1932387d'],['#4b255c9c','#22483d8c'],['#514126a8','#213b4b8c'],['#28534791','#3c254f80'],['#263752a1','#4b352880']]
			: [['#54365966','#244d534d'],['#543f304d','#214b494d'],['#44315466','#2053544d'],['#23483f55','#63402f55'],['#293f594d','#60422f4d']];
		const photo = root.querySelector('.dx-page-hero-art,.service-detail-art img');
		const layers = palette.map(([first, second], index) => {
			const layer = document.createElement('div');
			layer.className = 'dx-editorial-canvas__layer';
			layer.style.setProperty('--scene-first', first);
			layer.style.setProperty('--scene-second', second);
			layer.style.setProperty('--scene-x', `${20 + index * 16}%`);
			layer.style.setProperty('--scene-turn', `${index * 28}deg`);
			if (photo && !serviceScenes && index % 2 === 0) {
				const image = document.createElement('img');
				image.src = photo.currentSrc || photo.src;
				image.alt = '';
				image.decoding = 'async';
				image.loading = 'lazy';
				layer.append(image);
			}
			canvas.append(layer);
			return layer;
		});
		const waitlist = !serviceScenes ? root.querySelector('#waitlist') : null;
		if (waitlist) {
			const glows = document.createElement('div');
			glows.className = 'dx-n118-form-glows';
			canvas.append(glows);
		}
		root.prepend(canvas);
		reveal(sections.filter(section => !section.matches('.service-detail-enquiry')));
		let frame = 0, activeIndex = -1;
		const paint = () => {
			frame = 0;
			const end = root.getBoundingClientRect();
			const sceneStart = serviceScenes ? root.querySelector('.service-detail-facts') || sections[0] : root.querySelector('.dx-page-hero') || sections[0];
			if (waitlist) {
				const bounds = waitlist.getBoundingClientRect();
				root.classList.toggle('is-waitlist-focused', bounds.top < innerHeight * .88 && bounds.bottom > innerHeight * .12);
			}
			canvas.classList.toggle('is-visible', sceneStart.getBoundingClientRect().top < innerHeight && end.bottom > 0 && end.top < innerHeight);
			let current = 0;
			sections.forEach((section, index) => { if (section.getBoundingClientRect().top <= innerHeight * .55) current = index; });
			if (activeIndex === current) return;
			activeIndex = current;
			root.dataset.editorialScene = String(current);
			layers.forEach((layer, index) => layer.classList.toggle('is-active', index === current % palette.length));
		};
		const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
		addEventListener('scroll', schedule, { passive: true });
		addEventListener('resize', schedule, { passive: true });
		addEventListener('pageshow', schedule);
		paint();
	});
}

function dxSlideshowControl(button, paused) {
	// The Gym dashboard owns its SVG states and must retain its control markup.
	if (!button || button.matches('[data-gym-slide-toggle]')) return;
	button.classList.add('dx-slideshow-control');
	button.dataset.paused = String(paused);
	button.setAttribute('aria-pressed', String(paused));
	button.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
	let label = button.querySelector('.dx-slideshow-control__label');
	if (!label) {
		label = document.createElement('span');
		label.className = 'dx-slideshow-control__label';
		const icon = document.createElement('span');
		icon.className = 'dx-slideshow-control__icon';
		icon.setAttribute('aria-hidden', 'true');
		button.replaceChildren(label, icon);
	}
	label.textContent = paused ? 'Play slideshow' : 'Pause slideshow';
}

function initEditorialRefinements() {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	initEveningScenes(reduced);
	initOct30Public(reduced);
	document.querySelectorAll('button').forEach(button => {
		const text = button.textContent.trim();
		if (/^(?:Play|Pause) slideshow$/i.test(text)) dxSlideshowControl(button, /^Play/i.test(text));
	});
	// Gym reviews track their active chapter alongside the background scene.
	const bars = [...document.querySelectorAll('.dx-service-index,.dxf-nav,.dxb-nav,.dx-section-nav:not(.dx-review-section-nav),.cv-nav')];
	const entries = bars.map(bar => ({ bar, links: [...bar.querySelectorAll('a[href*="#"]')].map(link => {
		try {
			const url = new URL(link.href, location.href);
			const target = url.origin === location.origin && url.pathname === location.pathname && document.getElementById(decodeURIComponent(url.hash.slice(1)));
			return target ? { link, target } : null;
		} catch (_) { return null; }
	}).filter(Boolean) })).filter(entry => entry.links.length);
	let navFrame;
	const paintNavigation = () => {
		navFrame = 0;
		entries.forEach(({ bar, links }) => {
			const row = bar.getBoundingClientRect();
			const edge = Math.max(120, Math.max(0, row.bottom) + 45);
			const ordered = [...links].sort((a, b) => a.target.getBoundingClientRect().top - b.target.getBoundingClientRect().top);
			let active = ordered[0];
			ordered.forEach(item => { if (item.target.getBoundingClientRect().top <= edge) active = item; });
			links.forEach(item => {
				item.link.classList.toggle('is-current', item === active);
				if (item === active) item.link.setAttribute('aria-current', 'location');
				else item.link.removeAttribute('aria-current');
			});
		});
	};
	const scheduleNavigation = () => { if (!navFrame) navFrame = requestAnimationFrame(paintNavigation); };
	if (entries.length) {
		addEventListener('scroll', scheduleNavigation, { passive: true });
		addEventListener('resize', scheduleNavigation, { passive: true });
		addEventListener('hashchange', scheduleNavigation);
		paintNavigation();
	}


	const story = document.querySelector('#fitness-story');
	const opening = story?.querySelector('.dxf-story-opening');
	const figure = opening?.querySelector('.dxf-story-image');
	if (figure && !opening.querySelector('.dxf-story-image-glow')) {
		const glow = figure.cloneNode(true);
		glow.className = 'dxf-story-image-glow';
		glow.setAttribute('aria-hidden', 'true');
		glow.inert = true;
		glow.removeAttribute('id');
		glow.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
		glow.querySelectorAll('img').forEach(img => { img.alt = ''; img.removeAttribute('fetchpriority'); });
		opening.prepend(glow);
	}
	const reading = story?.querySelector('.dxf-story-read-time');
	if (reading) {
		const chapters = story.querySelectorAll('.dxf-story-chapter');
		const words = [...chapters].map(node => node.textContent).join(' ').trim().split(/\s+/).length;
		reading.textContent = `${chapters.length} chapters · ${Math.max(1, Math.ceil(words / 220))} minute read`;
	}

	// This hint follows the pointer only on a mouse/trackpad, leaving touch native.
	const marquee = document.querySelector('body.page-id-16 .dx-project-reel');
	if (marquee && matchMedia('(min-width: 1101px) and (hover: hover) and (pointer: fine)').matches) {
		const hint = document.createElement('span');
		hint.className = 'dx-scroll-hint';
		hint.setAttribute('aria-hidden', 'true');
		hint.innerHTML = '<svg class="dx-scroll-hint__mouse" viewBox="0 0 24 32" aria-hidden="true"><rect x="4" y="2" width="16" height="27" rx="8"/><path class="dx-scroll-hint__wheel" d="M12 8v5"/></svg><span>Scroll to explore</span>';
		document.body.append(hint);
		marquee.addEventListener('pointerenter', () => hint.classList.add('is-visible'));
		marquee.addEventListener('pointerleave', () => hint.classList.remove('is-visible'));
		const hideHint = () => hint.classList.remove('is-visible');
		addEventListener('blur', hideHint);
		addEventListener('pagehide', hideHint);
		document.querySelector('#dx-menu-toggle')?.addEventListener('click', hideHint);
		marquee.addEventListener('pointermove', event => {
			const bounds = hint.getBoundingClientRect();
			hint.style.left = `${Math.max(12, Math.min(innerWidth - bounds.width - 12, event.clientX + 20))}px`;
			hint.style.top = `${Math.max(12, Math.min(innerHeight - bounds.height - 12, event.clientY + 20))}px`;
		}, { passive: true });
	}

	// Every question remains in the original document and works without scripting.
	const faq = document.querySelector('[data-faq-journeys]');
	if (faq) {
		const controls = faq.querySelector('[data-faq-choices]');
		const items = [...faq.querySelectorAll('[data-faq-audience]')];
		const status = faq.querySelector('[data-faq-status]');
		const choose = (audience, animate = true) => {
			controls.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.faqChoice === audience)));
			items.forEach(item => {
				const visible = item.dataset.faqAudience.split(' ').includes(audience);
				item.hidden = !visible;
				if (visible && animate && !reduced.matches) item.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'ease-out' });
			});
			status.textContent = `${items.filter(item => !item.hidden).length} answers for ${audience === 'client' ? 'potential clients' : audience === 'hiring' ? 'employers and recruiters' : 'curious visitors'}.`;
		};
		controls.hidden = false;
		controls.addEventListener('click', event => {
			const button = event.target.closest('[data-faq-choice]');
			if (button) choose(button.dataset.faqChoice);
		});
		choose('client', false);
	}
}
	return { dxSlideshowControl, initEditorialRefinements };
})();

// Consolidated intent-scenes.
/* Decorative intent photography and gentle entrances. Content and navigation
 * remain available without this enhancement; no journey is chosen on hover. */
(() => {
	'use strict';
	const init = () => {
		const reduced = matchMedia('(prefers-reduced-motion: reduce)');
		document.querySelectorAll('[data-intent-scene]').forEach(scene => {
			if (scene.dataset.intentReady) return;
			scene.dataset.intentReady = 'true';
			const layers = [...scene.querySelectorAll('[data-intent-art]')];
			const controls = [...scene.querySelectorAll('[data-intent-key]')];
			const requestedImages = new Map();
			let requested = null;
			let pointer = null;
			let focused = null;
			const selected = () => controls.find(control => control.hasAttribute('aria-current'))?.dataset.intentKey || null;
			const paint = async key => {
				requested = key;
				const layer = layers.find(item => item.dataset.intentArt === key);
				if (!layer) {
					layers.forEach(item => item.classList.remove('is-visible'));
					delete scene.dataset.intentPreview;
					return;
				}
				if (!requestedImages.has(key)) {
					const image = document.createElement('img');
					image.alt = '';
					image.decoding = 'async';
					image.src = key === 'buses' && scene.classList.contains('dx-about-interests')
						? new URL('../assets/img/about-network-buses-lossless.webp', document.querySelector('link[href*="/themes/dxndre/build/"]').href).href
						: layer.dataset.intentSrc;
					layer.append(image);
					const ready = typeof image.decode === 'function' ? image.decode() : Promise.resolve();
					requestedImages.set(key, ready.catch(() => false));
				}
				if (await requestedImages.get(key) === false || requested !== key) return;
				layers.forEach(item => item.classList.toggle('is-visible', item === layer));
				scene.dataset.intentPreview = key;
			};
			const restore = () => paint(pointer || focused || selected());
			scene.addEventListener('pointerover', event => {
				if (event.pointerType === 'touch') return;
				const control = event.target.closest('[data-intent-key]');
				if (!control || !scene.contains(control)) return;
				pointer = control.dataset.intentKey;
				paint(pointer);
			});
			scene.addEventListener('pointerleave', () => { pointer = null; restore(); });
			scene.addEventListener('focusin', event => {
				const control = event.target.closest('[data-intent-key]');
				if (control) { focused = control.dataset.intentKey; paint(focused); }
			});
			scene.addEventListener('focusout', event => {
				const next = event.relatedTarget?.closest?.('[data-intent-key]');
				focused = next && scene.contains(next) ? next.dataset.intentKey : null;
				restore();
			});
			if (scene.matches('[data-home-paths]')) {
				window.addEventListener('dx:journeychange', event => { pointer = null; focused = null; paint(event.detail?.journey || null); });
			}
			window.addEventListener('blur', () => { pointer = null; focused = null; paint(selected()); });
			paint(selected());
		});
		const entranceRoots = [...document.querySelectorAll('[data-intent-entrance]')];
		if (!reduced.matches && 'IntersectionObserver' in window) {
			const observer = new IntersectionObserver(entries => entries.forEach(entry => {
				if (!entry.isIntersecting) return;
				const nodes = entry.target.matches('[data-home-paths]')
					? [...entry.target.querySelectorAll('.dx-home-paths__heading > div > *, .dx-home-paths__heading > p, .dx-home-paths__choices > a, .dx-section-destinations__label, .dx-section-destinations a, .dx-home-paths__note')]
					: [...entry.target.querySelectorAll('.dx-eyebrow, h2, .dx-persona-card')];
				nodes.forEach((node, index) => node.animate?.(
					[{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }],
					{ duration: 780, delay: Math.min(index * 75, 1200), easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
				));
				observer.unobserve(entry.target);
			}), { threshold: .16 });
			Promise.resolve(window.dxPageReady).then(() => entranceRoots.forEach(root => observer.observe(root)));
		}
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
	else init();
})();
;

// Consolidated gym-dashboard.
/* Gym discovery: server-rendered views share the authoritative review scoring model. */
(async () => {
	'use strict';
// DX_EARLY_SCRIPT_BEGIN:gym-theme
(() => {
	if (document.documentElement.hasAttribute('data-dxgym-theme')) {
		try { const saved = localStorage.getItem('dxgym_theme'); if (saved === 'light' || saved === 'dark') document.documentElement.dataset.dxgymTheme = saved; } catch {}
		const scheme = document.querySelector('meta[name="color-scheme"]'); if (scheme) scheme.content = document.documentElement.dataset.dxgymTheme || 'dark';
	}
})();
// DX_EARLY_SCRIPT_END:gym-theme


	const previewReduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	document.querySelectorAll('[data-gym-preview]').forEach(preview => {
		const form = preview.querySelector('[data-gym-quick-form]');
		const input = form.querySelector('[name="q"]');
		const results = preview.querySelector('[data-gym-quick-results]');
		const status = preview.querySelector('[data-gym-quick-status]');
		let timer, request, cardObserver, sequence = 0;
		function revealCards() {
			if (previewReduce || !window.IntersectionObserver) return;
			cardObserver?.disconnect();
			const observer = cardObserver = new IntersectionObserver(entries => entries.forEach(entry => {
				if (!entry.isIntersecting) return;
				entry.target.classList.add('is-visible'); observer.unobserve(entry.target);
			}), { threshold: 0.12 });
			results.querySelectorAll('.dxgym-quick-card').forEach((card, index) => {
				card.style.setProperty('--card-delay', `${index * 100}ms`);
				card.classList.add('is-reveal-ready'); observer.observe(card);
			});
		}
		async function search() {
			request?.abort(); request = new AbortController(); const current = ++sequence;

			status.textContent = 'Finding your next gym…'; results.setAttribute('aria-busy', 'true');
			try {
                const module=await import(/* webpackIgnore: true */ preview.dataset.engineClient);const client=await module.createGymClient(preview.dataset.manifest,form.action);const state=client.normal(form.action);state.q=input.value.slice(0,80);state.chain=preview.dataset.chain||'';const records=client.filter(client.data.gyms,state);const ids=new Set(records.slice(0,3).map(g=>g.id));const data={total:records.length,cardsHtml:client.data.fragments.filter(f=>ids.has(f.id)).map(f=>f.quickCard).join('')};if(current!==sequence)return;

				results.innerHTML = data.cardsHtml; revealCards();
				status.textContent = input.value.trim() ? `${data.total} gym${data.total === 1 ? '' : 's'} found${data.total > 3 ? ' · Showing the top three' : ''}.` : '';
				preview.dataset.searchFailed = 'false';
				const full = new URL(form.action); full.searchParams.set('view', input.value.trim() ? 'explorer' : 'league'); if (input.value.trim()) full.searchParams.set('q', input.value.trim());
				if (preview.dataset.chain) full.searchParams.set('chain', preview.dataset.chain);
				preview.querySelector('[data-gym-full-results]').href = client.publicURL(full).href;
			} catch (error) {
				if (error.name !== 'AbortError' && current === sequence) { status.textContent = 'Search could not update. Use “Find Your Next Gym” to open the full results.'; preview.dataset.searchFailed = 'true'; }
			} finally { if (current === sequence) results.removeAttribute('aria-busy'); }
		}
		input.addEventListener('input', () => { clearTimeout(timer); request?.abort(); sequence++; timer = setTimeout(search, 320); });
		form.addEventListener('submit', event => { if (preview.dataset.searchFailed === 'true') return; event.preventDefault(); clearTimeout(timer); search(); });
		revealCards();
	});
	const app = document.querySelector('#dxgym-app');
	if (!app) return;
 app.dataset.base = new URL(app.dataset.base || '/fitness/gyms/', location.href).href;
 app.querySelectorAll('.dxgym-recent-lists time[datetime]').forEach(time=>{const date=new Date(time.dateTime.slice(0,10)+'T12:00:00Z');if(!Number.isNaN(date.getTime()))time.textContent=String(date.getUTCDate()).padStart(2,'0')+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][date.getUTCMonth()]+', '+date.getUTCFullYear();});
 // Cached legacy HTML may outlive a theme deployment. Resolve only static engine paths;
 // never fall back to the retired PHP renderer.
 const themeScript=[...document.scripts].find(script=>/\/themes\/[^/]+\/build\/index\.js(?:[?#]|$)/.test(script.src));
 let clientURL=app.dataset.engineClient || (themeScript && new URL('../../../plugins/dx-data-engine/Frontend/gyms.js'+new URL(themeScript.src).search,themeScript.src).href);
 if(clientURL&&themeScript){const moduleURL=new URL(clientURL,location.href),build=new URL(themeScript.src).searchParams.get('ver');if(build)moduleURL.searchParams.set('theme-build',build);clientURL=moduleURL.href;}
 const manifestURL=app.dataset.manifest || (themeScript && new URL('../../../uploads/dx-data/gyms/manifest.json',themeScript.src).href);
 let gymClient;
 try {
  if(!clientURL || !manifestURL)throw new Error('Gym dataset configuration unavailable');
  const module=await import(/* webpackIgnore: true */ clientURL);
  gymClient=await module.createGymClient(manifestURL,app.dataset.base);
 } catch(error) {
  const notice=app.querySelector('.dxgym-notice');app.classList.add('has-gym-notice');notice.classList.add('is-data-error');notice.hidden=false;
  const text=document.createElement('span');text.textContent='Gym details are temporarily unavailable. The published overview and individual reviews are still available.';
  const retry=document.createElement('button');retry.type='button';retry.className='dxgym-button';retry.textContent='Try again';retry.addEventListener('click',()=>location.reload());notice.replaceChildren(text,retry);
  app.dataset.dataStatus='unavailable';console.warn('[Gym League] Static data could not initialise:',error);
  return;
 }
 const gymLocation=()=>gymClient.canonical(location.href);
 app.dataset.dataVersion=gymClient.envelope.version;
 const freshness=document.createElement('p');freshness.className='dxgym-data-freshness';freshness.setAttribute('role','status');freshness.textContent=(gymClient.envelope.stale?'Offline copy · ':'Published data · ')+new Date(gymClient.envelope.generatedAt).toLocaleString('en-GB');app.querySelector('.dxgym-workspace').append(freshness);
	const content = app.querySelector('[data-gym-content]');
	const loading = app.querySelector('.dxgym-loading');
	const notice = app.querySelector('.dxgym-notice');
	const views = { overview: 'Overview', league: 'League Table', explorer: 'Gym Explorer', compare: 'Compare Gyms', finder: 'Find My Gym', map: 'Map View', reviews: 'Reviews', insights: 'Insights' };
	let controller, requestId = 0, searchTimer, maps = [], moreController, moreObserver;
	let moreBusy = false;
	let compare = gymClient.normal(location.href).compare;
	const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
	let reduce = motionPreference.matches;
	let listingObserver, heroState, heroTimer, slideshowPaused = false, donutObserver, donutAnimations = [], themeTimer, lastShareTrigger, shareCloseTimer;
	try { slideshowPaused = localStorage.getItem('dxgym_slideshow_paused') === 'true'; } catch {}
	const sidebar = app.querySelector('.dxgym-sidebar');
	const desktop = matchMedia('(min-width: 992px)');
	function syncDrawerAccessibility() {
		const concealed = !desktop.matches && !app.classList.contains('is-navigation-open');
		sidebar.inert = concealed;
		if (concealed) sidebar.setAttribute('aria-hidden', 'true'); else sidebar.removeAttribute('aria-hidden');
	}
	desktop.addEventListener('change', syncDrawerAccessibility);
	const shareDialog = app.querySelector('[data-gym-share-dialog]');
	function applyTheme(mode, persist = false) {
		mode = mode === 'light' ? 'light' : 'dark';
		document.documentElement.dataset.dxgymTheme = mode;
		const scheme = document.querySelector('meta[name="color-scheme"]'); if (scheme) scheme.content = mode;
		const toggle = app.querySelector('[data-gym-theme-toggle]');
		if (toggle) {
			toggle.setAttribute('aria-label', `Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`);
			toggle.dataset.currentTheme = mode;
			toggle.querySelector('[data-gym-theme-label]').textContent = mode === 'dark' ? 'Light Mode' : 'Dark Mode';
			toggle.querySelector('.dxgym-theme-sun').hidden = mode === 'light'; toggle.querySelector('.dxgym-theme-moon').hidden = mode !== 'light';
		}
		if (persist) {
			try { localStorage.setItem('dxgym_theme', mode); } catch {}
			document.cookie = `dxgym_theme=${mode}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
		}
	}
	function showNotice(message, type = '') {
		notice.textContent = ''; notice.hidden = !message; app.classList.toggle('has-gym-notice',!!message&&type!=='comparison'); notice.classList.toggle('is-comparison-full', type === 'comparison');
		if (!message) return;
		const text = document.createElement('span'); text.textContent = message; notice.append(text);
		if (type === 'comparison') {
			const button = document.createElement('button'); button.type = 'button'; button.dataset.gymNoticeDismiss = ''; button.setAttribute('aria-label', 'Dismiss comparison notice');
			const icon = app.querySelector('[data-gym-share-close] svg'); if (icon) button.append(icon.cloneNode(true)); else button.textContent = '×';
			notice.append(button);
		}
	}
	function comparisonURL() {
		const url = new URL(app.dataset.base); url.searchParams.set('view', 'compare'); url.searchParams.set('compare', compare.join(',')); return gymClient.publicURL(url).href;
	}
	function closeShare() {
		if (!shareDialog || !shareDialog.open || shareDialog.classList.contains('is-closing')) return;
		const finish = () => {
			if (typeof shareDialog.close === 'function') shareDialog.close(); else shareDialog.removeAttribute('open');
			shareDialog.classList.remove('is-closing');
			if (lastShareTrigger?.isConnected) lastShareTrigger.focus({ preventScroll: true });
		};
		if (reduce) finish();
		else { shareDialog.classList.add('is-closing'); shareCloseTimer = setTimeout(finish, 180); }
	}
	function openShare(trigger) {
		if (!shareDialog || !compare.length) return;
		clearTimeout(shareCloseTimer); shareDialog.classList.remove('is-closing');
		lastShareTrigger = trigger;
		const input = shareDialog.querySelector('[data-gym-share-url]'); input.value = comparisonURL();
		shareDialog.querySelector('[data-gym-share-summary]').textContent = `${compare.length} gym${compare.length === 1 ? '' : 's'} selected. Open the same line-up from any browser using this link.`;
		shareDialog.querySelector('[data-gym-share-status]').textContent = '';
		if (typeof shareDialog.showModal === 'function') shareDialog.showModal(); else shareDialog.setAttribute('open', '');
		input.focus(); input.select();
	}
	async function copyShare() {
		if (!shareDialog || !compare.length) return;
		const input = shareDialog.querySelector('[data-gym-share-url]'); input.value = comparisonURL();
		let copied = false;
		if (navigator.clipboard?.writeText) { try { await navigator.clipboard.writeText(input.value); copied = true; } catch {} }
		if (!copied) { input.focus(); input.select(); try { copied = typeof document.execCommand === 'function' && document.execCommand('copy'); } catch {} }
		shareDialog.querySelector('[data-gym-share-status]').textContent = copied ? 'Comparison link copied.' : 'Select and copy the link above.';
	}
	if (shareDialog) shareDialog.addEventListener('cancel', event => { event.preventDefault(); closeShare(); });
	function initialiseStatPreviews() {
		content.querySelectorAll('[data-gym-stat-preview-toggle]').forEach(button => { button.hidden = false; });
	}
	function closeStatPreviews(dismiss = false) {
		content.querySelectorAll('.dxgym-stat--winner').forEach(card => {
			card.classList.remove('is-preview-open');
			card.classList.toggle('is-preview-dismissed', dismiss);
			card.querySelector('[data-gym-stat-preview-toggle]')?.setAttribute('aria-expanded', 'false');
		});
	}
	function initialiseSummary(previous = null) {
		const summary = content.querySelector('[data-gym-list-summary]'); if (!summary) return;
		summary.querySelectorAll('.dxgym-summary-control').forEach(control => {
			const select = control.querySelector('select'), label = control.querySelector('[data-gym-summary-label]');
			if (select && label) label.textContent = select.selectedOptions[0]?.dataset.summaryLabel || select.selectedOptions[0]?.textContent || label.textContent;
		});
		if (!previous || reduce) return;
		if (summary.dataset.total !== previous.total || summary.dataset.filters !== previous.filters) summary.querySelector('.dxgym-summary-count')?.classList.add('is-changed');
		if (summary.dataset.sort !== previous.sort) summary.querySelector('.dxgym-summary-sort')?.classList.add('is-changed');
	}
	function initialiseDonuts() {
		donutObserver?.disconnect(); donutAnimations.forEach(animation => animation.cancel?.()); donutAnimations = [];
		if (reduce) return;
		const charts = [...content.querySelectorAll('[data-gym-donut]')];
		function animate(chart) {
			chart.querySelectorAll('[data-gym-donut-segment]').forEach((segment, index) => {
				if (segment.animate) donutAnimations.push(segment.animate([{ strokeDasharray: '0 100' }, { strokeDasharray: segment.getAttribute('stroke-dasharray') }], { duration: 900, delay: index * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
			});
		}
		if (!window.IntersectionObserver) { charts.forEach(animate); return; }
		donutObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { animate(entry.target); donutObserver.unobserve(entry.target); } }), { threshold: 0.25 });
		charts.forEach(chart => donutObserver.observe(chart));
	}

	// Dashboard bars preserve their authoritative widths and animate only when visible.
	let scoreObserver, valueFrames = new Set(), scoreAnimations = new Set();
	const previousScores = new Map();
	function initialiseScoreMotion() {
		scoreObserver?.disconnect(); scoreAnimations.forEach(animation => animation.cancel()); scoreAnimations.clear();
		valueFrames.forEach(frame => cancelAnimationFrame(frame)); valueFrames.clear();
		const bars = [...content.querySelectorAll('.dxgym-bar > i')];
		const values = [...content.querySelectorAll('.dxgym-stats strong, .dxgym-insight-list strong')];
		function reveal(node) {
			if (node.matches('.dxgym-bar > i')) {
				const finalWidth = parseFloat(node.style.width) || 0, key = node.dataset.gymScoreKey;
				const from = key && previousScores.has(key) ? previousScores.get(key) : 0;
				if (key) previousScores.set(key, finalWidth);
				if (!reduce && finalWidth && node.animate) {
					const animation = node.animate([{ transform: `scaleX(${Math.min(from / finalWidth, 1.4)})` }, { transform: 'scaleX(1)' }], { duration: 950, easing: 'cubic-bezier(.2,.7,.2,1)' });
					scoreAnimations.add(animation); animation.finished.catch(() => {}).finally(() => scoreAnimations.delete(animation));
				}
				return;
			}
			const original = node.textContent.trim(), match = original.match(/^(\d+(?:\.\d+)?)(%)?$/);
			if (reduce || !match) return;
			const finalValue = Number(match[1]), decimals = match[1].includes('.') ? match[1].split('.')[1].length : 0;
			node.setAttribute('aria-label', original);
			let started;
			function tick(now) {
				if (!node.isConnected) return;
				if (started === undefined) started = now;
				const progress = reduce ? 1 : Math.min((now - started) / 850, 1), eased = 1 - Math.pow(1 - progress, 3);
				node.textContent = progress === 1 ? original : `${(finalValue * eased).toFixed(decimals)}${match[2] || ''}`;
				if (progress < 1) { const frame = requestAnimationFrame(time => { valueFrames.delete(frame); tick(time); }); valueFrames.add(frame); }
			}
			tick(performance.now());
		}
		if (reduce || !window.IntersectionObserver) { bars.concat(values).forEach(reveal); return; }
		scoreObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { reveal(entry.target); scoreObserver.unobserve(entry.target); } }), { threshold: .2 });
		bars.concat(values).forEach(node => scoreObserver.observe(node));
	}
	function announceDashboardRender() {
		initialiseScoreMotion();
		// Shared radar animation also enhances individual review pages without duplicate observers.
		app.dispatchEvent(new CustomEvent('dxgym:rendered', { bubbles: true }));
	}

	function canonicalURL(input) { return gymClient.canonical(input); }

	function syncNavigation(url) {
		const view = url.searchParams.get('view') || 'overview';
		app.querySelectorAll('[data-gym-view]').forEach(link => {
			if (link.dataset.gymView === view) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
			const target = canonicalURL(link.href || link.dataset.gymTarget); if(target){target.searchParams.set('compare',compare.join(','));link.href=gymClient.publicURL(target).href;}
		});
		app.querySelector('[data-gym-current]').textContent = views[view] || views.overview;
		app.querySelectorAll('[data-compare-count]').forEach(count => { count.textContent = compare.length; });
	}
	function closeDrawer(focus = false) {
		app.classList.remove('is-navigation-open');
		app.querySelector('.dxgym-drawer-shade').hidden = true;
		app.querySelector('.dxgym-menu-toggle').setAttribute('aria-expanded', 'false');
		syncDrawerAccessibility();
		if (focus) app.querySelector('.dxgym-menu-toggle').focus();
	}
	function revealListings(nodes = null) {
		if (reduce || !window.IntersectionObserver) return;
		if (!listingObserver) listingObserver = new IntersectionObserver(entries => entries.forEach(entry => {
			if (!entry.isIntersecting) return;
			entry.target.classList.add('is-card-visible'); listingObserver.unobserve(entry.target);
		}), { threshold: 0.08, rootMargin: '0px 0px 30px 0px' });
		(nodes || [...content.querySelectorAll('.dxgym-gym-card, .dxgym-compare-card, .dxgym-compare-options > div, .dxgym-stats > article, .dxgym-overview-grid > section, .dxgym-overview-bottom > section, .dxgym-find, .dxgym-method')]).forEach((card, index) => {
			if (card.dataset.revealBound) return;
			card.dataset.revealBound = 'true'; card.style.setProperty('--card-delay', `${(index % 3) * 75}ms`);
			card.classList.add('dxgym-card-reveal-ready'); listingObserver.observe(card);
		});
	}
	function animateSidebar() {
		if (reduce || sidebar.classList.contains('is-sidebar-ready')) return;
		sidebar.classList.add('is-sidebar-ready');
		const elements = [...sidebar.querySelectorAll('.dxgym-brand, .dxgym-sidebar-search, .dxgym-eyebrow, nav a, .dxgym-sidebar-bottom > div, .dxgym-sidebar-bottom > a')];
		elements.forEach((item, index) => { item.style.setProperty('--enter-delay', `${Math.min(index * 45, 500)}ms`); item.classList.add('dxgym-aside-item'); });
	}
	function initialiseSlideshow() {
 if(heroState?.element===content.querySelector('[data-gym-slideshow]')&&heroState.element.isConnected)return;
		const previousBranch = heroState?.photos[heroState.index]?.branch;
		clearTimeout(heroTimer); heroState = null;
		const slideshow = content.querySelector('[data-gym-slideshow]'); if (!slideshow) return;
		let photos; try { photos = JSON.parse(slideshow.querySelector('.dxgym-slideshow-data').textContent); } catch { return; }
		if (photos.length < 2) return;
		const index = Math.max(0, photos.findIndex(photo => photo.branch === previousBranch));
		heroState = { element: slideshow, photos, index, active: 0, layers: [...slideshow.querySelectorAll('.dxgym-hero-slide')] };
		heroState.layers[0].style.backgroundImage = `url("${photos[index].image.replace(/["\\]/g, '\\$&')}")`;
		const credit = content.querySelector('[data-gym-slide-credit]'); if (credit) { credit.textContent = `Inside ${photos[index].name} ↗`; credit.href = photos[index].url; }
		updateSlideshowControl(); scheduleSlideshow();
	}
	app.addEventListener('dxgym:finder-result', event => {
		const scene = content.querySelector('[data-finder-scene]');
		if (!scene || !heroState) return;
		clearTimeout(heroTimer); scene.dataset.finderFeatured = 'true';
		const gym = event.detail.gym;
		const source = gym.image || scene.querySelector('[data-gym-finder]').dataset.placeholder;
		heroState.layers[heroState.active].style.backgroundImage = `url("${source.replace(/["\\]/g, '\\$&')}")`;
		const credit = scene.querySelector('[data-gym-slide-credit]');
		if (credit) { credit.textContent = `${gym.image ? 'Inside' : 'Read about'} ${gym.name} ↗`; credit.href = gym.url; }
		updateSlideshowControl(); scheduleSlideshow();
	});
	app.addEventListener('dxgym:finder-step', event => {
		const scene = content.querySelector('[data-finder-scene]');
		if (!scene) return;
		if (event.detail.step !== 2 && scene.dataset.finderFeatured === 'true' && heroState) {
			delete scene.dataset.finderFeatured;
			const photo = heroState.photos[heroState.index];
			heroState.layers[heroState.active].style.backgroundImage = `url("${photo.image.replace(/["\\]/g, '\\$&')}")`;
			const credit = scene.querySelector('[data-gym-slide-credit]');
			if (credit) { credit.textContent = `Inside ${photo.name} ↗`; credit.href = photo.url; }
		}
		updateSlideshowControl(); scheduleSlideshow();
	});
	function updateSlideshowControl() {
		const button = content.querySelector('[data-gym-slide-toggle]'); if (!button) return; button.hidden = false;
		const paused = reduce || slideshowPaused;
		button.setAttribute('aria-pressed', String(paused));
		button.querySelector('span').textContent = reduce ? 'Next Photograph' : (paused ? 'Play Slideshow' : 'Pause Slideshow');
		button.querySelector('.dxgym-pause-icon').hidden = paused;
		button.querySelector('.dxgym-play-icon').hidden = !paused;
	}
	function scheduleSlideshow() {
		clearTimeout(heroTimer);
		if (!heroState || reduce || slideshowPaused || document.hidden) return;
		heroTimer = setTimeout(() => advanceSlideshow(), 6500);
	}
	function advanceSlideshow(manual = false) {
		const state = heroState; if (!state) return;
		const nextIndex = (state.index + 1) % state.photos.length;
		const photo = state.photos[nextIndex]; const image = new Image();
		image.onload = () => {
			if (heroState !== state || !state.element.isConnected || (!manual && (slideshowPaused || reduce || document.hidden))) return;
			const nextLayer = (state.active + 1) % 2;
			state.layers[nextLayer].style.backgroundImage = `url("${photo.image.replace(/["\\]/g, '\\$&')}")`;
			state.layers[nextLayer].classList.add('is-active'); state.layers[state.active].classList.remove('is-active');
			state.active = nextLayer; state.index = nextIndex;
			const credit = content.querySelector('[data-gym-slide-credit]'); if (credit) { credit.textContent = `Inside ${photo.name} ↗`; credit.href = photo.url; }
			scheduleSlideshow();
		};
		image.onerror = () => { if (heroState === state) { state.index = nextIndex; scheduleSlideshow(); } };
		image.src = photo.image;
	}
	motionPreference.addEventListener('change', event => { reduce = event.matches; if (reduce) { donutAnimations.forEach(animation => animation.cancel?.()); scoreAnimations.forEach(animation => animation.cancel?.()); content.querySelectorAll('.dxgym-card-reveal-ready').forEach(node => node.classList.add('is-card-visible')); } updateSlideshowControl(); scheduleSlideshow(); });
	document.addEventListener('visibilitychange', scheduleSlideshow);
	function stopIncremental() {
		moreObserver?.disconnect(); moreObserver = null;
		moreController?.abort(); moreController = null; moreBusy = false;
	}
	function restorePagination() {
		content.classList.remove('is-progressive-league', 'is-progressive-list');
		const pagination = content.querySelector('.dxgym-pagination');
		if (pagination) { pagination.hidden = false; pagination.querySelectorAll('a').forEach(link => link.removeAttribute('data-gym-nav')); }
	}
	function initialiseListings() {
		stopIncremental();
		listingObserver?.disconnect(); listingObserver = null;
		revealListings();
		content.classList.remove('is-progressive-league', 'is-progressive-list');
		const controls = content.querySelector('[data-gym-incremental]');
		if (!content.querySelector('.dxgym-table, .dxgym-card-grid, .dxgym-compare-options')) return;
		content.classList.add('is-progressive-list');
		const pagination = content.querySelector('.dxgym-pagination'); if (pagination) pagination.hidden = true;
		if (!controls) return;
		const sentinel = controls.querySelector('[data-gym-load-sentinel]');
		if (window.IntersectionObserver) {
			moreObserver = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) loadMore(); }, { rootMargin: '0px 0px 800px 0px', threshold: 0 });
			moreObserver.observe(sentinel);
		}
	}
	async function loadMore() {
		const controls = content.querySelector('[data-gym-incremental]');
		const next = controls?.querySelector('[data-gym-load-more]');
		if (!next || moreBusy || controls.dataset.failed === 'true') return;
		const url = canonicalURL(next.href); if (!url) return;
		const list = content.querySelector('.dxgym-table tbody') || content.querySelector('.dxgym-card-grid') || content.querySelector('.dxgym-compare-options'); if (!list) return;
		const tableView = list.tagName === 'TBODY';
		const compareOptions = list.classList.contains('dxgym-compare-options');
		const hadFocus = document.activeElement === next;
		const ownNavigation = requestId; moreBusy = true; moreController = new AbortController();
		const status = controls.querySelector('[data-gym-more-status]');
		next.setAttribute('aria-disabled', 'true'); list.setAttribute('aria-busy', 'true'); status.textContent = 'Loading more gyms…';
		try {
			const data = gymClient.render(url);
			if (ownNavigation !== requestId || !list.isConnected) return;
			const fragment = document.createElement('template'); fragment.innerHTML = data.html;
			const rows = [...fragment.content.querySelectorAll(tableView ? '.dxgym-table tbody tr' : (compareOptions ? '.dxgym-compare-options > div' : '.dxgym-card-grid > .dxgym-gym-card'))];
			if (!rows.length) throw new Error('No rows returned');
			const before = list.children.length;
			// Append a batch once. Table rows use an opacity entrance only, avoiding layout motion while scrolling.
			const batch = document.createDocumentFragment(); rows.forEach(row => batch.append(row)); list.append(batch);
			if (!tableView) revealListings(rows);
			else if (!reduce) rows.forEach(row => { if (row.animate) row.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); });
			const updated = fragment.content.querySelector('[data-gym-incremental]');
			const following = updated?.querySelector('[data-gym-load-more]');
			const loaded = before + rows.length;
			content.querySelector('.dxgym-results-count').textContent = `Showing ${controls.dataset.start}–${Number(controls.dataset.start) + loaded - 1} of ${controls.dataset.total} ${url.searchParams.get('view') === 'reviews' ? 'recorded visits' : 'gyms'}`;
			status.textContent = `${rows.length} more gyms loaded.`;
			if (following) { next.href = following.href; controls.dataset.page = updated.dataset.page; }
			else { moreObserver?.disconnect(); next.remove(); controls.querySelector('[data-gym-load-sentinel]').remove(); status.textContent = 'All matching gyms are shown.'; }
			if (hadFocus) rows[0].querySelector('a')?.focus({ preventScroll: true });
			const pagination = content.querySelector('.dxgym-pagination'); const newPagination = fragment.content.querySelector('.dxgym-pagination');
			if (pagination && newPagination) pagination.innerHTML = newPagination.innerHTML;
		} catch (error) {
			if (error.name !== 'AbortError' && ownNavigation === requestId) {
				controls.dataset.failed = 'true'; moreObserver?.disconnect();
				status.textContent = 'More gyms could not load here. Open the next page or use the page links below.';
				next.textContent = 'Open Next Page ↗'; next.removeAttribute('data-gym-load-more');
				restorePagination();
			}
		} finally { if (ownNavigation === requestId) { moreBusy = false; next.removeAttribute('aria-disabled'); list.removeAttribute('aria-busy'); } }
	}
 let leafletPromise;
 function ensureGymLeaflet(){
  if(window.L)return Promise.resolve(window.L);
  if(!leafletPromise)leafletPromise=new Promise((resolve,reject)=>{
   const base=new URL('./vendor/leaflet/',clientURL);
   const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('leaflet.css',base).href;document.head.append(css);
   const script=document.createElement('script');script.src=new URL('leaflet.js',base).href;
   const fail=()=>{clearTimeout(timer);script.remove();css.remove();leafletPromise=null;reject(new Error('Map library unavailable'));};
   const timer=setTimeout(fail,8000);script.onload=()=>{if(!window.L){fail();return;}clearTimeout(timer);resolve(window.L);};script.onerror=fail;document.head.append(script);
  });
  return leafletPromise;
 }

 let mapObserver;
 function initialiseMaps() {
		mapObserver?.disconnect(); maps.forEach(map => map.remove()); maps = [];
		content.querySelectorAll('[data-gym-map]').forEach(element => {
			let records;
			try { records = JSON.parse(element.querySelector('.dxgym-markers').textContent); } catch { return; }
			const message = element.querySelector('.dxgym-map-message');
			if (!records.length) return;
            const build=async()=>{try{await ensureGymLeaflet();if(!element.isConnected)return;

			message.hidden = true;
			const map = L.map(element, { scrollWheelZoom: false, zoomControl: true }).setView([records[0].lat, records[0].lng], 11);
			maps.push(map);
			element.classList.add('is-osm-map');
			const tiles = dxMapTiles(L, 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
				attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>', maxZoom: 19,
			}).addTo(map);
			let tileFailures = 0;
   const tileWarning=()=>{dxMapLoading(element,false);message.textContent='Map tiles are unavailable. All gym details remain available in the list.';message.classList.add('is-map-warning');message.hidden=false;};
   let tileTimer=setTimeout(tileWarning,8000);
   tiles.on('loading',()=>{clearTimeout(tileTimer);tileTimer=setTimeout(tileWarning,8000);});
   tiles.on('load remove',()=>{clearTimeout(tileTimer);dxMapLoading(element,false);});
   tiles.on('tileload', () => { clearTimeout(tileTimer);dxMapLoading(element,false);tileFailures = 0; message.hidden = true; });
			tiles.on('tileerror', () => {
				if (++tileFailures < 3) return;
                clearTimeout(tileTimer);tileWarning();
			});
			const bounds = [];
			records.forEach(gym => {
				const marker = L.circleMarker([gym.lat, gym.lng], { radius: 7, color: gym.band.color, fillColor: gym.band.color, weight: 2, fillOpacity: 0.8 }).addTo(map);
				const popup = document.createElement('article'); popup.className = 'dxgym-map-popup';
				if (gym.image || gym.imageSmall) { const photo = document.createElement('a'); photo.className = 'dxgym-map-popup__photo'; photo.href = gym.url; const image = document.createElement('img'); image.src = gym.image || gym.imageSmall; image.alt = gym.name; image.loading = 'lazy'; photo.append(image); popup.append(photo); }
				const body = document.createElement('div'); body.className = 'dxgym-map-popup__body';
				const title = document.createElement('h3'); title.textContent = gym.name; body.append(title);
				const location = document.createElement('p'); location.textContent = gym.location || 'Location not recorded'; body.append(location);
				const score = document.createElement('strong'); score.textContent = gym.overall === null ? 'Not assessed' : `${gym.overall.toFixed(1)}% overall`; score.style.setProperty('--score-color', gym.band.color); body.append(score);
				const link = document.createElement('a'); link.className = 'dxgym-map-popup__link'; link.textContent = 'Read full review ↗'; link.href = gym.url; body.append(link); popup.append(body);
				marker.bindPopup(popup, { className: 'dxgym-leaflet-popup', minWidth: 240, maxWidth: 300 }); const tooltipLabel = document.createElement('span');
				tooltipLabel.textContent = gym.name;
				marker.bindTooltip(tooltipLabel, { direction: 'top', permanent: true, className: 'dxgym-marker-tooltip' });
				const setTooltip = (visible) => marker.getTooltip()?.getElement()?.classList.toggle('is-visible', visible);
				marker.on('mouseover focus', () => setTooltip(true));
				marker.on('mouseout blur popupopen', () => setTooltip(false));
				marker.on('add', () => {
					const icon = marker.getElement();
					icon?.addEventListener('focus', () => setTooltip(true));
					icon?.addEventListener('blur', () => setTooltip(false));
				});
				marker.on('add', () => { const node = marker.getElement(); if (node) { node.setAttribute('tabindex', '0'); node.setAttribute('role', 'button'); node.setAttribute('aria-label', `${gym.name}, ${score.textContent}`); node.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); marker.openPopup(); } }); } });
				const node = marker.getElement(); if (node) { node.setAttribute('tabindex', '0'); node.setAttribute('role', 'button'); node.setAttribute('aria-label', gym.name); node.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); marker.openPopup(); } }); }
				bounds.push([gym.lat, gym.lng]);
			});
			if (bounds.length > 1) map.fitBounds(bounds, { padding: [26, 26], maxZoom: 13 });
            requestAnimationFrame(()=>{if(element.isConnected)map.invalidateSize();});
            }catch(error){message.hidden=false;message.textContent='The map could not load. All gym locations remain available in the list.';console.warn('[Gym League] Map initialisation failed:',error);}
            };
            if('IntersectionObserver' in window){mapObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){mapObserver.unobserve(element);build();}},{rootMargin:'200px'});mapObserver.observe(element);}else build();
		});
	}
	async function navigate(input, { historyMode = 'push', focus = false, retainSearchFocus = false, scrollToTop = false } = {}) {
		const url = canonicalURL(input); if (!url) return;
		stopIncremental(); controller?.abort(); controller = new AbortController(); const ownId = ++requestId;
		const active = document.activeElement;
		const focusedSummaryControl = retainSearchFocus && active?.matches('[data-gym-summary-sort], [data-gym-summary-count]') ? (active.hasAttribute('data-gym-summary-sort') ? '[data-gym-summary-sort]' : '[data-gym-summary-count]') : null;
		const focusName = retainSearchFocus && (active instanceof HTMLInputElement || active instanceof HTMLSelectElement) ? active.name : '';
		const focusForm = focusName ? active.closest('form')?.className : '';
		const selection = focusName && active instanceof HTMLInputElement && typeof active.selectionStart === 'number' ? [active.selectionStart, active.selectionEnd] : null;
		loading.hidden = false; content.setAttribute('aria-busy', 'true'); app.classList.add('is-loading'); showNotice('');
		try {
			const result = gymClient.render(url); if (ownId !== requestId) return;
			compare = result.compare || [];
			const oldHeroHeight = content.querySelector('.dxgym-hero')?.getBoundingClientRect().height;
			const oldSummary = content.querySelector('[data-gym-list-summary]');
			const previousSummary = oldSummary ? { total: oldSummary.dataset.total, sort: oldSummary.dataset.sort, filters: oldSummary.dataset.filters } : null;
			const league = url.searchParams.get('view') === 'league';
			const oldRows = new Map();
			if (league && !reduce) content.querySelectorAll('.dxgym-table tbody tr').forEach(row => {
				const link = row.querySelector('a[href]');
				if (link) oldRows.set(link.href, row.getBoundingClientRect().top);
			});
            const sameView=(app.dataset.currentView||'overview')===result.view;
            const next=document.createElement('template');next.innerHTML=result.html;
            // Preserve the unchanged photographic hero and methodology instead of replaying them on every filter.
            if(sameView){for(const selector of ['.dxgym-hero','.dxgym-method']){const old=content.querySelector(selector),replacement=next.content.querySelector(selector);if(old&&replacement)replacement.replaceWith(old);}}
            content.replaceChildren(next.content);app.dataset.currentView=result.view;app.dataset.lastRenderMs=result.renderMs.toFixed(2);

			if (league && !reduce) {
				const rows = [...content.querySelectorAll('.dxgym-table tbody tr')];
				const changes = rows.map(row => [row, oldRows.get(row.querySelector('a[href]')?.href), row.getBoundingClientRect().top]);
				changes.forEach(([row, before, after], index) => {
					if (before === after) return;
					row.animate(before === undefined ? [{opacity:.35},{opacity:1}] : [
						{translate:`0 ${before - after}px`},{translate:'0 0'},
					], {duration:260, delay:before === undefined ? Math.min(index * 15, 90) : 0, easing:'ease-out', fill:'backwards'});
				});
			}
			if (historyMode === 'push') history.pushState({}, '', result.url);
			if (historyMode === 'replace') history.replaceState({}, '', result.url);
			syncNavigation(canonicalURL(result.url)); initialiseMaps(); initialiseListings(); initialiseSlideshow(); initialiseSummary(previousSummary); initialiseStatPreviews(); initialiseDonuts(); announceDashboardRender(); closeDrawer();
			// Position the new pane before its entrance; focus follows the completed motion.
			if (scrollToTop) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
			app.classList.remove('is-loading');
			const hero = content.querySelector('.dxgym-hero');
			const paneAnimations = [];
			if (!reduce && oldHeroHeight && hero?.animate) paneAnimations.push(hero.animate([{ minHeight: `${oldHeroHeight}px` }, { minHeight: `${hero.getBoundingClientRect().height}px` }], { duration: 550, easing: 'cubic-bezier(.2,.7,.2,1)' }));
			if (!reduce && content.animate) paneAnimations.push(content.animate([{ opacity: 0.65, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 230, easing: 'ease-out' }));
			if (focusedSummaryControl) {
				content.querySelector(focusedSummaryControl)?.focus({ preventScroll: true });
			} else if (focusName) {
				const targetForm = Array.from(app.querySelectorAll('form')).find(form => form.className === focusForm);
				const target = targetForm?.elements.namedItem(focusName);
				if (target) { target.focus({ preventScroll: true }); if (selection && target.setSelectionRange) target.setSelectionRange(...selection); }
			} else if (focus) {
                const heading = content.querySelector('h1');
                const focusOrigin = document.activeElement;
                // Announce the new pane only after its entrance, never from a stale navigation.
                await Promise.allSettled(paneAnimations.map(animation => animation.finished));
                if (ownId !== requestId) return;
                loading.hidden = true; content.removeAttribute('aria-busy'); app.classList.remove('is-loading');
                await new Promise(resolve => requestAnimationFrame(resolve));
                if (ownId !== requestId || !heading?.isConnected) return;
                // A keyboard user may already have moved into a control during the transition.
                if (document.activeElement === focusOrigin || document.activeElement === document.body) heading.focus({ preventScroll: true });
            }
		} catch (error) {
			if (error.name !== 'AbortError' && ownId === requestId) {
				restorePagination();
				showNotice('The gym workspace could not update. Your current view is still here. ');
				const fallback = document.createElement('a'); fallback.href = gymClient.publicURL(url).href; fallback.textContent = 'Open these results ↗'; notice.append(fallback);
			}
		} finally {
			if (ownId === requestId) { loading.hidden = true; content.removeAttribute('aria-busy'); app.classList.remove('is-loading'); }
		}
	}
	function formURL(form) {
		const url = new URL(app.dataset.base); const fields = new FormData(form);
		fields.forEach((value, key) => { if (value) url.searchParams.set(key, value); });
		url.searchParams.set('compare', compare.join(',')); return url;
	}
	app.addEventListener('submit', event => {
		if (!event.target.matches('[data-gym-filters]')) return;
		event.preventDefault(); clearTimeout(searchTimer); navigate(formURL(event.target), { retainSearchFocus: true });
	});
	app.addEventListener('input', event => {
		if (!event.target.matches('[data-gym-filters] input[type="search"]')) return;
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => navigate(formURL(event.target.form), { historyMode: 'replace', retainSearchFocus: true }), 320);
	});
	app.addEventListener('change', event => {
		if (event.target.matches('[data-gym-summary-sort], [data-gym-summary-count]')) {
			clearTimeout(searchTimer);
			const key = event.target.hasAttribute('data-gym-summary-sort') ? 'sort' : 'chain';
			const form = content.querySelector('[data-gym-filters]');
			const field = form?.elements.namedItem(key); if (field) field.value = event.target.value;
			const url = form ? formURL(form) : gymLocation(); url.searchParams.delete('page');
			if (event.target.value) url.searchParams.set(key, event.target.value); else url.searchParams.delete(key);
			navigate(url, { retainSearchFocus: true }); return;
		}
		if (event.target.matches('[data-compare-replace]')) {
			const old = Number(event.target.dataset.compareReplace), next = Number(event.target.value);
			const url = gymLocation(); url.searchParams.set('compare', compare.map(id => id === old ? next : id).join(',')); navigate(url); return;
		}
		if (event.target.matches('[data-gym-filters] select, [data-gym-filters] input[type="checkbox"]')) navigate(formURL(event.target.form), { retainSearchFocus: true });
	});
	app.addEventListener('pointerover', event => {
		const card = event.target.closest('.dxgym-stat--winner');
		if (card && !card.contains(event.relatedTarget)) card.classList.remove('is-preview-dismissed');
	});
	app.addEventListener('focusin', event => {
		event.target.closest('.dxgym-stat--winner')?.classList.remove('is-preview-dismissed');
	});
	app.addEventListener('focusout', event => {
		const card = event.target.closest('.dxgym-stat--winner');
		if (card && !card.contains(event.relatedTarget)) closeStatPreviews();
	});
	app.addEventListener('click', event => {
		const previewToggle = event.target.closest('[data-gym-stat-preview-toggle]');
		if (previewToggle) {
			const card = previewToggle.closest('.dxgym-stat--winner');
			const open = !card.classList.contains('is-preview-open');
			closeStatPreviews(); card.classList.toggle('is-preview-open', open);
			previewToggle.setAttribute('aria-expanded', String(open)); return;
		}
		if (!event.target.closest('.dxgym-stat--winner')) closeStatPreviews();
		if (event.target.closest('[data-gym-theme-toggle]')) {
			const next = document.documentElement.dataset.dxgymTheme === 'light' ? 'dark' : 'light';
			const update = () => applyTheme(next, true);
			if (!reduce && typeof document.startViewTransition === 'function') document.startViewTransition(update);
			else { clearTimeout(themeTimer); document.documentElement.classList.add('is-dxgym-theme-changing'); update(); themeTimer = setTimeout(() => document.documentElement.classList.remove('is-dxgym-theme-changing'), 450); }
			return;
		}
		if (event.target.closest('[data-gym-notice-dismiss]')) { showNotice(''); return; }
		if (event.target.closest('[data-gym-share-copy]')) { copyShare(); return; }
		if (event.target.closest('[data-gym-share-close]') || event.target === shareDialog) { closeShare(); return; }
		const addSlot = event.target.closest('[data-gym-add-slot]');
        if(addSlot){event.preventDefault();const picker=content.querySelector('.dxgym-compare-search');if(picker){picker.scrollIntoView({behavior:reduce?'instant':'smooth',block:'center'});picker.querySelector('input[type="search"]')?.focus({preventScroll:true});}return;}
		const share = event.target.closest('[data-gym-share]'); if (share) { openShare(share); return; }
		const slideToggle = event.target.closest('[data-gym-slide-toggle]');
		if (slideToggle) {
			if (reduce) advanceSlideshow(true);
			else { slideshowPaused = !(slideshowPaused); const scene=content.querySelector('[data-finder-scene]'); if(scene)delete scene.dataset.finderInteracting; try { localStorage.setItem('dxgym_slideshow_paused', String(slideshowPaused)); } catch {} updateSlideshowControl(); scheduleSlideshow(); }
			return;
		}
		const scoreBand = event.target.closest('[data-score-band]');
		if (scoreBand) {
			const method = scoreBand.closest('.dxgym-method'), status = method.querySelector('[data-score-band-status]');
			method.querySelectorAll('[data-score-band]').forEach(button => button.setAttribute('aria-pressed', String(button === scoreBand)));
			const previousHeight = status.getBoundingClientRect().height;
			method.querySelector('[data-score-band-prompt]').hidden = true;
			method.querySelectorAll('[data-score-band-panel]').forEach(panel => { panel.hidden = panel.id !== scoreBand.getAttribute('aria-controls'); });
			status.style.setProperty('--active-band-color', scoreBand.dataset.bandColor);
			const active = method.querySelector('[data-score-band-panel]:not([hidden])');
			if (!reduce && status.animate && active) {
				status.animate([{ height: `${previousHeight}px` }, { height: `${status.getBoundingClientRect().height}px` }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
				active.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 320, easing: 'ease-out' });
			}
			return;
		}
		const more = event.target.closest('[data-gym-load-more]');
		if (more && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0)) { event.preventDefault(); loadMore(); return; }
		const menu = event.target.closest('.dxgym-menu-toggle');
		if (menu) { const open = menu.getAttribute('aria-expanded') !== 'true'; app.classList.toggle('is-navigation-open', open); menu.setAttribute('aria-expanded', String(open)); app.querySelector('.dxgym-drawer-shade').hidden = !open; syncDrawerAccessibility(); if (open) { animateSidebar(); app.querySelector('.dxgym-sidebar a').focus(); } return; }
		if (event.target.closest('.dxgym-drawer-shade')) { closeDrawer(true); return; }
		const link = event.target.closest('[data-gym-nav], [data-compare-id]');
		if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
		const url = canonicalURL(link.href || link.dataset.gymTarget); if (!url) return;
		event.preventDefault(); clearTimeout(searchTimer);
		if (link.hasAttribute('data-compare-id')) {
			const id = Number(link.dataset.compareId);
			if (!compare.includes(id) && compare.length >= 3) { showNotice('Your comparison has three gyms. Remove or replace one to add another.', 'comparison'); return; }
			const current = gymLocation(); const view = current.searchParams.get('view') || 'overview';
			const next = compare.includes(id) ? compare.filter(item => item !== id) : [...compare, id];
			current.searchParams.set('compare', next.join(','));
			if (view === 'overview') current.searchParams.set('view', 'compare');
			navigate(current, { focus: view === 'overview', scrollToTop: view === 'overview' }); return;
		}
		const changingView = (url.searchParams.get('view') || 'overview') !== (gymLocation().searchParams.get('view') || 'overview');
		navigate(url, { focus: changingView || link.hasAttribute('data-gym-view'), scrollToTop: changingView || link.hasAttribute('data-gym-view') });
	});
	app.addEventListener('keydown', event => {
		if (event.key === 'Escape' && event.target.closest('.dxgym-stat--winner')) closeStatPreviews(true);
		if (shareDialog?.open) {
			if (event.key === 'Escape') { event.preventDefault(); closeShare(); return; }
			if (event.key === 'Tab') { const nodes = [...shareDialog.querySelectorAll('button:not([disabled]), input')]; if (event.shiftKey && document.activeElement === nodes[0]) { event.preventDefault(); nodes.at(-1)?.focus(); } else if (!event.shiftKey && document.activeElement === nodes.at(-1)) { event.preventDefault(); nodes[0]?.focus(); } }
			return;
		}
		if (event.key === 'Escape' && notice.classList.contains('is-comparison-full')) { showNotice(''); return; }
		if (event.key === 'Escape' && app.classList.contains('is-navigation-open')) closeDrawer(true);
		if (event.key === 'Tab' && app.classList.contains('is-navigation-open')) {
			const nodes = [...app.querySelectorAll('.dxgym-sidebar a, .dxgym-sidebar input, .dxgym-sidebar button')].filter(node => !node.classList.contains('screen-reader-text'));
			if (event.shiftKey && document.activeElement === nodes[0]) { event.preventDefault(); nodes.at(-1)?.focus(); }
			else if (!event.shiftKey && document.activeElement === nodes.at(-1)) { event.preventDefault(); nodes[0]?.focus(); }
		}
	});
	window.addEventListener('popstate', () => navigate(location.href, { historyMode: 'none' }));
	applyTheme(document.documentElement.dataset.dxgymTheme || 'dark'); initialiseSummary(); initialiseStatPreviews(); initialiseDonuts(); syncDrawerAccessibility(); await navigate(location.href,{historyMode:'replace'}); if (desktop.matches) animateSidebar();
})();
;

// Consolidated diary-polls.
// Journey annotations and community polls progressively enhance their server-rendered records.
(() => {
	const ready = (callback) => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', callback, {once: true}) : callback();
	ready(() => {
		document.querySelectorAll('[data-dx-journey-map]').forEach((element) => {
			if (element.dataset.journeyBound) return;
			element.dataset.journeyBound = 'true';
			if (typeof window.L === 'undefined') {
				const message = document.createElement('p'); message.className = 'dx-journey-map-empty';
				message.textContent = 'The map could not load. You can still explore the journey’s Story and Timeline views.';
				element.append(message); return;
			}
			const entry = element.closest('.bus-diary-entry');
			let pins = [];
			try { pins = JSON.parse(entry.querySelector('[data-journey-pins]')?.textContent || '[]'); } catch (_) { /* The readable timeline remains available. */ }
			const validPoint = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
			pins = pins.filter((pin) => validPoint(Number(pin.lat), Number(pin.lng)));
			const start = [Number.parseFloat(element.dataset.startLat), Number.parseFloat(element.dataset.startLng)];
			const end = [Number.parseFloat(element.dataset.endLat), Number.parseFloat(element.dataset.endLng)];
			const coordinates = [];
			if (validPoint(...start)) coordinates.push(start);
			pins.forEach((pin) => coordinates.push([Number(pin.lat), Number(pin.lng)]));
			if (validPoint(...end)) coordinates.push(end);
			if (!coordinates.length && !element.dataset.route) {
				const empty = document.createElement('p');
				empty.className = 'dx-journey-map-empty'; empty.textContent = 'This journey’s map is waiting for its recorded locations. You can still explore the story.';
				element.append(empty); return;
			}
			const L = window.L;
			const map = L.map(element, {scrollWheelZoom: false, zoomControl: true});
			dxMapTiles(L, 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
				attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>', maxZoom: 19,
			}).addTo(map);
			const markers = new Map();
			const makeLabel = (title, subtitle) => {
				const content = document.createElement('div');
				const strong = document.createElement('strong'); strong.textContent = title; content.append(strong);
				if (subtitle) { const small = document.createElement('p'); small.textContent = subtitle; content.append(small); }
				return content;
			};
			const endpoint = (point, name, type) => {
				if (!validPoint(...point)) return;
				const icon = L.divIcon({className: `dx-journey-marker dx-journey-marker--${type}`, html: '<span></span>', iconSize: [18,18], iconAnchor: [9,9]});
				L.marker(point, {icon, title: name, alt: name}).addTo(map).bindPopup(makeLabel(name, element.dataset.route ? `Route ${element.dataset.route}` : ''));
			};
			endpoint(start, element.dataset.startName || 'Journey start', 'start');
			endpoint(end, element.dataset.endName || 'Journey end', 'end');
			const selectPin = (id, fromMap) => {
				const card = [...entry.querySelectorAll('[data-journey-pin]')].find((node) => node.dataset.journeyPin === id);
				entry.querySelectorAll('[data-journey-pin]').forEach((node) => node.classList.toggle('is-current', node === card));
				if (fromMap) {
					entry.querySelector('[data-view-toggle="timeline"]')?.click();
					if (card) {
						const pane = card.closest('.bus-pane-view');
						if (pane) card.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
					}
				} else {
					const marker = markers.get(id);
					if (marker) { entry.querySelector('[data-view-toggle="map"]')?.click(); map.panTo(marker.getLatLng(), {animate: !matchMedia('(prefers-reduced-motion: reduce)').matches}); marker.openPopup(); }
				}
			};
			pins.forEach((pin, index) => {
				const icon = L.divIcon({className: 'dx-journey-marker dx-journey-marker--pin', html: `<span>${index + 1}</span>`, iconSize: [32,32], iconAnchor: [16,16]});
				const popup = makeLabel(pin.title, pin.time || 'Journey note');
				const button = document.createElement('button'); button.type = 'button'; button.textContent = 'Read this moment →';
				button.addEventListener('click', () => selectPin(pin.id, true)); popup.append(button);
				const marker = L.marker([pin.lat, pin.lng], {icon, title: `${index + 1}. ${pin.title}`, alt: pin.title}).addTo(map).bindPopup(popup,{autoPanPaddingTopLeft:[20,110],autoPanPaddingBottomRight:[20,100]});
				markers.set(pin.id, marker);
			});

            // Published route geometry and stop sequences use the same local proxy as the dashboard.
            const routes=[...new Set((element.dataset.route || '').toUpperCase().match(/[A-Z]*\d+[A-Z]*/g) || [])];
            const routeLayer=L.layerGroup().addTo(map), busLayer=L.layerGroup().addTo(map);
            const sequences=[], note=entry.querySelector('.dx-journey-outline-note');
            const api=new URL('/wp-json/dx-buses/v1/',location.origin);
            const get=async(path)=>{const response=await fetch(new URL(path,api),{credentials:'same-origin'});if(!response.ok)throw new Error('Route temporarily unavailable');return response.json();};
            let busesOn=false,timer=0,busRequest=0;
            const busToggle=entry.querySelector('[data-journey-buses]');
            const refreshBuses=async()=>{
                const revision=++busRequest;clearTimeout(timer);
                if(!busesOn || document.hidden)return;
                const results=await Promise.allSettled(routes.map(route=>get('line-positions/'+encodeURIComponent(route))));
                if(revision!==busRequest || !busesOn)return;
                busLayer.clearLayers();const seen=new Set();let count=0;
                results.forEach((result,index)=>{if(result.status!=='fulfilled')return;(result.value.vehicles || []).forEach(bus=>{
                    const key=bus.registration || bus.vehicleId;if(key && seen.has(key))return;if(key)seen.add(key);
                    const sequence=sequences.find(item=>item.route===routes[index] && item.data.direction===bus.direction) || sequences.find(item=>item.route===routes[index]);
                    const stop=sequence?.data.stops?.find(stop=>stop.id===bus.stopId);if(!stop)return;
                    const label=makeLabel(bus.registration || routes[index], 'Next predicted stop: '+stop.name);
                    const link=document.createElement('a');link.href='/buses/routes/'+routes[index].toLowerCase()+'/?view=tracking&stop='+encodeURIComponent(stop.id);link.textContent='Open Live Tracking →';label.append(link);
                    L.marker([stop.lat,stop.lon],{icon:L.divIcon({className:'dx-journey-bus',html:'<span aria-hidden="true">▣</span>',iconSize:[28,28]}),title:routes[index]+' · '+(bus.registration || 'Bus')}).addTo(busLayer).bindPopup(label);count++;
                });});
                if(busToggle)busToggle.textContent=count?'Hide buses ('+count+')':'Hide buses';
                if(note)note.textContent='Published route and all stops. Buses show their next predicted stop, not live GPS.';
                timer=setTimeout(refreshBuses,30000);
            };
            busToggle?.addEventListener('click',()=>{busesOn=!busesOn;busToggle.setAttribute('aria-pressed',String(busesOn));busToggle.textContent=busesOn?'Hide buses':'Show buses';if(busesOn)refreshBuses();else{busRequest++;clearTimeout(timer);busLayer.clearLayers();}});
            document.addEventListener('visibilitychange',()=>{if(document.hidden){busRequest++;clearTimeout(timer);}else if(busesOn)refreshBuses();});
            window.addEventListener('pagehide',()=>{busesOn=false;busRequest++;clearTimeout(timer);},{once:true});
            Promise.allSettled(routes.flatMap(route=>['inbound','outbound'].map(async direction=>({route,data:await get('route/'+encodeURIComponent(route)+'?direction='+direction)})))).then(results=>{
                const bounds=[],stopsSeen=new Set();let pathCount=0;
                results.forEach(result=>{if(result.status!=='fulfilled')return;const {route,data}=result.value;sequences.push({route,data});
                    const color=/^N/i.test(route)?(data.direction==='outbound'?'#71b9db':'#c6e8f5'):(data.direction==='outbound'?'#ff8992':'#ed2939');
                    const paths=(data.paths || []).filter(path=>Array.isArray(path) && path.length>1);
                    if(paths.length)paths.forEach(path=>{L.polyline(path,{color,weight:4,opacity:.95,lineCap:'round',className:'dx-journey-route-line'}).addTo(routeLayer);bounds.push(...path);pathCount++;});
                    else if(data.stops?.length>1){const points=data.stops.map(stop=>[stop.lat,stop.lon]);L.polyline(points,{color,weight:3,dashArray:'6 8',opacity:.7}).addTo(routeLayer);bounds.push(...points);}
                    (data.stops || []).forEach(stop=>{if(!validPoint(Number(stop.lat),Number(stop.lon)) || stopsSeen.has(stop.id))return;stopsSeen.add(stop.id);
                        const label=makeLabel(stop.name,'Route '+route);const link=document.createElement('a');link.href='/buses/routes/'+route.toLowerCase()+'/?view=tracking&direction='+data.direction+'&stop='+encodeURIComponent(stop.id);link.textContent='Live Tracking at this stop →';label.append(link);
                        L.circleMarker([stop.lat,stop.lon],{radius:4,color,weight:2,fillColor:'#10191c',fillOpacity:1}).addTo(routeLayer).bindPopup(label);});
                });
                element.dataset.routeStops=String(stopsSeen.size);element.dataset.routePaths=String(pathCount);
                if(bounds.length)map.fitBounds(bounds,{padding:[45,70],maxZoom:14});
                if(note)note.textContent=stopsSeen.size?(pathCount?'Published route paths and all stops. Select a numbered pin to follow the diary.':'All route stops; dashed lines approximate the route where a published path is unavailable.'):'Route data is temporarily unavailable. The recorded diary locations remain available.';
                if(busesOn)refreshBuses();
            });
            const full=L.control({position:'topright'});full.onAdd=()=>{const button=L.DomUtil.create('button','dx-journey-fullscreen');button.type='button';button.textContent='Full screen ⛶';L.DomEvent.disableClickPropagation(button);button.onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await element.closest('.bus-map-shell').requestFullscreen().catch(()=>{});};return button;};full.addTo(map);
            document.addEventListener('fullscreenchange',()=>setTimeout(()=>map.invalidateSize(),100));
            entry.querySelectorAll('[data-journey-focus]').forEach(button=>button.addEventListener('click',()=>{entry.querySelector('[data-view-toggle="map"]')?.click();element.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});selectPin(button.dataset.journeyFocus,false);}));

			if (coordinates.length === 1) map.setView(coordinates[0], 13);
			else if(coordinates.length) map.fitBounds(coordinates, {padding: [45,45]});
            else map.setView([51.5074,-.1278],11);
			entry.querySelectorAll('[data-journey-point]').forEach((button) => button.addEventListener('click', () => selectPin(button.dataset.journeyPoint, false)));
			window.addEventListener('resize', () => map.invalidateSize(), {passive: true});
			if ('ResizeObserver' in window) new ResizeObserver(() => map.invalidateSize()).observe(element);
		});

		document.querySelectorAll('[data-dx-poll]').forEach((card) => {
		if (card.closest('.dx-pulse')) return;
			if (card.dataset.pollBound) return;
			card.dataset.pollBound = 'true';
			const form = card.querySelector('[data-poll-form]');
			const status = card.querySelector('[data-poll-status]');
			const retry = card.querySelector('[data-poll-retry]');
			const results = card.querySelector('[data-poll-results]');
			let state, pending = false, closingTimer;
			const render = (next) => {
				state = next;
				card.classList.toggle('is-poll-closed', next.closed);
				card.classList.toggle('is-poll-voted', Boolean(next.voted));
				form.hidden = next.closed || Boolean(next.voted) || !next.configured;
				form.querySelectorAll('input').forEach((input) => { input.disabled = next.closed || Boolean(next.voted) || !next.configured; });
				form.querySelector('button').disabled = !next.configured || next.closed || Boolean(next.voted);
				results.hidden = !next.showResults;
				card.querySelector('[data-poll-deadline-label]').textContent = next.closed ? 'Voting Closed' : 'Voting Closes';
				card.querySelector('[data-poll-results-title]').textContent = next.closed ? 'Final Results' : 'Results So Far';
				next.options.forEach((option) => {
					const row = [...results.querySelectorAll('[data-poll-result]')].find((node) => node.dataset.pollResult === option.key);
					if (!row) return;
					row.querySelector('[data-poll-percent]').textContent = `${option.percent}%`;
					row.querySelector('[data-poll-count]').textContent = `${option.votes} ${option.votes === 1 ? 'vote' : 'votes'}`;
					row.querySelector('.dx-poll-bar span').style.setProperty('--vote-share', `${option.percent}%`);
					row.classList.toggle('is-your-vote', option.key === next.voted);
				});
				card.querySelector('[data-poll-total]').textContent = `${next.total} ${next.total === 1 ? 'vote' : 'votes'} in total`;
				status.textContent = next.message || (next.closed ? 'Voting has closed. These are the final results.' : next.voted ? 'Your vote is counted. Results stay provisional until voting closes.' : next.configured ? 'One choice. One vote. Have your say.' : 'Voting will open when this poll is ready.');
				clearTimeout(closingTimer);
				if (!next.closed && next.closesAt) {
					const remaining = new Date(next.closesAt).getTime() - Date.now();
					closingTimer = setTimeout(() => { if (document.hidden) return; load(); }, Math.max(1500, Math.min(remaining + 300, 2147480000)));
				}
			};
			const request = async (vote) => {
				if (pending) return;
				pending = true; retry.hidden = true; card.setAttribute('aria-busy', 'true');
				if (vote) form.querySelector('button').disabled = true;
				try {
					const endpoint = new URL(card.dataset.pollEndpoint, location.href);
					if (endpoint.origin !== location.origin) throw new Error('The poll address could not be verified.');
					const response = await fetch(endpoint, {
						method: vote ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store',
						headers: {'Accept': 'application/json', ...(card.dataset.restNonce ? {'X-WP-Nonce': card.dataset.restNonce} : {}), ...(vote ? {'Content-Type': 'application/json'} : {})},
						...(vote ? {body: JSON.stringify({choice: vote, token: state?.token || ''})} : {}),
					});
					const data = await response.json();
					if (!response.ok && !(response.status === 409 && Array.isArray(data.options))) throw new Error(data.message || 'The poll could not be loaded. Please try again.');
					if (!Array.isArray(data.options)) throw new Error('The poll response was incomplete. Please try again.');
					render(data);
					if (vote && data.showResults) card.querySelector('[data-poll-results-title]').focus({preventScroll: true});
				} catch (error) {
					status.textContent = error.message || 'The poll is temporarily unavailable. Please try again.';
					retry.hidden = false;
					if (state?.configured && !state.closed && !state.voted) form.querySelector('button').disabled = false;
				} finally { pending = false; card.removeAttribute('aria-busy'); }
			};
			const load = () => request();
			form.addEventListener('submit', (event) => {
				event.preventDefault();
				if (!state || !form.reportValidity()) return;
				status.textContent = 'Counting your vote…';
				request(new FormData(form).get('choice'));
			});
			retry.addEventListener('click', load);
			document.addEventListener('visibilitychange', () => { if (!document.hidden && state?.closesAt && !state.closed && Date.now() >= new Date(state.closesAt).getTime()) load(); });
			load();
		});
	});
})();
;

// Existing shared theme controllers retain their internal initialization order.
// Theme entry: emitted as build/index.js and build/index.css.

// faq-motion — private module scope.
const { initFaqMotion } = (() => {
	/** Smooth native FAQ disclosure motion, including interrupted closing transitions. */
	function initFaqMotion() {
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

		document.querySelectorAll(".dx-faq-item").forEach((detail) => {
			const summary = detail.querySelector(":scope > summary");
			const answer = detail.querySelector(":scope > .dx-faq-answer");
			if (!summary || !answer || detail.dataset.faqMotionBound) return;
			detail.dataset.faqMotionBound = "true";
			detail.classList.add("is-faq-motion");

			let expanded = detail.open;
			let heightMotion = null;
			let answerMotion = null;
			let revision = 0;
			detail.dataset.faqExpanded = String(expanded);

			const cancelMotion = () => {
				if (heightMotion) {
					heightMotion.onfinish = null;
					heightMotion.cancel();
					heightMotion = null;
				}
				answerMotion?.cancel();
				answerMotion = null;
			};

			const settle = () => {
				cancelMotion();
				detail.open = expanded;
				detail.style.height = "";
				detail.style.overflow = "";
				delete detail.dataset.faqAnimating;
			};

			const animateTo = (nextExpanded) => {
				expanded = nextExpanded;
				detail.dataset.faqExpanded = String(expanded);
				const currentRevision = ++revision;
				if (reducedMotion.matches || typeof detail.animate !== "function") {
					settle();
					return;
				}

				// Read the current painted state before cancelling so repeated clicks reverse smoothly.
				const startHeight = detail.getBoundingClientRect().height;
				const startOpacity = detail.open
					? Number.parseFloat(getComputedStyle(answer).opacity)
					: 0;
				cancelMotion();
				detail.open = true;
				detail.style.height = "auto";
				const expandedHeight = detail.getBoundingClientRect().height;
				const style = getComputedStyle(detail);
				const inset = [
					"borderTopWidth",
					"borderBottomWidth",
					"paddingTop",
					"paddingBottom",
				].reduce(
					(total, property) =>
						total + (Number.parseFloat(style[property]) || 0),
					0,
				);
				const collapsedHeight = summary.getBoundingClientRect().height + inset;
				const endHeight = expanded ? expandedHeight : collapsedHeight;
				const distance = Math.abs(endHeight - startHeight);
				const duration = Math.max(
					140,
					Math.min(
						380,
						(380 * distance) / Math.max(1, expandedHeight - collapsedHeight),
					),
				);

				detail.style.height = `${startHeight}px`;
				detail.style.overflow = "hidden";
				detail.dataset.faqAnimating = "true";
				const timing = {
					duration,
					easing: "cubic-bezier(0.22, 1, 0.36, 1)",
					fill: "both",
				};
				heightMotion = detail.animate(
					[{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
					timing,
				);
				answerMotion = answer.animate(
					[{ opacity: startOpacity }, { opacity: expanded ? 1 : 0 }],
					timing,
				);
				heightMotion.onfinish = () => {
					if (currentRevision === revision) settle();
				};
			};

			summary.addEventListener("click", (event) => {
				if (event.target.closest("a, button, input, select, textarea")) return;
				event.preventDefault();
				animateTo(!expanded);
			});

			// Keep the native open state in sync with external attribute changes.
			detail.addEventListener("toggle", () => {
				if (heightMotion) return;
				expanded = detail.open;
				detail.dataset.faqExpanded = String(expanded);
			});

			if (typeof ResizeObserver === "function") {
				const contentSize = new ResizeObserver(() => {
					if (heightMotion) animateTo(expanded);
				});
				contentSize.observe(summary);
				contentSize.observe(answer);
			}
			reducedMotion.addEventListener("change", () => {
				if (reducedMotion.matches) settle();
			});
		});
	}
	return { initFaqMotion };
})();

// motion-refinements — private module scope.
const { initFooterScrollMotion, initN118PortraitMotion } = (() => {
	/** Horizontal footer lettering follows scroll direction without an idle animation loop. */
	function initFooterScrollMotion() {
		const wordmark = document.querySelector(".dx-footer-wordmark");
		const track = wordmark?.querySelector(".dx-footer-wordmark-track");
		if (!track || track.dataset.motionReady) return;
		track.dataset.motionReady = "true";
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let period = 0,
			phase = 0,
			lastY = scrollY,
			pending = 0,
			frame = 0,
			inView = false;
		const paint = () => {
			frame = 0;
			if (reduced.matches) {
				pending = 0;
				track.style.setProperty("--dx-wordmark-x", "0px");
				return;
			}
			if (period) {
				phase = (((phase - pending * 0.45) % period) + period) % period;
				track.style.setProperty(
					"--dx-wordmark-x",
					(-period + phase).toFixed(2) + "px",
				);
			}
			pending = 0;
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(paint);
		};
		const measure = () => {
			const first = track.firstElementChild;
			if (!first) return;
			const normalized = period ? phase / period : 0;
			period =
				first.getBoundingClientRect().width +
				(parseFloat(getComputedStyle(track).columnGap) || 0);
			if (!period) return;
			phase = normalized * period;
			const copies = Math.max(3, Math.ceil(wordmark.clientWidth / period) + 3);
			while (track.children.length < copies)
				track.append(first.cloneNode(true));
			while (track.children.length > copies) track.lastElementChild.remove();
			schedule();
		};
		const visibility = new IntersectionObserver(
			(entries) => {
				inView = entries[0].isIntersecting;
				lastY = scrollY;
			},
			{ rootMargin: "120px" },
		);
		visibility.observe(wordmark.closest("footer") || wordmark);
		addEventListener(
			"scroll",
			() => {
				const current = scrollY,
					delta = current - lastY;
				lastY = current;
				if (reduced.matches || !inView || delta === 0) return;
				wordmark.dataset.scrollDirection = delta > 0 ? "down" : "up";
				pending += Math.max(-180, Math.min(180, delta));
				schedule();
			},
			{ passive: true },
		);
		const sizeObserver = new ResizeObserver(measure);
		sizeObserver.observe(wordmark);
		document.fonts?.ready.then(measure);
		reduced.addEventListener("change", () => {
			phase = 0;
			pending = 0;
			lastY = scrollY;
			schedule();
		});
		measure();
	}

	/** Let the N118 portrait travel more slowly than the hero while scrolling. */
	function initN118PortraitMotion() {
		const portrait = document.querySelector(".dx-n118 .dx-about-portrait");
		const hero = portrait?.closest(".dx-about-hero");
		if (!hero || portrait.dataset.parallaxReady) return;
		portrait.dataset.parallaxReady = "true";
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let visible = true,
			frame = 0;
		const paint = () => {
			frame = 0;
			if (!visible && !reduced.matches) return;
			const phone = innerWidth <= 767;
			const offset = reduced.matches
				? 0
				: Math.max(
						-16,
						Math.min(
							phone ? 36 : 90,
							-hero.getBoundingClientRect().top * (phone ? 0.075 : 0.15),
						),
				  );
			portrait.style.setProperty(
				"--dx-n118-portrait-y",
				offset.toFixed(2) + "px",
			);
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(paint);
		};
		new IntersectionObserver(
			(entries) => {
				visible = entries[0].isIntersecting;
				if (visible) schedule();
			},
			{ rootMargin: "120px" },
		).observe(hero);
		addEventListener("scroll", schedule, { passive: true });
		addEventListener("resize", schedule, { passive: true });
		reduced.addEventListener("change", schedule);
		paint();
	}
	return { initFooterScrollMotion, initN118PortraitMotion };
})();

// photo-orbit — private module scope.
const { initPhotoOrbit } = (() => {
	const SVG_NS = "http://www.w3.org/2000/svg";

	/** A photo's own EXIF engraving follows the hero's slideshow and scroll position. */
	function initPhotoOrbit() {
		const heroes = document.querySelectorAll(
			".service-detail--photography .service-detail-hero,.dx-photo-hero",
		);
		if (!heroes.length) return;
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		const photoKey = (source) => {
			try {
				return new URL(source, location.href).pathname
					.replace(/-\d+x\d+(?=\.[^.]+$)/, "")
					.replace(/-scaled(?=\.[^.]+$)/, "");
			} catch {
				return "";
			}
		};
		const gallery = new Map();
		(window.DXB?.photos || []).forEach((photo) => {
			[photo.full, photo.image].filter(Boolean).forEach((src) => {
				gallery.set(photoKey(src), photo.technical || {});
			});
		});
		const svgElement = (tag, attributes = {}) => {
			const node = document.createElementNS(SVG_NS, tag);
			Object.entries(attributes).forEach(([key, value]) =>
				node.setAttribute(key, value),
			);
			return node;
		};
		const engraving = (technical) => {
			const fields = [
				"Camera",
				"Focal length",
				"Aperture",
				"ISO",
				"Shutter",
				"Dimensions",
			];
			const values = fields
				.filter((key) => technical[key] && typeof technical[key] !== "object")
				.map((key) => `${key} ${technical[key]}`.toUpperCase());
			if (!values.length) return "";
			const phrase = values.join(" · ") + " · ";
			return phrase.repeat(Math.max(1, Math.ceil(115 / phrase.length)));
		};
		const irisPath = (radius) => {
			const point = (angle) => `${(250 + Math.cos(angle * Math.PI / 180) * radius).toFixed(2)} ${(250 + Math.sin(angle * Math.PI / 180) * radius).toFixed(2)}`;
			return `M250 105A145 145 0 0 1 375.57 177.5L${point(5)}L${point(-55)}Z`;
		};
		const instances = [];
		heroes.forEach((hero, index) => {
			if (hero.dataset.photoOrbitReady) return;
			hero.dataset.photoOrbitReady = "true";
			const orbit = document.createElement("div");
			orbit.className = "dx-photo-orbit";
			orbit.setAttribute("aria-hidden", "true");
			const svg = svgElement("svg", {
				viewBox: "0 0 500 500",
				focusable: "false",
			});
			const defs = svgElement("defs");
			const pathId = `dx-photo-orbit-path-${index}`;
			defs.append(
				svgElement("path", {
					id: pathId,
					d: "M250,28 a222,222 0 1,1 0,444 a222,222 0 1,1 0,-444",
				}),
			);
			svg.append(defs);
			const shell = svgElement("g", { class: "dx-lens-shell" });
			[248, 241, 235, 208, 201, 192, 154, 144].forEach((r) =>
				shell.append(svgElement("circle", { cx: 250, cy: 250, r })),
			);
			svg.append(shell);
			const ticks = svgElement("g", { class: "dx-lens-ticks" });
			for (let tick = 0; tick < 120; tick++) {
				const angle = (tick * 3 * Math.PI) / 180,
					outside = 248,
					inside = tick % 5 === 0 ? 239 : 244;
				ticks.append(
					svgElement("path", {
						d: `M${250 + Math.sin(angle) * inside} ${
							250 - Math.cos(angle) * inside
						}L${250 + Math.sin(angle) * outside} ${
							250 - Math.cos(angle) * outside
						}`,
					}),
				);
			}
			svg.append(ticks);
			const focus = svgElement("g", { class: "dx-lens-focus" });
			focus.append(
				svgElement("circle", {
					class: "dx-lens-shell",
					cx: 250,
					cy: 250,
					r: 184,
					"stroke-dasharray": "1 10",
				}),
			);
			const marker = svgElement("path", {
				class: "dx-lens-marker",
				d: "M250 60l-4 8h8Z",
			});
			focus.append(marker);
			["FOCUS / ∞", "DX / OPTICS"].forEach((value, i) => {
				const label = svgElement("text", {
					class: "dx-lens-label",
					x: 250,
					y: i ? 426 : 82,
					"text-anchor": "middle",
				});
				label.textContent = value;
				focus.append(label);
			});
			svg.append(
				focus,
				svgElement("circle", {
					class: "dx-lens-glass",
					cx: 250,
					cy: 250,
					r: 145,
				}),
			);
			const aperture = svgElement("g", { class: "dx-lens-aperture" });
			for (let blade = 0; blade < 6; blade++)
				aperture.append(
					svgElement("path", {
						d: irisPath(92),
						transform: `rotate(${blade * 60} 250 250)`,
					}),
				);
			svg.append(aperture);

			const layers = [0, 1].map(() => {
				const layer = svgElement("g", { class: "dx-photo-orbit__layer" });
				const text = svgElement("text", {
					textLength: "1370",
					lengthAdjust: "spacing",
				});
				const path = svgElement("textPath", {
					href: `#${pathId}`,
					startOffset: "0",
				});
				text.append(path);
				layer.append(text);
				svg.append(layer);
				return { layer, text, path };
			});
			orbit.append(svg);
			hero.append(orbit);
			let current = "",
				active = 1,
				syncFrame = 0;
			const sourceImage = () => {
				if (hero.classList.contains("dx-photo-hero")) {
					return hero.querySelector(".dx-page-hero-art:not(.dx-slide-hidden)");
				}
				return (
					hero.querySelector(".dx-service-slides img.is-visible") ||
					hero.querySelector(".service-detail-art img")
				);
			};
			const syncPhoto = () => {
				syncFrame = 0;
				const image = sourceImage();
				if (!image) return;
				let technical =
					gallery.get(photoKey(image.currentSrc || image.src)) || {};
				if (image.dataset.photoTechnical) {
					try {
						technical = JSON.parse(image.dataset.photoTechnical);
					} catch {
						/* No invented camera values. */
					}
				}
				const value = engraving(technical);
				if (value === current) return;
				current = value;
				if (!value) {
					orbit.classList.remove("is-ready");
					return;
				}
				const next = 1 - active;
				layers[next].path.textContent = value;
				layers[next].text.style.fontSize = `${Math.min(
					16,
					1370 / (value.length * 0.7),
				).toFixed(2)}px`;
				layers[active].layer.classList.remove("is-active");
				layers[next].layer.classList.add("is-active");
				active = next;
				orbit.classList.add("is-ready");
			};
			const scheduleSync = () => {
				if (!syncFrame) syncFrame = requestAnimationFrame(syncPhoto);
			};
			new MutationObserver((records) => {
				if (records.some((record) => !orbit.contains(record.target)))
					scheduleSync();
			}).observe(hero, {
				subtree: true,
				childList: true,
				attributes: true,
				attributeFilter: ["class", "src", "srcset", "data-photo-technical"],
			});
			hero.addEventListener("load", scheduleSync, true);
			instances.push({ hero, orbit, aperture, visible: true, radius: -1 });
			syncPhoto();
		});
		if (!instances.length) return;
		let frame = 0;
		const paint = () => {
			frame = 0;
			instances.forEach((instance) => {
				const { hero, orbit, aperture, visible } = instance;
				if (!visible && !reduced.matches) return;
				const rect = hero.getBoundingClientRect();
				const travel = reduced.matches ? 0 : -rect.top;
				const progress = Math.max(0, Math.min(1, travel / Math.max(320, rect.height * 0.75)));
				const eased = progress * progress * (3 - 2 * progress);
				const radius = Math.round((92 - 87 * eased) * 100) / 100;
				if (radius !== instance.radius) {
					[...aperture.children].forEach((blade) => blade.setAttribute("d", irisPath(radius)));
					instance.radius = radius;
					orbit.style.setProperty("--dx-lens-opening", `${radius}`);
				}
				orbit.style.setProperty(
					"--dx-lens-focus-turn",
					`${(travel * -0.035).toFixed(2)}deg`,
				);
				orbit.style.setProperty(
					"--dx-lens-aperture-turn",
					`${(travel * 0.025).toFixed(2)}deg`,
				);
				orbit.style.setProperty(
					"--dx-lens-aperture-scale",
					"1",
				);
				orbit.style.setProperty(
					"--dx-photo-orbit-turn",
					`${(-24 + travel * 0.065).toFixed(2)}deg`,
				);
				orbit.style.setProperty(
					"--dx-photo-orbit-y",
					`${Math.max(-35, Math.min(35, travel * 0.09)).toFixed(2)}px`,
				);
			});
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(paint);
		};
		const visibility = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					const instance = instances.find(({ hero }) => hero === entry.target);
					if (instance) instance.visible = entry.isIntersecting;
				});
				schedule();
			},
			{ rootMargin: "100px" },
		);
		instances.forEach(({ hero }) => visibility.observe(hero));
		addEventListener("scroll", schedule, { passive: true });
		addEventListener("resize", schedule);
		reduced.addEventListener("change", schedule);
		schedule();
	}
	return { initPhotoOrbit };
})();

// instagram — private module scope.
const { initInstagramProfiles } = (() => {
	/** Use Instagram's own public-profile renderer; retain profile links if unavailable. */
	function initInstagramProfiles() {
		const sections = [...document.querySelectorAll("[data-instagram-profile]")];
		if (!sections.length) return;
		let scriptPromise;
		const loadRenderer = () => {
			if (window.instgrm?.Embeds) return Promise.resolve();
			if (scriptPromise) return scriptPromise;
			scriptPromise = new Promise((resolve, reject) => {
				let script = document.querySelector(
					'script[src="https://www.instagram.com/embed.js"]',
				);
				if (!script) {
					script = document.createElement("script");
					script.src = "https://www.instagram.com/embed.js";
					script.async = true;
					script.dataset.dxInstagram = "true";
					document.head.append(script);
				}
				script.addEventListener("load", resolve, { once: true });
				script.addEventListener("error", reject, { once: true });
			});
			return scriptPromise;
		};
		const start = (section) => {
			if (section.dataset.instagramReady) return;
			section.dataset.instagramReady = "true";
			const feed = section.querySelector("[data-instagram-feed]");
			const embed = section.querySelector("[data-instagram-embed]");
			const message = section.querySelector("[data-instagram-message]");
			let timeout;
			const setState = (state) => {
				feed.dataset.state = state;
				message.textContent =
					state === "loading"
						? "Loading Instagram…"
						: state === "loaded"
						? "On Instagram"
						: "Open Instagram to see the latest posts.";
				if (state !== "loading") clearTimeout(timeout);
			};
			setState("loading");
			const observer = new MutationObserver(() => {
				const frame = embed.querySelector("iframe");
				if (!frame) return;
				frame.title = `Instagram profile: @${section.dataset.instagramProfile}`;
				frame.inert = true;
				// The iframe remains the official Instagram UI; a loaded embed can still
				// show an account's privacy/embedding restriction, so keep the profile link.
				frame.addEventListener("load", () => {
					frame.inert = false;
					setState("loaded");
				}, {
					once: true,
				});
				observer.disconnect();
			});
			observer.observe(embed, { childList: true, subtree: true });
			timeout = setTimeout(() => setState("unavailable"), 14000);
			loadRenderer()
				.then(() => window.instgrm?.Embeds?.process())
				.catch(() => setState("unavailable"));
		};
		if (!("IntersectionObserver" in window)) {
			sections.forEach(start);
			return;
		}
		const visibility = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) return;
					visibility.unobserve(entry.target);
					start(entry.target);
				});
			},
			{ rootMargin: "350px" },
		);
		sections.forEach((section) => visibility.observe(section));
	}
	return { initInstagramProfiles };
})();

// contact-canvas — private module scope.
const { initContactCanvas } = (() => {
	// The page owns its artwork so the form shares the same full-width canvas.
	function initContactCanvas() {
		const page = document.querySelector(".dx-contact-page");
		if (!page || page.dataset.contactCanvasReady) return;
		page.dataset.contactCanvasReady = "true";
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let scheduled = false;
		let visible = true;
		const paint = () => {
			scheduled = false;
			if (reduced.matches) {
				page.style.setProperty("--dx-contact-drift", "0px");
				return;
			}
			if (!visible) return;
			const rect = page.getBoundingClientRect();
			const strength = innerWidth < 768 ? 0.04 : 0.07;
			const drift = Math.max(-60, Math.min(60, -rect.top * strength));
			page.style.setProperty("--dx-contact-drift", `${drift.toFixed(1)}px`);
		};
		const schedule = () => {
			if (scheduled) return;
			scheduled = true;
			requestAnimationFrame(paint);
		};
		if ("IntersectionObserver" in window) {
			const observer = new IntersectionObserver(([entry]) => {
				visible = entry.isIntersecting;
				if (visible) schedule();
			});
			observer.observe(page);
		}
		addEventListener("scroll", schedule, { passive: true });
		addEventListener("resize", schedule, { passive: true });
		reduced.addEventListener("change", schedule);
		schedule();
	}
	return { initContactCanvas };
})();

// services-hover — private module scope.
const { initServicesHover } = (() => {
	/** Decorative previews behind the existing Beyond digital service layout. */
	function initServicesHover() {
		const section = document.querySelector(
			"#physical-services.dx-physical-services",
		);
		if (!section || section.dataset.servicesHoverReady) return;
		const articles = [...section.querySelectorAll(":scope > div > article")];
		const links = articles.map((article) => article.querySelector("a.dx-cta"));
		if (links.length < 2 || links.some((link) => !link)) return;
		section.dataset.servicesHoverReady = "true";

		const stylesheet = document.querySelector("link#dxndre-theme-css");
		const themeBase = stylesheet
			? new URL("../", stylesheet.href)
			: new URL("/wp-content/themes/dxndre/", location.href);
		const sources = [
			new URL("../../uploads/2026/01/on-the-gym-floor.jpeg", themeBase).href,
			new URL("assets/img/photography-portrait-illustrated.webp", themeBase)
				.href,
		];
		const backdrop = document.createElement("figure");
		backdrop.className = "dx-services-preview";
		backdrop.setAttribute("aria-hidden", "true");
		const layers = sources.map((source, index) => {
			const layer = document.createElement("div");
			layer.className = "dx-services-preview__layer";
			layer.dataset.preview = index === 0 ? "fitness" : "photography";
			const image = document.createElement("img");
			image.alt = "";
			image.loading = "lazy";
			image.decoding = "async";
			image.src = source;
			layer.append(image);
			backdrop.append(layer);
			return { layer, image };
		});
		section.prepend(backdrop);
		section.classList.add("has-services-preview");

		const touch = matchMedia("(hover: none), (pointer: coarse)");
		let pointerIndex = -1;
		let focusIndex = -1;
		let touchIndex = 0;
		let requestedIndex = -1;
		let visibleIndex = -1;

		const paint = () => {
			// Keep the current photograph visible until the replacement has decoded.
			if (
				requestedIndex >= 0 &&
				(!layers[requestedIndex].image.complete ||
					!layers[requestedIndex].image.naturalWidth)
			)
				return;
			visibleIndex = requestedIndex;
			layers.forEach(({ layer }, index) =>
				layer.classList.toggle("is-active", index === visibleIndex),
			);
			section.dataset.servicePreview =
				visibleIndex < 0
					? "none"
					: visibleIndex === 0
					? "fitness"
					: "photography";
		};
		const update = () => {
			requestedIndex =
				pointerIndex >= 0
					? pointerIndex
					: focusIndex >= 0
					? focusIndex
					: touch.matches
					? touchIndex
					: -1;
			paint();
		};
		layers.forEach(({ image }) => image.addEventListener("load", paint));
		links.forEach((link, index) => {
			link.addEventListener("pointerenter", (event) => {
				if (event.pointerType === "touch") return;
				pointerIndex = index;
				update();
			});
			link.addEventListener("pointerleave", () => {
				pointerIndex = -1;
				update();
			});
			link.addEventListener("focus", () => {
				focusIndex = index;
				update();
			});
			link.addEventListener("blur", () => {
				focusIndex = -1;
				update();
			});
		});

		// Touch visitors see a preview for the card currently in view, with no extra tap.
		if ("IntersectionObserver" in window) {
			const visibility = new Map();
			const cardObserver = new IntersectionObserver(
				(entries) => {
					entries.forEach((entry) =>
						visibility.set(entry.target, entry.intersectionRatio),
					);
					if (!touch.matches) return;
					const candidate = articles
						.map((article, index) => ({
							index,
							ratio: visibility.get(article) || 0,
							distance: Math.abs(
								article.getBoundingClientRect().top +
									article.getBoundingClientRect().height / 2 -
									innerHeight / 2,
							),
						}))
						.sort((a, b) => b.ratio - a.ratio || a.distance - b.distance)[0];
					if (candidate?.ratio > 0) touchIndex = candidate.index;
					update();
				},
				{ threshold: [0, 0.25, 0.5, 0.75, 1] },
			);
			articles.forEach((article) => cardObserver.observe(article));
		}
		touch.addEventListener("change", update);
		update();
	}
	return { initServicesHover };
})();

// service-index-motion — private module scope.
const { initServiceIndexMotion } = (() => {
	// Keep each link row in the same place while its surface opens to full width.
	function initServiceIndexMotion() {
		const bars = [...document.querySelectorAll(
			".dx-service-index,.dxf-nav,.dxb-nav,.dx-section-nav,.cv-nav",
		)];
		const header = document.getElementById("header");
		if (!bars.length || !header || header.dataset.serviceIndexMotionReady) return;
		header.dataset.serviceIndexMotionReady = "true";
		const root = document.documentElement;
		const wordmark = header.querySelector(".navbar-brand");
		const headerContainer = header.querySelector(":scope > .container");
		const reviewRail = matchMedia("(min-width: 768px)");
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0;
		let followUntil = 0;
		let needsMeasure = true;
		let lastOffset = "";
		const entries = bars.map((bar) => {
			let slot = bar.parentElement;
			if (!slot.matches(".dx-section-nav-slot,.dx-secondary-nav-slot")) {
				slot = document.createElement("div");
				bar.before(slot);
				slot.append(bar);
			}
			slot.classList.add("dx-secondary-nav-slot");
			const inner = document.createElement("div");
			inner.className = "dx-secondary-nav__inner";
			while (bar.firstChild) inner.append(bar.firstChild);
			bar.append(inner);
			bar.dataset.secondaryDockReady = "true";
			inner.tabIndex = -1;
			return {
				bar, slot, inner,
				limit: bar.closest(".dx-services-editorial,.dx-fitness,.dxb,.cv-experience,#main"),
				marginTop: 0, marginBottom: 0, inset: 0, width: 0, height: 0,
				activeLink: null, activeWidth: 0, activeDocked: false,
			};
		});
		const measure = (entry) => {
			const { bar, slot } = entry;
			const stuck = bar.classList.contains("dx-secondary-nav-stuck");
			const nativeStates = ["is-stuck", "is-docked"].filter((name) => bar.classList.contains(name));
			bar.classList.remove("dx-secondary-nav", "dx-secondary-nav-stuck", ...nativeStates);
			bar.style.removeProperty("left");
			bar.style.removeProperty("width");
			const style = getComputedStyle(bar);
			const natural = bar.getBoundingClientRect();
			const slotRect = slot.getBoundingClientRect();
			const padding = ["Top", "Right", "Bottom", "Left"].map((side) => style[`padding${side}`]);
			entry.marginTop = parseFloat(style.marginTop) || 0;
			entry.marginBottom = parseFloat(style.marginBottom) || 0;
			entry.inset = natural.left - slotRect.left;
			entry.width = natural.width;
			bar.style.setProperty("--dx-secondary-row-gap", style.columnGap);
			bar.style.setProperty("--dx-secondary-row-padding", padding.join(" "));
			bar.style.setProperty("--dx-secondary-row-padding-top", padding[0]);
			bar.style.setProperty("--dx-secondary-top-border", style.borderTopWidth);
			bar.classList.add("dx-secondary-nav", ...nativeStates);
			entry.height = bar.getBoundingClientRect().height;
			if (stuck) bar.classList.add("dx-secondary-nav-stuck");
		};
		const revealActiveLink = (entry, stuck) => {
			const { inner } = entry;
			const active = inner.querySelector('a[aria-current]:not([aria-current="false"])');
			const width = inner.clientWidth;
			if (active === entry.activeLink && width === entry.activeWidth && stuck === entry.activeDocked) return;
			entry.activeLink = active;
			entry.activeWidth = width;
			entry.activeDocked = stuck;
			if (!active || !width || inner.scrollWidth <= width) return;

			const left = inner.getBoundingClientRect().left + inner.clientLeft;
			const bounds = active.getBoundingClientRect();
			const right = left + width;
			const start = left + parseFloat(getComputedStyle(inner).paddingLeft);
			const delta = bounds.left < left ? bounds.left - start :
				bounds.right > right ? bounds.right - right + 8 : 0;
			if (Math.abs(delta) > 1) inner.scrollBy({ left: delta, behavior: reduced.matches ? "instant" : "smooth" });
		};
		const paint = () => {
			frame = 0;
			if (needsMeasure) {
				entries.forEach(measure);
				needsMeasure = false;
			}
			// Read the transformed bottom every frame of the header's own transition.
			// A hidden header therefore leaves no empty strip above the secondary nav.
			const offset = Math.max(0, header.getBoundingClientRect().bottom);
			const value = `${offset.toFixed(2)}px`;
			if (lastOffset !== value) {
				root.style.setProperty("--dx-service-index-offset", value);
				lastOffset = value;
			}
			const viewportWidth = root.clientWidth || innerWidth;
			const headerBounds = headerContainer?.getBoundingClientRect();
			const wordmarkBounds = wordmark?.getBoundingClientRect();
			const compact = header.classList.contains("dx-header-compact") || header.classList.contains("scrolled");
			const compactGutter = headerBounds ? headerBounds.left + 12 : 0;
			const wordmarkLeft = compact && wordmarkBounds?.width ? wordmarkBounds.left : compactGutter;
			entries.forEach((entry) => {
				const { bar, slot } = entry;
				if (reviewRail.matches && bar.classList.contains("dx-review-section-nav")) {
					slot.style.height = "";
					bar.classList.remove("dx-secondary-nav-stuck");
					return;
				}
				const slotRect = slot.getBoundingClientRect();
				const stuck = slotRect.top + entry.marginTop <= offset + 0.5;
				const left = stuck ? wordmarkLeft : slotRect.left + entry.inset;
				bar.style.setProperty("--dx-secondary-wordmark-padding", `${Math.max(0, wordmarkLeft - left).toFixed(2)}px`);
				const width = stuck ? Math.max(0, viewportWidth - 2 * left) : entry.width;
				bar.style.setProperty("--dx-secondary-native-left", `${left.toFixed(2)}px`);
				bar.style.setProperty("--dx-secondary-native-width", `${width.toFixed(2)}px`);
				bar.style.setProperty("--dx-secondary-bleed-left", `${(-left).toFixed(2)}px`);
				bar.style.setProperty("--dx-secondary-bleed-right", `${(-(viewportWidth - left - width)).toFixed(2)}px`);
				const height = bar.getBoundingClientRect().height || entry.height;
				entry.height = height;
				// This slot has the same height before, during and after the hand-off.
				slot.style.height = stuck ? `${height + entry.marginTop + entry.marginBottom}px` : "";
				bar.classList.toggle("dx-secondary-nav-stuck", stuck);
				const end = (entry.limit || slot.parentElement).getBoundingClientRect().bottom;
				const top = stuck ? Math.min(offset, end - height) : offset;
				bar.style.setProperty("--dx-secondary-nav-top", `${top.toFixed(2)}px`);
				bar.style.top = `${top.toFixed(2)}px`;
				const cv = bar.closest(".cv-experience");
				if (cv) cv.style.setProperty("--cv-nav-height", `${height.toFixed(2)}px`);
				revealActiveLink(entry, stuck);
			});
			if (!reduced.matches && performance.now() < followUntil) frame = requestAnimationFrame(paint);
		};
		const schedule = (duration = 0) => {
			if (!reduced.matches) followUntil = Math.max(followUntil, performance.now() + duration);
			if (!frame) frame = requestAnimationFrame(paint);
		};
		const activeLinks = new MutationObserver(() => schedule());
		entries.forEach(({ inner }) => activeLinks.observe(inner, {
			subtree: true, attributes: true, attributeFilter: ["aria-current"],
		}));
		new MutationObserver(() => schedule(600)).observe(header, {
			attributes: true, attributeFilter: ["class", "style"],
		});
		new MutationObserver(() => schedule(600)).observe(document.body, {
			attributes: true, attributeFilter: ["class"],
		});
		const toggle = document.getElementById("dx-menu-toggle");
		if (toggle) new MutationObserver(() => schedule(600)).observe(toggle, {
			attributes: true, attributeFilter: ["aria-expanded"],
		});
		if ("ResizeObserver" in window) {
			new ResizeObserver(() => schedule(100)).observe(header);
			const rows = new ResizeObserver(() => schedule());
			entries.forEach(({ inner }) => rows.observe(inner));
		}
		const isHeaderMotion = (event) => event.target === header &&
			["transform", "padding-top", "padding-bottom", "height"].includes(event.propertyName);
		header.addEventListener("transitionrun", (event) => { if (isHeaderMotion(event)) schedule(600); });
		header.addEventListener("transitionend", (event) => { if (isHeaderMotion(event)) schedule(); });
		header.addEventListener("transitioncancel", (event) => { if (isHeaderMotion(event)) schedule(); });
		addEventListener("scroll", () => schedule(), { passive: true });
		addEventListener("resize", () => { needsMeasure = true; schedule(600); }, { passive: true });
		addEventListener("pageshow", () => schedule(600));
		reduced.addEventListener("change", () => { followUntil = 0; schedule(); });
		paint();
	}
	return { initServiceIndexMotion };
})();

// fitness-story — private module scope.
const { initFitnessStory } = (() => {
	/** Keep the long-form story index aligned with the visible navigation stack. */
	function initFitnessStory() {
		const story = document.querySelector("#fitness-story.dxf-story--longform");
		const contents = story?.querySelector(".dxf-story-contents");
		if (!story || !contents || story.dataset.fitnessStoryReady) return;
		const chapters = [
			...story.querySelectorAll(".dxf-story-article .dxf-story-chapter[id]"),
		];
		const byId = new Map(chapters.map((chapter) => [chapter.id, chapter]));
		const links = [...contents.querySelectorAll('a[href^="#"]')].filter(
			(link) => byId.has(link.hash.slice(1)),
		);
		const jumpLinks = [
			...story.querySelectorAll('a[href^="#fitness-story-"]'),
		].filter((link) => byId.has(link.hash.slice(1)));
		if (!chapters.length || !links.length) return;
		story.dataset.fitnessStoryReady = "true";
		const header = document.getElementById("header");
		const fitnessNav = document.querySelector(".dx-fitness .dxf-nav");
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0;
		let followUntil = 0;
		let lastOffset = "";
		let navigation = 0;
		const stackOffset = () => {
			let bottom = Math.max(0, header?.getBoundingClientRect().bottom || 0);
			if (fitnessNav) {
				const rect = fitnessNav.getBoundingClientRect();
				// Count only the portion docked beside the visible main header.
				if (rect.height && rect.top <= bottom + 1 && rect.bottom > 0)
					bottom = Math.max(bottom, rect.bottom);
			}
			return bottom + 24;
		};
		const paint = () => {
			frame = 0;
			const offset = stackOffset();
			const value = `${offset.toFixed(2)}px`;
			if (value !== lastOffset) {
				story.style.setProperty("--dxf-story-nav-offset", value);
				lastOffset = value;
			}
			let active = chapters[0];
			for (const chapter of chapters) {
				if (chapter.getBoundingClientRect().top <= offset + 8) active = chapter;
				else break;
			}
			links.forEach((link) => {
				if (link.hash === `#${active.id}`)
					link.setAttribute("aria-current", "location");
				else link.removeAttribute("aria-current");
			});
			if (!reduced.matches && performance.now() < followUntil)
				frame = requestAnimationFrame(paint);
		};
		const schedule = (duration = 0) => {
			if (!reduced.matches)
				followUntil = Math.max(followUntil, performance.now() + duration);
			if (!frame) frame = requestAnimationFrame(paint);
		};
		const cancelNavigation = () => {
			if (navigation) cancelAnimationFrame(navigation);
			navigation = 0;
		};
		jumpLinks.forEach((link) => {
			link.addEventListener("click", (event) => {
				if (
					event.button ||
					event.metaKey ||
					event.ctrlKey ||
					event.shiftKey ||
					event.altKey
				)
					return;
				const chapter = byId.get(link.hash.slice(1));
				if (!chapter) return;
				event.preventDefault();
				cancelNavigation();
				history.replaceState(history.state, "", link.hash);
				const destination = () =>
					Math.max(
						0,
						scrollY + chapter.getBoundingClientRect().top - stackOffset(),
					);
				if (reduced.matches) {
					window.scrollTo({ top: destination(), behavior: "auto" });
					schedule();
					return;
				}
				const start = scrollY;
				const started = performance.now();
				const duration = Math.min(
					900,
					Math.max(500, Math.abs(destination() - start) * 0.18),
				);
				const step = (now) => {
					const progress = Math.min(1, (now - started) / duration);
					const eased = 1 - Math.pow(1 - progress, 4);
					// Follow a hiding/showing header during the same smooth scroll.
					window.scrollTo({
						top: start + (destination() - start) * eased,
						behavior: "instant",
					});
					if (progress < 1) navigation = requestAnimationFrame(step);
					else {
						navigation = 0;
						schedule();
					}
				};
				navigation = requestAnimationFrame(step);
			});
		});
		const stateChanged = () => schedule(600);
		const observeState = (element, attributes) => {
			if (!element) return;
			new MutationObserver(stateChanged).observe(element, {
				attributes: true,
				attributeFilter: attributes,
			});
		};
		observeState(header, ["class", "style"]);
		observeState(fitnessNav, ["class"]);
		observeState(document.body, ["class"]);
		if (header) {
			header.addEventListener("transitionrun", (event) => {
				if (event.target === header) schedule(600);
			});
			header.addEventListener("transitionend", (event) => {
				if (event.target === header) schedule();
			});
		}
		if ("ResizeObserver" in window) {
			const observer = new ResizeObserver(() => schedule());
			[header, fitnessNav, story]
				.filter(Boolean)
				.forEach((element) => observer.observe(element));
		}
		addEventListener("scroll", () => schedule(), { passive: true });
		addEventListener("resize", () => schedule(600), { passive: true });
		addEventListener("pageshow", () => schedule(600));
		addEventListener("hashchange", () => schedule());
		addEventListener("wheel", cancelNavigation, { passive: true });
		addEventListener("touchstart", cancelNavigation, { passive: true });
		addEventListener("keydown", (event) => {
			if (
				[
					"ArrowUp",
					"ArrowDown",
					"PageUp",
					"PageDown",
					"Home",
					"End",
					"Escape",
					" ",
				].includes(event.key)
			)
				cancelNavigation();
		});
		reduced.addEventListener("change", () => {
			cancelNavigation();
			followUntil = 0;
			schedule();
		});
		paint();
	}
	return { initFitnessStory };
})();

// calculator-experience — private module scope.
const { initCalculatorExperience } = (() => {
	/** Decorate the existing proposal theme control without replacing its behaviour. */
	function initCalculatorExperience() {
		const toggle = document.querySelector("[data-proposal-theme]");
		if (!toggle || toggle.dataset.dxThemeIconBound) return;
		toggle.dataset.dxThemeIconBound = "true";
		const svgNamespace = "http://www.w3.org/2000/svg";

		const decorate = () => {
			const label = /dark mode/i.test(toggle.textContent)
				? "Dark mode"
				: "Light mode";
			const mode = label === "Dark mode" ? "dark" : "light";
			const currentIcon = toggle.querySelector(".dx-theme-toggle-icon");
			const currentLabel = toggle.querySelector(".dx-theme-toggle-label");
			if (
				currentIcon?.dataset.mode === mode &&
				currentLabel?.textContent === label
			)
				return;

			const icon = document.createElementNS(svgNamespace, "svg");
			icon.classList.add("dx-theme-toggle-icon");
			icon.dataset.mode = mode;
			icon.setAttribute("width", "18");
			icon.setAttribute("height", "18");
			icon.setAttribute("viewBox", "0 0 24 24");
			icon.setAttribute("fill", "none");
			icon.setAttribute("stroke", "currentColor");
			icon.setAttribute("stroke-width", "1.7");
			icon.setAttribute("stroke-linecap", "round");
			icon.setAttribute("stroke-linejoin", "round");
			icon.setAttribute("aria-hidden", "true");
			icon.setAttribute("focusable", "false");

			if (mode === "light") {
				const circle = document.createElementNS(svgNamespace, "circle");
				circle.setAttribute("cx", "12");
				circle.setAttribute("cy", "12");
				circle.setAttribute("r", "4");
				const rays = document.createElementNS(svgNamespace, "path");
				rays.setAttribute(
					"d",
					"M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42",
				);
				icon.append(circle, rays);
			} else {
				const moon = document.createElementNS(svgNamespace, "path");
				moon.setAttribute(
					"d",
					"M20.5 13.3A8.7 8.7 0 0 1 10.7 3.5a8.8 8.8 0 1 0 9.8 9.8Z",
				);
				icon.append(moon);
			}
			const labelElement = document.createElement("span");
			labelElement.className = "dx-theme-toggle-label";
			labelElement.textContent = label;
			toggle.replaceChildren(icon, labelElement);
		};

		// Both the plugin and the theme fallback update textContent on mode changes.
		// Reapply the decorative icon after either existing handler, without rebinding it.
		const observer = new MutationObserver(decorate);
		observer.observe(toggle, {
			childList: true,
			characterData: true,
			subtree: true,
		});
		decorate();
	}
	return { initCalculatorExperience };
})();

// account-sky — private module scope.
const { initAccountSky } = (() => {
	/** Atmospheric decoration; the account clock remains the sole time-period source. */
	function initAccountSky() {
		const svgNS = "http://www.w3.org/2000/svg";
		const makeSvg = (className, viewBox, path) => {
			const svg = document.createElementNS(svgNS, "svg");
			svg.setAttribute("class", className);
			svg.setAttribute("viewBox", viewBox);
			svg.setAttribute("aria-hidden", "true");
			svg.setAttribute("focusable", "false");
			const shape = document.createElementNS(svgNS, "path");
			shape.setAttribute("d", path);
			svg.append(shape);
			return svg;
		};
		const add = (parent, className) => {
			const element = document.createElement("span");
			element.className = className;
			parent.append(element);
			return element;
		};
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");

		document.querySelectorAll(".auth.dx-account-photo, .dx-404-hero").forEach((auth) => {
			const graphic = auth.querySelector(".graphic-content");
			if (!graphic || graphic.querySelector(".dx-account-sky")) return;
			const sky = document.createElement("div");
			sky.className = "dx-account-sky";
			sky.setAttribute("aria-hidden", "true");
			sky.inert = true;
			graphic.prepend(sky);

			const daytime = add(sky, "dx-account-sky__daytime");
			add(daytime, "dx-account-sky__sun-glare");
			add(daytime, "dx-account-sky__flare dx-account-sky__flare--one");
			add(daytime, "dx-account-sky__flare dx-account-sky__flare--two");

			[
				[17, 24, 38, -11],
				[22, 42, 49, -28],
				[25, 16, 61, -42],
			].forEach(([width, top, duration, delay]) => {
				const flight = add(daytime, "dx-account-sky__bird-flight");
				flight.style.setProperty("--bird-width", `${width}px`);
				flight.style.setProperty("--flight-top", `${top}%`);
				flight.style.setProperty("--flight-duration", `${duration}s`);
				flight.style.setProperty("--flight-delay", `${delay}s`);
				flight.append(
					makeSvg(
						"dx-account-sky__bird",
						"0 0 25 14",
						"M1 8C5 3 9 4 12.5 8C16 4 20 3 24 8C19 5.5 16 7 12.5 10C9 7 6 5.5 1 8Z",
					),
				);
			});
			const planeFlight = add(daytime, "dx-account-sky__plane-flight");
			planeFlight.append(
				makeSvg(
					"dx-account-sky__plane",
					"0 0 32 32",
					"M30 14.5 19 10V4a3 3 0 0 0-6 0v6L2 14.5V18l11-3v9l-4 3v3l7-2 7 2v-3l-4-3v-9l11 3Z",
				),
			);

			const moon = add(sky, "dx-account-sky__moon");
			moon.append(
				makeSvg(
					"dx-account-sky__moon-disc",
					"0 0 64 64",
					"M42 4A27 27 0 1 0 59 48A25 25 0 0 1 42 4Z",
				),
			);
			const nighttime = add(sky, "dx-account-sky__nighttime");
			const positions = [
				[47, 12],
				[61, 22],
				[76, 9],
				[90, 18],
				[56, 35],
				[84, 41],
				[95, 32],
				[68, 49],
				[40, 29],
				[73, 31],
				[87, 57],
				[50, 58],
				[59, 67],
				[96, 68],
				[78, 71],
				[35, 17],
				[65, 11],
				[92, 81],
				[46, 77],
				[69, 82],
				[80, 51],
				[38, 53],
				[92, 8],
				[57, 6],
			];
			positions.forEach(([left, top], index) => {
				const star = add(
					nighttime,
					"dx-account-sky__star" + (index % 3 === 0 ? " is-twinkling" : ""),
				);
				star.style.left = `${left}%`;
				star.style.top = `${top}%`;
				star.style.setProperty(
					"--star-size",
					`${index % 7 === 0 ? 4 : 1.3 + (index % 3) * 0.65}px`,
				);
				star.style.setProperty(
					"--twinkle-duration",
					`${4 + (index % 5) * 0.8}s`,
				);
				star.style.setProperty("--twinkle-delay", `${index * -1.7}s`);
			});
			add(
				nighttime,
				"dx-account-sky__shooting-star dx-account-sky__shooting-star--one",
			);
			add(
				nighttime,
				"dx-account-sky__shooting-star dx-account-sky__shooting-star--two",
			);

			let visible = true;
			const syncPause = () => {
				sky.dataset.skyPaused = String(
					document.hidden || !visible || reduced.matches,
				);
			};
			const syncPeriod = () => {
				const period = ["day", "dawn", "dusk", "night"].includes(
					auth.dataset.londonPeriod,
				)
					? auth.dataset.londonPeriod
					: "night";
				if (sky.dataset.skyPeriod !== period) sky.dataset.skyPeriod = period;
			};
			new MutationObserver(syncPeriod).observe(auth, {
				attributes: true,
				attributeFilter: ["data-london-period"],
			});
			if ("IntersectionObserver" in window) {
				new IntersectionObserver(
					([entry]) => {
						visible = entry.isIntersecting;
						syncPause();
					},
					{ rootMargin: "50px" },
				).observe(auth);
			}
			document.addEventListener("visibilitychange", syncPause);
			reduced.addEventListener("change", syncPause);
			syncPeriod();
			syncPause();
		});
	}
	return { initAccountSky };
})();

// photo-watermark — private module scope.
const { initPhotoWatermarks } = (() => {
	/** Use only a photo's capture metadata, never upload dates or today's year. */
	function photoCaptureYear(photo = {}) {
		const taken = photo.technical?.Taken || photo.technical?.taken;
		for (const value of [photo.captured, taken, photo.date]) {
			if (typeof value !== "string") continue;
			const match = value.match(/(?:^|\D)([12]\d{3})(?=\D|$)/);
			if (match) return match[1];
		}
		return "";
	}

	/** Add presentation-only marks; the original media files are never modified. */
	function initPhotoWatermarks() {
		const gallery = document.querySelector(".dxb");
		if (!gallery || gallery.dataset.photoWatermarksReady) return;
		gallery.dataset.photoWatermarksReady = "true";
		const photos = window.DXB?.photos || [];
		const bySource = new Map();
		const sourceKey = (source) => {
			if (!source) return "";
			try {
				const url = new URL(source, location.href);
				return (
					url.origin +
					url.pathname
						.replace(/-\d+x\d+(?=\.[^.]+$)/, "")
						.replace(/-scaled(?=\.[^.]+$)/, "")
				);
			} catch {
				return "";
			}
		};
		photos.forEach((photo) => {
			[photo.full, photo.image].filter(Boolean).forEach((source) => {
				bySource.set(sourceKey(source), photo);
			});
		});
		const marks = new WeakMap();
		const mark = (host, photo) => {
			let label = marks.get(host);
			if (!label) {
				label = document.createElement("span");
				label.className = "dx-photo-watermark";
				label.setAttribute("aria-hidden", "true");
				host.classList.add("dx-photo-watermark-frame");
				host.append(label);
				marks.set(host, label);
			}
			const year = photoCaptureYear(photo);
			const text = `© ${year ? `${year} ` : ""}DXNDRE`;
			if (label.textContent !== text) label.textContent = text;
			label.dataset.captureYear = year;
			return label;
		};
		const decorateCard = (card) => {
			const image = card.querySelector("img");
			if (!image) return;
			const photo =
				photos[Number(card.dataset.photo)] ||
				bySource.get(sourceKey(image.currentSrc || image.src)) ||
				{};
			mark(card, photo);
		};
		gallery.querySelectorAll("#dxb-gallery [data-photo]").forEach(decorateCard);
		const related = gallery.querySelector("#panel-photos");
		if (related) {
			const decorateRelated = () => {
				related
					.querySelectorAll(".dxb-route-photos button")
					.forEach((button) => {
						const image = button.querySelector("img");
						if (image)
							mark(
								button,
								bySource.get(sourceKey(image.currentSrc || image.src)) || {},
							);
					});
			};
			new MutationObserver(decorateRelated).observe(related, {
				childList: true,
				subtree: true,
			});
			decorateRelated();
		}
		const lightbox = gallery.querySelector("#dxb-lightbox");
		const image = lightbox?.querySelector("#dxb-lightbox-image");
		const viewport = image?.closest(".dxb-photo-viewport");
		if (!lightbox || !image || !viewport) return;
		let label;
		let frame = 0;
		const align = () => {
			frame = 0;
			if (!label || !image.naturalWidth || !image.naturalHeight) return;
			const inset = parseFloat(getComputedStyle(viewport).paddingInlineStart) || 0;
   const width = viewport.clientWidth - 2 * inset;
   const height = viewport.clientHeight;
			const fit = Math.min(
				width / image.naturalWidth,
				height / image.naturalHeight,
			);
			const zoomed = lightbox.classList.contains("is-zoomed");
			// In fit mode the mark sits on the photograph, including portrait images.
			// In zoom mode keep the mark visible inside the pan area.
			label.style.right = `${
				inset + (zoomed ? 12 : Math.max(12, (width - image.naturalWidth * fit) / 2 + 12))
			}px`;
			label.style.bottom = `${
				zoomed
					? 12
					: Math.max(12, (height - image.naturalHeight * fit) / 2 + 12)
			}px`;
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(align);
		};
		const syncLightbox = () => {
			const source = image.getAttribute("src");
			if (!source) return;
			label = mark(viewport, bySource.get(sourceKey(source)) || {});
			schedule();
		};
		new MutationObserver(syncLightbox).observe(image, {
			attributes: true,
			attributeFilter: ["src"],
		});
		new MutationObserver(schedule).observe(lightbox, {
			attributes: true,
			attributeFilter: ["class", "open"],
		});
		image.addEventListener("load", syncLightbox);
		if ("ResizeObserver" in window)
			new ResizeObserver(schedule).observe(viewport);
		addEventListener("resize", schedule, { passive: true });
		syncLightbox();
	}
	return { initPhotoWatermarks };
})();

// Overall scores use /10 internally; the five middle bands span 14% each.
const gymOverallBands = [
	{
		tone: "maroon",
		label: "Diabolical",
		range: "0–<15%",
		min: 0,
		width: 15,
		color: "#8c354b",
		emoji: "💩",
	},
	{
		tone: "bad",
		label: "Bad",
		range: "15–<29%",
		min: 1.5,
		width: 14,
		color: "#d85b70",
		emoji: "😡",
	},
	{
		tone: "red",
		label: "Poor",
		range: "29–<43%",
		min: 2.9,
		width: 14,
		color: "#ef8585",
		emoji: "👎🏾",
	},
	{
		tone: "amber",
		label: "Mixed",
		range: "43–<57%",
		min: 4.3,
		width: 14,
		color: "#e5a653",
		emoji: "🤷🏽‍♂️",
	},
	{
		tone: "green",
		label: "Positive",
		range: "57–<71%",
		min: 5.7,
		width: 14,
		color: "#82c995",
		emoji: "👍🏾",
	},
	{
		tone: "great",
		label: "Excellent",
		range: "71–<85%",
		min: 7.1,
		width: 14,
		color: "#6ed9c5",
		emoji: "🤩",
	},
	{
		tone: "diamond",
		label: "Outstanding",
		range: "85–100%",
		min: 8.5,
		width: 15,
		color: "#b9eaff",
		emoji: "💎",
	},
];

const gymOverallBand = (percentage) =>
	[...gymOverallBands].reverse().find((band) => percentage >= band.min * 10) ||
	gymOverallBands[0];

// Progressive enhancement: original review content remains usable without JavaScript.
function initGymLeague(archive, cards) {
	const make = (tag, cls, text) => {
		const el = document.createElement(tag);
		el.className = cls;
		if (text) el.textContent = text;
		return el;
	};
	const tone = (value) => {
		const n = Number(value);
		return value === "" || !Number.isFinite(n) || n < 0
			? "unrated"
			: n >= 9
			? "diamond"
			: n >= 7
			? "green"
			: n >= 5
			? "amber"
			: n >= 3
			? "red"
			: "maroon";
	};
	const bands = gymOverallBands;
	const overallBand = (value) => {
		const n = Number(value);
		return value === "" || !Number.isFinite(n) || n < 0
			? { tone: "unrated", label: "Not assessed", emoji: "" }
			: [...bands].reverse().find((band) => n >= band.min);
	};
	const overallTone = (value) => overallBand(value).tone;
	const ratingEmoji = Object.fromEntries(
		bands.map((band) => [band.tone, band.emoji]),
	);
	ratingEmoji.unrated = "";
	const grid = archive.querySelector("[data-gyms-grid]");
	const header = make("header", "league-heading");
	header.append(
		make(
			"p",
			"league-eyebrow",
			`THE GYM LEAGUE · ${cards.length} BRANCHES LOGGED`,
		),
		make("h2", "", "The full field."),
		make(
			"p",
			"league-intro",
			"Personally visited. Honestly rated. Find your next place to train.",
		),
	);
	const watermark = make("span", "league-watermark", String(cards.length));
	watermark.setAttribute("aria-hidden", "true");
	header.append(watermark);
	watermark.textContent = "0";
	const countObserver = new IntersectionObserver(
		(entries) => {
			if (!entries.some((e) => e.isIntersecting)) return;
			countObserver.disconnect();
			const start = performance.now();
			const tick = (now) => {
				const progress = matchMedia("(prefers-reduced-motion: reduce)").matches
					? 1
					: Math.min(1, (now - start) / 1500);
				watermark.textContent = String(
					Math.round(cards.length * (1 - Math.pow(1 - progress, 3))),
				);
				if (progress < 1) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		},
		{ threshold: 0.1 },
	);
	countObserver.observe(grid);
	// Rating bands are presented in the scoring guide, keeping the league header compact.
	const method = make("button", "league-method-trigger", "How I score gyms");
	method.type = "button";
	method.setAttribute("aria-haspopup", "dialog");
	method.setAttribute("aria-controls", "league-scoring-guide");
	const guide = make("dialog", "league-scoring-guide");
	guide.id = "league-scoring-guide";
	guide.setAttribute("aria-labelledby", "league-scoring-title");
	const close = make("button", "league-scoring-close", "Close ×");
	close.type = "button";
	close.setAttribute("aria-label", "Close scoring guide");
	const title = make("h2", "", "How I score gyms");
	title.id = "league-scoring-title";
	guide.append(
		close,
		title,
		make(
			"p",
			"",
			"Ratings reflect my visits, membership tier and personal experience. The latest dated visit sets each branch’s league rating.",
		),
	);
	guide.append(
		make(
			"p",
			"",
			"The overall percentage is a weighted average: gym ×2, wetside ×1.5, spa ×2, café / work ×1, cleanliness ×2.5 and parking ×1. Unassessed and unavailable facilities are excluded; zero is a scored result.",
		),
	);
	guide.append(make("h3", "", "Overall rating scale"));
	const scale = make("div", "league-scale");
	scale.setAttribute("aria-hidden", "true");
	bands.forEach((band) => {
		const segment = make("span", "");
		segment.style.width = `${band.width}%`;
		segment.style.backgroundColor = band.color;
		scale.append(segment);
	});
	const axis = make("div", "league-scale-axis");
	axis.setAttribute("aria-hidden", "true");
	[0, 25, 50, 75, 100].forEach((value) => {
		const tick = make("span", "", `${value}%`);
		tick.style.left = `${value}%`;
		axis.append(tick);
	});
	const key = make("ul", "league-scale-key");
	[...bands].reverse().forEach((band) => {
		const row = make("li", "");
		const swatch = make("span", "league-scale-swatch");
		swatch.style.backgroundColor = band.color;
		swatch.setAttribute("aria-hidden", "true");
		row.append(
			swatch,
			make("span", "", `${band.emoji} ${band.label}`),
			make("span", "league-scale-range", band.range),
		);
		key.append(row);
	});
	guide.append(
		scale,
		axis,
		key,
		make(
			"p",
			"league-scoring-note",
			"Individual category scores retain their own scale: Outstanding 9–10, Positive 7–<9, Mixed 5–<7, Poor 3–<5, Diabolical below 3.",
		),
	);
	document.body.append(guide);
	method.addEventListener("click", () => guide.showModal());
	close.addEventListener("click", () => guide.close());
	guide.addEventListener("click", (event) => {
		if (event.target !== guide) return;
		const bounds = guide.getBoundingClientRect();
		if (
			event.clientX < bounds.left ||
			event.clientX > bounds.right ||
			event.clientY < bounds.top ||
			event.clientY > bounds.bottom
		)
			guide.close();
	});
	guide.addEventListener("close", () => method.focus({ preventScroll: true }));
	header.append(method);
	archive.prepend(header);
	archive.querySelector(".gym-view-toggle")?.remove();
	archive
		.querySelectorAll(".gym-filter-buttons button")
		.forEach((b) =>
			b.setAttribute("aria-pressed", String(b.classList.contains("is-active"))),
		);
	const tray = archive.querySelector("[data-gym-compare-bar]");
	if (tray) archive.append(tray);
	const layout = make("div", "league-layout");
	grid.before(layout);
	const left = make("div", "league-list-pane");
	layout.append(left);
	left.append(grid);
	archive.querySelector(".gym-pagination")?.remove();
	const panel = make("aside", "league-detail");
	panel.id = "gym-branch-detail";
	panel.setAttribute("aria-label", "Selected branch details");
	layout.append(panel);
	// Map assets load only when requested; list browsing needs no external map requests.
	const mapPane = make("div", "league-map-pane");
	const mapStatus = make("p", "league-map-status");
	mapStatus.setAttribute("role", "status");
	const mapCanvas = make("div", "league-map-canvas");
	mapCanvas.setAttribute("aria-label", "Gym review locations");
	const mapChoices = make("div", "league-map-choices");
	const mapChoiceCards = new Map();
	mapChoices.setAttribute("aria-label", "Matching gym reviews");
	mapPane.append(mapStatus, mapCanvas, mapChoices);
	mapPane.hidden = true;
	left.append(mapPane);
	const switcher = make("div", "league-view-switch");
	switcher.setAttribute("role", "group");
	switcher.setAttribute("aria-label", "Gym view");
	const listButton = make("button", "", "List");
	const mapButton = make("button", "", "Map");
	const gridButton = make("button", "", "Grid");
	const mosaic = make("div", "league-mosaic");
	mosaic.hidden = true;
	layout.after(mosaic);
	let gridView = false;
	[listButton, gridButton, mapButton].forEach((button) => {
		button.type = "button";
		switcher.append(button);
	});
	archive.querySelector(".filter-inputs").append(switcher);
	let mapView = false,
		mapInstance,
		mapMarkers,
		mapAssets,
		mapCards = [];
	const coordinates = (card) => {
		const lat = Number(card.dataset.lat),
			lng = Number(card.dataset.lng);
		return card.dataset.lat?.trim() &&
			card.dataset.lng?.trim() &&
			Number.isFinite(lat) &&
			Number.isFinite(lng) &&
			Math.abs(lat) <= 90 &&
			Math.abs(lng) <= 180
			? [lat, lng]
			: null;
	};
	const loadMapAssets = () => {
		if (window.L) return Promise.resolve();
		if (mapAssets) return mapAssets;
		mapAssets = new Promise((resolve, reject) => {
			const css = document.createElement("link");
			css.rel = "stylesheet";
			css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
			document.head.append(css);
			const script = document.createElement("script");
			script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
			script.onload = resolve;
			script.onerror = reject;
			document.head.append(script);
		});
		return mapAssets;
	};
	function renderLeagueMap() {
		if (!mapView) return;
		mapStatus.textContent = "Loading map…";
		return loadMapAssets()
			.then(() => {
				if (!mapView) return;
				if (!mapInstance) {
					mapInstance = window.L.map(mapCanvas, {
						scrollWheelZoom: false,
					}).setView([54, -2], 5);
					const baseTiles = dxMapTiles(window.L,
						"https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=cb1_49v4_1_6f4e11cc72c4a39104c6f6c9",
						{
							attribution:
								'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
							maxZoom: 19,
						},
					).addTo(mapInstance);
					baseTiles.on("tileerror", () => {
						mapStatus.textContent =
							"Map background could not load. Check the CARTO key’s website restrictions; gym pins and reviews are still available.";
					});
					mapMarkers = window.L.layerGroup().addTo(mapInstance);
				}
				mapMarkers.clearLayers();
				mapChoices.replaceChildren();
				mapChoiceCards.clear();
				const points = [];
				mapCards.forEach((card) => {
					const point = coordinates(card);
					const choice = make("button", "league-map-choice");
					const info = make("span", "league-map-choice-info");
					info.append(
						make("strong", "", card.dataset.branchLabel),
						make(
							"small",
							"",
							`${card.dataset.chainLabel}${point ? "" : " · Pin unavailable"}`,
						),
					);
					const score = make(
						"span",
						"league-map-choice-score",
						card.dataset.overallLabel,
					);
					score.dataset.tone = overallTone(card.dataset.overall);
					choice.append(info, score);
					choice.setAttribute("aria-pressed", String(card === selected));
					mapChoiceCards.set(choice, card);
					choice.type = "button";
					choice.addEventListener("click", () => {
						select(card);
						if (point) mapInstance.setView(point, 13);
					});
					mapChoices.append(choice);
					if (!point) return;
					points.push(point);
					const pin = make("span", "league-map-pin", card.dataset.overallLabel);
					pin.dataset.tone = overallTone(card.dataset.overall);
					const marker = window.L.marker(point, {
						title: `${card.dataset.chainLabel} · ${card.dataset.branchLabel}: ${card.dataset.overallLabel}`,
						icon: window.L.divIcon({
							className: "league-map-marker",
							html: pin.outerHTML,
							iconSize: [66, 30],
							iconAnchor: [33, 30],
						}),
					}).addTo(mapMarkers);
					marker.bindTooltip(
						document.createTextNode(
							`${card.dataset.chainLabel} · ${card.dataset.branchLabel}`,
						),
					);
					marker.on("click", () => {
						select(card);
						if (!media.matches)
							panel.scrollIntoView({
								block: "start",
								behavior: reducedMotion.matches ? "instant" : "smooth",
							});
					});
				});
				const missing = mapCards.length - points.length;
				mapStatus.textContent = `${points.length} gyms on the map${
					missing ? ` · ${missing} without a pin` : ""
				}. Select a pin or branch below.`;
				mapInstance.invalidateSize();
				if (points.length)
					mapInstance.fitBounds(points, { padding: [35, 35], maxZoom: 13 });
			})
			.catch(() => {
				mapStatus.textContent =
					"The map could not load. Please use List view and try again later.";
				mapAssets = null;
			});
	}
	function setLeagueView(useMap, useGrid = false) {
		const changed = mapView !== useMap || gridView !== useGrid;
		mapView = useMap;
		gridView = useGrid;
		layout.hidden = gridView;
		mosaic.hidden = !gridView;
		gridButton.setAttribute("aria-pressed", String(gridView));
		archive.classList.toggle("is-map-view", mapView);
		listButton.setAttribute("aria-pressed", String(!mapView && !gridView));
		mapButton.setAttribute("aria-pressed", String(mapView));
		grid.hidden = mapView;
		mapPane.hidden = !mapView;
		place();
		renderLeagueMap();
		if (changed && !useGrid) leagueFade(useMap ? mapPane : grid);
	}
	function leagueFade(element) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		element.animate([{ opacity: .3, translate: '0 5px' }, { opacity: 1, translate: '0 0' }], {
			duration: 240, easing: 'ease-out',
		});
	}
	listButton.addEventListener("click", () => {
		setLeagueView(false);
		archive.dispatchEvent(new Event("league-view-change"));
	});
	mapButton.addEventListener("click", () => {
		setLeagueView(true);
		archive.dispatchEvent(new Event("league-view-change"));
	});
	gridButton.addEventListener("click", () => {
		setLeagueView(false, true);
		archive.dispatchEvent(new Event("league-view-change"));
	});
	gridButton.setAttribute("aria-pressed", "false");
	listButton.setAttribute("aria-pressed", "true");
	mapButton.setAttribute("aria-pressed", "false");
	const count = make("p", "league-result-count");
	count.setAttribute("role", "status");
	layout.before(count);
	const columns = make("div", "league-columns");
	columns.setAttribute("aria-hidden", "true");
	["POS", "BRANCH", "OVERALL", "READ", "COMPARE"].forEach((s) =>
		columns.append(make("span", "", s)),
	);
	grid.prepend(columns);
	let selected = null;
	const media = window.matchMedia("(min-width: 992px)");
	const details = new Map();
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	let animationFrame = 0;
	let pendingAnimation = null;
	const animationObserver = new IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting) && pendingAnimation) {
				animationObserver.disconnect();
				const start = pendingAnimation;
				pendingAnimation = null;
				start();
			}
		},
		{ threshold: 0.15 },
	);
	function stopAnimation() {
		cancelAnimationFrame(animationFrame);
		animationObserver.disconnect();
		pendingAnimation = null;
	}
	function animateDetails(card) {
		stopAnimation();
		const total = panel.querySelector(".league-total");
		const target = Number(card.dataset.overall);
		const rated =
			card.dataset.overall !== "" && Number.isFinite(target) && target >= 0;
		const bars = [
			...panel.querySelectorAll(
				".dx-score-block[data-score] .dx-score-bar span",
			),
		];
		const paint = (progress) => {
			if (rated) {
				const current = target * progress;
				total.querySelector(".league-total-number").textContent =
					progress === 1
						? card.dataset.overallLabel
						: `${(current * 10).toFixed(1)}%`;
				total.dataset.tone = overallTone(current);
				total.querySelector(".league-total-emoji").textContent =
					overallBand(current).emoji;
				total.querySelector(".league-total-rating-label").textContent =
					overallBand(current).label;
			}
			bars.forEach((bar) => {
				const block = bar.closest("[data-score]");
				const value = Number(block.dataset.score);
				block.dataset.tone = tone(value * progress);
				const label = block.querySelector(".dx-score-value");
				if (label) {
					label.setAttribute("aria-label", `${value}/10`);
					label.textContent = `${
						progress === 1 ? value : Math.floor(value * progress)
					}/10`;
				}
				bar.style.transform = `scaleX(${
					Math.max(0, Math.min(1, value / 10)) * progress
				})`;
			});
		};
		if (reducedMotion.matches) {
			paint(1);
			return;
		}
		paint(0);
		pendingAnimation = () => {
			let started;
			const tick = (now) => {
				if (reducedMotion.matches) {
					paint(1);
					return;
				}
				started ??= now;
				const fraction = Math.min(1, (now - started) / 1200);
				paint(1 - Math.pow(1 - fraction, 3));
				if (fraction < 1) animationFrame = requestAnimationFrame(tick);
			};
			animationFrame = requestAnimationFrame(tick);
		};
		animationObserver.observe(total);
	}
	// Hidden overflow on WordPress cover wrappers would otherwise capture sticky positioning.
	for (
		let parent = archive.parentElement;
		parent && parent !== document.documentElement;
		parent = parent.parentElement
	) {
		const style = getComputedStyle(parent);
		if (style.overflowX === "hidden" || style.overflowY === "hidden")
			parent.classList.add("league-sticky-ancestor");
	}
	const stickyHeaders = [...document.querySelectorAll(".navbar, #wpadminbar")];
	const updateStickyOffset = () => {
		const bottom = stickyHeaders.reduce((offset, el) => {
			const position = getComputedStyle(el).position;
			return position === "fixed" || position === "sticky"
				? Math.max(offset, el.getBoundingClientRect().bottom)
				: offset;
		}, 0);
		const safeTop = Math.max(16, bottom + 16);
		archive.style.setProperty("--league-sticky-safe-top", `${safeTop}px`);
		const height = panel.getBoundingClientRect().height;
		const available = Math.max(0, window.innerHeight - safeTop - 16);
		const centered = safeTop + Math.max(0, (available - height) / 2);
		archive.style.setProperty("--league-sticky-top", `${centered}px`);
	};
	const headerObserver = new ResizeObserver(updateStickyOffset);
	stickyHeaders.forEach((el) => headerObserver.observe(el));
	headerObserver.observe(panel);
	window.addEventListener("resize", updateStickyOffset, { passive: true });
	updateStickyOffset();
	const ranks = new Map(
		[...cards]
			.sort(
				(a, b) =>
					Number(b.dataset.overall) - Number(a.dataset.overall) ||
					a.dataset.branch.localeCompare(b.dataset.branch),
			)
			.map((c, i) => [c, i + 1]),
	);
	cards.forEach((card) => {
		const content = make("div", "league-detail-content");
		if (card.dataset.featuredImage) {
			const image = make("img", "league-detail-image");
			image.alt = "";
			image.setAttribute("aria-hidden", "true");
			image.loading = "lazy";
			image.decoding = "async";
			image.src = card.dataset.featuredImage;
			const frame = make("div", "league-detail-image-frame");
			frame.append(image);
			content.append(frame);
		}
		content.append(
			make("p", "league-eyebrow", "BRANCH DETAILS"),
			make("h3", "", card.dataset.branchLabel),
			make("p", "league-detail-chain", card.dataset.chainLabel),
		);
		const loc = card.querySelector(".dx-gym-card__subtitle");
		if (loc) {
			const location = loc.cloneNode(true);
			const link = location.querySelector("a");
			if (link) {
				link.href = card.dataset.mapsUrl || link.href;
				link.target = "_blank";
				link.rel = "noopener noreferrer";
				link.addEventListener("click", (event) => event.stopPropagation());
			}
			content.append(location);
		}
		const score = make("div", "league-total");
		score.dataset.tone = overallTone(card.dataset.overall);
		const number = make(
			"span",
			"league-total-number",
			card.dataset.overallLabel,
		);
		const emoji = make(
			"span",
			"league-total-emoji",
			ratingEmoji[overallTone(card.dataset.overall)],
		);
		emoji.setAttribute("aria-hidden", "true");
		const badge = make("span", "league-total-rating");
		badge.setAttribute("aria-hidden", "true");
		badge.append(
			emoji,
			make(
				"span",
				"league-total-rating-label",
				overallBand(card.dataset.overall).label,
			),
		);
		score.append(number, badge);
		score.setAttribute("role", "img");
		score.setAttribute(
			"aria-label",
			`${card.dataset.overallLabel} overall rating, ${
				overallBand(card.dataset.overall).label
			}`,
		);
		content.append(score, make("p", "league-total-label", "OVERALL RATING"));
		const awards = make("div", "league-awards");
		card
			.querySelectorAll(".dx-badge--rank,.dx-badge--category")
			.forEach((b) => awards.append(b.cloneNode(true)));
		content.append(awards);
		const scores = card.querySelector(".dx-gym-card__scores")?.cloneNode(true);
		if (scores) {
			scores.querySelectorAll(".dx-score-block").forEach((block) => {
				block.dataset.tone = tone(block.dataset.score ?? "");
			});
			content.append(scores);
		}
		content.append(make("h4", "league-notes-title", "Field notes"));
		const notes = make("div", "league-notes");
		const original = card.querySelector("[data-notes-panel]");
		if (original) notes.innerHTML = original.innerHTML;
		content.append(notes);
		content.append(
			make(
				"p",
				"league-visit",
				`Visited ${card.dataset.visitedLabel} · ${card.dataset.membership}`,
			),
		);
		let history = [];
		try {
			history = JSON.parse(card.dataset.visitHistory || "[]");
		} catch {
			history = [];
		}
		if (history.length) {
			const visits = make("details", "league-history");
			visits.append(
				make("summary", "", `Visit history · ${history.length + 1} reviews`),
			);
			visits.append(
				make(
					"p",
					"league-visit",
					"The latest dated visit sets the league rating. Earlier visits are retained below.",
				),
			);
			history.forEach((visit) => {
				const entry = make("article", "league-history-entry");
				entry.append(make("h4", "", visit.date || "Date not recorded"));
				const overall = make(
					"strong",
					"",
					visit.overall === null
						? "Not assessed"
						: `${(visit.overall * 10).toFixed(1)}%`,
				);
				overall.dataset.tone = overallTone(
					visit.overall === null ? "" : visit.overall,
				);
				entry.append(overall);
				const list = make("dl", "league-history-scores");
				Object.entries(visit.scores).forEach(([label, value]) => {
					list.append(
						make("dt", "", label),
						make(
							"dd",
							"",
							value === null
								? "Not assessed"
								: value === "unavailable"
								? "Unavailable"
								: `${value}/10`,
						),
					);
				});
				entry.append(list, make("p", "", visit.notes));
				const link = make("a", "", "Read this visit ↗");
				link.href = visit.url;
				entry.append(link);
				visits.append(entry);
			});
			content.append(visits);
		}
		const review = make("a", "league-review", "Read full review ↗");
		review.href = card.dataset.link;
		content.append(review);
		details.set(card, content);
		const btn = make("button", "league-select");
		btn.type = "button";
		btn.setAttribute("aria-controls", panel.id);
		btn.setAttribute("aria-expanded", "false");
		const info = make("span", "league-row-info");
		info.append(
			make("strong", "", card.dataset.branchLabel),
			make(
				"small",
				"",
				`${card.dataset.chainLabel}${
					loc ? " · " + loc.textContent.replace("📍", "").trim() : ""
				}`,
			),
		);
		const value = make("strong", "league-row-score", card.dataset.overallLabel);
		value.dataset.tone = overallTone(card.dataset.overall);
		btn.append(
			make("span", "league-rank", String(ranks.get(card)).padStart(2, "0")),
			info,
			value,
		);
		btn.addEventListener("click", () => {
			if (selected === card && !media.matches) {
				stopAnimation();
				selected = null;
				panel.hidden = true;
				syncSelection();
			} else select(card, true);
		});
		const compare = card.querySelector("[data-gym-compare-toggle]");
		if (compare) {
			compare.setAttribute("aria-label", `Compare ${card.dataset.branchLabel}`);
			compare.querySelector(".label-add").textContent = "+";
			compare.querySelector(".label-remove").textContent = "✓";
		}
		card.prepend(btn);
	});
	function syncSelection() {
		mapChoiceCards.forEach((card, button) =>
			button.setAttribute("aria-pressed", String(card === selected)),
		);
		cards.forEach((c) => {
			c.classList.toggle("is-current", c === selected);
			c.querySelector(".league-select").setAttribute(
				"aria-expanded",
				String(c === selected && !panel.hidden),
			);
		});
	}
	function place() {
		if (selected && !panel.hidden) {
			if (media.matches || mapView) layout.append(panel);
			else selected.after(panel);
		} else layout.append(panel);
	}
	// Wait for the photograph before fading it in, including cached images.
	function revealDetailImage() {
		const image = panel.querySelector(".league-detail-image");
		if (!image) return;
		image.getAnimations().forEach((animation) => animation.cancel());
		image.style.opacity = "0";
		image
			.decode()
			.then(() => {
				if (!panel.contains(image)) return;
				image.style.removeProperty("opacity");
				if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
					image.animate(
						[
							{ opacity: 0, transform: "scale(1)" },
							{ opacity: 0.66, transform: "scale(1.04)" },
						],
						{ duration: 400, easing: "ease-out" },
					);
				}
			})
			.catch(() => {
				// Keep the gold background when the photograph cannot load.
			});
	}
	function select(card, scrollToRow = false) {
		selected = card;
		panel.replaceChildren(details.get(card));
		panel.hidden = false;
		panel.scrollTop = 0;
		leagueFade(panel);
		syncSelection();
		place();
		updateStickyOffset();
		animateDetails(card);
		revealDetailImage();

		if (scrollToRow && !media.matches && !mapView) {
			requestAnimationFrame(() => {
				if (selected !== card || panel.hidden) return;
				updateStickyOffset();
				const offset =
					parseFloat(
						archive.style.getPropertyValue("--league-sticky-safe-top"),
					) || 16;
				window.scrollTo({
					top: Math.max(
						0,
						window.scrollY + card.getBoundingClientRect().top - offset,
					),
					behavior: reducedMotion.matches ? "instant" : "smooth",
				});
			});
		}
	}
	media.addEventListener("change", place);
	archive.classList.add("is-premium-league");
	if (matchMedia("(max-width: 767.98px)").matches) setLeagueView(false, true);
	return {
		update(ordered, visibleCount) {
			mapCards = ordered;
			renderLeagueMap();
			const shown =
				mapView || gridView ? ordered : ordered.slice(0, visibleCount);
			mosaic.replaceChildren();
			if (gridView)
				shown.forEach((card) => {
					const tile = make("a", "league-mosaic-tile");
					tile.href = card.dataset.link;
					if (card.dataset.featuredImage) {
						const image = make("img", "");
						image.src = card.dataset.featuredImage;
						image.alt = card.dataset.branchLabel;
						image.loading = "lazy";
						tile.append(image);
					} else {
						tile.classList.add("has-no-image");
						const image = make("img", "");
						image.src =
							"/wp-content/themes/dxndre/assets/img/gym-placeholder.svg";
						image.alt = "Gym photograph coming soon";
						image.loading = "lazy";
						tile.append(image);
					}
					const caption = make("span", "league-mosaic-caption");
					caption.append(
						make("strong", "", card.dataset.branchLabel),
						make("small", "", card.dataset.chainLabel),
					);
					const score = make(
						"span",
						"league-mosaic-score",
						card.dataset.overallLabel,
					);
					const band = overallBand(card.dataset.overall);
					score.style.color = band.color || "#bcbcb7";
					tile.append(caption, score);
					mosaic.append(tile);
				});
			if (gridView) leagueFade(mosaic);
			count.textContent = `${shown.length} of ${ordered.length} branches shown`;
			if (!shown.length) {
				stopAnimation();
				selected = null;
				panel.hidden = true;
				syncSelection();
				place();
			} else if (!selected || !shown.includes(selected)) select(shown[0]);
			else place();
		},
	};
}

// Page interactions and shared controllers.

(function () {
	"use strict";

	// n
	// Navbar scroll state toggle
	function initNavbarScrolled() {
		const nav = document.querySelector(".navbar");
		if (!nav) return;

		let previous = window.scrollY;
		const onScroll = () => {
			const y = Math.max(0, window.scrollY),
				delta = y - previous;
			nav.classList.toggle("scrolled", y > 10);
			if (Math.abs(delta) > 6 || y < 80) {
				const open = document.querySelector(
					'#dx-menu-toggle[aria-expanded="true"]',
				);
				nav.classList.toggle(
					"dx-nav-hidden",
					!document.documentElement.classList.contains('dx-home-scrolling') &&
						y > 140 &&
						delta > 0 &&
						!open &&
						!nav.contains(document.activeElement),
				);
				previous = y;
			}
		};
		nav.addEventListener("focusin", () =>
			nav.classList.remove("dx-nav-hidden"),
		);

		window.addEventListener("scroll", onScroll, { passive: true });
		onScroll();
	}

	dxOnPageReady(initNavbarScrolled);

	// Focus input if Searchform is empty
	[].forEach.call(document.querySelectorAll(".search-form"), (el) => {
		el.addEventListener("submit", function (e) {
			var search = el.querySelector("input");
			if (search.value.length < 1) {
				e.preventDefault();
				search.focus();
			}
		});
	});

	// Initialize Popovers
	var popoverTriggerList = [].slice.call(
		document.querySelectorAll('[data-bs-toggle="popover"]'),
	);
	popoverTriggerList.map(function (popoverTriggerEl) {
		return new Popover(popoverTriggerEl, {
			trigger: "focus",
		});
	});

	dxOnPageReady(() => {
		/* ==========================
		   VIEWPORT-ACTIVE SECTIONS
		========================== */

		const sections = document.querySelectorAll("section");

		const sectionObserver = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (
						entry.target.closest(".dx-pulse") ||
						entry.target.classList.contains("story-section") ||
						entry.target.classList.contains("story-hero") ||
						entry.target.querySelector("[data-gyms-archive]")
					) {
						return;
					}

					if (entry.isIntersecting) {
						entry.target.classList.add("viewport-active");
					} else {
						entry.target.classList.remove("viewport-active");
					}
				});
			},
			{
				threshold: 0.1,
				rootMargin: "-20% 0px -20% 0px",
			},
		);

		sections.forEach((section) => sectionObserver.observe(section));

		/* ==========================
		   STAT COUNTER ANIMATION
		========================== */
		const counters = document.querySelectorAll(".stat-figure");

		const animateCounter = (el) => {
			const raw = el.textContent.trim();

			const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
			if (!match) return;

			const target = parseFloat(match[1]);
			const suffix = match[2].trim(); // e.g. "KG", "+", "kg", etc.

			let startTime = null;
			const duration = 1800;

			const tick = (timestamp) => {
				if (!startTime) startTime = timestamp;

				const progress = Math.min((timestamp - startTime) / duration, 1);
				const value = Math.floor(progress * target);

				el.textContent = `${value}${suffix ? suffix : ""}`;

				if (progress < 1) {
					requestAnimationFrame(tick);
				} else {
					el.textContent = `${target}${suffix ? suffix : ""}`;
				}
			};

			requestAnimationFrame(tick);
		};

		const counterObserver = new IntersectionObserver(
			(entries, obs) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						animateCounter(entry.target);
						obs.unobserve(entry.target);
					}
				});
			},
			{ threshold: 0.4 },
		);

		counters.forEach((counter) => counterObserver.observe(counter));

		/* ==========================
		   BODY STATE: CLIENT JOURNEY
		========================== */
		const body = document.body;
		const journeySection = document.querySelector(".client-journey");
		const techStackSection = document.querySelector(".tech-stack");

		if (journeySection) {
			const journeyObserver = new IntersectionObserver(
				([entry]) => {
					if (entry.isIntersecting) {
						body.classList.add("client-journey-section");
					} else {
						body.classList.remove("client-journey-section");
					}
				},
				{ threshold: 0.35 },
			);

			journeyObserver.observe(journeySection);
		}

		if (techStackSection) {
			const techStackObserver = new IntersectionObserver(
				([entry]) => {
					if (entry.isIntersecting) {
						body.classList.add("tech-stack-section");
					} else {
						body.classList.remove("tech-stack-section");
					}
				},
				{ threshold: 0.35 },
			);

			techStackObserver.observe(techStackSection);
		}
	});

	/* ==========================
	PROCESS STEP CYCLER (DEBUG MODE)
	========================== */

	const processSteps = document.querySelectorAll(".process-step");

	if (processSteps.length) {
		let currentIndex = 0;

		// Clear any existing state
		processSteps.forEach((step) => step.classList.remove("is-active"));

		// Activate first step
		processSteps[0].classList.add("is-active");

		setInterval(() => {
			// Remove active from current
			processSteps[currentIndex].classList.remove("is-active");

			// Move to next
			currentIndex = (currentIndex + 1) % processSteps.length;

			// Add active to next
			processSteps[currentIndex].classList.add("is-active");
		}, 5000);
	}

	const processTrack = document.querySelector(
		".process-area > .wp-block-group__inner-container",
	);

	if (processTrack && processSteps.length) {
		const stepDistance = 400 + 160; // 400px step + ~10em gap
		let currentOffset = 0;

		setInterval(() => {
			currentOffset = (currentOffset + 1) % processSteps.length;

			processTrack.style.transform = `translateX(-${
				currentOffset * stepDistance
			}px)`;
		}, 5000);
	}

	// Duplicate Footnotes at runtime

	dxOnPageReady(() => {
		const tracks = document.querySelectorAll(".footline-track");
		if (!tracks.length) return;

		const DUPLICATES = 2;

		tracks.forEach((track) => {
			const item = track.querySelector(".footline");
			if (!item) return;

			for (let i = 0; i < DUPLICATES; i++) {
				track.appendChild(item.cloneNode(true));
			}
		});
	});

	/* ==========================================================
	DXNDRE — CINEMATIC NAVIGATION CONTROLLER
	========================================================== */

	function initDxndreNavigation() {
		const menu = document.getElementById("navbar");
		const toggle = document.getElementById("dx-menu-toggle");

		if (!menu || !toggle) return;

		// Prevent duplicate initialisation.
		if (menu.dataset.dxInitialized === "true") return;

		menu.dataset.dxInitialized = "true";

		const body = document.body;

		const focusableSelector = [
			"a[href]",
			"button:not([disabled])",
			"input:not([disabled])",
			"select:not([disabled])",
			"textarea:not([disabled])",
			'[tabindex]:not([tabindex="-1"])',
		].join(",");

		let previouslyFocused = null;
		let isOpen = false;

		const getFocusable = () => {
			const controls = [
				...menu.querySelectorAll(focusableSelector),
				...document.querySelectorAll(
					"#header .dxndre-nav-left a, " +
						"#header .dxndre-nav-left button, " +
						"#header .dxndre-nav-left input, " +
						"#header .dxndre-navbar-brand-centered",
				),
				toggle,
			];

			return [...new Set(controls)].filter((element) => {
				const style = window.getComputedStyle(element);

				return (
					element.getClientRects().length > 0 &&
					style.visibility !== "hidden" &&
					style.display !== "none" &&
					!element.closest("[inert]")
				);
			});
		};

		const lockScroll = () => {
			body.classList.add("nav-open");
		};

		const unlockScroll = () => {
			body.classList.remove("nav-open");
		};

		// Bootstrap starts opening.
		menu.addEventListener("show.bs.collapse", () => {
			delete menu.dataset.dxClosing;

			previouslyFocused = document.activeElement;

			isOpen = true;

			lockScroll();

			menu.removeAttribute("inert");
			menu.setAttribute("aria-hidden", "false");
		});

		// Bootstrap completes opening.
		menu.addEventListener("shown.bs.collapse", () => {
			isOpen = true;

			const currentLink = menu.querySelector(
				".current-menu-item > a, " + ".current_page_item > a",
			);

			const firstLink = menu.querySelector(".dx-menu__list > li > a");

			const target = currentLink || firstLink;

			if (target) {
				target.focus({ preventScroll: true });
			}
		});

		// Bootstrap starts closing.
		menu.addEventListener("hide.bs.collapse", () => {
			menu.dataset.dxClosing = "true";

			isOpen = false;

			// Keep focus away from disappearing menu items.
			if (menu.contains(document.activeElement)) {
				toggle.focus({ preventScroll: true });
			}
		});

		// Bootstrap completes closing.
		menu.addEventListener("hidden.bs.collapse", () => {
			isOpen = false;

			unlockScroll();

			menu.setAttribute("inert", "");
			menu.setAttribute("aria-hidden", "true");

			const restoreFocus = previouslyFocused;

			if (
				restoreFocus &&
				restoreFocus.isConnected &&
				typeof restoreFocus.focus === "function"
			) {
				restoreFocus.focus({ preventScroll: true });
			} else {
				toggle.focus({ preventScroll: true });
			}

			previouslyFocused = null;
		});

		// Handle keyboard accessibility.
		document.addEventListener("keydown", (event) => {
			if (!isOpen) return;

			// Escape closes the menu.
			if (event.key === "Escape") {
				event.preventDefault();

				const instance = Collapse.getOrCreateInstance(menu, {
					toggle: false,
				});

				instance.hide();

				return;
			}

			// Trap focus inside navigation controls.
			if (event.key !== "Tab") return;

			const focusable = getFocusable();

			if (!focusable.length) return;

			const first = focusable[0];
			const last = focusable[focusable.length - 1];

			const currentIndex = focusable.indexOf(document.activeElement);

			if (event.shiftKey) {
				if (currentIndex <= 0) {
					event.preventDefault();
					last.focus();
				}
			} else {
				if (currentIndex === focusable.length - 1) {
					event.preventDefault();
					first.focus();
				}
			}
		});

		// Close when navigating to a section on the same page.
		menu.querySelectorAll("a[href]").forEach((link) => {
			link.addEventListener("click", () => {
				const destination = new URL(link.href, window.location.href);

				const current = new URL(window.location.href);

				const samePage =
					destination.origin === current.origin &&
					destination.pathname === current.pathname &&
					destination.search === current.search;

				if (!samePage) return;

				const instance = Collapse.getOrCreateInstance(menu, {
					toggle: false,
				});

				instance.hide();
			});
		});

		// Ensure overlay is inaccessible while closed.
		if (!menu.classList.contains("show")) {
			menu.setAttribute("inert", "");
			menu.setAttribute("aria-hidden", "true");
		} else {
			isOpen = true;
			lockScroll();

			menu.removeAttribute("inert");
			menu.setAttribute("aria-hidden", "false");
		}

		// Safety net for returning from browser history.
		window.addEventListener("pageshow", () => {
			if (!menu.classList.contains("show")) {
				isOpen = false;
				unlockScroll();

				menu.setAttribute("inert", "");
				menu.setAttribute("aria-hidden", "true");
			}
		});
	}

	dxOnPageReady(initDxndreNavigation);

	// Client Dashboard Loading Test

	dxOnPageReady(() => {
		if (!document.body.classList.contains("page-dashboard")) return;

		// Dashboard-specific JS here
		console.log("Client dashboard loaded");
	});

	console.log("DX DASHBOARD JS LOADED");

	// Client Dashboard Request Update

	dxOnPageReady(() => {
		if (!document.body.classList.contains("page-dashboard")) return;

		// UX: if modal fails / Bootstrap not present, send them to fallback page
		const newTicketBtn = document.querySelector(
			'[data-bs-target="#newTicketModal"]',
		);
		if (newTicketBtn && typeof window.bootstrap === "undefined") {
			newTicketBtn.addEventListener("click", (e) => {
				e.preventDefault();
				window.location.href = "/submit-ticket/";
			});
		}

		// Request update button UX-only (you can wire AJAX later)
		const requestBtn = document.querySelector(".request-update");
		if (requestBtn) {
			requestBtn.addEventListener("click", () => {
				requestBtn.textContent = "Request Sent ✓";
				requestBtn.disabled = true;
				requestBtn.classList.add("is-disabled");
			});
		}
	});

	// AJAX Message posting for Client Portal status update agent

	const form = document.querySelector(".ticket-reply-form");

	if (form) {
		form.addEventListener("submit", async (e) => {
			e.preventDefault();

			const data = new FormData(form);

			const res = await fetch(form.action, {
				method: "POST",
				body: data,
			});

			const html = await res.text();

			document
				.querySelector(".ticket-thread")
				.insertAdjacentHTML("beforeend", html);

			form.reset();
		});
	}

	// Add image button for client portal support ticket form

	dxOnPageReady(() => {
		const addBtn = document.querySelector(".add-image-btn");
		const fields = document.querySelectorAll(".ticket-image-field");

		if (!addBtn || !fields.length) return;

		let visibleCount = 1;

		addBtn.addEventListener("click", () => {
			if (visibleCount < fields.length) {
				fields[visibleCount].classList.remove("is-hidden");
				visibleCount++;
			}

			if (visibleCount >= fields.length) {
				addBtn.disabled = true;
				addBtn.textContent = "Maximum images added";
			}
		});
	});

	// AJAX Tab Switching

	document.addEventListener("click", (e) => {
		const link = e.target.closest(".js-ticket-link");
		if (!link) return;

		e.preventDefault();

		console.log("Ticket clicked", link.dataset.ticketId);

		const ticketId = link.dataset.ticketId;
		const panel = document.querySelector(".dashboard-panel");

		console.log("Sending AJAX for ticket", ticketId);

		panel.classList.add("is-loading");

		const formData = new FormData();
		formData.append("action", "dx_load_ticket_panel");
		formData.append("ticket_id", ticketId);
		formData.append("nonce", DX_DASHBOARD.nonce);

		fetch(DX_DASHBOARD.ajax_url, {
			method: "POST",
			credentials: "same-origin",
			body: formData,
		})
			.then((res) => res.json())
			.then((res) => {
				if (!res.success || !res.data.html) {
					panel.innerHTML = "<p>Unable to load ticket.</p>";
					return;
				}

				panel.innerHTML = res.data.html;
				panel.classList.remove("is-loading");

				document
					.querySelectorAll(".ticket")
					.forEach((t) => t.classList.remove("is-active"));

				link.closest(".ticket").classList.add("is-active");
			})
			.catch((err) => {
				console.error("FETCH FAILED", err);
				panel.classList.remove("is-loading");
			});
	});

	// Tab JS for Client Portal

	document.addEventListener("click", (e) => {
		const tab = e.target.closest(".dashboard-tab[data-status]");
		if (!tab) return;

		const status = tab.dataset.status;

		document
			.querySelectorAll(".dashboard-tab")
			.forEach((t) => t.classList.remove("is-active"));
		tab.classList.add("is-active");

		document.querySelectorAll(".ticket").forEach((ticket) => {
			const ticketStatus = ticket.dataset.status;

			if (status === "open") {
				ticket.style.display =
					ticketStatus !== "resolved" && ticketStatus !== "cancelled"
						? ""
						: "none";
			} else {
				ticket.style.display = ticketStatus === status ? "" : "none";
			}
		});
	});

	// Cancel Ticket

	document.addEventListener("click", (e) => {
		const btn = e.target.closest(".js-cancel-ticket");
		if (!btn) return;

		const ticketId = btn.dataset.ticketId;
		const input = document.getElementById("cancel-ticket-id");

		if (input) {
			input.value = ticketId;
		}
	});

	// Tab Switching using keyboard

	document.addEventListener("keydown", (e) => {
		if (!document.body.classList.contains("page-dashboard")) return;

		const tickets = [...document.querySelectorAll(".ticket")];
		const active = document.querySelector(".ticket.is-active");
		if (!active) return;

		let index = tickets.indexOf(active);

		if (e.key === "ArrowDown") {
			e.preventDefault();
			index = Math.min(index + 1, tickets.length - 1);
			tickets[index].querySelector(".js-ticket-link").click();
		}

		if (e.key === "ArrowUp") {
			e.preventDefault();
			index = Math.max(index - 1, 0);
			tickets[index].querySelector(".js-ticket-link").click();
		}
	});

	// Make the panel load once
	dxOnPageReady(() => {
		const first = document.querySelector(".js-ticket-link");
		if (first) {
			first.click();
		}
	});

	// Converting Gallery into carousel
	document.querySelectorAll(".wp-block-group.gallery").forEach((gallery) => {
		const track = gallery.querySelector(".wp-block-gallery");
		if (!track) return;

		// Prevent double-init
		if (track.dataset.cloned) return;
		track.dataset.cloned = "true";

		const slides = [...track.children];

		slides.forEach((slide) => {
			track.appendChild(slide.cloneNode(true));
		});
	});

	// Duplicating Gallery Carousel

	document.querySelectorAll(".wp-block-group.gallery").forEach((gallery) => {
		const track = gallery.querySelector(".wp-block-gallery");
		if (!track) return;

		// Prevent double backdrop creation
		if (gallery.querySelector(".gallery-backdrop")) return;

		// Clone the gallery
		const backdrop = track.cloneNode(true);

		// Mark + style hook
		backdrop.classList.add("gallery-backdrop");
		backdrop.setAttribute("aria-hidden", "true");

		// Insert backdrop before the original
		track.parentNode.insertBefore(backdrop, track);

		// Ensure stacking context
		gallery.style.position = "relative";
	});

	// Adding glowing backgrounds to all images via duplication and class additions
	document.querySelectorAll("#main section.about figure").forEach((figure) => {
		const img = figure.querySelector("img");
		if (!img) return;

		// Prevent double cloning
		if (figure.dataset.backdrop === "true") return;
		figure.dataset.backdrop = "true";

		// Ensure positioning context
		figure.style.position = "relative";

		// Clone image
		const backdrop = img.cloneNode(true);
		backdrop.classList.add("image-backdrop");
		backdrop.setAttribute("aria-hidden", "true");

		// Insert behind original
		figure.insertBefore(backdrop, img);
	});

	// Homepage Bootstrap Modal (for identifying client)
	dxOnPageReady(() => {
		const hireBtn = document.querySelector(".js-hire-me");
		if (!hireBtn) return;

		const hireModal = new Modal("#hireMeModal");
		const clientModal = new Modal("#clientModal");
		const recruiterModal = new Modal("#recruiterModal");

		hireBtn.addEventListener("click", (e) => {
			e.preventDefault();
			hireModal.show();
		});

		document.querySelector(".js-client-path")?.addEventListener("click", () => {
			hireModal.hide();
			setTimeout(() => clientModal.show(), 200);
		});

		document
			.querySelector(".js-recruiter-path")
			?.addEventListener("click", () => {
				hireModal.hide();
				setTimeout(() => recruiterModal.show(), 200);
			});
	});

	// Auto-rotation of services tabs

	dxOnPageReady(() => {
		const nav = document.querySelector('.services-nav');
		const tabs = [...(nav?.querySelectorAll('.nav-link') || [])];
		if (!tabs.length) return;

		const reduced = matchMedia('(prefers-reduced-motion: reduce)');
		const desktop = matchMedia('(min-width: 992px)');
		let rotation;
		const canRotate = () => tabs.length > 1 && desktop.matches && !reduced.matches && !document.hidden && !nav.matches(':hover, :focus-within');
		const schedule = () => {
			clearTimeout(rotation);
			if (!canRotate()) return;
			rotation = setTimeout(() => {
				if (!canRotate()) return;
				const current = tabs.findIndex(tab => tab.classList.contains('active'));
				tabs[(current + 1) % tabs.length].click();
			}, 8000);
		};
		['mouseenter', 'mouseleave', 'focusin', 'click'].forEach(event => nav.addEventListener(event, schedule));
		nav.addEventListener('focusout', () => requestAnimationFrame(schedule));
		document.addEventListener('visibilitychange', schedule);
		reduced.addEventListener('change', schedule);
		desktop.addEventListener('change', schedule);
		schedule();

		// Duplicating Services Tab images for glowing backdrop effect

		document.querySelectorAll(".service-image.foreground").forEach((img) => {
			// Prevent duplicate cloning
			if (img.dataset.hasBackdrop) return;

			const clone = img.cloneNode(true);

			clone.classList.remove("foreground");
			clone.classList.add("background");
			clone.setAttribute("aria-hidden", "true");
			clone.loading = "eager";

			img.dataset.hasBackdrop = "true";

			img.parentNode.insertBefore(clone, img);
		});
	});

	// Projects Marquee

	(() => {
		const marquee = document.querySelector(".projects-marquee");
		const track = marquee?.querySelector(".marquee-track");
		if (!track) return;

		// Duplicate content for seamless loop
		const items = [...track.children];
		items.forEach((item) => track.appendChild(item.cloneNode(true)));

		let position = 0;
		let speed = 0.6; // base speed
		let targetSpeed = speed;

		function animate() {
			position -= targetSpeed;
			const resetPoint = track.scrollWidth / 2;

			if (Math.abs(position) >= resetPoint) {
				position = 0;
			}

			track.style.transform = `translate3d(${position}px,0,0)`;

			// Smooth easing toward target speed
			targetSpeed += (speed - targetSpeed) * 0.08;

			requestAnimationFrame(animate);
		}

		marquee.addEventListener("mouseenter", () => {
			speed = 0.05; // slow glide instead of stop
		});

		marquee.addEventListener("mouseleave", () => {
			speed = 0.6;
		});

		animate();
	})();

	// Previous modal back button functionality

	document.addEventListener("click", (e) => {
		const backBtn = e.target.closest(".modal-back");
		if (!backBtn) return;

		const targetModal = backBtn.dataset.backTo;
		const currentModal = backBtn.closest(".modal");

		if (!targetModal || !currentModal) return;

		const currentInstance = Modal.getInstance(currentModal);
		currentInstance.hide();

		const nextModalEl = document.querySelector(targetModal);
		const nextInstance = new Modal(nextModalEl);
		nextInstance.show();
	});

	// Make sure only mone modal is open at a time

	dxOnPageReady(() => {
		// -----------------------------
		// Modal controller
		// -----------------------------
		function showModalSafely(targetSelector) {
			const openModals = document.querySelectorAll(".modal.show");

			if (openModals.length) {
				let remaining = openModals.length;

				openModals.forEach((modal) => {
					const instance = Modal.getInstance(modal);
					if (!instance) {
						remaining--;
						return;
					}

					modal.addEventListener(
						"hidden.bs.modal",
						() => {
							remaining--;
							if (remaining === 0) {
								openTargetModal(targetSelector);
							}
						},
						{ once: true },
					);

					instance.hide();
				});
			} else {
				openTargetModal(targetSelector);
			}
		}

		function openTargetModal(targetSelector) {
			const modalEl = document.querySelector(targetSelector);
			if (!modalEl) return;

			// 👇 Check if this is YOUR gym modal
			const isGymModal = modalEl.classList.contains("dx-gym-share-modal");

			const modal = Modal.getOrCreateInstance(modalEl, {
				backdrop: isGymModal ? false : "static",
				focus: true,
			});

			// 🔥 ONLY run custom backdrop logic for gym modal
			if (isGymModal) {
				const archiveSection = document.querySelector("[data-gyms-archive]");

				if (archiveSection) {
					archiveSection
						.querySelectorAll(".modal-backdrop")
						.forEach((el) => el.remove());

					const backdrop = document.createElement("div");
					backdrop.className = "modal-backdrop fade show";

					archiveSection.appendChild(backdrop);

					backdrop.addEventListener("click", () => modal.hide());
				}

				modalEl.addEventListener(
					"hidden.bs.modal",
					() => {
						document
							.querySelectorAll("[data-gyms-archive] .modal-backdrop")
							.forEach((el) => el.remove());
					},
					{ once: true },
				);
			}

			modal.show();
		}

		// -----------------------------
		// Step 2: Navigation bindings
		// -----------------------------

		// Client path
		document.querySelector(".js-client-path")?.addEventListener("click", () => {
			showModalSafely("#clientModal");
		});

		// Recruiter path
		document
			.querySelector(".js-recruiter-path")
			?.addEventListener("click", () => {
				showModalSafely("#recruiterModal");
			});

		// Back buttons (delegated)
		document.addEventListener("click", (e) => {
			const backBtn = e.target.closest(".modal-back");
			if (!backBtn) return;

			const target = backBtn.dataset.backTo;
			if (!target) return;

			showModalSafely(target);
		});

		// -----------------------------
		// Step 3: Cleanup safety net
		// -----------------------------
		document.addEventListener("hidden.bs.modal", () => {
			document.body.classList.remove("modal-open");
			document.querySelectorAll(".modal-backdrop").forEach((b) => b.remove());
		});
	});

	// Gallery marquee for Portfolio page

	document.querySelectorAll(".gallery-marquee").forEach((marquee) => {
		const track = marquee.querySelector(".gallery-track");
		if (!track) return;

		const galleries = track.querySelectorAll(":scope > .wp-block-gallery");
		if (galleries.length < 2) return;

		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let position = 0, period = 0, frame = 0, previousTime = null;
		let visible = !("IntersectionObserver" in window), hovered = false;
		const running = () => visible && !hovered && !document.hidden && !reduced.matches && period > 0;
		const paint = () => { track.style.transform = "translate3d(" + position + "px, 0, 0)"; };
		const sync = () => {
			if (running()) {
				if (!frame) frame = requestAnimationFrame(animate);
			} else {
				cancelAnimationFrame(frame);
				frame = 0;
				previousTime = null;
			}
		};
		function animate(time) {
			frame = 0;
			if (!running()) return;
			if (previousTime !== null) position = -((-position + Math.min(time - previousTime, 64) * .03) % period);
			previousTime = time;
			paint();
			sync();
		}
		const measure = () => {
			const first = galleries[0].getBoundingClientRect();
			const second = galleries[1].getBoundingClientRect();
			const nextPeriod = second.left - first.left;
			if (nextPeriod > 0 && nextPeriod !== period) {
				position = period ? position / period * nextPeriod : 0;
				period = nextPeriod;
				paint();
			}
			sync();
		};

		track.classList.add("is-marquee-driven");
		marquee.addEventListener("mouseenter", () => { hovered = true; sync(); });
		marquee.addEventListener("mouseleave", () => { hovered = false; sync(); });
		if ("IntersectionObserver" in window) {
			const observer = new IntersectionObserver(([entry]) => {
				visible = entry.isIntersecting;
				sync();
			});
			observer.observe(marquee);
		}
		if ("ResizeObserver" in window) {
			const observer = new ResizeObserver(measure);
			observer.observe(galleries[0]);
			observer.observe(galleries[1]);
		}
		addEventListener("resize", measure, { passive: true });
		document.addEventListener("visibilitychange", sync);
		reduced.addEventListener("change", () => {
			if (reduced.matches) {
				position = 0;
				paint();
			}
			sync();
		});
		measure();
	});

	function initSmartSearchSuggestions() {
		const suggestionsEl = document.querySelector(".search-suggestions");
		if (!suggestionsEl || suggestionsEl.dataset.enhance !== "true") return;

		const searchInput = document.querySelector('input[type="search"]');

		const params = new URLSearchParams(window.location.search);
		const query = searchInput?.value.trim() || params.get("s")?.trim();

		if (!query) return;

		fetch(`/wp-json/wp/v2/search?search=${encodeURIComponent(query)}`)
			.then((res) => res.json())
			.then((results) => {
				if (!Array.isArray(results) || !results.length) return;

				const seen = new Set();
				const fragment = document.createDocumentFragment();

				results.slice(0, 6).forEach((item, index) => {
					if (!item.title || seen.has(item.title)) return;
					seen.add(item.title);

					const li = document.createElement("li");
					li.style.setProperty("--delay", index);

					li.innerHTML = `
						<a href="${item.url}" class="search-suggestion">
							<span class="suggestion-type">
								${item.subtype.replace("-", " ")}
							</span>
							<div class="suggestion-content">
								<span class="suggestion-label">${item.title}</span>
								<span class="suggestion-arrow">→</span>
							</div>
						</a>
					`;

					fragment.appendChild(li);
				});

				if (!fragment.childNodes.length) return;

				suggestionsEl.innerHTML = "";
				suggestionsEl.appendChild(fragment);
				suggestionsEl.classList.add("is-visible");
			})
			.catch(() => {
				// silent fail
			});
	}

	dxOnPageReady(() => {
		// Initialise search suggestions
		initSmartSearchSuggestions();

		// Visibility listener for Homepage Hero inner content
		const hero = document.querySelector(".cover-content");
		if (!hero) return;

		requestAnimationFrame(() => {
			hero.classList.add("is-revealed");
		});
	});

	/* ==========================
	CASE STUDY: STORY CONTROLLER (SIMPLIFIED)
	========================== */

	function initStoryController() {
		const sections = [...document.querySelectorAll(".story-section")];
		const nav = document.querySelector(".chapter-selector");
		if (!sections.length || !nav || document.body.dataset.storyInit) return;
		document.body.dataset.storyInit = "true";
		document.documentElement.classList.add("case-study-document");
		const railTitle = nav.querySelector('.dx-project-rail-title');
		const heroTitle = document.querySelector('.story-hero .entry-title');
		const header = document.getElementById('header');
		if (railTitle && heroTitle) {
			let frame = 0;
			const paintRail = () => {
				frame = 0;
				const top = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
				railTitle.classList.toggle('is-visible', heroTitle.getBoundingClientRect().bottom <= top);
			};
			const scheduleRail = () => { if (!frame) frame = requestAnimationFrame(paintRail); };
			addEventListener('scroll', scheduleRail, { passive: true });
			addEventListener('resize', scheduleRail, { passive: true });
			addEventListener('pageshow', scheduleRail);
			paintRail();
		}
		const backgrounds = [
			...document.querySelectorAll(".story-backgrounds .bg"),
		];
		const links = sections.map((section, i) => {
			const chapter = section.querySelector(".cs-chapter");
			if (!chapter.id) chapter.id = "chapter-" + (i + 1);
			const li = document.createElement("li"),
				a = document.createElement("a");
			a.href = "#" + chapter.id;
			a.textContent = String(i + 1).padStart(2, "0");
			a.setAttribute(
				"aria-label",
				chapter.querySelector("h2")?.textContent || "Chapter " + (i + 1),
			);
			a.title = a.getAttribute("aria-label");
			const chapterName = document.createElement("span");
			chapterName.className = "chapter-name";
			chapterName.textContent = a.title;
			a.append(chapterName);
			a.addEventListener("click", (event) => {
				if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
					return;
				event.preventDefault();
				section.scrollIntoView({
					behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
						? "instant"
						: "smooth",
				});
				history.replaceState(null, "", a.hash);
			});
			li.append(a);
			return { li, a, id: chapter.id };
		});
		nav.querySelector("ul").replaceChildren(...links.map((link) => link.li));
		sections.forEach((section) =>
			section.querySelectorAll(".cs-panel-track").forEach((track) => {
				const hint = document.createElement("p");
				hint.className = "cs-card-hint";
				hint.textContent = "Swipe or scroll across to explore →";
				track.before(hint);
				track.tabIndex = 0;
				track.setAttribute("role", "region");
				track.setAttribute(
					"aria-label",
					"Chapter cards — scroll horizontally to explore",
				);
			}),
		);
		let queued = false;
		function update() {
			queued = false;
			const active = sections.findIndex((section) => {
				const r = section.getBoundingClientRect();
				return r.top <= innerHeight / 2 && r.bottom > innerHeight / 2;
			});
			document.body.classList.toggle("is-in-chapters", active >= 0);
			nav.inert = active < 0;
			nav.setAttribute("aria-hidden", String(active < 0));
			if (active < 0) return;
			sections.forEach((section, i) =>
				section.classList.toggle("viewport-active", i === active),
			);
			links.forEach(({ li, a }, i) => {
				li.classList.toggle("is-active", i === active);
				if (i === active) a.setAttribute("aria-current", "location");
				else a.removeAttribute("aria-current");
			});
			backgrounds.forEach((bg) =>
				bg.classList.toggle("is-active", bg.dataset.bg === links[active].id),
			);
		}
		const schedule = () => {
			if (!queued) {
				queued = true;
				requestAnimationFrame(update);
			}
		};
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule, { passive: true });
		window.addEventListener("pageshow", schedule);
		update();
	}

	dxOnPageReady(initStoryController);
	window.addEventListener("pageshow", initStoryController);

	/* ==========================
	PROJECTS ARCHIVE
	========================== */

	(() => {
		const archive = document.querySelector("[data-projects-archive]");
		if (!archive) return;

		const grid = archive.querySelector("[data-projects-grid]");
		const search = archive.querySelector("[data-project-search]");
		const filterButtons = [
			...archive.querySelectorAll(".project-filter-buttons button"),
		];
		const titleEl = archive.querySelector("[data-projects-state-title]");
		const emptyEl = archive.querySelector("[data-projects-empty]");

		if (!grid) return;

		const allCards = [...grid.querySelectorAll(".project-card")];

		let activeMode = "filter";
		let activeValue = "all";

		const LABELS = {
			all: "All",
			design: "Design",
			development: "WordPress",
			static: "Static",
			shopify: "Shopify",
			freelance: "Freelance",
			commercial: "Commercial",
		};

		const updateTitle = () => {
			if (!titleEl) return;
			titleEl.textContent = LABELS[activeValue] || "All";
		};

		const matchesFilter = (card) => {
			if (activeValue === "all") return true;

			if (activeMode === "filter") {
				const types = (card.getAttribute("data-type") || "")
					.split(/\s+/)
					.map((value) => value.trim())
					.filter(Boolean);

				return types.includes(activeValue);
			}

			if (activeMode === "context") {
				return (card.getAttribute("data-context") || "") === activeValue;
			}

			return true;
		};

		const update = () => {
			const q = (search?.value || "").trim().toLowerCase();

			let visibleCount = 0;

			allCards.forEach((card) => {
				const haystack = (card.getAttribute("data-search") || "").toLowerCase();
				const searchOk = !q || haystack.includes(q);
				const filterOk = matchesFilter(card);
				const show = searchOk && filterOk;

				card.hidden = !show;

				if (show) {
					visibleCount++;
				}
			});

			if (emptyEl) {
				emptyEl.hidden = visibleCount !== 0;
			}

			const count = archive.querySelector("[data-projects-count]");
			if (count) count.textContent = String(visibleCount);
			const countLabel = archive.querySelector("[data-projects-count-label]");
			if (countLabel)
				countLabel.textContent = visibleCount === 1 ? "project" : "projects";
			filterButtons.forEach((button) =>
				button.setAttribute(
					"aria-pressed",
					String(button.classList.contains("is-active")),
				),
			);
			updateTitle();
		};

		filterButtons.forEach((button) => {
			button.addEventListener("click", () => {
				filterButtons.forEach((btn) => btn.classList.remove("is-active"));
				button.classList.add("is-active");

				if (button.hasAttribute("data-filter")) {
					activeMode = "filter";
					activeValue = button.getAttribute("data-filter") || "all";
				} else if (button.hasAttribute("data-context")) {
					activeMode = "context";
					activeValue = button.getAttribute("data-context") || "all";
				}

				update();
			});
		});

		search?.addEventListener("input", update);

		update();
	})();

	/* ==========================
	GYMS ARCHIVE
	========================== */

	(() => {
		const archive = document.querySelector("[data-gyms-archive]");
		if (!archive) return;

		const grid = archive.querySelector("[data-gyms-grid]");
		const search = archive.querySelector("[data-gym-search]");
		const sortSel = archive.querySelector("[data-gym-sort]");
		const buttons = [...archive.querySelectorAll(".gym-filter-buttons button")];
		const viewBtns = [...archive.querySelectorAll("[data-gym-view]")];
		const titleEl = archive.querySelector("[data-gyms-state-title]");
		const emptyEl = archive.querySelector("[data-gyms-empty]");
		const loadMore = archive.querySelector("[data-gyms-load-more]");

		const compareBar = archive.querySelector("[data-gym-compare-bar]");
		const compareCount = archive.querySelector("[data-gym-compare-count]");
		const compareSelected = archive.querySelector(
			"[data-gym-compare-selected]",
		);
		const compareTrigger = archive.querySelector("[data-gym-compare-trigger]");
		const compareClear = archive.querySelector("[data-gym-compare-clear]");
		const compareShareButtons = [
			...archive.querySelectorAll("[data-gym-compare-share]"),
		];
		const comparison = archive.querySelector("[data-gym-comparison]");
		const comparisonTable = archive.querySelector(
			"[data-gym-comparison-table]",
		);
		const comparisonClose = archive.querySelector("[data-gym-compare-close]");
		const comparisonMapEl = archive.querySelector("[data-gym-comparison-map]");

		const sharePanel = archive.querySelector("[data-gym-share-panel]");
		const shareInput = archive.querySelector("[data-gym-share-input]");
		const shareStatus = archive.querySelector("[data-gym-share-status]");
		const shareCopyBtn = archive.querySelector("[data-gym-share-copy]");
		const shareCloseBtn = archive.querySelector("[data-gym-share-close]");

		if (!grid) return;

		const allCards = [...grid.querySelectorAll("[data-gym-card]")];
		const league = initGymLeague(archive, allCards);

		const LABELS = {
			all: "All",
			davidlloyds: "David Lloyd",
			puregym: "PureGym",
			fitnessfirst: "Fitness First",
			gymbox: "Gymbox",
			virginactive: "Virgin Active",
			bodyworks: "Bodyworks Gym",
			thegymgroup: "The Gym Group",
			other: "Other",
		};

		const assessedAmenities = new Set();
		const amenities = document.createElement("fieldset");
		amenities.className = "league-amenity-filters";
		const amenityLegend = document.createElement("legend");
		amenityLegend.textContent = "Assessed amenities";
		amenities.append(amenityLegend);
		const amenityOptions = [
			["gymScore", "Gym"],
			["swimScore", "Swimming & Wetside Facilities"],
			["cafeScore", "Café & Work Area"],
			["spaScore", "Spa Retreat / Sauna Facilities"],
		];
		amenityOptions.forEach(([key, label]) => {
			const option = document.createElement("label");
			const input = document.createElement("input");
			input.type = "checkbox";
			input.value = key;
			input.addEventListener("change", () => {
				if (input.checked) assessedAmenities.add(key);
				else assessedAmenities.delete(key);
				visibleCount = 10;
				update();
			});
			option.append(input, document.createTextNode(label));
			amenities.append(option);
		});
		const toolbar = archive.querySelector(".filter-inputs");
		const filterDisclosure = document.createElement("details");
		filterDisclosure.className = "league-filter-disclosure";
		const filterSummary = document.createElement("summary");
		filterSummary.textContent = "Filters";
		const filterPanel = document.createElement("div");
		filterPanel.className = "league-filter-panel";
		const chainTitle = document.createElement("p");
		chainTitle.textContent = "Gym chains";
		const resetFilters = document.createElement("button");
		resetFilters.type = "button";
		resetFilters.textContent = "Clear filters";
		resetFilters.addEventListener("click", () => {
			assessedAmenities.clear();
			amenities.querySelectorAll("input").forEach((input) => {
				input.checked = false;
			});
			buttons.find((button) => button.dataset.chain === "all")?.click();
		});
		filterPanel.append(
			chainTitle,
			archive.querySelector(".gym-filter-buttons"),
			amenities,
			resetFilters,
		);
		filterDisclosure.append(filterSummary, filterPanel);
		toolbar.append(filterDisclosure);
		filterDisclosure.addEventListener("keydown", (event) => {
			if (event.key === "Escape") {
				filterDisclosure.open = false;
				filterSummary.focus();
			}
		});
		document.addEventListener("click", (event) => {
			if (!filterDisclosure.contains(event.target))
				filterDisclosure.open = false;
		});

		let activeChain =
			buttons.find((btn) => btn.classList.contains("is-active"))?.dataset
				.chain || "all";
		let visibleCount = 10;
		let selectedGyms = [];
		let compareMap = null;
		let compareMarkers = [];

		const getBranch = (el) =>
			(el.getAttribute("data-branch") || "").trim().toLowerCase();
		const getOverall = (el) => parseFloat(el.getAttribute("data-overall")) || 0;
		const getVisitedTs = (el) =>
			parseInt(el.getAttribute("data-visited-ts"), 10) || 0;

		const updateTitle = () => {
			if (!titleEl) return;
			const label = LABELS[activeChain] || "All";
			const signature = `${label}|${search?.value || ""}|${[
				...assessedAmenities,
			].join(",")}`;
			if (titleEl.dataset.filterSignature !== signature) {
				titleEl.textContent = label;
				titleEl.dataset.filterSignature = signature;
				if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
					titleEl.animate(
						[{ backgroundSize: "0% 2px" }, { backgroundSize: "100% 2px" }],
						{ duration: 450, easing: "ease-out" },
					);
				}
			}
		};

		const sortCards = (cards) => {
			const mode = sortSel?.value || "overall_desc";
			const sorted = [...cards];

			sorted.sort((a, b) => {
				const aBranch = getBranch(a);
				const bBranch = getBranch(b);
				const aOverall = getOverall(a);
				const bOverall = getOverall(b);
				const aDate = getVisitedTs(a);
				const bDate = getVisitedTs(b);

				switch (mode) {
					case "overall_desc":
						return bOverall - aOverall || aBranch.localeCompare(bBranch);
					case "overall_asc":
						return aOverall - bOverall || aBranch.localeCompare(bBranch);
					case "date_desc":
						return bDate - aDate || aBranch.localeCompare(bBranch);
					case "date_asc":
						return aDate - bDate || aBranch.localeCompare(bBranch);
					case "za":
						return bBranch.localeCompare(aBranch);
					case "az":
					default:
						return aBranch.localeCompare(bBranch);
				}
			});

			return sorted;
		};

		const getCardData = (card) => {
			if (!card || typeof card.getAttribute !== "function") {
				return null;
			}

			return {
				id: card.getAttribute("data-gym-id") || "",
				branch: card.getAttribute("data-branch-label") || "",
				chain: card.getAttribute("data-chain-label") || "",
				link: card.getAttribute("data-link") || "",
				visited: card.getAttribute("data-visited-label") || "—",
				overall: parseFloat(card.getAttribute("data-overall")),
				overallLabel: card.getAttribute("data-overall-label") || "No rating",
				membership: card.getAttribute("data-membership") || "—",
				lat: parseFloat(card.getAttribute("data-lat")),
				lng: parseFloat(card.getAttribute("data-lng")),
				scores: {
					gym: card.getAttribute("data-gym-score") || "",
					swim: card.getAttribute("data-swim-score") || "",
					spa: card.getAttribute("data-spa-score") || "",
					cafe: card.getAttribute("data-cafe-score") || "",
					clean: card.getAttribute("data-clean-score") || "",
					parking: card.getAttribute("data-parking-score") || "",
				},
			};
		};

		const scoreLabel = (value) => {
			if (value === "" || value === null || value === undefined) return "—";
			return `${value}/10`;
		};

		const getWinnerIdsForMetric = (items, getter) => {
			let best = null;
			const ids = [];

			items.forEach((item) => {
				const value = getter(item);

				if (
					value === "" ||
					value === null ||
					value === undefined ||
					!Number.isFinite(Number(value)) ||
					Number(value) < 0 ||
					Number(value) > 10
				) {
					return;
				}

				const numeric = Number(value);

				if (best === null || numeric > best) {
					best = numeric;
					ids.length = 0;
					ids.push(item.id);
				} else if (numeric === best) {
					ids.push(item.id);
				}
			});

			return ids;
		};

		const getShareUrl = () => {
			const url = new URL(window.location.href);
			if (selectedGyms.length) {
				url.searchParams.set("compare", selectedGyms.join(","));
			} else {
				url.searchParams.delete("compare");
			}
			return url.toString();
		};

		const syncShareUrl = () => {
			const url = new URL(window.location.href);
			if (selectedGyms.length) {
				url.searchParams.set("compare", selectedGyms.join(","));
			} else {
				url.searchParams.delete("compare");
			}
			window.history.replaceState({}, "", url.toString());
		};

		const openSharePanel = () => {
			if (!sharePanel || selectedGyms.length < 2) return;
			sharePanel.hidden = false;

			if (shareInput) {
				shareInput.value = getShareUrl();
				shareInput.focus();
				shareInput.select();
			}

			if (shareStatus) {
				shareStatus.textContent = "";
			}

			sharePanel.hidden = false;
		};

		const closeSharePanel = () => {
			if (!sharePanel) return;
			sharePanel.hidden = true;

			if (shareStatus) {
				shareStatus.textContent = "";
			}
		};

		const copyShareLink = () => {
			const url = shareInput?.value;
			if (!url || !shareCopyBtn) return;

			const originalText =
				shareCopyBtn.dataset.originalText || shareCopyBtn.textContent;
			shareCopyBtn.dataset.originalText = originalText;

			const resetButtonState = () => {
				window.setTimeout(() => {
					shareCopyBtn.textContent = originalText;
					shareCopyBtn.classList.remove("is-success", "is-error");
				}, 2000);
			};

			const setButtonState = (text, className) => {
				shareCopyBtn.textContent = text;
				shareCopyBtn.classList.remove("is-success", "is-error");
				shareCopyBtn.classList.add(className);
				resetButtonState();
			};

			const fallbackCopy = () => {
				const tempInput = document.createElement("textarea");
				tempInput.value = url;
				tempInput.setAttribute("readonly", "readonly");
				tempInput.style.position = "fixed";
				tempInput.style.top = "-9999px";
				tempInput.style.left = "-9999px";
				document.body.appendChild(tempInput);
				tempInput.focus();
				tempInput.select();

				let copied = false;

				try {
					copied = document.execCommand("copy");
				} catch (error) {
					copied = false;
				}

				document.body.removeChild(tempInput);

				if (copied) {
					setButtonState("Link copied", "is-success");
				} else {
					setButtonState("Copy failed", "is-error");
					shareInput?.focus();
					shareInput?.select();
				}
			};

			if (
				typeof navigator !== "undefined" &&
				navigator.clipboard &&
				typeof navigator.clipboard.writeText === "function" &&
				window.isSecureContext
			) {
				navigator.clipboard
					.writeText(url)
					.then(() => {
						setButtonState("Link copied", "is-success");
					})
					.catch(() => {
						fallbackCopy();
					});
				return;
			}

			fallbackCopy();
		};

		const initComparisonMap = () => {
			if (!comparisonMapEl || typeof L === "undefined") return null;
			if (compareMap) return compareMap;

			compareMap = L.map(comparisonMapEl, {
				scrollWheelZoom: false,
				zoomControl: true,
			});

			dxMapTiles(L,
				"https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=cb1_49v4_1_6f4e11cc72c4a39104c6f6c9",
				{
					attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
					subdomains: "abcd",
					maxZoom: 20,
				},
			).addTo(compareMap);

			return compareMap;
		};

		const renderComparisonMap = (items) => {
			if (!comparisonMapEl) return;

			const mappable = items.filter(
				(item) => !Number.isNaN(item.lat) && !Number.isNaN(item.lng),
			);

			comparisonMapEl.hidden = true;
			comparisonMapEl.parentElement.hidden = true;
			if (!mappable.length || typeof L === "undefined") return;

			const map = initComparisonMap();
			if (!map) return;
			comparisonMapEl.hidden = false;
			comparisonMapEl.parentElement.hidden = false;

			compareMarkers.forEach((marker) => marker.remove());
			compareMarkers = [];

			const points = [];

			mappable.forEach((item) => {
				const point = [item.lat, item.lng];
				points.push(point);

				const marker = L.marker(point)
					.addTo(map)
					.bindPopup(
						`<strong>${item.branch}</strong><br>${item.chain}${
							item.overallLabel ? `<br>${item.overallLabel}` : ""
						}`,
					);

				compareMarkers.push(marker);
			});

			window.setTimeout(() => {
				map.invalidateSize();
				if (points.length === 1) {
					map.setView(points[0], 12);
				} else {
					map.fitBounds(points, { padding: [40, 40] });
				}
			}, 100);
		};

		const renderComparison = () => {
			if (!comparison || !comparisonTable) return;

			if (selectedGyms.length < 2) {
				comparison.hidden = true;
				comparisonTable.innerHTML = "";
				if (comparisonMapEl) comparisonMapEl.hidden = true;
				return;
			}

			const items = selectedGyms
				.map((id) =>
					allCards.find((card) => card.getAttribute("data-gym-id") === id),
				)
				.filter(Boolean)
				.map(getCardData)
				.filter(Boolean);

			if (items.length < 2) {
				comparison.hidden = true;
				comparisonTable.innerHTML = "";
				if (comparisonMapEl) comparisonMapEl.hidden = true;
				return;
			}

			const rows = [
				{
					label: "Overall",
					format: (item) => item.overallLabel,
					winners: getWinnerIdsForMetric(items, (item) => item.overall),
				},
				{
					label: "Gym",
					format: (item) => scoreLabel(item.scores.gym),
					winners: getWinnerIdsForMetric(items, (item) => item.scores.gym),
				},
				{
					label: "Swimming & Wetside Facilities",
					format: (item) => scoreLabel(item.scores.swim),
					winners: getWinnerIdsForMetric(items, (item) => item.scores.swim),
				},
				{
					label: "Spa Retreat / Sauna Facilities",
					format: (item) =>
						`${
							item.chain.toLowerCase() === "gymbox" ? "Sauna Facilities: " : ""
						}${scoreLabel(item.scores.spa)}`,
					winners: getWinnerIdsForMetric(items, (item) => item.scores.spa),
				},
				{
					label: "Café & Work Area",
					format: (item) =>
						`${
							item.chain.toLowerCase().startsWith("david lloyd")
								? "Clubroom: "
								: ""
						}${scoreLabel(item.scores.cafe)}`,
					winners: getWinnerIdsForMetric(items, (item) => item.scores.cafe),
				},
				{
					label: "Cleanliness & Maintenance",
					format: (item) => scoreLabel(item.scores.clean),
					winners: getWinnerIdsForMetric(items, (item) => item.scores.clean),
				},
				{
					label: "Parking",
					format: (item) => scoreLabel(item.scores.parking),
					winners: getWinnerIdsForMetric(items, (item) => item.scores.parking),
				},
				{
					label: "Membership",
					format: (item) => item.membership || "—",
					winners: [],
				},
				{
					label: "Visited",
					format: (item) => item.visited || "—",
					winners: [],
				},
			];

			comparisonTable.innerHTML = `
				<div class="dx-gym-comparison__table" role="table" aria-label="Gym comparison">
					<div role="row" class="dx-gym-comparison__row dx-gym-comparison__row--head ${
						items.length === 2 ? "is-two-up" : ""
					}">
						<div role="columnheader" class="dx-gym-comparison__metric">Metric</div>
						${items
							.map(
								(item) => `
							<div role="columnheader" class="dx-gym-comparison__cell dx-gym-comparison__cell--gym">
								<h3 class="branch-name">${item.branch}</h3>
								<span>${item.chain}</span>
							</div>
						`,
							)
							.join("")}
					</div>
					${rows
						.map(
							(row) => `
						<div role="row" class="dx-gym-comparison__row ${
							items.length === 2 ? "is-two-up" : ""
						}">
							<div role="rowheader" class="dx-gym-comparison__metric">${row.label}</div>
							${items
								.map(
									(item) => `
								<div role="cell" class="dx-gym-comparison__cell ${
									row.winners.includes(item.id) ? "is-winner" : ""
								}">
									${row.format(item)}
								</div>
							`,
								)
								.join("")}
						</div>
					`,
						)
						.join("")}
				</div>
			`;

			renderComparisonMap(items);
		};

		const updateCompareBar = () => {
			if (
				!compareBar ||
				!compareCount ||
				!compareSelected ||
				!compareTrigger ||
				!compareClear
			)
				return;

			const atLimit = selectedGyms.length >= 3;
			const hasEnoughToCompare = selectedGyms.length >= 2;

			compareBar.hidden = selectedGyms.length === 0;
			compareBar.classList.toggle("is-visible", selectedGyms.length > 0);
			compareCount.textContent = String(selectedGyms.length);
			compareTrigger.disabled = !hasEnoughToCompare;
			compareClear.disabled = selectedGyms.length === 0;

			compareShareButtons.forEach((button) => {
				button.disabled = !hasEnoughToCompare;
			});

			compareSelected.innerHTML = selectedGyms
				.map((id) => {
					const card = allCards.find(
						(item) => item.getAttribute("data-gym-id") === id,
					);
					const label = card?.getAttribute("data-branch-label") || "Gym";
					const chip = document.createElement("button");
					chip.type = "button";
					chip.className = "dx-gym-compare-chip";
					chip.dataset.removeGym = id;
					chip.textContent = label + " ×";
					chip.setAttribute(
						"aria-label",
						"Remove " + label + " from comparison",
					);
					return chip.outerHTML;
				})
				.join("");

			allCards.forEach((card) => {
				const id = card.getAttribute("data-gym-id");
				const toggle = card.querySelector("[data-gym-compare-toggle]");
				if (!toggle || toggle.dataset.bound) return;

				const isSelected = selectedGyms.includes(id);
				const shouldDisable = atLimit && !isSelected;

				toggle.classList.toggle("is-active", isSelected);
				toggle.classList.toggle("is-disabled", shouldDisable);
				toggle.setAttribute("aria-pressed", isSelected ? "true" : "false");
				toggle.disabled = shouldDisable;
			});

			if (selectedGyms.length < 2) {
				closeSharePanel();
			}

			syncShareUrl();
		};

		let observedLast = null;
		const moreObserver = new IntersectionObserver(
			(entries) => {
				if (
					archive.closest(".dx-fitness")?.dataset.sectionNavigating === "true"
				)
					return;
				if (
					!entries.some(
						(entry) => entry.isIntersecting && entry.target === observedLast,
					)
				)
					return;
				moreObserver.disconnect();
				observedLast = null;
				visibleCount += 10;
				update();
			},
			{ rootMargin: "0px 0px 180px 0px", threshold: 0 },
		);

		const update = () => {
			const activeFilters =
				assessedAmenities.size + (activeChain === "all" ? 0 : 1);
			filterSummary.textContent = activeFilters
				? `Filters (${activeFilters})`
				: "Filters";
			const q = (search?.value || "").trim().toLowerCase();

			const eligible = allCards.filter((card) => {
				const chain = card.getAttribute("data-chain") || "unknown";
				const chainOk =
					activeChain === "all" ||
					chain === activeChain ||
					(activeChain === "other" &&
						!Object.prototype.hasOwnProperty.call(LABELS, chain));

				const haystack = (card.getAttribute("data-search") || "").toLowerCase();
				const searchOk = !q || haystack.includes(q);

				const amenitiesOk = [...assessedAmenities].every((key) => {
					const value = card.dataset[key];
					return (
						value !== undefined &&
						value.trim() !== "" &&
						Number.isFinite(Number(value)) &&
						Number(value) >= 0
					);
				});
				return chainOk && searchOk && amenitiesOk;
			});

			const ordered = sortCards(eligible);
			const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
			const previous = new Map();
			if (animate) {
				allCards.forEach(card => {
					if (!card.hidden && card.getClientRects().length) previous.set(card, card.getBoundingClientRect().top);
				});
			}

			ordered.forEach((card) => grid.appendChild(card));

			allCards.forEach((card) => {
				card.hidden = true;
			});

			ordered.slice(0, visibleCount).forEach((card) => {
				card.hidden = false;
			});

			if (emptyEl) {
				emptyEl.hidden = ordered.length !== 0;
			}

			moreObserver.disconnect();
			observedLast =
				ordered.length > visibleCount
					? ordered[Math.min(visibleCount, ordered.length) - 1]
					: null;
			if (observedLast) moreObserver.observe(observedLast);

			updateTitle();
			league.update(ordered, visibleCount);
			if (animate) {
				const changes = ordered.slice(0, visibleCount).filter(card => card.getClientRects().length)
					.map(card => [card, previous.get(card), card.getBoundingClientRect().top]);
				changes.forEach(([card, from, to]) => {
					if (from === to) return;
					card.animate(from === undefined ? [{opacity:0},{opacity:1}] : [
						{translate:`0 ${from - to}px`},{translate:'0 0'},
					], {duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
				});
				if (emptyEl && !emptyEl.hidden) emptyEl.animate([{opacity:0},{opacity:1}], {duration:220});
			}
		};

		buttons.forEach((btn) => {
			btn.addEventListener("click", () => {
				buttons.forEach((b) => {
					b.classList.remove("is-active");
					b.setAttribute("aria-pressed", "false");
				});
				btn.setAttribute("aria-pressed", "true");
				btn.classList.add("is-active");

				activeChain = btn.dataset.chain || "all";
				visibleCount = 10;
				update();
			});
		});

		archive.addEventListener("league-view-change", update);
		search?.addEventListener("input", () => {
			visibleCount = 10;
			update();
		});

		sortSel?.addEventListener("change", () => {
			visibleCount = 10;
			update();
		});

		viewBtns.forEach((btn) => {
			btn.addEventListener("click", () => {
				viewBtns.forEach((b) => b.classList.remove("is-active"));
				btn.classList.add("is-active");

				const view = btn.getAttribute("data-gym-view") || "cards";
				archive.setAttribute("data-view", view);
			});
		});

		grid?.addEventListener("click", (e) => {
			const toggle = e.target.closest("[data-notes-toggle]");
			if (!toggle || toggle.dataset.bound) return;

			const card = toggle.closest("[data-gym-card]");
			const panel = card?.querySelector("[data-notes-panel]");
			if (!card || !panel) return;

			const isOpen = card.classList.contains("is-notes-open");
			card.classList.toggle("is-notes-open", !isOpen);
			toggle.setAttribute("aria-expanded", String(!isOpen));
		});

		grid?.addEventListener("click", (e) => {
			const compareBtn = e.target.closest("[data-gym-compare-toggle]");
			if (!compareBtn || compareBtn.disabled) return;

			const card = compareBtn.closest("[data-gym-card]");
			if (!card) return;

			const id = card.getAttribute("data-gym-id");
			if (!id) return;

			if (selectedGyms.includes(id)) {
				selectedGyms = selectedGyms.filter((item) => item !== id);
			} else {
				if (selectedGyms.length >= 3) return;
				selectedGyms = [...selectedGyms, id];
			}

			updateCompareBar();
			renderComparison();
		});

		compareTrigger?.addEventListener("click", () => {
			renderComparison();
			comparison?.removeAttribute("hidden");
			comparison?.scrollIntoView({ behavior: "smooth", block: "start" });
		});

		compareSelected?.addEventListener("click", (event) => {
			const button = event.target.closest("[data-remove-gym]");
			if (!button) return;
			selectedGyms = selectedGyms.filter(
				(id) => id !== button.dataset.removeGym,
			);
			updateCompareBar();
			renderComparison();
		});

		compareClear?.addEventListener("click", () => {
			selectedGyms = [];
			updateCompareBar();
			renderComparison();
		});

		compareShareButtons.forEach((btn) => {
			btn.addEventListener("click", openSharePanel);
		});

		shareCopyBtn?.addEventListener("click", copyShareLink);
		shareCloseBtn?.addEventListener("click", closeSharePanel);

		comparisonClose?.addEventListener("click", () => {
			if (comparison) {
				comparison.hidden = true;
			}
		});

		const compareParam = new URLSearchParams(window.location.search).get(
			"compare",
		);
		if (compareParam) {
			selectedGyms = compareParam
				.split(",")
				.map((id) => id.trim())
				.filter((id) =>
					allCards.some((card) => card.getAttribute("data-gym-id") === id),
				)
				.slice(0, 3);

			if (selectedGyms.length >= 2) {
				renderComparison();
				comparison?.removeAttribute("hidden");

				window.setTimeout(() => {
					comparison?.scrollIntoView({
						behavior: "smooth",
						block: "start",
					});
				}, 100);
			}
		}

		const initialViewBtn = viewBtns.find((btn) =>
			btn.classList.contains("is-active"),
		);
		archive.setAttribute(
			"data-view",
			initialViewBtn?.getAttribute("data-gym-view") || "cards",
		);

		const animatedCards = new WeakSet();

		const animateCardBars = (card) => {
			if (!card || animatedCards.has(card)) return;

			const bars = [...card.querySelectorAll(".dx-score-bar span")];
			if (!bars.length) return;

			animatedCards.add(card);

			bars.forEach((bar, index) => {
				const pct =
					getComputedStyle(bar).getPropertyValue("--pct").trim() || "0";
				bar.style.transform = "scaleX(0)";

				window.setTimeout(() => {
					bar.style.transform = `scaleX(${pct})`;
				}, index * 100);
			});
		};

		const cardObserver = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						animateCardBars(entry.target);
						cardObserver.unobserve(entry.target);
					}
				});
			},
			{
				threshold: 0.2,
				rootMargin: "0px 0px -10% 0px",
			},
		);

		allCards.forEach((card) => {
			cardObserver.observe(card);
		});

		updateCompareBar();
		renderComparison();
		update();
		archive.classList.remove("is-loading");
		archive.removeAttribute("aria-busy");
		archive.querySelector(".league-loading")?.remove();
	})();

	/* ==========================
	GYM VIEWPORT-ACTIVE (DEDICATED)
	========================== */

	// The league can be taller than the viewport; do not gate it on scroll ratios.
	document
		.querySelector("[data-gyms-archive]")
		?.closest("section")
		?.classList.add("viewport-active");

	/* ==========================
	BUS DIARY
	========================== */

	dxOnPageReady(() => {
		const busEntry = document.querySelector(".bus-diary-entry");
		if (!busEntry) return;

		const mapEl = busEntry.querySelector("[data-bus-map]");
		const dock = busEntry.querySelector("[data-bus-dock]");
		const paneStage = busEntry.querySelector("[data-bus-pane-stage]");
		const toggleButtons = dock
			? [...dock.querySelectorAll("[data-view-toggle]")]
			: [];
		const paneViews = paneStage
			? [...paneStage.querySelectorAll(".bus-pane-view[data-pane-view]")]
			: [];

		/* ==========================
		BUS MAP
		========================== */

		if (mapEl) {
			const route = mapEl.dataset.route || "";
			const startName = mapEl.dataset.startName || "Start";
			const endName = mapEl.dataset.endName || "End";

			console.log("Bus map ready:", {
				route,
				start: startName,
				end: endName,
			});

			if (typeof L !== "undefined") {
				const startLat = parseFloat(mapEl.dataset.startLat);
				const startLng = parseFloat(mapEl.dataset.startLng);
				const endLat = parseFloat(mapEl.dataset.endLat);
				const endLng = parseFloat(mapEl.dataset.endLng);

				const hasStart = !Number.isNaN(startLat) && !Number.isNaN(startLng);
				const hasEnd = !Number.isNaN(endLat) && !Number.isNaN(endLng);

				if (!hasStart && !hasEnd) {
					mapEl.innerHTML =
						'<div class="bus-map__empty">No journey coordinates added yet.</div>';
				} else {
					const map = L.map(mapEl, {
						scrollWheelZoom: false,
						zoomControl: true,
					});

					dxMapTiles(L,
						"https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=cb1_49v4_1_6f4e11cc72c4a39104c6f6c9",
						{
							attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
							subdomains: "abcd",
							maxZoom: 20,
						},
					).addTo(map);

					const points = [];

					const startIcon = L.divIcon({
						className: "bus-map-marker bus-map-marker--start",
						html: "<span></span>",
						iconSize: [18, 18],
						iconAnchor: [9, 9],
					});

					const endIcon = L.divIcon({
						className: "bus-map-marker bus-map-marker--end",
						html: "<span></span>",
						iconSize: [18, 18],
						iconAnchor: [9, 9],
					});

					if (hasStart) {
						const startPoint = [startLat, startLng];
						points.push(startPoint);

						L.marker(startPoint, { icon: startIcon })
							.addTo(map)
							.bindPopup(
								`<strong>${startName}</strong>${
									route ? `<br>Route ${route}` : ""
								}`,
							);
					}

					if (hasEnd) {
						const endPoint = [endLat, endLng];
						points.push(endPoint);

						L.marker(endPoint, { icon: endIcon })
							.addTo(map)
							.bindPopup(
								`<strong>${endName}</strong>${
									route ? `<br>Route ${route}` : ""
								}`,
							);
					}

					if (hasStart && hasEnd) {
						L.polyline(
							[
								[startLat, startLng],
								[endLat, endLng],
							],
							{
								color: "#ffffff",
								weight: 4,
								opacity: 0.85,
							},
						).addTo(map);
					}

					if (points.length === 1) {
						map.setView(points[0], 13);
					} else {
						map.fitBounds(points, {
							padding: [40, 40],
						});
					}

					window.addEventListener("resize", () => {
						map.invalidateSize();
					});
				}
			}
		}

		/* ==========================
		BUS DIARY STATE SWITCHING
		Only the left pane changes state
		========================== */

		if (dock && paneStage && toggleButtons.length && paneViews.length) {
			const setActivePane = (viewName) => {
				paneViews.forEach((view) => {
					view.classList.toggle(
						"is-active",
						view.dataset.paneView === viewName,
					);
				});

				toggleButtons.forEach((button) => {
					const isActive = button.dataset.viewToggle === viewName;
					button.classList.toggle("is-active", isActive);
					button.setAttribute("aria-pressed", isActive ? "true" : "false");
				});

				if (viewName === "map") {
					window.dispatchEvent(new Event("resize"));
				}
			};

			toggleButtons.forEach((button) => {
				button.addEventListener("click", () => {
					const viewName = button.dataset.viewToggle;
					if (!viewName) return;
					setActivePane(viewName);
				});
			});

			const activeButton = dock.querySelector("[data-view-toggle].is-active");
			setActivePane(activeButton?.dataset.viewToggle || "map");
		}

		/* ==========================
		BUS PANEL TOGGLES
		========================== */

		const panelToggleButtons = [
			...busEntry.querySelectorAll("[data-bus-panel-toggle]"),
		];
		const panels = [...busEntry.querySelectorAll("[data-bus-panel]")];

		if (panelToggleButtons.length && panels.length) {
			panelToggleButtons.forEach((btn) => {
				btn.addEventListener("click", () => {
					const key = btn.dataset.busPanelToggle;
					if (!key) return;

					const panel = busEntry.querySelector(`[data-bus-panel="${key}"]`);
					if (!panel) return;

					const isHidden = panel.hasAttribute("hidden");

					panels.forEach((p) => p.setAttribute("hidden", "hidden"));

					if (isHidden) {
						panel.removeAttribute("hidden");
					}
				});
			});
		}

		/* ==========================
		TFL DEPARTURES NEAR YOU
		========================== */

		const departuresRoot = busEntry.querySelector("[data-bus-departures]");
		if (!departuresRoot) return;

		const locateBtn = departuresRoot.querySelector("[data-bus-locate]");
		const statusEl = departuresRoot.querySelector("[data-bus-status]");
		const stopsEl = departuresRoot.querySelector("[data-bus-stops]");
		const resultsEl = departuresRoot.querySelector("[data-bus-results]");

		if (!locateBtn || !statusEl || !stopsEl || !resultsEl) return;
		if (locateBtn.dataset.busLocateBound === "true") return;
		locateBtn.dataset.busLocateBound = "true";

		const hasBusConfig =
			typeof DX_BUS_DIARY !== "undefined" &&
			DX_BUS_DIARY &&
			DX_BUS_DIARY.rest_url;
		const restBase = hasBusConfig
			? DX_BUS_DIARY.rest_url.replace(/\/$/, "")
			: "";

		const setStatus = (message) => {
			statusEl.textContent = message;
		};

		const minsLabel = (seconds) => {
			if (seconds === null || seconds === undefined) return "—";
			const mins = Math.round(seconds / 60);
			if (mins <= 0) return "Due";
			return `${mins} min`;
		};

		const renderArrivals = (arrivals) => {
			if (!arrivals.length) {
				resultsEl.innerHTML = `
					<div class="bus-arrival-card">
						<div class="bus-arrival-main">No live departures found.</div>
					</div>
				`;
				return;
			}

			resultsEl.innerHTML = arrivals
				.map(
					(item) => `
				<div class="bus-arrival-card">
					<div class="bus-arrival-main">
						<div class="bus-arrival-line">${item.lineName || "Bus"}</div>
						<div class="bus-arrival-destination">${
							item.destinationName || "Unknown destination"
						}</div>
						<div class="bus-arrival-meta">${item.towards || ""}</div>
					</div>
					<div class="bus-arrival-time">${minsLabel(item.timeToStation)}</div>
				</div>
			`,
				)
				.join("");
		};

		const loadArrivals = async (stopId, stopName) => {
			setStatus(`Loading departures for ${stopName}…`);
			resultsEl.innerHTML = "";

			try {
				const res = await fetch(
					`${restBase}/tfl-stop-arrivals?stop_id=${encodeURIComponent(stopId)}`,
					{
						headers: {
							"X-WP-Nonce": DX_BUS_DIARY.nonce,
						},
					},
				);

				const data = await res.json();

				if (!data.success) {
					throw new Error(data.message || "Could not load arrivals.");
				}

				setStatus(`Showing live departures for ${stopName}`);
				renderArrivals(data.arrivals || []);
			} catch (err) {
				setStatus("Unable to load live departures right now.");
				resultsEl.innerHTML = `
					<div class="bus-arrival-card">
						<div class="bus-arrival-main">${err.message}</div>
					</div>
				`;
			}
		};

		const renderStops = (stops) => {
			if (!stops.length) {
				stopsEl.innerHTML = `
					<div class="bus-stop-card">
						<p>No nearby bus stops found.</p>
					</div>
				`;
				resultsEl.innerHTML = "";
				return;
			}

			stopsEl.innerHTML = stops
				.map(
					(stop, index) => `
				<button
					type="button"
					class="bus-stop-card ${index === 0 ? "is-active" : ""}"
					data-stop-id="${stop.id}"
					data-stop-name="${stop.name}"
				>
					<h4>${stop.name}</h4>
					<p>${stop.distance ?? "—"}m away ${
						stop.indicator ? `• Stop ${stop.indicator}` : ""
					}</p>
				</button>
			`,
				)
				.join("");

			const stopButtons = [...stopsEl.querySelectorAll("[data-stop-id]")];

			stopButtons.forEach((btn) => {
				btn.addEventListener("click", () => {
					stopButtons.forEach((b) => b.classList.remove("is-active"));
					btn.classList.add("is-active");
					loadArrivals(btn.dataset.stopId, btn.dataset.stopName);
				});
			});

			loadArrivals(stops[0].id, stops[0].name);
		};

		locateBtn.addEventListener("click", () => {
			if (!hasBusConfig) {
				setStatus("Live departures are not configured yet.");
				resultsEl.innerHTML = "";
				stopsEl.innerHTML = `
					<div class="bus-stop-card">
						<p>DX_BUS_DIARY is missing or not localised into the page.</p>
					</div>
				`;
				console.warn("DX_BUS_DIARY is missing from the page.");
				return;
			}

			setStatus("Getting your location…");
			stopsEl.innerHTML = "";
			resultsEl.innerHTML = "";

			navigator.geolocation.getCurrentPosition(
				async (position) => {
					const { latitude, longitude } = position.coords;

					try {
						const res = await fetch(
							`${restBase}/tfl-nearby-stops?lat=${encodeURIComponent(
								latitude,
							)}&lng=${encodeURIComponent(longitude)}&radius=600`,
							{
								headers: {
									"X-WP-Nonce": DX_BUS_DIARY.nonce,
								},
							},
						);

						const data = await res.json();

						if (!data.success) {
							throw new Error(data.message || "Could not load nearby stops.");
						}

						setStatus("Nearby stops found.");
						renderStops(data.stops || []);
					} catch (err) {
						setStatus("Unable to find nearby stops right now.");
						stopsEl.innerHTML = `
							<div class="bus-stop-card">
								<p>${err.message}</p>
							</div>
						`;
					}
				},
				(error) => {
					switch (error.code) {
						case error.PERMISSION_DENIED:
							setStatus("Location access was denied.");
							break;
						case error.POSITION_UNAVAILABLE:
							setStatus("Your location is currently unavailable.");
							break;
						case error.TIMEOUT:
							setStatus("Location request timed out.");
							break;
						default:
							setStatus("Unable to get your location right now.");
					}
				},
				{
					enableHighAccuracy: true,
					timeout: 10000,
					maximumAge: 60000,
				},
			);
		});
	});

	/* ==========================
	GEO RESTRICTION
	========================== */

	(() => {
		"use strict";

		const BLOCKED_COUNTRIES = ["IL"];

		const RESTRICTED_PATH = "/access-restricted/";
		const BODY_CLASS = "error405";
		const DEV_PARAM = "geo";

		const normaliseCountryCode = (value) => {
			if (!value || typeof value !== "string") return "";
			return value.trim().toUpperCase();
		};

		const getCountryCode = () => {
			const params = new URLSearchParams(window.location.search);
			const override = normaliseCountryCode(params.get(DEV_PARAM));

			// Local/dev testing: ?geo=US
			if (override) {
				return override;
			}

			// Optional global value if you expose it elsewhere
			if (typeof window.CF_IPCountry !== "undefined") {
				return normaliseCountryCode(window.CF_IPCountry);
			}

			// Cloudflare header values are not directly readable in frontend JS
			// unless you expose them yourself server-side.
			const bodyCountry = normaliseCountryCode(document.body?.dataset?.country);
			if (bodyCountry) {
				return bodyCountry;
			}

			return "";
		};

		const isRestrictedPage = () => {
			const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
			const restrictedPath = RESTRICTED_PATH.replace(/\/+$/, "") || "/";
			return currentPath === restrictedPath;
		};

		const shouldBlockCountry = (countryCode) => {
			if (!countryCode) return false;
			return BLOCKED_COUNTRIES.includes(countryCode);
		};

		const applyBlockedState = () => {
			document.body.classList.add(BODY_CLASS);
			document.documentElement.classList.add(BODY_CLASS);
		};

		const redirectToRestrictedPage = (countryCode) => {
			const url = new URL(RESTRICTED_PATH, window.location.origin);

			// Optional: pass through debug info for testing/inspection
			url.searchParams.set("geo", countryCode);

			window.location.replace(url.toString());
		};

		const initGeoRestriction = () => {
			const countryCode = getCountryCode();
			const blocked = shouldBlockCountry(countryCode);
			const onRestrictedPage = isRestrictedPage();

			// Debug helpers
			window.DX_GEO_DEBUG = {
				countryCode,
				blocked,
				onRestrictedPage,
				blockedCountries: [...BLOCKED_COUNTRIES],
			};

			if (!blocked) {
				return;
			}

			applyBlockedState();

			if (!onRestrictedPage) {
				redirectToRestrictedPage(countryCode);
			}
		};

		if (document.readyState === "loading") {
			dxOnPageReady(initGeoRestriction);
		} else {
			initGeoRestriction();
		}
	})();

	/* ==========================
	CALENDLY POPUP
	========================== */

	dxOnPageReady(() => {
		// Keep a working link even when Safari or consent settings block the widget.
		const bookingURL = 'https://calendly.com/dxndre/30min';
		document.querySelectorAll('.js-calendly-popup').forEach(trigger => {
			const link = trigger.matches('a') ? trigger : trigger.querySelector('a');
			if (link && (!link.getAttribute('href') || link.getAttribute('href').startsWith('#'))) link.href = bookingURL;
		});
		if (document.documentElement.dataset.dxBookingInit) return;
		document.documentElement.dataset.dxBookingInit = 'true';
		let widgetRequest;
		const loadWidget = () => {
			if (typeof window.Calendly?.initPopupWidget === 'function') return Promise.resolve();
			widgetRequest ??= new Promise((resolve, reject) => {
				const stylesheet = document.createElement('link');
				stylesheet.rel = 'stylesheet';
				stylesheet.href = 'https://assets.calendly.com/assets/external/widget.css';
				const script = document.createElement('script');
				script.src = 'https://assets.calendly.com/assets/external/widget.js';
				const timeout = setTimeout(() => reject(new Error('Calendly timed out')), 4000);
				script.onload = () => { clearTimeout(timeout); resolve(); };
				script.onerror = () => { clearTimeout(timeout); reject(new Error('Calendly unavailable')); };
				document.head.append(stylesheet, script);
			});
			return widgetRequest;
		};
		let opening = false;
		document.addEventListener('click', async event => {
			const link = event.target.closest?.('a');
			if (!link?.closest('.js-calendly-popup') || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			if (opening) return;
			opening = true;
			const url = link.href || bookingURL;
			try {
				await loadWidget();
				window.Calendly.initPopupWidget({ url });
			} catch {
				window.location.assign(url);
			} finally {
				opening = false;
			}
		});
	});


	/* ==========================
		BUS NFS ARCHIVE
	========================== */

	(() => {
		const archive = document.querySelector("[data-bus-nfs]");
		if (!archive) return;

		const slides = [...archive.querySelectorAll("[data-bus-slide]")];
		const prevBtn = archive.querySelector("[data-bus-prev]");
		const nextBtn = archive.querySelector("[data-bus-next]");
		const currentEl = archive.querySelector("[data-bus-current]");

		if (!slides.length) return;

		let currentIndex = 0;
		let locked = false;

		const pad = (number) => String(number).padStart(2, "0");

		const setActiveSlide = (index) => {
			currentIndex = Math.max(0, Math.min(index, slides.length - 1));

			slides.forEach((slide, slideIndex) => {
				slide.classList.toggle("is-active", slideIndex === currentIndex);
				slide.classList.toggle("is-before", slideIndex < currentIndex);
				slide.classList.toggle("is-after", slideIndex > currentIndex);
			});

			if (currentEl) {
				currentEl.textContent = pad(currentIndex + 1);
			}
		};

		const next = () => {
			if (currentIndex >= slides.length - 1) return;
			setActiveSlide(currentIndex + 1);
		};

		const prev = () => {
			if (currentIndex <= 0) return;
			setActiveSlide(currentIndex - 1);
		};

		nextBtn?.addEventListener("click", next);
		prevBtn?.addEventListener("click", prev);

		window.addEventListener("keydown", (e) => {
			if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
			if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
		});

		archive.addEventListener(
			"wheel",
			(e) => {
				e.preventDefault();

				if (locked) return;
				locked = true;

				if (e.deltaY > 0) {
					next();
				} else {
					prev();
				}

				setTimeout(() => {
					locked = false;
				}, 850);
			},
			{ passive: false },
		);

		setActiveSlide(0);
	})();

	(() => {
		"use strict";

		// ================================================================
		// GUARD
		// ================================================================

		const body = document.body;

		if (!body || !body.classList.contains("single-gym-review")) {
			return;
		}

		const reduceMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;

		// ================================================================
		// HELPERS
		// ================================================================

		const clamp = (value, min, max) => {
			return Math.min(Math.max(value, min), max);
		};

		const parseScore = (value) => {
			if (
				value === null ||
				value === undefined ||
				value === "" ||
				value === "unavailable"
			) {
				return null;
			}

			const parsed = parseFloat(value);

			return Number.isFinite(parsed) ? parsed : null;
		};

		const escapeAttribute = (value = "") => {
			return String(value)
				.replace(/&/g, "&amp;")
				.replace(/"/g, "&quot;")
				.replace(/</g, "&lt;")
				.replace(/>/g, "&gt;");
		};

		// ================================================================
		// SCROLL REVEAL
		// ================================================================

		const initialiseRevealAnimations = () => {
			const selectors = [
				".gym-review-overview__grid",
				".gym-review-section-heading",
				".gym-review-score",
				".gym-review-panel",
				".gym-review-gallery figure",
				".gym-review-content__grid",
				".gym-review-final .container",
			];

			const selector = selectors.join(",");
			const elements = Array.from(document.querySelectorAll(selector)).filter(
				(element) => !element.parentElement.closest(selector),
			);

			elements.forEach((element) => {
				if (!element.hasAttribute("data-gym-reveal")) {
					element.setAttribute("data-gym-reveal", "");
				}
			});

			if (reduceMotion || !("IntersectionObserver" in window)) {
				elements.forEach((element) => {
					element.classList.add("is-visible");
				});

				return;
			}

			const observer = new IntersectionObserver(
				(entries) => {
					entries.forEach((entry) => {
						if (!entry.isIntersecting) {
							return;
						}

						entry.target.classList.add("is-visible");

						observer.unobserve(entry.target);
					});
				},

				{
					threshold: 0.12,
					rootMargin: "0px 0px -40px 0px",
				},
			);

			elements.forEach((element) => {
				observer.observe(element);
			});
		};

		// ================================================================
		// HERO PARALLAX
		// ================================================================

		const initialiseHeroParallax = () => {
			if (reduceMotion) {
				return;
			}

			const hero = document.querySelector(".gym-review-hero");

			const image = document.querySelector(".gym-review-hero__image");

			if (!hero || !image) {
				return;
			}

			let ticking = false;

			const update = () => {
				const rect = hero.getBoundingClientRect();

				const viewportHeight = window.innerHeight;

				if (rect.bottom < 0 || rect.top > viewportHeight) {
					ticking = false;
					return;
				}

				const progress = clamp(-window.scrollY / 1200, -1, 0);

				const translate = window.scrollY * 0.08;

				image.style.transform = `translate3d(0, ${translate}px, 0) scale(1.035)`;

				ticking = false;
			};

			const requestUpdate = () => {
				if (ticking) {
					return;
				}

				ticking = true;

				window.requestAnimationFrame(update);
			};

			window.addEventListener("scroll", requestUpdate, {
				passive: true,
			});

			requestUpdate();
		};

		// ================================================================
		// SCORE BARS
		// ================================================================

		const initialiseScores = () => {
			const scoreItems = document.querySelectorAll(".gym-review-score[data-score]");

			if (!scoreItems.length) {
				return;
			}

			scoreItems.forEach((item) => {
				const scoreValue = parseScore(item.dataset.score);

				const fill = item.querySelector(".gym-review-score__fill");

				const display =
					item.querySelector(".gym-review-score__value") ||
					item.querySelector(".gym-review-score__meta strong");

				if (scoreValue === null) {
					item.classList.add("is-unavailable");

					if (display) {
						display.textContent = "Unavailable";
					}

					return;
				}

				const percentage = clamp(scoreValue * 10, 0, 100);

				if (fill) {
					fill.dataset.width = `${percentage}%`;

					fill.style.width = "0";
				}

				if (display) {
					display.textContent = `${scoreValue}/10`;
				}
			});

			const animate = (item) => {
				const fill = item.querySelector(".gym-review-score__fill");

				if (!fill) {
					return;
				}

				const width = fill.dataset.width;

				if (!width) {
					return;
				}

				requestAnimationFrame(() => {
					fill.style.width = width;
					item.classList.add("is-score-revealed");
				});
			};

			if (reduceMotion || !("IntersectionObserver" in window)) {
				scoreItems.forEach(animate);

				return;
			}

			const observer = new IntersectionObserver(
				(entries) => {
					entries.forEach((entry) => {
						if (!entry.isIntersecting) {
							return;
						}

						animate(entry.target);

						observer.unobserve(entry.target);
					});
				},

				{
					threshold: 0.35,
				},
			);

			scoreItems.forEach((item) => {
				if (!item.classList.contains("is-unavailable")) {
					observer.observe(item);
				}
			});
		};

		// ================================================================
		// OVERALL SCORE COUNT-UP
		// ================================================================

		const initialiseOverallScore = () => {
			const scoreElements = document.querySelectorAll("[data-overall-score]");
			const animateScore = (element) => {
				const parsed = parseScore(element.dataset.overallScore);
				if (parsed === null || element.dataset.overallAnimated) return;
				element.dataset.overallAnimated = "true";
				const target = clamp(parsed, 0, 100);
				const section = element.closest(".gym-review-final, .gym-review-rating");
				const label = section?.querySelector("[data-score-label-source]");
				const review = element.closest(".gym-review-editorial");
				const isFinal = Boolean(element.closest(".gym-review-final"));
				element.setAttribute("aria-label", `${target.toFixed(1)} percent, ${gymOverallBand(target).label}`);
				const paint = (current) => {
					const band = gymOverallBand(current);
					element.textContent = `${current.toFixed(1)}%`;
					element.style.color = band.color;
					if (label) {
						label.textContent = band.label;
						label.style.color = band.color;
					}
					if (isFinal) review?.style.setProperty("--gym-overall-colour", band.color);
				};
				if (reduceMotion) { paint(target); return; }
				const start = performance.now();
				paint(0);
				const frame = (time) => {
					if (!element.isConnected) return;
					const progress = clamp((time - start) / 1500, 0, 1);
					paint(target * (1 - Math.pow(1 - progress, 3)));
					if (progress < 1) requestAnimationFrame(frame);
				};
				requestAnimationFrame(frame);
			};
			if (reduceMotion || !("IntersectionObserver" in window)) {
				scoreElements.forEach(animateScore);
				return;
			}
			const observer = new IntersectionObserver((entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) return;
					animateScore(entry.target);
					observer.unobserve(entry.target);
				});
			}, {threshold: 0.4});
			scoreElements.forEach((element) => observer.observe(element));
		};

		// ================================================================
		// MAP
		//
		// Expected markup:
		//
		// <div
		//   class="gym-review-map"
		//   data-location="Notting Hill, London"
		// ></div>
		//
		// Your ACF gym_location can populate data-location.
		// ================================================================

		const initialiseMap = () => {
			const initialise = (element) => {
				if (element.dataset.mapInitialised) return;
				element.dataset.mapInitialised = "true";
				const location = element.dataset.title || element.dataset.location || "this gym";
				const embed = element.dataset.mapEmbed;
				const point = [parseFloat(element.dataset.mapLat), parseFloat(element.dataset.mapLng)];
				const confirmedPoint = point.every(Number.isFinite) && Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180;
				const loading = document.createElement("div");
				loading.className = "gym-review-map__loading";
				loading.textContent = "Finding your gym";
				element.appendChild(loading);
				const embeddedMap = () => {
					if (element.querySelector("iframe")) return;
					if (!embed) {
						loading.className = "gym-review-map__unavailable";
						loading.textContent = "A map is not available for this branch yet.";
						return;
					}
					const iframe = document.createElement("iframe");
					iframe.title = `Map showing ${location}`;
					iframe.loading = "lazy";
					iframe.referrerPolicy = "strict-origin-when-cross-origin";
					iframe.setAttribute("allowfullscreen", "");
					iframe.src = embed;
					iframe.addEventListener("load", () => loading.remove(), {once: true});
					element.appendChild(iframe);
				};
				if (!confirmedPoint || !window.L) { embeddedMap(); return; }
				const canvas = document.createElement("div");
				canvas.className = "gym-review-map__canvas";
				canvas.setAttribute("aria-label", `Map showing ${location}`);
				element.appendChild(canvas);
				let map;
				let resize;
				let arrivalObserver;
				let failed = false;
				const fallback = () => {
					if (failed) return;
					failed = true;
					resize?.disconnect();
					arrivalObserver?.disconnect();
					map?.remove();
					canvas.remove();
					element.classList.remove("has-coordinate-map");
					embeddedMap();
				};
				try {
					element.classList.add("has-coordinate-map");
					map = L.map(canvas, {scrollWheelZoom: false, zoomControl: false}).setView(point, 14);
					L.control.zoom({position: "topright"}).addTo(map);
					const tiles = dxMapTiles(L, "https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
						maxZoom: 19,
						attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
					});
					let tileFailures = 0;
					tiles.once("load", () => loading.remove());
					tiles.on("tileload", () => { tileFailures = 0; });
					tiles.on("tileerror", () => { if (++tileFailures >= 3) fallback(); });
					tiles.addTo(map);
					const icon = L.divIcon({
						className: "gym-review-map__pin",
						iconSize: [36, 46], iconAnchor: [18, 44], tooltipAnchor: [0, -36],
						html: '<svg viewBox="0 0 36 46" width="36" height="46" aria-hidden="true"><path d="M18 1.5C8.9 1.5 1.5 8.9 1.5 18c0 12 16.5 26.5 16.5 26.5S34.5 30 34.5 18C34.5 8.9 27.1 1.5 18 1.5Z" fill="#ed3343" stroke="#ffe5e6" stroke-width="2"/><circle cx="18" cy="18" r="6" fill="#fff5ee"/></svg>',
					});
					const tooltip = document.createElement("span");
					tooltip.textContent = location;
					const marker = L.marker(point, {icon, keyboard: true}).addTo(map)
						.bindTooltip(tooltip, {direction: "top", permanent: true, className: "gym-review-map__tooltip"});
					const pin = marker.getElement();
					if (pin) {
						pin.setAttribute("aria-label", location);
						pin.removeAttribute("aria-describedby");
						marker.getTooltip().getElement()?.setAttribute("aria-hidden", "true");
						let pointerType = "";
						const allowTooltip = () => pin.classList.remove("is-tooltip-dismissed");
						pin.addEventListener("focus", allowTooltip);
						pin.addEventListener("pointerenter", (event) => {
							if (event.pointerType === "touch") return;
							allowTooltip();
							pin.classList.add("is-tooltip-hovered");
						});
						pin.addEventListener("pointerleave", () => pin.classList.remove("is-tooltip-hovered"));
						pin.addEventListener("pointerdown", (event) => { pointerType = event.pointerType; });
						marker.on("click", () => {
							if (pointerType !== "touch") return;
							allowTooltip();
							pin.classList.toggle("is-tooltip-pinned");
						});
						map.on("click", () => pin.classList.remove("is-tooltip-pinned"));
						pin.addEventListener("keydown", (event) => {
							pointerType = "";
							if (event.key === "Escape") {
								pin.classList.remove("is-tooltip-pinned");
								pin.classList.add("is-tooltip-dismissed");
							}
						});
					}
					const pinArtwork = pin?.querySelector("svg");
					if (pinArtwork && !reduceMotion && "IntersectionObserver" in window) {
						pinArtwork.classList.add("is-awaiting-map-drop");
						arrivalObserver = new IntersectionObserver(([entry]) => {
							if (!entry.isIntersecting) return;
							pinArtwork.classList.replace("is-awaiting-map-drop", "is-dropping-into-map");
							arrivalObserver.disconnect();
						}, {threshold: 0.5});
						const observePin = () => { if (!failed && pin.isConnected) arrivalObserver.observe(pin); };
						if (tiles.isLoading()) tiles.once("load", observePin);
						else observePin();
					}
					if ("ResizeObserver" in window) {
						resize = new ResizeObserver(() => { if (canvas.isConnected && !failed) map.invalidateSize({pan: false}); });
						resize.observe(canvas);
					}
				} catch (_) { fallback(); }
			};
			const maps = document.querySelectorAll(".gym-review-map");
			if (!("IntersectionObserver" in window)) { maps.forEach(initialise); return; }
			const observer = new IntersectionObserver((entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) return;
					initialise(entry.target);
					observer.unobserve(entry.target);
				});
			}, {rootMargin: "300px"});
			maps.forEach((element) => observer.observe(element));
		};

		// ================================================================
		// GOOGLE MAPS / DIRECTIONS LINK
		//
		// Existing ACF google_maps_url can be output as:
		//
		// <a
		//   class="gym-review-location__directions"
		//   data-map-url="..."
		// >
		// ================================================================

		const initialiseDirections = () => {
			const links = document.querySelectorAll("[data-map-url]");

			links.forEach((link) => {
				const url = link.dataset.mapUrl;

				if (!url) {
					return;
				}

				link.href = url;

				link.target = "_blank";

				link.rel = "noopener noreferrer";
			});
		};

		// ================================================================
		// GALLERY LIGHTBOX
		// ================================================================

		const initialiseGalleryLightbox = () => {
			const images = Array.from(
				document.querySelectorAll(".gym-review-gallery figure img"),
			);

			if (!images.length) {
				return;
			}

			const lightbox = document.createElement("div");

			lightbox.className = "gym-review-lightbox";

			lightbox.setAttribute("aria-hidden", "true");

			lightbox.setAttribute("role", "dialog");

			lightbox.setAttribute("aria-modal", "true");

			lightbox.innerHTML = `
			<button
				type="button"
				class="gym-review-lightbox__close"
				aria-label="Close image"
			>
				×
			</button>

			<button
				type="button"
				class="gym-review-lightbox__prev"
				aria-label="Previous image"
			>
				←
			</button>

			<img
				class="gym-review-lightbox__image"
				src=""
				alt=""
			>

			<button
				type="button"
				class="gym-review-lightbox__next"
				aria-label="Next image"
			>
				→
			</button>
		`;

			document.body.appendChild(lightbox);

			const lightboxImage = lightbox.querySelector(
				".gym-review-lightbox__image",
			);

			const closeButton = lightbox.querySelector(".gym-review-lightbox__close");

			const previousButton = lightbox.querySelector(
				".gym-review-lightbox__prev",
			);

			const nextButton = lightbox.querySelector(".gym-review-lightbox__next");

			let currentIndex = 0;

			const getFullSource = (image) => {
				return image.dataset.full || image.currentSrc || image.src;
			};

			const render = () => {
				const image = images[currentIndex];

				lightboxImage.src = getFullSource(image);

				lightboxImage.alt = image.alt || "";
			};

			const open = (index) => {
				currentIndex = index;

				render();

				lightbox.classList.add("is-open");

				lightbox.setAttribute("aria-hidden", "false");

				body.classList.add("gym-lightbox-open");

				closeButton.focus();
			};

			const close = () => {
				lightbox.classList.remove("is-open");

				lightbox.setAttribute("aria-hidden", "true");

				body.classList.remove("gym-lightbox-open");
			};

			const previous = () => {
				currentIndex = (currentIndex - 1 + images.length) % images.length;

				render();
			};

			const next = () => {
				currentIndex = (currentIndex + 1) % images.length;

				render();
			};

			images.forEach((image, index) => {
				const figure = image.closest("figure");

				if (!figure) {
					return;
				}

				figure.tabIndex = 0;

				figure.setAttribute("role", "button");

				figure.setAttribute(
					"aria-label",
					`View image ${index + 1} of ${images.length}`,
				);

				figure.addEventListener("click", () => {
					open(index);
				});

				figure.addEventListener("keydown", (event) => {
					if (event.key === "Enter" || event.key === " ") {
						event.preventDefault();

						open(index);
					}
				});
			});

			closeButton.addEventListener("click", close);

			previousButton.addEventListener("click", previous);

			nextButton.addEventListener("click", next);

			lightbox.addEventListener("click", (event) => {
				if (event.target === lightbox) {
					close();
				}
			});

			document.addEventListener("keydown", (event) => {
				if (!lightbox.classList.contains("is-open")) {
					return;
				}

				switch (event.key) {
					case "Escape":
						close();

						break;

					case "ArrowLeft":
						previous();

						break;

					case "ArrowRight":
						next();

						break;
				}
			});
		};

		// ================================================================
		// MOBILE GALLERY DOTS
		// ================================================================

		const initialiseGalleryProgress = () => {
			const viewport = document.querySelector(".gym-review-gallery__viewport");

			if (!viewport) {
				return;
			}

			const slides = Array.from(viewport.querySelectorAll("figure"));

			if (slides.length < 2) {
				return;
			}

			let controls = document.querySelector(".gym-review-gallery__controls");

			if (!controls) {
				controls = document.createElement("div");

				controls.className = "gym-review-gallery__controls";

				viewport.insertAdjacentElement("afterend", controls);
			}

			controls.innerHTML = "";

			const dots = slides.map((_, index) => {
				const button = document.createElement("button");

				button.type = "button";

				button.className = "gym-review-gallery__dot";

				button.setAttribute("aria-label", `Go to image ${index + 1}`);

				if (index === 0) {
					button.classList.add("is-active");
				}

				button.addEventListener("click", () => {
					slides[index].scrollIntoView({
						behavior: reduceMotion ? "auto" : "smooth",

						inline: "start",

						block: "nearest",
					});
				});

				controls.appendChild(button);

				return button;
			});

			if (!("IntersectionObserver" in window)) {
				return;
			}

			const observer = new IntersectionObserver(
				(entries) => {
					const visible = entries
						.filter((entry) => entry.isIntersecting)
						.sort((a, b) => b.intersectionRatio - a.intersectionRatio);

					if (!visible.length) {
						return;
					}

					const index = slides.indexOf(visible[0].target);

					dots.forEach((dot, dotIndex) => {
						dot.classList.toggle("is-active", dotIndex === index);
					});
				},

				{
					root: viewport,
					threshold: [0.45, 0.6, 0.75],
				},
			);

			slides.forEach((slide) => {
				observer.observe(slide);
			});
		};

		// ================================================================
		// SCORE LABELS
		// ================================================================

		const getScoreLabel = (score) => gymOverallBand(score).label;

		const initialiseScoreLabels = () => {
			const containers = document.querySelectorAll("[data-score-label-source]");

			containers.forEach((element) => {
				const score = parseFloat(element.dataset.scoreLabelSource);

				if (!Number.isFinite(score)) {
					return;
				}

				element.textContent = getScoreLabel(score);
				element.style.color = gymOverallBand(score).color;
			});
		};

		// ================================================================
		// INITIALISE
		// ================================================================

		const initialise = () => {
			initialiseRevealAnimations();

			initialiseHeroParallax();

			initialiseScores();

			initialiseOverallScore();

			initialiseMap();

			initialiseDirections();

			initialiseGalleryLightbox();

			initialiseGalleryProgress();

			initialiseScoreLabels();
		};

		if (document.readyState === "loading") {
			dxOnPageReady(initialise, {
				once: true,
			});
		} else {
			initialise();
		}
	})();
})();

// Homepage only: one entrance, then gentle pointer depth while in view.
function initHomepageHeroMotion() {
	if (!document.body.matches(".is-frontend.page-template-page-homepage"))
		return;
	const hero = document.querySelector("#main .hero-background");
	const background = hero?.querySelector(":scope > img");
	const portrait = hero?.querySelector(".hero-foreground > img");
	if (!hero || !background || !portrait || hero.dataset.motionInit) return;
	hero.dataset.motionInit = "true";
	let glow = hero.querySelector(':scope > .dx-home-glow');
	if (!glow) {
		glow = document.createElement('div');
		glow.className = 'dx-home-glow';
		glow.setAttribute('aria-hidden', 'true');
		hero.prepend(glow);
	}

	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const desktop = matchMedia(
		"(min-width: 992px) and (hover: hover) and (pointer: fine)",
	);
	let visible = false;
	let entered = false;
	let frame = 0;
	let lastTime = 0;
	let scrollFrame = 0;
	let x = 0,
		y = 0,
		targetX = 0,
		targetY = 0;
	const animations = new Set();

	const enabled = () =>
		entered &&
		visible &&
		!document.hidden &&
		!reduced.matches &&
		desktop.matches;
	const paint = () => {
		background.style.setProperty("--hero-depth-x", `${(x * 6).toFixed(3)}px`);
		background.style.setProperty("--hero-depth-y", `${(y * 6).toFixed(3)}px`);
		portrait.style.setProperty("--hero-depth-x", `${(x * 2).toFixed(3)}px`);
		portrait.style.setProperty("--hero-depth-y", `${(y * 2).toFixed(3)}px`);
	};
	const paintScroll = () => {
		scrollFrame = 0;
		const rect = hero.getBoundingClientRect();
		const progress = Math.max(
			0,
			Math.min(1, -rect.top / Math.max(1, rect.height)),
		);
		const offset =
			visible && !document.hidden && !reduced.matches
				? -progress * (desktop.matches ? 160 : 36)
				: 0;
		portrait.style.setProperty("--hero-scroll-y", `${offset.toFixed(3)}px`);
		const glowOffset =
			visible && !document.hidden && !reduced.matches
				? progress * (desktop.matches ? 70 : 24)
				: 0;
		hero.style.setProperty("--hero-glow-y", `${glowOffset.toFixed(3)}px`);
	};
	const scheduleScroll = () => {
		if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScroll);
	};
	const reset = () => {
		cancelAnimationFrame(frame);
		frame = lastTime = 0;
		x = y = targetX = targetY = 0;
		paint();
		hero.classList.remove("hero-depth-active");
	};
	const tick = (time) => {
		frame = 0;
		if (!enabled()) {
			reset();
			return;
		}
		const dt = lastTime ? Math.min(64, time - lastTime) : 16;
		lastTime = time;
		const smoothing = 1 - Math.exp(-dt / 160);
		x += (targetX - x) * smoothing;
		y += (targetY - y) * smoothing;
		paint();
		if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.001) {
			frame = requestAnimationFrame(tick);
		} else {
			x = targetX;
			y = targetY;
			paint();
			lastTime = 0;
			if (!targetX && !targetY) hero.classList.remove("hero-depth-active");
		}
	};
	const schedule = () => {
		if (enabled() && !frame) frame = requestAnimationFrame(tick);
	};
	const stopEntrance = () => {
		animations.forEach((animation) => animation.cancel());
		animations.clear();
		entered = true;
		hero.classList.remove("hero-entering");
		scheduleScroll();
	};
	const entrance = () => {
		if (entered || hero.classList.contains("hero-entering")) return;
		if (reduced.matches || typeof portrait.animate !== "function") {
			entered = true;
			return;
		}
		hero.classList.add("hero-entering");
		const bgAnimation = background.animate(
			[{ filter: "brightness(.38)" }, { filter: "brightness(.55)" }],
			{ duration: 1800, easing: "cubic-bezier(.22,1,.36,1)" },
		);
		const glowAnimation = glow.animate([
			{ opacity: 0, scale: '.88' }, { opacity: 1, scale: '1' },
		], { duration: 1600, delay: 100, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' });
		animations.add(bgAnimation);
		animations.add(glowAnimation);
		const reveal = (element, delay, distance = 24, duration = 1000) => {
			if (!element) return;
			animations.add(element.animate([
				{ opacity: 0, translate: `0 ${distance}px` },
				{ opacity: 1, translate: '0 0' },
			], { duration, delay, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' }));
		};
		reveal(portrait, 80, 38, 1500);
		const copy = hero.querySelector('.cover-content');
		const elements = copy ? [...copy.querySelectorAll('pre, h1, h2, p, .wp-block-button')] : [...hero.querySelectorAll('h1, h2, p, pre, .wp-block-button')];
		elements.forEach((element, index) => reveal(element, 160 + index * 110));
		const ticker = hero.querySelector('.footline-ticker');
		if (ticker && !elements.some(element => ticker.contains(element))) reveal(ticker, 650, 12);
		Promise.allSettled([...animations].map(animation => animation.finished)).then(
			stopEntrance,
		);
	};

	// Wait for actual image pixels, without ever hiding essential hero copy.
	Promise.allSettled([background, portrait].map((img) => img.decode?.())).then(
		() => {
			hero.classList.add("hero-motion-ready");
			if (visible && !document.hidden) entrance();
		},
	);
	hero.addEventListener(
		"pointermove",
		(event) => {
			if (!enabled() || event.pointerType !== "mouse") return;
			const rect = hero.getBoundingClientRect();
			targetX = Math.max(
				-1,
				Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1),
			);
			targetY = Math.max(
				-1,
				Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1),
			);
			hero.classList.add("hero-depth-active");
			schedule();
		},
		{ passive: true },
	);
	hero.addEventListener(
		"pointerleave",
		() => {
			targetX = targetY = 0;
			schedule();
		},
		{ passive: true },
	);
	const refresh = () => {
		scheduleScroll();
		if (!enabled()) reset();
		if (reduced.matches || document.hidden) stopEntrance();
		if (
			visible &&
			!document.hidden &&
			hero.classList.contains("hero-motion-ready")
		)
			entrance();
	};
	reduced.addEventListener("change", refresh);
	desktop.addEventListener("change", refresh);
	document.addEventListener("visibilitychange", refresh);
	window.addEventListener("scroll", scheduleScroll, { passive: true });
	window.addEventListener(
		"resize",
		() => {
			reset();
			scheduleScroll();
		},
		{ passive: true },
	);
	window.addEventListener("pagehide", () => {
		reset();
		stopEntrance();
		cancelAnimationFrame(scrollFrame);
		scrollFrame = 0;
		portrait.style.setProperty("--hero-scroll-y", "0px");
		hero.style.setProperty("--hero-glow-y", "0px");
	});
	if ('IntersectionObserver' in window) {
		const observer = new IntersectionObserver(entries => {
			visible = entries[0].isIntersecting;
			refresh();
		}, { threshold: 0 });
		observer.observe(hero);
	} else { visible = true; refresh(); }
}
dxOnPageReady(initHomepageHeroMotion);

// Search
(() => {
	const root = document.querySelector("[data-dx-search]");
	if (!root) return;
	const input = root.querySelector('input[name="s"]');
	const clear = root.querySelector(".dx-search__clear");
	const sync = () => {
		clear.hidden = input.value.length === 0;
	};
	clear.addEventListener("click", () => {
		input.value = "";
		schedule(0);
		input.focus();
	});
	let timer;
 let active;
 const form = input.form;
 const results = root.querySelector('.dx-search__results');
 const emptyTemplate = root.querySelector('template[data-search-empty]');
 const meta = root.querySelector('.dx-search__meta');
 function schedule(delay = 250) {
  sync();
  clearTimeout(timer);
  active?.abort();
  timer = setTimeout(async () => {
   const controller = new AbortController();
   active = controller;
   const url = new URL(form.action);
   url.searchParams.set('s', input.value.trim());
   root.setAttribute('aria-busy', 'true');
   try {
    if (!input.value.trim() && emptyTemplate) {
     results.replaceChildren(emptyTemplate.content.cloneNode(true));
     meta.textContent = 'Explore the site';
     root.classList.remove('has-no-results');
     return;
    }
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok && response.status !== 404) return;
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const next = page.querySelector('.dx-search__results');
    const nextMeta = page.querySelector('.dx-search__meta');
    if (!next || !nextMeta || controller.signal.aborted) return;
    delete form.dataset.searchUnavailable;
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (motion) await results.animate([{opacity: 1}, {opacity: 0}], 120).finished;
    if (controller.signal.aborted) return;
    results.replaceChildren(...next.childNodes);
    meta.replaceChildren(...nextMeta.childNodes);
    root.classList.toggle('has-no-results', !!results.querySelector('.dx-search__empty'));
    history.replaceState(history.state, '', url);
    if (motion) results.animate([{opacity: 0}, {opacity: 1}], 220);
   } catch (error) {
    if (error.name !== 'AbortError') form.dataset.searchUnavailable = 'true';
   } finally {
    if (active === controller) root.removeAttribute('aria-busy');
   }
  }, delay);
 }
 input.addEventListener('input', () => schedule());
	window.addEventListener("pageshow", sync);
	sync();
})();

// CV
(() => {
	const cv = document.querySelector(".cv-experience");
	if (!cv) return;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const portrait = cv.querySelector(".cv-hero__portrait");
	const image = portrait?.querySelector("img");
	const revealPortrait = () => {
		if (!portrait || portrait.dataset.cvPortraitReady) return;
		portrait.dataset.cvPortraitReady = "true";
		if (reduced.matches || !portrait.animate) return;
		const wide = matchMedia("(min-width: 701px)").matches;
		portrait.animate([
			{ opacity: 0, transform: wide ? "translate3d(4%,0,0) scale(1.06)" : "translate3d(0,24px,0) scale(1.04)", clipPath: "inset(0 0 0 10%)" },
			{ opacity: 1, transform: "none", clipPath: "inset(0)" },
		], { duration: 1400, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" });
	};
	if (image?.complete) revealPortrait();
	else if (image) {
		image.addEventListener("load", revealPortrait, { once: true });
		image.addEventListener("error", revealPortrait, { once: true });
	}
	const nav = cv.querySelector(".cv-nav");
	const links = [...cv.querySelectorAll('.cv-nav a[href^="#"]')];
	const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
	if (!sections.length) return;
	let frame = 0;
	const update = () => {
		frame = 0;
		const position = Math.max(window.innerHeight * 0.3,
			Math.max(0, document.getElementById("header")?.getBoundingClientRect().bottom || 0) + (nav?.offsetHeight || 0) + 32);
		let active = sections[0];
		sections.forEach((section) => { if (section.getBoundingClientRect().top <= position) active = section; });
		links.forEach((link) => {
			if (link.hash === "#" + active.id) link.setAttribute("aria-current", "location");
			else link.removeAttribute("aria-current");
		});
	};
	const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
	if ("IntersectionObserver" in window) {
		const observer = new IntersectionObserver(schedule, { rootMargin: "-15% 0px -55% 0px", threshold: 0 });
		sections.forEach((section) => observer.observe(section));
	}
	window.addEventListener("scroll", schedule, { passive: true });
	window.addEventListener("resize", schedule, { passive: true });
	window.addEventListener("hashchange", schedule);
	// Native smooth anchors were repeatedly interrupted by the animated header.
	// Own this short navigation and use instant frame updates so the destination wins.
	let cvNavigation = 0;
	const cancelCVNavigation = () => { cancelAnimationFrame(cvNavigation); cvNavigation = 0; };
	const cvReduced = matchMedia('(prefers-reduced-motion: reduce)');
	const cvOffset = () => {
		const header = document.getElementById('header')?.getBoundingClientRect();
		return Math.max(0, header?.bottom || 0) + (nav?.offsetHeight || 0) + 24;
	};
	cv.querySelectorAll('a[href^="#cv-"]').forEach(link => link.addEventListener('click', event => {
		if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const target = document.getElementById(link.hash.slice(1));
		if (!target || !cv.contains(target)) return;
		event.preventDefault();
		cancelCVNavigation();
		history.pushState(history.state, '', link.hash);
		const start = scrollY;
		const started = performance.now();
		const duration = cvReduced.matches ? 0 : 700;
		const destination = () => Math.max(0, scrollY + target.getBoundingClientRect().top - cvOffset());
		const step = now => {
			const progress = duration ? Math.min(1, (now - started) / duration) : 1;
			window.scrollTo({ top: start + (destination() - start) * (1 - Math.pow(1 - progress, 4)), behavior: 'instant' });
			if (progress < 1) cvNavigation = requestAnimationFrame(step);
			else {
				cvNavigation = 0;
				const heading = target.querySelector('h2') || target;
				if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
				heading.focus({ preventScroll: true });
				schedule();
			}
		};
		cvNavigation = requestAnimationFrame(step);
	}));
	window.addEventListener('wheel', cancelCVNavigation, { passive: true });
	window.addEventListener('touchstart', cancelCVNavigation, { passive: true });
	window.addEventListener('pagehide', cancelCVNavigation);
	update();
})();

// Fitness
(() => {
	const root = document.querySelector(".dx-fitness");
	if (!root) return;
	const nav = root.querySelector(".dxf-nav");
	const links = [...nav.querySelectorAll('a[href^="#"]')];
	const sections = links
		.map((link) => document.getElementById(link.hash.slice(1)))
		.filter(Boolean);
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
	let frame = 0;
	let scheduled = false;
	const offset = () =>
		Math.max(
			parseFloat(getComputedStyle(nav).top) || 0,
			document.querySelector("#header").getBoundingClientRect().bottom,
		) +
		nav.offsetHeight +
		24;
	const destination = (target) => {
		// On mobile the story photograph precedes its copy. Land on the story itself.
		const anchor =
			target.id === "fitness-story"
				? target.querySelector(".dxf-story-copy")
				: target;
		return Math.max(
			0,
			window.scrollY + anchor.getBoundingClientRect().top - offset(),
		);
	};
	const update = () => {
		scheduled = false;
		nav.classList.toggle(
			"is-stuck",
			nav.getBoundingClientRect().top <=
				(parseFloat(getComputedStyle(nav).top) || 0) + 1,
		);
		let active = sections[0];
		for (const section of sections)
			if (section.getBoundingClientRect().top <= offset() + 50)
				active = section;
		links.forEach((link) => {
			if (link.hash === "#" + active.id)
				link.setAttribute("aria-current", "location");
			else link.removeAttribute("aria-current");
		});
	};
	const cancel = () => {
		cancelAnimationFrame(frame);
		frame = 0;
		delete root.dataset.sectionNavigating;
	};
	const navigate = (target) => {
		cancel();
		root.dataset.sectionNavigating = "true";
		const start = window.scrollY;
		const started = performance.now();
		const duration = reducedMotion.matches ? 0 : 850;
		const step = (now) => {
			const progress = duration ? Math.min(1, (now - started) / duration) : 1;
			const eased = 1 - Math.pow(1 - progress, 4);
			window.scrollTo({
				top: start + (destination(target) - start) * eased,
				behavior: "instant",
			});
			if (progress < 1) frame = requestAnimationFrame(step);
			else {
				cancel();
				update();
			}
		};
		frame = requestAnimationFrame(step);
	};
	window.addEventListener(
		"scroll",
		() => {
			if (!scheduled) {
				scheduled = true;
				requestAnimationFrame(update);
			}
		},
		{ passive: true },
	);
	window.addEventListener("resize", update);
	window.addEventListener("wheel", cancel, { passive: true });
	window.addEventListener("touchstart", cancel, { passive: true });
	window.addEventListener("keydown", (event) => {
		if (
			[
				"ArrowUp",
				"ArrowDown",
				"PageUp",
				"PageDown",
				"Home",
				"End",
				"Escape",
				" ",
			].includes(event.key)
		)
			cancel();
	});
	root.querySelectorAll('a[href^="#"]').forEach((link) => {
		if (!sections.some((section) => "#" + section.id === link.hash)) return;
		link.addEventListener("click", (event) => {
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
				return;
			event.preventDefault();
			if (location.hash !== link.hash) history.pushState(null, "", link.hash);
			navigate(document.getElementById(link.hash.slice(1)));
		});
	});
	window.addEventListener("hashchange", () => {
		const target = sections.find(
			(section) => "#" + section.id === location.hash,
		);
		if (target) navigate(target);
	});
	update();
})();

// Site presentation
(() => {
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const cards = document.querySelectorAll(".dx-principle");
	if (cards.length && !reduced.matches && "IntersectionObserver" in window) {
		const observer = new IntersectionObserver(
			(entries) =>
				entries.forEach((entry) => {
					if (!entry.isIntersecting) return;
					entry.target.classList.remove("dx-reveal-pending");
					observer.unobserve(entry.target);
				}),
			{ threshold: 0.12 },
		);
		cards.forEach((card, i) => {
			card.style.transitionDelay = `${(i % 3) * 90}ms`;
			card.classList.add("dx-reveal-pending");
			observer.observe(card);
		});
	}
	// Separate the physical cards from the digital service listing.
	if (document.body.classList.contains("page-services")) {
		const training = document.querySelector(".service-training-card");
		if (training) {
			const list = training.parentElement,
				section = document.createElement("section");
			section.id = "service-physical";
			section.className = "physical-services container";
			const heading = document.createElement("h2");
			heading.textContent = "Physical Services";
			section.append(heading);
			const physical = document.createElement("ul");
			physical.className = "physical-services-list";
			section.append(physical);
			list.closest("#service-options").after(section);
			Array.from(list.querySelectorAll(".service-training-card")).forEach(
				(card) => physical.append(card),
			);
		}
	}
	const nav = document.querySelector(".dx-section-nav");
	if (!nav) return;
	// A measured fixed bar avoids Safari's overflow/sticky ancestor inconsistencies.
	const slot = document.createElement("div");
	slot.className = "dx-section-nav-slot";
	nav.before(slot);
	slot.append(nav);
	nav.style.marginBottom = "0";
	const dock = () => {
		// The shared controller owns geometry once all page modules are ready.
		if (nav.dataset.secondaryDockReady === "true") return;
		const header = document.querySelector("#header");
		const top =
			(header ? Math.max(0, header.getBoundingClientRect().bottom) : 90) + 36;
		const rect = slot.getBoundingClientRect();
		if (!nav.classList.contains("is-docked")) {
			const natural = nav.getBoundingClientRect();
			slot.dataset.inset = String(natural.left - rect.left);
			slot.dataset.width = String(natural.width);
		}
		slot.style.height = nav.offsetHeight + "px";
		const fixed = rect.top <= top;
		nav.classList.toggle("is-docked", fixed);
		nav.style.top = top + "px";
		nav.style.left = fixed ? rect.left + Number(slot.dataset.inset) + "px" : "";
		nav.style.width = fixed ? slot.dataset.width + "px" : "";
	};
	window.addEventListener("resize", () => {
		nav.classList.remove("is-docked");
		nav.style.width = "";
		nav.style.left = "";
		dock();
	});
	const links = [...nav.querySelectorAll("a")];
	const targets = links.map((link) => document.querySelector(link.hash));
	let ticking = false;
	const update = () => {
		ticking = false;
		dock();
		const edge =
			(parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight + 40;
		let index = 0;
		targets.forEach((target, i) => {
			if (target.getBoundingClientRect().top <= edge) index = i;
		});
		links.forEach((link, i) =>
			i === index
				? link.setAttribute("aria-current", "location")
				: link.removeAttribute("aria-current"),
		);
	};
	links.forEach((link, i) =>
		link.addEventListener("click", (event) => {
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
				return;
			event.preventDefault();
			history.pushState(null, "", link.hash);
			const top =
				window.scrollY +
				targets[i].getBoundingClientRect().top -
				(parseFloat(nav.style.top) || 0) -
				nav.offsetHeight -
				24;
			window.scrollTo({
				top: Math.max(0, top),
				behavior: reduced.matches ? "instant" : "smooth",
			});
		}),
	);
	window.addEventListener(
		"scroll",
		() => {
			if (!ticking) {
				ticking = true;
				requestAnimationFrame(update);
			}
		},
		{ passive: true },
	);
	update();
})();

// Project enquiries
(() => {
	const form = document.querySelector(".enquiry-form");
	if (!form) return;
	const steps = [...form.querySelectorAll("[data-step]")],
		progress = [...form.querySelectorAll(".enquiry-progress li")],
		error = form.querySelector(".enquiry-error"),
		next = form.querySelector("[data-next]"),
		back = form.querySelector("[data-back]"),
		submit = form.querySelector('[type="submit"]');
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)"),
		stage = document.createElement("div"),
		progressList = form.querySelector(".enquiry-progress");
	stage.className = "enquiry-step-stage";
	steps[0].before(stage);
	steps.forEach((fieldset) => stage.append(fieldset));
	let step = 0,
		sending = false,
		transitioning = false,
		finishTransition = null;
	const labels = {
		photography: "What would you like captured, and where?",
		"design-build": "What would you like to create?",
		wordpress: "What do you need your WordPress website to do?",
		"custom-web": "What would you like your website or application to do?",
		fixes: "What’s not working, or what would you like improved?",
		support: "What kind of ongoing help do you need?",
		unsure: "Tell me about your idea or challenge.",
	};
	const storageKey = "dxndre-project-enquiry";
	const save = () => {
		try {
			sessionStorage.setItem(
				storageKey,
				JSON.stringify(Object.fromEntries(new FormData(form))),
			);
		} catch (_) {}
	};
	const review = () => {
		const data = new FormData(form),
			selected = form.querySelector('[name="service"]:checked');
		form.querySelector("[data-brief-label]").textContent =
			labels[data.get("service")] || labels["design-build"];
		const target = form.querySelector("[data-review]");
		target.replaceChildren();
		for (const [label, value] of [
			["Service", selected?.parentElement.querySelector("strong").textContent],
			["Project", data.get("brief")],
			["Website", data.get("website")],
			["Budget", data.get("budget")],
			["Timing", data.get("timing")],
			[
				"Photo delivery",
				data.get("service") === "photography"
					? data.get("photography_delivery") === "express"
						? "24 hours (+£10)"
						: "48 hours (included)"
					: "",
			],
		]) {
			if (!value) continue;
			const row = document.createElement("p"),
				title = document.createElement("strong"),
				text = document.createElement("span");
			title.textContent = label;
			text.textContent = value;
			row.className = 'enquiry-review__item';
			row.dataset.reviewField = label.toLowerCase().replace(/\s+/g, '-');
			row.append(title, text);
			target.append(row);
		}
	};
	const show = (number, focus = true) => {
		if (transitioning || number < 0 || number >= steps.length)
			return Promise.resolve(false);
		const previous = step,
			outgoing = steps[previous],
			incoming = steps[number],
			animate =
				focus &&
				number !== previous &&
				!reducedMotion.matches &&
				typeof incoming.animate === "function",
			startHeight = stage.getBoundingClientRect().height,
			direction = number > previous ? 1 : -1;
		step = number;
		error.hidden = true;
		progress.forEach((el, index) => {
			el.removeAttribute("aria-current");
			if (index === step) el.setAttribute("aria-current", "step");
			el.classList.toggle("is-complete", index < step);
		});
		progressList.style.setProperty(
			"--enquiry-progress",
			(step + 1) / steps.length,
		);
		back.hidden = step === 0;
		next.hidden = step === steps.length - 1;
		submit.hidden = step !== steps.length - 1;
		review();
		const focusHeading = () => {
			if (!focus) return;
			const legend = incoming.querySelector("legend");
			legend.tabIndex = -1;
			legend.focus();
		};
		if (!animate) {
			steps.forEach((el, index) => {
				el.hidden = index !== step;
			});
			focusHeading();
			return Promise.resolve(true);
		}
		transitioning = true;
		stage.setAttribute("aria-busy", "true");
		form.classList.add("is-enquiry-transitioning");
		stage.style.height = `${startHeight}px`;
		stage.style.overflow = "hidden";
		steps.forEach((el, index) => {
			el.hidden = index !== number && index !== previous;
			el.inert = true;
			if (index !== number) el.setAttribute("aria-hidden", "true");
		});
		outgoing.style.position = "absolute";
		outgoing.style.inset = "0";
		outgoing.style.width = "100%";
		const endHeight = incoming.getBoundingClientRect().height,
			easing = "cubic-bezier(.22, .68, 0, 1)",
			animations = [
				stage.animate(
					[{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
					{
						duration: 440,
						easing,
						fill: "both",
					},
				),
				outgoing.animate(
					[
						{ opacity: 1, transform: "translateY(0)" },
						{ opacity: 0, transform: `translateY(${-12 * direction}px)` },
					],
					{ duration: 180, easing: "ease-out", fill: "both" },
				),
				incoming.animate(
					[
						{ opacity: 0, transform: `translateY(${18 * direction}px)` },
						{ opacity: 1, transform: "translateY(0)" },
					],
					{ duration: 320, delay: 100, easing, fill: "both" },
				),
			];
		return new Promise((resolve) => {
			let finished = false;
			const finish = () => {
				if (finished) return;
				finished = true;
				animations.forEach((animation) => animation.cancel());
				steps.forEach((el, index) => {
					el.hidden = index !== step;
					el.inert = false;
					el.removeAttribute("aria-hidden");
					el.style.removeProperty("position");
					el.style.removeProperty("inset");
					el.style.removeProperty("width");
				});
				stage.style.removeProperty("height");
				stage.style.removeProperty("overflow");
				stage.removeAttribute("aria-busy");
				form.classList.remove("is-enquiry-transitioning");
				transitioning = false;
				finishTransition = null;
				focusHeading();
				resolve(true);
			};
			finishTransition = finish;
			Promise.all(animations.map((animation) => animation.finished)).then(
				finish,
				finish,
			);
		});
	};
	window.addEventListener("resize", () => finishTransition?.(), {
		passive: true,
	});
	reducedMotion.addEventListener("change", () => {
		if (reducedMotion.matches) finishTransition?.();
	});
	const validate = (number, focus = true) => {
		const invalid = [
			...steps[number].querySelectorAll("input,select,textarea"),
		].find((el) => !el.checkValidity());
		if (!invalid) return true;
		error.textContent =
			number === 0
				? "Choose a service to continue."
				: "Please complete the required fields and check their format.";
		error.hidden = false;
		if (focus) {
			invalid.focus();
			invalid.reportValidity();
		}
		return false;
	};
	try {
		const saved = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
		for (const [key, value] of Object.entries(saved)) {
			const field = form.elements.namedItem(key);
			if (!field || key === "company_url") continue;
			if (key === "service") {
				[...form.querySelectorAll('[name="service"]')].forEach(
					(el) => (el.checked = el.value === value),
				);
			} else field.value = value;
		}
	} catch (_) {}
	let calculatorBriefReady = false;
	if (new URLSearchParams(location.search).get("from_calculator") === "1") {
		try {
			const quote = JSON.parse(
				sessionStorage.getItem("dxndre-calculator-handoff") || "null",
			);
			if (
				quote &&
				Number.isFinite(quote.total) &&
				quote.total >= 0 &&
				Array.isArray(quote.summary)
			) {
				calculatorBriefReady = true;
				const timingLabels = {
					no_rush: "No rush — 12+ weeks",
					flexible: "Standard — 5–12 weeks",
					priority: "Priority — 1–4 weeks",
					urgent: "Urgent — under 7 days",
				};
				if (timingLabels[quote.timeline] && form.elements.timing) {
					form.elements.timing.value = timingLabels[quote.timeline];
				}
				const mapping = {
					design: "design-build",
					landing_page: "custom-web",
					development: "custom-web",
					wp_development: "wordpress",
					comprehensive: "design-build",
					retainer: "support",
					one_off: "fixes",
				};
				[...form.querySelectorAll('[name="service"]')].forEach(
					(el) =>
						(el.checked = el.value === (mapping[quote.service] || "unsure")),
				);
				if (!form.elements.brief.value)
					form.elements.brief.value =
						"Calculator project outline:\n" +
						quote.summary.join("\n") +
						(quote.reference
							? "\nEstimate reference: " + quote.reference
							: "") +
						"\n\nIndicative estimate: " +
						new Intl.NumberFormat("en-GB", {
							style: "currency",
							currency: "GBP",
						}).format(quote.total) +
						(quote.monthly ? " per month" : "") +
						(quote.monthlyTotal ? " one-off, plus " + new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(quote.monthlyTotal) + " per month" : "") +
						" (subject to confirming the brief).";
				if (!form.elements.name.value)
					form.elements.name.value = quote.name || "";
				if (!form.elements.company.value)
					form.elements.company.value = quote.company || "";
				if (!form.elements.budget.value)
					form.elements.budget.value =
						quote.total < 1000
							? "Under £1,000"
							: quote.total < 3000
							? "£1,000–£3,000"
							: quote.total < 5000
							? "£3,000–£5,000"
							: quote.total < 10000
							? "£5,000–£10,000"
							: "£10,000+";
				save();
			}
		} catch (_) {}
	}
	if (new URLSearchParams(location.search).get("from_calculator") === "1") {
		const note = document.createElement("p");
		note.className = "enquiry-calculator-note";
		note.setAttribute("role", "status");
		note.textContent = calculatorBriefReady
			? "Your calculator brief is ready. Your service is selected — press Continue to review your project details."
			: "You’ve come from the calculator. Choose your service, then press Continue to add your project details.";
		form.querySelector(".enquiry-progress").after(note);
	}
	const incoming = new URLSearchParams(location.search).get("enquiry_service");
	if (incoming && Object.hasOwn(labels, incoming))
		[...form.querySelectorAll('[name="service"]')].forEach(
			(el) => (el.checked = el.value === incoming),
		);

	if (/^Calculator project outline:/i.test(form.elements.brief.value.trim())) {
		form.querySelector('.enquiry-calculator-note')?.remove();
		const banner = document.createElement('div');
		banner.className = 'enquiry-quote-choice';
		banner.setAttribute('role', 'region');
		banner.setAttribute('aria-label', 'Your pricing calculator estimate');
		const copy = document.createElement('p');
		copy.textContent = 'It looks like you have an estimate from the pricing calculator. Keep it as your starting point, or clear the estimate details.';
		const actions = document.createElement('div');
		const keep = document.createElement('button');
		keep.type = 'button'; keep.textContent = 'Keep estimate';
		const clear = document.createElement('button');
		clear.type = 'button'; clear.textContent = 'Clear estimate';
		actions.append(keep, clear); banner.append(copy, actions);
		steps[1].querySelector('legend').after(banner);
		keep.addEventListener('click', () => {
			banner.replaceChildren();
			const status = document.createElement('p');
			status.textContent = 'Estimate retained. You can edit the details below.';
			status.setAttribute('role', 'status'); banner.append(status);
			form.elements.brief.focus();
		});
		clear.addEventListener('click', () => {
			form.elements.brief.value = '';
			if (form.elements.budget.value !== '£40 photography' && form.elements.budget.value !== '£50 photography — 24 hours') form.elements.budget.value = '';
			form.elements.timing.value = '';
			try { sessionStorage.removeItem('dxndre-calculator-handoff'); } catch (_) {}
			const url = new URL(location.href); url.searchParams.delete('from_calculator'); history.replaceState(null, '', url);
			save(); review(); banner.remove(); form.elements.brief.focus();
		});
	}
	form.addEventListener("input", save);
	form.addEventListener("change", () => {
		save();
		review();
	});
	next.addEventListener("click", () => {
		if (!transitioning && validate(step)) show(step + 1);
	});
	back.addEventListener("click", () => show(step - 1));
	form
		.querySelectorAll("[data-edit]")
		.forEach((button) =>
			button.addEventListener("click", () => show(Number(button.dataset.edit))),
		);
	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		if (sending || transitioning) return;
		if (step < 2) {
			if (validate(step)) show(step + 1);
			return;
		}
		for (let n = 0; n < 3; n++) {
			if (!validate(n, false)) {
				await show(n, false);
				validate(n);
				return;
			}
		}
		sending = true;
		submit.disabled = true;
		submit.textContent = "Sending…";
		form.querySelector(".enquiry-status").textContent = "Sending your enquiry…";
		error.hidden = true;
		const body = new FormData(form);
		body.append("action", "dx_project_enquiry");
		body.append("nonce", DX_ENQUIRY.nonce);
		try {
			const response = await fetch(DX_ENQUIRY.url, {
				method: "POST",
				body,
				credentials: "same-origin",
			});
			const result = await response.json();
			if (!response.ok || !result.success)
				throw new Error(result.data?.message || "Please try again.");
			form.hidden = true;
			if (form.closest(".enquiry-layout"))
				form.closest(".enquiry-layout").hidden = true;
			const success = document.querySelector(".enquiry-success");
			success.hidden = false;
			success.focus();
			try {
				sessionStorage.removeItem(storageKey);
			} catch (_) {}
		} catch (err) {
			error.textContent =
				err.message === "Failed to fetch"
					? "Connection interrupted. Your answers are preserved; please try again."
					: err.message;
			error.hidden = false;
			error.tabIndex = -1;
			error.focus();
		} finally {
			sending = false;
			submit.disabled = false;
			submit.textContent = "Send project enquiry ↗";
			form.querySelector(".enquiry-status").textContent = "";
		}
	});
	show(0, false);
})();

const dxBusLondonClock = new Intl.DateTimeFormat('en-GB', {
	timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const dxBusAllDayRoutes = new Set(['102', 'EL1']);
const dxBusRememberAllDayRoutes = (routes) => {
	routes.forEach((route) => { if (route.allDay) dxBusAllDayRoutes.add(String(route.name).toUpperCase()); });
};

// The overnight alias is presentation only. Requests and saved IDs stay canonical.
const dxBusCalendarDate = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/London', month:'numeric', day:'numeric', year:'numeric'});
function dxBusRouteDisplay(name, type, allDay, date = new Date()) {
	const canonical = String(name || '').trim().toUpperCase();
	const inactive = type === 'former' || type === 'future';
	const nativeNight = !inactive && (type === 'night' || /^N[0-9]/.test(canonical));
	const parts = dxBusLondonClock.formatToParts(date);
	const minutes = Number(parts.find(part => part.type === 'hour').value) * 60 + Number(parts.find(part => part.type === 'minute').value);
	const overnight = !inactive && !nativeNight && (allDay || type === '24hour' || dxBusAllDayRoutes.has(canonical)) && minutes >= 1 && minutes < 270;
	const londonDate = dxBusCalendarDate.formatToParts(date);
	const part = key => Number(londonDate.find(part => part.type === key).value);
	const lastAugustSunday = 31 - new Date(Date.UTC(part('year'), 7, 31)).getUTCDay();
	const carnival = !inactive && part('month') === 8 && [lastAugustSunday,lastAugustSunday + 1].includes(part('day')) &&
		/^(7|18|23|27|28|31|52|70|148|228|295|316|328|N18|N118)$/.test(canonical);
	if (carnival || (!inactive && type === 'carnival' && /^Y(?:N)?\d+$/.test(canonical))) {
		return { name:carnival ? 'Y' + canonical : canonical, prefix:'Y', type:'carnival', overnight:false };
	}
	const prefix = overnight ? '(N)' : nativeNight && canonical.startsWith('N') ? 'N' : '';
	return { name: prefix + (prefix === 'N' ? canonical.slice(1) : canonical), prefix, type: overnight || nativeNight ? 'night' : type, overnight };
}

function dxBusPaintRouteTile(tile, display) {
	tile.dataset.routeTileType = display.type;
	if (tile.textContent === display.name && tile.firstElementChild?.classList.contains('dxbus-route-glyphs') &&
		Boolean(tile.querySelector('sup')) === Boolean(display.prefix)) return;
	const glyphs = document.createElement('span');
	glyphs.className = 'dxbus-route-glyphs';
	if (display.prefix) {
		const prefix = document.createElement('sup');
		prefix.textContent = display.prefix;
		glyphs.append(prefix);
	}
	const number = document.createElement('span');
	number.textContent = display.name.slice(display.prefix.length);
	glyphs.append(number);
	tile.replaceChildren(glyphs);
}

function dxBusPaintDirectoryTile(tile, name) {
	const display = dxBusRouteDisplay(name, /^SL/i.test(name) ? 'superloop' : 'day');
	if (display.name === 'SCS') display.type = 'shuttle';
	dxBusPaintRouteTile(tile, display);
	tile.dataset.type = display.type;
}

const dxBusOvernight102Title = 'Edmonton Green Bus Station ↔ Golders Green Station';
function dxBusOvernight102Response(path, data, date = new Date()) {
	if (!/^(?:route|directions|arrivals|line-positions)\/102(?:[/?]|$)/.test(path) || !dxBusRouteDisplay('102', '24hour', true, date).overnight) return data;
	if (path.startsWith('route/') && !data.archive) {
		const inbound = data.direction === 'inbound';
		const terminusId = inbound ? '490015496GU' : '490015496GV';
		const stops = data.stops || [];
		const terminus = stops.findIndex((stop) => stop.id === terminusId || /^Golders Green (?:Bus )?Station$/i.test(stop.name));
		return {
			...data,
			overnightShort: true,
			branches: [dxBusOvernight102Title],
			stops: terminus < 0 ? [] : inbound ? stops.slice(terminus) : stops.slice(0, terminus + 1),
		};
	}
	if (path.startsWith('directions/') && data.outbound) return { ...data, outbound: 'Towards Golders Green Station' };
	const withinNightService = (bus) => !/\bBrent Cross\b/i.test(bus.destination || '') && !['490004282A', '490004282D'].includes(bus.destinationId || bus.stopId);
	if (Array.isArray(data.arrivals)) return { ...data, arrivals: data.arrivals.filter(withinNightService) };
	if (Array.isArray(data.vehicles)) return { ...data, vehicles: data.vehicles.filter(withinNightService) };
	return data;
}

// A lightweight directory lookup shared by the Buses landing page and app switcher.
(() => {
	const config = window.DXB;
	if (!config?.api) return;
	let directoryPromise;
	const getDirectory = () => directoryPromise ||= fetch(config.api + 'routes', { credentials: 'same-origin' })
		.then(async (response) => {
			const data = await response.json();
			if (!response.ok || !Array.isArray(data)) throw new Error(data.message || 'The route directory is temporarily unavailable.');
			return data;
		}).catch((error) => { directoryPromise = null; throw error; });
	const normalise = (value) => String(value || '').trim().toUpperCase();
	const destination = (route) => new URL(encodeURIComponent(route.toLowerCase()) + '/', config.dashboardBase || new URL('/buses/routes/', location.origin)).href;
	const recentRoutes = () => {
		try { return JSON.parse(localStorage.getItem('dxb-recent-routes') || '[]').filter((value) => typeof value === 'string' && /^[A-Z0-9]{1,6}$/.test(value)).slice(0, 12); }
		catch { return []; }
	};
	const remember = (route) => {
		try { localStorage.setItem('dxb-recent-routes', JSON.stringify([route, ...recentRoutes().filter((item) => item !== route)].slice(0, 12))); }
		catch {}
	};
	document.querySelectorAll('#dxbus-lookup,[data-dxbus-route-switcher]').forEach((root, instance) => {
		const form = root.querySelector('[data-dxbus-lookup-form],#dxbus-lookup-form,form') || (root.matches('form') ? root : null);
		const input = root.querySelector('[data-dxbus-route-input],#dxbus-lookup-input,input[name=route]');
		if (!form || !input) return;
		if (input.dataset.placeholderDesktop && input.dataset.placeholderMobile) {
			const widePlaceholder = matchMedia('(min-width: 768px)');
			const updatePlaceholder = () => { input.placeholder = widePlaceholder.matches ? input.dataset.placeholderDesktop : input.dataset.placeholderMobile; };
			widePlaceholder.addEventListener('change', updatePlaceholder);
			updatePlaceholder();
		}
		let list = root.querySelector('[data-dxbus-suggestions],#dxbus-lookup-options');
		let status = root.querySelector('[data-dxbus-lookup-status],#dxbus-lookup-status');
		if (!list) { list = document.createElement('ul'); list.className = 'dxbus-lookup__options'; list.hidden = true; input.after(list); }
		if (!status) { status = document.createElement('p'); status.className = 'dxbus-lookup__status'; status.setAttribute('role', 'status'); form.after(status); }
		list.id ||= 'dxbus-route-options-' + instance;
		list.setAttribute('role', 'listbox');
		list.setAttribute('aria-label', 'Matching London bus routes');
		input.setAttribute('role', 'combobox');
		input.setAttribute('aria-autocomplete', 'list');
		input.setAttribute('aria-controls', list.id);
		input.setAttribute('aria-expanded', 'false');
		input.removeAttribute('list');
		input.setAttribute('autocomplete', 'off');
		input.setAttribute('spellcheck', 'false');
		const appRoot = root.closest('.dxbus-app');
		let directory = [], selected = -1, matches = [], busy = false, requestId = 0, automaticTimer = 0, composing = false;
		const setStatus = (message, error = false) => {
			status.textContent = message; status.classList.toggle('is-error', error);
			if (appRoot) { status.classList.toggle('dxbus-sr', !error); status.classList.toggle('dxbus-lookup__status', error); }
		};
		const close = () => { list.hidden = true; root.classList.remove('has-suggestions'); selected = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
		const select = (index) => {
			selected = index;
			[...list.children].forEach((option, i) => { option.setAttribute('aria-selected', String(i === index)); option.classList.toggle('is-selected', i === index); });
			if (index >= 0) { input.setAttribute('aria-activedescendant', list.children[index].id); list.children[index].scrollIntoView({ block: 'nearest' }); }
			else input.removeAttribute('aria-activedescendant');
		};
		const cancelAutomatic = () => { clearTimeout(automaticTimer); automaticTimer = 0; };
		const openRoute = async (route) => {
			cancelAutomatic(); close();
			if (!appRoot?.dxNavigateRoute) { remember(route); location.assign(destination(route)); return; }
			const token = ++requestId;
			busy = true; form.setAttribute('aria-busy', 'true'); setStatus(`Loading route ${route}…`);
			try {
				if (await appRoot.dxNavigateRoute(route)) { if (token === requestId) setStatus(`Route ${route} loaded.`); }
			} catch (error) { if (token === requestId) setStatus(error.message || 'Route information is temporarily unavailable. Please try again.', true); }
			finally { if (token === requestId) { busy = false; form.removeAttribute('aria-busy'); } }
		};
		const scheduleAutomatic = () => {
			cancelAutomatic();
			if (!appRoot || composing || document.activeElement !== input) return;
			const route = normalise(input.value), token = requestId;
			// Complete identifiers load automatically; unmatched entries also check the archive.
            const exact = directory.some(item => normalise(item.name) === route);
            if (!/^[A-Z0-9]{1,6}$/.test(route) || route === normalise(appRoot.dataset.route) || (!exact && directory.some(item => normalise(item.name).startsWith(route)))) return;
			automaticTimer = setTimeout(() => {
				if (token === requestId && document.activeElement === input && normalise(input.value) === route && !composing) openRoute(route);
			}, exact ? 550 : 900);
		};
		const suggest = () => {
			const value = normalise(input.value);
			input.dataset.routeType = /^N\d/.test(value) ? 'night' : 'day';
			input.classList.toggle('is-night', /^N\d/.test(value));
			list.replaceChildren(); selected = -1; matches = []; input.removeAttribute('aria-activedescendant');
			if (!value) { close(); setStatus(appRoot ? 'Type a route number to load its dashboard automatically.' : 'Search by route number. Choose a suggestion or press Enter.'); return; }
			if (!/^[A-Z0-9]{1,6}$/.test(value)) { close(); setStatus('Use a route number such as 112, N118 or 18.', true); return; }
			matches = directory.filter((route) => normalise(route.name).startsWith(value)).slice(0, 8);
			matches.forEach((route, i) => {
				const option = document.createElement('li'); option.id = list.id + '-' + i; option.setAttribute('role', 'option'); option.setAttribute('aria-selected', 'false');
				const button = document.createElement('button'); button.type = 'button'; button.tabIndex = -1;
				const badge = document.createElement('strong'); badge.className = 'dxbus-lookup__route'; dxBusPaintDirectoryTile(badge, route.name);
				const label = document.createElement('span'); label.textContent = /^N\d/i.test(route.name) ? 'Night bus dashboard' : 'Route dashboard';
				const arrow = document.createElement('span'); arrow.textContent = '↗'; arrow.setAttribute('aria-hidden', 'true');
				button.append(badge, label, arrow); button.addEventListener('click', () => openRoute(normalise(route.name))); option.append(button); list.append(option);
			});
			list.hidden = !matches.length; root.classList.toggle('has-suggestions', matches.length > 0); input.setAttribute('aria-expanded', String(matches.length > 0));
			setStatus(matches.length ? `${matches.length} matching route${matches.length === 1 ? '' : 's'}. Use the arrow keys to choose.` : directory.length ? appRoot ? 'Checking this route and its archive automatically…' : 'No directory suggestions. Press Enter to check this route and its archive.' : 'Loading the route directory…');
		};
		const load = async () => {
			try {
				directory = await getDirectory();
				dxBusRememberAllDayRoutes(directory);
				recents?.querySelectorAll('[data-route-tile]').forEach((tile) => dxBusPaintDirectoryTile(tile, tile.dataset.routeTile));
				if (document.activeElement === input) { suggest(); scheduleAutomatic(); }
			}
			catch { setStatus('Suggestions are unavailable. Checking your route directly.', true); scheduleAutomatic(); }
		};
		input.addEventListener('focus', () => { if (!directory.length) load(); else suggest(); });
		input.addEventListener('input', () => {
			requestId++; busy = false; form.removeAttribute('aria-busy'); cancelAutomatic(); appRoot?.dxCancelRouteRequest?.();
			suggest(); if (!directory.length) load(); else scheduleAutomatic();
		});
		input.addEventListener('compositionstart', () => { composing = true; cancelAutomatic(); });
		input.addEventListener('compositionend', () => { composing = false; scheduleAutomatic(); });
		input.addEventListener('keydown', (event) => {
			if (event.key === 'Escape') { cancelAutomatic(); close(); }
			if (['ArrowDown', 'ArrowUp'].includes(event.key) && matches.length) {
				event.preventDefault(); cancelAutomatic(); list.hidden = false; root.classList.add('has-suggestions'); input.setAttribute('aria-expanded', 'true'); select(event.key === 'ArrowDown' ? (selected + 1) % matches.length : (selected - 1 + matches.length) % matches.length);
			}
			if (event.key === 'Enter' && selected >= 0 && !list.hidden) { event.preventDefault(); openRoute(normalise(matches[selected].name)); }
		});
		root.addEventListener('focusout', (event) => { if (!root.contains(event.relatedTarget)) { cancelAutomatic(); close(); } });
		document.addEventListener('click', (event) => { if (!root.contains(event.target)) close(); });
		form.addEventListener('submit', async (event) => {
			event.preventDefault(); cancelAutomatic(); if (busy) return;
			const route = normalise(input.value);
			if (!/^[A-Z0-9]{1,6}$/.test(route)) { setStatus('Enter a route number such as 112, N118 or 18.', true); input.focus(); return; }
			if (appRoot || directory.some((item) => normalise(item.name) === route)) { openRoute(route); return; }
			const token = ++requestId; busy = true; form.setAttribute('aria-busy', 'true'); setStatus(`Checking route ${route}…`); close();
			try {
				const response = await fetch(config.api + 'route/' + encodeURIComponent(route), { credentials: 'same-origin' });
				const data = await response.json();
				if (token !== requestId) return;
				if (!response.ok || !data.id) throw new Error(data.message || 'This route could not be found. Try another route number.');
				openRoute(route);
			} catch (error) { if (token === requestId) setStatus(error.message || 'Route information is temporarily unavailable. Please try again.', true); }
			finally { busy = false; form.removeAttribute('aria-busy'); }
		});
		const recents = root.querySelector('[data-dxbus-recent],#dxbus-lookup-recent');
		if (recents) {
			recents.replaceChildren(); recents.hidden = !recentRoutes().length;
			recentRoutes().forEach((route) => { const link = document.createElement('a'); link.href = destination(route); link.className = 'dxbus-lookup__recent-route'; link.dataset.routeTile = route; dxBusPaintDirectoryTile(link, route); recents.append(link); });
		}
		if (root.id === 'dxbus-lookup') load();
	});
})();

// Natural column mosaics use CSS spacing without rounded grid-row spans.
// Reuse the established photographic viewer on the landing page and route app.
window.dxInitBusGallery = (root) => {
	if (root.dxOpenBusPhoto) return root.dxOpenBusPhoto;
	const $ = (selector) => root.querySelector(selector);
	const $$ = (selector) => [...root.querySelectorAll(selector)];
	const text = (tag, value, className = '') => { const element = document.createElement(tag); element.textContent = value; element.className = className; return element; };
	if (!$('#dxb-lightbox') || !window.DXB) return () => {};
	let photoFilter = "all",
		photoIndex = 0,
		lastFocus = null;
	const lightbox = $("#dxb-lightbox");
	function matchesPhoto(card, filter) {
		const route = card.dataset.photoRoute.toUpperCase(),
			scenery = card.dataset.photoScenery || "";
		if (filter === "all") return true;
		if (filter === "buses") return Boolean(route);
		if (filter === "scenery") return !route;
		if (filter.startsWith("scenery-"))
			return !route && scenery === filter.slice(8);
		if (filter === "night") return /^N\d/.test(route);
		if (filter === "lettered")
			return /[A-Z]/.test(route) && !/^N\d/.test(route);
		if (filter.startsWith("range-")) {
			const min = Number(filter.slice(6));
			return (
				/^\d+$/.test(route) &&
				Number(route) >= min &&
				(min === 401 || Number(route) < min + 100)
			);
		}
		return route === filter;
	}

	function filterPhotos() {
		const query = ($("#dxb-photo-search")?.value || "").trim().toLowerCase();
		let count = 0;
		$$("#dxb-gallery [data-photo]").forEach((card) => {
			const show =
				matchesPhoto(card, photoFilter) &&
				card.dataset.photoSearch.includes(query);
			card.hidden = !show;
			if (show) count++;
		});
		if ($("#dxb-gallery-empty")) $("#dxb-gallery-empty").hidden = count > 0;
	}
	$$("[data-photo-filter]").forEach((button) =>
		button.addEventListener("click", () => {
			photoFilter = button.dataset.photoFilter;
			const group =
				photoFilter === "all"
					? ""
					: photoFilter.startsWith("scenery")
					? "scenery"
					: "buses";
			document
				.querySelectorAll("[data-photo-group]")
				.forEach((el) => (el.hidden = el.dataset.photoGroup !== group));
			$$("[data-photo-filter]").forEach((b) =>
				b.setAttribute("aria-pressed", String(b === button)),
			);
			filterPhotos();
		}),
	);
	$("#dxb-photo-search")?.addEventListener("input", filterPhotos);
	const previousPhoto = $("[data-lightbox-prev]");
	const nextPhoto = $("[data-lightbox-next]");
	function photoChoices() {
		const activeRoute = root.matches(".dxbus-app") ? String(DXB.route).toUpperCase() : "";
		return DXB.photos.reduce((indices, item, index) => {
			if (!activeRoute || String(item.route).toUpperCase() === activeRoute) indices.push(index);
			return indices;
		}, []);
	}
	function renderPhoto(choices = photoChoices()) {
		const p = DXB.photos[photoIndex];
		if (!p) return;
		if (window.dxSetPhoto) window.dxSetPhoto($("#dxb-lightbox-image"), p);
		else { $("#dxb-lightbox-image").src = p.full || p.image; $("#dxb-lightbox-image").alt = p.alt || p.title; }
		$("#dxb-lightbox-route").textContent = p.route
			? `Route ${p.route}`
			: p.subject === "buses" ? "Bus photography" : p.scenery ? "Scenery photography" : "Photography";
		$("#dxb-lightbox-title").textContent = p.title;
		$("#dxb-lightbox-caption").textContent = p.caption;
		$("#dxb-lightbox-meta").textContent = [
			p.vehicle,
			p.operator,
			p.location,
			p.date,
		]
			.filter(Boolean)
			.join(" · ");
		const technical = $("#dxb-photo-technical"),
			map = $("#dxb-photo-map");
		technical.replaceChildren();
		map.replaceChildren();
		const badPhoto = $("#dxb-bad-photo");
		badPhoto.hidden = !p.bad;
		const qualityTip = badPhoto.querySelector('span:last-child');
		if (qualityTip?.textContent.trim()) {
			qualityTip.classList.add('dxb-photo-quality-tooltip');
			qualityTip.id = 'dxb-photo-quality-tooltip';
			qualityTip.setAttribute('role', 'tooltip');
			badPhoto.setAttribute('aria-describedby', qualityTip.id);
			badPhoto.tabIndex = 0;
		}
		lightbox.classList.remove("is-zoomed");
		lightbox.querySelector("#dxb-lightbox-image").style.transform = "";
		photoImage.setAttribute("aria-pressed", "false");
		photoImage.setAttribute("aria-label", "Zoom photograph");
		const rawDate = p.captured || p.date;
		const captured = new Date(rawDate),
			cutoff = new Date();
		cutoff.setFullYear(cutoff.getFullYear() - 5);
		cutoff.setHours(0, 0, 0, 0);
		let old = $("#dxb-old-photo");
		if (!old) {
			old = text("span", "");
			old.append(text('span', '◷', 'dx-media-pill-icon'), document.createTextNode(' Old Photo'));
			const tip = text('span', '', 'dx-photo-age-tooltip');
			tip.id = 'dxb-photo-age-tooltip';
			tip.setAttribute('role', 'tooltip');
			old.append(tip);
			old.setAttribute('aria-describedby', tip.id);
			old.id = "dxb-old-photo";
			$("#dxb-bad-photo").after(old);
		}
		old.hidden = !(Number.isFinite(captured.getTime()) && captured < cutoff);
		if (!old.hidden) {
			const now = new Date();
			let months = (now.getFullYear() - captured.getFullYear()) * 12 + now.getMonth() - captured.getMonth();
			if (now.getDate() < captured.getDate()) months--;
			const years = Math.floor(months / 12);
			old.tabIndex = 0;
			old.dataset.photoAge = `Taken ${years} year${years === 1 ? '' : 's'} and ${months % 12} month${months % 12 === 1 ? '' : 's'} ago`;
			old.removeAttribute('title');
			old.querySelector('.dx-photo-age-tooltip').textContent = old.dataset.photoAge;
		}

		Object.entries(p.technical || {}).forEach(([label, value]) => {
			if (label !== "gps") {
				technical.append(text("dt", label), text("dd", String(value)));
			}
		});
		const gps = p.technical?.gps;
		if (gps) {
			window.dxRenderPhotoMap?.(map, gps, p);
		} else if (p.location) {
			const label = text("p", "📍 " + p.location);
			label.className = "dx-photo-location";
			map.append(label);
		}
		const registration = p.registration || String(p.vehicle || '').match(/\b[A-Z]{2}\d{2} ?[A-Z]{3}\b/i)?.[0];
		const fleet = p.fleet || String(p.vehicle || '').split('/')[1]?.trim();
		if ((registration || fleet) && /^[A-Z0-9]{1,6}$/i.test(p.route || '')) {
			const destination = new URL(`${p.route.toLowerCase()}/`, DXB.dashboardBase || new URL('/buses/routes/', location.origin));
			destination.searchParams.set('view', 'pinned');
			destination.searchParams.set(registration ? 'track' : 'fleet', registration || fleet);
			if (p.operator) destination.searchParams.set('operator', p.operator);
			const link = text('a', 'Track this bus', 'dx-photo-location-link dx-photo-track-link');
			link.href = destination.href;
			const arrow = text('span', '↗');
			arrow.setAttribute('aria-hidden', 'true');
			link.append(arrow);
			map.append(link);
		}
		$("#dxb-lightbox-count").textContent = `${choices.indexOf(photoIndex) + 1} / ${choices.length}`;
		const singlePhoto = choices.length < 2;
		previousPhoto.disabled = singlePhoto;
		nextPhoto.disabled = singlePhoto;
		lightbox.classList.toggle("has-single-photo", singlePhoto);
	}
	function openPhoto(index) {
		photoIndex = index;
		renderPhoto();
		if (!lightbox.open) {
			lastFocus = document.activeElement;
			lightbox.showModal();
			document.body.classList.add("dxb-lightbox-open");
		}
	}
	root.addEventListener("click", (event) => {
		const card = event.target.closest('[data-photo]');
		if (!card || !root.contains(card)) return;
		event.preventDefault();
		openPhoto(Number(card.dataset.photo));
	});
	const photoImage = $("#dxb-lightbox-image");
	const photoViewport = document.createElement("div");
	photoViewport.className = "dxb-photo-viewport";
	photoImage.before(photoViewport);
	photoViewport.append(photoImage);

	photoImage.tabIndex = 0;
	photoImage.setAttribute("role", "button");
	photoImage.setAttribute("aria-label", "Zoom photograph");
	let panX = 0,
		panY = 0,
		drag = null,
		moved = false;
	const paintPan = () => {
		photoImage.style.transform = lightbox.classList.contains("is-zoomed")
			? `translate(${panX}px, ${panY}px) scale(2)`
			: "";
	};
	const toggleZoom = (event) => {
		if (moved) {
			moved = false;
			return;
		}
		const zoomed = lightbox.classList.toggle("is-zoomed");
		const r = photoViewport.getBoundingClientRect();
		panX = event?.clientX ? r.left + r.width / 2 - event.clientX : 0;
		panY = event?.clientY ? r.top + r.height / 2 - event.clientY : 0;
		paintPan();
		photoImage.setAttribute(
			"aria-label",
			zoomed ? "Fit photograph. Drag to explore." : "Zoom photograph",
		);
		photoImage.setAttribute("aria-pressed", String(zoomed));
	};
	photoViewport.addEventListener("click", toggleZoom);
	photoViewport.addEventListener("pointerdown", (e) => {
		if (!lightbox.classList.contains("is-zoomed")) return;
		drag = { x: e.clientX, y: e.clientY, px: panX, py: panY };
		moved = false;
		photoImage.style.transition = "none";
		photoViewport.setPointerCapture(e.pointerId);
	});
	photoViewport.addEventListener("pointermove", (e) => {
		if (!drag) return;
		const dx = e.clientX - drag.x,
			dy = e.clientY - drag.y;
		if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
		panX = Math.max(
			-photoViewport.clientWidth / 2,
			Math.min(photoViewport.clientWidth / 2, drag.px + dx),
		);
		panY = Math.max(
			-photoViewport.clientHeight / 2,
			Math.min(photoViewport.clientHeight / 2, drag.py + dy),
		);
		paintPan();
	});
	["pointerup", "pointercancel"].forEach((type) =>
		photoViewport.addEventListener(type, () => {
			drag = null;
			photoImage.style.transition = "";
		}),
	);
	photoImage.addEventListener("keydown", (e) => {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			toggleZoom();
		}
	});
	function movePhoto(delta) {
		const choices = photoChoices();
		if (choices.length < 2) return;
		photoIndex = choices[(choices.indexOf(photoIndex) + delta + choices.length) % choices.length] ?? photoIndex;
		renderPhoto(choices);
	}
	previousPhoto.addEventListener("click", () => movePhoto(-1));
	nextPhoto.addEventListener("click", () => movePhoto(1));
	$(".dxb-close").addEventListener("click", () => lightbox.close());
	lightbox.addEventListener("close", () => {
		document.body.classList.remove("dxb-lightbox-open");
		lastFocus?.focus();
	});
	lightbox.addEventListener("click", (event) => {
		if (event.target === lightbox) {
			const r = lightbox.getBoundingClientRect();
			if (
				event.clientX < r.left ||
				event.clientX > r.right ||
				event.clientY < r.top ||
				event.clientY > r.bottom
			)
				lightbox.close();
		}
	});
	lightbox.addEventListener("keydown", (event) => {
		if (event.key === "ArrowLeft") movePhoto(-1);
		if (event.key === "ArrowRight") movePhoto(1);
	});
	root.dxOpenBusPhoto = openPhoto;
	return openPhoto;
};

// London by bus
(() => {
	"use strict";
	const root = document.querySelector(".dxbus-app,.dxb");
	if (!root || !window.DXB) return;
	const app = root.matches('.dxbus-app');

	// Parallax only translates the decorative image; text, layout and tab loading stay native.
	function initBusPresentation() {
		const reduced = matchMedia('(prefers-reduced-motion: reduce)');
		const hero = root.querySelector('.dxbus-hero');
		let frame = 0, visible = true, suspended = false;
		const cancel = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };
		const paint = () => {
			frame = 0;
			if (!hero || suspended || document.hidden || reduced.matches) return;
			const bounds = hero.getBoundingClientRect();
			if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
			const limit = innerWidth < 768 ? 24 : 48;
			const offset = Math.max(-limit, Math.min(limit, -bounds.top * .16));
			hero.style.setProperty('--dxbus-parallax-y', `${offset.toFixed(2)}px`);
		};
		const schedule = () => {
			if (hero && visible && !frame && !suspended && !document.hidden && !reduced.matches) frame = requestAnimationFrame(paint);
		};
		const preferences = () => {
			cancel();
			if (!hero) return;
			if (reduced.matches) {
				delete hero.dataset.parallaxReady;
				hero.style.removeProperty('--dxbus-parallax-y');
			} else {
				hero.dataset.parallaxReady = 'true';
				schedule();
			}
		};
		const observer = hero && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
			visible = entries[0].isIntersecting;
			if (visible) schedule(); else cancel();
		}, { rootMargin: '80px 0px' }) : null;
		observer?.observe(hero);
		if (hero) {
			addEventListener('scroll', schedule, { passive: true });
			addEventListener('resize', schedule, { passive: true });
			document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); else schedule(); });
			addEventListener('pagehide', () => { suspended = true; cancel(); observer?.disconnect(); });
			addEventListener('pageshow', () => { suspended = false; observer?.observe(hero); schedule(); });
			reduced.addEventListener('change', preferences);
			preferences();
		}

		// Delegate so links in freshly fetched route panels work without extra listeners.
		root.addEventListener('click', event => {
			if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			const link = event.target.closest?.('a[href*="#"]');
			if (!link || !root.contains(link) || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
			let url, target;
			try {
				url = new URL(link.href, location.href);
				if (!url.hash || url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
				target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
			} catch (_) { return; }
			if (!target) return;
			const panel = target.closest('[role="tabpanel"]');
			if (panel?.hidden) {
				const button = [...root.querySelectorAll('[data-tab]')].find(node => node.getAttribute('aria-controls') === panel.id);
				if (!button || button.disabled) return;
				button.click();
			}
			if (target.closest('[hidden]')) return;
			event.preventDefault();
			// Account for fixed headers and the section navigation when it becomes sticky.
			let inset = 24;
			document.querySelectorAll('#header,.dxb-nav,.dxbus-topbar').forEach(bar => {
				const style = getComputedStyle(bar), bounds = bar.getBoundingClientRect();
				if (bounds.height && (style.position === 'fixed' || style.position === 'sticky')) inset = Math.max(inset, (parseFloat(style.top) || 0) + bounds.height + 24);
			});
			const top = Math.max(0, scrollY + target.getBoundingClientRect().top - inset);
			if (location.hash !== url.hash) history.pushState(history.state, '', url.hash);
			if (!event.detail && typeof target.focus === 'function') {
				const hadTabindex = target.hasAttribute('tabindex');
				if (!hadTabindex) {
					target.setAttribute('tabindex', '-1');
					target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
				}
				target.focus({ preventScroll: true });
			}
			window.scrollTo({ top, behavior: reduced.matches ? 'instant' : 'smooth' });
		});
	}
	initBusPresentation();
	const openPhoto = (app || root.querySelector("#dxbus-lookup,#dxb-route-input")) ? window.dxInitBusGallery(root) : () => {};
	if (!root.querySelector('#dxb-route-input')) {
		// Quick Lookup deliberately has no old route panels. Keep the journal navigation.
		const links = [...root.querySelectorAll('.dxb-nav a')];
		const update = () => {
			let active = 'buses-overview';
			['routes','bus-diary','news','bus-models','photography'].forEach((id) => { const section = document.getElementById(id); if (section && section.getBoundingClientRect().top <= 145) active = id; });
			links.forEach((link) => { if (link.hash === '#' + active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
			const nav = root.querySelector('.dxb-nav'); if (nav) nav.classList.toggle('is-stuck', nav.getBoundingClientRect().top <= parseFloat(getComputedStyle(nav).top) + 1);
		};
		window.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true }); update();
		return;
	}
	const $ = (s) => root.querySelector(s);
	const $$ = (s) => Array.from(root.querySelectorAll(s));
	const inFlightRequests = new Map();
	const input = $("#dxb-route-input"),
		status = $("#dxb-status"),
		result = $("#dxb-result");
	let routePresentation = null, routePresentationTimer = 0;
	function refreshRoutePresentation() {
		clearTimeout(routePresentationTimer);
		if (!routePresentation) return;
		const { canonicalName, baseType, allDay, baseLabel } = routePresentation;
		const display = dxBusRouteDisplay(canonicalName, baseType, allDay);
		const number = $('#dxb-route-number');
		if (number) {
			dxBusPaintRouteTile(number, display);
			if (number.dataset.serviceType !== display.type) number.dataset.serviceType = display.type;
			number.dataset.spacing = routeSpacing(display.name);
		}
		root.dataset.serviceType = display.type;
		root.dataset.routeTheme = display.type === 'night' ? 'night' : 'day';
		input.dataset.serviceType = display.type;
		const label = $('#dxb-route-type');
		const serviceLabel = display.overnight ? '24-hour bus' : baseLabel;
		if (label && label.textContent !== serviceLabel) label.textContent = serviceLabel;
		const eyebrow = $('.dxbus-route-identity .dxbus-eyebrow');
		const headingLabel = display.overnight ? '24 HOUR BUS' : display.type === 'night' ? 'NIGHT BUS' : 'LONDON BUS ROUTE';
		if (eyebrow && eyebrow.textContent !== headingLabel) eyebrow.textContent = headingLabel;
		$$('.dxb-recent [data-route], [data-route-tile]').forEach((tile) => dxBusPaintDirectoryTile(tile, tile.dataset.routeTile || tile.dataset.route));
		if (canonicalName === '102') {
			const title = $('[data-dxbus-route-title]');
			if (title && display.overnight) title.textContent = dxBusOvernight102Title;
			if (current?.id === '102' && !current.archive && Boolean(current.overnightShort) !== display.overnight) search(canonicalName, current.direction, true);
		}
		// Re-check at the next minute, including either edge of the overnight window.
		if (!document.hidden) routePresentationTimer = setTimeout(refreshRoutePresentation, 60000 - Date.now() % 60000 + 20);
	}
	function setRoutePresentation(data, profile = {}) {
		const canonicalName = String(data?.name || '').trim().toUpperCase();
		if (!canonicalName) return;
		const catalogAllDay = app && root.dataset.route?.toUpperCase() === canonicalName && root.dataset.routeAllDay === 'true';
		const type = profile.badgeType || data.serviceType || 'regular';
		const allDay = Boolean(catalogAllDay || profile.allDay || data.serviceType === '24hour' || type === '24hour' || dxBusAllDayRoutes.has(canonicalName));
		if (allDay) dxBusAllDayRoutes.add(canonicalName);
		routePresentation = {
			canonicalName,
			baseType: type === 'regular' && allDay ? '24hour' : type,
			allDay,
			baseLabel: $('#dxb-route-type')?.textContent || 'London bus route',
		};
		refreshRoutePresentation();
	}
	document.addEventListener('visibilitychange', refreshRoutePresentation);
	addEventListener('pageshow', refreshRoutePresentation);
	addEventListener('pagehide', () => clearTimeout(routePresentationTimer));
	const initialPhoto = {
		src: $("#dxb-route-photo")?.src || "",
		alt: $("#dxb-route-photo")?.alt || "",
		caption: $("#dxb-route-caption")?.textContent || "",
	};
	let controller,
		arrivalsController,
		debounce,
		timer,
		retryTicker,
		sequence = 0,
		current = null,
		tab = "overview",
		failures = 0;
	const text = (tag, value, className) => {
		const el = document.createElement(tag);
		el.textContent = value;
		if (className) el.className = className;
		return el;
	};
	const pinIcon = () => {
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.setAttribute("viewBox", "0 0 24 24");
		svg.setAttribute("class", "dxb-pin-icon");
		svg.setAttribute("fill", "currentColor");
		svg.setAttribute("aria-hidden", "true");
		svg.setAttribute("focusable", "false");
		const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
		path.setAttribute(
			"d",
			"M16 9V4h1V2H7v2h1v5c0 1.66-1.34 3-3 3v2h6v8h2v-8h6v-2c-1.66 0-3-1.34-3-3Z",
		);
		svg.append(path);
		return svg;
	};
	const doubleDeckerArtwork = () => `<svg viewBox="0 0 100 104" fill="currentColor" focusable="false" data-bus-illustration="double-decker">
		<path fill-rule="evenodd" d="M21 5Q50 1 79 5Q87 6 87 13V92Q87 97 82 97H18Q13 97 13 92V13Q13 6 21 5ZM23 11Q17 11 17 17V31Q17 34 21 34H79Q83 34 83 31V17Q83 11 77 11ZM27 38Q25 38 25 40V44Q25 46 27 46H73Q75 46 75 44V40Q75 38 73 38ZM21 50Q17 50 17 54V75Q17 79 22 80Q50 83 78 80Q83 79 83 75V54Q83 50 79 50ZM17 85V89Q17 91 20 92L30 93L29 89Q28 87 25 87ZM83 85L75 87Q72 87 71 89L70 93L80 92Q83 91 83 89ZM42 92V95H58V92Z"/>
		<path d="M17 94H28V101Q28 103 26 103H19Q17 103 17 101ZM72 94H83V101Q83 103 81 103H74Q72 103 72 101Z"/>
		<path d="M13 55H8Q5 55 5 58V63M87 55H92Q95 55 95 58V63" fill="none" stroke="currentColor" stroke-width="2"/>
		<rect x="2" y="60" width="7" height="13" rx="2"/><rect x="91" y="60" width="7" height="13" rx="2"/>
	</svg>`;
	const setPinLabel = (button, label) => {
		button.replaceChildren(pinIcon(), document.createTextNode(label));
	};
	const readSaved = (key) => {
		try {
			const v = JSON.parse(localStorage.getItem(key) || "[]");
			return Array.isArray(v)
				? v
						.filter((x) => typeof x === "string" && /^[A-Z0-9]{1,12}$/.test(x))
						.slice(0, 12)
				: [];
		} catch {
			return [];
		}
	};
	const saveList = (key, value) => {
		try {
			localStorage.setItem(key, JSON.stringify(value));
		} catch {}
		if (app && key === "dxb-marked-vehicles") syncAppPins();
	};
	let recent = readSaved("dxb-recent-routes"),
		marked = readSaved("dxb-marked-vehicles"),
		arrivalRows = [];
	const recentBox = $(".dxb-recent");
	function routeSpacing(value) {
		return /^(?:[0-9]{1,3}|[A-Z][0-9]|[0-9][A-Z])$/i.test(value)
			? "tight"
			: "normal";
	}
	input.addEventListener("input", () => {
		input.dataset.spacing = routeSpacing(input.value.trim());
	});
	function renderRecent() {
		recentBox.replaceChildren();
		recentBox.hidden = !recent.length;
		(app ? recent.slice(0, 4) : recent).forEach((route) => {
			const b = text(app ? "a" : "button", route);
			if (app) b.href = new URL(encodeURIComponent(route.toLowerCase()) + "/", DXB.dashboardBase || new URL("/buses/routes/", location.origin)).href;
			b.type = "button";
			b.dataset.route = route;
			b.dataset.spacing = routeSpacing(route);
			dxBusPaintDirectoryTile(b, route);
			b.setAttribute("aria-pressed", String(current?.name === route));
			recentBox.append(b);
		});
	}
	recentBox.addEventListener("click", (e) => {
		const b = e.target.closest("[data-route]");
		if (b && app && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && e.button === 0) {
			e.preventDefault(); root.dxCancelRouteRequest();
			root.dxNavigateRoute(b.dataset.route).catch((error) => announce(error.message, true));
		} else if (b && !app) search(b.dataset.route);
	});
	renderRecent();
	function remember(route) {
		recent = [route, ...recent.filter((r) => r !== route)].slice(0, 12);
		saveList("dxb-recent-routes", recent);
		renderRecent();
	}
	let pinnedArrivalsDialog = null;
	function renderMarked() {
		pinnedArrivalsDialog?.close();
		const box = $("#dxb-marked");
		const expanded = new Set(
			Array.from(box.querySelectorAll("details[open]")).map(
				(el) => el.dataset.reg,
			),
		);
		box.replaceChildren();
		$("#dxb-tracking").replaceChildren();
		const pinTab = $("#tab-pinned");
		if (pinTab) pinTab.hidden = app ? false : !marked.length;
		if (app) updatePinnedCount();
		if (!marked.length) {
			if (app) box.append(text("p", "No buses pinned yet. Pin a vehicle in Live Tracking or Route Explorer to keep it here on this browser.", "dxbus-widget-empty"));
			else if (tab === "pinned") activateTab("overview");
			return;
		}
		box.append(
			text("p", "PINNED BUSES", "dxb-pins-heading"),
			text(
				"p",
				"Saved on this browser · open a bus for its latest arrivals.",
				"dxb-small",
			),
		);
		marked.forEach((reg) => {
			const item = text("details", "", "dxb-pinned-bus");
			item.dataset.reg = reg;
			const summary = text("summary", "");
			summary.append(
				pinIcon(),
				text("strong", formatRegistration(reg), "dxb-pin-registration"),
			);
			const fleetLabel = text("span", "", "dxb-pin-fleet");
			summary.append(fleetLabel);
            const modelLabel = text('span', 'Checking vehicle details…', 'dxb-pin-model');
            const routeLabel = text('span', 'Checking current route…', 'dxb-pin-route');
            summary.append(modelLabel, routeLabel);
            request('vehicle/' + encodeURIComponent(reg) + '/arrivals').then(data => {
                if (!summary.isConnected) return;
                const routes = [...new Set((data.arrivals || []).filter(row => Date.parse(row.expected) > Date.now() - 15000).map(row => row.route).filter(Boolean))];
                routeLabel.textContent = routes.length ? 'Route ' + routes.join(' / ') : 'No current route predictions';
            }).catch(() => { if (summary.isConnected) routeLabel.textContent = 'Current route unavailable'; });
			getVehicle(reg)
				.then((v) => {
					if (summary.isConnected) {
						fleetLabel.textContent = [v.operator, v.fleet].filter(Boolean).join(" · ");
                        modelLabel.textContent = v.model || "Model unconfirmed";
						if (v.source) { const link = sourceLink("Full vehicle details ↗", v.source); link.className = "dxb-vehicle-source"; content.append(link); }
					}
				})
				.catch(() => { if (summary.isConnected) modelLabel.textContent = "Vehicle details unavailable"; });
			summary.append(text("span", app ? "View arrivals ↗" : "Arrivals +", "dxb-pin-toggle"));
			if (app) summary.setAttribute("aria-haspopup", "dialog");
			const content = text("div", "", "dxb-pin-content");
			const actions = text("div", "", "dxb-pin-actions");
			const refresh = text("button", "Refresh arrivals");
			refresh.type = "button";
			const results = text("div", "", "dxb-pin-results");
			results.setAttribute("aria-live", "polite");
			refresh.addEventListener("click", () => trackVehicle(reg, results));
			const remove = text("button", "Dismiss pin ×");
			remove.type = "button";
			remove.setAttribute(
				"aria-label",
				"Dismiss pin for " + formatRegistration(reg),
			);
			remove.addEventListener("click", () => {
				marked = marked.filter((v) => v !== reg);
				saveList("dxb-marked-vehicles", marked);
				renderMarked();
				if ($("#dxb-arrivals") && !$("#panel-arrivals").hidden)
					renderArrivals();
			});
			actions.append(refresh, remove);
			content.append(results, actions);
			item.append(summary, content);
			let disclosureAnimation = null;
			summary.addEventListener("click", (e) => {
				if (app) {
					e.preventDefault();
					pinnedArrivalsDialog?.close();
					const dialog = text('dialog', '', 'dxb-pinned-arrivals-modal');
					const header = text('header', '', 'dxb-pinned-arrivals-header');
					const titleGroup = text('div', '', 'dxb-pinned-arrivals-heading');
					const eyebrow = text('p', 'Live Predictions', 'dxb-pinned-arrivals-eyebrow');
					const heading = text('h2', formatRegistration(reg));
					const vehicleSubtitle = text('p', modelLabel.textContent || 'Loading make and model…', 'dxb-pinned-arrivals-model');
					titleGroup.append(eyebrow, heading, vehicleSubtitle);
					getVehicle(reg).then(vehicle=>{if(dialog.open)vehicleSubtitle.textContent=vehicle.model || 'Make and model not confirmed';}).catch(()=>{if(dialog.open)vehicleSubtitle.textContent='Make and model temporarily unavailable';});
					heading.id = 'dxb-pinned-arrivals-title';
					dialog.setAttribute('aria-labelledby', heading.id);
					const close = text('button', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Close live predictions');
					header.append(titleGroup, close);
					const clockLayer = text('div', '', 'dxb-predictions-clock-layer');
					clockLayer.setAttribute('aria-hidden','true');
					const clock = text('time', '', 'dxb-predictions-clock'); clockLayer.append(clock);
					const clockFormat = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
					const tickClock = () => { const now = new Date(); clock.textContent = clockFormat.format(now); clock.dateTime = now.toISOString(); updatePredictionLateness(results); };
					tickClock();
					const clockTimer = setInterval(tickClock,1000);
					dialog.addEventListener('close',()=>clearInterval(clockTimer),{once:true});
					dialog.append(clockLayer, header, content); root.append(dialog);
					pinnedArrivalsDialog = dialog;
					close.addEventListener('click', () => dialog.close());
					dialog.addEventListener('click', event => {
						if (event.target !== dialog) return;
						const r = dialog.getBoundingClientRect();
						if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
					});
					dialog.addEventListener('close', () => {
						if(item.isConnected) { item.append(content); summary.focus({preventScroll:true}); }
						if(pinnedArrivalsDialog === dialog) pinnedArrivalsDialog = null;
						dialog.remove();
					}, {once:true});
					dialog.showModal();
					const refreshLive = () => { if(dialog.open && !document.hidden)trackVehicle(reg,results,{background:true}); };
					const predictionTimer = setInterval(refreshLive,30000);
					document.addEventListener('visibilitychange',refreshLive);
					dialog.addEventListener('close',()=>{clearInterval(predictionTimer);document.removeEventListener('visibilitychange',refreshLive);results.dataset.request=String(++trackingSequence);results.removeAttribute('aria-busy');},{once:true});
					trackVehicle(reg, results);
					return;
				}
				if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
				e.preventDefault();
				if (disclosureAnimation) return;
				const opening = !item.open;
				if (opening) item.open = true;
				disclosureAnimation = content.animate(
					[
						{
							height: opening ? "0px" : content.scrollHeight + "px",
							opacity: opening ? 0 : 1,
						},
						{
							height: opening ? content.scrollHeight + "px" : "0px",
							opacity: opening ? 1 : 0,
						},
					],
					{ duration: 320, easing: "cubic-bezier(.22,1,.36,1)" },
				);
				content.style.overflow = "hidden";
				disclosureAnimation.onfinish = () => {
					if (!opening) item.open = false;
					content.style.overflow = "";
					disclosureAnimation = null;
				};
			});
			box.append(item);
			item.addEventListener("toggle", () => {
				summary.lastChild.textContent = item.open ? "Collapse −" : "Arrivals +";
				if (item.open) trackVehicle(reg, results);
			});
			item.open = expanded.has(reg);
		});
	}
	let trackingSequence = 0;
	const previousVehiclePredictions = new WeakMap();
	const predictionIdentity = a => [a.route,a.stopId||a.stop,a.destinationId||a.destination,a.direction||'',a.tripId||''].join('|').toLowerCase();
	function updatePredictionLateness(box) {
		box.querySelectorAll('[data-prediction-expected]').forEach(cell=>{
			const overdue=Date.now()>Number(cell.dataset.predictionExpected), delayed=Number(cell.dataset.predictionDelay)>1000;
			cell.classList.toggle('is-prediction-late',overdue||delayed);
			cell.title=overdue?'The last predicted arrival time has passed.':delayed?`Later than the previous prediction by ${Math.ceil(Number(cell.dataset.predictionDelay)/1000)} seconds.`:'Current expected arrival';
		});
	}
	async function trackVehicle(reg, box, {background=false} = {}) {
		if(box.getAttribute('aria-busy')==='true')return;
		const token = ++trackingSequence;
		box.dataset.request = String(token);
		const modal = box.closest('.dxb-pinned-arrivals-modal');
		modal?.classList.toggle('is-tracking-loading',!background);
		modal?.setAttribute('aria-busy','true');
		box.setAttribute('aria-busy','true');
		const refreshButton = modal?.querySelector('.dxb-pin-actions button');
		if(refreshButton)refreshButton.disabled=true;
		if(!background){
		const loading = text('div','','dxb-tracking-loading');
		const status = text('div','','dxb-tracking-loading-status'); status.setAttribute('role','status');
		const spinner = text('span','','dxb-tracking-spinner'); spinner.setAttribute('aria-hidden','true');
		const message = text('div'); message.append(text('strong','Locating '+formatRegistration(reg)),text('p','Checking current service and live arrival predictions…'));
		status.append(spinner,message); loading.append(status);
		const skeleton = text('div','','dxb-tracking-skeleton'); skeleton.setAttribute('aria-hidden','true');
		for(let i=0;i<4;i++){const row=text('div');for(let j=0;j<4;j++)row.append(text('span'));skeleton.append(row);}
		loading.append(skeleton);box.replaceChildren(loading);
		} else { box.querySelector('[data-prediction-refresh-note]')?.remove();box.append(text('small','Refreshing live predictions…','dxb-prediction-refresh-note')); }
		try {
			const data = await request(
				"vehicle/" + encodeURIComponent(reg) + "/arrivals",
			);
			if (!box.isConnected || box.dataset.request !== String(token) || (modal && !modal.open)) return;
			box.replaceChildren();
			const live = data.arrivals.filter(
				(a) => Date.parse(a.expected) > Date.now() - 15000,
			);
			if (!live.length)
				box.append(
					text(
						"p",
						"No current TfL predictions for this vehicle. It may be off service or not reporting.",
						"dxb-small",
					),
				);
			live.sort((a, b) => Date.parse(a.expected) - Date.parse(b.expected));
			const previous = previousVehiclePredictions.get(box) || new Map(), nextPredictions=new Map(), occurrences=new Map();
			const predictionDelays=live.map(arrival=>{
				const base=predictionIdentity(arrival), occurrence=occurrences.get(base)||0;occurrences.set(base,occurrence+1);
				const key=base+'|'+occurrence, expected=Date.parse(arrival.expected), prior=previous.get(key);
				nextPredictions.set(key,expected);
				return Number.isFinite(prior)?expected-prior:0;
			});
			previousVehiclePredictions.set(box,nextPredictions);
			const badge = (route) => {
				const el = text("span", route, "dx-route-badge");
				el.dataset.routeTile = route;
				dxBusPaintDirectoryTile(el, route);
				return el;
			};
			if (live.length) {
				const first = live[0],
					summary = text(
						"p",
						formatRegistration(reg) + " is currently running on the ",
						"dxb-pin-summary",
					);
				summary.append(
					badge(first.route),
					document.createTextNode(" towards " + first.destination + "."),
				);
				box.append(summary);
				const table = text("table", "", "dxb-pin-table"),
					head = text("thead"),
					row = text("tr");
				["Route", "Bus stop", "Towards", "Expected"].forEach((label) => {
					const th = text("th", label);
					th.scope = "col";
					row.append(th);
				});
				head.append(row);
				table.append(head);
				const body = text("tbody");
				const destinationKey = arrival => String(arrival.route || '').toUpperCase()+'|'+String(arrival.destinationId || arrival.destination || '').trim().toLowerCase().replace(/\s+/g,' ')+'|'+(arrival.direction || '');
				const changed = (a,b) => !!a?.destination && !!b?.destination && destinationKey(a)!==destinationKey(b);
				const flag = (kind, destination) => {
					const badge = text('span',kind==='start'?'Start':'Finish','dxb-trip-flag dxb-trip-flag--'+kind);
					badge.title = (kind==='start'?'First':'Last')+' prediction in this group towards '+destination;
					const icon = text('span');icon.setAttribute('aria-hidden','true');
					icon.innerHTML = kind==='start' ? '<svg viewBox="0 0 20 20" fill="none"><path d="M4 18V2m1 1h11l-3 4 3 4H5" stroke="currentColor" stroke-width="1.6" fill="currentColor"/></svg>' : '<svg viewBox="0 0 20 20"><path d="M4 18V2" stroke="currentColor" stroke-width="1.6"/><path fill="currentColor" d="M5 3h12v9H5z"/><path fill="#111a1c" d="M5 3h3v3H5zm6 0h3v3h-3zM8 6h3v3H8zm6 0h3v3h-3zM5 9h3v3H5zm6 0h3v3h-3z"/></svg>';
					badge.prepend(icon);return badge;
				};
				live.forEach((a,index) => {
					const starts = index>0 && changed(live[index-1],a);
					const finishes = index<live.length-1 && changed(a,live[index+1]);
					if(starts){const divider=text('tr','','dxb-direction-break');const cell=text('td');cell.colSpan=4;cell.append(text('span','↪ Towards '+a.destination));divider.append(cell);body.append(divider);}
					const row = text("tr"),
						route = text("td");
					route.append(badge(a.route));
					const stop = text('td',a.stop,'dxb-prediction-stop');
					if(starts)stop.append(flag('start',a.destination));
					if(finishes)stop.append(flag('finish',a.destination));
					row.append(
						route,
						stop,
						text("td", a.destination),
						text(
							"td",
							new Date(a.expected).toLocaleTimeString("en-GB", {
								timeZone: "Europe/London",
								hour: "2-digit",
								minute: "2-digit",
							}),
						),
					);
					const expectedCell=row.lastElementChild;expectedCell.dataset.predictionExpected=String(Date.parse(a.expected));expectedCell.dataset.predictionDelay=String(predictionDelays[index]);
					body.append(row);
				});
				table.append(body);
				box.append(table);
				if(!background && !matchMedia('(prefers-reduced-motion: reduce)').matches){
					body.querySelectorAll('tr:not(.dxb-direction-break)').forEach((row,index)=>row.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:520,delay:Math.min(index*65,455),fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}));
				}
			}

			box.append(
				text(
					"small",
					"Checked " +
						new Date(data.checked || Date.now()).toLocaleTimeString("en-GB",{timeZone:'Europe/London'}) +
						" · auto-refreshes every 30s · arrival predictions, not a GPS location",
				),
			);
			updatePredictionLateness(box);
		} catch {
			if(background && box.isConnected && box.dataset.request===String(token) && box.querySelector('.dxb-pin-table')){
				box.querySelector('.dxb-prediction-refresh-note')?.remove();
				const note=text('small','Could not refresh. Showing the last predictions; retrying automatically.','dxb-prediction-refresh-note');note.dataset.predictionRefreshNote='';box.append(note);
			}else if (box.isConnected && box.dataset.request === String(token))
				box.replaceChildren(
					text(
						"p",
						"Vehicle predictions are temporarily unavailable. Try again shortly.",
						"dxb-small",
					),
				);
		} finally {
			if(box.dataset.request===String(token)){
				box.removeAttribute('aria-busy');
				modal?.classList.remove('is-tracking-loading');modal?.removeAttribute('aria-busy');
				if(refreshButton)refreshButton.disabled=false;
			}
		}
	}
	const formatRegistration = (reg) =>
		reg.replace(/^([A-Z]{2}\d{2})([A-Z]{3})$/, "$1 $2");
	const vehicleCache = new Map();
	function deckType(value) {
		const v = String(value || "").toLowerCase();
		if (/single/.test(v) && /double/.test(v)) return null;
		if (/double[ -]?decker/.test(v)) return "double";
		if (/single[ -]?decker/.test(v)) return "single";
		return null;
	}
	function unusualAllocation(vehicle, profile) {
		if (!vehicle?.found || vehicle.withdrawn || !profile || profile.error)
			return null;
		const actual = deckType(vehicle.type),
			usual = deckType(profile.vehicle);
		return actual && usual && actual !== usual ? { actual, usual } : null;
	}
	async function trackingBreakdown(data, profile, host, token) {
		const fleet = { single: [], double: [], unknown: [] };
		const counts = { single: 0, double: 0, unknown: 0 },
			ids = [...new Set(data.vehicles || [])];
		let cursor = 0,
			finished = 0;
		const summary = text("div", "", "dxb-tracking-breakdown");
		host.append(summary);
		function render() {
			summary.replaceChildren();
			summary.classList.toggle("is-checking", finished < ids.length);
			summary.setAttribute("aria-busy", String(finished < ids.length));
			for (const type of ["single", "double", "unknown"]) {
				if (type === "unknown" && counts.unknown === 0) continue;
				const unusual =
					type !== "unknown" &&
					counts[type] > 0 &&
					deckType(profile.vehicle) &&
					deckType(profile.vehicle) !== type;
				const pill = text(
					"button",
					type === "unknown"
						? `${counts.unknown} TYPE UNCONFIRMED`
						: `${unusual ? "⚠ " : ""}${counts[type]} ${type.toUpperCase()} ${
								counts[type] === 1 ? "DECKER" : "DECKERS"
						  }`,
					"dxb-deck-total" + (unusual ? " is-unusual" : ""),
				);
				if (unusual)
					pill.title = `Unusual allocation · this route usually uses ${deckType(
						profile.vehicle,
					)} deckers`;
				pill.type = "button";
				pill.disabled = finished < ids.length;
				pill.addEventListener("click", () =>
					openFleet(type, fleet[type], current?.name),
				);
				summary.append(pill);
			}
			if (finished < ids.length)
				summary.append(
					text(
						"small",
						`Checking vehicle types · ${finished} of ${ids.length}`,
						"dxb-deck-progress",
					),
				);
			else if (ids.length !== data.count)
				summary.append(
					text("small", "Vehicle breakdown unavailable", "dxb-deck-progress"),
				);
			else if (ids.length)
				summary.append(
					text("small", "Vehicle types · bustimes.org", "dxb-deck-progress"),
				);
		}
		render();
		await Promise.all(
			Array.from({ length: Math.min(4, ids.length) }, async () => {
				while (cursor < ids.length && token === sequence && host.isConnected) {
					const reg = ids[cursor++];
					let type = null;
					try {
						if (!vehicleCache.has(reg))
							vehicleCache.set(
								reg,
								request("vehicle/" + encodeURIComponent(reg)).catch((e) => {
									vehicleCache.delete(reg);
									throw e;
								}),
							);
						const vehicle = await vehicleCache.get(reg);
						if (vehicle.found && !vehicle.withdrawn)
							type = deckType(vehicle.type);
						fleet[type || "unknown"].push({ ...vehicle, registration: reg });
					} catch {
						fleet.unknown.push({ registration: reg });
					}
					counts[type || "unknown"]++;
					finished++;
					if (token === sequence && host.isConnected) render();
				}
			}),
		);
	}
	function sentenceCase(value) {
		return String(value).replace(/^\w/, (c) => c.toUpperCase());
	}
	function openFleet(type, vehicles, route, loadDetails = false) {
		const dialog = text("dialog", "", "dxb-fleet-modal");
		const arrivalsRequest = new AbortController();
		const detailJobs = [];
		const setValue = (element, value, pending = false) => {
			element.textContent = pending ? "Loading…" : value;
			element.toggleAttribute("data-vehicle-loading", pending);
		};
		dialog.setAttribute(
			"aria-label",
			type === "all" ? `All buses tracking on route ${route}` : type === "vehicle" ? `Bus details on route ${route}` : `${type} deckers tracking on route ${route}`,
		);
		const heading = text(
			"h2",
			type === "all"
				? `All buses on Route ${route}`
				: type === "vehicle"
				? `Bus details on route ${route}`
				: type === "unknown"
				? `Type unconfirmed on Route ${route}`
				: `${
						type === "single" ? "Single" : "Double"
				  } deckers on Route ${route}`,
		);
		const close = text("button", document.body.classList.contains('dx-app-premium') ? "×" : "Close ×", "dxb-mark-button");
		if (document.body.classList.contains('dx-app-premium')) { close.classList.add('dxp-fleet-close'); close.setAttribute('aria-label','Close bus details'); }
		close.type = "button";
		close.addEventListener("click", () => dialog.close());
		const modalHeader = text("header", "", "dxb-fleet-header");
		modalHeader.append(heading, close);
		dialog.append(modalHeader);
        const fleetGrid = text("div", "", "dxb-fleet-grid"); dialog.append(fleetGrid);
		if (!vehicles.length)
			dialog.append(
				text("p", type === "all" ? "No buses are currently tracking on this route." : "No confirmed vehicles of this type are currently tracking."),
			);
		vehicles.forEach((vehicle) => {
			const card = text("article", "", "dxb-fleet-item");
			const paintModelImage = name => {
				const key = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
				const source = window.DXB?.modelImages?.[key];
				if (card.dataset.modelImage === (source || '')) return;
				card.querySelector('.dxb-fleet-model-background')?.remove();
				card.dataset.modelImage = source || '';
				if (!source) return;
				const image = new Image(); image.className = 'dxb-fleet-model-background';
				image.alt = ''; image.setAttribute('aria-hidden','true'); image.loading='lazy'; image.decoding='async';
				image.addEventListener('load', () => image.classList.add('is-loaded'), {once:true});
				image.addEventListener('error', () => image.remove(), {once:true});
				image.src = source; card.prepend(image);
			};
			paintModelImage(vehicle.model);
			const identity = text("header", "", "dxb-fleet-identity");
			const model = text("h3", "");
			setValue(model, vehicle.model || "Model unconfirmed", loadDetails);
			const modelRow = text('div', '', 'dxbus-fleet-model-row');
			modelRow.append(model);
			const classification = entry => ({single:'Single decker', double:'Double decker'}[(['single','double'].includes(entry.deck) ? entry.deck : deckType(entry.type))] || 'Deck type unconfirmed');
			const deck = type === 'all' ? text('strong', classification(vehicle)) : null;
			if (deck) modelRow.append(deck);
			identity.append(modelRow);
			const identifiers = text("div", "", type === "vehicle" ? "dxbus-vehicle-parameters" : "dxb-fleet-identifiers");
			identifiers.append(vehicleField("Registration", formatRegistration(vehicle.registration)));
			const parameters = [["Fleet number", (v) => v.fleet || "Unconfirmed"]];
			if (type === "vehicle") {
				parameters.push(
					["Vehicle type", (v) => sentenceCase(v.type || "Unconfirmed")],
					["Fuel", (v) => sentenceCase(v.fuel || "Unconfirmed")],
					["USB charging", (v) => v.usb === true ? "Available" : v.usb === false ? "Not fitted" : "Not confirmed"],
					["Garage", (v) => v.garage || "Not confirmed"],
				);
			}
			const parameterValues = parameters.map(([label, read]) => {
				const field = vehicleField(label, "");
				const value = field.lastElementChild;
				setValue(value, read(vehicle), loadDetails);
				identifiers.append(field);
				return [value, read];
			});
			if (loadDetails) identity.setAttribute("aria-busy", "true");
			identity.append(identifiers);
			card.append(identity);
			const position = text("div", "", "dxb-fleet-position");
			position.setAttribute("aria-busy", "true");
			const destination = vehicleField("Final destination", "");
			const location = vehicleField("Next predicted stop", "");
			[destination, location].forEach((field) => setValue(field.lastElementChild, "", true));
			position.append(destination, location);
			card.append(position);
			const mark = text("button", "", "dxb-mark-button");
			mark.type = "button";
			mark.dataset.pinRegistration = dxBusRegistration(vehicle.registration);
			const update = () => {
				setPinLabel(
					mark,
					(marked.includes(vehicle.registration) ? "Pinned " : "Pin ") +
						formatRegistration(vehicle.registration),
				);
				mark.setAttribute(
					"aria-pressed",
					String(marked.includes(vehicle.registration)),
				);
			};
			update();
			mark.addEventListener("click", () => {
				const reg = vehicle.registration;
				if (marked.includes(reg))
					marked = marked.filter((item) => item !== reg);
				else if (marked.length < 12) marked.push(reg);
				else {
					mark.textContent = "12 buses pinned · remove one first";
					return;
				}
				saveList("dxb-marked-vehicles", marked);
				renderMarked();
				update();
				if ($("#dxb-arrivals") && !$("#panel-arrivals").hidden)
					renderArrivals();
			});
			const actions = text("div", "", "dxbus-vehicle-actions");
			actions.append(mark);
			const appendSource = (source) => {
				if (source) actions.append(sourceLink("Open full vehicle details ↗", source));
			};
			appendSource(vehicle.source);
			card.append(actions);
			fleetGrid.append(card);
			if (loadDetails) {
				detailJobs.push(async () => {
					const details = await getVehicle(vehicle.registration).catch(() => null);
					if (!dialog.open) return;
					setValue(model, details ? details.model || "Model unconfirmed" : "Model temporarily unavailable");
					if (details) paintModelImage(details.model);
					parameterValues.forEach(([value, read]) => setValue(value, details ? read(details) : "Temporarily unavailable"));
					if (deck && details) deck.textContent = classification(details.type ? details : vehicle);
					if (!vehicle.source) appendSource(details?.source);
					identity.removeAttribute("aria-busy");
				});
			}
			const updatePosition = (next, fallback) => {
				if (!dialog.open) return;
				location.firstElementChild.textContent = next?.location ? "Current location" : "Next predicted stop";
				setValue(destination.lastElementChild, next?.destination || (next && vehicle.destination) || fallback);
				setValue(location.lastElementChild, next?.location || next?.stop || fallback);
				position.removeAttribute("aria-busy");
			};
			request("vehicle/" + encodeURIComponent(vehicle.registration) + "/arrivals", arrivalsRequest.signal)
				.then((data) => {
					const next = data.arrivals?.find((item) => item.route?.toUpperCase() === String(route).toUpperCase()) || (type === "vehicle" ? data.arrivals?.[0] : null);
					if (type === 'vehicle' && next?.route) {
						heading.textContent = `Bus details on route ${next.route}`;
						dialog.setAttribute('aria-label', heading.textContent);
					}
					updatePosition(next, "No current prediction");
				})
				.catch(() => updatePosition(null, "Temporarily unavailable"));
		});
		dialog.addEventListener("click", (event) => {
			if (event.target === dialog) {
				const r = dialog.getBoundingClientRect();
				if (
					event.clientX < r.left ||
					event.clientX > r.right ||
					event.clientY < r.top ||
					event.clientY > r.bottom
				)
					dialog.close();
			}
		});
		dialog.addEventListener("close", () => {
			arrivalsRequest.abort();
			dialog.remove();
		}, { once: true });
		root.append(dialog);
		dialog.showModal();
		let detailIndex = 0;
		const loadNextDetails = async () => {
			while (dialog.open && detailIndex < detailJobs.length) await detailJobs[detailIndex++]();
		};
		for (let worker = 0; worker < Math.min(4, detailJobs.length); worker++) loadNextDetails();
	}

	// Animate native details while preserving keyboard activation and open state.
	root.addEventListener("click", (event) => {
		const summary = event.target.closest(".dxb-details > summary");
		if (!summary) return;
		const detail = summary.parentElement;
		event.preventDefault();
		if (detail.dataset.animating) return;
		const opening = !detail.open;
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			detail.open = opening;
			return;
		}
		const start = detail.getBoundingClientRect().height;
		if (opening) detail.open = true;
		const end = opening
			? detail.getBoundingClientRect().height
			: summary.getBoundingClientRect().height +
			  parseFloat(getComputedStyle(detail).paddingTop) +
			  parseFloat(getComputedStyle(detail).paddingBottom) +
			  2;
		detail.dataset.animating = "true";
		detail.style.overflow = "hidden";
		const animation = detail.animate(
			[{ height: start + "px" }, { height: end + "px" }],
			{ duration: 300, easing: "ease-in-out" },
		);
		animation.onfinish = () => {
			detail.open = opening;
			detail.style.overflow = "";
			delete detail.dataset.animating;
		};
	});
	function vehicleField(label, value, kind = "") {
		const field = text("div", "", "dxb-vehicle-field " + kind);
		field.append(
			text("span", label, "dxb-field-label"),
			text("strong", value, "dxb-field-value"),
		);
		return field;
	}
	function plateAge(reg, now = new Date()) {
		const m = /^[A-Z]{2}(\d{2})[A-Z]{3}$/.exec(reg);
		if (!m) return null;
		const n = Number(m[1]);
		if (n === 0 || n === 50) return null;
		const year = 2000 + (n >= 51 ? n - 50 : n),
			start = new Date(year, n >= 51 ? 8 : 2, 1);
		if (start > now) return null;
		const months =
			(now.getFullYear() - year) * 12 + now.getMonth() - start.getMonth();
		return {
			label:
				months < 6
					? "NEW · PLATE ESTIMATE"
					: "≈ " + Math.floor(months / 12) + " YEARS · PLATE ESTIMATE",
			kind: months < 6 ? "is-new" : months >= 120 ? "is-vintage" : "is-age",
		};
	}
	async function fillVehicle(reg, box, card, route, token) {
		box.replaceChildren(
			vehicleField("Registration", formatRegistration(reg), "is-registration"),
			text("p", "Loading fleet details…", "dxb-small"),
		);
		try {
			if (!vehicleCache.has(reg))
				vehicleCache.set(
					reg,
					request("vehicle/" + encodeURIComponent(reg)).catch((e) => {
						vehicleCache.delete(reg);
						throw e;
					}),
				);
			const v = await vehicleCache.get(reg);
			if (!box.isConnected || token !== sequence) return;
			box.replaceChildren(
				vehicleField(
					"Registration",
					formatRegistration(reg),
					"is-registration",
				),
				vehicleField("Fleet number", v.fleet || "Not available"),
			);
			const types = text("div", "", "dxb-vehicle-field");
			types.append(text("span", "Vehicle type", "dxb-field-label"));
			const pills = text("div", "", "dxb-vehicle-pills");
			[v.type, v.fuel].filter(Boolean).forEach((value) => {
				const fuel = value === v.fuel,
					label = String(value).toUpperCase();
				const emoji = fuel
					? /hydrogen/i.test(value)
						? "💧"
						: /hybrid/i.test(value)
						? "🌿"
						: /electric/i.test(value)
						? "⚡️"
						: /diesel/i.test(value)
						? "⛽"
						: ""
					: "🚌";
				const kind = fuel
					? /hydrogen/i.test(value)
						? "hydrogen"
						: /hybrid/i.test(value)
						? "hybrid"
						: /electric/i.test(value)
						? "electric"
						: /diesel/i.test(value)
						? "diesel"
						: ""
					: deckType(value);
				const pill = text(
					"span",
					"",
					"dxb-vehicle-pill" + (kind ? " is-" + kind : ""),
				);
				if (emoji) {
					const icon = text("span", emoji, "dxb-propulsion-icon");
					icon.setAttribute("aria-hidden", "true");
					pill.append(icon);
				}
				pill.append(text("span", label));
				pills.append(pill);
			});
			if (!pills.childNodes.length) pills.append(text("span", "Not available"));
			types.append(pills);
			box.append(types);
			const age = plateAge(reg);
			if (age) {
				const pill = text("span", age.label, "dxb-vehicle-pill " + age.kind);
				pill.title =
					"Estimated from the original UK registration period; transferred plates may differ.";
				pills.append(pill);
			}
			box.append(
				vehicleField(
					"USB charging",
					v.usb === true
						? "Available"
						: v.usb === false
						? "Not fitted"
						: "Not confirmed",
				),
			);

			box.append(vehicleField("Garage", v.garage || "Not confirmed", "is-garage"));
			const footer = card.querySelector(".dxb-arrival-footer");
			footer.prepend(
				vehicleField("Make / model", v.model || "Not available", "is-model"),
			);
			if (v.source) {
				const link = sourceLink("View vehicle details ↗", v.source);
				link.classList.add("dxb-vehicle-source");
				link.title = "Fleet information from bustimes.org";
				footer.insertBefore(link, footer.lastChild);
			}
			const surprise = unusualAllocation(v, current?.profile);
			if (surprise) {
				card.classList.add("is-surprise");
				const note = text("div", "", "dxb-route-surprise");
				note.append(
					text("span", "✦ Route surprise", "dxb-surprise-badge"),
					text(
						"p",
						`A ${surprise.actual}-decker on the ${route}? Usually a ${surprise.usual}-decker route. 👀`,
					),
				);
				card.prepend(note);
			}
			if (v.withdrawn)
				card.append(
					text(
						"p",
						"Fleet source lists this vehicle as withdrawn; live identification may need checking.",
						"dxb-small dxb-fleet-warning",
					),
				);
		} catch {
			if (box.isConnected)
				box.replaceChildren(
					vehicleField(
						"Registration",
						formatRegistration(reg),
						"is-registration",
					),
					text(
						"p",
						"Fleet number, type and model are temporarily unavailable.",
						"dxb-small",
					),
				);
		}
	}
	function renderArrivals() {
		const list = $("#dxb-arrivals");
		list.replaceChildren();
		const advanced = $("#dxb-advanced").checked;
		arrivalRows.forEach((a) => {
			const card = text("div", "", "dxb-arrival-card"),
				row = text("div", "", "dxb-arrival-row");
			const minutes = Math.max(
				0,
				Math.ceil((Date.parse(a.expected) - Date.now()) / 60000),
			);
			row.append(
				text("span", "⌖ " + a.destination, "dxb-arrival-destination"),
				text(
					"strong",
					minutes < 1 ? "Due" : minutes + " min",
					"dxb-arrival-time",
				),
			);
			card.append(row);
			if (a.shortWorking) {
				const warning = text(
					"span",
					"⚠ TERMINATES EARLY",
					"dxb-short-working",
				);
				warning.title =
					"This bus terminates before the full route destination for this direction.";
				row.firstChild.append(warning);
			}
			const stopSelect = $("#dxb-stop");
			const options = Array.from(stopSelect?.options || []).filter(
				(option) => option.value,
			);
			const selectedIndex = options.findIndex(
				(option) => option.value === stopSelect?.value,
			);
			const fallbackStops =
				selectedIndex >= 0 ? options.length - selectedIndex - 1 : null;
			const destinationStops = a.destinationStops ?? fallbackStops;
			if (destinationStops != null) {
				const fallback = a.destinationStops == null;
				const distance = text(
					"small",
					destinationStops +
						(destinationStops === 1 ? " STOP" : " STOPS") +
						(fallback ? " TO ROUTE END" : ""),
					"dxb-stop-distance",
				);
				if (fallback)
					distance.title =
						"Counted from the selected stop to the final stop in this direction. A bus terminating early may serve fewer stops.";
				row.firstChild.append(distance);
			} else if (advanced) {
				row.firstChild.append(
					text("small", "STOP COUNT UNAVAILABLE", "dxb-stop-distance"),
				);
			}
			const meta = text("div", "", "dxb-arrival-meta"),
				position = text("div", "", "dxb-arrival-position");
			if (a.location || a.nextStop)
				position.append(
					text(
						"p",
						a.location
							? "Current location · " + a.location
							: "Next predicted stop · " + a.nextStop,
						"dxb-bus-position",
					),
				);
			if (minutes < 1 || a.stopsAway != null) {
				const arriving = minutes < 1 || a.stopsAway === 0;
				const distance = text(
					"span",
					arriving ? "ARRIVING" : "≈ " + a.stopsAway + " STOPS AWAY",
					"dxb-stop-distance",
				);
				distance.style.opacity = String(
					arriving ? 1 : Math.max(0.45, 1 - a.stopsAway * 0.035),
				);
				position.append(distance);
			}
			if (position.childNodes.length) meta.append(position);
			if (advanced && a.trip) {
				const trip = text("p", "", "dxb-trip");
				trip.append(
					text("span", "TRIP", "dxb-trip-label"),
					text("span", String(a.trip), "dxb-trip-number"),
				);
				meta.append(trip);
			}
			if (meta.childNodes.length) card.append(meta);
			const reg = (a.vehicle || "").replace(/\s/g, "").toUpperCase();
			if (advanced) {
				card.classList.add("has-details");
				const details = text("div", "", "dxb-vehicle-details"),
					footer = text("div", "", "dxb-arrival-footer");
				card.append(details, footer);
				if (/^[A-Z0-9]{3,12}$/.test(reg)) {
					const button = text("button", "", "dxb-mark-button");
					setPinLabel(
						button,
						(marked.includes(reg) ? "Pinned " : "Pin ") +
							formatRegistration(reg),
					);
					button.type = "button";
					button.setAttribute("aria-pressed", String(marked.includes(reg)));
					button.addEventListener("click", () => {
						if (marked.includes(reg)) marked = marked.filter((v) => v !== reg);
						else if (marked.length < 12) marked.push(reg);
						else {
							button.textContent = "12 buses pinned · remove one first";
							return;
						}
						saveList("dxb-marked-vehicles", marked);
						renderMarked();
						renderArrivals();
					});
					footer.append(button);
					fillVehicle(
						reg,
						details,
						card,
						current?.name || input.value,
						sequence,
					);
				} else {
					details.append(
						text("p", "Vehicle registration not supplied by TfL.", "dxb-small"),
					);
					footer.remove();
				}
			}
			list.append(card);
		});
		if (!arrivalRows.length)
			list.append(
				text(
					"p",
					$("#dxb-stop").value
						? "No upcoming predictions for this route at this stop."
						: "Choose a stop for live arrival predictions.",
					"dxb-small",
				),
			);
	}
	function celebrateEnthusiastMode() {
		document.querySelector(".dxb-confetti")?.remove();
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const rect = $("#dxb-advanced").getBoundingClientRect(),
			burst = text("div", "", "dxb-confetti");
		burst.setAttribute("aria-hidden", "true");
		const colors = [
			"#d5ad63",
			"#ffdc91",
			"#ff6a00",
			"#ee0979",
			"#2657eb",
			"#de6161",
		];
		for (let i = 0; i < 38; i++) {
			const particle = document.createElement("i"),
				angle = Math.PI + (i / 37) * Math.PI,
				distance = 70 + Math.random() * 150;
			if (i % 3 === 0) {
				particle.textContent = ["🥦", "🥕", "🥬", "🍆", "🥸"][i % 5];
				particle.classList.add("is-emoji");
			}
			particle.style.left = rect.left + rect.width / 2 + "px";
			particle.style.top = rect.top + rect.height / 2 + "px";
			particle.style.setProperty("--confetti-color", colors[i % colors.length]);
			particle.style.setProperty(
				"--confetti-x",
				Math.cos(angle) * distance + "px",
			);
			particle.style.setProperty(
				"--confetti-y",
				Math.sin(angle) * distance + 65 + "px",
			);
			particle.style.setProperty(
				"--confetti-turn",
				Math.random() * 720 - 360 + "deg",
			);
			particle.style.animationDelay = Math.random() * 0.12 + "s";
			burst.append(particle);
		}
		document.body.append(burst);
		setTimeout(() => burst.remove(), 1400);
	}
	try { $('#dxb-advanced').checked = localStorage.getItem('dxb-enthusiast-mode') === '1'; } catch {}
	root.classList.toggle('is-enthusiast', $('#dxb-advanced').checked);
	$("#dxb-advanced").setAttribute("role", "switch");
	$("#dxb-advanced").addEventListener("change", () => {
		root.classList.toggle("is-enthusiast", $("#dxb-advanced").checked);
		try { localStorage.setItem("dxb-enthusiast-mode", $("#dxb-advanced").checked ? "1" : "0"); } catch {}
		if (!$(".dxb-arrival-retry") && !$(".dxb-schedule-state")) renderArrivals();
		if ($("#dxb-advanced").checked) celebrateEnthusiastMode();
		else document.querySelector(".dxb-confetti")?.remove();
	});
	renderMarked();
	const aside = $(".dxb-explorer-aside"),
		main = $(".dxb-explorer-main");
	if (window.ResizeObserver && aside && main && !app) {
		new ResizeObserver(() => {
			aside.style.height = matchMedia("(max-width:700px)").matches
				? "310px"
				: Math.ceil(main.getBoundingClientRect().height) + "px";
		}).observe(main);
	}
	function request(path, signal) {
		if (!signal && inFlightRequests.has(path)) return inFlightRequests.get(path);
		const pending = performRequest(path, signal);
		if (!signal) { inFlightRequests.set(path, pending); pending.finally(() => { if (inFlightRequests.get(path) === pending) inFlightRequests.delete(path); }).catch(() => {}); }
		return pending;
	}
	async function performRequest(path, signal) {
		const response = await fetch(DXB.api + path, {
			signal,
			credentials: "same-origin",
		});
		const data = await response.json();
		if (!response.ok) {
			const error = new Error(
				data.message ||
					"Information is temporarily unavailable. Please try again.",
			);
			error.code = data.code;
			throw error;
		}
		return dxBusOvernight102Response(path, data);
	}
	function announce(message, error = false) {
		status.textContent = message;
		status.classList.toggle("is-error", error);
	}
	function stopArrivals() {
		lineRequest++;
		clearTimeout(timer);
		clearInterval(retryTicker);
		arrivalsController?.abort();
	}
	function setRouteTabAvailability(profile = current?.profile) {
		const former =
			profile?.badgeType === "former" || current?.serviceType === "former";
		document.body.classList.toggle("dx-route-withdrawn", former);
		root.dataset.routeStatus = former ? "former" : "current";
        if (app) {
            $$('#panel-overview .dxbus-card').forEach(card => { card.hidden = former && !card.classList.contains('dxbus-card--photos'); });
            const badge = $('#dxb-route-number');
            if (badge && !badge.parentElement.classList.contains('dxbus-route-memorial')) {
                const memorial = text('span', '', 'dxbus-route-memorial'); badge.before(memorial); memorial.append(badge);
                const candles = text('span', '', 'dxbus-memorial-candles'); candles.setAttribute('aria-hidden', 'true'); memorial.append(candles);
            }
        }
		const overviewIntro = $("#panel-overview > p");
		if (overviewIntro)
			overviewIntro.textContent = former
				? "Discover photographs, stories and operating history from this former route’s archive."
				: "Explore stops and arrival predictions, or discover photographs and journeys from the archive.";
		["arrivals", "line"].forEach((name) => {
			$$(`[data-tab="${name}"]`).forEach(button => {
				button.disabled = former;
				button.setAttribute("aria-disabled", String(former));
				if (former) {
					button.tabIndex = -1;
					button.title = "Unavailable for a withdrawn route. Explore its overview and archive instead.";
				} else button.removeAttribute("title");
			});
		});
		if (former && ["arrivals", "line"].includes(tab)) activateTab("overview");
	}
	let pinnedMap, pinnedLayer, pinnedTimer, pinnedLegend, pinnedRouteTiles, pinnedBounds = [];
	const fitPinnedRoutes = () => {
		if (!pinnedMap || !pinnedBounds.length) return;
		const host = pinnedMap.getContainer(), legend = pinnedLegend?.getContainer();
		const narrow = host.clientWidth < 600;
		pinnedMap.fitBounds(window.L.latLngBounds(pinnedBounds), {paddingTopLeft:[36,36],paddingBottomRight:[narrow?36:(legend?.offsetWidth || 220)+24,(legend?.offsetHeight || 80)+90],maxZoom:13,animate:false});
	};
	const pinnedRouteColors = new Map();
	let pinnedStopLayer, pinnedStops = new Map(), pinnedArrowRoutes = [], pinnedArrowFrame = 0, pinnedArrowLast = 0;
	const pinnedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const pinnedStopsZoom = 14;
	function pinnedTint(hex, mix) {
		const rgb=hex.replace('#','').match(/../g).map(value=>parseInt(value,16));
		return '#'+rgb.map(value=>Math.round(mix>0?value+(255-value)*mix:value*(1+mix)).toString(16).padStart(2,'0')).join('');
	}
	function projectPinnedArrows() {
		if(!pinnedMap)return;
		pinnedArrowRoutes.forEach(route=>{
			route.projected=route.points.map(point=>pinnedMap.project(point));route.lengths=[0];
			for(let i=1;i<route.projected.length;i++)route.lengths.push(route.lengths[i-1]+route.projected[i].distanceTo(route.projected[i-1]));
			route.total=route.lengths.at(-1);
			if(route.gradient && route.path){const box=route.path.getBBox();route.gradient.setAttribute('x1',box.x);route.gradient.setAttribute('y1',box.y);route.gradient.setAttribute('x2',box.x+Math.max(1,box.width));route.gradient.setAttribute('y2',box.y+Math.max(1,box.height));}
		});
	}
	function paintPinnedArrows(elapsed=0) {
		pinnedArrowRoutes.forEach(route=>{
			if(!route.total)return;
			route.travel=(route.travel+elapsed*7)%route.total;
			route.markers.forEach((marker,index)=>{
				const distance=((index+.5)/route.markers.length*route.total+route.travel)%route.total;
				let segment=1;while(segment<route.lengths.length-1 && route.lengths[segment]<distance)segment++;
				const a=route.projected[segment-1],b=route.projected[segment],span=route.lengths[segment]-route.lengths[segment-1];
				const fraction=span?(distance-route.lengths[segment-1])/span:0;
				marker.setLatLng(pinnedMap.unproject([a.x+(b.x-a.x)*fraction,a.y+(b.y-a.y)*fraction]));
				const svg=marker.getElement()?.querySelector('svg');if(svg)svg.style.transform=`rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI}deg)`;
			});
		});
	}
	function animatePinnedArrows(now) {
		pinnedArrowFrame=0;
		const host=pinnedMap?.getContainer();
		if(!host || host.hidden || tab!=='pinned' || document.hidden || pinnedMotion.matches){pinnedArrowLast=0;return;}
		if(!pinnedArrowLast || now-pinnedArrowLast>=32){const elapsed=pinnedArrowLast?Math.min(.15,(now-pinnedArrowLast)/1000):0;pinnedArrowLast=now;paintPinnedArrows(elapsed);}
		pinnedArrowFrame=requestAnimationFrame(animatePinnedArrows);
	}
	function startPinnedArrows() {if(!pinnedArrowFrame && !pinnedMotion.matches)pinnedArrowFrame=requestAnimationFrame(animatePinnedArrows);}
	function renderPinnedStops() {
		if(!pinnedMap || !pinnedStopLayer)return;
		pinnedStopLayer.clearLayers();
		const host=pinnedMap.getContainer(), zoomed=pinnedMap.getZoom()>=pinnedStopsZoom;
		host.dataset.stopPinsVisible=String(zoomed);
		const note=pinnedLegend?.getContainer().querySelector('.dxbus-pinned-stop-key');
		if(note)note.textContent=zoomed?'● Shared stop · multiple tracked routes':'Zoom in for bus stops';
		if(!zoomed)return;
		const L=window.L,bounds=pinnedMap.getBounds().pad(.15);
		for(const stop of pinnedStops.values()){
			if(!bounds.contains([stop.lat,stop.lon]))continue;
			const routes=[...stop.routes].sort(),shared=routes.length>1,color=shared?'#c6b3ff':pinnedRouteColors.get(routes[0]);
			const icon=L.divIcon({className:'dxbus-pinned-stop'+(shared?' is-shared':''),iconSize:[20,26],iconAnchor:[10,24],html:`<svg viewBox="0 0 20 26" aria-hidden="true" style="color:${color}"><path d="M10 24S2 14 2 10a8 8 0 1 1 16 0c0 4-8 14-8 14z" fill="#0d171b" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="10" r="${shared?4:2.5}" fill="currentColor"/>${shared?'<circle cx="10" cy="10" r="1.4" fill="#fff"/>':''}</svg>`});
			const marker=L.marker([stop.lat,stop.lon],{icon,zIndexOffset:shared?150:-200,title:stop.name+' · '+routes.join(', '),keyboard:true}).addTo(pinnedStopLayer);
			const stopContent = () => {
				const content=text('div','','dxbus-stop-tooltip-content');content.append(text('strong',stop.name));
				if(shared)content.append(text('small','Shared stop','dxbus-stop-tooltip-shared'));
				const tiles=text('div','','dxbus-stop-route-tiles');
				routes.sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).forEach(route=>{const tile=text('a',route,'dx-route-badge');tile.dataset.routeTile=route;const target=new URL(encodeURIComponent(route.toLowerCase())+'/',DXB.dashboardBase || new URL('/buses/routes/',location.origin));target.searchParams.set('view','tracking');target.searchParams.set('stop',stop.id);target.searchParams.set('direction',stop.directions?.[route] || 'inbound');tile.href=target.href;tile.setAttribute('aria-label',`Live Tracking: ${route} at ${stop.name}`);dxBusPaintDirectoryTile(tile,route);if(/^N/i.test(route))tile.style.setProperty('--route-night-color',nightBlue(route));tiles.append(tile);});
				content.append(tiles);return content;
			};
			marker.bindPopup(stopContent(),{className:'dxbus-stop-popup'});marker.bindTooltip(stopContent(),{direction:'top',className:'dxbus-stop-tooltip',opacity:1});
			dxBusAnimateMapTooltip(marker);
			const popup=marker.getPopup(), nativeRemove=popup.remove.bind(popup), nativeOpen=popup.openOn.bind(popup);let closingPopup;
			const showPopup=()=>{const el=popup.getElement();if(el){el.classList.remove('is-stop-closing');el.classList.add('is-stop-visible');}};
			popup.on('add',()=>{clearTimeout(closingPopup);if(pinnedMotion.matches)showPopup();else { const el=popup.getElement(); if(el){el.classList.remove('is-stop-visible');void el.offsetWidth;} requestAnimationFrame(()=>requestAnimationFrame(showPopup)); }});
			popup.openOn=function(map){clearTimeout(closingPopup);const result=nativeOpen(map);if(popup.getElement()?.classList.contains('is-stop-closing'))showPopup();return result;};
			popup.remove=function(){clearTimeout(closingPopup);const el=popup.getElement();if(!el || pinnedMotion.matches)return nativeRemove();el.classList.remove('is-stop-visible');el.classList.add('is-stop-closing');closingPopup=setTimeout(()=>{popup.getElement()?.classList.remove('is-stop-closing');nativeRemove();},240);return popup;};
			marker.on('remove',()=>{clearTimeout(closingPopup);nativeRemove();});
		}
	}
	document.addEventListener('visibilitychange',startPinnedArrows);
	pinnedMotion.addEventListener('change',()=>{if(pinnedMotion.matches){cancelAnimationFrame(pinnedArrowFrame);pinnedArrowFrame=0;pinnedArrowLast=0;}else startPinnedArrows();});


 let pinnedRoutesMode=false;
 const plottedRoutes=new Set();try{JSON.parse(localStorage.getItem('dx.bus.pinned-routes.v1')||'[]').filter(r=>/^[A-Z0-9]{1,6}$/.test(r)).slice(0,12).forEach(r=>plottedRoutes.add(r));}catch(_){}
 const routeForm=$('[data-pinned-route-form]');
 const routeOrder=(a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'});
 const nightBlue=route=>{const routes=[...new Set([...plottedRoutes,...pinnedRouteColors.keys(),route])].filter(r=>/^N/i.test(r)).sort(routeOrder);return ['#bce8ff','#66c7f4','#98b8ff','#4f9cdd','#a5d9ea','#7298f5','#81d5e8','#bac9ff','#53b5dc','#8aa8dc','#63d2ff','#99c8ed'][routes.indexOf(route)%12];};
 const paintRoutePins=()=>{const list=$('[data-pinned-route-list]');if(!list)return;const quota=routeForm.querySelector('[data-route-quota]');if(quota){quota.textContent=plottedRoutes.size;routeForm.style.setProperty('--route-quota',plottedRoutes.size/12);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)quota.animate([{transform:'translateY(5px)',opacity:.4},{transform:'translateY(0)',opacity:1}],250);}list.replaceChildren();[...plottedRoutes].sort(routeOrder).forEach(route=>{const button=text('button',route+' ×','dxbus-button');button.type='button';button.setAttribute('aria-label','Remove route '+route);button.addEventListener('click',()=>{plottedRoutes.delete(route);try{localStorage.setItem('dx.bus.pinned-routes.v1',JSON.stringify([...plottedRoutes]));}catch(_){}paintRoutePins();pinnedMapRequest++;refreshPinnedMap();});list.append(button);});};
 routeForm?.addEventListener('submit',async event=>{event.preventDefault();const input=routeForm.querySelector('input');const route=input.value.trim().toUpperCase();if(!/^[A-Z0-9]{1,6}$/.test(route)){input.setCustomValidity('Enter a valid route number.');input.reportValidity();return;}input.setCustomValidity('');if(plottedRoutes.size>=12&&!plottedRoutes.has(route)){input.setCustomValidity('Plot up to twelve routes at a time.');input.reportValidity();return;}const button=routeForm.querySelector('button[type=submit]');button.disabled=true;routeForm.setAttribute('aria-busy','true');button.textContent='Plotting…';try{const data=await request('route/'+encodeURIComponent(route)+'?direction=inbound');if(!data.stops?.length)throw Error();plottedRoutes.add(route);try{localStorage.setItem('dx.bus.pinned-routes.v1',JSON.stringify([...plottedRoutes]));}catch(_){}input.value='';paintRoutePins();pinnedMapRequest++;await refreshPinnedMap();}catch(_){input.setCustomValidity('Route unavailable. Check the number and try again.');input.reportValidity();}finally{button.disabled=false;button.textContent='Plot route →';routeForm.removeAttribute('aria-busy');}});
 routeForm?.querySelector('input')?.addEventListener('input',event=>event.target.setCustomValidity(''));paintRoutePins();
	let pinnedMapRequest = 0;
	const trackingParams = new URLSearchParams(location.search);
	const trackingRegistration = dxBusRegistration(trackingParams.get('track'));
	const trackingFleet = dxBusRegistration(trackingParams.get('fleet'));
	const trackingPhoto = Boolean(trackingRegistration || trackingFleet);
	async function photoTrackingRegistrations() {
		if (trackingRegistration) return [trackingRegistration];
		const running = await request('running/' + encodeURIComponent(current.name));
		const operator = trackingParams.get('operator')?.toLowerCase();
		const vehicles = await Promise.allSettled((running.vehicles || []).map(getVehicle));
		const matches = vehicles.flatMap(({value}) =>
			value && dxBusRegistration(value.fleet) === trackingFleet &&
			(!operator || value.operator?.toLowerCase().includes(operator)) ? [value.registration] : []);
		return matches.length === 1 ? matches : [];
	}
	async function refreshPinnedMap() {
		clearTimeout(pinnedTimer);
		const host = $('#dxbus-pinned-map');
		if (!host || host.hidden || tab !== 'pinned' || document.hidden) return;
		const revision = ++pinnedMapRequest;
		const status = $('#dxbus-pinned-map-status');
		if (!pinnedMap) dxMapLoading(host, true);
		try {
			const registrations = pinnedRoutesMode ? [] : trackingPhoto ? await photoTrackingRegistrations() : [...marked];
			const L = await ensureRouteMap();
			const points = await Promise.allSettled(registrations.map(async registration => {
				const data = await request(`vehicle/${encodeURIComponent(registration)}/arrivals`);
				const next = data.arrivals.find(arrival => arrival.stopId && Date.parse(arrival.expected) > Date.now() - 15000);
				if (!next || !/^[A-Z0-9]{1,6}$/i.test(next.route)) return null;
				const sequences = await Promise.allSettled(['inbound','outbound'].map(direction => request(`route/${encodeURIComponent(next.route)}?direction=${direction}`)));
				const candidates = sequences.flatMap(sequence => sequence.status === 'fulfilled' && sequence.value?.stops?.some(stop => stop.id === next.stopId) ? [sequence.value] : []);
				const routeData = candidates.find(sequence => next.direction && sequence.direction === next.direction)
					|| candidates.find(sequence => next.destinationId && sequence.stops.at(-1)?.id === next.destinationId)
					|| (candidates.length === 1 ? candidates[0] : null);
				const stop = (routeData?.stops || candidates.flatMap(sequence => sequence.stops)).find(stop => stop.id === next.stopId);
				if (stop?.lat == null || stop.lon == null || !Number.isFinite(+stop.lat) || !Number.isFinite(+stop.lon)) return null;
				return {position:[+stop.lat,+stop.lon], bus:{...next, registration}, stop, routeData};
			}));

            const plottedData=[];
            if(pinnedRoutesMode){const settled=await Promise.allSettled([...plottedRoutes].map(async route=>{const [sequences,positions]=await Promise.all([Promise.allSettled(['inbound','outbound'].map(direction=>request('route/'+encodeURIComponent(route)+'?direction='+direction))),request('line-positions/'+encodeURIComponent(route)).catch(()=>({vehicles:[]}))]);const data=sequences.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);plottedData.push(...data.map(data=>({route,data,destination:data.stops?.at(-1)?.name||''})));for(const bus of positions.vehicles||[]){const routeData=data.find(d=>d.direction===bus.direction&&d.stops?.some(s=>s.id===bus.stopId))||data.find(d=>d.stops?.some(s=>s.id===bus.stopId));const stop=routeData?.stops.find(s=>s.id===bus.stopId);if(stop&&Number.isFinite(+stop.lat)&&Number.isFinite(+stop.lon))points.push({value:{position:[+stop.lat,+stop.lon],bus:{...bus,route,destination:bus.destination||routeData.stops.at(-1)?.name},stop,routeData}});}}));host.dataset.routeFailures=String(settled.filter(r=>r.status==='rejected').length);}
			if (revision !== pinnedMapRequest || tab !== 'pinned' || host.hidden) return;
			const firstDraw = !pinnedMap;
			if (firstDraw) {
				pinnedMap = L.map(host, {scrollWheelZoom:false}).setView([51.5074,-.1278], 11);
				pinnedMap.on('resize', fitPinnedRoutes);
				addMapFullscreen(L,pinnedMap,host);
				dxMapTiles(L, 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(pinnedMap);
				pinnedLayer = L.layerGroup().addTo(pinnedMap);
				pinnedStopLayer=L.layerGroup().addTo(pinnedMap);
				pinnedMap.on('zoomend',()=>{projectPinnedArrows();paintPinnedArrows();renderPinnedStops();});
				pinnedMap.on('moveend',renderPinnedStops);
			}
			pinnedLayer.clearLayers();pinnedStopLayer.clearLayers();pinnedStops=new Map();pinnedArrowRoutes=[];
			host.querySelector('defs[data-pinned-gradients]')?.remove();
			const available = points.flatMap(point => point.value ? [point.value] : []);
			const routes = new Map(), bounds = available.map(point => point.position);
			pinnedRouteColors.clear();
			const palette = ['#f0c66b','#61d7ec','#ed87bd','#98dc7b','#a7a0ff','#ff9369','#f2ec83','#76d7ba','#b6caff','#dcaaed','#decbac','#f58e94'];
			available.map(point => point.bus.route.toUpperCase()).sort().forEach(route => {
				if (!pinnedRouteColors.has(route)) pinnedRouteColors.set(route, /^N/i.test(route)?nightBlue(route):palette[pinnedRouteColors.size % palette.length]);
			});
			available.forEach(({bus,routeData}) => {
				if (routeData) routes.set(`${bus.route.toUpperCase()}:${routeData.direction}`, {route:bus.route.toUpperCase(), destination:bus.destination || routeData.stops.at(-1)?.name || '', data:routeData});
			});
            plottedData.forEach(entry=>{routes.set(entry.route+':'+entry.data.direction,entry);if(!pinnedRouteColors.has(entry.route))pinnedRouteColors.set(entry.route,/^N/i.test(entry.route)?nightBlue(entry.route):palette[pinnedRouteColors.size%palette.length]);});
			for (const route of new Set([...available.map(point=>point.bus.route.toUpperCase()),...plottedData.map(entry=>entry.route)])) if(/^N/i.test(route))pinnedRouteColors.set(route,nightBlue(route));
			let gradientIndex=0;
			for (const {route,destination,data} of [...routes.values()].flatMap(entry=>busRoutePaths(entry.data).map(path=>({...entry,data:{...entry.data,paths:[path]}})))) {
				const color = /^N/i.test(route) ? pinnedTint(nightBlue(route),data.direction==='outbound'?-.18:.12) : pinnedRouteColors.get(route);
				const points = busRoutePaths(data).sort((a,b)=>b.length-a.length)[0] || [];
				bounds.push(...points);
				if (points.length < 2) continue;
				L.polyline(points, {color:'#071015',weight:8,opacity:.85,interactive:false}).addTo(pinnedLayer);
				const line=L.polyline(points, {color,weight:4,opacity:.98,className:'dxbus-pinned-route-line'}).addTo(pinnedLayer).bindTooltip((()=>{const content=text('div','','dxbus-route-tooltip-content');content.append(text('small','Route '+route),text('strong','Towards '+destination));return content;})(),{className:'dxbus-stop-tooltip dxbus-route-tooltip',opacity:1});
				dxBusAnimateMapTooltip(line);
				const path=line.getElement(),svg=path?.ownerSVGElement;let lineGradient;
				if(svg){
					const ns='http://www.w3.org/2000/svg';let defs=svg.querySelector('defs[data-pinned-gradients]');
					if(!defs){defs=document.createElementNS(ns,'defs');defs.dataset.pinnedGradients='';svg.prepend(defs);}
					const gradient=document.createElementNS(ns,'linearGradient'),id=`dxbus-gradient-${revision}-${gradientIndex++}`;
					lineGradient=gradient;gradient.setAttribute('gradientUnits','userSpaceOnUse');gradient.id=id;gradient.setAttribute('x1','0%');gradient.setAttribute('y1','0%');gradient.setAttribute('x2','100%');gradient.setAttribute('y2','100%');
					for(const [offset,tint] of [['0%',-.25],['38%',.28],['65%',0],['100%',-.18]]){const stop=document.createElementNS(ns,'stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color',pinnedTint(color,tint));gradient.append(stop);}
					defs.append(gradient);path.setAttribute('stroke',`url(#${id})`);
				}
				data.stops.forEach(stop=>{
					if(stop.lat==null || stop.lon==null || !Number.isFinite(+stop.lat) || !Number.isFinite(+stop.lon))return;
					const key=stop.id || `${stop.lat},${stop.lon}`;if(!pinnedStops.has(key))pinnedStops.set(key,{...stop,routes:new Set(),directions:{}});pinnedStops.get(key).routes.add(route);pinnedStops.get(key).directions[route]=data.direction;
				});
				const arrowRoute={points,markers:[],travel:0,path,gradient:lineGradient};pinnedArrowRoutes.push(arrowRoute);
				const stride = Math.max(1,Math.ceil((points.length-1)/10));
				for (let i = 0; i < points.length - 1; i += stride) {
					const a = pinnedMap.project(points[i]), b = pinnedMap.project(points[i+1]);
					if (a.distanceTo(b) < 1) continue;
					const angle = Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
					const midpoint = [(points[i][0]+points[i+1][0])/2,(points[i][1]+points[i+1][1])/2];
					const icon = L.divIcon({className:'dxbus-pinned-direction',iconSize:[20,20],iconAnchor:[10,10],html:`<svg viewBox="0 0 20 20" aria-hidden="true" style="color:${color};transform:rotate(${angle}deg)"><path d="M6 4l7 6-7 6" fill="none" stroke="#071015" stroke-width="6"/><path d="M6 4l7 6-7 6" fill="none" stroke="currentColor" stroke-width="3"/></svg>`});
					arrowRoute.markers.push(L.marker(midpoint,{icon,interactive:false,keyboard:false,zIndexOffset:-500}).addTo(pinnedLayer));
				}
			}
			host.classList.toggle('has-route-colored-buses',available.length>1);
			const busMarkers=[];
			available.forEach(({position,bus,stop,routeData}) => {
				const entry = addRouteBusMarker(L, pinnedLayer, position, bus, stop, true);
				entry.paths=routeData?busRoutePaths(routeData):[];busMarkers.push(entry);const {marker}=entry;
				marker.getElement()?.style.setProperty('--pinned-route-color',pinnedRouteColors.get(bus.route.toUpperCase()));
				if (trackingPhoto) marker.openTooltip();
			});
			spaceBusMarkers(pinnedMap,busMarkers);
			if (!pinnedLegend) {
				pinnedLegend = L.control({position:'bottomright'});
				pinnedLegend.onAdd = () => { const legend = L.DomUtil.create('div','dxbus-pinned-map-legend'); legend.setAttribute('aria-label','Pinned bus routes'); L.DomEvent.disableClickPropagation(legend); L.DomEvent.disableScrollPropagation(legend); return legend; };
				pinnedLegend.addTo(pinnedMap);
			}
			if (!pinnedRouteTiles) {
				pinnedRouteTiles=L.control({position:'topleft'});
				pinnedRouteTiles.onAdd=()=>{const control=L.DomUtil.create('div','dxbus-tracked-route-tiles');control.setAttribute('aria-label','Routes tracked by pinned buses');L.DomEvent.disableClickPropagation(control);L.DomEvent.disableScrollPropagation(control);return control;};
				pinnedRouteTiles.addTo(pinnedMap);
			}
			const tiles=pinnedRouteTiles.getContainer();tiles.replaceChildren();tiles.hidden=pinnedRoutesMode || trackingPhoto;
			if(!tiles.hidden) for(const route of [...new Set([...routes.values()].map(entry=>entry.route))].sort(routeOrder)) {
				const tile=text('span','','dx-route-badge');tile.dataset.routeTile=route;dxBusPaintDirectoryTile(tile,route);tile.style.setProperty('--route-night-color',pinnedRouteColors.get(route)||'#c6e8f5');tile.setAttribute('aria-label','Route '+route);tiles.append(tile);
			}
			const legend = pinnedLegend.getContainer(); legend.replaceChildren(); legend.hidden = !routes.size;
			legend.append(text('strong','Pinned routes'));
			for (const route of [...new Set([...routes.values()].map(entry=>entry.route))].sort(routeOrder)) {
				const row = text('div','','dxbus-pinned-legend-route'); const swatch = text('span','','dxbus-pinned-legend-swatch'); swatch.style.background = `linear-gradient(120deg,${pinnedTint(pinnedRouteColors.get(route),-.25)},${pinnedTint(pinnedRouteColors.get(route),.28)},${pinnedRouteColors.get(route)})`; swatch.setAttribute('aria-hidden','true');
				const labels = [...routes.values()].filter(entry=>entry.route===route).map(entry=>'→ '+entry.destination);
				row.append(swatch,text('span',`Route ${route}` + (labels.length?' · '+labels.join(' / '):' · Direction unavailable'))); legend.append(row);
			}
			legend.append(text('small','','dxbus-pinned-stop-key'));
			projectPinnedArrows();paintPinnedArrows();startPinnedArrows();renderPinnedStops();
			pinnedMap.invalidateSize();
			const identity = [...routes.keys()].sort().join(',')+'|'+available.map(point=>point.bus.registration).sort().join(',');
			if (bounds.length && (firstDraw || host.dataset.routeBounds !== identity)) {
				pinnedBounds = bounds;
				fitPinnedRoutes();
				host.dataset.routeBounds = identity;
			}
			host.dataset.hasPins = available.length||routes.size ? 'true' : '';
			status.textContent = pinnedRoutesMode ? `${plottedRoutes.size} pinned routes · ${available.length} buses at next predicted stops. Predictions are not live GPS.${host.dataset.routeFailures!=='0'?' Some route data is unavailable.':''}` : trackingPhoto
				? (available.length ? `Route ${available[0].bus.route} · ${available[0].bus.destination || 'In service'} · Next predicted stop: ${available[0].stop.name}`
					: 'No current stop prediction for this bus.')
				: `${available.length} of ${registrations.length} pinned buses plotted at their next predicted stop.`;
		} catch {
			dxMapLoading(host, false);
			status.textContent = 'The pinned bus map is temporarily unavailable.';
		} finally {
			if (revision === pinnedMapRequest && tab === 'pinned' && !host.hidden) pinnedTimer = setTimeout(refreshPinnedMap, 30000);
		}
	}
	if (app) {
		$$('[data-pinned-mode]').forEach(button => button.addEventListener('click', () => {
			const map = button.dataset.pinnedMode !== 'list';pinnedRoutesMode=button.dataset.pinnedMode==='routes';if(routeForm)routeForm.hidden=!pinnedRoutesMode;
			$('#dxbus-pinned-map').hidden = !map;
			$('#dxbus-pinned-map-status').hidden = !map;
			$('#dxb-marked').parentElement.hidden = map;
			$$('[data-pinned-mode]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
			pinnedMapRequest++;
			refreshPinnedMap();
		}));
		document.addEventListener('visibilitychange', refreshPinnedMap);
	}
	function activateTab(name, historyMode = "push") {
		if (app) name = canonicalTab(name);
		if ($(`[data-tab="${name}"]`)?.disabled) name = "overview";
		tab = name;
		root.dataset.routeTab = name;
		$$("[data-tab]").forEach((button) => {
			const active = button.dataset.tab === name;
			button.setAttribute("aria-selected", String(active));
			button.tabIndex = button.disabled ? -1 : app ? 0 : active ? 0 : -1;
			if (app) { if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current'); }
		});
		$$("[role=tabpanel]").forEach(
			(panel) => (panel.hidden = panel.id !== `panel-${name}`),
		);
		if (app) {
			pinnedMapRequest++;
			if (trackingPhoto && name === 'pinned') $('[data-pinned-mode="map"]')?.click();
			else refreshPinnedMap();
		}
		stopArrivals();
		if (app) {
			root.dataset.view = viewNames[name] || 'overview';
			if (historyMode !== 'none') {
				// Keep a tab chosen during the first route request when that request completes.
				const url = current ? appURL(name) : new URL(location.href);
				if (!current) {
					if (name === 'overview') url.searchParams.delete('view');
					else url.searchParams.set('view', viewNames[name] || 'overview');
				}
				history[historyMode === 'replace' ? 'replaceState' : 'pushState']({ dxbus: true, view: root.dataset.view }, '', url);
			}
			if (name === 'overview') { renderRouteMap($('#dxbus-overview-map')); appMaps.forEach(({ map }) => requestAnimationFrame(() => map.invalidateSize())); }
		}
		if (name === "line" && current) loadLine();
		if (name === "news" && current) loadNews();
		if (name === "discussion" && current) loadDiscussion();
		if (name === "arrivals" && $("#dxb-stop").value && current)
			refreshArrivals();
	}
	$$("[data-tab]").forEach((button) => {
		button.addEventListener("click", (event) => { if (app) event.preventDefault(); activateTab(button.dataset.tab); });
		button.addEventListener("keydown", (event) => {
			const buttons = [...(button.closest('[role="tablist"]') || root).querySelectorAll('[data-tab]')].filter(
				(item) => !item.hidden && !item.disabled && item.getClientRects().length,
			);
			const i = buttons.indexOf(button);
			let next;
			if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (i + 1) % buttons.length;
			if (event.key === "ArrowLeft" || event.key === "ArrowUp")
				next = (i + buttons.length - 1) % buttons.length;
			if (event.key === "Home") next = 0;
			if (event.key === "End") next = buttons.length - 1;
			if (next !== undefined) {
				event.preventDefault();
				buttons[next].focus();
				activateTab(buttons[next].dataset.tab);
			}
		});
	});
	let lineRequest = 0;
	async function loadLine() {
		const token = ++lineRequest,
			route = current?.id;
		const host = $("#dxb-line-stops"),
			select = $("#dxb-line-direction");
		if (!route) return;
		const chosen = app ? current.direction :
			select.dataset.route === route ? select.value : current.direction;
		select.dataset.route = route;
		host.replaceChildren(text("p", "Loading route line…", "dxb-small"));
		try {
			const [labels, data, positions] = await Promise.all([
				request("directions/" + encodeURIComponent(route)),
				request(
					`route/${encodeURIComponent(route)}?direction=${chosen || "inbound"}`,
				),
				(app ? Promise.resolve(latestRoutePositions) : request("line-positions/" + encodeURIComponent(route))).catch(
					() => null,
				),
			]);
			if (token !== lineRequest || current?.id !== route) return;
			select.replaceChildren(
				...Object.entries(labels).map(
					([value, label]) => new Option(label, value),
				),
			);
			select.value = data.direction;
			dxBusApplyDirections(root, labels, data);
			host.replaceChildren();
			const note = text(
				"p",
				positions
					? "Approximate positions from the next predicted stop, not live GPS. Refreshes every 30 seconds."
					: "⚠ Vehicle positions temporarily unavailable. Route stops are shown below.",
				"dxb-small",
			);
			host.append(note);
			const directions = Object.keys(labels);
			const otherData = await Promise.all(
				directions.map((direction) =>
					direction === data.direction
						? Promise.resolve(data)
						: request(
								`route/${encodeURIComponent(route)}?direction=${direction}`,
						  ).catch(() => ({ direction, stops: [] })),
				),
			);
			if (token !== lineRequest || current?.id !== route) return;
			if (app) { appDirections = labels; appRouteSequences = otherData; renderRouteMap($('#dxbus-explorer-map'), otherData.find((row) => row.direction === select.value) || data, positions); applyAppMapMode('explorer', appExplorerMode); }
			const columns = text("div", "", "dxb-line-columns");
			host.append(columns);
			otherData.forEach((data) => {
				const column = text("section", "", "dxb-line-column");
				column.dataset.direction = data.direction;
				column.classList.toggle("is-selected", data.direction === select.value);
				column.append(
					text(
						"h3",
						`${route.toUpperCase()} ${
							labels[data.direction] || data.direction
						}`,
					),
				);
				columns.append(column);
				const list = text("ol", "", "dxb-line-timeline");
				const stops = data.stops || [],
					ids = new Set(stops.map((stop) => stop.id));
				const buses = (positions?.vehicles || []).filter(
					(bus) =>
						ids.has(bus.stopId) &&
						(!bus.direction || bus.direction === data.direction),
				);
				stops.forEach((stop) => {
					const item = text("li", "", "dxb-line-stop");
					if (app) { const stopButton = text('button', stop.name, 'dxb-line-stop-name dxbus-stop-select'); stopButton.type = 'button'; stopButton.addEventListener('click', () => selectAppStop(stop.id, data.direction)); item.append(stopButton); }
					else item.append(text("span", stop.name, "dxb-line-stop-name"));
					buses
						.filter((bus) => bus.stopId === stop.id)
						.forEach((bus) => {
							item.classList.add("has-bus");
							const button = text(
								"button",
								"🚌 " + formatRegistration(bus.registration),
								"dxb-line-bus",
							);
							button.type = "button";
							button.setAttribute(
								"aria-label",
								`${formatRegistration(bus.registration)}, approximately at ${
									stop.name
								}, towards ${bus.destination}. View bus details`,
							);
							getVehicle(bus.registration)
								.then((vehicle) => {
									if (!button.isConnected || token !== lineRequest) return;
									if (vehicle.fleet) {
										button.textContent =
											"🚌 " +
											formatRegistration(bus.registration) +
											" · " +
											vehicle.fleet;
										button.setAttribute(
											"aria-label",
											`${formatRegistration(bus.registration)}, fleet ${
												vehicle.fleet
											}, approximately at ${stop.name}, towards ${
												bus.destination
											}. View bus details`,
										);
									}
								})
								.catch(() => {});
							button.addEventListener("click", async () => {
								if (app) {
										if (current?.id === route) openAppVehicle(bus.registration, bus);
										return;
								}
								button.disabled = true;
								try {
									const vehicle = await getVehicle(bus.registration).catch(() => ({}));
									if (current?.id === route && button.isConnected)
										openFleet(
											"vehicle",
											[{ ...vehicle, ...bus }],
											current.name,
										);
								} finally {
									button.disabled = false;
								}
							});
							item.append(button);
						});
					list.append(item);
				});
				column.append(list);
				if (!buses.length && positions) {
					const notice = text('div', '', 'dxbus-direction-notice');
					notice.setAttribute('role', 'note');
					const icon = text('span', '', 'dxbus-direction-notice__icon');
					icon.setAttribute('aria-hidden', 'true');
					icon.innerHTML = doubleDeckerArtwork();
					const copy = text('div', '', 'dxbus-direction-notice__copy');
					copy.append(text('strong', 'No matching buses right now'), text('p', 'No buses with a matching predicted stop in this direction.'));
					notice.append(icon, copy);
					column.insertBefore(notice, list);
				}
				if (!stops.length)
					column.append(
						text("p", "Stop information is unavailable for this direction."),
					);
			});
		} catch {
			if (token === lineRequest)
				host.replaceChildren(
					text(
						"p",
						"⚠ Route line temporarily unavailable. Retrying shortly.",
						"dxb-small",
					),
				);
		}
		if (!app && token === lineRequest && tab === "line" && current?.id === route)
			timer = setTimeout(loadLine, 30000);
	}
	$("#dxb-line-direction").addEventListener("change", (event) => {
		if (app) { changeAppDirection(event.target.value); return; }
		document
			.querySelectorAll(".dxb-line-column")
			.forEach((column) =>
				column.classList.toggle(
					"is-selected",
					column.dataset.direction === $("#dxb-line-direction").value,
				),
			);
	});
	async function loadDiscussion() {
		const token = sequence,
			box = $("#dxb-comments");
		box.replaceChildren(text("p", "Loading discussion…", "dxb-small"));
		$("#dxb-comment-form").reset();
		$("#dxb-comment-status").textContent = "";
		try {
			const data = await request(
				"discussion/" + encodeURIComponent(current.name),
			);
			if (token !== sequence) return;
			box.replaceChildren();
			if (!data.items.length)
				box.append(
					text("p", "Start the conversation for this route.", "dxb-small"),
				);
			data.items.forEach((c) => {
				const item = text("article", "", "dxb-comment");
				item.append(
					text("strong", c.name),
					text("small", c.date),
					text("p", c.body),
				);
				box.append(item);
			});
		} catch {
			if (token === sequence)
				box.replaceChildren(
					text("p", "Discussion is temporarily unavailable.", "dxb-small"),
				);
		}
	}
	$("#dxb-comment-form").addEventListener("submit", async (e) => {
		e.preventDefault();
		if (!current) return;
		const form = e.currentTarget,
			button = form.querySelector("button"),
			token = sequence;
		button.disabled = true;
		try {
			const response = await fetch(
				DXB.api + "discussion/" + encodeURIComponent(current.name),
				{
					method: "POST",
					credentials: "same-origin",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(Object.fromEntries(new FormData(form))),
				},
			);
			const data = await response.json();
			if (!response.ok) throw new Error(data.message);
			if (token === sequence) {
				form.reset();
				$("#dxb-comment-status").textContent = data.message;
			}
		} catch (error) {
			if (token === sequence)
				$("#dxb-comment-status").textContent =
					error.message || "Your comment could not be sent.";
		} finally {
			if (token === sequence) button.disabled = false;
		}
	});
	let newsController,
		profileController,
		consultationController,
		consultationData;
	function sourceLink(label, url) {
		const a = text("a", label);
		a.href = url;
		a.target = "_blank";
		a.rel = "noopener noreferrer";
		return a;
	}
	function dateLabel(raw) {
		if (!raw) return "Date to be confirmed";
		const formatted = raw.replace(
			/\b(\d{1,2})[ .-]+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)[ .-]+(\d{4}|\d{2})\b/gi,
			(_, d, m, y) => {
				const month = [
					"jan",
					"feb",
					"mar",
					"apr",
					"may",
					"jun",
					"jul",
					"aug",
					"sep",
					"oct",
					"nov",
					"dec",
				].indexOf(m.slice(0, 3).toLowerCase());
				const year = y.length === 2 ? 2000 + Number(y) : Number(y),
					dt = new Date(Date.UTC(year, month, Number(d), 12));
				return new Intl.DateTimeFormat("en-GB", {
					weekday: "long",
					day: "numeric",
					month: "long",
					year: "numeric",
					timeZone: "Europe/London",
				}).format(dt);
			},
		);
		return formatted === raw && /\d/.test(raw) && !/\b\d{4}\b/.test(raw)
			? raw + " · year not supplied"
			: formatted;
	}
	function consultationCards() {
		const box = text("section", "", "dxb-consultations dxb-route-news-pane"),
			body = text("div", "", "dxb-route-news-body");
		box.setAttribute("aria-label", "News and consultations");
		box.append(text("h3", "News & consultations"), body);
		if (!consultationData) {
			body.append(text("p", "Checking the TfL consultation hub…", "dxb-small"));
		} else if (consultationData.error) {
			body.append(
				text(
					"p",
					"The consultation hub is temporarily unavailable.",
					"dxb-small",
				),
			);
		} else if (!consultationData.items.length) {
			body.append(
				text(
					"p",
					"No matching route mentions were found in the current hub listings.",
					"dxb-small",
				),
			);
		} else {
			consultationData.items.forEach((item) => {
				const card = text("article", "", "dxb-news-item");
				card.append(
					text("span", item.status, "dxb-news-badge"),
					text("p", item.title),
					...(item.published && Number.isFinite(Date.parse(item.published))
						? [
								text(
									"small",
									"Published " +
										new Intl.DateTimeFormat("en-GB", {
											weekday: "long",
											day: "numeric",
											month: "long",
											year: "numeric",
											hour: "2-digit",
											minute: "2-digit",
											timeZone: "Europe/London",
											timeZoneName: "short",
										}).format(new Date(item.published)),
								),
						  ]
						: []),
					sourceLink("Read the proposal and check its status ↗", item.url),
				);
				body.append(card);
			});
		}
		if (consultationData?.stale) {
			body.append(
				text("p", "Showing a saved consultation update.", "dxb-small"),
			);
		}
		const sources = text("footer", "", "dxb-pane-sources"),
			line = text("p", "", "dxb-source");
		line.append(
			sourceLink(
				"TfL Have Your Say ↗",
				consultationData?.source ||
					"https://haveyoursay.tfl.gov.uk/hub-page/londons-buses-taxis-and-phvs",
			),
		);
		sources.append(line);
		box.append(sources);
		return box;
	}
	async function loadConsultations(route, token) {
		consultationController?.abort();
		consultationController = new AbortController();
		consultationData = null;
		const notice = $("#dxb-consultation-notice");
		notice.replaceChildren();
		try {
			const data = await request(
				"consultations/" + encodeURIComponent(route),
				consultationController.signal,
			);
			if (token !== sequence) return;
			consultationData = data;
			if (data.items.length) {
				const button = text(
					"button",
					`${data.items.length} related TfL consultation${
						data.items.length === 1 ? "" : "s"
					} · View in News ↗`,
				);
				button.type = "button";
				button.addEventListener("click", () => activateTab("news"));
				notice.append(button);
			}
		} catch (e) {
			if (token !== sequence || e.name === "AbortError") return;
			consultationData = { error: true };
		}
		const old = $("#panel-news .dxb-consultations");
		if (old) old.replaceWith(consultationCards());
		if (app) renderAppOverviewUpdates();
	}
	function displayWorkings(workings) {
		const key = (w) => w.destinations.trim().replace(/\s+/g, " ").toLowerCase();
		const main = new Set(
			workings.filter((w) => w.label === "Main service").map(key),
		);
		const night = new Set(
			workings.filter((w) => w.label === "Night service").map(key),
		);
		const combined = new Set([...main].filter((k) => night.has(k)));
		const seen = new Set();
		return workings.flatMap((w) => {
			const item =
				combined.has(key(w)) &&
				["Main service", "Night service"].includes(w.label)
					? { ...w, label: "Complete service · 24 hours" }
					: w;
			const identity = key(item) + "|" + item.label;
			if (seen.has(identity)) return [];
			seen.add(identity);
			return [item];
		});
	}
	function applyProfile(profile, token) {
		if (token !== sequence || !current) return;
		current.profile = profile;
		if (app) applyAppProfile(profile);
		setRouteTabAvailability(profile);
		if (arrivalRows.length) renderArrivals();
		const box = $("#dxb-route-facts");
		box.replaceChildren();
		const unavailable = profile.error;
		box.append(
			text(
				"p",
				`Operator · ${profile.operators?.join(" / ") || "Not confirmed"}${
					profile.garages?.length ? " – " + profile.garages.join(" / ") : ""
				}`,
				"dxb-overview-only dxb-operator-fact",
			),
			text(
				"p",
				`Vehicles · ${
					(deckType(profile.vehicle)
						? profile.vehicle + " (usually)"
						: profile.vehicle) || "Not confirmed"
				}`,
				"dxb-vehicle-fact",
			),
		);
		if (profile.frequency) {
			const frequency = text("div", "", "dxb-fact-pills dxb-overview-only");
			profile.frequency
				.split(" · ")
				.forEach((value) =>
					frequency.append(text("span", value, "dxb-fact-pill")),
				);
			frequency.setAttribute("aria-label", "Typical frequency");
			box.append(frequency);
		}
		if (profile.garages?.length || profile.frequency) {
			const sources = text("small", "", "dxb-fact-sources dxb-overview-only");
			if (profile.garages?.length)
				sources.append(
					sourceLink(
						"Garage allocations ↗",
						"http://www.londonbusroutes.net/garages.htm",
					),
				);
			if (profile.frequency)
				sources.append(
					sourceLink(
						"Typical frequencies ↗",
						"http://www.londonbusroutes.net/details.htm",
					),
				);
			box.append(sources);
		}
		if (profile.crossBoundary) {
			const badge = sourceLink(
				"Cross-Boundary Route ↗",
				profile.crossBoundarySource,
			);
			badge.className = "dxb-pattern-badge is-boundary";
			box.append(badge);
		}
		if (profile.record) {
			const badge = sourceLink("🏆 " + profile.record, profile.recordSource);
			badge.className = "dxb-pattern-badge is-record";
			badge.title = "Community route records · February 2026 snapshot";
			box.append(badge);
		}
		if (!current.archive && !app) {
			const live = text("p", "", "dxb-live-count dxb-fact-pill");
			const trackingRow = text("div", "", "dxb-tracking-row");
			trackingRow.append(live);
			box.append(trackingRow);
			let liveFailures = 0,
				refreshTimer = 0,
				countdownTimer = 0,
				nextRefreshAt = 0,
				retryLabel = null;
			const isLiveCurrent = () => token === sequence && live.isConnected;
			const clearCountdown = () => {
				clearInterval(countdownTimer);
				countdownTimer = 0;
				retryLabel = null;
			};
			const cleanupLive = () => {
				clearTimeout(refreshTimer);
				clearCountdown();
				document.removeEventListener("visibilitychange", updateRetryCountdown);
			};
			const showLiveStatus = (state, message) => {
				live.removeAttribute("aria-label");
				live.dataset.liveState = state;
				live.setAttribute("aria-busy", state === "fetching" ? "true" : "false");
				const spinner = text("span", "", "dxb-live-spinner"),
					status = text("span", message, "dxb-live-state");
				spinner.setAttribute("aria-hidden", "true");
				status.setAttribute("role", "status");
				status.setAttribute("aria-live", "polite");
				live.replaceChildren(spinner, status);
			};
			function updateRetryCountdown() {
				if (!isLiveCurrent()) {
					cleanupLive();
					return;
				}
				if (!retryLabel) return;
				const seconds = Math.max(
					0,
					Math.ceil((nextRefreshAt - Date.now()) / 1000),
				);
				retryLabel.textContent = document.hidden
					? "Retry resumes when this tab is active."
					: seconds > 0
					? `Retrying automatically in ${seconds}s.`
					: "Retrying automatically now…";
			}
			const scheduleLive = (delay, retrying = false) => {
				clearTimeout(refreshTimer);
				clearCountdown();
				nextRefreshAt = Date.now() + delay;
				// The display and the real retry share one deadline, including backoff.
				refreshTimer = setTimeout(refreshLive, delay);
				if (!retrying) return;
				if (live.dataset.liveState !== "retry") {
					showLiveStatus("retry", "Live bus count temporarily unavailable.");
				}
				live.querySelector(".dxb-live-retry")?.remove();
				retryLabel = text("span", "", "dxb-live-retry");
				// Keep the readable countdown from being announced every second.
				retryLabel.setAttribute("aria-live", "off");
				live.append(retryLabel);
				updateRetryCountdown();
				countdownTimer = setInterval(updateRetryCountdown, 1000);
			};
			function refreshLive() {
				if (!isLiveCurrent()) {
					cleanupLive();
					return;
				}
				if (document.hidden) {
					scheduleLive(30000, liveFailures > 0);
					return;
				}
				clearCountdown();
				if (liveFailures > 0 || !live.hasAttribute("aria-label")) {
					showLiveStatus(
						"fetching",
						liveFailures > 0
							? "Retrying live bus count…"
							: "Checking live tracking…",
					);
				} else {
					live.setAttribute("aria-busy", "true");
				}
				request("running/" + encodeURIComponent(current.name))
					.then((data) => {
						if (!isLiveCurrent()) {
							cleanupLive();
							return;
						}
						delete live.dataset.liveState;
						live.setAttribute("aria-busy", "false");
						live.setAttribute(
							"aria-label",
							data.count === 0
								? "No buses are tracking"
								: data.count === 1
								? "1 bus is tracking"
								: data.count + " buses are tracking",
						);
						const total = text(
								"strong",
								String(data.count),
								"dxb-tracking-number",
							),
							label = text(
								"span",
								data.count === 0
									? "NO BUSES ARE TRACKING"
									: data.count === 1
									? "BUS TRACKING"
									: "BUSES TRACKING",
								"dxb-tracking-label",
							);
						live.replaceChildren(total, label);
						live.append(
							text(
								"small",
								new Date(data.checked).toLocaleTimeString("en-GB", {
									hour: "2-digit",
									minute: "2-digit",
								}) + " · TFL PREDICTIONS",
								"dxb-tracking-source",
							),
						);
						trackingRow.querySelector(".dxb-tracking-breakdown")?.remove();
						trackingBreakdown(data, profile, trackingRow, token);
						liveFailures = 0;
						scheduleLive(60000);
					})
					.catch(() => {
						if (!isLiveCurrent()) {
							cleanupLive();
							return;
						}
						trackingRow.querySelector(".dxb-tracking-breakdown")?.remove();
						scheduleLive(Math.min(120000, 30000 * ++liveFailures), true);
					});
			}
			showLiveStatus("fetching", "Checking live tracking…");
			document.addEventListener("visibilitychange", updateRetryCountdown);
			refreshLive();
		}
		if (profile.source)
			box.append(
				sourceLink(`Route directory · ${profile.updated}`, profile.source),
			);
		if (profile.listingSource && current.archive)
			box.append(sourceLink("Route status source ↗", profile.listingSource));
		if (unavailable)
			box.append(text("small", "Route directory temporarily unavailable."));
		if (profile.circular || profile.serviceNotes?.length) {
			const patterns = text("div", "", "dxb-service-patterns");
			if (profile.circular)
				patterns.append(
					text("span", "↻ Circular route", "dxb-pattern-badge is-circular"),
				);
			if (profile.serviceNotes?.length) {
				patterns.append(
					text("span", "Limited service", "dxb-pattern-badge is-limited"),
				);
				profile.serviceNotes.forEach((note) =>
					patterns.append(text("p", note, "dxb-pattern-note")),
				);
			}
			if (profile.name === "SL6" && profile.serviceNotes?.length)
				patterns.append(
					text(
						"p",
						"Northbound AM · Southbound PM · Weekdays only",
						"dxb-pattern-note",
					),
				);
			box.append(patterns);
		}
		if (profile.badgeType === "former" && profile.history) {
			const h = profile.history,
				history = text("div", "", "dxb-route-history");
			const periods = dxBusHistoryPeriods(h);
			history.append(text("strong", periods.length > 1 && periods.every(period => period.start && period.end) ? "Operating periods" : h.tenure ? "In service · " + h.tenure : "Operating history"));
			dxBusAppendHistory(history, h);
			if (!periods.some(period => period.start))
				history.append(
					text(
						"p",
						"Full tenure not confirmed: the introduction date is not available in the linked source.",
						"dxb-muted",
					),
				);
			if (h.source) history.append(sourceLink("Route history ↗", h.source));
			box.append(history);
		}
		const type =
			profile.badgeType === "regular" && current.serviceType === "24hour"
				? "24hour"
				: profile.badgeType || current.serviceType || "regular";
		// Restore the canonical caption before adding profile details, even overnight.
		if (routePresentation?.canonicalName === String(current.name).toUpperCase()) $('#dxb-route-type').textContent = routePresentation.baseLabel;
		if (
			(profile.allDay || current.serviceType === "24hour") &&
			!$("#dxb-route-type").textContent.includes("24-hour")
		)
			$("#dxb-route-type").append(" · 24-hour service");
		const labels = {
			mobility: "Mobility route",
			former: "Former route",
			future: "Future route",
			temporary: "Temporary route",
			carnival: "Notting Hill Carnival special",
			shuttle: "Silvertown Tunnel cycle shuttle",
		};
		if (labels[type]) $("#dxb-route-type").textContent = labels[type];
		if (profile.listingNotes && current.archive)
			$("#dxb-route-description").textContent = profile.listingNotes;
		if (profile.workings?.length && !current.archive && !current.overnightShort) {
			const endpoints = $("#dxb-endpoints");
			endpoints.replaceChildren();
			const seen = new Set();
			displayWorkings(profile.workings).forEach((w) => {
				const key = w.destinations + "|" + w.label;
				if (seen.has(key)) return;
				seen.add(key);
				const row = text(
					"div",
					w.circular
						? w.destinations.split(" ↔ ")[0] + " circular"
						: w.oneWay
						? w.destinations.replace(" ↔ ", " → ")
						: w.destinations,
					"dxb-endpoint",
				);
				row.append(
					text(
						"span",
						w.label,
						"dxb-working-badge" +
							(w.label === "School variant" ? " is-school" : ""),
					),
				);
				endpoints.append(row);
			});
			(profile.workingNotes || []).forEach((note) => {
				const row = text("p", note, "dxb-small dxb-muted");
				if (/school/i.test(note))
					row.append(
						text("span", "School variant", "dxb-working-badge is-school"),
					);
				else if (/short working/i.test(note))
					row.append(text("span", "Short working", "dxb-working-badge"));
				endpoints.append(row);
			});
			const pairs = [...new Set(current.branches || [])];
			if (pairs.length > 1) {
				const detail = document.createElement("details");
				detail.className = "dxb-details";
				detail.append(text("summary", "TfL destination pairs"));
				pairs.forEach((pair) => detail.append(text("p", pair, "dxb-small")));
				endpoints.append(detail);
			}
		}
		setRoutePresentation(current, profile);
	}
	async function loadProfile(route, token) {
		profileController?.abort();
		profileController = new AbortController();
		$("#dxb-route-facts").replaceChildren(
			text("p", "Checking operator and vehicle details…"),
		);
		try {
			applyProfile(
				current.profile ||
					(await request(
						"profile/" + encodeURIComponent(route),
						profileController.signal,
					)),
				token,
			);
		} catch (e) {
			if (e.name !== "AbortError") applyProfile({ error: true }, token);
		}
	}
	async function loadNews() {
		newsController?.abort();
		newsController = new AbortController();
		const token = sequence,
			panel = app ? $("#dxbus-updates-content") : $("#panel-news"),
			grid = text("div", "", "dxb-route-news-grid"),
			changes = text("section", "", "dxb-route-news-pane");
		changes.setAttribute("aria-label", "Service changes");
		changes.append(
			text("h3", "Service changes"),
			text("p", "Checking route service changes…"),
		);
		// This pane remains independently replaceable as the consultation request completes.
		grid.append(changes, consultationCards());
		panel.replaceChildren(grid);
		try {
			const data = await request(
				"news/" + encodeURIComponent(current.name),
				newsController.signal,
			);
			if (token !== sequence) return;
			changes.replaceChildren(text("h3", "Service changes"));
			changes.append(
				text(
					"p",
					`${data.stale ? "Saved update · " : ""}Source updated ${
						data.updated
					}. Planned changes are provisional.`,
					"dxb-small dxb-muted",
				),
			);
			if (!data.items.length) {
				changes.append(
					text(
						"p",
						"No entries for this route are listed in the current source. This is not a live disruption report.",
					),
				);
			}
			data.items.forEach((item) => {
				const card = text("article", "", "dxb-news-item"),
					meta = text("div", "", "dxb-news-meta");
				meta.append(
					text("span", item.category, "dxb-news-badge"),
					text("small", dateLabel(item.date)),
				);
				card.append(
					meta,
					text("p", item.summary),
					sourceLink("Read the full update ↗", item.url),
				);
				changes.append(card);
			});
			const sources = text("footer", "", "dxb-pane-sources"),
				line = text("p", "", "dxb-source");
			line.append(sourceLink("London Bus Routes ↗", data.source));
			sources.append(
				text(
					"p",
					"Dates are shown as supplied by the source; times are not published for date-only entries.",
					"dxb-small dxb-muted",
				),
				line,
			);
			changes.append(sources);
		} catch (error) {
			if (error.name !== "AbortError" && token === sequence) {
				changes.replaceChildren(
					text("h3", "Service changes"),
					text(
						"p",
						"Service changes are temporarily unavailable. Please try the News tab again shortly.",
					),
				);
				const sources = text("footer", "", "dxb-pane-sources"),
					line = text("p", "", "dxb-source");
				line.append(
					sourceLink(
						"London Bus Routes ↗",
						"http://www.londonbusroutes.net/changes.htm",
					),
				);
				sources.append(line);
				changes.append(sources);
			}
		}
	}

	const hero = $(".dxb-hero-media"),
		baseHero = hero?.querySelector("img");
	const photoShade = text("div", "", "dxb-route-photo-shade");
	photoShade.setAttribute("aria-hidden", "true");
	hero?.append(photoShade);
	const routeLayers = [new Image(), new Image()];
	let activeLayer = 0,
		heroToken = 0,
		heroUrl = "";
	routeLayers.forEach((image) => {
		image.alt = "";
		image.className = "dxb-route-hero-image";
		hero?.append(image);
	});
	function setHero(photo) {
		if (app || !hero) return;
		const token = ++heroToken;
		if (!photo) {
			heroUrl = "";
			root.classList.remove("has-route-photo");
			routeLayers.forEach((image) => image.classList.remove("is-visible"));
			return;
		}
		if (heroUrl === (photo.full || photo.image)) {
			updateScene();
			return;
		}
		const preload = new Image();
		preload.onload = async () => {
			try {
				await preload.decode();
			} catch {}
			if (token !== heroToken) return;
			const next = 1 - activeLayer,
				layer = routeLayers[next];
			layer.classList.remove("is-visible");
			layer.src = preload.src;
			try {
				await layer.decode();
			} catch {}
			if (token !== heroToken) return;
			void layer.offsetWidth;
			requestAnimationFrame(() => {
				if (token !== heroToken) return;
				layer.classList.add("is-visible");
				routeLayers[activeLayer].classList.remove("is-visible");
				activeLayer = next;
				heroUrl = photo.full || photo.image;
				root.classList.add("has-route-photo");
				updateScene();
			});
		};
		preload.onerror = () => {
			if (token === heroToken) setHero(null);
		};
		preload.src = photo.full || photo.image;
	}
	function sizeHero() {
		if (!app && $("#routes")) root.style.setProperty("--hero-fade-height", $("#routes").offsetTop + "px");
	}
	if (!app && $(".dxb-hero") && window.ResizeObserver) new ResizeObserver(sizeHero).observe($(".dxb-hero"));
	window.addEventListener("resize", sizeHero);
	sizeHero();
	function updateScene() {
		if (app || !hero) return;
		const nav = $(".dxb-nav"),
			diary = $("#bus-diary");
		if (nav)
			nav.classList.toggle(
				"is-stuck",
				nav.getBoundingClientRect().top <=
					parseFloat(getComputedStyle(nav).top) + 1,
			);
		const pastDiary =
			diary && diary.getBoundingClientRect().top <= window.innerHeight * 0.5;
		root.classList.toggle("has-route-photo", Boolean(heroUrl) && !pastDiary);
		if (!root.classList.contains("has-route-photo")) return;
		const number = $("#dxb-route-number");
		root.style.setProperty(
			"--route-glow",
			getComputedStyle(number).backgroundColor,
		);
		if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
			hero.style.setProperty(
				"--parallax",
				Math.min(180, Math.max(0, -root.getBoundingClientRect().top) * 0.12) +
					"px",
			);
	}
	new MutationObserver(updateScene).observe($("#dxb-route-number"), {
		attributes: true,
		attributeFilter: ["data-service-type"],
	});
	window.addEventListener("scroll", () => requestAnimationFrame(updateScene), {
		passive: true,
	});
	window.addEventListener("resize", updateScene);
	updateScene();
	function related(route) {
		if (app) return;
		const photos = DXB.photos
			.map((p, i) => ({ ...p, index: i }))
			.filter((p) => p.route.toUpperCase() === route);
		const stories = DXB.journeys.filter((j) => j.route.toUpperCase() === route);
		const panel = $("#panel-photos");
		panel.replaceChildren();
		if (photos.length) {
			const grid = document.createElement("div");
			grid.className = "dxb-route-photos";
			photos.forEach((p) => {
				const button = document.createElement("button");
				button.type = "button";
				button.setAttribute("aria-label", `Open ${p.title}`);
				const img = new Image();
				img.src = p.thumbnail || p.image;
				img.dataset.photoMedium = p.image;
				img.dataset.noLazy = "1";
				img.loading = "lazy";
				img.decoding = "async";
				img.alt = p.alt;
				button.append(img);
				button.addEventListener("click", () => openPhoto(p.index));
				grid.append(button);
			});
			panel.append(grid);
		} else
			panel.append(
				text(
					"p",
					`No photographs of ${route} in the archive yet.`,
					"dxb-small dxb-muted",
				),
			);
		const storyPanel = $("#panel-stories");
		storyPanel.replaceChildren();
		if (stories.length)
			stories.forEach((j) => {
				const a = document.createElement("a");
				a.href = j.url;
				a.className = "dxb-route-story";
				a.append(
					text("span", `${j.route} · Journey notes ↗`),
					text("small", `${j.start} → ${j.end}`),
				);
				storyPanel.append(a);
			});
		else
			storyPanel.append(
				text(
					"p",
					`This route's story is still to come. Explore the diary below.`,
					"dxb-small dxb-muted",
				),
			);
		const photo = photos[0];
		setHero(photo);
		$("#dxb-route-photo").src = photo ? photo.image : initialPhoto.src;
		$("#dxb-route-photo").alt = photo ? photo.alt : initialPhoto.alt;
		$("#dxb-route-caption").textContent = photo
			? `${photo.title}${photo.date ? " · " + photo.date : ""}`
			: `From the wider archive · ${initialPhoto.caption}`;
	}
	async function search(value, direction = "inbound", preserveTab = false, transition = null) {
		const initialDashboard = app && sequence === 0 && !transition;
		clearTimeout(debounce);
		controller?.abort();
		stopArrivals();
		if (app) stopAppPolling();
		const token = ++sequence,
			route = value.trim().toUpperCase().replace(/\s+/g, "");
		++heroToken;
		$("#dxb-route-state").hidden = true;
		if (!initialDashboard) result.hidden = true;
		current = null;
		setRouteTabAvailability();
		$("#dxb-arrivals").replaceChildren(
			text("p", "Choose a stop for live arrival predictions.", "dxb-small"),
		);
		$("#dxb-updated").textContent = "";
		$$("[data-route]").forEach((b) =>
			b.setAttribute("aria-pressed", String(b.dataset.route === route)),
		);
		if (!route) {
			setHero(null);
			announce("Choose a route to explore the London bus network.");
			return;
		}
		if (!/^[A-Z0-9]{1,6}$/.test(route)) {
			setHero(null);
			announce("Enter a route number such as 8, N8 or H32.", true);
			return;
		}
		controller = new AbortController();
		announce(`Finding route ${route}…`);
        if (app && !transition && !initialDashboard) showAppRouteFeedback("loading", route);
		$("#routes").setAttribute("aria-busy", "true");
		try {
			const data = transition?.data || await request(
				`route/${encodeURIComponent(route)}?direction=${direction}`,
				controller.signal,
			);
			if (token !== sequence) return;
			if (transition) commitAppRoute(transition);
			current = data;
			delete root.dataset.directionCount;
			$$(".is-single-direction").forEach((select) => select.classList.remove("is-single-direction"));
			setRouteTabAvailability(data.profile);
			input.value = route;
			remember(route);
			arrivalRows = [];
			const directionSelect = $("#dxb-direction");
			directionSelect.replaceChildren(
				new Option("Loading destination…", data.direction),
			);
			if (!data.archive)
				request("directions/" + encodeURIComponent(route), controller.signal)
					.then((labels) => {
						if (token !== sequence) return;
						directionSelect.replaceChildren();
						Object.entries(labels).forEach(([key, label]) =>
							directionSelect.add(
								new Option(label.replace(/^Towards\s+/i, "to "), key),
							),
						);
						directionSelect.value = data.direction;
						directionSelect.disabled = directionSelect.options.length < 2;
						if (app && $('#dxbus-overview-direction')) { $('#dxbus-overview-direction').replaceChildren(...Array.from(directionSelect.options).map((option) => new Option(option.text, option.value))); $('#dxbus-overview-direction').value = data.direction; $('#dxbus-overview-direction').disabled = directionSelect.disabled; }
						dxBusApplyDirections(root, labels, data);
					})
					.catch(() => {
						if (token === sequence) {
							directionSelect.replaceChildren(
								new Option(
									"to " + (data.stops?.at(-1)?.name || "destination"),
									data.direction,
								),
							);
							directionSelect.disabled = true;
						}
					});
			input.dataset.spacing = routeSpacing(data.name);
			const serviceType =
				data.serviceType ||
				(/^N\d+$/.test(route)
					? "night"
					: /^6\d{2}$/.test(route) && route !== "607"
					? "school"
					: "regular");
			const descriptions = {
				eastlondon: [
					"East London Transit",
					"Connecting communities across east London.",
				],
				superloop: ["Superloop", "Express connections across London."],
				bakerloop: ["Bakerloop", "A connection across south London."],
				night: ["Night bus", "Explore the route after dark."],
				"24hour": ["24-hour bus", "Discover the route, day and night."],
				school: ["School bus", "A route for the school-day journey."],
				regular: ["London bus route", "Another way to see the city."],
			};
			// EL1 keeps the East London Transit identity alongside its all-day service.
			const description =
				route === "EL1"
					? [
							"East London Transit · 24-hour service",
							"Connecting east London, day and night.",
					  ]
					: descriptions[serviceType] || [
							"London bus route",
							"Route directory information.",
					  ];
			$("#dxb-route-type").textContent = data.id === "10" && !data.archive ? "Live route" : description[0];
			$("#dxb-route-description").textContent = description[1];
			setRoutePresentation(data, data.profile || {});
			const stops = data.stops || [];
			const endpoints = $("#dxb-endpoints");
			endpoints.replaceChildren();
			const branches = [...new Set(data.branches?.filter(Boolean) || [])];
			const routeTitle = app && $('[data-dxbus-route-title]');
			if (routeTitle) {
				routeTitle.textContent = (data.overnightShort ? dxBusOvernight102Title : routeTitle.dataset.dxbusRouteTitle) || branches[0] ||
					(stops.length ? `${stops[0].name} ↔ ${stops.at(-1).name}` : `Route ${data.name}`);
			}
			if (!branches.length)
				branches.push(
					stops.length
						? `${stops[0].name} → ${stops[stops.length - 1].name}`
						: "Stop information is not available for this direction.",
				);
			branches.forEach((branch) =>
				endpoints.append(text("div", branch, "dxb-endpoint")),
			);
			$("#dxb-route-detail").textContent = data.archive
				? "Current TfL stop information is not available for this route identifier. See the directory source for its status."
				: `${stops.length} stops returned for the ${data.direction} direction. Select Stops & arrivals to choose a stop.`;
			$("#dxb-direction").value = data.direction;
			$(".dxb-selects").hidden = Boolean(data.archive);
			if (data.archive)
				$("#dxb-arrivals").replaceChildren(
					text(
						"p",
						"Live arrivals are unavailable for this route identifier. See Overview for its listed status.",
						"dxb-small",
					),
				);
			const select = $("#dxb-stop");
			select.replaceChildren(new Option("Choose a stop", ""));
			stops.forEach((s) => select.add(new Option(s.name, s.id)));
			consultationData = null;
			$("#dxb-consultation-notice").replaceChildren();
			loadProfile(route, token);
			loadConsultations(route, token);
			related(route);
			result.hidden = false;
			if (app) {
				renderOverviewStopList();
				const savedStop = new URL(location.href).searchParams.get('stop');
				if (savedStop && [...select.options].some((option) => option.value === savedStop)) select.value = savedStop;
				activateTab(preserveTab ? tab : requestedTab(), 'replace');
				loadAppOverviewUpdates(route, token); startAppPolling();
			} else activateTab(preserveTab ? tab : "overview");
			announce(
				`Route ${route} · ${
					data.archive
						? data.profile
							? "route directory information"
							: "from the personal archive"
						: "information from TfL"
				}`,
			);
			const url = new URL(location.href);
			if (!app) { url.searchParams.set("route", route); history.replaceState(null, "", url); }
		} catch (error) {
			if (error.name !== "AbortError" && token === sequence) {
				setHero(null);
				announce(error.message, true);
				result.hidden = true;
				const state = $("#dxb-route-state");
				state.replaceChildren(
					text(
						"h3",
						error.code === "route_not_found"
							? "Route Not Found"
							: "Route Temporarily Unavailable",
					),
					text("p", error.message),
				);
				state.hidden = false;
			}
		} finally {
			if (token === sequence) { $("#routes").removeAttribute("aria-busy"); if (app) showAppRouteFeedback(""); }
		}
	}
	$("#dxb-search").addEventListener("submit", (event) => {
		if (app) return;
		event.preventDefault();
		search(input.value);
	});
	input.addEventListener("input", () => {
		if (app) return;
		input.dataset.serviceType = "regular";
		clearTimeout(debounce);
		controller?.abort();
		stopArrivals();
		++sequence;
		current = null;
		result.hidden = true;
		$("#routes").removeAttribute("aria-busy");
		announce(
			input.value.trim()
				? "Searching…"
				: "Choose a route to explore the London bus network.",
		);
		debounce = setTimeout(() => search(input.value), 350);
	});

	$("#dxb-direction").addEventListener("change", (event) => {
		if (app) changeAppDirection(event.target.value);
		else if (current) search(current.name, event.target.value, true);
	});
	$("#dxb-stop").addEventListener("change", () => {
		failures = 0;
		arrivalRows = [];
		stopArrivals();
		$("#dxb-arrivals").replaceChildren(
			text("p", "Choose a stop for live arrival predictions.", "dxb-small"),
		);
		$("#dxb-updated").textContent = "";
		if (app && current) history.replaceState({ dxbus: true }, "", appURL());
		if ($("#dxb-stop").value) refreshArrivals();
	});
	async function showScheduledArrival(route, stop, signal) {
		const host = $("#dxb-arrivals"),
			box = text("div", "", "dxb-schedule-state");
		box.append(
			text("strong", "No live arrivals currently showing"),
			text("p", "Checking the published timetable…"),
		);
		host.replaceChildren(box);
		try {
			const data = await request(
				`timetable/${encodeURIComponent(route)}/${encodeURIComponent(stop)}`,
				signal,
			);
			if (
				!box.isConnected ||
				current?.id !== route ||
				$("#dxb-stop").value !== stop
			)
				return;
			box.replaceChildren(text("span", "TIMETABLE", "dxb-schedule-label"));
			if (data.available) {
				box.append(
					text(
						"strong",
						data.ended
							? "Last scheduled departure has passed"
							: "Next scheduled bus",
					),
				);
				if (data.ended)
					box.append(
						text(
							"p",
							`The last bus was timetabled here at ${data.last} today.`,
						),
					);
				box.append(
					text(
						"p",
						(() => {
							const departure = new Date(data.next);
							const day = new Intl.DateTimeFormat("en-CA", {
								timeZone: "Europe/London",
								year: "numeric",
								month: "2-digit",
								day: "2-digit",
							});
							const sameDay = day.format(departure) === day.format(new Date());
							return new Intl.DateTimeFormat("en-GB", {
								timeZone: "Europe/London",
								hour: "2-digit",
								minute: "2-digit",
								...(sameDay
									? {}
									: { weekday: "long", day: "numeric", month: "long" }),
							}).format(departure);
						})(),
						"dxb-schedule-time",
					),
				);
				box.append(
					text(
						"small",
						"Timetabled, not a live prediction. Actual running and special services may differ.",
					),
				);
			} else {
				box.append(
					text("strong", "No live predictions available"),
					text(
						"p",
						"The next scheduled bus could not be confirmed. This does not necessarily mean service has finished.",
					),
				);
			}
			if (data.source) box.append(sourceLink("View timetable ↗", data.source));
		} catch (e) {
			if (e.name !== "AbortError" && box.isConnected)
				box.replaceChildren(
					text("strong", "No live predictions available"),
					text(
						"p",
						"The timetable is temporarily unavailable. Please check again shortly.",
					),
				);
		}
	}
	function arrivalRetryState(delay) {
		const deadline = Date.now() + delay,
			box = text("div", "", "dxb-arrival-retry");
		const icon = text("span", "↻", "dxb-retry-icon");
		icon.setAttribute("aria-hidden", "true");
		const body = text("div", "", "dxb-retry-body");
		body.append(
			text(
				"strong",
				"Arrival predictions temporarily unavailable",
				"dxb-retry-title",
			),
			text("p", "We’ll try again automatically.", "dxb-retry-description"),
		);
		const countdown = text("span", "", "dxb-retry-countdown");
		countdown.setAttribute("role", "timer");
		countdown.setAttribute("aria-live", "off");
		const track = text("div", "", "dxb-retry-track"),
			fill = text("span", "", "dxb-retry-fill");
		track.setAttribute("aria-hidden", "true");
		track.append(fill);
		body.append(countdown, track);
		box.append(icon, body);
		$("#dxb-arrivals").replaceChildren(box);
		function tick() {
			if (!box.isConnected) {
				clearInterval(retryTicker);
				return;
			}
			const remaining = Math.max(0, deadline - Date.now());
			countdown.textContent = remaining
				? "Retrying in " + Math.ceil(remaining / 1000) + "s"
				: "Retrying now…";
			fill.style.width = 100 * (1 - remaining / delay) + "%";
		}
		tick();
		retryTicker = setInterval(tick, 250);
	}
	async function refreshArrivals() {
		stopArrivals();
		if (
			!current ||
			tab !== "arrivals" ||
			document.hidden ||
			!$("#dxb-stop").value
		)
			return;
		const route = current.id,
			stop = $("#dxb-stop").value;
		arrivalsController = new AbortController();
		$("#dxb-updated").textContent = "Updating arrival predictions…";
		const retry = $(".dxb-arrival-retry");
		if (retry) {
			retry.classList.add("is-fetching");
			retry.querySelector(".dxb-retry-title").textContent =
				"Fetching arrival predictions";
			retry.querySelector(".dxb-retry-description").textContent =
				"Connecting to TfL…";
			retry.querySelector(".dxb-retry-countdown").textContent = "Retrying now…";
		}
		try {
			const data = await request(
				`arrivals/${encodeURIComponent(route)}/${encodeURIComponent(stop)}`,
				arrivalsController.signal,
			);
			if (current?.id !== route || $("#dxb-stop").value !== stop) return;
			arrivalRows = data.arrivals.filter(
				(a) =>
					Number.isFinite(Date.parse(a.expected)) &&
					Date.parse(a.expected) >= Date.now() - 15000,
			);
			renderArrivals();
			if (!arrivalRows.length)
				showScheduledArrival(route, stop, arrivalsController.signal);
			$("#dxb-updated").textContent = `Updated ${new Date().toLocaleTimeString(
				"en-GB",
				{ hour: "2-digit", minute: "2-digit", second: "2-digit" },
			)} · TfL predictions · refreshes every 30 seconds`;
			failures = 0;
		} catch (error) {
			if (error.name === "AbortError") return;
			if (
				current?.id !== route ||
				tab !== "arrivals" ||
				$("#dxb-stop").value !== stop
			)
				return;
			$("#dxb-updated").textContent = "";
			failures++;
		}
		if (
			current?.id === route &&
			tab === "arrivals" &&
			$("#dxb-stop").value === stop
		) {
			const delay = Math.min(120000, 30000 * (failures + 1));
			if (failures) arrivalRetryState(delay);
			timer = setTimeout(refreshArrivals, delay);
		}
	}
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) stopArrivals();
		else if (tab === "arrivals") refreshArrivals();
	});
	// The unified route-sharing dialog owns this control.
	// The app owns one route-wide refresh loop. View changes never create another.
	let appPollTimer = 0,
		appPollTicker = 0,
		appPollController = null,
		appPollSequence = 0,
		appPollFailures = 0,
		appNextRefresh = 0,
		latestRoutePositions = null,
		latestRunning = null,
		appDirections = {},
		appRouteSequences = [],
		appFleet = { single: [], double: [], unknown: [] },
		appMapMode = 'map',
		appExplorerMode = 'map',
		appOverviewNews = null;
	const appMaps = new Map();
	const routeViews = { overview: 'overview', tracking: 'arrivals', explorer: 'line', pinned: 'pinned', gallery: 'photos', stories: 'stories', updates: 'news', discussion: 'discussion' };
	const viewNames = Object.fromEntries(Object.entries(routeViews).map(([view, name]) => [name, view]));
	const canonicalTab = (name) => routeViews[name] || (viewNames[name] ? name : 'overview');
	const requestedTab = () => { const url = new URL(location.href); const hash = url.hash.replace(/^#(?:panel-|tab-)?/, ''); return canonicalTab(url.searchParams.get('view') || url.searchParams.get('tab') || (viewNames[hash] || routeViews[hash] ? hash : 'overview')); };
	function appURL(name = tab) {
		const url = new URL(location.href);
		url.searchParams.delete('route');
		if (name === 'overview') url.searchParams.delete('view');
		else url.searchParams.set('view', viewNames[name] || 'overview');
		if (current?.direction && current.direction !== 'inbound') url.searchParams.set('direction', current.direction);
		else url.searchParams.delete('direction');
		if (name === 'arrivals' && $('#dxb-stop')?.value) url.searchParams.set('stop', $('#dxb-stop').value);
		else url.searchParams.delete('stop');
		return url;
	}
	// Keep the application instance and its single polling loop. Fetch the canonical
	// document as well as live route data so archive content and fallback links agree.
	let appNavigationController = null, appNavigationSequence = 0;
	function showAppRouteFeedback(state, route = '', message = '') {
        if (!app) return;
        document.getElementById('dxbus-route-feedback')?.remove();
        if (!state) return;
        const box = text('section', '', 'dxbus-route-feedback'); box.id = 'dxbus-route-feedback'; box.dataset.state = state;
        box.setAttribute('role', state === 'loading' ? 'status' : 'alert');
        box.setAttribute('aria-live', state === 'loading' ? 'polite' : 'assertive');
        const art = text('div', '', 'dxbus-route-feedback__art'); art.setAttribute('aria-hidden', 'true');
        art.innerHTML = doubleDeckerArtwork();
        const copy = text('div', '', 'dxbus-route-feedback__copy');
        copy.append(text('span', route ? 'ROUTE ' + route : 'LONDON BUSES', 'dxbus-route-feedback__route'));
        copy.append(text('h2', state === 'loading' ? 'Your next route is arriving…' : state === 'notfound' ? 'That route could not be found.' : 'This route is taking a little longer.'));
        copy.append(text('p', message || (state === 'loading' ? 'Finding the route, photographs and published details.' : 'Check the route number or try again shortly.')));
        if (state !== 'loading') {
            const actions = text('div', '', 'dxbus-route-feedback__actions');
            const dismiss = text('button', 'Return to route search', 'dxbus-button'); dismiss.type = 'button';
            dismiss.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>');
            dismiss.addEventListener('click', () => { box.remove(); const routeSearch = $('[data-dxbus-switch]'); if (routeSearch) routeSearch.click(); else { input.focus(); input.select(); } });
            actions.append(dismiss); copy.append(actions);
        }
        box.append(art, copy); document.body.append(box);
    }
    function cancelAppRouteRequest() {
		appNavigationSequence++;
		appNavigationController?.abort(); appNavigationController = null;
		root.removeAttribute('aria-busy');
        showAppRouteFeedback('');
	}
	function commitAppRoute(transition) {
		const { page, config, url, historyMode } = transition;
		// These slots have no direct event bindings. Photo links use delegated clicks.
		for (const selector of ['#dxbus-overview-photos', '#dxbus-overview-stories', '#dxb-gallery', '#panel-stories']) {
			const target = $(selector), incoming = page.querySelector(selector);
			if (target && incoming) target.replaceChildren(...[...incoming.childNodes].map((node) => document.importNode(node, true)));
		}
		const hero = $('.dxbus-hero'), nextHero = page.querySelector('.dxbus-hero');
		hero?.querySelector('.dxbus-hero__image')?.remove();
		if (nextHero?.querySelector('.dxbus-hero__image')) hero?.prepend(document.importNode(nextHero.querySelector('.dxbus-hero__image'), true));
		hero?.classList.toggle('has-image', nextHero?.classList.contains('has-image') || false);
		const title = hero?.querySelector('[data-dxbus-route-title]');
		const nextTitle = nextHero?.querySelector('[data-dxbus-route-title]');
		if (title && nextTitle) title.dataset.dxbusRouteTitle = nextTitle.dataset.dxbusRouteTitle || '';
		for (const selector of ['.dxbus-route-identity .dxbus-eyebrow', '[data-dxbus-route-label]', '[data-dxbus-breadcrumb]', '#dxbus-route-summary', '[data-dxbus-operator]', '[data-dxbus-allocation]']) {
			const target = $(selector), incoming = page.querySelector(selector);
			if (target && incoming) target.textContent = incoming.textContent;
		}
		// Retain established handlers while refreshing every route-specific href.
		const incomingLinks = [...page.querySelectorAll('[data-dxbus-nav]')];
		$$('[data-dxbus-nav]').forEach((link) => {
			const incoming = incomingLinks.find((node) => node.id ? node.id === link.id : !link.id && node.dataset.dxbusNav === link.dataset.dxbusNav);
			if (incoming) link.href = incoming.href;
		});
		const quickLinks = [...page.querySelectorAll('.dxbus-quick-links a')];
		$$('.dxbus-quick-links a').forEach((link, index) => { if (quickLinks[index]) link.href = quickLinks[index].href; });
		const empty = $('#dxb-gallery-empty'), incomingEmpty = page.querySelector('#dxb-gallery-empty');
		if (empty && incomingEmpty) empty.hidden = incomingEmpty.hidden;
		$('#dxb-photo-search').value = '';
		$('#dxb-comments').replaceChildren(text('p', 'Approved comments will appear here.', 'dxbus-empty'));
		$('#dxb-comment-form').reset(); $('#dxb-comment-status').textContent = '';
		$('#dxb-comment-form button').disabled = false;
		$('#dxbus-updates-content')?.replaceChildren();
		$$('dialog[open]').forEach((dialog) => dialog.close());
		root.dataset.route = config.route;
		root.dataset.routeAllDay = page.querySelector('.dxbus-app').dataset.routeAllDay || 'false';
		Object.assign(DXB, config); document.title = page.title;
		appMaps.forEach(({ map }) => map.remove()); appMaps.clear();
		latestRoutePositions = null; latestRunning = null; appDirections = {}; appRouteSequences = [];
		appFleet = { single: [], double: [], unknown: [] }; appOverviewNews = null;
		$$('[data-dxbus-stat]').forEach((node) => { node.textContent = '…'; });
		$('#dxbus-overview-arrivals')?.replaceChildren(text('p', 'Checking TfL arrival predictions…', 'dxbus-empty'));
		$('#dxbus-overview-service')?.replaceChildren(text('p', 'Checking current TfL service status…', 'dxbus-empty'));
		if (historyMode !== 'none') history[historyMode === 'replace' ? 'replaceState' : 'pushState']({ dxbus: true }, '', url);
	}
	async function navigateAppRoute(value, options = {}) {
		const route = String(value || '').trim().toUpperCase();
		if (!/^[A-Z0-9]{1,6}$/.test(route)) throw new Error('Enter a route number such as 112, N118 or 18.');
		if (route === String(current?.name || '').toUpperCase()) return true;
		cancelAppRouteRequest();
		const token = appNavigationSequence, navController = new AbortController(); appNavigationController = navController;
        const mapScroll=tab==='pinned' || (tab==='line' && appExplorerMode==='map') || (tab==='overview' && appMapMode==='map');
        const retainedScroll={x:window.scrollX,y:window.scrollY};
		const url = options.url ? new URL(options.url) : appURL();
		if (!options.url) {
			url.pathname = new URL(encodeURIComponent(route.toLowerCase()) + '/', DXB.dashboardBase).pathname;
			url.hash = ''; url.searchParams.delete('stop');
		}
		const direction = url.searchParams.get('direction') === 'outbound' ? 'outbound' : 'inbound';
		root.setAttribute('aria-busy', 'true');
        showAppRouteFeedback('loading', route);
		try {
			const [response, data] = await Promise.all([
				fetch(url.href, { credentials: 'same-origin', signal: navController.signal, headers: { 'X-Requested-With': 'XMLHttpRequest' } }),
				request(`route/${encodeURIComponent(route)}?direction=${direction}`, navController.signal),
			]);
			const html = await response.text();
			if (token !== appNavigationSequence) return false;
			const page = new DOMParser().parseFromString(html, 'text/html');
			const encoded = [...page.scripts].map((script) => script.textContent.match(/\bvar\s+DXB\s*=\s*(\{[^\n]+\});/)).find(Boolean);
			const config = encoded ? JSON.parse(encoded[1]) : null;
			if (!response.ok || !config || config.error || String(config.route).toUpperCase() !== route || !page.querySelector('.dxbus-app')) throw new Error(config?.error || 'This route could not be loaded. Please try again.');
			// No scripts from the fetched document are executed or inserted.
			page.querySelectorAll('script').forEach((script) => script.remove());
			await search(route, direction, true, { page, config, data, url, historyMode: options.historyMode || 'push' });
			if (token === appNavigationSequence && root.classList.contains('is-menu-open')) $('[data-dxbus-menu]')?.click();
			if(token===appNavigationSequence && mapScroll){window.scrollTo({left:retainedScroll.x,top:retainedScroll.y,behavior:'instant'});requestAnimationFrame(()=>{if(token===appNavigationSequence)window.scrollTo({left:retainedScroll.x,top:retainedScroll.y,behavior:'instant'});});}
			if(token===appNavigationSequence && !mapScroll) {
				const pane=root.querySelector('.dxbus-main');const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
				if(pane?.scrollHeight>pane?.clientHeight && /auto|scroll/.test(getComputedStyle(pane).overflowY))pane.scrollTo({top:0,behavior});else window.scrollTo({top:0,behavior});
			}
			return token === appNavigationSequence;
		} catch (error) {
			if (error.name === 'AbortError' || token !== appNavigationSequence) return false;
            showAppRouteFeedback(error.code === 'route_not_found' ? 'notfound' : 'error', route, error.message);
			throw error;
		} finally { if (token === appNavigationSequence) { appNavigationController = null; root.removeAttribute('aria-busy'); } }
	}
	if (app) { root.dxNavigateRoute = navigateAppRoute; root.dxCancelRouteRequest = cancelAppRouteRequest; }
	function changeAppDirection(direction) {
		if (!current || !['inbound', 'outbound'].includes(direction) || direction === current.direction) return;
		const route = current.name, url = appURL();
		if (direction === 'inbound') url.searchParams.delete('direction');
		else url.searchParams.set('direction', direction);
		url.searchParams.delete('stop');
		history.pushState({ dxbus: true }, '', url);
		search(route, direction, true);
	}
	function updatePinnedCount() {
		$$('[data-dxbus-pinned-count],[data-dxbus-pin-count]').forEach((node) => { node.textContent = String(marked.length); node.hidden = !marked.length; });
	}
	function setAppStat(name, value, state = '') {
		const node = $(`[data-dxbus-stat="${name}"]`);
		if (node) {
            node.textContent = value; node.dataset.state = state;
            const card = node.closest('.dxbus-stat');
            card?.classList.toggle('is-classifying', state === 'loading');
            card?.classList.toggle('is-empty', ['single','double'].includes(name) && value === '0' && !state);
        }
	}
	function setAppStatus(message, state = '') {
		const nodes = new Set([$('#dxbus-refresh-status'), $('[data-dxbus-stat-status]'), $('[data-dxbus-stat-note=total]')]);
		nodes.forEach((node) => { if (node) { node.textContent = message; node.dataset.state = state; } });
	}
	function stopAppPolling() {
		appPollSequence++;
		clearTimeout(appPollTimer); clearInterval(appPollTicker);
		appPollTimer = 0; appPollTicker = 0;
		appPollController?.abort(); appPollController = null;
	}
	function renderRefreshDeadline() {
		if (!app || !current || current.archive) return;
		const seconds = Math.max(0, Math.ceil((appNextRefresh - Date.now()) / 1000));
		setAppStat('refresh', document.hidden ? 'Paused' : seconds ? `${seconds}s` : '…');
		const note = $('[data-dxbus-stat-note=refresh]'); if (note) note.textContent = appPollFailures ? 'Retry countdown' : 'Next prediction refresh';
	}
	function scheduleAppPoll(delay) {
		clearTimeout(appPollTimer); clearInterval(appPollTicker);
		appNextRefresh = Date.now() + delay;
		renderRefreshDeadline();
		appPollTicker = setInterval(renderRefreshDeadline, 1000);
		appPollTimer = setTimeout(refreshAppFeed, delay);
	}
	function getVehicle(reg) {
		reg = String(reg || '').replace(/\s/g, '').toUpperCase();
		if (!vehicleCache.has(reg)) vehicleCache.set(reg, request('vehicle/' + encodeURIComponent(reg)).catch((error) => { vehicleCache.delete(reg); throw error; }));
		return vehicleCache.get(reg);
	}
	function openAppVehicle(reg, context = {}) {
		openFleet('vehicle', [{ ...context, registration: reg }], context.route || current?.name, true);
	}
	function openAppAllVehicles() {
		if (!current || current.archive) return;
		if (!latestRunning) { announce('Live vehicle information is not available yet. Please try again shortly.', true); return; }
		const ids = [...new Set((latestRunning.vehicles || []).map(dxBusRegistration).filter((reg) => /^[A-Z0-9]{3,12}$/.test(reg)))];
		openFleet('all', ids.map((registration) => ({ registration })), current.name, true);
	}
	function syncAppPins() {
		dxBusSyncMapPins(appMaps, marked);
		$$('[data-pin-registration]').forEach((button) => {
			const reg = button.dataset.pinRegistration, pinned = marked.includes(reg);
			setPinLabel(button, (pinned ? 'Pinned ' : 'Pin ') + formatRegistration(reg));
			button.setAttribute('aria-pressed', String(pinned));
		});
	}
	async function updateAppVehicleStats(running, token, poll) {
		const ids = [...new Set(running.vehicles || [])];
		appFleet = { single: [], double: [], unknown: [] };
		setAppStat('total', String(running.count));
		setAppStat('single', ids.length ? '…' : '0', ids.length ? 'loading' : '');
		setAppStat('double', ids.length ? '…' : '0', ids.length ? 'loading' : '');
		let index = 0;
		const nextFleet = { single: [], double: [], unknown: [] };
		await Promise.all(Array.from({ length: Math.min(4, ids.length) }, async () => {
			while (index < ids.length && token === sequence && poll === appPollSequence) {
				const reg = ids[index++], vehicle = await getVehicle(reg).catch(() => ({ registration: reg, found: false }));
				const type = vehicle.found && !vehicle.withdrawn ? deckType(vehicle.type) : null;
				nextFleet[type || 'unknown'].push({ ...vehicle, registration: reg });
			}
		}));
		if (token !== sequence || poll !== appPollSequence) return;
		appFleet = nextFleet;
		setAppStat('single', String(nextFleet.single.length), nextFleet.unknown.length ? 'unconfirmed' : '');
		setAppStat('double', String(nextFleet.double.length), nextFleet.unknown.length ? 'unconfirmed' : '');
		const note = $('[data-dxbus-classification-note]') || $('[data-dxbus-stat-note=single]');
		if (note) note.textContent = nextFleet.unknown.length ? `${nextFleet.unknown.length} type${nextFleet.unknown.length === 1 ? '' : 's'} unconfirmed` : 'Confirmed vehicle types';
		const doubleNote = $('[data-dxbus-stat-note=double]'); if (doubleNote) doubleNote.textContent = 'Fleet source · bustimes.org';
	}
	function selectAppStop(stopId, direction = current?.direction) {
		if (!current || current.archive) return;
		const selectStop = () => {
			const select = $('#dxb-stop');
			if (![...select.options].some((option) => option.value === stopId)) return;
			select.value = stopId; failures = 0; arrivalRows = [];
			activateTab('arrivals');
			select.focus();
		};
		if (direction && direction !== current.direction) {
			search(current.name, direction, true).then(selectStop);
		} else selectStop();
	}
	function renderOverviewArrivals() {
		const host = $('#dxbus-overview-arrivals');
		if (!host) return;
		host.replaceChildren();
		const vehicles = (latestRoutePositions?.vehicles || []).filter((bus) => Date.parse(bus.expected) > Date.now() - 15000).slice(0, 5);
		if (!vehicles.length) { host.append(text('p', latestRoutePositions ? 'No upcoming predictions are currently available for this route.' : 'Live arrival predictions are temporarily unavailable.', 'dxbus-widget-empty')); return; }
		vehicles.forEach((bus) => {
			const row = text('article', '', 'dxbus-arrival-mini');
			const stop = text('button', bus.stop || 'Predicted stop', 'dxbus-stop-select'); stop.type = 'button'; stop.addEventListener('click', () => selectAppStop(bus.stopId, bus.direction));
			const minutes = Math.max(0, Math.ceil((Date.parse(bus.expected) - Date.now()) / 60000));
			row.append(stop, text('strong', minutes < 1 ? 'Due' : `${minutes} min`), text('small', `Towards ${bus.destination || 'destination not supplied'}`));
			const vehicle = text('button', formatRegistration(bus.registration), 'dxbus-vehicle-select'); vehicle.type = 'button'; vehicle.addEventListener('click', () => openAppVehicle(bus.registration, bus)); row.append(vehicle);
			host.append(row);
		});
	}
	function renderServiceStatus(data, failed = false) {
		const host = $('#dxbus-overview-service');
		if (!host) return;
		host.replaceChildren();
		const rows = data?.statuses || [];
		if (failed || !rows.length) host.append(text('p', failed ? 'TfL service status is temporarily unavailable.' : 'TfL has not supplied a service status for this route.', 'dxbus-widget-empty'));
		rows.forEach((row) => {
			const card = text('div', '', 'dxbus-service-state' + (Number(row.severity) === 10 ? ' is-good' : ' is-notice'));
			card.append(text('strong', row.description || 'Service notice'));
			if (row.reason) { const notice = text('details', '', 'dxbus-service-notice'); notice.append(text('summary', 'Read service notice'), text('p', row.reason)); card.append(notice); }
			host.append(card);
		});
		const link = sourceLink('Check TfL service information ↗', data?.source || 'https://tfl.gov.uk/bus/status/'); link.className = 'dxbus-source-note'; host.append(link);
	}
	function renderOverviewStopList(stops = current?.stops || []) {
		const host = $('#dxbus-overview-stop-list');
		if (!host) return;
		host.replaceChildren();
		const list = text('ol', '', 'dxbus-stop-list');
		stops.forEach((stop, index) => {
			const item = text('li', '', 'dxbus-stop-row');
			const button = text('button', stop.name, 'dxbus-stop-select'); button.type = 'button'; button.addEventListener('click', () => selectAppStop(stop.id));
			item.append(text('small', String(index + 1).padStart(2, '0')), button);
			const buses = latestRoutePositions?.vehicles.filter(bus => bus.stopId === stop.id) || [];
			buses.forEach(bus => {
				const vehicle = text('button', formatRegistration(bus.registration), 'dxbus-vehicle-select');
				vehicle.type = 'button';
				vehicle.addEventListener('click', () => openAppVehicle(bus.registration, bus));
				item.append(vehicle);
			});
			list.append(item);
		});
		host.append(list);
		if (!stops.length) host.append(text('p', 'Published stops are unavailable for this route.', 'dxbus-widget-empty'));
		host.hidden = appMapMode !== 'list';
	}
	let leafletReady;
	function ensureRouteMap() {
		if (window.L) return Promise.resolve(window.L);
		return leafletReady ||= new Promise((resolve, reject) => {
			const existing = document.querySelector('script[src*="leaflet@1.9.4"]');
			const script = existing || document.createElement('script');
			const timeout = setTimeout(() => reject(new Error('The map library could not be loaded.')), 15000);
			script.addEventListener('load', () => { clearTimeout(timeout); window.L ? resolve(window.L) : reject(new Error('The map library is unavailable.')); }, { once: true });
			script.addEventListener('error', () => { clearTimeout(timeout); reject(new Error('The map library could not be loaded.')); }, { once: true });
			if (!existing) {
				if (!document.querySelector('link[href*="leaflet@1.9.4"]')) { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.append(css); }
				script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; document.head.append(script);
			}
		}).catch((error) => { leafletReady = null; throw error; });
	}
	function addMapFullscreen(L, map, host) {
		if (host.dataset.fullscreenControl) return;
		host.dataset.fullscreenControl = 'true';
		let fallback, placeholder;
		const control = L.control({position:'topright'});
		const expanded = () => document.fullscreenElement === host || !!fallback?.open;
		const resized = () => requestAnimationFrame(() => { map.invalidateSize({pan:false}); if (map === pinnedMap) fitPinnedRoutes(); });
		control.onAdd = () => {
			const button = L.DomUtil.create('button','dxbus-map-fullscreen'); button.type = 'button';
			button.setAttribute('aria-controls',host.id);
			const label = text('span','Full Screen');
			const icon = text('span','','dxbus-map-fullscreen-icon'); icon.setAttribute('aria-hidden','true');
			icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/></svg>';
			button.append(label,icon);
			const sync = () => { const open = expanded(); label.textContent = open ? 'Exit Full Screen' : 'Full Screen'; button.setAttribute('aria-expanded',String(open)); button.setAttribute('aria-label',open?'Exit full screen map':'Open full screen map'); resized(); };
			L.DomEvent.disableClickPropagation(button); L.DomEvent.disableScrollPropagation(button);
			const openFallback = () => {
				placeholder = document.createComment('map position'); host.before(placeholder);
				fallback = text('dialog','','dxbus-map-fullscreen-dialog'); fallback.setAttribute('aria-label','Full screen bus map');
				root.append(fallback); fallback.append(host);
				fallback.addEventListener('close',()=>{ placeholder.replaceWith(host); fallback.remove(); fallback=null; sync(); button.focus({preventScroll:true}); },{once:true});
				fallback.showModal(); sync();
			};
			button.addEventListener('click',async()=>{
				if(fallback?.open){fallback.close();return;}
				if(document.fullscreenElement===host){await document.exitFullscreen();return;}
				if(host.requestFullscreen){try{await host.requestFullscreen();}catch{openFallback();}}
				else openFallback();
			});
			document.addEventListener('fullscreenchange',sync); sync();
			return button;
		};
		control.addTo(map);
	}
	function busRoutePaths(data) {
		const paths=(data.paths||[]).filter(path=>Array.isArray(path)&&path.length>1&&path.every(point=>Array.isArray(point)&&point.length>=2&&point.every(Number.isFinite)));
		if(paths.length)return paths;
		const points=(data.stops||[]).filter(stop=>stop.lat!=null&&stop.lon!=null&&Number.isFinite(+stop.lat)&&Number.isFinite(+stop.lon)).map(stop=>[+stop.lat,+stop.lon]);
		if(points.length<3)return [points];
		// Round only the corners of the stop-to-stop fallback; never invent a road path.
		const rounded=[points[0]];
		for(let i=1;i<points.length-1;i++){
			const a=points[i-1],b=points[i],c=points[i+1];
			const start=b.map((value,j)=>value+(a[j]-value)*.12),end=b.map((value,j)=>value+(c[j]-value)*.12);
			for(let step=0;step<=6;step++){const t=step/6;rounded.push(b.map((value,j)=>(1-t)*(1-t)*start[j]+2*(1-t)*t*value+t*t*end[j]));}
		}
		return [[...rounded,points.at(-1)]];
	}
	function spaceBusMarkers(map, markers) {
		const layout=()=>{
			const placed=[];
			markers.forEach(({marker,anchor,paths=[]})=>{
				const origin=map.latLngToLayerPoint(anchor);
				let nearest=null;
				for(const path of paths){
					const points=path.map(point=>map.latLngToLayerPoint(point));let distance=0;
					for(let i=1;i<points.length;i++){
						const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
						if(!length)continue;
						const t=Math.max(0,Math.min(1,((origin.x-a.x)*dx+(origin.y-a.y)*dy)/(length*length)));
						const point=a.add([dx*t,dy*t]),error=origin.distanceTo(point);
						if(!nearest||error<nearest.error)nearest={points,error,along:distance+t*length};
						distance+=length;
					}
				}
				let point=origin;
				if(nearest){
					const segments=[];let total=0;
					for(let i=1;i<nearest.points.length;i++){const a=nearest.points[i-1],b=nearest.points[i],length=a.distanceTo(b);if(length){segments.push({a,b,start:total,length});total+=length;}}
					const at=distance=>{distance=Math.max(0,Math.min(total,distance));const segment=segments.find(row=>distance<=row.start+row.length)||segments.at(-1);const t=(distance-segment.start)/segment.length;return segment.a.add([(segment.b.x-segment.a.x)*t,(segment.b.y-segment.a.y)*t]);};
					let best=Infinity;
					// Keep the marker on its own direction's path while separating nearby icons along it.
					for(const offset of [0,36,-36,72,-72,108,-108,144,-144,180,-180,216,-216]){
						const candidate=at(nearest.along+offset);
						const overlap=placed.reduce((sum,other)=>sum+Math.max(0,64-Math.abs(other.x-candidate.x))*Math.max(0,36-Math.abs(other.y-candidate.y)),0);
						const score=overlap*1000+Math.abs(offset);
						if(score<best){best=score;point=candidate;}
						if(!overlap)break;
					}
				}
				placed.push(point);marker.setLatLng(map.layerPointToLatLng(point));
			});
		};
		map.off('zoomend',map._dxBusLayout);map._dxBusLayout=layout;map.on('zoomend',layout);layout();
	}
	function addRouteBusMarker(L, layer, position, bus, stop, showRoute = false) {
		const marker = L.marker(position, { icon: L.divIcon({ className: 'dxbus-map-bus' + (marked.includes(dxBusRegistration(bus.registration)) ? ' is-pinned' : ''), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5" y="3" width="14" height="17" rx="3"/><path d="M5 10h14M8 20v2m8-2v2M8 15h1m6 0h1"/></svg>', iconSize: [28, 28], iconAnchor: [14, 14] }), title: `${formatRegistration(bus.registration)} · next predicted stop ${stop.name}, not GPS`, keyboard: true }).addTo(layer);
		if (showRoute && bus.route) {
			const label = text('span', bus.route, 'dxbus-map-marker-route');
			label.setAttribute('aria-hidden', 'true');
			marker.getElement()?.append(label);
		}
		const tip = text('div', '', 'dxbus-map-bus-tooltip__body');
                const model = text('span', 'Checking make and model…');
                const pinnedBadge = text('span', 'PINNED', 'dxbus-map-pinned-badge');
                pinnedBadge.hidden = !marked.includes(dxBusRegistration(bus.registration));
                if(document.body.classList.contains('dx-app-premium')){
                 const identity=text('div','','dxbus-tip-identity');identity.append(text('span','VEHICLE','dxbus-tip-label'),text('strong',formatRegistration(bus.registration)),model);
                 const routeRow=text('div','','dxbus-tip-route'),routeId=String(bus.route||current.name||current.id).toUpperCase(),tile=text('b','','dxbus-tip-route-tile');
                 dxBusPaintDirectoryTile(tile,routeId);tile.dataset.routeLength=String(routeId.length);tile.dataset.routePrefix=routeId.match(/^(SL|BL|EL)/)?.[1]||'';tile.dataset.night=String(/^N\d/i.test(routeId));
                 const destination=text('div');destination.append(text('span','ROUTE','dxbus-tip-label'),text('span',bus.destination||'Destination not reported','dxbus-tip-destination'));routeRow.append(tile,destination);
                 const predicted=text('div','','dxbus-tip-stop');predicted.append(text('span','NEXT PREDICTED STOP','dxbus-tip-label'),text('span',stop.name,'dxbus-tip-stop-name'),text('small','Estimated from predictions · not live GPS'));
                 tip.append(pinnedBadge,identity,routeRow,predicted);
                }else {tip.append(pinnedBadge, text('strong', formatRegistration(bus.registration)), model, text('span', 'Route ' + (bus.route || current.name) + (bus.destination ? ' · ' + bus.destination : '')), text('small', 'Next predicted stop: ' + stop.name + ' · not GPS'));}
                dxBusAnimateMapTooltip(marker);
                marker.bindTooltip(tip, { className: 'dxbus-map-bus-tooltip', direction: 'top', opacity: 1 });

                getVehicle(bus.registration).then(vehicle => {
                    if (!layer.hasLayer(marker)) return;
                    model.textContent = vehicle.model || 'Make and model unconfirmed';
                    marker.getElement()?.setAttribute('aria-label', formatRegistration(bus.registration) + ' · ' + model.textContent + ' · next predicted stop ' + stop.name);
                }).catch(() => { model.textContent = 'Make and model unavailable'; });
                marker.on('click', () => openAppVehicle(bus.registration, bus));
		return { marker, anchor: position, registration: bus.registration, badge: pinnedBadge };
	}
	async function renderRouteMap(host, routeData = current, positions = latestRoutePositions) {
		if (!host || !routeData || host.hidden) return;
		const token = sequence;
		try {
			let directions = appRouteSequences.filter(row => row.stops?.length && (!row.id || row.id === current?.id));
			if(!directions.length){
				const fetched=await Promise.allSettled(['inbound','outbound'].map(direction=>direction===routeData.direction?Promise.resolve(routeData):request(`route/${encodeURIComponent(current.id)}?direction=${direction}`)));
				if(token!==sequence || !host.isConnected)return;
				directions=fetched.flatMap(result=>result.status==='fulfilled' && result.value?.stops?.length?[result.value]:[]);
				appRouteSequences=directions;
			}
			const validStop=stop=>stop.lat!=null && stop.lon!=null && Number.isFinite(Number(stop.lat)) && Number.isFinite(Number(stop.lon));
			const stops=directions.flatMap(row=>row.stops||[]).filter(validStop);
			if(!stops.length){if(!appMaps.has(host))host.replaceChildren(text('p','Geographic stop coordinates are unavailable. Use the ordered stop list.','dxbus-widget-empty'));return;}
			const L = await ensureRouteMap();
			if (token !== sequence || !host.isConnected) return;
			let state = appMaps.get(host);
			if (!state) {
				host.replaceChildren();host.classList.add('dxbus-map--osm');
				const map = L.map(host, { scrollWheelZoom: false, zoomControl: true });
				addMapFullscreen(L,map,host);
				dxMapTiles(L, 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' }).addTo(map);
				const badgeControl=L.control({position:'topleft'});let routeBadge;
				badgeControl.onAdd=()=>{const box=L.DomUtil.create('div','dxbus-map-route-control');routeBadge=document.createElement('span');box.hidden=host.id!=='dxbus-explorer-map';routeBadge.className='dxbus-route-badge dxbus-map-route-badge';box.append(routeBadge);L.DomEvent.disableClickPropagation(box);return box;};badgeControl.addTo(map);
				state = { map, routeBadge, stops: L.layerGroup().addTo(map), buses: L.layerGroup().addTo(map), identity: '' }; appMaps.set(host, state);
                if(host.id==='dxbus-explorer-map'){
                 state.fitRoute=()=>{
                  if(!state.routeBounds||!host.isConnected||document.body.dataset.dxpScreen!=='explorer')return;
                  const box=host.getBoundingClientRect(),toolbar=document.querySelector('.dxbus-explorer-toolbar'),nav=document.querySelector('.dxp-route-context'),notes=document.querySelector('.dxbus-stat-notes');
                  let left=32,top=Math.max(32,(notes?.getBoundingClientRect().bottom||nav?.getBoundingClientRect().bottom||box.top)-box.top+24),bottom=42;
                  if(innerWidth>600)left=Math.max(32,(toolbar?.getBoundingClientRect().right||0)-box.left+32);
                  else bottom=Math.max(42,box.bottom-(toolbar?.getBoundingClientRect().top||box.bottom)+24);
                  if(box.height-top-bottom<100)bottom=Math.max(32,box.height-top-120);
                  state.map.invalidateSize({pan:false});state.map.fitBounds(state.routeBounds,{paddingTopLeft:[Math.min(left,box.width-150),top],paddingBottomRight:[48,bottom],maxZoom:13,animate:!matchMedia('(prefers-reduced-motion: reduce)').matches,duration:.6});
                 };
                 let fitting;const refit=()=>{clearTimeout(fitting);fitting=setTimeout(state.fitRoute,180);};
                 window.addEventListener('resize',refit);
                 document.addEventListener('click',event=>{if(event.target.closest('.dxp-route-sheet-controls,[data-dxbus-explorer-mode],[data-dxbus-nav]'))setTimeout(refit,520);});
                }
			}
			const heroBadge=root.querySelector('#dxb-route-number');
			if(heroBadge){state.routeBadge.replaceChildren(...[...heroBadge.childNodes].map(node=>node.cloneNode(true)));state.routeBadge.dataset.serviceType=heroBadge.dataset.serviceType||root.dataset.serviceType;}else dxBusPaintDirectoryTile(state.routeBadge,current.name||current.id);
			state.routeBadge.setAttribute('aria-label','Route '+(current.name||current.id));
			const identity = current.id+':'+routeData.direction+':'+directions.map(row=>row.direction+':'+row.stops.map(stop=>stop.id).join(',')).join('|');
			const color = getComputedStyle(root).getPropertyValue('--dxbus-route').trim() || (/^N/i.test(current?.name || '') ? '#c6e8f5' : '#e52d36');
			if (state.identity !== identity) {
				state.stops.clearLayers();
				directions.forEach((route,index)=>{
					const routeStops=route.stops.filter(validStop),points=routeStops.map(stop=>[+stop.lat,+stop.lon]);
					const night=/^N/i.test(route.name || current?.name || '') || root.dataset.serviceType==='night';
					const directionColor=night?(route.direction==='outbound'?'#71b9db':'#c6e8f5'):(route.direction==='outbound'?'#ff8992':'#ed2939');
					busRoutePaths(route).forEach(path=>{if(path.length>1){const line=L.polyline(path,{color:directionColor,weight:4,opacity:.95,lineCap:'round',lineJoin:'round',smoothFactor:.4,className:'dxbus-route-direction-line'}).addTo(state.stops).bindTooltip(route.direction==='outbound'?'Outbound':'Inbound',{className:'dxbus-stop-tooltip',opacity:1});dxBusAnimateMapTooltip(line);}});
					routeStops.forEach((stop,i)=>{
						const marker=L.circleMarker([+stop.lat,+stop.lon],{radius:i===0||i===routeStops.length-1?6:3,color:directionColor,weight:2,fillColor:'#101212',fillOpacity:1}).addTo(state.stops);
						if(host.id==='dxbus-explorer-map'&&route.direction===routeData.direction&&(i===0||i===routeStops.length-1)){
                         const label=text('span',(i===0?'Start · ':'End · ')+stop.name);
                         marker.bindTooltip(label,{permanent:true,direction:i===0?'top':'bottom',className:'dxbus-route-endpoint',opacity:1,offset:[0,i===0?-8:8]});
                        }
                        const popup=text('div','','dxbus-map-popup');popup.append(text('strong',stop.name));
						const button=text('button','View live arrivals','dxbus-stop-select');button.type='button';button.addEventListener('click',()=>selectAppStop(stop.id,route.direction));popup.append(button);marker.bindPopup(popup);
					});
				});
				state.routeBounds=L.latLngBounds(stops.map(stop=>[+stop.lat,+stop.lon]));if(state.fitRoute)requestAnimationFrame(()=>state.fitRoute());else state.map.fitBounds(state.routeBounds,{padding:[28,28],maxZoom:13});state.identity=identity;
			}
			state.buses.clearLayers();state.pinMarkers=[];
			const plotted=new Set();
			(positions?.vehicles || []).forEach(bus=>{
				if(plotted.has(bus.registration) || Date.parse(bus.expected)<Date.now()-15000)return;
				const route=directions.find(row=>row.direction===bus.direction && row.stops.some(stop=>stop.id===bus.stopId)) || directions.find(row=>row.stops.some(stop=>stop.id===bus.stopId));
				const stop=route?.stops.find(stop=>stop.id===bus.stopId);
				if(!stop || !validStop(stop))return;
				plotted.add(bus.registration);
				const entry=addRouteBusMarker(L,state.buses,[+stop.lat,+stop.lon],bus,stop);entry.paths=busRoutePaths(route);state.pinMarkers.push(entry);
			});
			spaceBusMarkers(state.map,state.pinMarkers);
			host.dataset.plottedBuses=String(plotted.size);host.dataset.routeDirections=String(directions.length);
			requestAnimationFrame(()=>state.map.invalidateSize());
		} catch { if (!appMaps.has(host)) host.replaceChildren(text('p', 'The map is temporarily unavailable. The stop list and live arrivals remain available.', 'dxbus-widget-empty')); }
	}
	function applyAppMapMode(kind, mode) {
		const overview = kind === 'overview';
		if (overview) appMapMode = mode; else appExplorerMode = mode;
		const map = $(overview ? '#dxbus-overview-map' : '#dxbus-explorer-map');
		const list = $(overview ? '#dxbus-overview-stop-list' : '#dxb-line-stops');
		if (map) map.hidden = mode !== 'map'; if (list) list.hidden = mode !== 'list';
		$$(`[data-dxbus-${kind}-mode]`).forEach((button) => button.setAttribute('aria-pressed', String(button.dataset[overview ? 'dxbusOverviewMode' : 'dxbusExplorerMode'] === mode)));
		if (mode === 'map') renderRouteMap(map, overview ? current : appRouteSequences.find((row) => row.direction === $('#dxb-line-direction')?.value) || current);
	}
	async function refreshAppFeed() {
		if (!app || !current || current.archive || document.hidden) return;
		clearTimeout(appPollTimer); clearInterval(appPollTicker);
		appPollController?.abort(); appPollController = new AbortController();
		const poll = ++appPollSequence, token = sequence, route = current.id;
		setAppStat('refresh', '…'); setAppStatus('Updating TfL predictions…', 'loading');
		const signal = appPollController.signal;
		const id = encodeURIComponent(route);
		// Both vehicle endpoints use the same upstream arrivals cache. Warm it
		// with positions first so the count request cannot collide with its lock.
		const positionsRequest = request('line-positions/' + id, signal).then(positions => {
			if (poll !== appPollSequence || token !== sequence || current?.id !== route) return positions;
			latestRoutePositions = positions;
			renderOverviewArrivals();
			renderOverviewStopList();
			renderRouteMap($('#dxbus-overview-map'));
			if (tab === 'line') loadLine();
			return positions;
		});
		const feeds = await Promise.allSettled([
			positionsRequest.catch(() => {}).then(() => {
				if (signal.aborted) return;
				return request('running/' + id, signal);
			}),
			positionsRequest,
			request('status/' + id, signal),
		]);
		if (poll !== appPollSequence || token !== sequence || current?.id !== route) return;
		const [running, positions, service] = feeds;
		let failures = 0;
		if (running.status === 'fulfilled') {
			latestRunning = running.value;
			updateAppVehicleStats(running.value, token, poll);
		} else {
			failures++;
			if (!latestRunning) { ['total', 'single', 'double'].forEach((name) => setAppStat(name, '—', 'error')); }
			else { ['total', 'single', 'double'].forEach((name) => { const node = $(`[data-dxbus-stat="${name}"]`); if (node) node.dataset.state = 'stale'; }); }
		}
		if (positions.status === 'rejected') {
			failures++;
			if (!latestRoutePositions) renderOverviewArrivals();
		}
		renderServiceStatus(service.status === 'fulfilled' ? service.value : null, service.status === 'rejected');
		const stamp = latestRoutePositions?.asOf || latestRunning?.asOf;
		const checked = latestRunning?.checked || latestRoutePositions?.checked || latestRoutePositions?.retrieved;
		const date = new Date(stamp || checked || '');
		const timeLabel = Number.isFinite(date.getTime()) ? date.toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
		setAppStatus(failures ? `Live data temporarily unavailable.${timeLabel ? ` Last successful check ${timeLabel}.` : ''} Retrying automatically.` : `${timeLabel ? (stamp ? 'Predictions as of ' : 'Checked ') + timeLabel + ' · ' : ''}TfL predictions`, failures ? 'error' : 'ready');
		const caption = $('#dxbus-overview-arrivals-note');
		if (caption) caption.textContent = positions.status === 'rejected' && latestRoutePositions ? 'Saved predictions from the last successful refresh; arrival times may have changed.' : 'Next predicted stop for each vehicle · not a GPS position';
		appPollFailures = failures ? appPollFailures + 1 : 0;
		scheduleAppPoll(failures ? Math.min(120000, 2000 * 2 ** Math.min(appPollFailures - 1, 6)) : 30000);
	}
	function startAppPolling() {
		stopAppPolling(); latestRoutePositions = null; latestRunning = null; appPollFailures = 0;
		if (!app) return;
		const withdrawn = current?.profile?.listingType === 'former' || current?.profile?.badgeType === 'former';
		root.querySelectorAll('.dxbus-stats, .dxbus-stat-notes').forEach(panel => { panel.hidden = withdrawn; });
		if (current?.liveFeedPending) {
			['total', 'single', 'double', 'refresh'].forEach(name => setAppStat(name, '—'));
			setAppStatus('Route is in service. TfL predictions are currently unavailable.');
			return;
		}
		if (current?.archive) { ['total', 'single', 'double', 'refresh'].forEach((name) => setAppStat(name, '—')); setAppStatus('Live predictions are unavailable for this archived route.'); renderOverviewArrivals(); renderServiceStatus(null); return; }
		['total', 'single', 'double'].forEach((name) => setAppStat(name, '…', 'loading'));
		refreshAppFeed();
	}
	function renderAppOverviewUpdates() {
		const host = $('#dxbus-overview-updates'); if (!host) return;
		host.replaceChildren();
		if (!appOverviewNews && !consultationData) { host.append(text('p', 'Checking route update sources…', 'dxbus-widget-empty')); return; }
		(appOverviewNews?.items || []).slice(0, 1).forEach((item) => {
			const article = text('article', '', 'dxbus-update-card'); article.append(text('span', item.category || 'Service change', 'dxb-news-badge'));
			if (item.date) article.append(text('small', dateLabel(item.date)));
			article.append(text('p', item.summary), sourceLink('Read the source update ↗', item.url)); host.append(article);
		});
		(consultationData?.items || []).slice(0, 1).forEach((item) => {
			const article = text('article', '', 'dxbus-update-card'); article.append(text('span', item.status || 'TfL consultation', 'dxb-news-badge'), text('h3', item.title));
			if (item.published && Number.isFinite(Date.parse(item.published))) article.append(text('small', 'Published ' + new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(item.published))));
			article.append(sourceLink('Read the proposal and status ↗', item.url)); host.append(article);
		});
		if (!appOverviewNews?.items?.length && !consultationData?.items?.length) host.append(text('p', appOverviewNews?.error || consultationData?.error ? 'Some update sources are temporarily unavailable. Open Updates to retry or visit the original sources.' : 'No matching service changes or consultations are listed in the current sources.', 'dxbus-widget-empty'));
		if (appOverviewNews?.stale || consultationData?.stale) host.append(text('small', 'Includes a saved source update.', 'dxbus-source-note'));
		if (appOverviewNews?.updated) host.append(text('small', 'Service-change source updated ' + appOverviewNews.updated + '. Planned changes remain provisional.', 'dxbus-source-note'));
	}
	async function loadAppOverviewUpdates(route, token) {
		const host = $('#dxbus-overview-updates'); if (!host) return;
		appOverviewNews = null; renderAppOverviewUpdates();
		try {
			const data = await request('news/' + encodeURIComponent(route)); if (token !== sequence) return;
			appOverviewNews = data;
		} catch { if (token !== sequence) return; appOverviewNews = { error: true }; }
		renderAppOverviewUpdates();
	}
	function renderAppRouteTrivia(profile) {
        if (!app) return;
        let host = $('#dxbus-route-trivia');
        if (!host) { host = text('div', '', 'dxbus-route-trivia'); host.id = 'dxbus-route-trivia'; $('.dxbus-meta')?.after(host); }
        host.replaceChildren();
        const addBadge = (label, source) => { const badge = source ? sourceLink(label, source) : text('span', label); badge.className = 'dxbus-trivia-badge'; host.append(badge); };
        if (profile.crossBoundary) addBadge('Cross-boundary route ↗', profile.crossBoundarySource);
        if (profile.record) addBadge('🏆 ' + profile.record + ' ↗', profile.recordSource);
        if (profile.previousServices?.length) {
            const archive = text('details', '', 'dxbus-previous-services');
            archive.append(text('summary', 'Previous services using this number'));
            profile.previousServices.forEach(service => {
                const entry = text('div', '', 'dxbus-previous-service');
                entry.append(text('strong', service.endpoints));
                const dates = text('p', '', 'dxbus-route-tenure');
                dxBusAppendHistory(dates, service.history);
                entry.append(dates);
                if (service.notes) entry.append(text('p', service.notes));
                if (service.history.source) entry.append(sourceLink('Read route history ↗', service.history.source));
                archive.append(entry);
            });
            host.append(archive);
        }
        if (profile.badgeType === 'former') {
            const h = profile.history || {};
            const tenure = text('p', '', 'dxbus-route-tenure');
            dxBusAppendHistory(tenure, h);
            if (h.source) tenure.append(sourceLink('Route history ↗', h.source));
            host.append(tenure);
        }
    }
    function applyAppProfile(profile) {
        renderAppRouteTrivia(profile);
        dxBusServiceWarning($('.dxbus-hero'), profile);
		const operator = $('[data-dxbus-operator]'), allocation = $('[data-dxbus-allocation]'), summary = $('#dxbus-route-summary');
		if (operator) {
			const operators = profile.operators?.length ? profile.operators.join(' / ') : 'Operator not confirmed';
			const garages = Array.isArray(profile.garages) ? profile.garages.filter(Boolean) : [];
			const address = garages.includes('Greenford (G)') ? 'Bus depot, Greenford Road, Greenford UB6 9AP' : '';
			operator.toggleAttribute('tabindex', Boolean(address));
			if (address) { operator.tabIndex = 0; operator.dataset.garageAddress = address; }
			else delete operator.dataset.garageAddress;
			operator.textContent = operators + (garages.length ? ` · ${garages.length === 1 ? 'Garage' : 'Garages'}: ${garages.join(' / ')}` : '');
		}
		if (allocation && $('#dxb-route-number')?.textContent === 'Y316') allocation.textContent = 'Double deckers (usually)';
		else if (allocation) allocation.textContent = profile.vehicle ? profile.vehicle + (deckType(profile.vehicle) ? ' (usually)' : '') : 'Vehicle allocation not confirmed';
		if (summary && !summary.textContent.trim()) summary.textContent = profile.listingNotes || `Route ${current?.name || ''} connects ${current?.branches?.[0] || 'the published stops below'}.${profile.operators?.length ? ` Operated by ${profile.operators.join(' / ')}.` : ''}`;
	}
	function initAppControls() {
		if (!app) return;
		root.dataset.appReady = 'true'; updatePinnedCount();
		$$('.dxbus-card--map .dxbus-small').forEach((note) => { note.textContent = 'Lines follow published route paths where available, with an approximate fallback. Vehicle markers show the next predicted stop, not live GPS.'; });
		const explorerNote = $('#panel-line .dxbus-view__head p:last-child'); if (explorerNote) explorerNote.textContent = 'Explore published stops in either direction. Map lines follow published route paths where available, with an approximate fallback. Vehicle markers show the next predicted stop, not live GPS.';
		if ($('#dxbus-overview-arrivals') && !$('#dxbus-overview-arrivals-note')) { const note = text('p', 'Next predicted stop for each vehicle · not a GPS position', 'dxbus-source-note'); note.id = 'dxbus-overview-arrivals-note'; $('#dxbus-overview-arrivals').after(note); }
		['total','single','double'].forEach((type) => { const card = $('.dxbus-stat--' + type); if (!card) return; card.setAttribute('role', 'button'); card.tabIndex = 0; card.setAttribute('aria-label', type === 'total' ? 'View all buses tracking on this route' : 'View confirmed ' + type + '-decker vehicles'); card.addEventListener('click', () => type === 'total' ? openAppAllVehicles() : openFleet(type, appFleet[type], current?.name)); card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); card.click(); } }); });
		window.addEventListener('storage', (event) => {
			if (event.key !== null && event.key !== 'dxb-marked-vehicles') return;
			marked = readSaved('dxb-marked-vehicles');
			renderMarked(); syncAppPins();
			if ($('#dxb-arrivals') && !$('#panel-arrivals').hidden) renderArrivals();
		});
		$$('[data-dxbus-go]').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); activateTab(canonicalTab(link.dataset.dxbusGo)); }));
		$$('[data-dxbus-overview-mode]').forEach((button) => button.addEventListener('click', () => applyAppMapMode('overview', button.dataset.dxbusOverviewMode)));
		$$('[data-dxbus-explorer-mode]').forEach((button) => button.addEventListener('click', () => applyAppMapMode('explorer', button.dataset.dxbusExplorerMode)));
		$$('[data-dxbus-stat-card]').forEach((button) => button.addEventListener('click', () => { const type = button.dataset.dxbusStatCard; if (['single', 'double', 'unknown'].includes(type)) openFleet(type, appFleet[type], current?.name); }));
		$('#dxbus-overview-direction')?.addEventListener('change', (event) => changeAppDirection(event.target.value));
		let menuFocus = null;
		const sidebar = $('.dxbus-sidebar'), toggle = $('[data-dxbus-menu]');
		const focusRouteInput = () => {
			input.focus({ preventScroll: true });
			if (document.activeElement === input) input.select();
		};
		const closeMenu = (restore = true) => {
			root.classList.remove('is-menu-open'); document.body.classList.remove('dxbus-menu-open'); toggle?.setAttribute('aria-expanded', 'false'); $$('[data-dxbus-close]').forEach((node) => { node.hidden = true; });
			if (restore) menuFocus?.focus();
		};
		const openMenu = (focusTarget) => {
			menuFocus = document.activeElement; $$('[data-dxbus-close]').forEach((node) => { node.hidden = false; }); root.classList.add('is-menu-open'); document.body.classList.add('dxbus-menu-open'); toggle?.setAttribute('aria-expanded', 'true');
			const focusMenu = () => {
				if (!root.classList.contains('is-menu-open') || !sidebar || sidebar.contains(document.activeElement)) return;
				if (focusTarget === input) focusRouteInput();
				else sidebar.querySelector('input,button,a')?.focus();
			};
			requestAnimationFrame(focusMenu);
			// Retry after the drawer reveal for browsers that defer focus during visibility transitions.
			setTimeout(focusMenu, 350);
		};
		$$('[data-dxbus-switch]').forEach(button=>button.addEventListener('click',()=>{if(matchMedia('(max-width:991.98px)').matches)openMenu(input);else focusRouteInput();}));
		toggle?.addEventListener('click', () => {
			if (root.classList.contains('is-menu-open')) closeMenu();
			else openMenu();
		});
		$$('[data-dxbus-close-menu],[data-dxbus-scrim],[data-dxbus-close]').forEach((button) => button.addEventListener('click', () => closeMenu()));
		root.addEventListener('keydown', (event) => {
			if (!root.classList.contains('is-menu-open')) return;
			if (event.key === 'Escape') { event.preventDefault(); closeMenu(); }
			if (event.key === 'Tab' && sidebar) {
				const focusable = [...sidebar.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex="0"]')].filter((node) => !node.hidden && node.getClientRects().length);
				const first = focusable[0], last = focusable.at(-1);
				if (!sidebar.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first)?.focus(); }
				else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
				else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
			}
		});
		const closeMenuAndScroll = () => {
			const wasOpen = root.classList.contains('is-menu-open');
			closeMenu(false);
			if (wasOpen && matchMedia('(max-width: 991.98px)').matches) {
				requestAnimationFrame(() => $(`#panel-${tab}`)?.scrollIntoView({
					block: 'start',
					behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
				}));
			}
		};
		$$('[data-tab]').forEach(link => link.addEventListener('click', closeMenuAndScroll));
		$$('[data-dxbus-nav]:not([data-tab])').forEach(link => link.addEventListener('click', event => {
			event.preventDefault();
			activateTab(canonicalTab(link.dataset.dxbusNav));
			closeMenuAndScroll();
		}));
		window.addEventListener('popstate', () => {
			const pathRoute = decodeURIComponent(location.pathname.replace(/\/+$/, '').split('/').at(-1)).toUpperCase();
			if (/^[A-Z0-9]{1,6}$/.test(pathRoute) && pathRoute !== String(current?.name || root.dataset.route).toUpperCase()) {
				const previousTab = tab; tab = requestedTab();
				navigateAppRoute(pathRoute, { url: location.href, historyMode: 'none' }).catch((error) => {
					tab = previousTab;
					const restored = appURL(previousTab);
					restored.pathname = new URL(encodeURIComponent(root.dataset.route.toLowerCase()) + '/', DXB.dashboardBase).pathname;
					history.replaceState({ dxbus: true }, '', restored); announce(error.message, true);
				}); return;
			}
			cancelAppRouteRequest();
			const direction = new URL(location.href).searchParams.get('direction') || 'inbound';
			if (current && direction !== current.direction) { tab = requestedTab(); search(current.name, direction, true); return; }
			activateTab(requestedTab(), 'none');
			const stop = new URL(location.href).searchParams.get('stop');
			if (tab === 'arrivals' && stop && [...$('#dxb-stop').options].some((option) => option.value === stop)) { $('#dxb-stop').value = stop; refreshArrivals(); }
		});
		document.addEventListener('visibilitychange', () => { if (document.hidden) stopAppPolling(); else if (current && !current.archive) refreshAppFeed(); });
		window.addEventListener('pagehide', () => { cancelAppRouteRequest(); stopArrivals(); stopAppPolling(); appMaps.forEach(({ map }) => map.remove()); appMaps.clear(); });
		const media = matchMedia('(min-width: 992px)'); media.addEventListener('change', (event) => { if (event.matches) closeMenu(false); });
	}
	if (app) setRoutePresentation({ name: DXB.route || root.dataset.route, serviceType: root.dataset.serviceType }, { badgeType: root.dataset.serviceType, allDay: root.dataset.routeAllDay === 'true' });
	initAppControls();

	request("routes")
		.then((routes) => {
			dxBusRememberAllDayRoutes(routes);
			recentBox.querySelectorAll('[data-route]').forEach((tile) => dxBusPaintDirectoryTile(tile, tile.dataset.route));
			const list = $("#dxb-route-options");
			routes.forEach((route) =>
				list.append(new Option(route.name, route.name)),
			);
		})
		.catch(() => {});
	const initialRoute = app ? DXB.route || root.dataset.route || "" : new URL(location.href).searchParams.get("route") || "";
	if (initialRoute.trim() && !(app && DXB.error)) search(initialRoute, new URL(location.href).searchParams.get("direction") || "inbound");

	const navLinks = $$(".dxb-nav a");
	let scrollScheduled = false;
	function updateNavigation() {
		let active = "buses-overview";
		["routes", "bus-diary", "news", "bus-models", "photography"].forEach(
			(id) => {
				if (document.getElementById(id)?.getBoundingClientRect().top <= 145)
					active = id;
			},
		);
		navLinks.forEach((a) => {
			if (a.hash === `#${active}`) a.setAttribute("aria-current", "location");
			else a.removeAttribute("aria-current");
		});
		scrollScheduled = false;
	}
	window.addEventListener(
		"scroll",
		() => {
			if (!scrollScheduled) {
				scrollScheduled = true;
				requestAnimationFrame(updateNavigation);
			}
		},
		{ passive: true },
	);
	updateNavigation();
})();

// Stagger the waitlist's content without delaying form availability.
dxOnPageReady(() => {
	if (
		!document.body.classList.contains("page-n118-fitness") ||
		matchMedia("(prefers-reduced-motion: reduce)").matches
	)
		return;
	const items = document.querySelectorAll(
		"#main .headline, #main h2, #main .wp-block-paragraph, #main .mailpoet_form_columns, #main .mailpoet_paragraph.last",
	);
	items.forEach((item, index) =>
		item.animate(
			[
				{ opacity: 0, transform: "translateY(18px)" },
				{ opacity: 1, transform: "translateY(0)" },
			],
			{
				duration: 650,
				delay: Math.min(index * 100, 700),
				easing: "ease-out",
				fill: "backwards",
			},
		),
	);
});

// Editorial motion leaves native document layout and nested scrolling intact.
(() => {
	const init = () => {
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		const observer = new IntersectionObserver(
			(entries) =>
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						entry.target.classList.remove("is-pending");
						entry.target.classList.add("is-visible");
					}
				}),
			{ threshold: 0.12 },
		);
		document.querySelectorAll(".dx-reveal,.dx-service-scene").forEach((el) => {
			if (!reduced.matches && el.classList.contains("dx-reveal"))
				el.classList.add("is-pending");
			observer.observe(el);
		});
	};
	if (document.readyState === "loading") dxOnPageReady(init);
	else init();
})();
(() => {
	const styleActions = () =>
		document
			.querySelectorAll(
				"a.btn,.wp-block-button__link,.service-card-link,.dx-menu__cta",
			)
			.forEach((a) => {
				if (
					!/[↗↘→↓]/.test(a.textContent) &&
					!a.querySelector("svg,i,[class*=arrow]")
				) {
					const arrow = document.createElement("span");
					arrow.className = "dx-cta-arrow";
					arrow.setAttribute("aria-hidden", "true");
					arrow.textContent = "↗";
					a.append(arrow);
				}
			});
	if (document.readyState === "loading") dxOnPageReady(styleActions);
	else styleActions();
})();

// Native document scrolling; explicit navigation may use a bounded smooth scroll.
(() => {
	if (!document.body.classList.contains("is-frontend")) return;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	document
		.querySelector("[data-read-study]")
		?.addEventListener("click", (e) => {
			e.preventDefault();
			document.querySelector(".story-section")?.scrollIntoView({
				behavior: reduced.matches ? "instant" : "smooth",
				block: "start",
			});
		});
	const intro = document.querySelector(".dx-services-intro"),
		visual = document.querySelector(".dx-service-visual img");
	if (intro && visual) {
		const img = visual.cloneNode();
		img.className = "dx-services-hero-art";
		img.alt = "";
		img.setAttribute("aria-hidden", "true");
		intro.prepend(img);
	}
})();

// Shared editorial interactions (formerly immersive.js).
(() => {
	const init = () => {
		const body = document.body;
		if (!body.classList.contains("is-frontend")) return;
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		document.addEventListener("dragstart", (e) => {
			if (e.target.closest("img,picture")) e.preventDefault();
		});
		const header = document.querySelector("#header");
		const headerSize = () =>
			document.documentElement.style.setProperty(
				"--dx-header-bottom",
				Math.max(70, header?.getBoundingClientRect().bottom || 100) + "px",
			);
		headerSize();
		if (header) new ResizeObserver(headerSize).observe(header);
		const list = document.querySelector(".dx-menu__list");
		if (list) {
			const links = [...list.querySelectorAll(":scope>li>a")];
			const home = links.find((a) => new URL(a.href).pathname === "/");
			if (home) {
				home.setAttribute("aria-label", "Home");
				home.innerHTML =
					'<svg class="dx-home-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 11 12 3l9 8M5 9v12h5v-7h4v7h5V9"/></svg>';
			}
			const login = links.find((a) => /client login/i.test(a.textContent));
			if (login) {
				const cta = document.querySelector(".dx-menu__cta");
				if (cta) {
					cta.href = login.href;
					cta.querySelector("span").textContent = "Client login";
				}
				login.parentElement.remove();
			}
			const photo = links.find(
					(a) => new URL(a.href).pathname === "/photography/",
				),
				contact = links.find((a) => new URL(a.href).pathname === "/contact/");
			if (photo && contact) photo.parentElement.after(contact.parentElement);
		}
		// Lock the actual page position while retaining independent menu scrolling.
		let savedY = 0,
			locked = false;
		const lock = () => {
			const open = body.classList.contains("nav-open");
			if (open && !locked) {
				savedY = scrollY;
				locked = true;
				body.style.position = "fixed";
				body.style.top = -savedY + "px";
				body.style.width = "100%";
			} else if (!open && locked) {
				locked = false;
				body.style.position = "";
				body.style.top = "";
				body.style.width = "";
				window.scrollTo({ top: savedY, behavior: "instant" });
			}
		};
		new MutationObserver(lock).observe(body, {
			attributes: true,
			attributeFilter: ["class"],
		});
		// Reveal individual photographs only as they approach the viewport.
		const photos = [
			...document.querySelectorAll("#dxb-gallery .dxb-photo-card"),
		];
		if ("IntersectionObserver" in window && !reduced.matches) {
			const io = new IntersectionObserver(
				(entries) =>
					entries.forEach((e) => {
						if (e.isIntersecting) {
							e.target.classList.remove("dx-photo-pending");
							io.unobserve(e.target);
						}
					}),
				{ rootMargin: "0px 0px 60px 0px", threshold: 0.02 },
			);
			photos.forEach((p) => {
				p.classList.add("dx-photo-pending");
				io.observe(p);
			});
		}
		const photoHero = document.querySelector(".dx-photo-hero");
		if (photoHero && photos.length && !photoHero.dataset.photoSlideshow) {
            photoHero.dataset.photoSlideshow = "ready";
            const sourceUrl = image => image.dataset.photoLarge || image.dataset.photoMedium || image.currentSrc || image.src;
            const sources = [...new Map(photos.map(photo => photo.querySelector('img')).filter(Boolean).map(image => [sourceUrl(image), image])).values()].slice(0, 8);
            if (!sources.length) return;
            let index = 0, active = 0, paused = reduced.matches, advancing = true;
            // Hero layers have one owner: never clone gallery loaders or their quality attributes.
            photoHero.querySelectorAll(':scope > .dx-page-hero-art').forEach(image => image.remove());
            const layers = [0, 1].map((_, i) => {
                const img = new Image();
                img.className = 'dx-page-hero-art dx-slide-hidden';
                if (reduced.matches) img.style.transition = 'none';
                img.alt = '';
                img.setAttribute('aria-hidden', 'true');
                img.decoding = 'async';
                img.loading = 'eager';
                img.src = sourceUrl(sources[0]);
                photoHero.prepend(img);
                return img;
            });
            photoHero.dataset.photoSlide = '0';
            layers[0].decode().then(() => layers[0].classList.remove('dx-slide-hidden')).catch(() => {}).finally(() => { advancing = false; });
			const toggle = document.createElement("button");
			toggle.type = "button";
			toggle.className = "dx-photo-pause";
			const label = () => {
				dxSlideshowControl(toggle, paused);
			};
			label();
			toggle.addEventListener("click", () => {
				paused = !paused;
				label();
			});
			photoHero.append(toggle);
            const timer = setInterval(async () => {
                if (paused || advancing || document.hidden || sources.length < 2 || photoHero.getBoundingClientRect().bottom < 0) return;
                advancing = true;
                const nextIndex = (index + 1) % sources.length;
                const next = layers[1 - active];
                try {
                    next.src = sourceUrl(sources[nextIndex]);
                    await next.decode();
                    if (paused || document.hidden || !photoHero.isConnected) return;
                    next.classList.remove('dx-slide-hidden');
                    layers[active].classList.add('dx-slide-hidden');
                    active = 1 - active;
                    index = nextIndex;
                    photoHero.dataset.photoSlide = String(index);
                } catch (_) {
                    // Keep the decoded current photograph visible if another image fails.
                } finally { advancing = false; }
            }, 5500);
            addEventListener('pagehide', () => clearInterval(timer), { once: true });
			reduced.addEventListener("change", () => {
				paused = reduced.matches;
				label();
			});
		}
		const reel = document.querySelector(".dx-project-reel"),
			track = reel?.querySelector(".dx-project-track");
		if (reel && track) {
            const stage = reel.querySelector('.dx-project-reel-sticky');
            const cards = [...track.querySelectorAll('.dx-project-poster')];
            const glow = document.createElement('div');
            glow.className = 'dx-project-glows'; glow.setAttribute('aria-hidden','true');
            glow.innerHTML = '<i></i><i></i><i></i>'; stage.prepend(glow);
            const palettes = new Map();
            let activeCard = null;
            const applyPalette = card => {
                const colours = palettes.get(card) || ['#756039','#304c58','#684237'];
                colours.forEach((colour,index) => stage.style.setProperty(`--project-glow-${index+1}`,colour));
            };
            const sample = card => {
                const img = card.querySelector('img');
                if (!img?.naturalWidth) return;
                try {
                    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 40;
                    const ctx = canvas.getContext('2d',{willReadFrequently:true}); ctx.drawImage(img,0,0,40,40);
                    const data = ctx.getImageData(0,0,40,40).data, buckets = new Map();
                    for(let i=0;i<data.length;i+=4) {
                        const r=data[i],g=data[i+1],b=data[i+2],max=Math.max(r,g,b),min=Math.min(r,g,b);
                        if(max<45 || min>215 || max-min<25) continue;
                        const key=[r,g,b].map(v=>Math.round(v/48)*48).join(',');
                        const bucket=buckets.get(key)||{count:0,r:0,g:0,b:0};
                        bucket.count++; bucket.r+=r; bucket.g+=g; bucket.b+=b; buckets.set(key,bucket);
                    }
                    const chosen=[];
                    [...buckets.values()].sort((a,b)=>b.count-a.count).forEach(c=>{
                        const rgb=[c.r,c.g,c.b].map(v=>Math.round(v/c.count));
                        if(chosen.length<3 && !chosen.some(other=>rgb.reduce((sum,v,i)=>sum+(v-other[i])**2,0)<5500)) chosen.push(rgb);
                    });
                    if(chosen.length) {
                        while(chosen.length<3) chosen.push(chosen[chosen.length-1].map(v=>Math.round(v*.65)));
                        palettes.set(card,chosen.map(rgb=>`rgb(${rgb.join(',')})`));
                        if(card===activeCard) applyPalette(card);
                    }
                } catch (_) { /* The neutral palette remains available for cross-origin media. */ }
            };
            cards.forEach(card=>{ const img=card.querySelector('img'); if(img?.complete) sample(card); else img?.addEventListener('load',()=>sample(card),{once:true}); });
            const updateGlow = () => {
                const nearest = cards.reduce((best,card)=>{
                    const rect=card.getBoundingClientRect(),delta=Math.abs(rect.left+rect.width/2-innerWidth/2);
                    return !best || delta<best.delta ? {card,delta} : best;
                },null)?.card;
                if(nearest && nearest!==activeCard) { activeCard=nearest; applyPalette(nearest); }
            };
			let distance = 0;
			const size = () => {
				distance = Math.max(
					0,
					track.scrollWidth - innerWidth + innerWidth * 0.12,
				);
				reel.style.height = reduced.matches
					? "auto"
					: innerHeight + distance + "px";
				update();
			};
			const update = () => {
				if (reduced.matches) { updateGlow(); return; }
				const progress = Math.min(
					distance,
					Math.max(0, -reel.getBoundingClientRect().top),
				);
				track.style.transform = `translate3d(${-progress}px,0,0)`;
                updateGlow();
			};
			window.addEventListener("scroll", update, { passive: true });
			window.addEventListener("resize", size);
			reduced.addEventListener("change", size);
			new ResizeObserver(size).observe(track);
			size();
			track.addEventListener("focusin", (e) => {
				const card = e.target.closest(".dx-project-poster");
				if (!card || reduced.matches) return;
				window.scrollTo({
					top:
						scrollY +
						reel.getBoundingClientRect().top +
						Math.min(distance, card.offsetLeft - track.offsetLeft),
					behavior: "smooth",
				});
			});
		}
		// Keep earlier project chapters readable in normal document flow.
		if (body.classList.contains("single-project")) {
			document.querySelectorAll(".story-section").forEach((s) => {
				s.classList.add("dx-editorial-chapter");
			});
			document.querySelectorAll(".story-section img").forEach((img) => {
				img.loading = "lazy";
				img.decoding = "async";
			});
		}
		// Bounded, frame-scheduled background movement; reduced-motion users see a still image.
		const parallax = [];
		const closing = document.querySelector("body.home .start-something");
		if (closing) {
			const img = closing.querySelector("img.wp-block-cover__image-background");
			if (img) {
				closing.classList.add("dx-parallax-section");
				img.classList.add("dx-parallax-art");
				parallax.push([closing, img]);
			}
		}
		document.querySelectorAll(".dx-photo-promo").forEach((section) => {
			const img = section.querySelector(".dx-parallax-art");
			if (img) {
				section.classList.add("dx-parallax-section");
				parallax.push([section, img]);
			}
		});
		let motionFrame = 0;
		const moveBackgrounds = () => {
			motionFrame = 0;
			parallax.forEach(([section, img]) => {
				const rect = section.getBoundingClientRect();
				if (rect.bottom < 0 || rect.top > innerHeight) return;
				img.style.setProperty(
					"--dx-parallax-y",
					reduced.matches
						? "0px"
						: Math.max(
								-45,
								Math.min(
									45,
									(innerHeight / 2 - rect.top - rect.height / 2) * 0.09,
								),
						  ) + "px",
				);
			});
		};
		const scheduleMotion = () => {
			if (!motionFrame) motionFrame = requestAnimationFrame(moveBackgrounds);
		};
		if (parallax.length) {
			addEventListener("scroll", scheduleMotion, { passive: true });
			addEventListener("resize", scheduleMotion);
			reduced.addEventListener("change", scheduleMotion);
			scheduleMotion();
		}
		const enquiry = document.querySelector(".enquiry-form");
		if (enquiry) {
			const delivery = enquiry.querySelector("[name=photography_delivery]");
			if (
				delivery &&
				new URLSearchParams(location.search).get("photo_delivery") === "express"
			)
				delivery.value = "express";
			const syncPhotoBudget = () => {
				const photo =
						enquiry.querySelector("[name=service]:checked")?.value ===
						"photography",
					budget = enquiry.querySelector("[name=budget]");
				enquiry.querySelectorAll(".photo-delivery-field").forEach(field => { field.hidden = !photo; });
				if (budget) {
					if (photo)
						budget.value =
							enquiry.querySelector("[name=photography_delivery]")?.value ===
							"express"
								? "£50 photography — 24 hours"
								: "£40 photography";
					else if (
						["£40 photography", "£50 photography — 24 hours"].includes(
							budget.value,
						)
					)
						budget.value = "";
				}
			};
			enquiry.addEventListener("change", (e) => {
				if (["service", "photography_delivery"].includes(e.target.name))
					syncPhotoBudget();
			});
			syncPhotoBudget();
		}

		const fitnessTitle = document.querySelector(".dxf-hero h1");
		if (fitnessTitle && !fitnessTitle.querySelector(".dx-gold"))
			fitnessTitle.innerHTML = fitnessTitle.innerHTML.replace(
				/Raise the bar\./i,
				'<span class="dx-gold">Raise the bar.</span>',
			);
		// Carry the user's own saved estimate into registration without URL personal data.
		if (body.classList.contains("page-template-page-signup")) {
			try {
				const h = JSON.parse(
					sessionStorage.getItem("dxndre-calculator-handoff") || "null",
				);
				if (h && new URLSearchParams(location.search).has("from_calculator")) {
					const form = document.querySelector(".auth-signup form");
					for (const [name, value] of Object.entries({
						company: h.company,
						projectref: h.reference,
					})) {
						const input = form?.elements.namedItem(name);
						if (input && value) input.value = value;
					}
					if (form) {
						const note = document.createElement("p");
						note.className = "dx-account-handoff";
						note.textContent =
							"Your project details are ready" +
							(h.reference ? " · " + h.reference : "") +
							". Choose your account details below.";
						form.prepend(note);
					}
				}
			} catch {}
		}
		document
			.querySelectorAll(".auth form input[placeholder]")
			.forEach((input) => {
				if (!input.hasAttribute("aria-label"))
					input.setAttribute("aria-label", input.placeholder);
			});
	};
	if (document.readyState === "loading") dxOnPageReady(init);
	else init();
})();

dxOnPageReady(() => {
	// Keep permanent accessible names when the visible prompt moves into the field.
	document
		.querySelectorAll("body.page-id-22 .fluentform .ff-el-group")
		.forEach((group) => {
			const field = group.querySelector(
				"input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea",
			);
			const label = group.querySelector(".ff-el-input--label");
			if (!field || !label) return;
			const text =
				label.textContent.trim().replace(/\s+/g, " ") +
				(label.classList.contains("ff-el-is-required") ? " *" : "");
			if (field.tagName === "SELECT") {
				const option = field.querySelector('option[value=""]');
				if (option) option.textContent = text;
			} else
				field.placeholder =
					field.tagName === "TEXTAREA"
						? text + " — Tell me about your project, timeline and goals."
						: text;
			label.classList.add("dx-placeholder-label");
		});
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const word = document.querySelector(".dxf-hero .dx-gold");
	if (word) {
		const watch = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					word.classList.add("dx-raise");
					watch.disconnect();
				}
			},
			{ threshold: 0.4 },
		);
		watch.observe(word);
	}
	const slides = [...document.querySelectorAll(".dx-service-slides img")],
		toggle = document.querySelector(".dx-slides-toggle");
	if (slides.length && toggle) {
		let index = -1,
			paused = reduced.matches;
		dxSlideshowControl(toggle, paused);
		toggle.setAttribute("aria-pressed", String(paused));
		toggle.addEventListener("click", () => {
			paused = !paused;
			dxSlideshowControl(toggle, paused);
			toggle.setAttribute("aria-pressed", String(paused));
		});
		setInterval(() => {
			if (paused || document.hidden) return;
			const next = (index + 1) % (slides.length + 1);
			if (next < slides.length && !slides[next].complete) return;
			slides.forEach((img, i) =>
				img.classList.toggle("is-visible", i === next),
			);
			index = next;
		}, 5500);
		reduced.addEventListener("change", (e) => {
			paused = e.matches;
			dxSlideshowControl(toggle, paused);
			toggle.setAttribute("aria-pressed", String(paused));
		});
	}
	const lazy = new IntersectionObserver(
		(entries) =>
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				const video = entry.target;
				if (!video.getAttribute("src")) {
					video.src = video.dataset.videoSrc;
					video.load();
				}
				lazy.unobserve(video);
			}),
		{ rootMargin: "250px" },
	);
	document.querySelectorAll("video[data-video-src]").forEach((video, index) => {
		const frame = video.closest(".dxf-media-frame");
		if (!frame) { lazy.observe(video); return; }
		if (video.dataset.controlsReady) return;
		video.dataset.controlsReady = "true";
		// One playback owner serves both the poster button and the accessible transport bar.
		let nativeFallback = false;
		video.controls = false;
		video.id ||= `fitness-training-video-${index + 1}`;
		const icon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
		const playPath = 'M7 4v16l13-8z', pausePath = 'M6 4h4v16H6zM14 4h4v16h-4z';
		const control = document.createElement('button');
		control.type = 'button'; control.className = 'dxf-video-toggle';
		control.setAttribute('aria-controls', video.id);
		const bar = document.createElement('div');
		bar.className = 'dxf-video-controls'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Training video controls');
		const button = (className, label, path) => {
			const node = document.createElement('button'); node.type = 'button'; node.className = className;
			node.setAttribute('aria-label', label); node.setAttribute('aria-controls', video.id); node.innerHTML = icon(path); return node;
		};
		const play = button('dxf-video-controls__play', 'Play training video', playPath);
		const time = document.createElement('output'); time.className = 'dxf-video-controls__time'; time.setAttribute('aria-label', 'Video time');
		const seek = document.createElement('input'); seek.type = 'range'; seek.min = '0'; seek.max = '100'; seek.step = '.001'; seek.value = '0'; seek.disabled = true;
		seek.className = 'dxf-video-controls__seek'; seek.setAttribute('aria-label', 'Seek training video'); seek.setAttribute('aria-controls', video.id);
		const mute = button('dxf-video-controls__mute', 'Mute training video', 'M3 9v6h4l5 4V5L7 9H3zm12-2v2a4 4 0 0 1 0 6v2a6 6 0 0 0 0-10zm3-3v2a8 8 0 0 1 0 12v2a10 10 0 0 0 0-16z');
		const fullscreen = button('dxf-video-controls__fullscreen', 'Enter fullscreen', 'M3 3h7v2H5v5H3V3zm11 0h7v7h-2V5h-5V3zM3 14h2v5h5v2H3v-7zm16 0h2v7h-7v-2h5v-5z');
		if (!frame.requestFullscreen && !frame.webkitRequestFullscreen && !video.webkitEnterFullscreen) fullscreen.hidden = true;
		bar.append(play, time, seek, mute, fullscreen); frame.append(control, bar);
		const clock = value => {
			const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
			return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
		};
		const syncTime = () => {
			const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
			time.textContent = `${clock(video.currentTime)} / ${clock(duration)}`;
			seek.disabled = !duration; seek.max = String(duration || 100); seek.value = String(video.currentTime || 0);
			seek.setAttribute('aria-valuetext', `${clock(video.currentTime)} of ${clock(duration)}`);
			seek.style.setProperty('--video-progress', `${duration ? Math.min(100, video.currentTime / duration * 100) : 0}%`);
		};
		const syncControl = () => {
			const playing = !video.paused && !video.ended;
			video.controls = nativeFallback; bar.hidden = nativeFallback;
			frame.classList.toggle('is-playing', playing);
			const label = playing ? 'Pause training video' : video.ended ? 'Replay training video' : 'Play training video';
			[control, play].forEach(node => { node.setAttribute('aria-label', label); node.setAttribute('aria-pressed', String(playing)); node.innerHTML = icon(playing ? pausePath : playPath); });
			mute.setAttribute('aria-label', video.muted ? 'Unmute training video' : 'Mute training video');
			mute.setAttribute('aria-pressed', String(video.muted)); mute.classList.toggle('is-muted', video.muted);
			syncTime();
		};
		const toggle = async () => {
			if (!video.paused && !video.ended) { video.pause(); return; }
			if (!video.getAttribute('src')) { video.src = video.dataset.videoSrc; video.load(); lazy.unobserve(video); }
			if (video.ended) video.currentTime = 0;
			try { await video.play(); } catch { nativeFallback = true; syncControl(); }
		};
		control.addEventListener('click', toggle); play.addEventListener('click', toggle);
		video.addEventListener('click', () => { if (!nativeFallback) toggle(); });
		seek.addEventListener('input', () => { if (Number.isFinite(video.duration)) { video.currentTime = Number(seek.value); syncTime(); } });
		mute.addEventListener('click', () => { video.muted = !video.muted; syncControl(); });
		const fullscreenFrame = () => document.fullscreenElement || document.webkitFullscreenElement;
		fullscreen.addEventListener('click', async () => {
			try {
				if (fullscreenFrame() === frame) {
					if (document.exitFullscreen) await document.exitFullscreen();
					else document.webkitExitFullscreen?.();
				} else if (frame.requestFullscreen) await frame.requestFullscreen();
				else if (frame.webkitRequestFullscreen) frame.webkitRequestFullscreen();
				else video.webkitEnterFullscreen?.();
			} catch { /* Inline playback stays available if fullscreen is restricted. */ }
		});
		const syncFullscreen = () => fullscreen.setAttribute('aria-label', fullscreenFrame() === frame ? 'Exit fullscreen' : 'Enter fullscreen');
		document.addEventListener('fullscreenchange', syncFullscreen);
		document.addEventListener('webkitfullscreenchange', syncFullscreen);
		['play','playing','pause','ended','emptied','volumechange'].forEach(event => video.addEventListener(event, syncControl));
		let progressFrame = 0;
		const paintProgress = () => {
			syncTime();
			progressFrame = video.paused || video.ended || nativeFallback ? 0 : requestAnimationFrame(paintProgress);
		};
		video.addEventListener('playing', () => {
			if (!progressFrame && !nativeFallback) progressFrame = requestAnimationFrame(paintProgress);
		});
		['timeupdate', 'loadedmetadata', 'durationchange', 'seeked'].forEach(event => video.addEventListener(event, syncTime));
		video.addEventListener('loadeddata', () => frame.classList.add('is-ready'));
		video.addEventListener('error', () => {
			nativeFallback = true; video.controls = true; bar.hidden = true; control.hidden = true;
			frame.classList.remove('is-playing', 'is-ready');
			const text = frame.querySelector('.dxf-media-loading'); if (text) text.textContent = 'Video unavailable. Please try again later.';
		});
		syncControl(); lazy.observe(video);
	});
	const dialog = document.querySelector(".dxf-media-dialog");
	if (dialog) {
		document.querySelectorAll("[data-fitness-image]").forEach((button) =>
			button.addEventListener("click", () => {
				const img = dialog.querySelector("img");
				img.src = button.dataset.fitnessImage;
				img.alt = button.querySelector("img").alt;
				dialog.showModal();
			}),
		);
		dialog
			.querySelector("button")
			.addEventListener("click", () => dialog.close());
		dialog.addEventListener("click", (e) => {
			if (e.target === dialog) dialog.close();
		});
	}
});

dxOnPageReady(() => {
	const motion = matchMedia("(prefers-reduced-motion: reduce)");
	const promo = document.querySelector(".dx-photo-promo"),
		config = document.getElementById("dx-promo-images");
	if (promo && config) {
		const urls = [...new Set(JSON.parse(config.textContent).filter(Boolean).map(url => new URL(url, document.baseURI).href))],
			original = promo.querySelector(".dx-parallax-art");
		if (urls.length > 1 && original) {
			const layers = [0, 1].map(() => {
				const img = document.createElement("img");
				img.className = "dx-promo-slide";
				img.alt = "";
				img.setAttribute("aria-hidden", "true");
				promo.prepend(img);
				return img;
			});
			let queue = [],
				last = original.src,
				active = 0,
				paused = motion.matches,
				busy = false,
				timer;
			const schedule = () => {
				clearTimeout(timer);
				if (!paused && !document.hidden && !busy) timer = setTimeout(change, 5500);
			};
			const next = () => {
				// A failed or interrupted load can leave the current image next in the queue.
				if (queue.at(-1) === last) queue.pop();
				if (!queue.length) {
					queue = urls.filter(url => url !== last);
					for (let i = queue.length - 1; i > 0; i--) {
						const j = Math.floor(Math.random() * (i + 1));
						[queue[i], queue[j]] = [queue[j], queue[i]];
					}
				}
				return queue.pop();
			};
			const change = async () => {
				if (paused || document.hidden || busy) return;
				busy = true;
				const url = next(),
					img = layers[active];
				img.src = url;
				try {
					await img.decode();
					if (paused || document.hidden) return;
					img.classList.add("is-active");
					layers[1 - active].classList.remove("is-active");
					original.style.opacity = "0";
					last = url;
					active = 1 - active;
				} catch (e) {
				} finally {
					busy = false;
					schedule();
				}
			};
			const button = document.createElement("button");
			button.type = "button";
			button.className = "dx-promo-pause";
			const label = () => {
				dxSlideshowControl(button, paused);
				button.setAttribute("aria-pressed", String(paused));
			};
			label();
			button.addEventListener("click", () => {
				paused = !paused;
				label();
				clearTimeout(timer);
				if (!paused) change();
			});
			promo.append(button);
			motion.addEventListener("change", (e) => {
				paused = e.matches;
				label();
				schedule();
			});
			document.addEventListener('visibilitychange', schedule);
			change();
		}
	}
	const selector =
		".dxb-gallery img,.dxb-gallery video,.dxf-media-grid img,.dxf-media-grid video,.wp-block-gallery img,.wp-block-gallery video,.dxf-media-dialog img,#dxb-lightbox img,#dxb-lightbox video";
	const seen = new WeakSet(),
		visible = new WeakSet(),
		revealedSources = new WeakMap();
	const reveal = (media) => {
		const ready =
			media.tagName === "VIDEO"
				? media.readyState >= 2
				: media.complete && media.naturalWidth > 0;
		if (
			!visible.has(media) ||
			!ready ||
			!media.classList.contains("dx-colour-pending")
		)
			return;
		revealedSources.set(media, media.currentSrc || media.src);
		media.classList.remove("dx-colour-pending");
		media.classList.add("dx-colour-ready");
		if (!motion.matches) {
			media.classList.add("dx-colour-reveal");
			media.addEventListener(
				"animationend",
				() => media.classList.remove("dx-colour-reveal"),
				{ once: true },
			);
		}
	};
	const observer = new IntersectionObserver(
		(entries) =>
			entries.forEach((e) => {
				if (e.isIntersecting) {
					visible.add(e.target);
					reveal(e.target);
				} else visible.delete(e.target);
			}),
		{ threshold: 0.08 },
	);
	const attach = (media) => {
		if (media.closest('.dx-photo-hero') || media.matches('[data-photo-medium],.dx-gallery-upgrade') || seen.has(media)) return;
		seen.add(media);
		media.classList.add("dx-colour-pending");
		observer.observe(media);
		media.addEventListener(
			media.tagName === "VIDEO" ? "loadeddata" : "load",
			() => {
				if (revealedSources.get(media) === (media.currentSrc || media.src)) return;
				media.classList.remove("dx-colour-reveal", "dx-colour-ready");
				media.classList.add("dx-colour-pending");
				reveal(media);
			},
		);
	};
	document.querySelectorAll(selector).forEach(attach);
	new MutationObserver((records) =>
		records.forEach((record) => {
			record.addedNodes.forEach((node) => {
				if (node.nodeType !== 1) return;
				if (node.matches(selector)) attach(node);
				node.querySelectorAll(selector).forEach(attach);
			});
		}),
	).observe(document.querySelector("main") || document.body, {
		childList: true,
		subtree: true,
	});
});

// One-time entrance for page sections, including dynamically inserted route sections.
dxOnPageReady(() => {
	const motion = matchMedia("(prefers-reduced-motion: reduce)");
	if (motion.matches || !("IntersectionObserver" in window)) return;
	const seen = new WeakSet();
	const show = (section) => {
		if (!section.classList.contains("dx-section-pending")) return;
		section.classList.remove("dx-section-pending");
		section.classList.add("dx-section-enter");
		const events = ["transitionend", "transitioncancel", "animationend", "animationcancel"];
		const clear = (event) => {
			if (event.target !== section) return;
			if (event.type.startsWith("animation") && event.animationName !== "dx-section-enter") return;
			if (event.type.startsWith("transition") && event.propertyName !== "opacity") return;
			section.classList.remove("dx-section-enter");
			events.forEach(type => section.removeEventListener(type, clear));
		};
		events.forEach(type => section.addEventListener(type, clear));
	};
	const observer = new IntersectionObserver(
		(entries) =>
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					show(entry.target);
					observer.unobserve(entry.target);
				}
			}),
		{ threshold: 0, rootMargin: "0px 0px -35px 0px" },
	);
	const register = (section) => {
		if (seen.has(section)) return;
		seen.add(section);
		// These components already reveal their own sections or content.
		if (section.closest('.dx-instagram, #fitness-story, .dx-pulse, .gym-review-editorial, .dx-contact-aside, .service-detail-enquiry, .dx-n118-waitlist > .dx-page-hero, .calculator-experience, .pricing-calculator, body.home .what-i-do') ||
			section.matches('.dx-n118-waitlist .dx-n118-section, .service-detail .service-detail-section')) return;
		if (section.getBoundingClientRect().top < innerHeight) return;
		section.classList.add("dx-section-pending");
		observer.observe(section);
	};
	document.querySelectorAll("main section").forEach(register);
	new MutationObserver((records) =>
		records.forEach((record) =>
			record.addedNodes.forEach((node) => {
				if (node.nodeType !== 1) return;
				if (node.matches("section")) register(node);
				node.querySelectorAll("section").forEach(register);
			}),
		),
	).observe(document.querySelector("main") || document.body, {
		childList: true,
		subtree: true,
	});
	document.addEventListener("focusin", (event) => {
		const section = event.target.closest(".dx-section-pending");
		if (section) {
			observer.unobserve(section);
			show(section);
		}
	});
	motion.addEventListener("change", (event) => {
		if (event.matches) {
			observer.disconnect();
			document
				.querySelectorAll(".dx-section-pending,.dx-section-enter")
				.forEach((s) =>
					s.classList.remove("dx-section-pending", "dx-section-enter"),
				);
		}
	});
});

// Shared CARTO dark location map for both photo galleries.
window.dxRenderPhotoMap = (() => {
	let previous = null;
	return (container, gps, photo = {}) => {
		if (previous) {
			previous.remove();
			previous = null;
		}
		const lat = Number(gps.lat),
			lon = Number(gps.lon);
		if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
		if (window.L) {
			const canvas = document.createElement("div");
			canvas.className = "dx-photo-carto";
			canvas.setAttribute("aria-label", "Photograph location map");
			container.append(canvas);
			const map = window.L.map(canvas, { scrollWheelZoom: false }).setView(
				[lat, lon],
				15,
			);
			previous = map;
			const tileUrl = "https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=cb1_49v4_1_6f4e11cc72c4a39104c6f6c9";
			const baseLayer = dxMapTiles(window.L, tileUrl.replace("dark_all", "dark_nolabels"), {
				maxZoom: 20,
				attribution:
					'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
			}).addTo(map);
			map.createPane("photo-labels").style.zIndex = "350";
			const labels = window.L.tileLayer(tileUrl.replace("dark_all", "dark_only_labels"), {
				maxZoom: 20,
				pane: "photo-labels",
			});
			labels.once("tileerror", () => {
				labels.remove();
				baseLayer.setUrl(tileUrl);
			});
			labels.addTo(map);
			window.L.circleMarker([lat, lon], {
				radius: 7,
				color: "#f5d78e",
				weight: 2,
				fillColor: "#d7ad57",
				fillOpacity: 1,
			}).addTo(map);
			requestAnimationFrame(() => map.invalidateSize());
		}
		const link = document.createElement("a");
		link.href =
			"https://www.openstreetmap.org/?mlat=" +
			lat +
			"&mlon=" +
			lon +
			"#map=16/" +
			lat +
			"/" +
			lon;
		link.target = "_blank";
		link.rel = "noopener";
		link.className = 'dx-photo-location-link';
		link.textContent = 'View photo location';
		const arrow = document.createElement('span'); arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '↗'; link.append(arrow);
		container.append(link);
		if (photo.location) {
			const label = document.createElement("p");
			label.className = "dx-photo-location";
			label.textContent = "📍 " + photo.location;
			container.append(label);
		}
	};
})();

dxOnPageReady(() => {
	document.querySelectorAll(".dx-model-carousel").forEach((carousel) => {
		const slides = [...carousel.querySelectorAll("[data-model-slide]")];
		let index = 0,
			moving = false;
		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		const show = async (direction) => {
			if (moving || slides.length < 2) return;
			const previous = slides[index];
			index = (index + direction + slides.length) % slides.length;
			const next = slides[index];
			next.hidden = false;
			if (!reduced.matches) {
				moving = true;
				previous.inert = true;
				const imageOptions = {
					duration: 1050,
					easing: "cubic-bezier(.22,1,.36,1)",
				};
				const oldImage = previous.querySelector(".dx-model-image"),
					newImage = next.querySelector(".dx-model-image");
				const animations = [];
				if (oldImage)
					animations.push(
						oldImage.animate(
							[
								{ transform: "translateX(0) scale(1.04)", opacity: 1 },
								{
									transform: `translateX(${-direction * 18}%) scale(1.04)`,
									opacity: 0,
								},
							],
							imageOptions,
						),
					);
				if (newImage)
					animations.push(
						newImage.animate(
							[
								{
									transform: `translateX(${direction * 30}%) scale(1.08)`,
									opacity: 0,
								},
								{ transform: "translateX(0) scale(1)", opacity: 1 },
							],
							imageOptions,
						),
					);
				for (const selector of [
					".dx-model-copy",
					".dx-model-specs > .dxb-eyebrow",
					".dx-model-specs > dl",
					".dx-model-specs > a",
				]) {
					const oldPart = previous.querySelector(selector),
						newPart = next.querySelector(selector);
					if (oldPart)
						animations.push(
							oldPart.animate([{ opacity: 1 }, { opacity: 0 }], {
								duration: 220,
								fill: "forwards",
							}),
						);
					if (newPart)
						animations.push(
							newPart.animate([{ opacity: 0 }, { opacity: 1 }], {
								duration: 500,
								delay: 180,
								fill: "both",
								easing: "ease-out",
							}),
						);
				}
				await Promise.allSettled(animations.map((a) => a.finished));
				animations.forEach((a) => a.cancel());
				previous.inert = false;
				moving = false;
			}
			previous.hidden = true;
			carousel.querySelector("[data-model-count]").textContent = `${
				index + 1
			} / ${slides.length}`;
		};
		carousel
			.querySelector("[data-model-prev]")
			?.addEventListener("click", () => show(-1));
		carousel
			.querySelector("[data-model-next]")
			?.addEventListener("click", () => show(1));
		let paused = reduced.matches;
		const pause = document.createElement("button");
		pause.type = "button";
		pause.className = "dx-model-pause";
		const label = () => {
			dxSlideshowControl(pause, paused);
			pause.setAttribute("aria-pressed", String(paused));
		};
		label();
		pause.addEventListener("click", () => {
			paused = !paused;
			label();
		});
		carousel.append(pause);
		reduced.addEventListener("change", () => {
			paused = reduced.matches;
			label();
		});
		setInterval(() => {
			const r = carousel.getBoundingClientRect();
			if (
				!paused &&
				!document.hidden &&
				!carousel.matches(":hover") &&
				!carousel.contains(document.activeElement) &&
				r.bottom > 0 &&
				r.top < innerHeight
			)
				show(1);
		}, 5500);
	});
});

dxOnPageReady(() => {
	document.querySelectorAll(".is-premium-league").forEach((archive) => {
		const label = archive.querySelector("[data-gyms-state-title]");
		if (!label) return;
		const picker = document.createElement("details");
		picker.className = "league-chain-picker";
		const summary = document.createElement("summary");
		summary.setAttribute("aria-label", "Choose gym chain");
		label.before(picker);
		summary.append(label);
		picker.append(summary);
		const options = document.createElement("div");
		options.className = "league-chain-options";
		picker.append(options);
		archive
			.querySelectorAll(".gym-filter-buttons [data-chain]")
			.forEach((original) => {
				const button = document.createElement("button");
				button.type = "button";
				button.textContent = original.textContent;
				button.addEventListener("click", () => {
					original.click();
					picker.open = false;
					summary.focus();
				});
				options.append(button);
			});
		document.addEventListener("click", (e) => {
			if (!picker.contains(e.target)) picker.open = false;
		});
		picker.addEventListener("keydown", (e) => {
			if (e.key === "Escape") {
				picker.open = false;
				summary.focus();
			}
		});
	});
});

// Decode before swapping, then soften the transition without showing a blank frame.
window.dxSetPhoto = async (image, photo) => {
	const token = String((Number(image.dataset.swapToken) || 0) + 1);
	image.dataset.swapToken = token;
const surface=image.closest('.dxb-photo-viewport')||image.parentElement;
	let loader=surface.querySelector('.dx-photo-loader');if(!loader){loader=document.createElement('div');loader.className='dx-photo-loader';loader.setAttribute('role','status');loader.innerHTML='<span class="dx-photo-loader__ring" aria-hidden="true"></span><span>Developing the view…</span>';surface.append(loader);}
	loader.hidden=false;surface.classList.add('dx-photo-is-loading');surface.setAttribute('aria-busy','true');
	const next = new Image();
	next.src = photo.full||photo.image;
	try {
		await next.decode();
	} catch {}
	if (image.dataset.swapToken !== token) return;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	if (!reduced && image.src) {
		try {
			await image.animate([{ opacity: 1 }, { opacity: 0 }], {
				duration: 160,
				fill: "forwards",
			}).finished;
		} catch {}
	}
	if (image.dataset.swapToken !== token) return;
	image.getAnimations().forEach((a) => a.cancel());
	image.src = photo.full||photo.image;
	loader.hidden=true;surface.classList.remove('dx-photo-is-loading');surface.setAttribute('aria-busy','false');
	image.alt = photo.alt || photo.title;
	if (!reduced)
		image.animate(
			[
				{ opacity: 0, transform: "translateX(12px)" },
				{ opacity: 1, transform: "translateX(0)" },
			],
			{ duration: 350, easing: "ease-out" },
		);
};

dxOnPageReady(() => {
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const images = [
		...document.querySelectorAll(
			".story-hero>.dx-project-hero-background,.gym-review-hero__image",
		),
	];
	if (!images.length) return;
	let frame = 0;
	const paint = () => {
		frame = 0;
		images.forEach((image) => {
			const hero = image.closest(".story-hero,.gym-review-hero");
			if (!hero) return;
			const box = hero.getBoundingClientRect();
			if (box.bottom < 0 || box.top > innerHeight) return;
			image.style.setProperty(
				"--dx-hero-shift",
				reduced.matches
					? "0px"
					: Math.max(-65, Math.min(65, -box.top * 0.12)) + "px",
			);
		});
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(paint);
	};
	addEventListener("scroll", schedule, { passive: true });
	addEventListener("resize", schedule);
	reduced.addEventListener("change", schedule);
	paint();
});
// Post-launch motion is event driven and stops after each entrance.
dxOnPageReady(() => {
	if (!document.body.classList.contains("is-frontend")) return;
	const motion = matchMedia("(prefers-reduced-motion: reduce)");
	const header = document.getElementById("header"),
		brand = header?.querySelector(".navbar-brand");
	if (brand) {
		const full = document.createElement("span");
		full.className = "dx-brand-full";
		while (brand.firstChild) full.append(brand.firstChild);
		brand.append(full);
		const short = document.createElement("span");
		short.className = "dx-brand-short";
		short.textContent = "dx.";
		short.setAttribute("aria-hidden", "true");
		brand.append(short);
		const update = () => {
			if (!document.body.classList.contains("nav-open"))
				header.classList.toggle("dx-header-compact", document.documentElement.classList.contains("dx-home-scrolling") ? Boolean(document.querySelector(".is-home-scene-active") && document.querySelector(".is-home-scene-active") !== document.querySelector("[data-home-paths]")?.parentElement.firstElementChild) : scrollY > 10);
		};
		addEventListener("scroll", update, { passive: true });
		update();
	}
	const base =
		document
			.querySelector('script[src*="/themes/dxndre/"]')
			?.src.split("/themes/dxndre/")[0] + "/themes/dxndre/";
	const visual = document.querySelector(".dx-menu__visual"),
		bus = visual?.querySelector(".dx-menu__bus");
	if (bus && base) {
		const loadBus = () => {
			if (!document.body.classList.contains("nav-open") || !bus.dataset.src) return;
			bus.src = bus.dataset.src;
			delete bus.dataset.src;
			busObserver.disconnect();
		};
		const busObserver = new MutationObserver(loadBus);
		busObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
		loadBus();
		const portraits = {
			about: base + "assets/img/menu-portrait.webp",
			fitness: base + "assets/img/fitness-repaired.webp",
		};
		const layers = {};
		Object.entries(portraits).forEach(([key, src]) => {
			const img = new Image();
			img.dataset.src = src;
			img.alt = "";
			img.className = "dx-menu__alternate";
			visual.append(img);
			layers[key] = img;
		});
		let requested = "";
		const swap = async (key) => {
			requested = key;
			const layer = layers[key];
			if (layer) {
				if (!layer.hasAttribute("src")) layer.src = layer.dataset.src;
				try {
					await layer.decode();
				} catch {
					return;
				}
				if (requested !== key) return;
			}
			Object.entries(layers).forEach(([k, img]) =>
				img.classList.toggle("is-active", k === key),
			);
			bus.style.opacity = layer ? "0" : "1";
			visual.classList.toggle("is-colour", key === "buses");
		};
		document.querySelectorAll(".dx-menu__list a").forEach((a) => {
			const key = new URL(a.href).pathname.split("/").filter(Boolean)[0] || "";
			a.addEventListener("pointerenter", () => swap(key));
			a.addEventListener("focus", () => swap(key));
		});
		document
			.querySelector(".dx-menu__list")
			?.addEventListener("pointerleave", () => swap(""));
	}
	const artObserver = new IntersectionObserver(
		(entries) =>
			entries.forEach((e) => {
				if (e.isIntersecting) {
					e.target
						.querySelectorAll(".dx-art-pending")
						.forEach((img) => img.classList.remove("dx-art-pending"));
					artObserver.unobserve(e.target);
				}
			}),
		{ threshold: 0.12 },
	);
	document
		.querySelectorAll("body.home section.text-image")
		.forEach((section) => {
			const img = section.querySelector("figure.enlarge img");
			if (!img) return;
			const fitness = section.classList.contains("dx-fitness-promo");
			if (!fitness && !section.textContent.includes("BUSES")) return;
			if (fitness && base) {
				img.src = base + "assets/img/fitness-repaired.webp";
				img.removeAttribute("srcset");
			}
			img.classList.add("dx-art-reveal");
			if (!fitness) img.classList.add("dx-art-right");
			if (!motion.matches) {
				img.classList.add("dx-art-pending");
				artObserver.observe(section);
			}
		});
	// Animate only the text node, preserving units and accessible final values.
	const counted = new WeakSet();
	const counter = new IntersectionObserver(
		(entries) =>
			entries.forEach((e) => {
				if (!e.isIntersecting) return;
				counter.unobserve(e.target);
				const el = e.target,
					node = [...el.childNodes].find(
						(n) => n.nodeType === 3 && /\d/.test(n.textContent),
					);
				if (!node) return;
				const final = node.textContent;
				el.setAttribute("aria-label", el.textContent);
				if (motion.matches) return;
				const start = performance.now();
				const paint = (now) => {
					if (!el.isConnected) return;
					const t = Math.min(1, (now - start) / 1100),
						ease = 1 - Math.pow(1 - t, 3);
					node.textContent = final.replace(/\d+(?:\.\d+)?/g, (v) =>
						(Number(v) * ease).toFixed(
							v.includes(".") ? v.split(".")[1].length : 0,
						),
					);
					if (t < 1) requestAnimationFrame(paint);
					else node.textContent = final;
				};
				requestAnimationFrame(paint);
			}),
		{ threshold: 0.3 },
	);
	const attachCounters = (root) => {
		root
			.querySelectorAll(
				".league-mosaic-score,.dxf-record-value,.dxf-story-stat .dxf-heading,[data-dx-count]",
			)
			.forEach((el) => {
				if (!counted.has(el)) {
					counted.add(el);
					counter.observe(el);
				}
			});
	};
	attachCounters(document);
	const mosaic = document.querySelector(".league-mosaic");
	if (mosaic)
		new MutationObserver(() => attachCounters(mosaic)).observe(mosaic, {
			childList: true,
		});
	// Request monochrome text arrows, including text inserted by live results.
	const skipArrowText = (node) => node.parentElement?.closest("script,style,textarea,input,svg");
	const setTextArrows = (node) => {
		if (skipArrowText(node)) return;
		const text = node.data.replace(/([↗↘↙↖⬇⬆↧↓↑→←])[\uFE0E\uFE0F]?/g, "$1\uFE0E");
		if (text !== node.data) node.data = text;
	};
	const arrows = (root) => {
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		while (walker.nextNode()) setTextArrows(walker.currentNode);
	};
	arrows(document.body);
	new MutationObserver((records) => {
		for (const record of records) {
			for (const node of record.addedNodes) {
				if (node.nodeType === Node.ELEMENT_NODE) arrows(node);
				if (node.nodeType === Node.TEXT_NODE) setTextArrows(node);
			}
		}
	}).observe(document.body, { childList: true, subtree: true });
	document.querySelectorAll(".dxb-bad-photo").forEach((el) => {
		const first = el.firstChild;
		if (first?.nodeType === 3)
			first.textContent = first.textContent.replace(/💩\s*/, "💩 ");
	});
});

// CV download intent: expose a GTM custom event and retain GA4 reporting.
// This records a click, not proof that a browser finished saving the PDF.
document.addEventListener("click", (event) => {
	const link = event.target.closest("a[data-cv-download]");
	if (!link) return;
	if (
		typeof window.cmplz_has_consent === "function" &&
		!window.cmplz_has_consent("statistics")
	)
		return;
	const file = new URL(link.href, location.href);
	const download = {
		file_name: file.pathname.split("/").pop(),
		file_extension: "pdf",
		link_url: file.origin + file.pathname,
	};
	window.dataLayer = window.dataLayer || [];
	window.dataLayer.push({ event: "cv_pdf_download", ...download });
	if (typeof window.gtag === "function") {
		window.gtag("event", "cv_download", {
			...download,
			transport_type: "beacon",
		});
	}
});

// One document-wheel controller. Native touch, keyboard and nested scrollers remain native.
// Move on the first wheel event, then soften only the remaining distance.
(() => {
	const reduce = matchMedia("(prefers-reduced-motion: reduce)");
	let frame = 0,
		target = 0,
		lastWritten = 0,
		previousTime = 0;
	const stop = () => {
		cancelAnimationFrame(frame);
		frame = 0;
		previousTime = 0;
	};
	const maximum = () =>
		Math.max(0, document.documentElement.scrollHeight - innerHeight);
	const blocked = () =>
		document.body.classList.contains("nav-open") ||
		document.body.classList.contains("modal-open") ||
		getComputedStyle(document.body).overflowY === "hidden";
	const write = (top) => {
		window.scrollTo({ top, behavior: "instant" });
		lastWritten = scrollY;
	};
	const step = (time) => {
		if (reduce.matches || blocked() || Math.abs(scrollY - lastWritten) > 3) {
			stop();
			return;
		}
		target = Math.max(0, Math.min(maximum(), target));
		const dt = previousTime ? Math.min(time - previousTime, 40) : 16;
		previousTime = time;
		const distance = target - scrollY;
		if (Math.abs(distance) < 1) {
			write(target);
			stop();
			return;
		}
		write(
			scrollY +
				Math.sign(distance) *
					Math.min(
						Math.abs(distance),
						Math.max(1, Math.abs(distance) * (1 - Math.exp(-dt / 80))),
					),
		);
		frame = requestAnimationFrame(step);
	};
	window.addEventListener(
		"wheel",
		(event) => {
			if (
				document.body.classList.contains("page-about") ||
				document.documentElement.classList.contains("dx-home-scrolling") ||
				event.defaultPrevented ||
				!event.cancelable ||
				event.ctrlKey ||
				event.metaKey ||
				reduce.matches ||
				blocked() ||
				Math.abs(event.deltaX) > Math.abs(event.deltaY)
			) {
				stop();
				return;
			}
			// Leave controls and components with their own scroll behaviour in charge.
			for (
				let el = event.target instanceof Element ? event.target : null;
				el && el !== document.body;
				el = el.parentElement
			) {
				if (
					el.matches(
						'input,textarea,select,video,[role="dialog"],[data-native-scroll],[contenteditable]:not([contenteditable="false"])',
					) ||
					(/(auto|scroll)/.test(getComputedStyle(el).overflowY) &&
						el.scrollHeight > el.clientHeight + 1)
				) {
					stop();
					return;
				}
			}
			const limit = maximum();
			if (!event.deltaY || !limit) return;
			if (!frame || Math.abs(scrollY - lastWritten) > 3) {
				stop();
				target = scrollY;
			}
			const delta =
				event.deltaY *
				(event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
			// A change of direction should respond immediately, without the old tail pushing back.
			if (Math.sign(delta) !== Math.sign(target - scrollY)) target = scrollY;
			target = Math.max(0, Math.min(limit, target + delta));
			const distance = target - scrollY;
			if (!distance) {
				stop();
				return;
			}
			event.preventDefault();
			write(scrollY + distance * 0.55);
			if (!frame) frame = requestAnimationFrame(step);
		},
		{ passive: false },
	);
	["pointerdown", "touchstart", "keydown", "click"].forEach((type) =>
		window.addEventListener(type, stop, { passive: true, capture: true }),
	);
	document.addEventListener("visibilitychange", stop);
	reduce.addEventListener("change", stop);
})();

// Localised visual motion: a finite entrance plus scroll-driven portrait translation.
dxOnPageReady(() => {
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const portrait = document.querySelector(".dx-portfolio-hero > img");
	if (portrait) {
		const hero = portrait.closest(".dx-portfolio-hero");
		let frame = 0;
		const update = () => {
			frame = 0;
			const offset = reduced.matches
				? 0
				: Math.max(
						-100,
						Math.min(150, -hero.getBoundingClientRect().top * 0.16),
				  );
			portrait.style.setProperty("--portrait-parallax", offset + "px");
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		addEventListener("scroll", schedule, { passive: true });
		addEventListener("resize", schedule);
		reduced.addEventListener("change", schedule);
		update();
	}
	document.querySelectorAll(".league-chain-picker").forEach((picker) => {
		const label = picker.querySelector("[data-gyms-state-title]");
		if (!label) return;
		const animate = () => {
			label.classList.remove("is-underlining");
			requestAnimationFrame(() =>
				requestAnimationFrame(() => label.classList.add("is-underlining")),
			);
		};
		new MutationObserver(animate).observe(label, {
			childList: true,
			characterData: true,
			subtree: true,
		});
		animate();
	});

});

dxOnPageReady(() => {
	const accounts = [...document.querySelectorAll(".auth.dx-account-photo, .dx-404-hero")];
	if (!accounts.length) return;
	const dateFormat = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/London",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	});
	const timeFormat = new Intl.DateTimeFormat("en-GB", {
		timeZone: "Europe/London",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hourCycle: "h23",
		timeZoneName: "shortOffset",
	});
	const sun = window.DX_LONDON_SUN || {};
	const days = new Map(Object.entries(sun.days || {}));
	const pending = new Set();
	// NOAA's daily solar equations provide an offline fallback for an unusually old cached page.
	const fallback = (key) => {
		const midnight = Date.parse(key + "T00:00:00Z"),
			date = new Date(midnight);
		const year = date.getUTCFullYear(),
			start = Date.UTC(year, 0, 1);
		const yearLength = (Date.UTC(year + 1, 0, 1) - start) / 86400000;
		const gamma =
			((2 * Math.PI) / yearLength) * ((midnight - start) / 86400000);
		const equation =
			229.18 *
			(0.000075 +
				0.001868 * Math.cos(gamma) -
				0.032077 * Math.sin(gamma) -
				0.014615 * Math.cos(2 * gamma) -
				0.040849 * Math.sin(2 * gamma));
		const dec =
			0.006918 -
			0.399912 * Math.cos(gamma) +
			0.070257 * Math.sin(gamma) -
			0.006758 * Math.cos(2 * gamma) +
			0.000907 * Math.sin(2 * gamma) -
			0.002697 * Math.cos(3 * gamma) +
			0.00148 * Math.sin(3 * gamma);
		const lat = (51.5074 * Math.PI) / 180;
		const event = (zenith, rising) => {
			const angle =
				(Math.acos(
					(Math.cos((zenith * Math.PI) / 180) - Math.sin(lat) * Math.sin(dec)) /
						(Math.cos(lat) * Math.cos(dec)),
				) *
					180) /
				Math.PI;
			return (
				midnight +
				(720 - 4 * (-0.1278 + (rising ? angle : -angle)) - equation) * 60000
			);
		};
		return {
			dawn: event(96, true),
			sunrise: event(90.833, true),
			sunset: event(90.833, false),
			dusk: event(96, false),
		};
	};
	const refresh = (key) => {
		if (pending.has(key) || !sun.endpoint) return;
		pending.add(key);
		fetch(sun.endpoint + "?date=" + encodeURIComponent(key), {
			credentials: "same-origin",
		})
			.then((r) => {
				if (!r.ok) throw new Error("Solar data unavailable");
				return r.json();
			})
			.then((data) => {
				if (data.date === key && data.events?.sunrise)
					days.set(key, data.events);
			})
			.catch(() => {})
			.finally(() => {
				setTimeout(() => pending.delete(key), 60000);
			});
	};
	accounts.forEach((auth) => {
		const graphic = auth.querySelector(".graphic-content");
		if (!graphic) return;
		const clock = document.createElement("div");
		clock.className = "dx-london-clock";
		clock.innerHTML =
			'<small>London · Current time</small><time><span class="dx-clock-time"></span><span class="dx-clock-zone"></span></time>';
		const conditions = document.createElement("div");
		conditions.className = "dx-london-conditions";
		conditions.append(clock);
		const weather = document.querySelector("#dx-london-weather-template");
		if (weather?.content) conditions.append(weather.content.cloneNode(true));
		(auth.matches(".dx-404-hero") ? auth : graphic).append(conditions);
		const actions = auth.parentElement.querySelector(".auth-actions");
		if (actions) graphic.append(actions);
		graphic.querySelector("img")?.remove();
		const update = () => {
			const now = new Date(),
				parts = dateFormat.formatToParts(now);
			const part = (t) => parts.find((p) => p.type === t)?.value;
			const key = part("year") + "-" + part("month") + "-" + part("day");
			let events = days.get(key);
			if (!events) {
				events = fallback(key);
				refresh(key);
			}
			const stamp = now.getTime();
			auth.dataset.londonPeriod =
				stamp < events.dawn || stamp >= events.dusk
					? "night"
					: stamp < events.sunrise
					? "dawn"
					: stamp < events.sunset
					? "day"
					: "dusk";
			auth.dataset.solarDate = key;
			auth.dataset.solarSunrise = new Date(events.sunrise).toISOString();
			auth.dataset.solarSunset = new Date(events.sunset).toISOString();
			const formatted = timeFormat.formatToParts(now);
			clock.querySelector(".dx-clock-time").textContent = formatted
				.filter((p) => p.type !== "timeZoneName")
				.map((p) => p.value)
				.join("")
				.trim();
			clock.querySelector(".dx-clock-zone").textContent = (
				formatted.find((p) => p.type === "timeZoneName")?.value || "GMT"
			).replace(/^GMT$/, "GMT+0");
			clock.querySelector("time").dateTime = now.toISOString();
		};
		update();
		setInterval(update, 1000);
		document.addEventListener("visibilitychange", () => {
			if (!document.hidden) update();
		});
	});
});

dxOnPageReady(() => {
	const toggle = document.querySelector("[data-proposal-theme]");
	if (!toggle || toggle.dataset.bound) return;
	const apply = (light) => {
		document.body.classList.toggle("is-light", light);
		toggle.textContent = light ? "Dark mode" : "Light mode";
		toggle.setAttribute("aria-pressed", String(light));
	};
	try {
		apply(localStorage.getItem("dx-proposal-theme") === "light");
	} catch {}
	toggle.addEventListener("click", () => {
		const light = !document.body.classList.contains("is-light");
		apply(light);
		try {
			localStorage.setItem("dx-proposal-theme", light ? "light" : "dark");
		} catch {}
	});
});

dxOnPageReady(() => {
	const chapters = document.querySelectorAll(
		".dx-story-experience .story-chapter",
	);
	if (!chapters.length) return;
	const observer = new IntersectionObserver(
		(entries) =>
			entries.forEach((e) => {
				if (e.isIntersecting) {
					e.target.classList.add("is-visible");
					observer.unobserve(e.target);
				}
			}),
		{ threshold: 0.15 },
	);
	chapters.forEach((e) => observer.observe(e));
});

// A compact contents list makes longer diary entries easier to explore.
dxOnPageReady(() => {
	const story = document.querySelector(".dx-story-sample");
	if (!story) return;
	const chapters = [...story.querySelectorAll(".story-chapter")];
	if (!chapters.length) return;
	const nav = document.createElement("nav");
	nav.className = "dx-story-contents";
	nav.setAttribute("aria-label", "Journey chapters");
	chapters.forEach((chapter, i) => {
		chapter.id = "journey-chapter-" + (i + 1);
		const a = document.createElement("a");
		a.href = "#" + chapter.id;
		a.textContent =
			String(i + 1).padStart(2, "0") +
			" / " +
			(chapter.querySelector("h2")?.textContent || "Chapter");
		nav.append(a);
	});
	chapters[0].before(nav);
});

dxOnPageReady(() => {
	const n118 = document.querySelector(".dx-n118");
	if (n118) {
		const portrait = n118.querySelector(".dx-about-portrait img");
		if (portrait) {
			portrait.src =
				"/wp-content/themes/dxndre/assets/img/fitness-repaired.webp";
			portrait.removeAttribute("srcset");
		}
		n118.querySelectorAll(".dx-about-story-copy").forEach((copy) => {
			const children = Array.from(copy.children);
			let card;
			children.forEach((child) => {
				if (child.matches("a")) return;
				if (child.matches("h3") || !card || !copy.querySelector("h3")) {
					card = document.createElement("article");
					card.className = "dx-training-card";
					copy.insertBefore(card, child);
				}
				card.append(child);
			});
		});
		const slides = document.createElement("div");
		slides.className = "dx-n118-slides";
		slides.setAttribute("aria-hidden", "true");
		slides.dataset.galleryExpanded = "true";
		const galleryPhotos = [
			["/wp-content/uploads/2026/10/dxndre-route-n118-2-768x576.jpg", 0.24],
			["/wp-content/uploads/2026/01/on-the-gym-floor.jpeg", 0.24],
			["/wp-content/themes/dxndre/assets/img/n118-gym-mirrors.webp", 0.65],
			["/wp-content/themes/dxndre/assets/img/n118-night-bus.webp", 0.55],
			["/wp-content/themes/dxndre/assets/img/n118-sunset.webp", 0.7],
		];
		slides.style.setProperty(
			"--dx-n118-gallery-duration",
			`${galleryPhotos.length * 6}s`,
		);
		galleryPhotos.forEach(([src, opacity], index) => {
			const img = document.createElement("img");
			img.src = src;
			img.alt = "";
			img.decoding = "async";
			img.style.setProperty("--dx-n118-photo-opacity", opacity);
			img.style.animationDelay = `${index * 6 - 1.2}s`;
			slides.append(img);
		});
		n118.querySelector(".dx-about-hero").prepend(slides);
	}
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const observer = new IntersectionObserver(
		(entries) =>
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					entry.target.classList.add("is-visible");
					observer.unobserve(entry.target);
				}
			}),
		{ threshold: 0.1 },
	);
	document
		.querySelectorAll(".dx-estimate-next-grid>div,.dx-training-card")
		.forEach((el, i) => {
			if (!reduced.matches) {
				el.classList.add("dx-reveal-ready");
				el.style.transitionDelay = (i % 4) * 90 + "ms";
				observer.observe(el);
			}
		});
	const teaser = document.querySelector("body.home .dx-n118-teaser");
	const section = document.querySelector("body.home .dx-fitness-promo");
	const photo = section?.querySelector("img.wp-image-1877");
	if (
		teaser &&
		photo &&
		section &&
		section.parentElement === teaser.parentElement
	) {
		const pair = document.createElement("div");
		pair.className = "dx-fitness-pair";
		section.before(pair);
		pair.append(section, teaser);
		const figure = document.createElement("figure");
		figure.className = "dx-shared-portrait";
		const sharedImage = photo.cloneNode(true);
		sharedImage.className = "";
		sharedImage.removeAttribute("style");
		figure.append(sharedImage);
		pair.append(figure);
		photo.style.visibility = "hidden";
		let frame = 0;
		function update() {
			frame = 0;
			const box = pair.getBoundingClientRect(),
				sceneScroll = pair.classList.contains("dx-home-scene") ? pair.scrollTop : 0,
				first = section.getBoundingClientRect(),
				height = figure.getBoundingClientRect().height;
			const start = Math.max(0, first.height - height - 70),
				end = Math.max(start, (pair.classList.contains("dx-home-scene") ? pair.scrollHeight : pair.offsetHeight) - height);
			const position = Math.min(
				end,
				Math.max(start, innerHeight - (box.top - sceneScroll) - height),
			);
			figure.style.top = position + "px";
			pair.classList.toggle(
				"is-fitness-colour",
				teaser.getBoundingClientRect().top < innerHeight * 0.65,
			);
		}
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		addEventListener("scroll", schedule, { passive: true });
		addEventListener("resize", schedule);
		addEventListener("dx:journeychange", schedule);
		pair.addEventListener("scroll", schedule, { passive: true });
		addEventListener("dx:homescenechange", schedule);
		figure.querySelector("img").addEventListener("load", schedule);
		update();
	}
});

dxOnPageReady(() => {
	const teaser = document.querySelector(".dx-n118-teaser");
	if (teaser && !teaser.querySelector(".dx-waitlist-link")) {
		const link = document.createElement("a");
		link.className = "dx-cta dx-cta--outline dx-waitlist-link";
		link.href = "/fitness/n118-fitness/";
		link.textContent = "Join the waitlist ↗";
		teaser.append(link);
	}
	if (teaser && !teaser.querySelector(".dx-n118-actions")) {
		const actions = document.createElement("div");
		actions.className = "dx-n118-actions";
		const buttons = Array.from(teaser.children).filter((el) =>
			el.matches("a.dx-cta"),
		);
		if (buttons.length) {
			buttons[0].before(actions);
			buttons.forEach((button) => actions.append(button));
		}
	}
	const portrait = document.querySelector("body.home img.wp-image-1868");
	if (portrait && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
		portrait.classList.add("dx-personal-enter");
		const reveal = new IntersectionObserver(
			(entries) =>
				entries.forEach((e) => {
					if (e.isIntersecting) {
						portrait.classList.add("is-visible");
						reveal.disconnect();
					}
				}),
			{ threshold: 0.1 },
		);
		reveal.observe(portrait);
	}
});

dxOnPageReady(() => {
	const access = document.getElementById("recruiterAccessModal");
	if (access) document.body.append(access);
	const info = document.querySelector("#dxb-lightbox .dxb-lightbox-info");
	if (info && !info.querySelector(".dxb-lightbox-details")) {
		const details = document.createElement("div");
		details.className = "dxb-lightbox-details";
		Array.from(info.children)
			.filter((el) => !el.classList.contains("dxb-lightbox-nav"))
			.forEach((el) => details.append(el));
		info.prepend(details);
	}
});

dxOnPageReady(() => {
	const subject = new URLSearchParams(location.search).get("subject");
	if (
		location.pathname.replace(/\/$/, "") !== "/contact" ||
		!subject?.startsWith("N118 Fitness")
	)
		return;
	const topic = document.querySelector("#ff_3_dropdown");
	const message = document.querySelector("#ff_3_description");
	if (topic) {
		const fitness = Array.from(topic.options).find(
			(option) => option.textContent.trim() === "Fitness",
		);
		if (fitness) {
			topic.value = fitness.value;
			topic.dispatchEvent(new Event("change", { bubbles: true }));
		}
	}
	if (message && !message.value)
		message.value = subject.includes("waitlist")
			? "Please add me to the N118 Fitness waitlist and let me know when coaching becomes available."
			: "I would like to find out more about N118 Fitness coaching.";
});

// Scroll depth for the calculator frame; relative positioning keeps fixed dialogs in the viewport.
dxOnPageReady(() => {
	const calculator = document.querySelector(".pricing-calculator");
	if (!calculator) return;
	const frame = calculator.querySelector(".calculator-step-container");
	if (!frame) return;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	calculator.classList.add("dx-calculator-parallax");
	let scheduled = false;
	let visible = true;
	const paint = () => {
		scheduled = false;
		if (reduced.matches) {
			calculator.style.setProperty("--dx-calculator-drift", "0px");
			return;
		}
		if (!visible) return;
		const rect = calculator.getBoundingClientRect();
		const narrow = innerWidth < 768;
		const distance = -Math.max(0, scrollY) * (narrow ? 0.08 : 0.14);
		const drift = Math.max(narrow ? -100 : -180, Math.min(0, distance));
		calculator.style.setProperty(
			"--dx-calculator-drift",
			drift.toFixed(1) + "px",
		);
	};
	const schedule = () => {
		if (!scheduled) {
			scheduled = true;
			requestAnimationFrame(paint);
		}
	};
	const observer = new IntersectionObserver(
		(entries) => {
			visible = entries[0].isIntersecting;
			if (visible) schedule();
		},
		{ rootMargin: "150px" },
	);
	observer.observe(calculator);
	addEventListener("scroll", schedule, { passive: true });
	addEventListener("resize", schedule, { passive: true });
	reduced.addEventListener("change", schedule);
	paint();
});

dxOnPageReady(() => {
	initFaqMotion();
	initFooterScrollMotion();
	initN118PortraitMotion();
	initPhotoOrbit();
	initInstagramProfiles();
	initContactCanvas();
	initServicesHover();
	initServiceIndexMotion();
	initFitnessStory();
	initCalculatorExperience();
	initAccountSky();
	initPhotoWatermarks();
});

// October 26: local editorial and browsing refinements, kept in the theme entry.
dxOnPageReady(() => {
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const scoreTone = (value) => {
		if (
			value == null ||
			String(value).trim() === "" ||
			!Number.isFinite(Number(value))
		)
			return "#bbb";
		const n = Number(value) * 10;
		return (
			[
				[85, "#b9eaff"],
				[71, "#6ed9c5"],
				[57, "#82c995"],
				[43, "#e5a653"],
				[29, "#ef8585"],
				[15, "#d85b70"],
				[0, "#8c354b"],
			].find(([threshold]) => n >= threshold)?.[1] || "#bbb"
		);
	};
	const el = (tag, cls = "", text = "") => {
		const n = document.createElement(tag);
		n.className = cls;
		n.textContent = text;
		return n;
	};
	const reveal = new IntersectionObserver(
		(entries) =>
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					entry.target.classList.add("is-visible");
					reveal.unobserve(entry.target);
				}
			}),
		{ threshold: 0.12 },
	);
	const watchReveal = (n) => {
		if (reduced.matches) n.classList.add("is-visible");
		else reveal.observe(n);
	};

	// Facilities remain readable with shape-based icons as well as status text.
	const icons = {
		gym: "M4 9v6m3-8v10m10-10v10m3-8v6M7 12h10",
		swim: "M3 18q3-3 6 0t6 0t6 0M3 22q3-3 6 0t6 0t6 0M6 13l5-5 4 3 4-1M15 5a2 2 0 1 0 0-.1",
		spa: "M7 13c-4 4 0 8 5 8s9-4 5-8M8 3c-3 4 3 4 0 8m5-8c-3 4 3 4 0 8m5-8c-3 4 3 4 0 8",
		cafe: "M4 8h13v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm13 1h2a3 3 0 0 1 0 6h-2M7 2v3m5-3v3",
		parking: "M5 3h14v18H5Zm5 14V7h3a3 3 0 0 1 0 6h-3",
		padel: "M9 15 4 20l-1-1 5-5m1 1c-3-3-2-7 1-10s7-4 10-1 2 7-1 10-7 4-10 1Zm2-6h.01m4-2h.01m-2 5h.01m4-2h.01",
	};
	document.querySelectorAll(".gym-review-facility").forEach((card) => {
		const name = card.textContent.toLowerCase();
		const key = /swim|wet/.test(name)
			? "swim"
			: /spa|sauna/.test(name)
			? "spa"
			: /caf|club|work/.test(name)
			? "cafe"
			: /park/.test(name)
			? "parking"
			: /padel/.test(name)
			? "padel"
			: "gym";
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.setAttribute("viewBox", "0 0 24 24");
		svg.setAttribute("class", "dx-facility-icon");
		svg.setAttribute("aria-hidden", "true");
		const path = document.createElementNS(svg.namespaceURI, "path");
		path.setAttribute("d", icons[key]);
		svg.append(path);
		card.prepend(svg);
	});

	// Table view shares the existing league's matching, sorting and full review links.
	const archive = document.querySelector(".is-premium-league");
	if (archive) {
		const switcher = archive.querySelector(".league-view-switch"),
			mosaic = archive.querySelector(".league-mosaic"),
			cards = [...archive.querySelectorAll("[data-gym-card]")];
		cards.forEach((card) => {
			const a = el("a", "league-row-read", "Read ↗");
			a.href = card.dataset.link;
			a.setAttribute("aria-label", `Read ${card.dataset.branchLabel} review`);
			card.append(a);
		});
		if (switcher && mosaic) {
			const tableButton = el("button", "", "Table");
			tableButton.type = "button";
			tableButton.setAttribute("aria-pressed", "false");
			switcher.append(tableButton);
			const host = el("div", "dx-league-table-scroll");
			host.tabIndex = 0;
			host.hidden = true;
			host.setAttribute("role", "region");
			host.setAttribute("aria-label", "Gym review table");
			mosaic.after(host);
			const tableCategories = [
				{ key: "gym", label: "Gym" },
				{ key: "swim", label: "Swimming & wetside" },
				{ key: "spa", label: "Spa / sauna" },
				{ key: "cafe", label: "Café / clubroom" },
				{ key: "clean", label: "Cleanliness & maintenance" },
				{ key: "parking", label: "Parking" },
			];
			const tableScore = (raw) => {
				if (raw === "unavailable") return { label: "Unavailable", value: null };
				if (raw === null || raw === undefined || (typeof raw === "string" && raw.trim() === "") || !["number", "string"].includes(typeof raw))
					return { label: "Not assessed", value: null };
				const value = Number(raw);
				return Number.isFinite(value) && value >= 0 && value <= 10
					? { label: `${value}/10`, value }
					: { label: "Not assessed", value: null };
			};
			const categoryName = (key, chain) => {
				if (key === "spa") return chain === "gymbox" ? "Sauna facilities" : "Spa retreat";
				if (key === "cafe") return chain === "davidlloyds" ? "Clubroom" : "Café & work area";
				return tableCategories.find((category) => category.key === key).label;
			};
			const renderTable = () => {
				if (!archive.classList.contains("is-table-view")) return;
				const table = el("table", "dx-league-table"),
					caption = el("caption", "", "Gym league — all category scores / current filters and sort order. Scroll across to explore.");
				table.append(caption);
				const head = el("thead"), tr = el("tr");
				["Rank", "Branch", "Chain / location", "Overall", ...tableCategories.map((category) => category.label), "Visited", "Review"].forEach((label) => {
					const th = el("th", "", label);
					th.scope = "col";
					tr.append(th);
				});
				head.append(tr);
				table.append(head);
				const body = el("tbody");
				[...mosaic.querySelectorAll("a.league-mosaic-tile")].forEach((tile) => {
					const card = cards.find((c) => c.dataset.link === tile.getAttribute("href") || c.dataset.link === tile.href);
					if (!card) return;
					const row = el("tr");
					row.append(el("td", "dx-table-rank", card.querySelector(".league-rank")?.textContent || "—"));
					const branch = el("th", "dx-table-branch", card.dataset.branchLabel);
					branch.scope = "row";
					row.append(branch);
					row.append(el("td", "dx-table-location", `${card.dataset.chainLabel} · ${card.querySelector(".dx-gym-card__subtitle")?.textContent.replace("📍", "").trim() || ""}`));
					const overall = el("td", "dx-table-score dx-table-overall", card.dataset.overallLabel);
					overall.style.setProperty("--score-tone", scoreTone(card.dataset.overall));
					row.append(overall);
					let scores = {};
					try { scores = JSON.parse(card.dataset.scoreStates || "{}"); } catch {}
					tableCategories.forEach(({ key }) => {
						const raw = Object.prototype.hasOwnProperty.call(scores, key) ? scores[key] : card.dataset[`${key}Score`];
						const score = tableScore(raw), name = categoryName(key, card.dataset.chain);
						const cell = el("td", score.value === null ? "dx-table-unassessed" : "dx-table-category", score.label);
						cell.setAttribute("aria-label", `${name}: ${score.label}`);
						cell.title = `${name}: ${score.label}`;
						if (score.value !== null) cell.style.setProperty("--score-tone", scoreTone(score.value));
						row.append(cell);
					});
					row.append(el("td", "dx-table-visited", card.dataset.visitedLabel || "—"));
					const td = el("td"), a = el("a", "", "Read ↗");
					a.href = card.dataset.link;
					a.setAttribute("aria-label", `Read ${card.dataset.branchLabel} review`);
					td.append(a);
					row.append(td);
					body.append(row);
				});
				table.append(body);
				host.replaceChildren(table);
			};
			tableButton.addEventListener("click", () => {
				[...switcher.querySelectorAll("button")]
					.find((b) => b.textContent === "Grid")
					?.click();
				archive.classList.add("is-table-view");
				host.hidden = false;
				switcher
					.querySelectorAll("button")
					.forEach((b) =>
						b.setAttribute("aria-pressed", String(b === tableButton)),
					);
				renderTable();
			});
			switcher.addEventListener("click", (event) => {
				const b = event.target.closest("button");
				if (b && b !== tableButton) {
					archive.classList.remove("is-table-view");
					host.hidden = true;
					tableButton.setAttribute("aria-pressed", "false");
				}
			});
			const observeTiles = () => {
				mosaic
					.querySelectorAll(".league-mosaic-tile:not(.dx-grid-reveal)")
					.forEach((n) => {
						n.classList.add("dx-grid-reveal");
						watchReveal(n);
					});
				renderTable();
			};
			new MutationObserver(observeTiles).observe(mosaic, { childList: true });
			observeTiles();
		}
	}

	// A compact swipe deck replaces mobile service disclosures; desktop tabs are preserved.
	const accordion = document.querySelector("body.home #servicesAccordion");
	if (accordion) {
		const wide = matchMedia("(min-width:992px)");
		const mobile = () => {
			accordion.classList.toggle("dx-mobile-services", !wide.matches);
			accordion.querySelectorAll(".accordion-button").forEach((button) => {
				if (!wide.matches) {
					button.setAttribute("aria-expanded", "true");
					button.tabIndex = -1;
				} else button.removeAttribute("tabindex");
			});
		};
		wide.addEventListener("change", mobile);
		mobile();
		accordion.addEventListener(
			"click",
			(event) => {
				if (!wide.matches && event.target.closest(".accordion-button")) {
					event.preventDefault();
					event.stopImmediatePropagation();
				}
			},
			true,
		);
	}
	const personal = [...document.querySelectorAll("body.home h3")].find((n) =>
		/Work Hard/.test(n.textContent),
	);
	if (personal) {
		personal.closest("section")?.classList.add("dx-personal-life");
		personal.closest(".wp-block-column")?.classList.add("dx-personal-copy");
	}
	document.querySelectorAll("h2,h3,.dx-private-gate__intro").forEach((h) => {
		const phrase = "The potential beyond it.";
		if (
			h.textContent.includes(phrase) &&
			!h.querySelector(".dx-gold-underline")
		) {
			const before = h.textContent.split(phrase)[0];
			h.replaceChildren(document.createTextNode(before));
			const span = el("span", "dx-gold-underline", phrase);
			h.append(span);
			watchReveal(span);
		}
	});
	document
		.querySelectorAll(
			".service-detail-form input:not([type=checkbox]):not([type=radio]):not([type=hidden]),.service-detail-form textarea",
		)
		.forEach((input) => {
			const label = input.id
				? document.querySelector(`label[for="${CSS.escape(input.id)}"]`)
				: null;
			if (label) {
				const name = label.textContent.trim().replace(/\s+/g, " ");
				input.placeholder = name;
				input.setAttribute("aria-label", name);
				label.classList.add("dx-placeholder-label");
			}
		});

	// Project photographs sit behind the existing, untouched portrait graphic.
	const portfolio = document.querySelector(".dx-portfolio-hero"),
		slides = window.DX_PROJECT_SLIDES;
	if (portfolio && Array.isArray(slides) && slides.length) {
		const layer = el("div", "dx-project-slides");
		layer.setAttribute("aria-hidden", "true");
		slides.forEach((photo, i) => {
			const image = el("img");
			image.src = photo.src;
			image.alt = "";
			image.decoding = "async";
			image.loading = i ? "lazy" : "eager";
			image.classList.toggle("is-active", i === 0);
			layer.append(image);
		});
		portfolio.prepend(layer);
		let index = 0,
			paused = reduced.matches;
		const toggle = el(
			"button",
			"dx-project-slides-toggle",
			paused ? "Play slideshow" : "Pause slideshow",
		);
		toggle.type = "button";
		toggle.setAttribute("aria-pressed", String(paused));
		toggle.addEventListener("click", () => {
			paused = !paused;
			dxSlideshowControl(toggle, paused);
			toggle.setAttribute("aria-pressed", String(paused));
		});
		portfolio.append(toggle);
		setInterval(() => {
			if (paused || document.hidden) return;
			layer.children[index].classList.remove("is-active");
			index = (index + 1) % layer.children.length;
			layer.children[index].classList.add("is-active");
		}, 6500);
		reduced.addEventListener("change", () => {
			paused = reduced.matches;
			dxSlideshowControl(toggle, paused);
			toggle.setAttribute("aria-pressed", String(paused));
		});
	}

	const calculator = document.querySelector(".pricing-calculator");
	if (calculator) {
		const monthly = () =>
			calculator.querySelector('input[name="service"][value="retainer"]')
				?.checked === true;
		const syncMonthly = () => {
			const active = monthly();
			calculator.dataset.monthlyRetainer = String(active);
			calculator
				.querySelectorAll("[data-open-payment]")
				.forEach((b) => (b.hidden = active));
			const dialog = calculator.querySelector(".dx-payment-dialog");
			if (active && dialog?.open) dialog.close();
			if (active) {
				const full = calculator.querySelector(
					'input[name="payment_plan"][value="full"]',
				);
				if (full && !full.checked) {
					full.checked = true;
					full.dispatchEvent(new Event("change", { bubbles: true }));
				}
			}
		};
		calculator.addEventListener("change", syncMonthly);
		calculator.addEventListener(
			"click",
			(event) => {
				if (monthly() && event.target.closest("[data-open-payment]")) {
					event.preventDefault();
					event.stopImmediatePropagation();
				}
			},
			true,
		);
		new MutationObserver(syncMonthly).observe(calculator, {
			attributes: true,
			attributeFilter: ["data-step"],
		});
		syncMonthly();
		const modal = calculator.querySelector(".email-quote-modal");
		if (modal) {
			const name = modal.querySelector("[name=name]"),
				email = modal.querySelector("[name=email]"),
				send = modal.querySelector(".send-email-confirm");
			const valid = () => {
				const okay =
					!!name?.value.trim() && !!email?.value.trim() && email.validity.valid;
				send?.classList.toggle("dx-invalid-details", !okay);
				return okay;
			};
			modal.addEventListener("input", valid);
			send?.addEventListener(
				"click",
				(event) => {
					if (!valid()) {
						event.preventDefault();
						event.stopImmediatePropagation();
						const field = !name.value.trim() ? name : email;
						field.reportValidity();
						field.focus();
					}
				},
				true,
			);
			valid();
		}
		let queued = false;
		const paint = () => {
			queued = false;
			const y = reduced.matches ? 0 : Math.max(0, scrollY);
			document
				.querySelector(".calculator-heading")
				?.style.setProperty(
					"--dx-pricing-drift",
					`${Math.min(180, y * 0.2)}px`,
				);
			const media =
				calculator.querySelector(".calculator-hero-media") ||
				document.querySelector(".calculator-hero-media");
			if (media) media.style.translate = `0 ${Math.min(400, y * 0.48)}px`;
		};
		const schedule = () => {
			if (!queued) {
				queued = true;
				requestAnimationFrame(paint);
			}
		};
		addEventListener("scroll", schedule, { passive: true });
		addEventListener("resize", schedule);
		reduced.addEventListener("change", schedule);
		paint();
	}
});

dxOnPageReady(() => {
	const deck = document.querySelector("#servicesAccordion");
	if (deck) {
		deck.setAttribute("role", "region");
		deck.setAttribute("aria-label", "Browse services");
		deck.querySelectorAll(".accordion-header").forEach((h) => {
			const b = h.querySelector("button");
			if (b && !h.querySelector(".dx-service-card-title")) {
				const title = document.createElement("span");
				title.className = "dx-service-card-title";
				title.textContent = b.textContent.trim();
				h.append(title);
				b.setAttribute("aria-hidden", "true");
			}
		});
		const hint = document.createElement("p");
		hint.className = "dx-services-swipe-hint";
		hint.textContent = "Swipe to explore services →";
		deck.prepend(hint);
	}
	const calc = document.querySelector(".pricing-calculator");
	if (calc) {
		const styleActions = () =>
			calc.querySelectorAll("button").forEach((b) => {
				if (
					/^(Compare packages|Add personalisation|Edit personalisation)$/i.test(
						b.textContent.trim(),
					)
				)
					b.classList.add("dx-padded-action");
			});
		new MutationObserver(styleActions).observe(calc, {
			childList: true,
			subtree: true,
		});
		styleActions();
	}
});

dxOnPageReady(() => {
	const personal = document.querySelector("body.home .dx-personal-life");
	const ticker = personal?.querySelector(":scope>.footline-ticker");
	if (ticker) personal.after(ticker);
	const bus = [...document.querySelectorAll("body.home h3")].find((h) =>
		h.textContent.includes("// BUSES"),
	);
	bus?.closest("section")?.classList.add("dx-bus-feature");
});

dxOnPageReady(() => {
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const menu = document.querySelector(".dx-menu__content");
	if (menu) {
		const title = menu.querySelector(".dx-menu__title");
		if (title) title.textContent = "Explore.";
		const home = [...menu.querySelectorAll(".dx-menu__list > li > a")].find(
			(a) => new URL(a.href, location.href).pathname === "/",
		);
		if (home) {
            home.setAttribute("aria-label", "Home");
            home.innerHTML = '<svg class="dx-home-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/></svg>';
        }
	}
	const cover = document.querySelector("body.home .cover-content");
	if (cover) {
		if (!cover.querySelector(".dx-cover-fitness")) {
			const line = document.createElement("p");
			line.className = "dx-cover-fitness";
			const link = document.createElement("a");
			link.href = "/n118-fitness/";
			link.textContent = "N118 Fitness / A new chapter in personal growth ↗";
			line.append(link);
			(cover.querySelector(".wp-block-group__inner-container") || cover).append(
				line,
			);
		}
		if (!reduced.matches && !document.querySelector("body.page-template-page-homepage #main .hero-background .hero-foreground > img")) {
			const nodes = [
				...new Set(
					cover.querySelectorAll(
						".headline,h2,p,.button-container,.buttons-container,.wp-block-buttons",
					),
				),
			];
			nodes.forEach((node, i) =>
				node.animate(
					[
						{ opacity: 0, transform: "translate3d(0,24px,0)" },
						{ opacity: 1, transform: "translate3d(0,0,0)" },
					],
					{
						duration: 900,
						delay: 120 + i * 105,
						easing: "cubic-bezier(.22,1,.36,1)",
						fill: "both",
					},
				),
			);
		}
	}
	document
		.querySelectorAll('.service-detail:not(.service-detail--photography) .service-detail-form button[type="submit"]')
		.forEach((button) => {
			if (button.querySelector(".dx-send-icon")) return;
			const ns = "http://www.w3.org/2000/svg",
				svg = document.createElementNS(ns, "svg"),
				path = document.createElementNS(ns, "path");
			svg.classList.add("dx-send-icon");
			svg.setAttribute("viewBox", "0 0 24 24");
			svg.setAttribute("aria-hidden", "true");
			svg.setAttribute("fill", "none");
			svg.setAttribute("stroke", "currentColor");
			svg.setAttribute("stroke-width", "1.5");
			path.setAttribute("d", "m3 10 18-7-7 18-4-7-7-4Zm7 4L21 3");
			svg.append(path);
			button.append(svg);
		});
});

// Review chapters change the full viewport canvas, matching the portfolio story treatment.
dxOnPageReady(() => {
	const review = document.querySelector('body.single-gym-review .gym-review-editorial');
	if (!review || review.dataset.canvasInitialised) return;
	review.dataset.canvasInitialised = 'true';
	const chapters = [...review.querySelectorAll(':scope > [data-gym-scene]')];
	const layers = [...review.querySelectorAll('[data-gym-canvas]')];
	if (!chapters.length || !layers.length) return;
	const nav = document.createElement('nav');
	nav.className = 'dx-section-nav dx-review-section-nav';
	nav.setAttribute('aria-label', 'Gym review chapters');
	const title = review.querySelector('.gym-review-hero__title');
	const header = document.getElementById('header');
	const railTitle = document.createElement('p');
	railTitle.className = 'dx-review-rail-title';
	const name = document.createElement('span');
	name.className = 'dx-rail-name';
	const nameText = document.createElement('span');
	nameText.textContent = title?.textContent.trim() || '';
	name.append(nameText);
	railTitle.append(name);
	railTitle.setAttribute('aria-hidden', 'true');
	const chain = document.createElement('span');
	chain.className = 'dx-review-rail-chain';
	chain.textContent = review.dataset.gymChain || '';
	chain.hidden = !chain.textContent;
	railTitle.prepend(chain);
	const links = [];
	chapters.forEach((chapter, index) => {
		const label = chapter.dataset.gymChapter;
		if (!label) return;
		if (!chapter.id) chapter.id = `gym-review-chapter-${index + 1}`;
		const link = document.createElement('a');
		link.href = `#${chapter.id}`;
		link.style.setProperty('--chapter-enter-delay', `${index * 55}ms`);
		link.setAttribute('aria-label', label);
		const text = document.createElement('span');
		text.textContent = label;
		link.append(text);
		link.addEventListener('click', (event) => {
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			chapter.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
			history.replaceState(null, '', link.href);
		});
		nav.append(link);
		links.push({ chapter, link });
	});
	if (links.length) {
		const slot = document.createElement('div');
		slot.className = 'container dx-section-nav-slot dx-review-section-nav-slot';
		slot.append(nav);
		chapters[0].after(slot);
		initServiceIndexMotion();
		const back = review.querySelector('.gym-review-back')?.cloneNode(true);
		if (back) {
			const heading = document.createElement('div');
			heading.className = 'dx-review-rail-heading';
			back.className = 'dx-review-rail-back';
			heading.append(railTitle, back);
			nav.prepend(heading);
		}
	}
	const reviewFooter = document.querySelector('.site-footer');
	let frame = 0;
	let activeScene = '';
	const paint = () => {
		frame = 0;
		const readingLine = innerHeight * .42;
		if (title) {
			const top = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
			railTitle.classList.toggle('is-visible', title.getBoundingClientRect().bottom <= top);
		}
		let active = chapters[0];
		for (const chapter of chapters) {
			if (chapter.getBoundingClientRect().top <= readingLine) active = chapter;
			else break;
		}
		const scene = active.dataset.gymScene;
		if (scene !== activeScene) {
			activeScene = scene;
			layers.forEach((layer) => layer.classList.toggle('is-active', layer.dataset.gymCanvas === scene));
			review.dataset.activeScene = scene;
		}
		links.forEach(({ chapter, link }) => {
			if (chapter === active) link.setAttribute('aria-current', 'location');
			else link.removeAttribute('aria-current');
		});
		const bounds = review.getBoundingClientRect();
		const footerCollision = reviewFooter && reviewFooter.getBoundingClientRect().top <= nav.getBoundingClientRect().bottom + 24;
		nav.classList.toggle('is-outside-review', Boolean(footerCollision) || bounds.bottom < innerHeight * .25 || bounds.top > innerHeight * .75);
	};
	const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule, { passive: true });
	addEventListener('pageshow', schedule);
	paint();
});



dxOnPageReady(() => {
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const titles = document.querySelectorAll('.dx-review-rail-title .dx-rail-name, .dx-project-rail-title .dx-rail-name');
	if (!titles.length) return;
	const animations = new Map();
	const update = (title) => {
		const text = title.firstElementChild;
		const overflow = Math.ceil(text.getBoundingClientRect().width - title.clientWidth);
		const distance = !reducedMotion.matches && title.clientWidth > 0 ? Math.max(0, overflow) : 0;
		if (animations.get(title)?.distance === distance) return;
		animations.get(title)?.animation?.cancel();
		const animation = distance ? text.animate([
			{ translate: '0 0', offset: 0 },
			{ translate: '0 0', offset: .16 },
			{ translate: `-${distance}px 0`, offset: .84 },
			{ translate: `-${distance}px 0`, offset: 1 },
		], { duration: Math.max(3200, distance * 34), iterations: Infinity, direction: 'alternate', easing: 'linear' }) : null;
		animations.set(title, { distance, animation });
	};
	const observer = new ResizeObserver(entries => entries.forEach(({ target }) => update(target.closest('.dx-rail-name'))));
	titles.forEach((title) => {
		observer.observe(title);
		observer.observe(title.firstElementChild);
	});
	reducedMotion.addEventListener('change', () => titles.forEach(update));
});

// The waterfront is fixed to the viewport and revealed only beside the next steps.
dxOnPageReady(() => {
	const section = document.querySelector("body.proposal .dx-estimate-next");
	if (!section || document.querySelector(".dx-proposal-waterfront")) return;
	const scene = document.createElement("div");
	scene.className = "dx-proposal-waterfront";
	scene.setAttribute("aria-hidden", "true");
	document.body.prepend(scene);
	document.body.classList.add("has-proposal-waterfront");
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	let frame = 0;
	const paint = () => {
		frame = 0;
		const rect = section.getBoundingClientRect();
		const visible = rect.top < innerHeight * 0.9 && rect.bottom > innerHeight * 0.12;
		scene.classList.toggle("is-visible", visible);
		const drift = reduced.matches ? 0 : Math.max(-28, Math.min(28, (innerHeight / 2 - (rect.top + rect.height / 2)) * 0.045));
		scene.style.setProperty("--waterfront-drift", `${drift.toFixed(2)}px`);
	};
	const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
	addEventListener("scroll", schedule, { passive: true });
	addEventListener("resize", schedule, { passive: true });
	addEventListener("pageshow", schedule);
	reduced.addEventListener("change", schedule);
	paint();
});


// Authenticated client workspace: saved colour preference and accessible navigation.
document.addEventListener('DOMContentLoaded', () => {
	const shell = document.querySelector('[data-dxcp-shell]');
	if (!shell) return;
	const root = document.documentElement;
	const colourPreference = matchMedia('(prefers-color-scheme: dark)');
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const themeButton = shell.querySelector('[data-dxcp-theme]');
	let chosenTheme = null;
	let themeTimer;
	try {
		const savedTheme = localStorage.getItem('dxcp-theme');
		if (savedTheme === 'light' || savedTheme === 'dark') chosenTheme = savedTheme;
	} catch (_) {
		// Cookie-backed preference remains available when browser storage is restricted.
	}
	if (!chosenTheme && ['light', 'dark'].includes(root.dataset.dxcpTheme)) chosenTheme = root.dataset.dxcpTheme;
	const applyTheme = (theme, save = false, animate = false) => {
		if (animate && !reducedMotion.matches) {
			clearTimeout(themeTimer);
			root.classList.add('dxcp-theme-changing');
			themeTimer = setTimeout(() => root.classList.remove('dxcp-theme-changing'), 450);
		}
		root.dataset.dxcpTheme = theme;
		if (themeButton) {
			const dark = theme === 'dark';
			themeButton.setAttribute('aria-pressed', String(dark));
			themeButton.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
			const label = themeButton.querySelector('[data-dxcp-theme-label]');
			if (label) label.textContent = `${dark ? 'Light' : 'Dark'} mode`;
		}
		if (!save) return;
		chosenTheme = theme;
		try {
			localStorage.setItem('dxcp-theme', theme);
		} catch (_) {
			// The preference cookie also prevents a colour flash on later requests.
		}
		document.cookie = `dxcp_theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
	};
	applyTheme(chosenTheme || (colourPreference.matches ? 'dark' : 'light'));
	themeButton?.addEventListener('click', () => applyTheme(root.dataset.dxcpTheme === 'dark' ? 'light' : 'dark', true, true));
	colourPreference.addEventListener('change', () => {
		if (!chosenTheme) applyTheme(colourPreference.matches ? 'dark' : 'light', false, true);
	});
	window.addEventListener('storage', (event) => {
		if (event.key !== 'dxcp-theme') return;
		chosenTheme = ['light', 'dark'].includes(event.newValue) ? event.newValue : null;
		applyTheme(chosenTheme || (colourPreference.matches ? 'dark' : 'light'), false, true);
	});

	const toggle = shell.querySelector('[data-dxcp-menu]');
	const sidebar = shell.querySelector('.dxcp-sidebar');
	const portalMobile = matchMedia('(width < 992px)');
	const setMenu = (open) => {
		const mobileOpen = portalMobile.matches && open;
		shell.classList.toggle('is-menu-open', mobileOpen);
		document.body.classList.toggle('dxcp-menu-open', mobileOpen);
		if (sidebar) {
			sidebar.inert = portalMobile.matches && !mobileOpen;
			if (portalMobile.matches) sidebar.setAttribute('aria-hidden', String(!mobileOpen));
			else sidebar.removeAttribute('aria-hidden');
		}
		toggle?.setAttribute('aria-expanded', String(mobileOpen));
		toggle?.setAttribute('aria-label', mobileOpen ? 'Close workspace menu' : 'Open workspace menu');
		if (mobileOpen) sidebar?.querySelector('[aria-current]')?.focus();
	};
	setMenu(false);
	portalMobile.addEventListener('change', () => setMenu(false));
	toggle?.addEventListener('click', () => setMenu(!shell.classList.contains('is-menu-open')));
	shell.querySelector('[data-dxcp-close]')?.addEventListener('click', () => {
		setMenu(false);
		toggle?.focus();
	});
	document.addEventListener('keydown', (event) => {
		if (!shell.classList.contains('is-menu-open') || !sidebar) return;
		if (event.key === 'Escape') {
			setMenu(false);
			toggle?.focus();
		}
		if (event.key === 'Tab') {
			const controls = [...sidebar.querySelectorAll('a[href], button:not([disabled]), summary')].filter((item) => item.getClientRects().length);
			const first = controls[0];
			const last = controls.at(-1);
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last?.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first?.focus();
			}
		}
	});
	const selectView = (section, focus = true) => {
		const view = [...shell.querySelectorAll('[data-dxcp-view]')].find((item) => item.dataset.dxcpView === section);
		if (!view) return false;
		shell.querySelectorAll('.dxcp-notice:not(.dxcp-notice--demo)').forEach((notice) => { notice.hidden = true; });
		shell.querySelectorAll('[data-dxcp-view]').forEach((item) => { item.hidden = item !== view; });
		shell.querySelectorAll('[data-dxcp-nav]').forEach((item) => {
			if (item.dataset.dxcpNav === section) item.setAttribute('aria-current', 'page');
			else item.removeAttribute('aria-current');
		});
		const link = [...shell.querySelectorAll('[data-dxcp-nav]')].find((item) => item.dataset.dxcpNav === section);
		const breadcrumb = shell.querySelector('[data-dxcp-breadcrumb]');
		if (breadcrumb) breadcrumb.textContent = link?.querySelector('span')?.textContent || section;
		const context = shell.querySelector('.dxcp-project-switch input[name="section"]');
		if (context) context.value = section;
		setMenu(false);
		if (!reducedMotion.matches) view.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 250, easing: 'ease-out' });
		if (focus) view.focus({ preventScroll: true });
		return true;
	};
	shell.querySelectorAll('[data-dxcp-nav]').forEach((link) => link.addEventListener('click', (event) => {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
		if (![...shell.querySelectorAll('[data-dxcp-view]')].some((view) => view.dataset.dxcpView === link.dataset.dxcpNav)) return;
		event.preventDefault();
		history.pushState({}, '', link.href);
		selectView(link.dataset.dxcpNav);
		window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
	}));
	window.addEventListener('popstate', () => selectView(new URL(location.href).searchParams.get('section') || 'overview'));
	const projectSelect = shell.querySelector('[data-dxcp-project]');
	if (projectSelect) {
		const projectGo = shell.querySelector('.dxcp-project-go');
		if (projectGo) projectGo.hidden = true;
		projectSelect.addEventListener('change', () => projectSelect.form.requestSubmit());
	}
	shell.querySelectorAll('form[method="post"]').forEach((form) => form.addEventListener('submit', (event) => {
		if (event.defaultPrevented) return;
		const button = event.submitter || form.querySelector('button[type="submit"]');
		if (!button) return;
		// Native submission still carries the selected submitter's action and value.
		setTimeout(() => {
			button.disabled = true;
			button.dataset.originalText = button.textContent;
			button.textContent = 'Saving…';
			form.setAttribute('aria-busy', 'true');
		}, 0);
	}));

	const search = shell.querySelector('[data-dxcp-ticket-search]');
	let filter = 'all';
	const applyTicketFilter = () => {
		const query = (search?.value || '').toLowerCase().trim();
		let visible = 0;
		shell.querySelectorAll('[data-dxcp-ticket-status]').forEach((row) => {
			const closed = ['resolved', 'closed', 'cancelled'].includes(row.dataset.dxcpTicketStatus);
			row.hidden = !(filter === 'all' || (filter === 'closed' ? closed : !closed)) || !(row.dataset.dxcpTicketTitle || '').toLowerCase().includes(query);
			if (!row.hidden) visible++;
		});
		const empty = shell.querySelector('[data-dxcp-ticket-empty]');
		if (empty) empty.hidden = visible > 0;
	};
	search?.addEventListener('input', applyTicketFilter);
	shell.querySelectorAll('[data-dxcp-ticket-filter]').forEach((button) => button.addEventListener('click', () => {
		filter = button.dataset.dxcpTicketFilter;
		shell.querySelectorAll('[data-dxcp-ticket-filter]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
		applyTicketFilter();
	}));
});

window.addEventListener('pageshow', () => {
	document.querySelectorAll('[data-dxcp-shell] button[data-original-text]').forEach((button) => {
		button.disabled = false;
		button.textContent = button.dataset.originalText;
		button.form?.removeAttribute('aria-busy');
	});
});






// London greetings and clocks remain correct across daylight-saving changes.
dxOnPageReady(() => {
	const clocks = [...document.querySelectorAll('[data-dxcp-clock]')];
	const greetings = [...document.querySelectorAll('[data-dxcp-greeting]')];
	const dates = [...document.querySelectorAll('[data-dxcp-today]')];
	if (!clocks.length && !greetings.length && !dates.length) return;
	const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
	const hour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: 'numeric', hourCycle: 'h23' });
	const date = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'long', day: 'numeric', month: 'long' });
	const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' });
	const update = () => {
		const now = new Date();
		const londonHour = Number(hour.format(now));
		const greeting = londonHour < 12 ? 'Good morning' : londonHour < 18 ? 'Good afternoon' : 'Good evening';
		clocks.forEach((clock) => {
			clock.textContent = time.format(now);
			clock.dateTime = now.toISOString();
		});
		greetings.forEach((item) => {
			const name = item.dataset.dxcpName || '';
			item.textContent = `${greeting}${name ? `, ${name}` : ''}.`;
		});
		dates.forEach((item) => {
			item.textContent = date.format(now);
			const parts = iso.formatToParts(now);
			const part = (type) => parts.find((value) => value.type === type)?.value || '';
			item.dateTime = `${part('year')}-${part('month')}-${part('day')}`;
		});
	};
	update();
	setInterval(() => { if (!document.hidden) update(); }, 1000);
	document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
});

// Keep large attachments off the private upload path and offer a clear alternative.
dxOnPageReady(() => {
	document.querySelectorAll('input[type="file"][data-dxcp-max-size]').forEach((input) => {
		if (input.dataset.sizeBound) return;
		input.dataset.sizeBound = 'true';
		input.addEventListener('change', () => {
			const limit = Number(input.dataset.dxcpMaxSize);
			const tooLarge = [...(input.files || [])].some((file) => file.size > limit);
			const message = tooLarge ? 'Please choose a file under 5 MB, or paste a private cloud-storage link in your message.' : '';
			input.setCustomValidity(message);
			let hint = input.parentElement.querySelector('.dxcp-file-hint');
			if (!hint) {
				hint = document.createElement('span');
				hint.className = 'dxcp-file-hint';
				hint.setAttribute('role', 'status');
				input.after(hint);
			}
			hint.textContent = message;
			if (tooLarge) input.reportValidity();
		});
	});
});

// Business line editing enhances the native, server-validated form.
dxOnPageReady(() => {
	document.querySelectorAll('[data-dxbs-lines]').forEach((container) => {
		const form = container.closest('form');
		const template = form?.querySelector('[data-dxbs-line-template]');
		if (!form || !template || container.dataset.linesBound) return;
		container.dataset.linesBound = 'true';
		let nextIndex = 0;
		container.querySelectorAll('[name]').forEach((input) => {
			const indexes = [...input.name.matchAll(/\[(\d+)\]/g)].map((match) => Number(match[1]));
			if (indexes.length) nextIndex = Math.max(nextIndex, ...indexes.map((value) => value + 1));
		});
		form.addEventListener('click', (event) => {
			const add = event.target.closest('[data-dxbs-add-line]');
			const remove = event.target.closest('[data-dxbs-remove-line]');
			if (add) {
				event.preventDefault();
				const fragment = document.createElement('template');
				fragment.innerHTML = template.innerHTML.replaceAll('__INDEX__', String(nextIndex++));
				const firstInput = fragment.content.querySelector('input:not([type="hidden"]),select,textarea');
				container.append(fragment.content);
				firstInput?.focus();
			}
			if (remove) {
				event.preventDefault();
				const row = remove.closest('[data-dxbs-line], .dxbs-line');
				const rows = [...container.querySelectorAll('[data-dxbs-line], .dxbs-line')];
				if (!row || rows.length < 2) return;
				const focusRow = row.nextElementSibling || row.previousElementSibling;
				row.remove();
				focusRow?.querySelector('input:not([type="hidden"]),select,textarea')?.focus();
			}
		});
	});
	document.querySelectorAll('[data-dxbs-copy]').forEach((button) => {
		if (button.dataset.copyBound) return;
		button.dataset.copyBound = 'true';
		button.addEventListener('click', async () => {
			const value = button.dataset.dxbsCopy || button.value || '';
			if (!value) return;
			let status = button.parentElement.querySelector('.dxbs-copy-status');
			if (!status) {
				status = document.createElement('span');
				status.className = 'dxbs-copy-status';
				status.setAttribute('role', 'status');
				button.after(status);
			}
			try {
				if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
				else {
					const copy = document.createElement('textarea');
					copy.value = value;
					copy.setAttribute('aria-label', 'Copy value');
					copy.style.cssText = 'position:fixed;left:-9999px;top:0';
					document.body.append(copy);
					copy.select();
					const copied = document.execCommand('copy');
					copy.remove();
					if (!copied) throw new Error('Copy unavailable');
				}
				status.textContent = 'Copied.';
			} catch (_) {
				status.textContent = 'Copy is unavailable. Select and copy the displayed value.';
			}
		});
	});
});

// The final rating gets a small, one-time reaction using the existing score bands.
dxOnPageReady(() => {
	const final = document.querySelector('.gym-review-final');
	const scoreElement = final?.querySelector('[data-overall-score]');
	if (!final || !scoreElement || final.dataset.reactionBound || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	final.dataset.reactionBound = 'true';
	const score = Number(scoreElement.dataset.overallScore);
	if (!Number.isFinite(score)) return;
	const reaction = score >= 85 ? '🏆' : score >= 71 ? '🔥' : score >= 57 ? '💪' : score >= 43 ? '🤔' : score >= 29 ? '😬' : score >= 15 ? '😖' : '💀';
	const burst = document.createElement('div');
	burst.className = 'gym-review-emoji-burst';
	burst.setAttribute('aria-hidden', 'true');
	for (let i = 0; i < 10; i++) {
		const emoji = document.createElement('span');
		emoji.textContent = reaction;
		const angle = i * Math.PI * .2;
		const distance = 110 + (i % 3) * 55;
		emoji.style.setProperty('--burst-x', `${Math.cos(angle) * distance}px`);
		emoji.style.setProperty('--burst-y', `${Math.sin(angle) * distance - 35}px`);
		emoji.style.setProperty('--burst-turn', `${(i % 2 ? -1 : 1) * (15 + i * 5)}deg`);
		emoji.style.setProperty('--burst-delay', `${i * 35}ms`);
		burst.append(emoji);
	}
	final.append(burst);
	if (!('IntersectionObserver' in window)) return;
	const observer = new IntersectionObserver((entries) => {
		if (!entries.some((entry) => entry.isIntersecting)) return;
		final.classList.add('is-celebrating');
		observer.disconnect();
	}, { threshold: .4 });
	observer.observe(final);
});

// Coaching calendar month navigation keeps native links as the no-JavaScript fallback.
dxOnPageReady(() => {
	document.querySelectorAll('[data-dxcp-calendar]').forEach((calendar) => {
		if (calendar.dataset.calendarBound) return;
		calendar.dataset.calendarBound = 'true';
		const body = calendar.querySelector('[data-dxcp-calendar-body]');
		const status = calendar.querySelector('[data-dxcp-calendar-status]');
		if (!body) return;
		let controller, revision = 0;
		const cancelPending = () => {
			revision++;
			controller?.abort();
			controller = undefined;
			calendar.removeAttribute('aria-busy');
			if (status?.textContent === 'Loading calendar…') status.textContent = '';
		};
		const loadMonth = async (month, href, historyMode = 'push') => {
			if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return;
			controller?.abort();
			controller = new AbortController();
			const token = ++revision;
			const focusLabel = document.activeElement?.getAttribute('aria-label');
			calendar.setAttribute('aria-busy', 'true');
			if (status) status.textContent = 'Loading calendar…';
			try {
				const url = new URL(calendar.dataset.calendarUrl, location.href);
				if (url.origin !== location.origin) throw new Error('Calendar address is unavailable.');
				url.searchParams.set('action', 'dxcp_calendar_month');
				url.searchParams.set('project_id', calendar.dataset.projectId);
				url.searchParams.set('month', month);
				url.searchParams.set('_ajax_nonce', calendar.dataset.calendarNonce);
				const response = await fetch(url, { credentials: 'same-origin', signal: controller.signal, headers: { Accept: 'application/json' } });
				const payload = await response.json();
				if (!response.ok || payload.success === false) throw new Error(payload.data?.message || 'The calendar could not be loaded. Try again.');
				const data = payload.data || payload;
				if (token !== revision) return;
				if (typeof data.html !== 'string' || data.month !== month) throw new Error('The calendar response was incomplete. Try again.');
				body.innerHTML = data.html;
				calendar.dataset.calendarMonth = month;
				if (data.nonce) calendar.dataset.calendarNonce = data.nonce;
				if (status) status.textContent = `${data.label || month} calendar loaded.`;
				const nextURL = new URL(href || location.href, location.href);
				nextURL.searchParams.set('month', month);
				if (historyMode === 'push') history.pushState({ dxcpCalendar: true }, '', nextURL);
				if (focusLabel) [...body.querySelectorAll('[aria-label]')].find((el) => el.getAttribute('aria-label') === focusLabel)?.focus({ preventScroll: true });
			} catch (error) {
				if (error.name !== 'AbortError' && token === revision && status) status.textContent = `${error.message} Your current calendar is still shown.`;
			} finally {
				if (token === revision) calendar.removeAttribute('aria-busy');
			}
		};
		calendar.addEventListener('click', (event) => {
			const link = event.target.closest('a[data-dxcp-calendar-month]');
			if (!link || event.defaultPrevented || event.button > 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			loadMonth(link.dataset.dxcpCalendarMonth, link.href);
		});
		window.addEventListener('popstate', () => {
			cancelPending();
			const url = new URL(location.href);
			if (url.searchParams.get('section') !== 'sessions' || url.searchParams.get('project_id') !== calendar.dataset.projectId) return;
			const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit' }).formatToParts(new Date()).map((part) => [part.type, part.value]));
			const month = url.searchParams.get('month') || `${parts.year}-${parts.month}`;
			if (month !== calendar.dataset.calendarMonth) loadMonth(month, url.href, 'none');
		});
		window.addEventListener('pagehide', cancelPending);
	});
});

// Intentional homepage journeys progressively enhance real links.
dxOnPageReady(() => {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	document.querySelectorAll('.dx-menu__list > li > a').forEach(link => {
		const path = new URL(link.href, location.href).pathname;
		if (/^\/buses(?:\/|$)/.test(path)) link.dataset.menuArea = 'buses';
		if (/^\/(?:fitness|n118-fitness)(?:\/|$)/.test(path)) link.dataset.menuArea = 'fitness';
	});
	const heading = [...document.querySelectorAll('body.home h3')].find(item => item.textContent.includes('Design, Development and Ongoing Support'));
	heading?.classList.add('dx-home-services-heading');
	if (!reduced.matches && 'IntersectionObserver' in window) {
		const steps = [...document.querySelectorAll('.dx-process-card, .process-step, .service-process .service-step, .service-detail-process li, .dx-photo-features > article')];
		const observer = new IntersectionObserver(entries => entries.forEach(entry => {
			if (!entry.isIntersecting) return;
			const index = [...entry.target.parentElement.children].indexOf(entry.target);
			entry.target.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 800, delay: index * 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
			observer.unobserve(entry.target);
		}), { threshold: .2 });
		steps.forEach(step => observer.observe(step));
	}
});

// Fine-grained editorial additions retain each original page controller.
dxOnPageReady(initEditorialRefinements);

// Morph the data polygons themselves; keep the axes and labels still and readable.
(() => {
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const prepare = (scope = document) => {
		scope.querySelectorAll("[data-gym-radar], .dxgym-radar").forEach((radar) => {
			if (radar.dataset.radarMotionReady) return;
			radar.dataset.radarMotionReady = "true";
			const svg = radar.querySelector("svg");
			if (!svg || reduced) return;
			const polygons = [...svg.querySelectorAll(".dxgym-radar-top, .dxgym-radar-average")].map((shape) => {
				const points = (shape.getAttribute("points") || "").trim().split(/\s+/).map((point) => point.split(",").map(Number));
				return {shape, points};
			}).filter(({points}) => points.length >= 3 && points.every((point) => point.length === 2 && point.every(Number.isFinite)));
			if (!polygons.length) return;
			const dots = [...svg.querySelectorAll("[data-gym-radar-point], :scope > circle")].map((shape) => ({shape, x: Number(shape.getAttribute("cx")), y: Number(shape.getAttribute("cy"))}));
			// Both polygons share the centre of their six evenly-spaced axes.
			const centre = [170, 143];
			const paint = (progress) => {
				polygons.forEach(({shape, points}) => {
					shape.setAttribute("points", points.map(([x, y]) => `${(centre[0] + (x - centre[0]) * progress).toFixed(2)},${(centre[1] + (y - centre[1]) * progress).toFixed(2)}`).join(" "));
					shape.style.opacity = String(progress);
				});
				dots.forEach(({shape, x, y}) => {
					shape.setAttribute("cx", String(centre[0] + (x - centre[0]) * progress));
					shape.setAttribute("cy", String(centre[1] + (y - centre[1]) * progress));
					shape.style.opacity = String(progress);
				});
			};
			paint(0);
			const animate = () => {
				const start = performance.now();
				const frame = (time) => {
					if (!radar.isConnected) return;
					const progress = Math.min(1, Math.max(0, (time - start) / 1250));
					paint(1 - Math.pow(1 - progress, 3));
					if (progress < 1) requestAnimationFrame(frame);
				};
				requestAnimationFrame(frame);
			};
			if (!("IntersectionObserver" in window)) { animate(); return; }
			const observer = new IntersectionObserver((entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				animate();
			}, {threshold: 0.2, rootMargin: "0px 0px -24px 0px"});
			observer.observe(svg);
		});
	};
	dxOnPageReady(() => prepare());
	document.addEventListener("dxgym:rendered", (event) => prepare(event.target));
})();

// November 3 — scoped public-page refinements, retaining existing page owners.
dxOnPageReady(() => {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const intro = [...document.querySelectorAll('body.home section.text-image')].find(section => /A little introduction/i.test(section.textContent));
	if (intro) {
		intro.classList.add('dx-home-introduction');
		const portrait = intro.querySelector('img');
		if (portrait && !reduced.matches && 'IntersectionObserver' in window) {
			portrait.style.opacity = '0';
			const observer = new IntersectionObserver(entries => {
				if (!entries.some(entry => entry.isIntersecting)) return;
				observer.disconnect();
				portrait.style.removeProperty('opacity');
				portrait.dataset.entrancePlayed = 'true';
				portrait.animate([{opacity:0,translate:'32px 24px'},{opacity:1,translate:'0 0'}],{duration:1100,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
			},{threshold:.12});
			observer.observe(intro);
			reduced.addEventListener('change', () => { if (reduced.matches) { observer.disconnect(); portrait.style.removeProperty('opacity'); portrait.getAnimations().forEach(a=>a.finish()); } });
		}
	}
	const promo = document.querySelector('body.home .dx-fitness-promo');
	if (promo) {
		const first = promo.querySelector('a[href*="fitness"]:not(.dx-gym-league-link)');
		const actions = first?.closest('.wp-block-buttons');
		if (actions) {
			actions.classList.add('dx-home-fitness-actions');
			let league = promo.querySelector('.dx-gym-league-link');
			if (!league) {
				league = document.createElement('a');
				league.href = '/fitness/gyms/?view=league';
				league.textContent = 'Gym League';
			}
			league.className = 'wp-block-button__link wp-element-button dx-gym-league-link';
			let wrapper = league.closest('.wp-block-button');
			if (!wrapper || wrapper === first.closest('.wp-block-button')) {
				wrapper = document.createElement('div');
				wrapper.className = 'wp-block-button secondary';
				wrapper.append(league);
			}
			wrapper.className = 'wp-block-button primary dx-fitness-league-primary';
			first.closest('.wp-block-button')?.classList.add('dx-fitness-learn-more');
			if (!league.querySelector('.dx-fitness-cta-arrow')) {
				const arrow = document.createElement('span');
				arrow.className = 'dx-fitness-cta-arrow';
				arrow.setAttribute('aria-hidden', 'true');
				arrow.textContent = '↗\uFE0E';
				league.append(' ', arrow);
			}
			actions.prepend(wrapper);
		}
	}
	const next = document.querySelector('#fitness-next');
	const targets = [intro, next].filter(Boolean);
	if (!reduced.matches && 'IntersectionObserver' in window) {
		const observer = new IntersectionObserver(entries => entries.forEach(entry => {
			if (!entry.isIntersecting) return;
			entry.target.classList.add('dx-nov3-arrived');
			if (entry.target === next) {
				[...next.querySelectorAll('.dxf-next-copy > .wp-block-group__inner-container > *, .dxf-next-art')].forEach((node, index) => node.animate?.([
					{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' },
				], { duration: 850, delay: index * 85, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
			}
			observer.unobserve(entry.target);
		}), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
		targets.forEach(node => observer.observe(node));
	} else targets.forEach(node => node.classList.add('dx-nov3-arrived'));
});

dxOnPageReady(() => {
 const steps = [...document.querySelectorAll('body.page-id-1889 .dx-about-story-copy')].find(node => node.querySelector('h3')?.textContent.includes('Tell me where'));
 if (!steps || steps.classList.contains('dx-n118-onboarding')) return;
 steps.classList.add('dx-n118-onboarding');
 steps.querySelectorAll('.dx-training-card').forEach((card,index) => {
  const h = card.querySelector('h3');
  h.textContent = h.textContent.replace(/^\d+\s*\/\s*/, '');
  const number = document.createElement('span');
  number.className = 'dx-step-number'; number.textContent = String(index + 1).padStart(2,'0');
  number.setAttribute('aria-hidden','true'); card.prepend(number);
  h.setAttribute('aria-label', `Step ${index+1}: ${h.textContent}`);
 });
});

dxOnPageReady(() => {
 if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
 const sections = document.querySelectorAll('body.home .what-i-do, .service-detail-enquiry, .dx-photo-about');
 const reveal = section => {
  if (!section.classList.contains('dx-service-entry-pending')) return;
  section.classList.remove('dx-service-entry-pending');
  section.animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:800,easing:'cubic-bezier(.22,1,.36,1)'});
  const pieces = section.matches('.what-i-do') ? section.querySelectorAll('.services-tabs .nav-link, .tab-pane.active > *, .dx-mobile-services:not(.is-cinema) > .accordion-item') : section.matches('.dx-photo-about')
   ? section.querySelectorAll(':scope > p, :scope > h2, .dx-photo-about__copy > p')
   : section.querySelectorAll('.service-detail-form, .service-detail-enquiry > div:first-child > *');
  [...pieces].forEach((node,index)=>node.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:750,delay:Math.min(index*65,350),fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}));
  observer.unobserve(section);
 };
 const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting) reveal(entry.target);}),{threshold:0,rootMargin:'0px 0px -8% 0px'});
 sections.forEach(section=>{section.classList.add('dx-service-entry-pending');observer.observe(section);section.addEventListener('focusin',()=>reveal(section),{once:true});});
});

dxOnPageReady(() => {
	const deck = document.querySelector('body.home #servicesAccordion');
	if (!deck) return;
	const slides = [...deck.querySelectorAll(':scope > .accordion-item')];
	if (slides.length < 2) return;
	const mobile = matchMedia('(max-width: 991px)');
	const controls = document.createElement('div');
	controls.className = 'dx-service-cinema-controls';
	const previous = document.createElement('button');
	const next = document.createElement('button');
	previous.type = next.type = 'button';
	previous.textContent = '←\uFE0E';
	next.textContent = '→\uFE0E';
	previous.setAttribute('aria-label', 'Previous service');
	next.setAttribute('aria-label', 'Next service');
	const count = document.createElement('span');
	count.setAttribute('aria-live', 'polite');
	controls.append(previous, count, next);
	deck.append(controls);
	const switcher = document.querySelector('[data-home-switcher]');
	let controlsNearViewport = false;
	const clearControls = () => {
		switcher?.classList.toggle('is-clear-of-service-controls', mobile.matches && controlsNearViewport);
	};
	if (switcher && 'IntersectionObserver' in window) {
		new IntersectionObserver(([entry]) => {
			controlsNearViewport = entry.isIntersecting;
			clearControls();
		}, { rootMargin: '0px 0px 96px 0px' }).observe(controls);
	}
	let current = 0;
	let start = null;
	let suppressClickUntil = 0;
	const paint = () => {
		const enabled = mobile.matches;
		deck.classList.toggle('is-cinema', enabled);
		controls.hidden = !enabled;
		clearControls();
		slides.forEach((slide, index) => {
			slide.classList.toggle('is-current', index === current);
			slide.inert = enabled && index !== current;
		});
		count.textContent = `${current + 1} / ${slides.length}`;
	};
 const reducedCinema=matchMedia('(prefers-reduced-motion: reduce)');
 const advance = offset => {
  const old=slides[current];current=(current+offset+slides.length)%slides.length;paint();
  if(mobile.matches&&!reducedCinema.matches){const direction=offset<0?-1:1;old.style.zIndex='2';old.inert=true;const exit=old.animate([{transform:'translateX(0)',opacity:1},{transform:`translateX(${-direction*100}%)`,opacity:1}],{duration:650,easing:'cubic-bezier(.22,1,.36,1)'});exit.onfinish=()=>{old.style.zIndex='';};slides[current].animate([{transform:`translateX(${direction*100}%)`,opacity:1},{transform:'translateX(0)',opacity:1}],{duration:650,easing:'cubic-bezier(.22,1,.36,1)'});}
 };
 let cinemaVisible=false,cinemaPaused=reducedCinema.matches;
 const pause=document.createElement('button');pause.type='button';pause.className='dx-service-cinema-toggle';
 const paintPlayback=()=>{
  pause.innerHTML=cinemaPaused?'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 5h4v14H6zm8 0h4v14h-4z" fill="currentColor"/></svg>';
  pause.setAttribute('aria-label',cinemaPaused?'Play automatic service slides':'Pause automatic service slides');
  pause.setAttribute('title',cinemaPaused?'Play slideshow':'Pause slideshow');
 };
 paintPlayback();controls.append(pause);pause.addEventListener('click',()=>{cinemaPaused=!cinemaPaused;paintPlayback();});
 new IntersectionObserver(([entry])=>{cinemaVisible=entry.isIntersecting;},{threshold:.4}).observe(deck);
 setInterval(()=>{if(mobile.matches&&cinemaVisible&&!cinemaPaused&&!document.hidden&&!deck.matches(':focus-within')&&!(matchMedia('(hover:hover)').matches&&deck.matches(':hover')))advance(1);},7000);
 reducedCinema.addEventListener('change',()=>{cinemaPaused=reducedCinema.matches;paintPlayback();});

	previous.addEventListener('click', () => advance(-1));
	next.addEventListener('click', () => advance(1));
	const beginSwipe = (point, pointerId = null) => {
		if (!mobile.matches) return;
		start = { x: point.clientX, y: point.clientY, pointerId, horizontal: false };
	};
	const moveSwipe = (point, event) => {
		if (!start || !mobile.matches) return;
		const x = point.clientX - start.x, y = point.clientY - start.y;
		if (!start.horizontal && Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) { start = null; return; }
		if (Math.abs(x) > 10 && Math.abs(x) > Math.abs(y) * 1.2) {
			start.horizontal = true;
			if (start.pointerId !== null && !deck.hasPointerCapture(start.pointerId)) deck.setPointerCapture(start.pointerId);
			if (event.cancelable) event.preventDefault();
		}
	};
	const finishSwipe = point => {
		if (!start || !mobile.matches) return;
		const gesture = start; start = null;
		const x = point.clientX - gesture.x, y = point.clientY - gesture.y;
		if (Math.abs(x) > Math.max(30, deck.clientWidth * .08) && Math.abs(x) > Math.abs(y) * 1.2) {
			suppressClickUntil = performance.now() + 350;
			advance(x < 0 ? 1 : -1);
		}
	};
	if ('PointerEvent' in window) {
		deck.addEventListener('pointerdown', event => {
			if (event.pointerType === 'mouse' || !event.isPrimary || event.target.closest('.dx-service-cinema-controls')) return;
			beginSwipe(event, event.pointerId);
		});
		deck.addEventListener('pointermove', event => { if (start?.pointerId === event.pointerId) moveSwipe(event, event); }, { passive: false });
		deck.addEventListener('pointerup', event => { if (start?.pointerId === event.pointerId) finishSwipe(event); });
		deck.addEventListener('pointercancel', () => { start = null; });
	} else {
		deck.addEventListener('touchstart', event => { if (event.touches.length === 1) beginSwipe(event.touches[0]); else start = null; }, { passive: true });
		deck.addEventListener('touchmove', event => { if (event.touches.length === 1) moveSwipe(event.touches[0], event); }, { passive: false });
		deck.addEventListener('touchend', event => { if (event.changedTouches[0]) finishSwipe(event.changedTouches[0]); }, { passive: true });
		deck.addEventListener('touchcancel', () => { start = null; });
	}
	deck.addEventListener('click', event => {
		if (performance.now() < suppressClickUntil) { event.preventDefault(); event.stopImmediatePropagation(); }
	}, true);
	mobile.addEventListener('change', paint);
	paint();
});


// Tint the sticky dashboard bar as it approaches hero copy.
dxOnPageReady(() => {
	const bar = document.querySelector('.dxbus-topbar, .dxgym-topbar, .dxcp-topbar');
	if (!bar) return;
	const workspace = bar.parentElement;
	const heroSelector = '.dxbus-hero, .dxgym-hero, .dxcp-view:not([hidden]) > :is(.dxcp-welcome-hero, .dxcp-view-heading)';
	let frame = 0;
	let previousHeight = 0;
	const paint = () => {
		frame = 0;
		const barBox = bar.getBoundingClientRect();
		if (barBox.height !== previousHeight) {
			previousHeight = barBox.height;
			workspace.style.setProperty('--workspace-bar-height', `${barBox.height}px`);
		}

		const hero = workspace.querySelector(heroSelector);
		const heroBox = hero?.getBoundingClientRect();
		const overHero = heroBox?.height > 0 && heroBox.bottom > barBox.bottom;
		const approachingText = overHero && [...hero.querySelectorAll('h1, h2, p, .dxbus-route-badge')].some((text) => {
			const box = text.getBoundingClientRect();
			return box.height > 0 && box.bottom > barBox.top && box.top < barBox.bottom + 16;
		});
		bar.classList.toggle('is-over-workspace-hero', overHero);
		bar.classList.toggle('is-near-workspace-hero-text', approachingText);
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(paint);
	};

	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule, { passive: true });
	if ('ResizeObserver' in window) {
		const observer = new ResizeObserver(schedule);
		observer.observe(bar);
		observer.observe(workspace);
	}
	schedule();
});

// Count into the rendered values as ranking rows enter the viewport.
dxOnPageReady(() => {
	const content = document.querySelector('[data-gym-content]');
	if (!content || !('IntersectionObserver' in window)) return;
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const observed = new WeakSet();
	const observer = new IntersectionObserver((entries) => {
		entries.forEach(({ target, isIntersecting }) => {
			if (!isIntersecting) return;
			observer.unobserve(target);
			if (reducedMotion.matches) return;
			const scores = [...target.querySelectorAll('[data-league-score]')].map((score) => ({
				node: score.firstChild,
				value: Number(score.dataset.leagueScore),
				decimals: Number(score.dataset.leagueDecimals),
				text: score.firstChild.nodeValue,
			}));
			const start = performance.now();
			const tick = (now) => {
				const progress = Math.min(1, (now - start) / 650);
				scores.forEach(({ node, value, decimals, text }) => {
					node.nodeValue = progress === 1 ? text : (value * (1 - (1 - progress) ** 3)).toFixed(decimals);
				});
				if (progress < 1 && target.isConnected) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		});
	});
	const observe = () => content.querySelectorAll('.dxgym-table tbody tr').forEach((row) => {
		if (observed.has(row)) return;
		observed.add(row);
		observer.observe(row);
	});
	observe();
	new MutationObserver((records) => {
		if (records.some(({ addedNodes }) => [...addedNodes].some((node) => node.nodeType === 1))) observe();
	}).observe(content, { childList: true, subtree: true });
});

}
// DX_CONSOLIDATED_FRONTEND_END

// The same compiled entry serves only the journey-pin editor in WordPress admin.
if (document.body && document.body.classList.contains("wp-admin")) {
(() => {
	const editor = document.querySelector('[data-pin-editor]');
	const template = document.querySelector('[data-pin-template]');
	if (!editor || !template) return;
	const status = document.querySelector('[data-pin-editor-status]');
	const mapElement = document.querySelector('[data-pin-admin-map]');
	const mapStatus = document.querySelector('[data-pin-map-status]');
	let activeRow, map;
	const markers = new Map();
	const coordinates = (row) => [Number.parseFloat(row.querySelector('[data-pin-field="lat"]').value), Number.parseFloat(row.querySelector('[data-pin-field="lng"]').value)];
	const validPoint = (point) => point.every(Number.isFinite) && Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180;
	const setPoint = (row, point) => {
		row.querySelector('[data-pin-field="lat"]').value = Number(point.lat).toFixed(7);
		row.querySelector('[data-pin-field="lng"]').value = Number(point.lng).toFixed(7);
		syncMarkers();
		mapStatus.textContent = 'Coordinates captured. Add the title and notes, then update the post to save.';
	};
	const syncMarkers = () => {
		if (!map) return;
		markers.forEach((marker, row) => { if (!editor.contains(row)) { map.removeLayer(marker); markers.delete(row); } });
		[...editor.children].forEach((row) => {
			const point = coordinates(row);
			if (!validPoint(point)) { if (markers.has(row)) { map.removeLayer(markers.get(row)); markers.delete(row); } return; }
			if (markers.has(row)) { markers.get(row).setLatLng(point); return; }
			const marker = L.marker(point, {draggable: true}).addTo(map);
			marker.on('dragend', () => setPoint(row, marker.getLatLng()));
			marker.on('click', () => { activeRow = row; row.querySelector('[data-pin-field="title"]').focus(); mapStatus.textContent = 'This pin is selected. Click the map to move it, or drag its marker.'; });
			markers.set(row, marker);
		});
	};
	if (mapElement && window.L) {
		map = L.map(mapElement, {scrollWheelZoom: false});
		dxMapTiles(L, 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {attribution: '&copy; OpenStreetMap contributors', maxZoom: 19}).addTo(map);
		const start = [Number.parseFloat(mapElement.dataset.startLat), Number.parseFloat(mapElement.dataset.startLng)];
		map.setView(validPoint(start) ? start : [51.5074,-.1278], 12);
		const route=mapElement.dataset.route;if(route)Promise.allSettled(['inbound','outbound'].map(direction=>fetch('/wp-json/dx-buses/v1/route/'+encodeURIComponent(route)+'?direction='+direction,{credentials:'same-origin'}).then(response=>response.ok?response.json():Promise.reject()))).then(results=>{const bounds=[];results.forEach(result=>{if(result.status!=='fulfilled')return;const data=result.value;const color=data.direction==='outbound'?'#ff8992':'#ed2939';(data.paths || []).forEach(path=>{L.polyline(path,{color,weight:3}).addTo(map);bounds.push(...path);});(data.stops || []).forEach(stop=>L.circleMarker([stop.lat,stop.lon],{radius:3,color}).addTo(map).bindTooltip(stop.name));});if(bounds.length)map.fitBounds(bounds,{padding:[25,25]});});
		syncMarkers();
		map.on('click', (event) => {
			if (!activeRow || !editor.contains(activeRow)) { mapStatus.textContent = 'Add a pin or choose “Pick coordinates on the map” for the pin you want to place.'; return; }
			setPoint(activeRow, event.latlng);
		});
		if ('ResizeObserver' in window) new ResizeObserver(() => map.invalidateSize()).observe(mapElement);
	}
	const renumber = () => {
		[...editor.children].forEach((row, index) => {
			row.querySelector('[data-pin-number]').textContent = index + 1;
			row.querySelectorAll('[data-pin-field]').forEach((field) => {
				field.name = `dx_journey_pins[${index}][${field.dataset.pinField}]`;
			});
		});
	};
	document.querySelector('[data-pin-add]').addEventListener('click', () => {
		if (editor.children.length >= 80) { status.textContent = 'The limit is 80 pins per journey.'; return; }
		editor.append(template.content.cloneNode(true));
		renumber();
		activeRow = editor.lastElementChild;
		editor.lastElementChild.querySelector('[data-pin-field="title"]').focus();
		status.textContent = 'Pin added. Enter its title and coordinates.';
	});
	editor.addEventListener('click', (event) => {
		const row = event.target.closest('.dx-pin-editor-row');
		if (!row) return;
		if (event.target.closest('[data-pin-remove]')) {
			const focusTarget = row.nextElementSibling || row.previousElementSibling;
			row.remove(); renumber(); syncMarkers();
			(focusTarget?.querySelector('input:not([type="hidden"])') || document.querySelector('[data-pin-add]')).focus();
			status.textContent = 'Pin removed. Update the post to save.';
		}
		const move = event.target.closest('[data-pin-move]');
		if (move) {
			if (move.dataset.pinMove === 'up' && row.previousElementSibling) editor.insertBefore(row, row.previousElementSibling);
			if (move.dataset.pinMove === 'down' && row.nextElementSibling) editor.insertBefore(row.nextElementSibling, row);
			renumber(); move.focus(); status.textContent = 'Journey order updated. Update the post to save.';
		}
		if (event.target.closest('[data-pin-locate]')) {
			activeRow = row;
			if (map) { if (validPoint(coordinates(row))) map.setView(coordinates(row), 14); mapElement.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'}); }
			mapStatus.textContent = 'Click the map to place this pin. You can then drag its marker to adjust it.';
		}
		if(event.target.closest('[data-pin-video]') && window.wp?.media){const media=wp.media({title:'Upload or choose a journey video',library:{type:'video'},multiple:false});media.on('select',()=>{row.querySelector('[data-pin-field="video"]').value=media.state().get('selection').first().get('url');});media.open();}
		if (event.target.closest('[data-pin-image]') && window.wp?.media) {
			const media = wp.media({title: 'Choose a journey photograph', library: {type: 'image'}, multiple: false});
			media.on('select', () => { row.querySelector('[data-pin-field="image"]').value = media.state().get('selection').first().id; });
			media.open();
		}
	});
	editor.addEventListener('change', (event) => { if (event.target.matches('[data-pin-field="lat"], [data-pin-field="lng"]')) syncMarkers(); });
	editor.closest('form')?.addEventListener('submit', (event) => {
		for (const row of editor.children) {
			const title = row.querySelector('[data-pin-field="title"]');
			const lat = row.querySelector('[data-pin-field="lat"]');
			const lng = row.querySelector('[data-pin-field="lng"]');
			const otherContent = [...row.querySelectorAll('[data-pin-field="body"], [data-pin-field="time"], [data-pin-field="video"]')].some((field) => field.value.trim()) || Number(row.querySelector('[data-pin-field="image"]').value) > 0;
			if (!title.value.trim() && !lat.value && !lng.value && !otherContent) continue;
			const invalid = !title.value.trim() ? title : !lat.value || !lat.checkValidity() ? lat : !lng.value || !lng.checkValidity() ? lng : null;
			if (invalid) { event.preventDefault(); invalid.focus(); status.textContent = 'Please complete the title and valid coordinates for each pin before saving.'; break; }
		}
	});
})();
}

// Keep a softly blurred copy of the current photo behind its sharp gallery image.
{
	const viewers = [
		['#dxb-lightbox-image', '.dxb-photo-viewport'],
		['.dxf-media-dialog img', '.dxf-media-dialog'],
		['.gym-review-lightbox__image', '.gym-review-lightbox'],
		['.wp-lightbox-overlay .lightbox-image-container img', '.wp-lightbox-overlay'],
	];
	document.addEventListener('load', ({ target: image }) => {
		if (!(image instanceof HTMLImageElement) || !image.naturalWidth) return;
		const viewer = viewers.find(([selector]) => image.matches(selector));
		const surround = viewer && image.closest(viewer[1]);
		if (!surround) return;
		surround.style.setProperty('--dx-gallery-ambient-photo', `url(${JSON.stringify(image.currentSrc || image.src)})`);
		surround.classList.add('dx-gallery-ambient');
	}, true);
}

// Let the route status meet the footer edge instead of covering its content.
(() => {
 const initialise = () => {
	const status = document.querySelector('body.dxbus-page #dxb-status');
	const footer = document.querySelector('body.dxbus-page .site-footer');
	if (!status || !footer) return;
	let frame = 0;
	const update = () => {
		frame = 0;
		const clearance = parseFloat(getComputedStyle(status).bottom) || 0;
		const fixedBottom = innerHeight - clearance;
		const shift = Math.min(0, footer.getBoundingClientRect().top - fixedBottom);
		status.style.setProperty('--dxbus-status-footer-shift', `${shift.toFixed(2)}px`);
		status.classList.toggle('is-footer-docked', shift < 0);
	};
	const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
	addEventListener('scroll', schedule, { passive: true });
	addEventListener('resize', schedule, { passive: true });
	if ('ResizeObserver' in window) {
		const observer = new ResizeObserver(schedule);
		[status, footer, status.closest('.dxbus-main')].filter(Boolean).forEach(node => observer.observe(node));
	}
	schedule();
 };
 const run = () => Promise.resolve(window.dxPageReady).then(initialise);
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
 else run();
})();

{
	const selector = '.cv-industry';
	const updateParts = ['.cv-hero__copy', '.cv-hero__foot', '#cv-profile', '#cv-experience', '#cv-expertise'];
	let pending;
	const updateIndustry = async (url, push) => {
		const nav = document.querySelector(selector);
		if (!nav) return;
		pending?.abort();
		const controller = new AbortController();
		pending = controller;
		nav.setAttribute('aria-busy', 'true');
		try {
			const response = await fetch(url, {signal:controller.signal});
			if (!response.ok) throw new Error('CV unavailable');
			const incoming = new DOMParser().parseFromString(await response.text(), 'text/html');
			if (controller.signal.aborted) return;
			const active = incoming.querySelector(`${selector} [aria-current]`);
			const replacements = updateParts.map(part => [document.querySelector(part), incoming.querySelector(part)]);
			if (!active || replacements.some(pair => pair.some(node => !node))) throw new Error('CV incomplete');
			const offset = nav.getBoundingClientRect().top;
			replacements.forEach(([previous, next]) => previous.replaceWith(next));
			nav.querySelectorAll('a').forEach(link => {
				if (link.href === new URL(active.getAttribute('href'), url).href) link.setAttribute('aria-current', 'true');
				else link.removeAttribute('aria-current');
			});
			window.scrollBy({top:nav.getBoundingClientRect().top - offset, behavior:'instant'});
			if (push) history.pushState(null, '', url);
			if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
				replacements.slice(2).forEach(([, next]) => next.animate([{opacity:.5},{opacity:1}], {duration:230}));
			}
		} catch (error) {
			if (error.name !== 'AbortError') location.assign(url);
		} finally {
			if (pending === controller) nav.removeAttribute('aria-busy');
		}
	};
	document.addEventListener('click', event => {
		const link = event.target.closest(`${selector} a`);
		if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		if (!link.hasAttribute('aria-current') || pending && link.closest(selector).hasAttribute('aria-busy')) updateIndustry(link.href, true);
	});
	window.addEventListener('popstate', () => updateIndustry(location.href, false));
}

document.addEventListener('DOMContentLoaded', () => {
	const fitness = document.querySelector('body.page-fitness .dxf-hero');
	const script = document.querySelector('script[src*="/themes/dxndre/build/index.js"]');
	if (fitness && script) {
		const portrait = new Image();
		portrait.className = 'dx-fitness-hero-portrait';
		portrait.alt = '';
		portrait.src = new URL('../assets/img/fitness-repaired.webp', script.src);
		fitness.prepend(portrait);
	}
	if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
	const cursor = document.createElement('span');
	cursor.className = 'dx-pointer';
	cursor.setAttribute('aria-hidden', 'true');
	document.body.append(cursor);
	const clear = () => { cursor.hidden = true; document.documentElement.classList.remove('dx-pointer-active'); };
	clear();
	document.addEventListener('pointermove', event => {
		if (event.pointerType !== 'mouse' || document.querySelector('dialog[open]') ||
			event.target.closest('input, textarea, select, [contenteditable], iframe')) { clear(); return; }
		cursor.style.translate = `${event.clientX}px ${event.clientY}px`;
		cursor.dataset.state = event.target.closest(':disabled,[aria-disabled="true"]') ? 'disabled'
			: event.buttons ? 'pressed' : event.target.closest('a[href],button,summary,[role="button"]') ? 'link' : 'normal';
		cursor.hidden = false;
		document.documentElement.classList.add('dx-pointer-active');
	}, {passive:true});
	document.addEventListener('pointerdown', () => { if (cursor.dataset.state !== 'disabled') cursor.dataset.state = 'pressed'; });
	document.addEventListener('pointerup', () => { if (cursor.dataset.state === 'pressed') cursor.dataset.state = 'normal'; });
	document.documentElement.addEventListener('pointerleave', clear);
	window.addEventListener('blur', clear);
});

document.addEventListener('DOMContentLoaded', () => {
	const buttons = [...document.querySelectorAll('[data-basket-service]')];
	const key = 'dx-service-basket';
	const readBasket = () => {
		try {
			const items = JSON.parse(localStorage.getItem(key));
			return Array.isArray(items) ? items.filter(item => item && typeof item.slug === 'string' && typeof item.title === 'string') : [];
		} catch { return []; }
	};
	let basket = readBasket();
	if (!buttons.length && !document.querySelector('.pricing-calculator')) return;
	const descriptions = {
		photography: 'Define your shoot, creative direction and delivery.',
		development: 'Define your website, functionality and delivery requirements.',
		design: 'Outline your design brief and the experience you want to create.',
		'wordpress-development': 'Outline the site and the tools you need to manage it.',
		comprehensive: 'Plan the scope of your design and development project.',
		retainer: 'Choose the coverage and turnaround your site needs.',
		'one-time-fixes': 'Describe the issue and the support you need.',
	};
	const servicesUrl = new URL('services/', document.querySelector('link[rel="https://api.w.org/"]')?.href?.replace(/wp-json\/.*$/, '') || location.origin + '/');
	const configuration = slug => {
		try { return JSON.parse(sessionStorage.getItem('dxndre-calculator-configuration-v1:' + slug)); }
		catch { return null; }
	};
	const configureUrl = (slug, review = false) => {
		const url = new URL('../pricing-calculator/', servicesUrl);
		url.searchParams.set('basket_service', slug);
		if (review) url.searchParams.set('basket_review', '1');
		return url.href;
	};
	const dialog = document.createElement('dialog');
	dialog.className = 'dx-service-basket';
	dialog.setAttribute('aria-labelledby', 'dx-service-basket-title');
	dialog.innerHTML = `
		<header>
			<div><p class="dx-basket-eyebrow">DX. / YOUR PROJECTS</p><h2 id="dx-service-basket-title">Your cart</h2></div>
			<form method="dialog"><button aria-label="Close cart" autofocus>×</button></form>
		</header>
		<div class="dx-basket-content">
			<div class="dx-basket-progress"><p></p><progress max="100" value="0" aria-label="Service configuration"></progress></div>
			<ul></ul>
			<a class="dx-basket-explore">+ Explore more services</a>
		</div>
		<footer>
			<a class="dx-basket-primary"></a>
			<p>No payment required at this stage.</p>
		</footer>
		<p class="visually-hidden" role="status"></p>`;
	document.body.append(dialog);
	const opener = document.createElement('button');
	opener.type = 'button';
	opener.className = 'dx-basket-open dx-basket-command-style';
	opener.setAttribute('aria-haspopup', 'dialog');
	document.body.append(opener);
	const calculatorSession = document.querySelector('body.page-pricing-calculator .calculator-session');
	if (calculatorSession) {
		const compactCalculator = window.matchMedia('(max-width: 1199.98px)');
		const placeBasket = () => (compactCalculator.matches ? calculatorSession : document.body).append(opener);
		compactCalculator.addEventListener('change', placeBasket);
		placeBasket();
	}
	const list = dialog.querySelector('ul');
	const primary = dialog.querySelector('.dx-basket-primary');
	const progress = dialog.querySelector('.dx-basket-progress');
	const explore = dialog.querySelector('.dx-basket-explore');
	const announcement = dialog.querySelector('[role="status"]');
	explore.href = servicesUrl.href;
	const cards = new Map();
	const icon = path => {
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('viewBox', '0 0 24 24');
		svg.setAttribute('aria-hidden', 'true');
		const shape = document.createElementNS(svg.namespaceURI, 'path');
		shape.setAttribute('d', path);
		svg.append(shape);
		return svg;
	};
	const paint = () => {
		const cartLabel = document.createElement('span');
		cartLabel.className = 'dx-cart-label';
		cartLabel.textContent = `Cart (${basket.length})`;
		opener.setAttribute('aria-label', `Open cart, ${basket.length} ${basket.length === 1 ? 'service' : 'services'}`);
		opener.replaceChildren(icon('M2 3h3l3 13h11l3-9H6 M9 21h.01 M18 21h.01'), cartLabel);
		const selected = new Map(basket.map(item => [item.slug, configuration(item.slug)]));
		const incomplete = basket.filter(item => !selected.get(item.slug)?.configured);
		const count = basket.length - incomplete.length;
		progress.hidden = explore.hidden = !basket.length;
		const progressText = `${count} of ${basket.length} configured`;
		progress.querySelector('p').textContent = progressText;
		const meter = progress.querySelector('progress');
		meter.value = basket.length ? count / basket.length * 100 : 0;
		meter.setAttribute('aria-valuetext', progressText);
		const next = incomplete[0] || basket[0];
		let projects;try{projects=JSON.parse(sessionStorage.getItem('dx-calculator-projects-v1'))||{};}catch{projects={};}
		const group=slug=>projects.mode==='different' ? projects.groups?.[slug]?.trim() : 'Project 1';
		const hasOverlap=basket.some(item=>['design','comprehensive'].includes(item.slug) && basket.some(other=>['development','wordpress-development'].includes(other.slug) && group(item.slug) && group(item.slug)===group(other.slug)));
		let advice=dialog.querySelector('[data-cart-package-advice]');if(!advice){advice=document.createElement('p');advice.dataset.cartPackageAdvice='';progress.after(advice);}
		advice.hidden=!hasOverlap;advice.textContent='Design and Development for the same project? Consider Comprehensive to bring both stages together. You can assign separate projects in the calculator.';
		primary.href = next ? configureUrl(next.slug, !incomplete.length) : servicesUrl.href;
		if(hasOverlap){const url=new URL('../pricing-calculator/',servicesUrl);url.searchParams.set('basket_select','1');primary.href=url.href;}
		primary.textContent = !next ? 'Explore services ↗' : !incomplete.length ? 'Review project enquiry →'
			: incomplete.length === 1 && selected.get(next.slug) ? 'Continue configuration →' : 'Configure your projects →';

		for (const [slug, card] of cards) {
			if (!selected.has(slug)) {
				card.remove();
				cards.delete(slug);
			}
		}
		list.querySelector('.dx-basket-empty')?.remove();
		if (!basket.length) {
			const empty = document.createElement('li');
			empty.className = 'dx-basket-empty';
			empty.innerHTML = '<strong>Nothing in your cart yet.</strong><p>Explore the services to start planning your project.</p>';
			list.append(empty);
		}
		for (const {slug, title} of basket) {
			const saved = selected.get(slug);
			let card = cards.get(slug);
			if (!card) {
				card = document.createElement('li');
				card.className = 'dx-basket-card';
				card.innerHTML = '<div class="dx-basket-card-copy"><strong></strong><p></p><small></small><a></a></div><button type="button"></button>';
				card.prepend(icon(slug === 'photography' ? 'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0' : 'M3 5h18v13H3z M3 9h18 M8 21h8'));
				card.querySelector('strong').textContent = title;
				const remove = card.querySelector('button');
				remove.setAttribute('aria-label', 'Remove ' + title);
				remove.append(icon('M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 10v7 M14 10v7'));
				remove.addEventListener('click', () => {
					const index = basket.findIndex(item => item.slug === slug);
					basket = basket.filter(item => item.slug !== slug);
					save();
					const adjacent = basket[Math.min(index, basket.length - 1)];
					(adjacent ? cards.get(adjacent.slug).querySelector('button') : primary).focus();
					announcement.textContent = `${title} removed. ${basket.length} services selected.`;
				});
				cards.set(slug, card);
				list.append(card);
			}
			const status = saved?.configured ? 'ready' : saved ? 'started' : 'new';
			if (card.dataset.state !== status && card.dataset.state && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
				card.animate([{opacity: 0.6, translate: '0 4px'}, {opacity: 1, translate: '0 0'}], 200);
			}
			card.dataset.state = status;
			card.querySelector('p').textContent = (saved?.configured && saved.summary) || descriptions[slug] || 'Set your project requirements.';
			card.querySelector('small').textContent = (status === 'ready' ? '✓ Ready for review' : status === 'started' ? 'Configuration in progress' : 'Not yet configured') + (Number.isFinite(saved?.total) ? ' · '+new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(saved.total)+(slug==='retainer'?' / month':'') : '');
			const action = card.querySelector('a');
			action.textContent = status === 'ready' ? 'Edit requirements ↗' : status === 'started' ? 'Continue configuration ↗' : 'Configure ↗';
			action.href = configureUrl(slug);
		}
	};
	const save = () => {
		try { localStorage.setItem(key, JSON.stringify(basket)); } catch {}
		document.dispatchEvent(new Event('dx-service-basket-change'));
		paint();
	};
	let origin;
	const open = trigger => {
		origin = trigger;
		paint();
		dialog.showModal();
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
			list.querySelectorAll('.dx-basket-card').forEach((card, index) => {
				card.animate([{opacity: 0, translate: '0 8px'}, {opacity: 1, translate: '0 0'}],
					{duration: 280, delay: Math.min(index, 12) * 45, fill: 'backwards', easing: 'ease-out'});
			});
		}
	};
	dialog.addEventListener('close', () => origin?.focus({preventScroll: true}));
	opener.addEventListener('click', () => open(opener));
	buttons.forEach(button => button.addEventListener('click', () => {
		const {basketService:slug,basketLabel:title} = button.dataset;
		const added = !basket.some(item => item.slug === slug);
		if (added) { basket.push({slug,title}); save(); }
		open(button);
		if (added) announcement.textContent = title + ' added to your cart.';
	}));
	document.addEventListener('dx-calculator-configuration', paint);
	document.addEventListener('dx-service-basket-change',()=>{basket=readBasket();paint();});
	window.addEventListener('pageshow', paint);
	window.addEventListener('storage', event => {
		if (event.key !== key) return;
		basket = readBasket();
		paint();
	});
	paint();
});

// DX. Command
document.addEventListener('DOMContentLoaded', () => {
	const dialog = document.getElementById('dx-command');
	const launcher = document.getElementById('dx-command-open');
	const index = document.getElementById('dx-command-index');
	if (!dialog?.showModal || !launcher || !index) return;

	const entries = JSON.parse(index.textContent);
	const recentKey='dx.command.recent.v1', clearRecent=dialog.querySelector('[data-command-clear]');
	const canStore=()=>typeof window.cmplz_has_consent!=='function'||window.cmplz_has_consent('preferences');
	const readRecent=()=>{try{return canStore()?JSON.parse(localStorage.getItem(recentKey)||'[]').filter(url=>entries.some(item=>item.url===url)).slice(0,6):[];}catch(_){return [];}};
	const remember=item=>{if(!canStore())return;try{localStorage.setItem(recentKey,JSON.stringify([item.url,...readRecent().filter(url=>url!==item.url)].slice(0,6)));}catch(_){}};
	const current=entries.find(item=>new URL(item.url).pathname===location.pathname);if(current&&!location.search)remember(current);
	clearRecent?.addEventListener('click',()=>{try{localStorage.removeItem(recentKey);}catch(_){}render();query.focus();});
	const query = document.getElementById('dx-command-query');
	const results = document.getElementById('dx-command-results');
	const preview = dialog.querySelector('[data-command-preview]');
	const status = dialog.querySelector('[data-command-status]');
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const buses = entries.find(item => item.title === 'Buses');
	let visible = [];
	let active = 0;
	let opener;
	let closing = false;
	let previewType = '';

	const normalise = value => String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
	const element = (tag, value) => {
		const node = document.createElement(tag);
		node.textContent = value;
		return node;
	};

	const sentenceTitle = value => String(value || '').split(/(\s+)/).map((word, index) => {
		if (/^[A-Z\d.]+$/.test(word) || /[a-z][A-Z]/.test(word)) return word;
		return index === 0 ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word.toLowerCase();
	}).join('');
	let backdropVersion = 0;
	let backdropAnimation;
	const sizeBackdrops = () => {
		const layers = [...dialog.querySelectorAll('.dx-command-backdrop')];
		layers.forEach(layer => { layer.style.display = 'none'; });
		const height = Math.max(dialog.scrollHeight, dialog.clientHeight);
		layers.forEach(layer => { layer.style.height = `${height}px`; layer.style.display = ''; });
	};
	const switchBackdrop = async item => {
		const version = ++backdropVersion;
		const paint = async photo => {
			// A decoded upgrade or rapid selection must not finish an in-flight fade abruptly.
			if (backdropAnimation) await backdropAnimation.finished.catch(() => {});
			if (version !== backdropVersion || !dialog.open) return;
			const hue = [...(item?.title || 'Command')].reduce((hash, letter) => (hash * 31 + letter.charCodeAt(0)) % 360, 0);
		const layer = document.createElement('div');
		layer.className = 'dx-command-backdrop'; layer.setAttribute('aria-hidden', 'true');
		layer.style.backgroundImage = `linear-gradient(90deg, #080e0deb 0%, #080e0db8 48%, #080e0d66 100%), ${photo || 'linear-gradient(transparent, transparent)'}, radial-gradient(ellipse at 90% 15%, hsl(${hue} 45% 32% / .65), #101817 80%)`;
		const previous = [...dialog.querySelectorAll('.dx-command-backdrop')];
		dialog.prepend(layer); sizeBackdrops();
		// Keep the outgoing image underneath until the incoming image is decoded and visible.
		layer.style.zIndex = '0'; previous.forEach(old => { old.style.zIndex = '-1'; });
		if (reducedMotion.matches || !previous.length) previous.forEach(old => old.remove());
		else {
			const animation = layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: 'ease-in-out' });
			backdropAnimation = animation;
			await animation.finished.catch(() => {});
			previous.forEach(old => old.remove());
			if (backdropAnimation === animation) backdropAnimation = null;
		}

		};
		const load = async url => {
			if (!url) return '';
			const image = new Image(); image.decoding = 'async'; image.src = url;
			try { await image.decode(); return `url(${JSON.stringify(url)})`; } catch (_) { return ''; }
		};
		const thumbnail = item?.imageThumbnail || item?.image;
		const photo = await load(thumbnail);
		if (version !== backdropVersion || !dialog.open) return;
		const thumbnailFade = paint(photo);
		// Upgrade only the currently selected destination, retaining the thumbnail on failure.
		if (item?.imageLarge && item.imageLarge !== thumbnail) {
			const large = await load(item.imageLarge);
			await thumbnailFade;
			if (large && version === backdropVersion && dialog.open) paint(large);
		}
	};
	const backdropObserver = new ResizeObserver(sizeBackdrops); backdropObserver.observe(dialog);
	reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) backdropAnimation?.finish(); });
	window.addEventListener('pagehide', () => { ++backdropVersion; backdropAnimation?.cancel(); backdropObserver.disconnect(); }, { once: true });

	const routeProfiles = new Map();
	const showRouteProfile = (item, content) => {
		const host = element('div', 'Loading route details…'); host.className = 'dx-command-route-details';
		content.append(host);
		if (!routeProfiles.has(item.busRoute)) {
			routeProfiles.set(item.busRoute, fetch('/wp-json/dx-buses/v1/profile/' + encodeURIComponent(item.busRoute), {credentials:'same-origin'})
				.then(response => { if (!response.ok) throw new Error('Route unavailable'); return response.json(); })
				.catch(() => { routeProfiles.delete(item.busRoute); return null; }));
		}
		routeProfiles.get(item.busRoute).then(profile => {
			if (!host.isConnected) return;
			host.replaceChildren();
			if (!profile) { host.append(element('p','Route details are temporarily unavailable.')); return; }
			const workings = profile.workings || [];
			const main = workings.find(working => working.label === 'Main service') || workings[0];
			const destinations = profile.listingEndpoints || main?.destinations;
			if (destinations) { const endpoints = element('p', destinations); endpoints.className = 'dx-command-route-destinations'; host.append(endpoints); }
			const types = {regular:'Standard route',night:'Night route','24hour':'24-hour route',school:'School route',mobility:'Mobility route',superloop:'Superloop express',eastlondon:'East London Transit',bakerloop:'Bakerloop',former:'Former route',future:'Future route',temporary:'Temporary route',shuttle:'Shuttle route',carnival:'Carnival service'};
			const stats = [ ...(profile.operators || []).map(name => 'Operated by ' + name), types[profile.badgeType] || 'Service type unconfirmed', profile.vehicle, profile.circular ? 'Circular route' : '', profile.allDay && profile.badgeType !== '24hour' ? '24-hour service' : ''];
			const pills = element('ul',''); pills.className = 'dx-command-amenities dx-command-route-stats'; pills.setAttribute('aria-label','Route information');
			stats.filter(Boolean).forEach(stat => pills.append(element('li',stat))); host.append(pills);
		});
	};
	let scoreFrame = 0;
	const projectTitle = title => String(title || '').split(/(\s+)/).map(word => word ? word.charAt(0).toUpperCase() + word.slice(1) : word).join('');
	const displayTitle = item => item.project ? projectTitle(item.title) : sentenceTitle(item.title);
	const select = (position, scroll = false) => {
		active = position;
		if (scoreFrame) cancelAnimationFrame(scoreFrame);
		scoreFrame = 0;
		const item = visible[active];

		[...results.children].forEach((row, index) => row.setAttribute('aria-selected', String(index === active)));
		if (!item) {
			switchBackdrop(null);
			preview.replaceChildren(); previewType = '';
			query.removeAttribute('aria-activedescendant');
			return;
		}
		const row = results.children[active];
		query.setAttribute('aria-activedescendant', row.id);
		if (scroll) row.scrollIntoView({ block: 'nearest' });
		switchBackdrop(item);
		let details = preview.querySelector('.dx-command-preview-copy');
		if (!details) {
			details = element('div', ''); details.className = 'dx-command-preview-copy';
			const label = element('small', ''); label.dataset.commandPreviewType = '';
			details.append(label); preview.append(details);
		}
		const label = details.querySelector('[data-command-preview-type]');
		const type = item.project ? 'Project' : item.type;
		if (previewType !== type) {
			label.textContent = type; previewType = type;
			label.getAnimations().forEach(animation => animation.cancel());
			if (!reducedMotion.matches) label.animate([{opacity:0},{opacity:1}],{duration:350,easing:'ease-out'});
		}
		details.querySelector('.dx-command-preview-content')?.remove();
		const content = element('div',''); content.className = 'dx-command-preview-content';
		content.append(element('h3', displayTitle(item)), element('p', item.description));
		if (item.busRoute) showRouteProfile(item, content);
		details.append(content);
		if (!reducedMotion.matches) content.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:500,easing:'cubic-bezier(.22,1,.36,1)'});
		if (typeof item.gymScore === 'number' && Number.isFinite(item.gymScore)) {
			const score = element('div', ''); score.className = 'dx-command-gym-score';
			score.style.setProperty('--command-score-color',item.gymScoreColor);
			score.setAttribute('role','img'); score.setAttribute('aria-label',`${item.gymScore}% overall · ${item.gymScoreBand}`);
			const number = element('span',String(item.gymScore)); number.setAttribute('aria-hidden','true');
			const unit = element('span','%'); unit.className = 'dx-command-score-unit'; unit.setAttribute('aria-hidden','true');
			const band = element('small',`${item.gymScoreBand} · overall score`); band.setAttribute('aria-hidden','true');
			score.append(number,unit,band); content.append(score);
			if (!reducedMotion.matches) {
				const start = performance.now(), precision = Number.isInteger(item.gymScore) ? 0 : 1;
				const tick = now => {
					const progress = Math.min(1,(now-start)/1000);
					number.textContent = (item.gymScore*(1-Math.pow(1-progress,3))).toFixed(precision);
					scoreFrame = progress < 1 ? requestAnimationFrame(tick) : 0;
				};
				number.textContent='0'; scoreFrame=requestAnimationFrame(tick);
			}
		}
        if (item.gymAmenities?.length) {
            const amenities = element('ul',''); amenities.className = 'dx-command-amenities'; amenities.setAttribute('aria-label','Amenities recorded on this visit');
            item.gymAmenities.forEach((name,index) => {
                const pill = element('li',name); amenities.append(pill);
                if (!reducedMotion.matches) pill.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:430,delay:160+index*65,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
            });
            content.append(amenities);
        }
		if (item.project && item.projectTypes?.length) {
			const pills = element('div',''); pills.className = 'dx-command-project-types';
			item.projectTypes.forEach(type => pills.append(element('span',type)));
			content.append(pills);
		}
		const link = element('a', item.project ? 'View case study' : 'Open destination');
		link.href = item.url;
		link.addEventListener('click', event => {
			if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			openDestination(item);
		});
		content.append(link);
		if (item.project && item.tags) {
			const similar = element('button', 'Find similar projects');
			similar.type = 'button'; similar.className = 'dx-command-similar';
			similar.addEventListener('click', () => {
				query.value = '@' + (item.similar || item.tags.split(' ')[0]);
				render();
				query.focus();
			});
			content.append(similar);
		}
	};

	const openDestination = item => {
		if (!item) return;
		remember(item);close(() => location.assign(item.url));
	};

	const render = () => {
		const raw = normalise(query.value.trim());
		const scope = raw[0];
		const phrase = raw.replace(/^[>@/]\s*/, '');
		const words = phrase.split(/\s+/).filter(Boolean);
		const recent=readRecent();
		visible = entries.map(item => {
			if (scope === '>' && item.type !== 'Navigate') return null;
			if (scope === '@' && !item.project) return null;
			if (scope === '/' && item.type !== 'Navigate') return null;
			const title = normalise(item.title);
			const tags = normalise(item.tags || '');
			const text = normalise([item.type, item.description].join(' '));
			let score = !phrase && item.group && location.pathname.includes('/fitness') && item.group==='Fitness' ? 4 : 0;
			if(!phrase && ['contact','pricing calculator','portfolio','the gym league','sitemap','start a project'].includes(item.title.toLowerCase()))score+=3;
			if(!phrase && recent.includes(item.url))score+=6;
			for (const word of words) {
				if (title.includes(word)) score += 5;
				else if (tags.includes(word)) score += 3;
				else if (text.includes(word)) score += 1;
				else if(word.length>3 && title.split(/\s+/).some(part=>{if(Math.abs(part.length-word.length)>1)return false;let a=0,b=0,edits=0;while(a<part.length&&b<word.length){if(part[a]===word[b]){a++;b++;}else{if(++edits>1)return false;if(part.length>=word.length)a++;if(word.length>=part.length)b++;}}return edits+(part.length-a)+(word.length-b)<=1;}))score+=.5;
				else if (!/^(find|me|show|go|to|the|a|about|for)$/.test(word)) return null;
			}
			if (phrase && title === phrase) score += 12;
			return { item, score };
		}).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12).map(result => result.item);

		if(clearRecent)clearRecent.hidden=!recent.length;

		results.replaceChildren(...visible.map((item, index) => {
			const row = element('li', '');
			row.id = 'dx-command-option-' + index;
			row.setAttribute('role', 'option');
			const metadata=element('small','');
			const kind=element('span',item.type);kind.className='dx-command-page-type';metadata.append(kind);

			const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.5');icon.classList.add('dx-command-kind-icon');
			const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',item.type==='Bus route'?'M5 4h14v14H5ZM5 10h14M8 18v3m8-3v3':item.group==='Fitness'?'M5 8v8m14-8v8M2 10v4m20-4v4M5 12h14':item.project?'M3 7h7l2 2h9v11H3Z':'M5 3h10l4 4v14H5ZM14 3v5h5M8 12h8m-8 4h8');icon.append(path);metadata.prepend(icon);
			row.append(element('strong', displayTitle(item)), metadata);
			row.addEventListener('pointermove', event => {
				if (event.pointerType === 'mouse' && active !== index) select(index);
			});
			row.addEventListener('click', () => {
				if (active === index) openDestination(item);
				else select(index);
			});
			return row;
		}));
		status.textContent = visible.length ? visible.length + (visible.length === 1 ? ' result' : ' results') : 'No results. Try a project name or route number.';
		select(0);
	};

	const open = () => {
		if (dialog.open || document.querySelector('dialog[open]')) return;
		opener = document.activeElement;
		query.value = '';
		dialog.showModal();
		if (!reducedMotion.matches) {
			dialog.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 240, easing: 'ease-out' });
		}
		render();
		if (!reducedMotion.matches) {
			dialog.querySelector('#dx-command-title').animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:650,delay:90,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
			query.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:600,delay:160,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
		}
		query.focus();
	};

	const close = async (afterClose) => {
		if (!dialog.open || closing) return;
		closing = true;
		if (scoreFrame) cancelAnimationFrame(scoreFrame); scoreFrame = 0;
		const opacity = getComputedStyle(dialog).opacity;
		dialog.getAnimations().forEach(animation => animation.cancel());
		dialog.classList.add('is-closing');
		if (!reducedMotion.matches) {
			const fade = dialog.animate([{ opacity }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
			await fade.finished.catch(() => {});
			fade.cancel();
		}
		dialog.close();
		dialog.classList.remove('is-closing');
		closing = false;
		afterClose?.();
	};

	launcher.hidden = false;
	launcher.addEventListener('click', open);
	dialog.querySelector('[data-command-close]').addEventListener('click', () => close());
	dialog.addEventListener('keydown', event => {
		if (event.key !== 'Escape' || event.isComposing) return;
		event.preventDefault();
		event.stopPropagation();
		close();
	});
	dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
	dialog.addEventListener('close', () => opener?.focus());
	dialog.addEventListener('click', event => {
		if (event.target === dialog) {
			const bounds = dialog.getBoundingClientRect();
			if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close();
		}
	});
	let searchTimer;query.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(render,120);});
	query.addEventListener('keydown', event => {
		if (!visible.length || event.isComposing) return;
		if (event.key === 'Enter') {
			clearTimeout(searchTimer);render();
			event.preventDefault();
			openDestination(visible[active]);
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			select((active + (event.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length, true);
		}
	});
	document.addEventListener('keydown', event => {
		if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
		event.preventDefault();
		if (dialog.open) close();
		else open();
	});
});


function dxMapLoading(host, busy) {
 if (!host) return;
 let status = host.querySelector(':scope > .dx-map-loading');
 if (!status && busy) {
  status = document.createElement('div');
  status.className = 'dx-map-loading';
  status.setAttribute('role', 'status');
  status.textContent = 'Loading map…';
  host.append(status);
 }
 status?.classList.toggle('is-loading', busy);
 if (status) status.setAttribute('aria-hidden', String(!busy));
}

function dxMapTiles(leaflet, url, options) {
 const layer = leaflet.tileLayer(url, options);
 const host = () => layer.getContainer()?.closest('.leaflet-container');
 layer.on('loading', () => dxMapLoading(host(), true));
 layer.on('load remove', () => dxMapLoading(host(), false));
 return layer;
}

function initPrivateProjectChapters() {
  const section = document.querySelector('.dx-recruiter-edition #private-projects');
  if (!section) return;

  const chapters = Array.from(section.querySelectorAll('.dx-private-project'));
  const links = Array.from(section.querySelectorAll('.dx-private-chapters a'));
  if (!chapters.length) return;

  const palettes = [
    ['#66512a55', '#25463c55'], ['#59402666', '#33454f66'],
    ['#54314066', '#503c2455'], ['#244b4d66', '#52492155'],
    ['#34325066', '#60442d55'], ['#43502e66', '#293d5255'],
    ['#66383055', '#35454166'], ['#4d354d66', '#2b455555'],
    ['#52462466', '#33325a55'], ['#28454f66', '#62443255'],
    ['#55412c66', '#38395255'], ['#2f504166', '#5b393755'],
  ];
  links.forEach((link, index) => link.style.setProperty('--chapter-delay', `${Math.min(index, 14) * 32}ms`));
  const navigation = section.querySelector('.dx-private-chapters');
  navigation.inert = true;
  let layer = 'b';

  let frame = 0;
  let active = -1;
  function update() {
    frame = 0;
    const position = window.innerHeight / 2;
    const bounds = section.getBoundingClientRect();
    const next = bounds.top <= position && bounds.bottom > position
      ? Math.max(0, chapters.findLastIndex((chapter) => chapter.getBoundingClientRect().top <= position))
      : -1;
    if (next === active) return;
    links[active]?.removeAttribute('aria-current');
    active = next;
    navigation.inert = active < 0;
    if (active < 0) {
      delete section.dataset.chapter;
      return;
    }
    links[active]?.setAttribute('aria-current', 'location');
    layer = layer === 'a' ? 'b' : 'a';
    const [primary, secondary] = palettes[active % palettes.length];
    section.style.setProperty(`--chapter-primary-${layer}`, primary);
    section.style.setProperty(`--chapter-secondary-${layer}`, secondary);
    section.dataset.chapter = layer === 'a' ? 'warm' : 'cool';
  }
  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  new ResizeObserver(scheduleUpdate).observe(section);
  scheduleUpdate();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPrivateProjectChapters, { once: true });
} else {
  initPrivateProjectChapters();
}

function initNavLocation() {
  const label = document.querySelector('[data-nav-section]');
  const main = document.querySelector('#main, main');
  if (!label || !main) return;

  const getSections = () => Array.from(main.querySelectorAll('section, .dx-private-project'));
  const banner = label.closest('[data-nav-location]');
  const calculator = /pricing calculator/i.test(banner.textContent);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let pending = '';
  let fading = false;

  function update() {
    frame = 0;
    const position = window.innerHeight * 0.35;
    const homeScene = document.querySelector('.is-home-scene-active');
    const candidates = homeScene
      ? [homeScene, ...homeScene.querySelectorAll('section')]
      : getSections();
    const section = candidates.findLast(item => {
      const bounds = item.getBoundingClientRect();
      return !item.closest('[hidden]') && bounds.top <= position && bounds.bottom > position &&
        (item.dataset.navTitle || item.matches('footer') || [...item.querySelectorAll('h1,h2,h3,h4')].some(heading => !heading.closest('[hidden]') && heading.getClientRects().length));
    }) || homeScene;
    const headings = section ? [...section.querySelectorAll('h1,h2,h3,h4')].filter(heading =>
      !heading.closest('[hidden], [aria-hidden="true"]') && heading.getClientRects().length
    ) : [];
    const heading = headings.findLast(item => item.getBoundingClientRect().top <= position) || headings[0];
    const step = calculator && main.innerText.match(/\bStep \d+ of \d+\s*[·:]\s*[^\n]+/i);
    const title = (step?.[0] || section?.dataset.navTitle || (section?.matches('footer') ? 'Footer' : '') || heading?.innerText || heading?.textContent || '')
      .replace(/\s+/g, ' ').replace(/([.!?])(?=[A-Z])/g, '$1 ').trim();
    pending = title ? ` · ${title}` : '';
    if (label.textContent === pending || fading) return;

    const paint = () => {
      label.textContent = pending;
      label.hidden = !pending;
    };
    if (reducedMotion.matches || !banner.closest('.scrolled')) {
      paint();
      return;
    }

    fading = true;
    const fade = banner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 105, fill: 'forwards' });
    fade.onfinish = () => {
      paint();
      fade.cancel();
      fading = false;
      if (banner.closest('.scrolled')) {
        banner.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 145, easing: 'ease-out' });
      }
    };
  }
  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('dx:journeychange', scheduleUpdate);
  window.addEventListener('dx:homescenechange', scheduleUpdate);
  new ResizeObserver(scheduleUpdate).observe(main);
  // Heading and journey metadata can change without a document scroll.
  const contentChanges = new MutationObserver(scheduleUpdate);
  const observedChanges = { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-nav-title', 'aria-selected', 'aria-current'] };
  contentChanges.observe(main, observedChanges);
  const footer = document.querySelector('footer.site-footer');
  if (footer) contentChanges.observe(footer, observedChanges);
  document.addEventListener('scroll', scheduleUpdate, {passive: true, capture: true});

  scheduleUpdate();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavLocation, { once: true });
} else {
  initNavLocation();
}

document.addEventListener('DOMContentLoaded', () => {
	const hero = document.querySelector('.dx-about-editorial .dx-about-hero');
	if (!hero) return;

	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	let frame = 0;
	const update = () => {
		frame = 0;
		const { top, height } = hero.getBoundingClientRect();
		const offset = motion.matches ? 0 : Math.min(Math.max(-top, 0), height) * 0.16;
		hero.style.setProperty('--dx-about-parallax', `${offset}px`);
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(update);
	};
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule);
	motion.addEventListener('change', schedule);
	update();
});

dxOnPageReady(() => {
	const hero = document.querySelector('.dx-n118-waitlist > .dx-page-hero');
	if (!hero || hero.dataset.n118Entrance) return;
	hero.dataset.n118Entrance = 'true';
	const art = hero.querySelector('.dx-page-hero-art');
	const sheet = document.querySelector('link[href*="/themes/dxndre/build/"]');
	if (art && sheet) art.src = new URL('../assets/img/fitness-repaired.webp',sheet.href).href;
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	if (!motion.matches) [...hero.children].filter(el=>el!==art).forEach((el,index)=>{
		el.getAnimations().forEach(animation=>animation.cancel());
		el.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:700,delay:index*90,fill:'backwards',easing:'ease-out'});
	});
	let frame;
	const paint=()=>{frame=0;if(art)art.style.setProperty('--n118-parallax',motion.matches?'0px':Math.min(hero.offsetHeight*.18,Math.max(0,-hero.getBoundingClientRect().top)*.18)+'px');};
	addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(paint);},{passive:true});
	motion.addEventListener('change',paint);paint();
});

document.addEventListener('DOMContentLoaded', () => {
	const previous = document.querySelector('[data-enquiry-referrer]');
	if (previous && document.referrer) {
		const referrer = new URL(document.referrer);
		const projects = new URL(previous.previousElementSibling.href);
		if (referrer.origin === location.origin && ![projects.pathname, location.pathname].includes(referrer.pathname)) {
			previous.href = referrer.href;
			previous.hidden = false;
		}
	}

	Promise.resolve(window.dxPageReady).then(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const hero = document.querySelector('.dx-private-gate__copy');
		Array.from(hero?.children ?? []).forEach((element, index) => element.animate(
			[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],
			{duration:650,delay:index*75,fill:'backwards',easing:'ease-out'}
		));
		const lock = document.querySelector('.dx-portfolio-lock');
		lock?.animate([{opacity:0,translate:'0 12px',scale:'.85'},{opacity:1,translate:'0 0',scale:'1'}],{duration:900,delay:250,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
		lock?.querySelector('path')?.animate([{transform:'translateY(-5px)'},{transform:'translateY(0)'}],{duration:800,delay:450,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
	});
});

document.addEventListener('click', (event) => {
	const row = event.target.closest('.dxgym-table tbody tr');
	if (!row || event.target.closest('a, button, input, select, label')) return;
	const table = row.closest('table');
	table.querySelector('.is-gym-row-focused')?.classList.remove('is-gym-row-focused');
	row.classList.add('is-gym-row-focused');
});

document.addEventListener('click', (event) => {
	const button = event.target.closest('[data-finder-next], [data-finder-back]');
	const form = button?.closest('[data-gym-finder] form');
	if (!form) return;
	const steps = [...form.querySelectorAll('fieldset')];
	const index = steps.findIndex(step => !step.hidden);
	dxGymFinderStep(steps, index + (button.hasAttribute('data-finder-next') ? 1 : -1));
});

function dxGymFinderStep(steps, index) {
 if(index<0||index>=steps.length)return;
 if (index === 1) {
  const required = new Set([...steps[0].querySelectorAll('[name="essential"]:checked')].map(input=>input.value));
  const root = steps[1].querySelector('[data-finder-priorities]');
  if (!root.dataset.grouped) {
   root.dataset.grouped='true'; root.classList.remove('dxgym-finder-options');
   const labels=[...root.children];
   for (const [key,title] of [['essential','Your essential amenities'],['other','Other amenities']]) {
    const section=document.createElement('section'); section.className='dxgym-priority-section'; section.dataset.priorityGroup=key;
    const heading=document.createElement('h3'); heading.textContent=title;
    const grid=document.createElement('div'); grid.className='dxgym-finder-options'; section.append(heading,grid);root.append(section);
   }
   labels.forEach(label=>root.querySelector('[data-priority-group="other"] .dxgym-finder-options').append(label));
   root.append(steps[1].querySelector('[data-finder-padel] label'));
  }
  root.querySelectorAll('label[data-amenity]').forEach(label=> {
   const key=label.dataset.amenity;
   label.hidden=key==='padel'&&!required.has(key);
   root.querySelector(`[data-priority-group="${required.has(key)?'essential':'other'}"] .dxgym-finder-options`).append(label);
  });
  root.querySelector('[data-priority-group="essential"]').hidden=required.size===0;
 }

	steps.forEach((step, position) => { step.hidden = position !== index; });
	const form = steps[index].closest('form');
	const root = form.closest('[data-gym-finder]');
	root.dataset.finderStep = String(index);
	const scene = root.closest('[data-finder-scene]');
	if (scene) scene.dataset.finderStep = String(index);
	root.querySelectorAll('[data-finder-progress] li').forEach((item, position) => {
		if (position === index) item.setAttribute('aria-current', 'step'); else item.removeAttribute('aria-current');
		item.classList.toggle('is-complete', position < index);
	});
	const summary = root.querySelector('[data-finder-summary]');
	if (summary) {
		const names = [...form.querySelectorAll('[name="essential"]:checked')].map(input => input.closest('label').textContent.trim());
		summary.textContent = names.length ? `Essential: ${names.join(' · ')}` : 'No essential facilities selected.';
		summary.hidden = index === 0;
	}
	const additional = root.closest('[data-gym-content]')?.querySelector('[data-finder-more]');
	if (additional) additional.hidden = index !== 2 || additional.dataset.hasResults !== 'true';
	root.dispatchEvent(new CustomEvent('dxgym:finder-step', {bubbles:true, detail:{step:index}}));
	const legend = steps[index].querySelector('legend');
	legend.tabIndex = -1;
	const origin = document.activeElement;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const entrance = !reduced ? steps[index].animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],220) : null;
	if (!reduced) steps[index].querySelectorAll('legend, fieldset > p, .dxgym-finder-options > label, .dxgym-priority-section > h3, .dxgym-match-score, .dxgym-match-card__copy > *, button').forEach((item, position) => item.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,delay:Math.min(position * 45,360),easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));
	const ready = () => {
		if (!legend.isConnected || root.dataset.finderStep !== String(index)) return;
		if (document.activeElement === origin || document.activeElement === document.body) legend.focus({preventScroll:true});
		const bar = document.querySelector('.dxgym-topbar');
		const top = Math.max(0, bar?.getBoundingClientRect().bottom || 0) + 24;
		if (legend.getBoundingClientRect().top < top || legend.getBoundingClientRect().bottom > innerHeight - 100) {
			window.scrollTo({top:Math.max(0,scrollY + legend.getBoundingClientRect().top - top),behavior:reduced?'auto':'smooth'});
		}
	};
	if (entrance) entrance.finished.then(ready,()=>{}); else requestAnimationFrame(ready);

}

function dxGymTodayHours(hours, date = new Date()) {
 if (hours?.open24 === true) return 'Today: Open 24 hours';
 const day = new Intl.DateTimeFormat('en-GB', {weekday:'short', timeZone:'Europe/London'}).format(date);
 const index = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(day);
 const today = hours?.weekly?.[index];
 return Array.isArray(today) ? `Today: ${today[0]}–${today[1]}` : hours?.sourceType === 'operator' && hours?.open24 === false ? 'Today: Check club hours' : 'Today: Hours not yet verified';
}
function dxGymRefreshTodayHours() {
 document.querySelectorAll('.dxgym-match-hours[data-hours]').forEach(pill => { pill.textContent = dxGymTodayHours(JSON.parse(pill.dataset.hours)); });
}
setInterval(dxGymRefreshTodayHours, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) dxGymRefreshTodayHours(); });

document.addEventListener('submit', (event) => {
	const form = event.target.closest('[data-gym-finder] form');
	if (!form) return;
	event.preventDefault();
	const required = [...form.querySelectorAll('[name="essential"]:checked')].map(input => input.value);
	const weights = [...form.querySelectorAll('[data-finder-priorities] select')].map(select => [select.name, Number(select.value)]);
	const gyms = JSON.parse(form.closest('[data-gym-finder]').dataset.gyms);
	const mustHave = [...new Set([...required, ...weights.filter(([, weight]) => weight === 3).map(([key]) => key)])];
	const isAssessed = value => typeof value === 'number' && Number.isFinite(value);
	const priorities = weights.filter(([, weight]) => weight > 0);
	const totalWeight = priorities.reduce((sum, [, weight]) => sum + weight, 0);
	const manual=(form.elements.finder_location?.value||'').trim().toLowerCase(),operator=form.elements.finder_chain?.value||'',price=form.elements.finder_price?.value||'',hours=form.elements.finder_hours?.value||'';
	const matches = gyms.filter(gym => (!manual || (gym.name+' '+gym.location).toLowerCase().includes(manual)) && (!operator || gym.chain===operator) && (!price || gym.price===price) && (!hours || gym.hours?.open24===true)).filter(gym => mustHave.every(key => key === 'padel' ? gym.padel === 'available' : isAssessed(gym.scores[key])))
		.map(gym => {
			const assessedWeight = priorities.reduce((sum, [key, weight]) => sum + (isAssessed(gym.scores[key]) ? weight : 0), 0);
			const sum = priorities.reduce((sum, [key, weight]) => sum + (isAssessed(gym.scores[key]) ? weight * gym.scores[key] : 0), 0);
			// This is a conservative suitability score, not a replacement for the gym's review rating.
			// Missing/unavailable amenities cannot improve a match by shrinking its denominator.
			return { ...gym, match: totalWeight ? sum / totalWeight : Number(gym.overall || 0) / 10, coverage: totalWeight ? assessedWeight / totalWeight : 1 };
		}).sort((first, second) => second.match - first.match || second.coverage - first.coverage || second.overall - first.overall);
	const results = form.querySelector('[data-finder-results]');
	results.replaceChildren();
	const finder = form.closest('[data-gym-finder]');
	const immersive = !!finder.closest('[data-finder-scene]');
	const additional = immersive ? finder.closest('[data-gym-content]').querySelector('[data-finder-more]') : null;
	const additionalResults = additional?.querySelector('[data-finder-more-results]');
	if (additionalResults) additionalResults.replaceChildren();
	if (additional) { additional.dataset.hasResults = String(matches.length > 1); additional.hidden = matches.length < 2; }

	const note = document.createElement('p');
	note.textContent = !matches.length
		? 'No reviewed gyms have assessed ratings for every essential or very important amenity. Try adjusting your priorities.'
		: 'Ranked using all your selected priorities. Essential and very important amenities must have an assessed rating. Unavailable or unassessed priorities cannot boost a match; check today’s hours before travelling.';
	results.append(note);
	const grid = document.createElement('div'); grid.className = 'dxgym-match-grid'; (additionalResults || results).append(grid);
 let displayed=0; const renderBatch=()=>{const start=displayed; displayed=Math.min(matches.length,displayed+(immersive && displayed===0 ? 4 : 3)); matches.slice(start,displayed).forEach((gym, localIndex) => { const index=start+localIndex;
  const card = document.createElement('article'); card.className = 'dxgym-match-card';
  const image = document.createElement('img');
  const placeholder = form.closest('[data-gym-finder]').dataset.placeholder;
  image.src = gym.image || placeholder; image.alt=''; image.loading='lazy';
  image.classList.toggle('is-placeholder', !gym.image);
  image.addEventListener('error', () => { if (!image.classList.contains('is-placeholder')) { image.classList.add('is-placeholder'); image.src=placeholder; } });
  card.append(image);
  const copy = document.createElement('div'); copy.className='dxgym-match-card__copy';
  const rank=document.createElement('p'); rank.className='dxgym-eyebrow'; rank.textContent=immersive && index===0 ? 'Your closest match' : 'Match '+String(index+1).padStart(2,'0');
  const title=document.createElement(immersive && index===0 ? 'h2' : 'h3'); const review=document.createElement('a'); review.href=gym.url; review.textContent=gym.name; title.append(review);
  const location=document.createElement('p'); location.className='dxgym-match-location';
  location.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const locationText=document.createElement('span'); locationText.textContent=gym.location; location.append(locationText);
  const hours=document.createElement('p'); hours.className='dxgym-match-hours'; hours.dataset.hours=JSON.stringify(gym.hours || {}); hours.textContent=dxGymTodayHours(gym.hours); hours.title='Regular hours, Europe/London. Holiday hours and facility access may differ.';
  const score=document.createElement('p'); score.className='dxgym-match-score'; score.textContent='Priority match: '+gym.match.toFixed(1)+' / 10'; card.append(score);
  const links=document.createElement('div'); links.className='dxgym-match-links';
  if (gym.hours?.source) { const source=document.createElement('a'); source.href=gym.hours.source; source.target='_blank'; source.rel='noopener'; source.textContent=gym.hours.sourceType === 'directory' ? 'Hours source ↗' : 'Operator hours ↗'; links.append(source); }
  const google=document.createElement('a'); google.href=gym.hours.google; google.target='_blank'; google.rel='noopener'; google.textContent='Check on Google ↗'; links.append(google);
  const directions=document.createElement('a'); directions.className='dxgym-match-directions'; directions.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(gym.name+' '+gym.location); directions.target='_blank'; directions.rel='noopener'; directions.textContent='Get Directions ↗'; links.prepend(directions);
  const heading=document.createElement('div'); heading.className='dxgym-match-heading'; heading.append(title,hours);
  const read=document.createElement('a');read.href=gym.url;read.textContent='Read Review ↗';read.className='dxgym-match-review';links.prepend(read);
  const amenities=document.createElement('div');amenities.className='dxgym-match-amenities';
  const names={gym:'Gym',swim:'Wetside',wet:'Wetside',spa:'Spa',cafe:'Café / Workspace',clean:'Cleanliness',parking:'Parking',padel:'Padel'};
  for(const key of new Set([...required,...priorities.map(([key])=>key)])){const available=key==='padel'?gym.padel==='available':isAssessed(gym.scores[key]);const pill=document.createElement('span');pill.className=available?'is-available':'is-unavailable';pill.innerHTML=available?'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg>':'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>';pill.append(document.createTextNode(names[key]||key));pill.title=available?'Confirmed or assessed on the recorded visit':key==='padel'&&gym.padel==='unavailable'?'Confirmed unavailable':'Not assessed or availability unverified';if(!available)pill.append(document.createTextNode(key==='padel'&&gym.padel==='unavailable'?' — unavailable':' — unverified'));amenities.append(pill);}
  const why=document.createElement('p');why.className='dxgym-match-reasons';const assessed=[...new Set([...required,...priorities.map(([key])=>key)])].filter(key=>key==='padel'?gym.padel==='available':isAssessed(gym.scores[key])).length;why.textContent=(manual?'Matches your location. ':'')+(operator?'Matches your operator. ':'')+assessed+' selected amenities confirmed or assessed. '+Math.round(gym.coverage*100)+'% of weighted priorities have recorded ratings.';
  copy.append(rank,heading,location,why,amenities,links); card.append(copy); if(immersive && index===0){card.classList.add('dxgym-match-card--featured');results.append(card);}else grid.append(card);if(start>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)card.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:500,delay:localIndex*75,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
 }); more.hidden=displayed>=matches.length; };
 const more=document.createElement('button');more.type='button';more.className='dxgym-button dxgym-load-more';more.textContent='Load 3 more gyms';(additionalResults || results).append(more);
 more.addEventListener('click',()=>{more.disabled=true;more.setAttribute('aria-busy','true');more.textContent='Loading gyms…';grid.classList.add('is-loading');setTimeout(()=>{if(!results.isConnected)return;renderBatch();grid.classList.remove('is-loading');more.disabled=false;more.removeAttribute('aria-busy');more.textContent='Load 3 more gyms';},350);});renderBatch();
 if (immersive && matches.length) finder.dispatchEvent(new CustomEvent('dxgym:finder-result',{bubbles:true,detail:{gym:matches[0]}}));
 if (!matches.length) {
  const revise=document.createElement('button');revise.type='button';revise.className='dxgym-button dxgym-finder-continue';revise.textContent='Change facilities';revise.addEventListener('click',()=>dxGymFinderStep([...form.querySelectorAll('fieldset')],0));results.append(revise);
 }
	dxGymFinderStep([...form.querySelectorAll('fieldset')], 2);
	const announcement = finder.querySelector('[data-finder-announcement]');
	if (announcement) announcement.textContent = matches.length ? `${matches.length} matching gyms. Your closest match is ${matches[0].name}.` : 'No matching gyms. Change facilities or edit priorities to try again.';
 if (!matchMedia('(prefers-reduced-motion: reduce)').matches) grid.querySelectorAll('article').forEach((card,index)=>card.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:650,delay:90+index*100,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}));
});

document.addEventListener('DOMContentLoaded', () => {
	const enableFinder = () => document.querySelectorAll('[data-gym-finder] form[hidden]').forEach(form => { form.hidden = false; });
	enableFinder();
	const gymContent = document.querySelector('[data-gym-content]');
	if (gymContent) new MutationObserver(enableFinder).observe(gymContent, { childList: true, subtree: true });
});

function dxGymDonutExample(event) {
	const segment = event.target.closest('[data-gym-donut-segment]');
	if (!segment) return;
	const tooltip = segment.closest('[data-gym-donut]').querySelector('.dxgym-donut-tooltip');
	if (!tooltip) return;
	const show = event.type === 'pointerover' || event.type === 'focusin';
	if (show) tooltip.textContent = segment.getAttribute('aria-label');
	tooltip.classList.toggle('is-visible', show);
}

['pointerover', 'pointerout', 'focusin', 'focusout'].forEach(type => {
	document.addEventListener(type, dxGymDonutExample);
});

document.addEventListener('DOMContentLoaded', () => {
	const topic = document.querySelector('.service-detail--photography .service-detail-form select[name="dropdown"]');
	const placeholder = topic?.querySelector('option[value=""]');
	if (placeholder) placeholder.textContent = 'What are you getting in touch about?';
});


dxOnPageReady(() => {
 const root=document.querySelector('.dx-site-stats'); if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const title=root.querySelector('h1');
 if(title&&!reduced.matches)title.animate([{opacity:0,translate:'0 65px',clipPath:'inset(100% 0 0)'},{opacity:1,translate:'0 0',clipPath:'inset(0 0 0)'}],{duration:1100,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
 let frame=0;
 const paint=()=>{frame=0; root.style.setProperty('--stats-title-shift',reduced.matches?'0px':Math.min(240,Math.max(0,-root.getBoundingClientRect().top)*.16)+'px');};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint);};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener('change',schedule);paint();
 if(reduced.matches||!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;observer.unobserve(entry.target);
  const card=entry.target;card.dataset.revealed='true';
  card.animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:800,easing:'cubic-bezier(.22,1,.36,1)'});
  const number=card.querySelector('[data-stat-count]');if(!number)return;
  const target=Number(number.dataset.statCount), span=number.querySelector('span'),start=performance.now();
  const tick=now=>{const progress=reduced.matches?1:Math.min(1,(now-start)/1050);span.textContent=new Intl.NumberFormat('en-GB').format(Math.round(target*(1-Math.pow(1-progress,3))));if(progress<1)requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
 }),{threshold:.2});
 root.querySelectorAll('dl>div, figure').forEach(card=>observer.observe(card));
});

// Return to the live calculator when the full service was opened from its detail pane.
document.addEventListener('click', event => {
 const link = event.target.closest('[data-return-calculator]');
 if (!link) return;
 try {
  if (window.opener && !window.opener.closed && window.opener.location.origin === location.origin && window.opener.location.pathname.includes('/pricing-calculator')) {
   event.preventDefault();
   window.opener.focus();
   window.close();
  }
 } catch (_) { /* The normal link restores the saved calculator if its original tab is unavailable. */ }
});

// One entrance for each Gym League hero, including dashboard navigation updates.
(() => {
 const entered = new WeakSet();
 const reveal = () => {
  const hero = document.querySelector('.dxgym-hero');
  if (!hero || entered.has(hero)) return;
  entered.add(hero);
  hero.dataset.entrancePlayed = 'true';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const easing = 'cubic-bezier(.22,1,.36,1)';
  hero.querySelector('.dxgym-hero-slideshow')?.animate(
   [{opacity:0,scale:'1.035'},{opacity:1,scale:'1'}],
   {duration:1400,easing,fill:'backwards'}
  );
  [...hero.children].filter(el => el.matches('p,h1,.dxgym-hero-caption,.dxgym-slideshow-controls')).forEach((el,index) => {
   el.animate([{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 0'}],
    {duration:850,delay:140+index*85,easing,fill:'backwards'});
  });
 };
 dxOnPageReady(reveal);
 document.addEventListener('dxgym:rendered', () => Promise.resolve(window.dxPageReady).then(reveal));
})();

// Let the content move freely against a nearly stationary page atmosphere.
dxOnPageReady(()=>{
 const enquiry=document.querySelector('.enquiry-layout'),contact=document.querySelector('.dx-contact-page');
 if(enquiry){document.body.classList.add('dx-enquiry-atmosphere');}
 if(contact)document.body.classList.add('dx-contact-atmosphere');
 if(enquiry||contact){
  const atmosphere=document.createElement('div');atmosphere.className='dx-page-atmosphere';atmosphere.setAttribute('aria-hidden','true');document.body.prepend(atmosphere);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let queued=false;
  const paint=()=>{queued=false;atmosphere.style.translate=`0 ${reduced.matches?0:-Math.min(scrollY*.035,90)}px`;};
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(paint);}};
  addEventListener('scroll',schedule,{passive:true});reduced.addEventListener('change',schedule);paint();
 }
 const menu=document.querySelector('.dx-menu__content');
 if(menu){
  menu.querySelectorAll('a[href]').forEach(link=>{if(new URL(link.href,location.href).pathname==='/buses/'&&location.pathname.startsWith('/buses')){link.classList.add('is-current-buses');link.setAttribute('aria-current','page');}});
  const inner=menu.closest('.dx-menu__inner');const size=()=>{if(inner)inner.classList.toggle('dx-menu-can-center',inner.scrollHeight<=inner.clientHeight+2&&menu.scrollHeight<innerHeight-180);};
  new ResizeObserver(size).observe(menu);addEventListener('resize',size);size();
 }
});

dxOnPageReady(()=>{
 const launcher=document.getElementById('dx-command-open');
 if(!launcher)return;
 launcher.setAttribute('aria-label','Open site search and commands');
 const sync=()=>{
  const banner=document.querySelector('.cmplz-cookiebanner');
  const style=banner&&getComputedStyle(banner);
  document.body.classList.toggle('dx-consent-banner-visible',!!banner&&style.display!=='none'&&style.visibility!=='hidden'&&Number(style.opacity)!==0&&banner.getBoundingClientRect().height>0);
 };
 const banner=document.querySelector('.cmplz-cookiebanner');if(banner)new MutationObserver(sync).observe(banner,{attributes:true,attributeFilter:['class','style','hidden']});
 sync();document.addEventListener('cmplz_status_change',sync);
});

// Apply the same loading treatment to the other photo viewers.
dxOnPageReady(()=>{
 const selector='.dxf-media-dialog img,.gym-review-lightbox__image,.wp-lightbox-overlay .lightbox-image-container img';
 const versions=new WeakMap();
 const load=async image=>{
  if(!image.matches(selector)||!image.getAttribute('src'))return;
  const surface=image.closest('.dxf-media-dialog,.gym-review-lightbox,.wp-lightbox-overlay');if(!surface)return;
  const revision=(versions.get(image)||0)+1;versions.set(image,revision);
  let loader=surface.querySelector('.dx-photo-loader');if(!loader){loader=document.createElement('div');loader.className='dx-photo-loader';loader.setAttribute('role','status');loader.innerHTML='<span class="dx-photo-loader__ring" aria-hidden="true"></span><span>Developing the view…</span>';surface.append(loader);}
  loader.hidden=false;surface.setAttribute('aria-busy','true');
  try{await image.decode();}catch{}
  if(versions.get(image)!==revision)return;
  loader.hidden=true;surface.setAttribute('aria-busy','false');
 };
 document.querySelectorAll(selector).forEach(load);
 new MutationObserver(records=>records.forEach(record=>{
  if(record.type==='attributes'&&record.target instanceof HTMLImageElement)load(record.target);
  record.addedNodes.forEach(node=>{if(node.nodeType!==1)return;if(node.matches(selector))load(node);node.querySelectorAll?.(selector).forEach(load);});
 })).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src','srcset']});
});

// Diary chapter and media entrances share the page's reduced-motion preference.
(() => {
 const start=()=>{const entry=document.querySelector('.bus-diary-entry');if(!entry)return;const nodes=entry.querySelectorAll('.dx-story-sample > p,.story-chapter > div > *, .dx-diary-moment,.bus-panel__topbar,.dx-journey-explore,.bus-map-meta');
 const observer=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.remove('is-waiting');observer.unobserve(item.target);}}),{threshold:.06});
 nodes.forEach(node=>{node.classList.add('dx-diary-reveal');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){node.classList.add('is-waiting');observer.observe(node);}});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

// Draw directional UI symbols consistently on devices with emoji fonts.
(() => {
 const start=()=>{
 const scope='.dxbus-app,#dxgym-app,.dxcp-shell,.pricing-calculator,.dx-journey';
 const paths={'↗':'M4 20 20 4M5 4h15v15','→':'M3 12h18m-7-7 7 7-7 7','←':'M21 12H3m7-7-7 7 7 7','⇄':'M3 7h18m-5-4 5 4-5 4M21 17H3m5-4-5 4 5 4'};
 const paint=root=>{if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(node=>{if(!node.parentElement?.closest(scope)||node.parentElement.closest('svg,script,style,textarea,option,.dx-ui-symbol')||!/[↗→←⇄]/u.test(node.nodeValue))return;const parts=node.nodeValue.split(/([↗→←⇄][\uFE0E\uFE0F]?)/u);const fragment=document.createDocumentFragment();parts.forEach(part=>{if(!paths[part[0]])fragment.append(document.createTextNode(part));else{const span=document.createElement('span');span.className='dx-ui-symbol';span.setAttribute('aria-hidden','true');span.innerHTML='<svg viewBox="0 0 24 24"><path d="'+paths[part[0]]+'"/></svg>';fragment.append(span);}});node.replaceWith(fragment);});};
 paint(document.body);new MutationObserver(records=>records.forEach(record=>{if(record.type==='characterData')paint(record.target.parentNode);else record.addedNodes.forEach(node=>{if(node.nodeType===1&&!node.closest('.dx-ui-symbol'))paint(node);else if(node.nodeType===3)paint(node.parentNode);});})).observe(document.body,{subtree:true,childList:true,characterData:true});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

// A quiet loading surface for every gallery, including dynamically added photographs.
(() => {
 const start=()=>{
 const selector='[class*="gallery"] img,[class*="photo-grid"] img,.dxf-media-grid img,.wp-block-gallery img,.gym-review-gallery img,[data-photo] img';
 const versions=new WeakMap();
 const bind=img=>{if(img.matches('[data-photo-medium],.dx-gallery-upgrade'))return;const source=img.currentSrc||img.src;if(versions.get(img)===source)return;versions.set(img,source);const parent=img.parentElement?.tagName==='PICTURE'?img.parentElement.parentElement:img.parentElement;if(!parent)return;
 const finish=()=>{if(versions.get(img)!==source)return;img.classList.remove('dx-gallery-pending');if(!parent.querySelector('.dx-gallery-pending')){parent.classList.remove('dx-gallery-loading');parent.removeAttribute('aria-busy');}if(img.naturalWidth)img.classList.add('dx-gallery-ready');};
 if(img.complete){if(img.naturalWidth)img.decode?.().catch(()=>{});return;}
 parent.classList.add('dx-gallery-loading');parent.setAttribute('aria-busy','true');img.classList.add('dx-gallery-pending');
 img.addEventListener('load',()=>{if(img.decode)img.decode().catch(()=>{}).then(finish);else finish();},{once:true});img.addEventListener('error',finish,{once:true});
 };
 document.querySelectorAll(selector).forEach(bind);new MutationObserver(records=>records.forEach(record=>{if(record.type==='attributes'){if(record.target.matches(selector))bind(record.target);}else record.addedNodes.forEach(node=>{if(node.nodeType!==1)return;if(node.matches(selector))bind(node);node.querySelectorAll(selector).forEach(bind);});})).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src','srcset']});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
// Editorial diary chapters use a fixed, crossfading scene and a compact chapter rail.
dxOnPageReady(()=>{
 const entry=document.querySelector('.bus-diary-entry'),story=entry?.querySelector('.dx-story-sample');if(!story)return;
 const chapters=[...story.querySelectorAll('.story-chapter')],nav=story.querySelector('.dx-story-contents');
 const dock=entry.querySelector('.bus-dock');if(dock)dock.closest('.bus-map-shell')?.append(dock);
 chapters.forEach(chapter=>{const content=chapter.querySelector(':scope > div');if(!content || content.querySelector('.dx-diary-heading'))return;const heading=document.createElement('header');heading.className='dx-diary-heading';const body=document.createElement('div');body.className='dx-diary-body';const number=chapter.querySelector(':scope > span');if(number)heading.append(number);[...content.children].forEach(child=>{if(child.matches('.dx-eyebrow,h2'))heading.append(child);else body.append(child);});content.replaceChildren(heading,body);});
 if(nav){nav.classList.add('dx-diary-chapter-nav');const mapLink=document.createElement('a');mapLink.href='#bus-stage';mapLink.textContent='Journey map';nav.append(mapLink);const intro=document.createElement('div');intro.className='dx-diary-intro';[...story.querySelectorAll(':scope > p')].forEach(item=>intro.append(item));const experience=story.closest('.dx-story-experience');entry.insertBefore(intro,experience);entry.insertBefore(nav,experience);}
 const scene=document.createElement('div');scene.className='dx-diary-scene';scene.setAttribute('aria-hidden','true');const layers=[document.createElement('div'),document.createElement('div')];scene.append(...layers);entry.prepend(scene);
 const palettes=[['#76312b88','#44352388'],['#234c6488','#35584988'],['#69432b88','#50293688'],['#3d355c88','#25484188']];let active=-1,layer=0,frame=0;
 const update=()=>{frame=0;const bounds=story.getBoundingClientRect();entry.classList.toggle('has-diary-scene',bounds.top<innerHeight*.8 && bounds.bottom>0);const next=Math.max(0,chapters.findLastIndex(chapter=>chapter.getBoundingClientRect().top<innerHeight*.5));if(next!==active){active=next;layer=1-layer;const colors=palettes[next%palettes.length];layers[layer].style.background=`radial-gradient(ellipse at 12% 38%,${colors[0]},transparent 65%),radial-gradient(ellipse at 88% 72%,${colors[1]},transparent 65%),#090d0d`;layers.forEach((item,index)=>item.classList.toggle('is-active',index===layer));}nav?.querySelectorAll('a').forEach((link,index)=>{const mapVisible=(entry.querySelector('#bus-stage')?.getBoundingClientRect().top || Infinity)<innerHeight*.4;const selected=index===(mapVisible?chapters.length:next);if(selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});if(nav)entry.style.setProperty('--diary-nav-top',`${Math.max(0,document.querySelector('#header')?.getBoundingClientRect().bottom||0)}px`);};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);update();
 nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',event=>{const target=document.getElementById(link.hash.slice(1));if(!target)return;event.preventDefault();const offset=(document.querySelector('#header')?.clientHeight||0)+(nav.clientHeight||0)+24;window.scrollTo({top:Math.max(0,scrollY+target.getBoundingClientRect().top-offset),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}));
});

// Keep the first page heading clear of the real navigation at every breakpoint.
dxOnPageReady(() => {
 const nav=document.querySelector('#header'); if(!nav)return;
 const headings=[...document.querySelectorAll('#wrapper h1,#wrapper h2,#wrapper .h1')].filter(el=>!el.closest('nav,dialog,[hidden],.dxbus-app,.dxgym-app') && el.getClientRects().length);
 const heading=headings[0];if(!heading)return;
 const hero=heading.closest('[class*="hero"],.wp-block-cover,section,.content');if(!hero)return;
 // These components reserve their own navigation clearance in CSS.
 if(hero.closest('.dx-showcase,.dx-component-reference'))return;
 let frame=0;
 const update=()=>{frame=0;hero.style.removeProperty('--dx-hero-clearance');hero.classList.remove('dx-header-safe-hero');const top=heading.getBoundingClientRect().top+scrollY;const clearance=Math.max(0,nav.offsetHeight+48-top);document.documentElement.style.setProperty('--dx-page-header-height',nav.offsetHeight+'px');if(clearance>0 && top<innerHeight*1.5){hero.style.setProperty('--dx-hero-base-padding',getComputedStyle(hero).paddingTop);hero.style.setProperty('--dx-hero-clearance',Math.ceil(clearance)+'px');hero.classList.add('dx-header-safe-hero');for(let pass=0;pass<6;pass++){const remaining=nav.offsetHeight+48-(heading.getBoundingClientRect().top+scrollY);if(remaining<1)break;const current=parseFloat(hero.style.getPropertyValue('--dx-hero-clearance'))||0;hero.style.setProperty('--dx-hero-clearance',Math.ceil(current+remaining*2)+'px');}}};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};new ResizeObserver(schedule).observe(nav);window.addEventListener('resize',schedule);document.fonts?.ready.then(schedule);setTimeout(schedule,600);setTimeout(schedule,1800);update();
});
// The closing atmosphere belongs to the viewport, never the content container.
dxOnPageReady(()=>{
 const section=document.querySelector('.dxj-memories');if(!section)return;
 const glow=document.createElement('div');glow.className='dxj-memories-glow';glow.setAttribute('aria-hidden','true');document.body.append(glow);
 const observer=new IntersectionObserver(entries=>{glow.classList.toggle('is-visible',entries[0].isIntersecting);},{rootMargin:'-12% 0px -12% 0px',threshold:0});observer.observe(section);
});

dxOnPageReady(()=>{const command=document.querySelector('#dx-command-open');if(!command)return;let frame;const place=()=>{frame=0;const box=command.getBoundingClientRect();document.querySelectorAll('.dxbus-toast').forEach(toast=>{toast.style.setProperty('--dx-toast-bottom',(innerHeight-box.top+16)+'px');toast.style.maxWidth='min(420px,calc(100vw - 32px))';});};const schedule=()=>{if(!frame)frame=requestAnimationFrame(place);};new ResizeObserver(schedule).observe(command);new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});addEventListener('resize',schedule);place();});

// Gallery rows request thumbnails first, then crossfade decoded Large variants.
dxOnPageReady(() => {
	const selector='img[data-photo-medium]', known=new WeakSet(), started=new WeakSet(), queue=[];
	let active=0;
	const decoded=async (src)=>{const image=new Image();image.decoding='async';image.src=src;await image.decode();return image;};
	const upgrade=async image=>{
		if(!image.isConnected)return;
		try {
			if(image.dataset.photoThumb){const thumb=await decoded(image.dataset.photoThumb);if(!image.isConnected)return;image.src=thumb.src;await image.decode();image.dataset.photoQuality='thumbnail';image.classList.add('dx-photo-decoded');image.parentElement?.classList.remove('dx-photo-awaiting');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await image.animate([{opacity:0},{opacity:1}],{duration:800,easing:'cubic-bezier(.22,1,.36,1)'}).finished;}
			const source=image.dataset.photoFull||image.dataset.photoLarge||image.dataset.photoMedium;
			if(!source)return;
			const next=await decoded(source);if(!image.isConnected)return;
			if(!image.classList.contains('dx-photo-decoded')){image.src=next.src;await image.decode();image.classList.add('dx-photo-decoded');image.parentElement?.classList.remove('dx-photo-awaiting');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await image.animate([{opacity:0},{opacity:1}],{duration:800,easing:'cubic-bezier(.22,1,.36,1)'}).finished;image.dataset.photoQuality='large';return;}
			if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
				const overlay=image.cloneNode(false);overlay.removeAttribute('data-photo-medium');overlay.removeAttribute('data-photo-thumb');overlay.removeAttribute('data-photo-large');overlay.removeAttribute('data-photo-full');overlay.removeAttribute('id');overlay.alt='';overlay.setAttribute('aria-hidden','true');overlay.className='dx-gallery-upgrade';
				overlay.style.setProperty('position','absolute','important');overlay.style.setProperty('pointer-events','none');overlay.style.setProperty('z-index','1');overlay.src=next.src;const parent=image.parentElement;
				if(getComputedStyle(parent).position==='static')parent.style.position='relative';
				overlay.removeAttribute('srcset');overlay.removeAttribute('sizes');overlay.loading='eager';await overlay.decode();const align=()=>{const box=image.getBoundingClientRect(),host=parent.getBoundingClientRect();overlay.style.setProperty('inset','auto');overlay.style.setProperty('left',(box.left-host.left-parent.clientLeft+parent.scrollLeft)+'px');overlay.style.setProperty('top',(box.top-host.top-parent.clientTop+parent.scrollTop)+'px');overlay.style.setProperty('width',getComputedStyle(image).width,'important');overlay.style.setProperty('height',getComputedStyle(image).height,'important');overlay.style.setProperty('object-fit',getComputedStyle(image).objectFit);overlay.style.setProperty('object-position',getComputedStyle(image).objectPosition);};align();const alignment=new ResizeObserver(align);alignment.observe(image);parent.append(overlay);await overlay.animate([{opacity:0},{opacity:1}],{duration:550,fill:'forwards',easing:'ease-in-out'}).finished;alignment.disconnect();
				image.src=next.src;await image.decode();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));overlay.remove();
			}else image.src=next.src;
			image.dataset.photoQuality=image.dataset.photoFull?'full':'large';
		}catch(_){image.parentElement?.classList.remove('dx-photo-awaiting');if(!image.src.startsWith('data:')&&image.naturalWidth)image.classList.add('dx-photo-decoded');image.dataset.photoQuality=image.src.startsWith('data:')?'error':'thumbnail';}
	};
	const drain=()=>{while(active<3&&queue.length){const image=queue.shift();active++;upgrade(image).finally(()=>{active--;drain();});}};
	const row=image=>{
		const gallery=image.closest('.dxb-gallery,.dx-photo-grid,.dxf-media-grid,.wp-block-gallery,.gym-review-gallery__grid,[data-photo-gallery],#dxb-gallery')||image.parentElement;
		const top=image.getBoundingClientRect().top;
		const images=[...gallery.querySelectorAll(selector)].filter(item=>Math.abs(item.getBoundingClientRect().top-top)<32);
		for(const item of images.length?images:[image])if(!started.has(item)){started.add(item);observer?.unobserve(item);queue.push(item);}
		drain();
	};
	const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top).forEach(entry=>row(entry.target)),{rootMargin:'100px 0px'}):null;
	const bind=image=>{if(image.closest('.dx-photo-hero')||known.has(image))return;known.add(image);const width=Number(image.getAttribute('width')),height=Number(image.getAttribute('height'));if(width>0&&height>0){image.style.setProperty('--dx-photo-ratio',width+'/'+height);image.style.setProperty('aspect-ratio',width+'/'+height,'important');image.style.setProperty('object-fit','cover','important');
 const reserve=()=>{const renderedWidth=parseFloat(getComputedStyle(image).width);if(renderedWidth>0)image.style.setProperty('height',(renderedWidth*height/width)+'px','important');};reserve();new ResizeObserver(reserve).observe(image);
 }image.dataset.photoQuality='pending';image.parentElement?.classList.add('dx-photo-awaiting');if(observer)observer.observe(image);else row(image);};
	document.querySelectorAll(selector).forEach(bind);
	new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1){if(node.matches(selector))bind(node);node.querySelectorAll(selector).forEach(bind);}}).observe(document.body,{childList:true,subtree:true});
});

// Footer route status stays in normal document flow and sticks within its footer.
dxOnPageReady(()=>{const status=document.querySelector('.dxbus-app #dxb-status'),footer=document.querySelector('.dxbus-main .dx-site-footer, .dxbus-main footer');if(status&&footer){footer.prepend(status);status.classList.add('is-footer-status');}});

// Refresh anti-spam timing tokens independently of cached contact-page markup.
dxOnPageReady(()=>{document.querySelectorAll('form input[name="dx_contact_challenge"]').forEach(field=>{fetch('/wp-json/dx-site/v1/contact-challenge',{cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():Promise.reject()).then(data=>{if(typeof data.token==='string')field.value=data.token;}).catch(()=>{});});});

// Keep symbolic glyphs in text presentation on platforms with colour-emoji fallback.
dxOnPageReady(() => {
	const symbols=/([\u2190-\u21ff\u2300-\u23ff\u2600-\u27bf])[\ufe0e\ufe0f]?/g;
	const normalise=root=>{
		if(root.nodeType===3){if(root.parentElement?.closest('script,style,code,pre,textarea,svg'))return;const next=root.nodeValue.replace(symbols,'$1\ufe0e');if(next!==root.nodeValue)root.nodeValue=next;return;}
		const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let text;while((text=walker.nextNode()))normalise(text);
	};
	normalise(document.body);
	new MutationObserver(records=>{for(const record of records){if(record.type==='characterData')normalise(record.target);else record.addedNodes.forEach(normalise);}}).observe(document.body,{childList:true,subtree:true,characterData:true});
});

// Keep supporting investment copy in readable sentence case as totals update.
dxOnPageReady(()=>{
	const calculator=document.querySelector('.pricing-calculator');if(!calculator)return;
	const tidy=()=>calculator.querySelectorAll('.summary-price [data-pay-today], [data-multi-price-note], [data-multi-monthly]').forEach(node=>{
		const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let text;
		while((text=walker.nextNode())){const next=text.nodeValue.replace(/AFTER FINAL QUOTE ACCEPTANCE/g,'After final quote acceptance').replace(/INDICATIVE TOTAL\. CONFIGURE EACH SERVICE TO REFINE ITS REQUIREMENTS AND PRICE\./g,'Indicative total. Configure each service to refine its requirements and price.');if(next!==text.nodeValue)text.nodeValue=next;}
	});
	tidy();new MutationObserver(tidy).observe(calculator,{childList:true,subtree:true,characterData:true});
});

// Public editorial refinements share the splash release point.
dxOnPageReady(() => {
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	const hero = document.querySelector('body.page-about .dx-about-editorial .dx-about-hero');
	if (hero && !hero.dataset.editorialEntrance) {
		hero.dataset.editorialEntrance = 'true';
		if (!motion.matches) {
			const targets = [...hero.querySelectorAll(':scope > .dx-eyebrow, :scope > h1, .dx-about-portrait, .dx-about-intro > p, .dx-about-intro > a, .dx-about-location')];
			targets.forEach((element, index) => element.animate([{opacity:0,translate:'0 28px'},{opacity:1,translate:'0 0'}], {duration:1100,delay:index*110,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}));
		}
	}
	const bus = document.querySelector('body.home .dx-bus-feature');
	if (bus && !bus.querySelector('[data-bus-dashboard-cta]')) {
		const primary = [...bus.querySelectorAll('a')].find(link => new URL(link.href, location.href).pathname === '/buses/');
		if (primary) {
			const secondary = document.createElement('a');
			secondary.className = 'dx-cta dx-cta--outline dx-bus-dashboard-cta';
			secondary.dataset.busDashboardCta = '';
			secondary.href = new URL('/buses/routes/92/', location.href).href;
			secondary.append(document.createTextNode('Open bus dashboard '));
			const arrow = document.createElement('span'); arrow.textContent = '↗'; arrow.setAttribute('aria-hidden','true'); secondary.append(arrow);
			primary.closest('.wp-block-buttons')?.append(secondary);
			if (!secondary.isConnected) primary.after(secondary);
		}
	}
	const status = document.querySelector('#dxbus-pinned-map-status');
	if (status) {
		let previous = '';
		const update = () => {
			const text = status.textContent.trim();
			status.toggleAttribute('data-has-message', Boolean(text));
			if (text && text !== previous && !motion.matches) {
				status.getAnimations().forEach(animation => animation.cancel());
				status.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:400,easing:'ease-out'});
			}
			previous = text;
		};
		new MutationObserver(update).observe(status,{childList:true,subtree:true,characterData:true}); update();
	}
});

// Shared public London clocks, using the zone's automatic GMT/BST changes.
document.addEventListener('DOMContentLoaded', () => {
 const clocks = [...document.querySelectorAll('[data-london-live]')];
 const format = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
 const tick=()=>clocks.forEach(clock=>{const now=new Date(),parts=format.formatToParts(now);let digits=clock.querySelector('.dx-live-clock-time'),zone=clock.querySelector('.dx-live-clock-zone');if(!digits){digits=document.createElement('span');digits.className='dx-live-clock-time';zone=document.createElement('span');zone.className='dx-live-clock-zone';clock.replaceChildren(digits,document.createTextNode(' '),zone);}digits.textContent=parts.filter(part=>part.type!=='timeZoneName').map(part=>part.value).join('').trim();zone.textContent=(parts.find(part=>part.type==='timeZoneName')?.value||'GMT').replace(/^GMT$/,'GMT+0');clock.dateTime=now.toISOString();});
 tick(); if(clocks.length) setInterval(tick,1000);
});
// Photography starts at true black; change the page surface only once the hero has left view.
dxOnPageReady(() => {
 const hero=document.querySelector('.dx-photo-hero');
 if(!hero)return;
 const update=()=>document.body.classList.toggle('dx-photo-past-hero',hero.getBoundingClientRect().bottom<=0);
 let frame=0;const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update()})};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update();
});
// Full-document transitions preserve WordPress handlers, navigation history and access checks.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const reset=()=>{document.documentElement.classList.remove('dx-page-leaving');document.querySelector('.dx-document-transition')?.remove()};
 addEventListener('pageshow',reset);
 document.addEventListener('click',event=>{
  const a=event.target.closest?.('a[href]');
  if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.target&&a.target!=='_self'||a.hasAttribute('download')||a.closest('[role="dialog"],dialog')||a.matches('[data-bs-toggle],[data-gym-nav],[data-dxbus-nav]')||reduced.matches)return;
  const url=new URL(a.href,location.href);
  if(url.origin!==location.origin||url.pathname===location.pathname||/\.(?:pdf|zip|png|jpe?g|webp|svg)$/i.test(url.pathname)||/^\/(?:wp-admin|wp-login|dashboard)(?:\/|\.)/.test(url.pathname))return;
  event.preventDefault();
  const shade=document.createElement('div');shade.className='dx-document-transition';shade.setAttribute('aria-hidden','true');document.body.append(shade);requestAnimationFrame(()=>document.documentElement.classList.add('dx-page-leaving'));
  setTimeout(()=>location.assign(url.href),190);
 });
})();
dxOnPageReady(()=>{
 const calculator=document.querySelector('.pricing-calculator');if(!calculator)return;
 const spaceActions=()=>calculator.querySelectorAll('button').forEach(button=>{
  if(button.querySelector('.dx-action-label')||[...button.childNodes].some(node=>node.nodeType!==Node.TEXT_NODE))return;
  const text=button.textContent.trim(),before=text.match(/^([←↖])\s*(.+)$/),after=text.match(/^(.+?)\s*([↗→↓])$/);
  if(!before&&!after)return;
  const label=document.createElement('span'),arrow=document.createElement('span');label.className='dx-action-label';arrow.className='dx-action-arrow';arrow.setAttribute('aria-hidden','true');
  label.textContent=before?before[2]:after[1];arrow.textContent=before?before[1]:after[2];button.replaceChildren(...(before?[arrow,label]:[label,arrow]));
 });
 spaceActions();new MutationObserver(spaceActions).observe(calculator,{childList:true,subtree:true});
});

// Reuse each displayed photograph for a decorative blurred halo; no extra image asset.
function dxImageHalos(){
 document.querySelectorAll('.dx-portfolio-apps__image,.dx-product-story > picture,.dx-product-demo > img').forEach(media=>{
  if(media.parentElement.classList.contains('dx-image-halo'))return;
  const image=media.matches('img')?media:media.querySelector('img');if(!image)return;
  const halo=document.createElement('figure');halo.className='dx-image-halo';media.before(halo);halo.append(media);
  const paint=()=>halo.style.setProperty('--image-glow','url('+JSON.stringify(image.currentSrc||image.src)+')');
  if(image.complete&&image.naturalWidth)paint();image.addEventListener('load',paint);new MutationObserver(paint).observe(image,{attributes:true,attributeFilter:['src','srcset']});
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dxImageHalos,{once:true});else dxImageHalos();

// Enlarge the editorial selection without leaving either Photography page.
function dxEditorialPhotographs() {
 const links=[...document.querySelectorAll('[data-dx-editorial-photo]')];
 if(!links.length)return;
 const dialog=document.createElement('dialog');dialog.className='dx-editorial-lightbox';dialog.setAttribute('aria-label','Selected photograph');
 dialog.innerHTML='<div class="dx-editorial-lightbox__glow" aria-hidden="true"></div><button type="button" class="dx-editorial-lightbox__close" aria-label="Close photograph">Close ×</button><img class="dx-editorial-lightbox__image" alt=""><div class="dx-editorial-lightbox__bar"><button type="button" data-previous aria-label="Previous photograph">← Previous</button><p aria-live="polite"></p><button type="button" data-next aria-label="Next photograph">Next →</button></div>';
 document.body.append(dialog);let index=0,opener;
 let imageSequence=0;
 const show=async i=>{index=(i+links.length)%links.length;const token=++imageSequence,link=links[index],image=dialog.querySelector('img'),preview=new Image();preview.src=link.href;try{await preview.decode();}catch{return;}if(token!==imageSequence)return;const animate=dialog.open&&!matchMedia('(prefers-reduced-motion: reduce)').matches;image.getAnimations().forEach(a=>a.cancel());if(animate)await image.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX(-8px)'}],{duration:180,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});if(token!==imageSequence)return;dialog.querySelector('.dx-editorial-lightbox__glow').style.backgroundImage='url('+JSON.stringify(link.href)+')';image.src=link.href;image.alt=link.querySelector('img').alt;dialog.querySelector('p').textContent=link.dataset.caption+' · '+(index+1)+' / '+links.length;if(animate)image.animate([{opacity:0,transform:'translateX(8px)'},{opacity:1,transform:'translateX(0)'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});};
 links.forEach((link,i)=>link.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();opener=link;show(i);dialog.showModal();}));
 let closing=false;
 const dismiss=async()=>{if(closing||!dialog.open)return;closing=true;++imageSequence;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){dialog.classList.add('is-dismissing');await dialog.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(10px) scale(.985)'}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)'}).finished.catch(()=>{});}dialog.close();dialog.classList.remove('is-dismissing');closing=false;};
 dialog.querySelector('.dx-editorial-lightbox__close').addEventListener('click',dismiss);
 dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss();});
 dialog.querySelector('[data-previous]').addEventListener('click',()=>show(index-1));dialog.querySelector('[data-next]').addEventListener('click',()=>show(index+1));
 dialog.addEventListener('keydown',event=>{if(event.key==='ArrowRight'){event.preventDefault();show(index+1);}if(event.key==='ArrowLeft'){event.preventDefault();show(index-1);}});
 dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dxEditorialPhotographs);else dxEditorialPhotographs();

function dxPhotographyScrollAtmosphere(){
 const page=document.querySelector('.service-detail--photography');if(!page)return;
 const atmosphere=document.createElement('div');atmosphere.className='dx-photo-scroll-atmosphere';atmosphere.setAttribute('aria-hidden','true');atmosphere.innerHTML='<i></i><i></i><i></i>';page.prepend(atmosphere);const layers=[...atmosphere.children];let frame;
 const paint=()=>{frame=null;const rect=page.getBoundingClientRect(),progress=Math.max(0,Math.min(1,(-rect.top+innerHeight*.2)/Math.max(1,rect.height-innerHeight)));const t=progress*2;layers.forEach((layer,i)=>layer.style.opacity=String(Math.max(0,1-Math.abs(t-i))));};
 const update=()=>{if(!frame)frame=requestAnimationFrame(paint);};addEventListener('scroll',update,{passive:true});addEventListener('resize',update);paint();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dxPhotographyScrollAtmosphere);else dxPhotographyScrollAtmosphere();


// Apps editorial backdrop: only two decoded images are kept in the compositor.
dxOnPageReady(() => {
 const hero=document.querySelector('.dx-apps-hero'); if(!hero)return;
 const atmosphere=hero.querySelector('.dx-apps-atmosphere');
 // Fixed viewport layers must not inherit a content container's transform or clipping.
 document.body.append(atmosphere); atmosphere.style.zIndex='0';
 const marketplace=hero.closest('.dx-app-marketplace'); marketplace.style.zIndex='1';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const images=[...atmosphere.querySelectorAll('.dx-apps-slides img')];
 const slides=JSON.parse(atmosphere.dataset.slides||'[]');
 let current=-1,active=0,timer,paused=motion.matches,pending=false;
 const button=document.createElement('button');button.type='button';button.className='dx-apps-motion-toggle';hero.append(button);
 function label(){images.forEach(image=>image.getAnimations().forEach(animation=>paused?animation.pause():animation.play()));button.textContent=paused?'Play background':'Pause background';button.setAttribute('aria-pressed',String(!paused));atmosphere.classList.toggle('is-paused',paused);}
 async function advance(){
  if(pending||!slides.length)return;pending=true;
  const next=(current+1)%slides.length,target=images[1-active];target.src=slides[next];
  try{await target.decode();target.getAnimations().forEach(animation=>animation.cancel());if(!motion.matches){const zoom=target.animate([{transform:'scale(1)'},{transform:'scale(1.12)'}],{duration:10000,easing:'linear',fill:'forwards'});if(paused)zoom.pause();}target.classList.add('is-visible');images[active].classList.remove('is-visible');active=1-active;current=next;}catch(e){}finally{pending=false;}
 }
 function schedule(){clearInterval(timer);if(!paused)timer=setInterval(()=>{if(!document.hidden)advance();},6500);label();}
 button.addEventListener('click',()=>{paused=!paused;schedule();});
 motion.addEventListener('change',()=>{paused=motion.matches;schedule();});
 hero.querySelectorAll('.dx-apps-peek a').forEach(link=>link.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const target=document.getElementById(link.hash.slice(1));if(!target)return;event.preventDefault();target.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});target.focus({preventScroll:true});history.replaceState(null,'',link.hash);}));
 advance();schedule();
 if(!motion.matches){
  atmosphere.animate([{opacity:0},{opacity:1}],{duration:1800,easing:'ease-out',fill:'backwards'});
  [...hero.querySelectorAll(':scope > p,:scope > h1,:scope > button')].forEach((e,i)=>e.animate([{opacity:0,translate:'0 30px',filter:'blur(5px)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],{duration:1200,delay:150+i*150,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.animate([{opacity:0,translate:'0 28px'},{opacity:1,translate:'0 0'}],{duration:1000,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});observer.unobserve(entry.target);}}),{threshold:.08});
  marketplace.querySelectorAll(':scope > section').forEach(e=>observer.observe(e));
  hero.querySelector('.dx-apps-peek')?.animate([{opacity:0,transform:'translateY(90px) scale(.82)',filter:'blur(12px)'},{opacity:1,transform:'translateY(-5px) scale(1.015)',filter:'blur(0)',offset:.78},{opacity:1,transform:'translateY(0) scale(1)',filter:'blur(0)'}],{duration:1450,delay:500,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
 }
 const chapters=[...marketplace.querySelectorAll(':scope > article')];
 const backdrops=document.createElement('div');backdrops.className='dx-apps-chapter-backgrounds';backdrops.setAttribute('aria-hidden','true');
 const layers=chapters.map(chapter=>{const layer=document.createElement('div');layer.className='dx-apps-chapter-background';const picture=chapter.querySelector(':scope > picture').cloneNode(true);const image=picture.querySelector('img');image.loading='eager';layer.append(picture);backdrops.append(layer);return layer;});
 document.body.append(backdrops);marketplace.classList.add('has-fixed-chapters');
 let queued=false;
 function paint(){
  queued=false;const vh=innerHeight;
  // Mandatory snapping ends at the last app, leaving the information panel/footer free.
  const last=chapters[chapters.length-1];
  const snapActive=Boolean(last && last.getBoundingClientRect().top>2 && !motion.matches);
  document.documentElement.classList.toggle('dx-apps-snap-active',snapActive);
  chapters.forEach((chapter,i)=>{
   const rect=chapter.getBoundingClientRect();
   const visibility=Math.max(0,Math.min(1,1-Math.abs(rect.top)/vh));
   const background=Math.max(0,Math.min(1,(vh-rect.top)/vh));
   layers[i].style.opacity=String(background);
   const foreground=chapter.querySelector(':scope > div');
   foreground.style.opacity=String(motion.matches?1:Math.min(1,visibility*1.7));
   foreground.style.transform=motion.matches?'none':`translateY(${Math.max(-20,Math.min(20,rect.top*.035))}px)`;
  });
 }
 let settleTimer,settling=false;
 function settle(){
  if(settling||motion.matches||document.body.classList.contains('nav-open'))return;
  const last=chapters.at(-1);if(!last||last.getBoundingClientRect().top<=2)return;
  const stops=[hero,...chapters].map(section=>Math.round(scrollY+section.getBoundingClientRect().top));
  const target=stops.reduce((best,top)=>Math.abs(top-scrollY)<Math.abs(best-scrollY)?top:best,stops[0]);
  if(Math.abs(target-scrollY)<2)return;
  settling=true;window.scrollTo({top:target,behavior:'smooth'});
  setTimeout(()=>{settling=false;paint();},1000);
 }
 const update=()=>{if(!queued){queued=true;requestAnimationFrame(paint);}clearTimeout(settleTimer);if(!settling)settleTimer=setTimeout(settle,160);};
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);motion.addEventListener('change',update);paint();

});

// Discovery prompts are placeholders only; they never replace entered search text.
dxOnPageReady(() => {
 const input=document.querySelector('#dx-menu-search'),toggle=document.querySelector('#dx-menu-toggle');if(!input||!toggle)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const suggestions=['Try “Gym reviews”','Try “Bus routes”','Try “Photography”','Try “Web design”','Try “Apps”'];
 let index=0,swap;
 input.placeholder=suggestions[0];
 const reset=()=>{clearTimeout(swap);input.classList.remove('is-suggestion-changing');};
 input.addEventListener('focus',()=>{reset();input.placeholder='Search the site…';});
 input.addEventListener('input',reset);
 input.addEventListener('blur',()=>{if(!input.value)input.placeholder=suggestions[index];});
 setInterval(()=>{
  if(motion.matches||document.hidden||toggle.getAttribute('aria-expanded')!=='true'||document.activeElement===input||input.value)return;
  input.classList.add('is-suggestion-changing');
  swap=setTimeout(()=>{
   if(document.activeElement!==input&&!input.value){index=(index+1)%suggestions.length;input.placeholder=suggestions[index];}
   input.classList.remove('is-suggestion-changing');
  },350);
 },3800);
});

// Mirror the existing comparison slideshow across its whole pane, preserving its controls.
dxOnPageReady(()=>{
 if(!document.body.matches('.dx-app-premium.dx-app--fitness'))return;
 const content=document.querySelector('#dxgym-content');if(!content)return;
 let source,observer,backdrop;
 const update=()=>{
  const next=content.querySelector('.dxgym-compare-toolbar')?content.querySelector('[data-gym-slideshow]'):null;
  if(next===source)return;observer?.disconnect();backdrop?.remove();source=next;
  document.body.classList.toggle('dxp-comparison-pane',Boolean(source));if(!source)return;
  backdrop=document.createElement('div');backdrop.className='dxp-compare-backdrop';backdrop.setAttribute('aria-hidden','true');
  const originals=[...source.querySelectorAll('.dxgym-hero-slide')],layers=originals.map(()=>{const layer=document.createElement('div');backdrop.append(layer);return layer;});
  const sync=()=>originals.forEach((original,i)=>{layers[i].style.backgroundImage=original.style.backgroundImage;layers[i].classList.toggle('is-active',original.classList.contains('is-active'));});
  document.body.append(backdrop);sync();observer=new MutationObserver(sync);observer.observe(source,{attributes:true,subtree:true,attributeFilter:['class','style']});
 };
 new MutationObserver(update).observe(content,{childList:true,subtree:true});update();
});

// Keep portrait route photographs centred in both dashboard experiences.
dxOnPageReady(()=>{
 const selector='.dxbus-app .dxbus-hero__image img',bound=new WeakSet();
 const classify=image=>{if(image.naturalWidth)image.classList.toggle('dxp-portrait-route-image',image.naturalHeight>image.naturalWidth);};
 const bind=image=>{if(!bound.has(image)){bound.add(image);image.addEventListener('load',()=>classify(image));}if(image.complete)classify(image);};
 document.querySelectorAll(selector).forEach(bind);
 new MutationObserver(records=>records.forEach(record=>{if(record.type==='attributes'){if(record.target.matches(selector))bind(record.target);return;}record.addedNodes.forEach(node=>{if(node.nodeType!==1)return;if(node.matches(selector))bind(node);node.querySelectorAll(selector).forEach(bind);});})).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src','srcset']});
});
