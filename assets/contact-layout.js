(() => {
	const init = () => {
		const form = document.querySelector('.dx-contact-form form,.service-detail-form form');
		if (!form || form.dataset.editorialReady) return;
		form.dataset.editorialReady = 'true';
		const rows = [...form.querySelectorAll('.ff-el-group')].filter(row => row.querySelector('.ff-el-input--label label') && !row.classList.contains('ff-hpsf-container'));
		const numberRows = () => {
			let index = 0;
			rows.forEach(row => {
				row.classList.add('dx-contact-field-row');
				let number = row.querySelector('.dx-contact-field-index');
				if (!number) { number = document.createElement('span'); number.className = 'dx-contact-field-index'; number.setAttribute('aria-hidden', 'true'); row.prepend(number); }
				const visible = !row.classList.contains('ff_excluded') && getComputedStyle(row).display !== 'none';
				const text = visible ? String(++index).padStart(2, '0') : '';
				if (number.textContent !== text) number.textContent = text;
			});
		};
		numberRows();
		let queued = false;
		const observer = new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; numberRows(); }); } });
		observer.observe(form, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });
		addEventListener('pagehide', () => observer.disconnect(), { once: true });
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
