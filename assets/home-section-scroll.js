/* Homepage navigation is a stack of fixed scenes. Scroll gestures select a
 * layer after any overflowing content has been read; the document stays fixed. */
(() => {
  const init = async () => {
    if (!document.body.matches('.home') || !document.querySelector('[data-home-paths]')) return;
    await Promise.resolve(window.dxPageReady);
    const parent = document.querySelector('[data-home-paths]').parentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let scenes = [], active, lastWheel = 0, wheelDirection = 0, amount = 0, lockedUntil = 0;
    let consumed = false, lastInternalScroll = 0, touch, measureFrame = 0, lastAdvance = 0, lastDelta = 0;
    const cascades = new Map();
    let handoff = null;
    const finishHandoff = () => {
      if (!handoff) return;
      cancelAnimationFrame(handoff.frame);
      ['opacity','translate','z-index'].forEach(name => handoff.previous.style.removeProperty(name));
      handoff.scene.style.removeProperty('translate');
      document.documentElement.classList.remove('dx-home-handoff');
      handoff = null;
    };
    const enterNative = (previous, scene, direction = 1) => {
      if (!previous || reduced.matches) return;
      const height = innerHeight;
      const started = performance.now();
      handoff = {previous, scene, frame: 0};
      document.documentElement.classList.add('dx-home-handoff');
      previous.style.setProperty('opacity', '1', 'important');
      previous.style.setProperty('z-index', '3', 'important');
      const step = now => {
        if (!handoff) return;
        const progress = Math.min(1, (now - started) / 620);
        const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        previous.style.setProperty('translate', `0 ${-direction * height * eased}px`, 'important');
        scene.style.setProperty('translate', `0 ${direction * height * (1 - eased)}px`, 'important');
        if (progress < 1) handoff.frame = requestAnimationFrame(step);
        else finishHandoff();
      };
      step(started);
    };
    let nativeTail = null;
    const isNative = scene => Boolean(nativeTail && (scene === nativeTail || scene?.matches('footer')));
    // The signature is the end of the homepage, even if an animated/fixed
    // descendant contributes extra scroll overflow in WebKit.
    const footerLimit = () => {
      const signature = document.querySelector('footer.site-footer .dx-footer-wordmark');
      if (!signature || !isNative(active)) return null;
      return Math.max(0, signature.getBoundingClientRect().bottom + scrollY - innerHeight);
    };
    const constrainFooter = () => {
      const limit = footerLimit();
      if (limit !== null && scrollY > limit + 1) {
        window.scrollTo({top: limit, behavior: 'instant'});
        return true;
      }
      return false;
    };

    const headerDirection = direction => document.documentElement.dataset.homeHeaderVisible = String(direction < 0);
    headerDirection(-1);
    const switcher = document.querySelector('[data-home-switcher]');
    const blocked = target => document.querySelector('dialog[open], .modal.show, #navbar.show') || document.body.matches('.dx-menu-open, .modal-open') || target?.closest?.('input,textarea,select,[contenteditable="true"],[role="slider"]');
    const available = () => scenes.filter(scene => !scene.hidden && !scene.hasAttribute('data-home-gated-footer') && (!parent.hasAttribute('data-home-selection-required') || scene === scenes[0] || scene.matches('[data-home-paths]')));
    const measure = () => {
      measureFrame = 0;
      // Preserve the site's original widths, type sizes and section spacing.
      // A section is a viewport layer, never a scaled-down page composition.
      scenes.forEach(scene => {
        scene.style.removeProperty('padding-top');
        ['--dx-home-scene-top', '--dx-home-scene-scale', '--dx-home-scene-height'].forEach(name => scene.style.removeProperty(name));
      });
    };
    const scrollable = (target, direction) => {
      if (!active?.matches('.what-i-do,.dx-fitness-pair,.text-image.right')) return null;
      let node = target instanceof Element && active?.contains(target) ? target : active;
      for (; node && node !== document.body; node = node.parentElement) {
        if (/auto|scroll/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight + 2 &&
          (direction > 0 ? node.scrollTop + node.clientHeight < node.scrollHeight - 2 : node.scrollTop > 2)) return node;
        if (node === active) break;
      }
      return null;
    };
    const scheduleMeasure = () => { if (!measureFrame) measureFrame = requestAnimationFrame(measure); };
    const paint = (scene, force = false) => {
      if (!scene || (!force && scene === active)) return;
      const previous = active;
      if (previous && previous !== scene) {
        scene.getAnimations({subtree: true}).forEach(animation => {
          if (animation.effect?.target !== scene && animation.effect?.getTiming().iterations !== Infinity) animation.cancel();
        });
      }
      if (previous !== scene) {
        (cascades.get(previous) || []).forEach(animation => animation.cancel());
        cascades.delete(previous);
      }
      active = scene;
      const native = isNative(scene);
      scenes.forEach(item => {
        item.classList.toggle('is-home-scene-active', item === scene);
        item.classList.toggle('is-home-native-visible', native && isNative(item));
        item.inert = item !== scene && !(native && isNative(item));
      });
      document.body.dataset.homeScene = scene.id || scene.dataset.dxSection || String(scenes.indexOf(scene));
      document.querySelector('#header')?.classList.toggle('scrolled', scene !== scenes[0]);
      document.querySelector('#header')?.classList.toggle('dx-header-compact', scene !== scenes[0]);
      document.documentElement.classList.toggle('dx-home-footer-mode', native);
      if (isNative(previous) && !native) window.scrollTo({top: 0, behavior: 'instant'});
      if (switcher) {
        const visible = scene !== scenes[0] && !scene.matches('[data-home-paths]') && !parent.hasAttribute('data-home-selection-required') && !scene.matches('footer');
        switcher.dataset.visible = String(visible);
        switcher.inert = !visible;
      }
      if (previous !== scene && previous?.contains(document.activeElement)) {
        const heading = scene.querySelector('h1,h2,h3') || scene;
        heading.setAttribute('tabindex', '-1');
        heading.focus({preventScroll: true});
      }
      if (previous !== scene && !native && !reduced.matches) {
        const selector = 'h1,h2,h3,h4,p,pre,figure,img,.wp-block-button,.dx-cta,.project-card,.service-option,.dx-home-paths__choices > a,.dx-section-destinations a,footer li';
        const nodes = [...scene.querySelectorAll(selector)].filter(node => {
          if (node.closest('[hidden],[aria-hidden="true"],.dx-intent-backdrop,.hero-foreground,.dx-shared-portrait,.wp-block-cover__image-background,.wp-block-cover__background,.dx-parallax-art')) return false;
          const ancestor = node.parentElement?.closest(selector);
          return (!ancestor || !scene.contains(ancestor)) && node.getClientRects().length;
        });
        cascades.set(scene, nodes.map((node, index) => {
          node.dataset.homeCascadeIndex = String(index);
          const opacity = getComputedStyle(node).opacity;
          return node.animate([{opacity: 0}, {opacity}], {duration: 520, delay: 100 + Math.min(index * 65, 1200), easing: 'ease-out', fill: 'backwards'});
        }));
      }
      window.dispatchEvent(new CustomEvent('dx:homescenechange', {detail: {scene}}));
    };
    const go = (scene, direction = 1) => {
      if (!available().includes(scene)) return;
      if (scene === active && !isNative(scene)) return;
      lockedUntil = performance.now() + (reduced.matches ? 100 : 700);
      // Enter the top while advancing; enter the bottom when returning.
      scene.scrollTop = scene.matches('.what-i-do,.dx-fitness-pair,.text-image.right') && direction < 0 ? scene.scrollHeight : 0;
      finishHandoff();
      const previous = active;
      const wasNative = isNative(active);
      paint(scene);
      if (isNative(scene)) {
        const top = scene === nativeTail ? 0 : scrollY + scene.getBoundingClientRect().top;
        window.scrollTo({top, behavior: wasNative && !reduced.matches ? 'smooth' : 'instant'});
        if (!wasNative && direction > 0) enterNative(previous, scene);
      } else if (wasNative && direction < 0) {
        enterNative(previous, scene, -1);
      }
    };
    const advance = direction => {
      const list = available();
      go(list[list.indexOf(active) + direction], direction);
    };
    const refresh = () => {
      finishHandoff();
      const previous = active;
      scenes = [...parent.children].filter(node => node.matches('section,.dx-fitness-pair') || node === parent.firstElementChild);
      const footer = document.querySelector('#footer,footer.site-footer');
      if (footer) scenes.push(footer);
      scenes.forEach(scene => { scene.classList.add('dx-home-scene'); scene.classList.remove('dx-home-native-tail'); });
      const list = available();
      nativeTail = list.at(-1)?.matches('footer') ? list.at(-2) : null;
      nativeTail?.classList.add('dx-home-native-tail');
      paint(available().includes(previous) ? previous : available()[0], true);
      scheduleMeasure();
    };
    if (switcher) document.body.append(switcher);
    window.scrollTo({top: 0, behavior: 'instant'});
    document.documentElement.classList.add('dx-home-scrolling');
    refresh();
    measure();
    window.addEventListener('wheel', event => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || blocked(event.target instanceof Element && active?.contains(event.target) ? event.target : null)) return;
      if (handoff) { event.preventDefault(); return; }
      const direction = Math.sign(event.deltaY);
      if (!direction) return;
      headerDirection(direction);
      if (isNative(active) && direction > 0) {
        const limit = footerLimit();
        const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
        if (limit !== null && scrollY + delta >= limit) {
          event.preventDefault();
          window.scrollTo({top: limit, behavior: 'instant'});
          return;
        }
      }
      if (isNative(active) && (direction > 0 || scrollY > 1)) return;
      event.preventDefault();
      const now = performance.now();
      // A reversal is a new gesture even when a trackpad is still sending its
      // momentum tail. The old latch could otherwise swallow upward scrolling.
      if (direction !== wheelDirection) lockedUntil = 0;
      const magnitude = Math.abs(event.deltaY);
      const freshGesture = now - lastWheel > 160 || direction !== wheelDirection ||
        (consumed && now - lastAdvance > 750 && magnitude >= 12 && magnitude > lastDelta * 1.7) ||
        (consumed && now - lastAdvance > 1800);
      if (freshGesture) { amount = 0; consumed = false; }
      lastDelta = magnitude;
      lastWheel = now;
      wheelDirection = direction;
      if (consumed || now < lockedUntil) return;
      const container = scrollable(event.target, direction);
      if (container) {
        lastInternalScroll = now;
        container.scrollBy({top: event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? container.clientHeight : 1), behavior: 'instant'});
        return;
      }
      if (now - lastInternalScroll < 320) return;
      amount += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (Math.abs(amount) >= 50 && Math.abs(event.deltaY) >= 3) { amount = 0; consumed = true; lastAdvance = now; advance(direction); }
    }, {passive: false, capture: true});
    window.addEventListener('keydown', event => {
      if (handoff) { if (['ArrowDown','ArrowUp','PageDown','PageUp',' ','Home','End'].includes(event.key)) event.preventDefault(); return; }
      if (blocked(event.target) || event.altKey || event.metaKey || event.ctrlKey || event.target.closest('button,a,summary') && event.key === ' ') return;
      const direction = ['ArrowDown','PageDown',' '].includes(event.key) ? (event.shiftKey ? -1 : 1) : ['ArrowUp','PageUp'].includes(event.key) ? -1 : 0;
      if (!direction && event.key !== 'Home' && event.key !== 'End') return;
      if (direction) headerDirection(direction);
      if (isNative(active) && event.key !== 'Home' && (direction >= 0 || scrollY > 1)) return;
      if (event.repeat) { event.preventDefault(); return; }
      event.preventDefault();
      if (performance.now() < lockedUntil) return;
      const container = direction && scrollable(event.target, direction);
      if (container) {
        container.scrollBy({top: direction * (event.key.startsWith('Arrow') ? 80 : container.clientHeight * .8), behavior: reduced.matches ? 'instant' : 'smooth'});
        return;
      }
      const list = available();
      if (event.key === 'Home') go(list[0]);
      else if (event.key === 'End') go(list.at(-1));
      else advance(direction);
    });
    window.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? {y: event.touches[0].clientY, lastY: event.touches[0].clientY, target: event.target, moved: false, scrolling: false} : null;
    }, {passive: true});
    window.addEventListener('touchmove', event => {
      if (!touch || blocked(touch.target) || event.touches.length !== 1) return;
      if (handoff) { event.preventDefault(); return; }
      const distance = touch.y - event.touches[0].clientY;
      if (Math.abs(distance) < 12) return;
      headerDirection(Math.sign(distance));
      if (isNative(active) && distance > 0 && scrollY >= (footerLimit() ?? Infinity) - 1) {
        event.preventDefault();
        return;
      }
      if (isNative(active) && (distance > 0 || scrollY > 1)) return;
      if (touch.moved) { event.preventDefault(); return; }
      const step = touch.lastY - event.touches[0].clientY;
      touch.lastY = event.touches[0].clientY;
      const container = scrollable(touch.target, Math.sign(step));
      if (container) { touch.scrolling = true; return; }
      event.preventDefault();
      if (touch.scrolling) return;
      if (!touch.moved && Math.abs(distance) > 45 && performance.now() >= lockedUntil) { touch.moved = true; advance(Math.sign(distance)); }
    }, {passive: false});
    const targetScene = hash => {
      let target;
      try { target = document.getElementById(decodeURIComponent(hash.replace(/^#/, ''))); } catch { return; }
      return available().find(item => item === target || item.contains(target));
    };
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href*="#"]');
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const scene = targetScene(url.hash);
      if (!scene) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      history.pushState(history.state, '', url.hash);
      go(scene);
    }, true);
    window.addEventListener('dx:journeychange', refresh);
    window.addEventListener('dx:homegotosection', event => go(event.detail?.scene));
    new MutationObserver(refresh).observe(parent, {childList: true, attributes: true, attributeFilter: ['data-home-selection-required']});
    let footerY = 0;
    window.addEventListener('scroll', () => {
      if (!isNative(active)) { footerY = 0; return; }
      if (constrainFooter()) return;
      const delta = scrollY - footerY;
      if (Math.abs(delta) > 2) headerDirection(Math.sign(delta));
      footerY = scrollY;
      const footer = scenes.find(scene => scene.matches('footer'));
      const current = footer?.getBoundingClientRect().top <= innerHeight * .35 ? footer : nativeTail;
      if (current && current !== active) paint(current);
    }, {passive: true});
    reduced.addEventListener('change', () => { if (reduced.matches) { cascades.forEach(list => list.forEach(animation => animation.cancel())); cascades.clear(); } });
    window.addEventListener('resize', () => { finishHandoff(); scheduleMeasure(); requestAnimationFrame(constrainFooter); });
    window.addEventListener('pagehide', finishHandoff);
    const glowHosts = [parent.querySelector('.pricing .hero-background, .pricing .wp-block-cover'), parent.querySelector('.text-image.right')].filter(Boolean);
    glowHosts.forEach(pricing => {
    if (!pricing.querySelector('.dx-pricing-glows')) {
      const glows = document.createElement('div');
      glows.className = 'dx-pricing-glows';
      glows.setAttribute('aria-hidden', 'true');
      glows.innerHTML = '<i></i><i></i><i></i>';
      pricing.prepend(glows);
      const pauseGlows = () => glows.toggleAttribute('data-paused', document.hidden);
      document.addEventListener('visibilitychange', pauseGlows);
      pauseGlows();
    }
    });
    document.fonts?.ready.then(scheduleMeasure);
    parent.addEventListener('load', scheduleMeasure, true);
    const followHash = () => { const scene = targetScene(location.hash); if (scene) go(scene); };
    window.addEventListener('hashchange', followHash);
    window.addEventListener('popstate', () => requestAnimationFrame(followHash));
    if (location.hash) followHash();
  };
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init, {once: true});
})();
