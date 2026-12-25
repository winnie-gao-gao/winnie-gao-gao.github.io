(() => {
  'use strict';
  const root = document.documentElement;
  const cn = root.lang.startsWith('zh');
  const byId = id => document.getElementById(id);
  const menu = byId('menu');
  const nav = byId('nav');
  const onSmallScreen = window.matchMedia('(max-width: 800px)');
  const isOpen = button => button.getAttribute('aria-expanded') === 'true';

  function toggleNavigation(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    toggleNavigation(!isOpen(menu));
    if (isOpen(menu)) nav.querySelector('a').focus({preventScroll: true});
  });
  onSmallScreen.addEventListener('change', () => toggleNavigation(false));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleNavigation(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen(menu)) {
      toggleNavigation(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('header')) toggleNavigation(false);
  });

  const theme = document.querySelector('.theme');
  const themeKey = 'jin-gao-appearance-v7';
  function setTheme(night) {
    root.dataset.look = night ? 'night' : 'day';
    const label = night ? theme.dataset.light : theme.dataset.dark;
    theme.setAttribute('aria-label', label);
    theme.title = label;
  }
  let night = false;
  try { night = localStorage.getItem(themeKey) === 'night'; } catch {}
  setTheme(night);
  theme.addEventListener('click', () => {
    setTheme(root.dataset.look !== 'night');
    try { localStorage.setItem(themeKey, root.dataset.look); } catch {}
  });

  const switcher = document.querySelector('.language');
  const translatedPage = switcher.getAttribute('href');
  function updateLanguageLink() {
    const id = location.hash.slice(1);
    const sameSection = id && byId(id)?.matches('section,article');
    switcher.setAttribute('href', translatedPage + (sameSection ? location.hash : ''));
  }
  updateLanguageLink();
  window.addEventListener('hashchange', updateLanguageLink);

  const interests = [...document.querySelectorAll('[data-interest]')];
  for (const topic of interests) {
    topic.addEventListener('click', () => {
      const show = !isOpen(topic);
      interests.forEach(other => {
        const expanded = other === topic && show;
        other.setAttribute('aria-expanded', String(expanded));
        byId(other.getAttribute('aria-controls')).hidden = !expanded;
      });
    });
  }

  for (const button of document.querySelectorAll('[data-open]')) {
    button.addEventListener('click', () => {
      const dialog = byId(button.dataset.open);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('[data-dismiss]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      const notice = dialog.querySelector('.notice');
      if (notice) notice.textContent = '';
    });
  }

  const timers = new WeakMap();
  function announce(el, value) {
    clearTimeout(timers.get(el));
    el.textContent = value;
    timers.set(el, setTimeout(() => { el.textContent = ''; }, 2600));
  }
  async function copyText(node) {
    try {
      await navigator.clipboard.writeText(node.textContent.trim());
      return true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(node);
      const selected = window.getSelection();
      selected.removeAllRanges();
      selected.addRange(range);
      try {
        if (document.execCommand('copy')) {
          selected.removeAllRanges();
          return true;
        }
      } catch {}
      return false;
    }
  }
  for (const button of document.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', async () => {
      const mail = button.id === 'copy-mail';
      const source = mail ? button.previousElementSibling : byId(button.dataset.copy);
      const target = mail ? document.querySelector('.toast') : button.closest('dialog').querySelector('.notice');
      const ok = await copyText(source);
      const done = mail ? (cn ? '邮箱已复制' : 'Email address copied') : (cn ? '引文已复制' : 'Citation copied');
      announce(target, ok ? done : (cn ? '文字已选中，请手动复制' : 'Text selected. Please copy it manually.'));
    });
  }
})();
