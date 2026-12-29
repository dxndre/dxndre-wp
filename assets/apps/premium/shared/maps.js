import { node, action, announce } from './ui';
let leaflet;
export function ensureLeaflet() {
	if (window.L) return Promise.resolve(window.L);
	if (!leaflet) leaflet = new Promise((resolve, reject) => {
		const base = '/wp-content/plugins/dx-data-engine/Frontend/vendor/leaflet/';
		const style = node('link', '', { rel: 'stylesheet', href: base + 'leaflet.css' });
		const script = node('script', '', { src: base + 'leaflet.js' });
		const timeout = setTimeout(() => { leaflet = null; reject(Error('Map library unavailable')); }, 8000);
		script.onload = () => { clearTimeout(timeout); window.L ? resolve(window.L) : reject(Error('Map library unavailable')); };
		script.onerror = () => { clearTimeout(timeout); leaflet = null; reject(Error('Map library unavailable')); };
		document.head.append(style, script);
	});
	return leaflet;
}
export async function leagueMap(host, records, select) {
	const fallback = node('p', 'Loading the map. Gym details remain available in the rankings.');
	host.append(fallback);
	let map = null;
	try {
		const L = await ensureLeaflet();
		if (!host.isConnected) return null;
		const located = records.filter(item => Number.isFinite(item.lat) && Number.isFinite(item.lng));
		if (!located.length) { fallback.textContent = 'No confirmed map coordinates for these results.'; return null; }
		host.replaceChildren();
		map = L.map(host, { scrollWheelZoom: false }).setView([located[0].lat, located[0].lng], 11);
		const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' }).addTo(map);
		const warning = node('p', 'Map tiles are unavailable. Use the rankings to select a gym.', { className: 'dxp-map-warning', hidden: true });
		host.append(warning);
		let failures = 0;
		tiles.on('tileerror', () => { if (++failures >= 3) warning.hidden = false; });
		tiles.on('tileload', () => { warning.hidden = true; failures = 0; });
		const markers = new Map();
		located.forEach(item => {
			const score = Number.isFinite(item.overall) ? item.overall.toFixed(1) + '%' : '—';
			const icon = L.divIcon({ className: 'dxp-score-marker', html: '', iconSize: [66, 46], iconAnchor: [33, 46] });
			const marker = L.marker([item.lat, item.lng], { icon, title: item.name, alt: item.name }).addTo(map);
			const element = marker.getElement();
			if (element) { element.textContent = score; element.setAttribute('aria-label', item.name + ', ' + score); element.setAttribute('role', 'button'); }
			marker.on('click', () => { select(item); markers.forEach(other => other.getElement()?.classList.remove('is-selected')); marker.getElement()?.classList.add('is-selected'); });
			markers.set(item.id, marker);
		});
		map.fitBounds(located.map(item => [item.lat, item.lng]), { padding: [35, 35], maxZoom: 13 });
		requestAnimationFrame(() => map.invalidateSize());
		return { map, markers, highlight(id) { markers.forEach((marker, key) => marker.getElement()?.classList.toggle('is-selected', key === id)); }, remove() { map.remove(); } };
	} catch { fallback.textContent = 'The map is unavailable. All gym details remain available in the rankings.'; return null; }
}
export function fullscreenMap(panel) {
	const button = action('Expand map', () => {
		const full = panel.classList.toggle('is-fullscreen');
		button.textContent = full ? 'Close expanded map' : 'Expand map';
		button.setAttribute('aria-expanded', String(full));
		if (full) { panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); button.focus(); } else { panel.setAttribute('role','region'); panel.removeAttribute('aria-modal'); }
		panel.dispatchEvent(new CustomEvent('dxp:map-resize', { bubbles: true }));
		announce(full ? 'Map expanded. Press Escape to close.' : 'Map restored.');
	});
	button.setAttribute('aria-expanded', 'false');
	panel.append(button);
	const escape = event => { if (event.key === 'Escape' && panel.classList.contains('is-fullscreen')) { button.click(); button.focus(); } };
	panel.addEventListener('keydown', escape);
 panel.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || !panel.classList.contains('is-fullscreen')) return;
  const controls = [...panel.querySelectorAll('button,a[href],[tabindex="0"]')].filter(element => element.getClientRects().length);
  const first=controls[0],last=controls[controls.length-1];
  if (event.shiftKey && document.activeElement===first) { event.preventDefault(); last?.focus(); }
  else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first?.focus();}
 });
	return button;
}
