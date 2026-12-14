/* =========================================================================
   INSETO CARDS — CARD CINEMATICS 3.5.0
   3D real para seleção, hover, arraste, compra, combate e descarte.
   Camada visual: não altera estado nem regras da partida.
   ========================================================================= */
(() => {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const gs = () => window.gsap;
  let activePointer = null;
  let renderWrapped = false;

  const layer = () => {
    let node = $('#fxLayer');
    if (!node) {
      node = document.createElement('div');
      node.id = 'fxLayer';
      node.className = 'fx-layer';
      document.body.appendChild(node);
    }
    return node;
  };

  const rectCenter = rect => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  const findCard = id => $$('.card[data-card-id]').find(card => card.dataset.cardId === String(id));
  const cloneFloat = (element, savedRect = null) => {
    if (!element) return null;
    const rect = savedRect || element.getBoundingClientRect();
    const ghost = element.cloneNode(true);
    ghost.classList.remove('selected', 'dragging', 'enemy-card');
    ghost.classList.add('cinema-float');
    ghost.removeAttribute('data-card-id');
    Object.assign(ghost.style, {
      position: 'fixed', left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', height: rect.height + 'px',
      margin: '0', pointerEvents: 'none', zIndex: '1800',
      transformOrigin: '50% 50%', transformStyle: 'preserve-3d'
    });
    layer().appendChild(ghost);
    return { ghost, rect };
  };

  function cardEntrance(card) {
    const g = gs();
    if (!g || reduced() || !card || card.dataset.cinemaEntered === '1') return;
    card.dataset.cinemaEntered = '1';
    g.set(card, { transformPerspective: 1200, transformStyle: 'preserve-3d' });
    g.timeline({ defaults: { overwrite: 'auto' } })
      .fromTo(card,
        { autoAlpha: 0, z: -220, y: 38, rotateY: -92, rotateX: 24, rotateZ: -12, scale: .58, filter: 'blur(7px) brightness(1.8)' },
        { autoAlpha: 1, z: 24, y: -4, rotateY: 18, rotateX: -7, rotateZ: 3, scale: 1.08, filter: 'blur(0px) brightness(1)', duration: .62, ease: 'expo.out', clearProps: 'filter' }
      )
      .to(card, { z: 0, y: 0, rotateY: 0, rotateX: 0, rotateZ: 0, scale: 1, duration: .48, ease: 'elastic.out(1,.48)' })
      .fromTo(card.querySelector('.card-art-wrap'), { z: 42, scale: 1.2 }, { z: 18, scale: 1, duration: .72, ease: 'power3.out' }, '<');
    burstAt(card, 13);
  }

  function burstAt(element, amount = 14, tint = 'leaf') {
    const g = gs();
    if (!g || reduced() || !element) return;
    const r = element.getBoundingClientRect();
    const container = layer();
    for (let i = 0; i < amount; i++) {
      const bit = document.createElement('i');
      bit.className = 'cinema-particle ' + tint;
      const size = 3 + Math.random() * 7;
      Object.assign(bit.style, {
        left: (r.left + r.width / 2) + 'px',
        top: (r.top + r.height / 2) + 'px',
        width: size + 'px', height: size + 'px'
      });
      container.appendChild(bit);
      const angle = Math.random() * Math.PI * 2;
      const distance = 24 + Math.random() * 95;
      g.to(bit, {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        z: 25 + Math.random() * 90,
        rotationX: Math.random() * 540,
        rotationY: Math.random() * 540,
        scale: .05, opacity: 0,
        duration: .45 + Math.random() * .55,
        delay: Math.random() * .08,
        ease: 'power3.out',
        onComplete: () => bit.remove()
      });
    }
  }

  function animateAttack(pi, attacker, target, flight, targetRect) {
    const g = gs();
    if (!g || reduced() || !attacker || !target || !flight || !targetRect) {
      flight?.ghost?.remove();
      return;
    }
    const a = rectCenter(flight.rect), b = rectCenter(targetRect);
    const dx = b.x - a.x, dy = b.y - a.y;
    const targetEl = findCard(target.id);
    g.timeline({ onComplete: () => flight.ghost.remove() })
      .to(flight.ghost, {
        x: dx * .44, y: dy * .44 - 34, z: 230,
        rotateY: 105, rotateX: -18, rotateZ: pi === 0 ? 8 : -8,
        scale: 1.18, duration: .25, ease: 'power3.out'
      })
      .to(flight.ghost, {
        x: dx, y: dy, z: 80,
        rotateY: 395, rotateX: 12, rotateZ: 0,
        scale: .82, duration: .28, ease: 'power4.in'
      });
    if (targetEl) {
      g.timeline()
        .to(targetEl, { x: 5, y: -2, rotateZ: 2.5, scale: .96, duration: .07, ease: 'power3.out' })
        .to(targetEl, { x: -4, y: 1, rotateZ: -1.5, scale: 1.025, duration: .08 })
        .to(targetEl, { x: 0, y: 0, rotateZ: 0, scale: 1, duration: .3, ease: 'elastic.out(1,.42)' });
    }
    impactAt(targetRect, 'attack');
  }

  function impactAt(rect, kind = 'attack') {
    const g = gs();
    if (!g || reduced()) return;
    const hit = document.createElement('i');
    hit.className = 'cinema-impact ' + kind;
    const p = rectCenter(rect);
    hit.style.left = p.x + 'px';
    hit.style.top = p.y + 'px';
    layer().appendChild(hit);
    g.fromTo(hit,
      { scale: .12, rotate: -35, opacity: .95, z: 120 },
      { scale: 2.6, rotate: 55, opacity: 0, duration: .48, ease: 'expo.out', onComplete: () => hit.remove() }
    );
    burstAt({ getBoundingClientRect: () => rect }, 18, 'impact');
  }

  function animateGraveDeparture(oldElement, savedRect = null) {
    const g = gs();
    if (!g || reduced() || !oldElement) return;
    const flight = cloneFloat(oldElement, savedRect);
    if (!flight) return;
    const grave = $('#graveTop') || $('.cemiterio .pile');
    const targetRect = grave?.getBoundingClientRect();
    if (!targetRect) { flight.ghost.remove(); return; }
    const a = rectCenter(flight.rect), b = rectCenter(targetRect);
    g.timeline({ onComplete: () => flight.ghost.remove() })
      .to(flight.ghost, {
        x: (b.x - a.x) * .42, y: (b.y - a.y) * .42 - 25,
        z: 150, rotateY: 180, rotateX: 22, rotateZ: 9,
        scale: .9, duration: .24, ease: 'power2.out'
      })
      .to(flight.ghost, {
        x: b.x - a.x, y: b.y - a.y, z: -60,
        rotateY: 430, rotateX: 0, rotateZ: -12,
        scale: .12, opacity: .08, duration: .42, ease: 'power3.in'
      });
    g.fromTo(grave, { scale: 1, rotateZ: 0 }, {
      scale: 1.1, rotateZ: -3, duration: .12, yoyo: true, repeat: 1,
      ease: 'power2.out', clearProps: 'transform'
    });
  }

  function wrapRenderForDepartures() {
    if (renderWrapped || typeof window.render !== 'function') return;
    const original = window.render;
    const wrapped = function (...args) {
      const before = new Map();
      $('.card[data-card-id]').forEach(card => before.set(card.dataset.cardId, { element: card, rect: card.getBoundingClientRect() }));
      const result = original.apply(this, args);
      requestAnimationFrame(() => {
        if (reduced()) return;
        const gameState = window.InsetoGameState || window.state;
        const graveIds = new Set((gameState?.grave || []).map(card => String(card.id)));
        before.forEach((snapshot, id) => {
          if (graveIds.has(id) && !findCard(id)) animateGraveDeparture(snapshot.element, snapshot.rect);
        });
      });
      return result;
    };
    wrapped.__cinemaRender = true;
    window.render = wrapped;
    renderWrapped = true;
  }

  function wrapAttackAction() {
    if (typeof window.attack !== 'function' || window.attack.__cinemaAttack) return;
    const original = window.attack;
    const wrapped = function (pi, attacker, target, ...rest) {
      if (!reduced() && attacker && target) {
        const sourceEl = findCard(attacker.id);
        const targetEl = findCard(target.id);
        const flight = sourceEl ? cloneFloat(sourceEl) : null;
        const targetRect = targetEl?.getBoundingClientRect() || null;
        const result = original.call(this, pi, attacker, target, ...rest);
        if (result !== false) animateAttack(pi, attacker, target, flight, targetRect);
        else flight?.ghost?.remove();
        return result;
      }
      return original.call(this, pi, attacker, target, ...rest);
    };
    wrapped.__cinemaAttack = true;
    window.attack = wrapped;
  }

  function wrapSellAction() {
    if (sellWrapped || typeof window.sellSelected !== 'function') return;
    const original = window.sellSelected;
    const wrapped = function (...args) {
      const selected = $('.battle-main .card.selected, #hand .card.selected');
      const id = selected?.dataset.cardId;
      const result = original.apply(this, args);
      if (!reduced() && id) {
        const movedToGrave = (window.state?.grave || []).some(card => String(card.id) === String(id));
        if (movedToGrave && selected) animateGraveDeparture(selected);
      }
      return result;
    };
    wrapped.__cinemaSell = true;
    window.sellSelected = wrapped;
    sellWrapped = true;
  }

  function installPointerCinematics() {
    document.addEventListener('pointerdown', event => {
      const card = event.target.closest?.('.card');
      if (!card || event.button > 0 || reduced()) return;
      activePointer = { id: event.pointerId, card, x: event.clientX, y: event.clientY };
      const g = gs();
      if (g) {
        g.killTweensOf(card);
        g.to(card, {
          z: 72, rotateX: 5, rotateY: -7, rotateZ: 1.5,
          y: -8, scale: 1.075, duration: .16, ease: 'power3.out',
          boxShadow: '0 20px 32px rgba(0,0,0,.5), 0 0 0 2px rgba(232,199,91,.72)'
        });
      }
      card.classList.add('cinema-held');
    }, true);

    document.addEventListener('pointermove', event => {
      if (reduced()) return;
      const g = gs();
      const ghost = $('.pointer-drag-ghost');
      if (activePointer && activePointer.id === event.pointerId) {
        const dx = event.clientX - activePointer.x;
        const dy = event.clientY - activePointer.y;
        if (ghost && g) {
          const rect = ghost.getBoundingClientRect();
          g.set(ghost, {
            x: event.clientX - rect.width / 2,
            y: event.clientY - rect.height / 2,
            z: 120, transformPerspective: 1100,
            rotateX: Math.max(-18, Math.min(18, -dy * .32)),
            rotateY: Math.max(-22, Math.min(22, dx * .38)),
            rotateZ: Math.max(-9, Math.min(9, dx * .12)),
            scale: 1.09
          });
        }
      }
      if (!matchMedia?.('(pointer: coarse)').matches) {
        const card = event.target.closest?.('.card');
        if (!card || card.classList.contains('dragging')) return;
        const r = card.getBoundingClientRect();
        const px = (event.clientX - r.left) / Math.max(1, r.width) - .5;
        const py = (event.clientY - r.top) / Math.max(1, r.height) - .5;
        if (g) g.to(card, {
          rotateX: -py * 22, rotateY: px * 25,
          z: 18, x: px * 5, y: py * 4, scale: 1.055,
          duration: .18, ease: 'power3.out'
        });
      }
    }, { passive: true });

    const release = event => {
      if (!activePointer || activePointer.id !== event.pointerId) return;
      const card = activePointer.card;
      activePointer = null;
      card?.classList.remove('cinema-held');
      const g = gs();
      if (g && card?.isConnected) g.to(card, {
        z: 0, rotateX: 0, rotateY: 0, rotateZ: 0,
        x: 0, y: 0, scale: 1,
        boxShadow: '', duration: .42, ease: 'elastic.out(1,.48)',
        clearProps: 'transform'
      });
      const drop = document.elementFromPoint(event.clientX, event.clientY)?.closest('.slot, #hand');
      if (drop && g) {
        g.fromTo(drop, { scale: 1.035 }, { scale: 1, duration: .34, ease: 'elastic.out(1,.42)' });
      }
    };
    document.addEventListener('pointerup', release, true);
    document.addEventListener('pointercancel', release, true);

    document.addEventListener('pointerout', event => {
      const card = event.target.closest?.('.card');
      if (!card || card.contains(event.relatedTarget)) return;
      if (!activePointer || activePointer.card !== card) {
        const g = gs();
        if (g && !reduced()) g.to(card, {
          rotateX: 0, rotateY: 0, rotateZ: 0, z: 0,
          x: 0, y: 0, scale: 1, duration: .38, ease: 'power3.out'
        });
      }
    }, true);

    document.addEventListener('dragstart', event => {
      const card = event.target.closest?.('.card');
      if (!card || reduced()) return;
      const g = gs();
      if (g) g.to(card, {
        z: 90, rotateX: 9, rotateY: -14, rotateZ: 4,
        scale: 1.09, duration: .14, ease: 'power3.out'
      });
    }, true);
    document.addEventListener('dragend', event => {
      const card = event.target.closest?.('.card');
      if (!card) return;
      const g = gs();
      if (g && !reduced()) g.to(card, {
        z: 0, rotateX: 0, rotateY: 0, rotateZ: 0,
        x: 0, y: 0, scale: 1, duration: .4, ease: 'elastic.out(1,.45)'
      });
    }, true);
  }

  function boot() {
    if (!window.gsap || !window.FX || !window.InsetoMotion || typeof window.render !== 'function') {
      setTimeout(boot, 80);
      return;
    }
    const g = gs();
    g.config({ force3D: true, nullTargetWarn: false });
    if (window.InsetoMotion) window.InsetoMotion.cardEnter = cardEntrance;
    wrapRenderForDepartures();
    wrapAttackAction();
    installPointerCinematics();
    setInterval(wrapAttackAction, 350); // o multiplayer pode substituir attack ao conectar; reaplica o wrapper visual.
    $('.card').forEach(card => { g.set(card, { transformPerspective: 1100, transformStyle: 'preserve-3d' }); });
    document.documentElement.classList.add('cinematics-ready');
  }

  boot();
  window.InsetoCinematics = { cardEntrance, burstAt, animateGraveDeparture };
})();
