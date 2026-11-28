(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('[data-navigation]');
  const yearEl = document.querySelector('[data-current-year]');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const updateHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!menuButton || !navigation) return;
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    if (returnFocus && wasOpen) menuButton.focus();
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.addEventListener('click', event => {
      if (event.target.closest('a, button')) closeMenu();
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu({ returnFocus: true });
    });

    window.matchMedia('(min-width: 48rem)').addEventListener('change', event => {
      if (event.matches) closeMenu();
    });
  }

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const selector = link.getAttribute('href');
      if (!selector || selector === '#') return;
      const target = document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      history.pushState(null, '', selector);
    });
  });

  // Active nav highlight
  const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.removeAttribute('aria-current'));
        document.querySelector(`.primary-nav a[href="#${entry.target.id}"]`)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-25% 0px -65% 0px' });

    sections.forEach(section => observer.observe(section));
  }

  // Engagement scope estimator
  const scopeButtons = [...document.querySelectorAll('[data-scope-option]')];
  const estDuration = document.querySelector('#est-duration');
  const estDeliverables = document.querySelector('#est-deliverables');
  const estInvestment = document.querySelector('#est-investment');
  const estStatus = document.querySelector('#est-status');

  const scopes = {
    sprint: {
      duration: '2 weeks',
      deliverables: 'User flows, interactive prototype, validation notes',
      investment: '$3,500 fixed',
      label: 'Design Sprint'
    },
    partner: {
      duration: '6–8 weeks',
      deliverables: 'Product UX, production HTML/CSS/JS, QA handoff',
      investment: '$9,000 fixed',
      label: 'Product & Front-end Partner'
    },
    system: {
      duration: '4 weeks',
      deliverables: 'Design tokens, accessible UI primitives, docs',
      investment: '$6,000 fixed',
      label: 'Design System Foundation'
    }
  };

  scopeButtons.forEach(button => {
    button.addEventListener('click', () => {
      const key = button.dataset.scopeOption;
      const data = scopes[key];
      if (!data) return;

      scopeButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
      if (estDuration) estDuration.textContent = data.duration;
      if (estDeliverables) estDeliverables.textContent = data.deliverables;
      if (estInvestment) estInvestment.textContent = data.investment;
      if (estStatus) estStatus.textContent = `Updated scope estimate for ${data.label}.`;
    });
  });

  // Project brief copy builder
  const briefForm = document.querySelector('#brief-form');
  const copyBriefBtn = document.querySelector('[data-copy-brief]');
  const briefStatus = document.querySelector('#brief-status');

  if (briefForm && copyBriefBtn && briefStatus) {
    copyBriefBtn.addEventListener('click', () => {
      const name = document.querySelector('#brief-name')?.value.trim() || 'Your Name';
      const engagement = document.querySelector('#brief-model')?.value || 'Product & Front-end Partner';
      const timeline = document.querySelector('#brief-timeline')?.value.trim() || 'Flexible';
      const summary = document.querySelector('#brief-summary')?.value.trim() || 'Project overview here.';

      const text = [
        `Project Brief for Atelier Karsa`,
        `From: ${name}`,
        `Engagement: ${engagement}`,
        `Target timeline: ${timeline}`,
        `Summary: ${summary}`
      ].join('\n');

      if (!navigator.clipboard) {
        briefStatus.textContent = 'Clipboard unavailable. Please email hello@example.com with your brief.';
        return;
      }

      navigator.clipboard.writeText(text).then(() => {
        briefStatus.textContent = 'Formatted project brief copied to clipboard.';
      }).catch(() => {
        briefStatus.textContent = 'Could not copy automatically. Email hello@example.com directly.';
      });
    });
  }

  document.querySelectorAll('[data-print]').forEach(button => {
    button.addEventListener('click', () => window.print());
  });
})();
