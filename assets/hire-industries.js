(() => {
	document.querySelectorAll('[data-client-industries]').forEach(root => {
		const select = root.querySelector('[data-client-industry]');
        const panels=[...root.querySelectorAll('[data-client-service]')],stage=document.createElement('div');
        stage.className='dx-industry-stage';panels[0].before(stage);panels.forEach(panel=>stage.append(panel));
        let active=panels.find(panel=>panel.dataset.clientService===select.value),revision=0;
        panels.forEach(panel=>panel.hidden=panel!==active);
        const paint=()=>{
            const next=panels.find(panel=>panel.dataset.clientService===select.value);if(!next||next===active)return;
            const token=++revision,from=stage.getBoundingClientRect().height,old=active;stage.style.overflow='hidden';
            stage.getAnimations().forEach(animation=>animation.cancel());
            panels.forEach(panel=>{panel.getAnimations().forEach(animation=>animation.cancel());panel.style.cssText='';panel.hidden=panel!==old;});
            active=next;next.hidden=false;
            const status=root.querySelector('[data-client-industry-status]');if(status)status.textContent=select.selectedOptions[0].textContent+' selected.';
            if(matchMedia('(prefers-reduced-motion: reduce)').matches){old.hidden=true;stage.style.overflow='';return;}
            old.style.cssText='position:absolute;inset:0 0 auto;pointer-events:none';
            const to=stage.getBoundingClientRect().height;
            stage.animate([{height:from+'px'},{height:to+'px'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
            old.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-6px)'}],{duration:200,easing:'ease-out',fill:'forwards'});
            const entrance=next.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:440,delay:90,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
            entrance.onfinish=()=>{if(token!==revision)return;old.hidden=true;stage.style.overflow='';old.style.cssText='';old.getAnimations().forEach(animation=>animation.cancel());};
        };
        select.addEventListener('change',paint);
	});
	const industry = document.querySelector('[data-recruiter-industry]');
	const link = document.querySelector('[data-recruiter-cv]');
	if (industry && link) industry.addEventListener('change', () => {
		const url = new URL(link.href);
		url.searchParams.set('industry', industry.value);
		link.href = url.href;
	});
})();
