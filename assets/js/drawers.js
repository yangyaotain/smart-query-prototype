// 同一页的临时宽度仅由当前文档持有，动态创建的抽屉按业务键复用。
(function () {
  'use strict';
  const sizes = { compact: [560, 420], standard: [720, 520], wide: [960, 720] };
  const widths = new Map();
  let stopDrag;

  function setMode(panel, mode) {
    const head = panel.querySelector(':scope > :is(.modal-head,.um-drawer-head,.schedule-form-head)');
    if (!head) return;
    let badge = head.querySelector('.sq-drawer-mode');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'sq-drawer-mode';
      head.querySelector('button').before(badge);
    }
    panel.dataset.mode = mode;
    badge.textContent = { create: '新增模式', edit: '编辑模式', view: '查看模式' }[mode];
  }

  function mount(panel) {
    if (panel.querySelector(':scope > .sq-drawer-grip')) return;
    const [initial, minimum] = sizes[panel.dataset.sqDrawer] || sizes.standard;
    const key = panel.dataset.drawerKey || panel.id;
    const grip = document.createElement('div');
    grip.className = 'sq-drawer-grip';
    grip.tabIndex = 0;
    grip.setAttribute('role', 'separator');
    grip.setAttribute('aria-label', '调整抽屉宽度');
    grip.setAttribute('aria-orientation', 'vertical');
    if (panel.id) grip.setAttribute('aria-controls', panel.id);
    panel.append(grip);
    if (!panel.hasAttribute('role')) panel.setAttribute('role', 'dialog');
    if (panel.dataset.mode) setMode(panel, panel.dataset.mode);
    const title = panel.querySelector('h3, h2');
    if (title && !panel.hasAttribute('aria-labelledby')) {
      if (!title.id) title.id = panel.id + 'Title';
      panel.setAttribute('aria-labelledby', title.id);
    }
    function apply(width) {
      panel.style.setProperty('--sq-drawer-width', width + 'px');
    }
    function maxWidth() {
      const parent = panel.offsetParent;
      return Math.floor((parent && parent !== document.body ? parent.clientWidth : document.documentElement.clientWidth) * .92);
    }
    function resize(width) {
      const value = Math.min(maxWidth(), Math.max(minimum, Math.round(width)));
      apply(value);
      if (key) widths.set(key, value);
    }
    function refresh() {
      if (!panel.offsetWidth) return;
      const max = maxWidth();
      grip.setAttribute('aria-valuemin', Math.min(minimum, max));
      grip.setAttribute('aria-valuemax', max);
      grip.setAttribute('aria-valuenow', panel.offsetWidth);
      grip.setAttribute('aria-valuetext', panel.offsetWidth + ' 像素');
    }
    panel.style.setProperty('--sq-drawer-min', minimum + 'px');
    apply(widths.get(key) || initial);
    new ResizeObserver(refresh).observe(panel);
    grip.addEventListener('focus', refresh);
    grip.addEventListener('keydown', event => {
      const step = event.shiftKey ? 64 : 16;
      const next = { ArrowLeft: panel.offsetWidth + step, ArrowRight: panel.offsetWidth - step,
        Home: minimum, End: maxWidth() }[event.key];
      if (next == null) return;
      event.preventDefault();
      event.stopPropagation();
      resize(next);
    });
    grip.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      stopDrag?.();
      event.preventDefault();
      const start = panel.offsetWidth;
      const { clientX, pointerId } = event;
      grip.setPointerCapture(pointerId);
      grip.classList.add('dragging');
      document.body.classList.add('sq-drawer-resizing');
      function move(e) {
        if (e.pointerId === pointerId) resize(start + clientX - e.clientX);
      }
      function end() {
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('lostpointercapture', end);
        window.removeEventListener('blur', end);
        grip.classList.remove('dragging');
        document.body.classList.remove('sq-drawer-resizing');
        if (grip.hasPointerCapture(pointerId)) grip.releasePointerCapture(pointerId);
        stopDrag = null;
      }
      stopDrag = end;
      grip.addEventListener('pointermove', move);
      grip.addEventListener('lostpointercapture', end);
      window.addEventListener('blur', end);
    });
    new MutationObserver(() => {
      if (panel.classList.contains('hidden')) {
        if (grip.classList.contains('dragging')) stopDrag?.();
      } else if (key && widths.has(key)) apply(widths.get(key));
    }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  }

  window.SQDrawer = { mount, setMode };
  document.querySelectorAll('[data-sq-drawer]').forEach(mount);
})();
