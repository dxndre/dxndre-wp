(() => {
	const root = document.querySelector('[data-component-reference]');
	if (!root) return;
	const canvas = root.querySelector('[data-preview-canvas]');
	const state = root.querySelector('[data-preview-state]');
	const paint = () => {
		root.querySelectorAll('[data-state-ready],[data-state-loading],[data-state-empty],[data-state-error]').forEach(node => {
			node.hidden = !node.hasAttribute(`data-state-${state.value}`);
		});
	};
	root.querySelector('[data-preview-theme]').addEventListener('change', event => {
		document.documentElement.dataset.dxcpTheme = event.target.value;
	});
	root.querySelector('[data-preview-width]').addEventListener('change', event => { canvas.style.maxWidth = event.target.value; });
	root.querySelector('[data-preview-content]').addEventListener('change', event => {
		root.querySelector('[data-example-copy]').textContent = event.target.value === 'long'
			? 'Example project summary with a much longer description to check wrapping, hierarchy and the relationship between content and its surrounding controls. '.repeat(5)
			: 'Example project summary.';
	});
	state.addEventListener('change', paint);
	root.querySelector('[data-example-retry]').addEventListener('click', () => { state.value = 'ready'; paint(); });
	root.querySelectorAll('[data-example-action]').forEach(button => button.addEventListener('click', () => { root.querySelector('[data-example-status]').textContent = 'Example action completed. No record was saved.'; }));
	root.querySelector('[data-example-form]').addEventListener('submit', event => { event.preventDefault(); root.querySelector('[data-form-status]').textContent = 'The example is valid. No information was submitted.'; });
	const dialog = root.querySelector('[data-example-dialog]');
	root.querySelector('[data-example-open]').addEventListener('click', () => { dialog.showModal(); });
	document.documentElement.dataset.dxcpTheme = 'dark';
	paint();
})();
