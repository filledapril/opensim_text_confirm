/**
 * OPEN SIM global navigation
 * Accessible click/hover mega menus and responsive mobile navigation.
 */
(() => {
  'use strict';

  const dropdowns = Array.from(document.querySelectorAll('.nav-dropdown'));
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  const nav = document.querySelector('.nav');

  const closeDropdowns = (except = null) => {
    dropdowns.forEach((item) => {
      if (item === except) return;
      item.classList.remove('open');
      const trigger = item.querySelector('.nav-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  };

  dropdowns.forEach((item) => {
    const trigger = item.querySelector('.nav-trigger');
    const panel = item.querySelector('.dropdown-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const willOpen = !item.classList.contains('open');
      closeDropdowns(item);
      item.classList.toggle('open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });

    item.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeDropdowns();
        trigger.focus();
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.nav-dropdown')) closeDropdowns();
  });

  if (mobileToggle && nav) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileToggle.getAttribute('aria-expanded') !== 'true';
      mobileToggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
      if (!open) closeDropdowns();
    });

    nav.querySelectorAll('a.dropdown-link, a.nav-company, a.mypage').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        closeDropdowns();
      });
    });
  }

  // Mark the current menu item where the route matches.
  const currentPath = window.location.pathname.replace(/\\/g, '/').replace(/index\.html$/, '');
  document.querySelectorAll('a.dropdown-link[href]').forEach((link) => {
    const linkPath = new URL(link.href, window.location.href).pathname.replace(/index\.html$/, '');
    if (linkPath === currentPath || linkPath + '/' === currentPath) {
      link.setAttribute('aria-current', 'page');
    }
  });

  // Troubleshoot page: switch the detail panel without navigating away.
  const troubleTabs = Array.from(document.querySelectorAll('[data-trouble-select]'));
  const troublePanels = Array.from(document.querySelectorAll('[data-trouble-panel]'));

  const selectTroublePanel = (selectedId, focusTab = false) => {
    const selectedTab = document.querySelector(`#trouble-tab-${selectedId}`);
    const selectedPanel = document.querySelector(`#trouble-panel-${selectedId}`);
    if (!selectedTab || !selectedPanel) return;

    document.querySelectorAll('.trouble-tab[role="tab"]').forEach((tab) => {
      const active = tab === selectedTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });

    troublePanels.forEach((panel) => {
      const active = panel === selectedPanel;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    if (focusTab) selectedTab.focus();
  };

  troubleTabs.forEach((control) => {
    control.addEventListener('click', () => {
      const selectedId = control.getAttribute('data-trouble-select');
      selectTroublePanel(selectedId);
      const tab = document.querySelector(`#trouble-tab-${selectedId}`);
      if (tab && control !== tab) {
        tab.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });

  document.querySelectorAll('.trouble-tab[role="tab"]').forEach((tab) => {
    tab.addEventListener('keydown', (event) => {
      const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const tabs = Array.from(document.querySelectorAll('.trouble-tab[role="tab"]'));
      const index = tabs.indexOf(tab);
      let nextIndex = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      const nextTab = tabs[nextIndex];
      selectTroublePanel(nextTab.getAttribute('data-trouble-select'), true);
    });
  });

  // Demo forms: validate locally and explain that no backend is connected.
  document.querySelectorAll('[data-demo-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const status = form.querySelector('.form-status');
      if (status) {
        status.textContent = '入力内容を確認しました。このフォームは現在デモ表示のため、送信機能は未接続です。正式公開前に送信先を設定してください。';
      }
    });
  });

  // APN page's sticky in-page table of contents.
  const toc = document.querySelector('.side');
  if (!toc) return;
  const tocLinks = Array.from(toc.querySelectorAll('a[href^="#"]'));
  const sections = tocLinks
    .map((link) => document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))))
    .filter(Boolean);
  if (!('IntersectionObserver' in window) || sections.length === 0) return;

  const linkById = new Map(tocLinks.map((link) => [link.getAttribute('href').slice(1), link]));
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    tocLinks.forEach((link) => {
      const active = link === linkById.get(visible.target.id);
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { root: null, rootMargin: '-18% 0px -68% 0px', threshold: [0, .15, .35, .6] });
  sections.forEach((section) => observer.observe(section));
})();
