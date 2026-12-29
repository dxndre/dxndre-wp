(() => {
	document.querySelectorAll('[data-media-comparison]').forEach(root => {
		if (root.dataset.mediaReady) return;
		root.dataset.mediaReady = 'true';
		const images = [...root.querySelectorAll('img')];
		const controls = root.querySelector('[data-comparison-control]');
		const range = controls.querySelector('input');
		const paint = () => {
			const value = Math.max(0, Math.min(100, Number(range.value) || 0));
			root.style.setProperty('--dx-reveal', `${value}%`);
			range.setAttribute('aria-valuetext', `${value}% of the after image revealed`);
			controls.querySelector('output').textContent = `${value}%`;
		};
		const ready = () => {
			if (images.some(img => img.complete && !img.naturalWidth)) {
				root.classList.remove('is-enhanced');
				controls.hidden = true;
				root.querySelector('.dx-media-error').hidden = false;
			} else if (images.every(img => img.complete && img.naturalWidth)) {
				root.classList.add('is-enhanced'); controls.hidden = false; paint();
			}
		};
		images.forEach(img => { img.addEventListener('load', ready, {once:true}); img.addEventListener('error', ready, {once:true}); });
		range.addEventListener('input', paint);
		ready();
	});
	document.querySelectorAll('[data-spacing-demo]').forEach(root => {
		const range = root.querySelector('input');
		range.addEventListener('input', () => {
			const value = Math.max(0, Math.min(48, Number(range.value) || 0));
			root.querySelector('[data-spacing-example]').style.gap = `${value}px`;
			root.querySelector('output').textContent = `${value} px`;
		});
	});
})();
