/* Scroll reveals: fade, image wipe and the quote highlight sweep. */
(function () {
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if ((mq && mq.matches) || !('IntersectionObserver' in window)) return;
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-reveal],[data-wipe],.kk-sweep'));
  var show = function (el) { el.classList.add('is-in'); };
  // A wiped image starts fully clipped, and a fully clipped element never counts
  // as visible, so watch its parent instead and reveal the image from there.
  var targets = new Map();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      (targets.get(e.target) || []).forEach(show);
      targets.delete(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (el) {
    el.classList.add('is-armed');
    var watch = el.hasAttribute('data-wipe') && el.parentElement ? el.parentElement : el;
    if (!targets.has(watch)) { targets.set(watch, []); io.observe(watch); }
    targets.get(watch).push(el);
  });
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () { if (mq.matches) els.forEach(show); });
  }
})();

/* Email buttons: a plain mailto link does nothing on computers with no email
   app set up, so offer every way to write to Kalista instead. */
(function () {
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  var css = document.createElement('style');
  css.textContent =
    '.kk-mail{box-sizing:border-box;width:min(420px,calc(100vw - 32px));padding:36px 32px 28px;border:0;background:#FAF7F2;color:#3D2D29;font-family:Jost,sans-serif;text-align:center}' +
    '.kk-mail::backdrop{background:rgba(61,45,41,.6)}' +
    '.kk-mail h2{margin:0 0 10px;font-size:clamp(26px,7vw,32px);line-height:1.1}' +
    '.kk-mail p{margin:0 0 22px;font-size:17px;overflow-wrap:anywhere;user-select:all}' +
    '.kk-mail a,.kk-mail button{box-sizing:border-box;display:block;width:100%;margin:0 0 10px;padding:14px 16px;border:1px solid #3D2D29;background:none;color:#3D2D29;font:400 16px/1.3 Jost,sans-serif;text-align:center;text-decoration:none;cursor:pointer}' +
    '.kk-mail .main{background:#3D2D29;color:#FAF7F2}' +
    '.kk-mail .close{margin:8px 0 0;border:0;text-decoration:underline}' +
    '.kk-mail a:focus-visible,.kk-mail button:focus-visible{outline:2px solid #A4736B;outline-offset:3px}';
  document.head.appendChild(css);
  var box = document.createElement('dialog');
  box.className = 'kk-mail';
  box.setAttribute('aria-labelledby', 'kk-mail-title');
  box.innerHTML = '<h2 id="kk-mail-title"></h2><p></p>' +
    '<button type="button" class="main copy">Copy email address</button>' +
    '<a class="gmail" target="_blank" rel="noopener">Write in Gmail</a>' +
    '<a class="outlook" target="_blank" rel="noopener">Write in Outlook</a>' +
    '<a class="app">Open my email app</a>' +
    '<button type="button" class="close">Close</button>';
  document.body.appendChild(box);
  var q = function (s) { return box.querySelector(s); };
  var copy = q('.copy'), address = '';
  copy.addEventListener('click', function () {
    var done = function () { copy.textContent = 'Copied'; };
    var manual = function () {
      var r = document.createRange(); r.selectNodeContents(q('p'));
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      if (document.execCommand('copy')) done(); else copy.textContent = 'Select the address above to copy it';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(address).then(done, manual);
    else manual();
  });
  q('.close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || box.contains(a)) return;
    e.preventDefault();
    var href = a.getAttribute('href'), parts = href.slice(7).split('?');
    address = decodeURIComponent(parts[0]);
    var subject = new URLSearchParams(parts[1] || '').get('subject') || 'Hello from your website';
    var to = encodeURIComponent(address), su = encodeURIComponent(subject);
    q('h2').textContent = /media kit/i.test(subject) ? 'Request my media kit' : 'Email Kalista';
    q('p').textContent = address;
    copy.textContent = 'Copy email address';
    q('.gmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + to + '&su=' + su;
    q('.outlook').href = 'https://outlook.office.com/mail/deeplink/compose?to=' + to + '&subject=' + su;
    q('.app').href = href;
    box.showModal();
  });
})();
