/* Click tracking. Does nothing until a Google Analytics ID is set in the build. */
window.kkTrack = function (name, detail) {
  if (typeof window.gtag === 'function') window.gtag('event', name, detail || {});
};
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href]');
  if (!a) return;
  var href = a.getAttribute('href'), label = a.getAttribute('aria-label') || a.textContent.trim().replace(/\s+/g, ' ');
  var t = window.kkTrack;
  if (/^mailto:/.test(href)) return t(/media%20kit/i.test(href) ? 'media_kit_click' : 'inquiry_click', { button: label });
  if (a.closest('.kk-shoprow')) return t('shop_click', { store: a.querySelector('span span').textContent });
  if (a.closest('.kk-save')) return t('discount_shop_click', { brand: label.replace(/^Shop /, '') });
  if (a.hasAttribute('data-reel')) return t('case_study_reel_click');
  if (a.closest('.kk-tiles, .kk-more, .kk-feat')) return t('collaboration_click', { brand: label });
  if (/instagram\.com\/kalistakassidy/.test(href)) return t('social_click', { network: 'Instagram' });
  if (/tiktok\.com\/@kalistakassidy/.test(href)) return t('social_click', { network: 'TikTok' });
}, true);

/* Copy buttons: discount codes, and the email address in the footer. */
(function () {
  var copy = function (text) {
    var old = function () {  // some in-app browsers block the modern way
      var t = document.createElement('textarea'), ok = false, back = document.activeElement;
      t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
      try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove(); if (back && back.focus) back.focus({ preventScroll: true });
      return ok ? Promise.resolve() : Promise.reject();
    };
    return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).catch(old) : old();
  };
  document.querySelectorAll('[data-code]').forEach(function (b) {
    var code = b.getAttribute('data-code'), timer;
    var say = function (text) {
      b.textContent = text; clearTimeout(timer);
      timer = setTimeout(function () { b.textContent = 'Copy code'; }, 2500);
    };
    b.setAttribute('aria-live', 'polite');
    b.addEventListener('click', function () {
      copy(code).then(function () { say('Copied'); }, function () {
        // Copying is blocked here: show the code, already selected, to copy by hand.
        var card = b.closest('.kk-save > div'), box = card.querySelector('.kk-manual');
        if (!box) {
          box = document.createElement('label');
          box.className = 'kk-manual';
          box.innerHTML = '<span role="status"></span><input readonly>';
          box.querySelector('input').value = code;
          b.parentNode.insertAdjacentElement('afterend', box);
          box.querySelector('span').textContent = 'Copy the code from here';
          box.querySelector('input').addEventListener('focus', function () { this.setSelectionRange(0, code.length); });
        }
        var field = box.querySelector('input');
        field.focus(); field.setSelectionRange(0, code.length);
      });
      window.kkTrack('code_copy', { code: code });
    });
  });
  document.querySelectorAll('.kk-mail').forEach(function (a) {
    a.addEventListener('click', function () {
      copy(a.textContent).then(function () { a.parentNode.querySelector('.kk-copied').textContent = 'Email address copied'; }, function () {});
    });
  });
})();

/* Scroll reveals: fade, image wipe and the quote highlight sweep. */
(function () {
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if ((mq && mq.matches) || !('IntersectionObserver' in window)) return;
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-reveal],[data-wipe],.kk-sweep'));
  var show = function (el) { el.classList.add('is-in'); };
  // A wiped image starts fully clipped, and a fully clipped element never counts
  // as visible, so watch its parent instead and reveal the image from there.
  var targets = new Map();
  var seen = function (entries, io) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      (targets.get(e.target) || []).forEach(show);
      targets.delete(e.target);
      io.unobserve(e.target);
    });
  };
  // Sections start just before they scroll into view, so nothing looks empty.
  // Quotes still wait until they are on screen, so the highlight can be seen.
  var early = new IntersectionObserver(seen, { threshold: 0, rootMargin: '0px 0px 30% 0px' });
  var onScreen = new IntersectionObserver(seen, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (el) {
    el.classList.add('is-armed');
    var watch = el.hasAttribute('data-wipe') && el.parentElement ? el.parentElement : el;
    if (!targets.has(watch)) { targets.set(watch, []); (el.classList.contains('kk-sweep') ? onScreen : early).observe(watch); }
    targets.get(watch).push(el);
  });
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () { if (mq.matches) els.forEach(show); });
  }
})();

/* Fetch the photos further down once the page has loaded, so they are ready in time. */
window.addEventListener('load', function () {
  document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { if (!i.closest('dialog')) i.loading = 'eager'; });
});

/* Homepage tagline and signature: highlight in reading order, once the opening
   animation is over and the words are properly in view. */
(function () {
  var box = document.querySelector('[data-read]');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!box || calm || !('IntersectionObserver' in window)) return;
  var tag = box.querySelector('.kk-tag');
  box.classList.add('is-armed');
  setTimeout(function () {
    var io = new IntersectionObserver(function (seen) {
      if (!seen[0].isIntersecting) return;
      io.disconnect(); box.classList.add('is-in');
    }, { threshold: 0.9, rootMargin: '0px 0px -12% 0px' });
    io.observe(tag);
  }, 3200);
})();

/* Inquiry and media kit forms. Buttons stay plain mailto links underneath, so
   they still work if this script or the form service is unavailable. */
(function () {
  var ENDPOINT = 'https://formspree.io/f/xkjbpond';
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal || !window.fetch) return;
  var css = document.createElement('style');
  css.textContent =
    '.kk-form{box-sizing:border-box;width:min(600px,calc(100vw - 24px));max-height:calc(100dvh - 24px);padding:40px 36px 32px;border:0;background:#FAF7F2;color:#3D2D29;font:400 16px/1.5 Jost,sans-serif;overflow:auto;overscroll-behavior:contain}' +
    '.kk-form::backdrop{background:rgba(61,45,41,.6)}' +
    '.kk-form h2{margin:0 40px 8px 0;font-size:clamp(28px,7vw,38px);line-height:1.1}' +
    '.kk-form .intro{margin:0 0 24px;color:#7A5C54}' +
    '.kk-form .grid{display:grid;grid-template-columns:1fr 1fr;gap:18px 20px}' +
    '.kk-form .wide{grid-column:1/-1}' +
    '.kk-form label{display:block;min-width:0}' +
    '.kk-form label span{display:block;margin-bottom:6px;font-size:15px}' +
    '.kk-form input,.kk-form select,.kk-form textarea{box-sizing:border-box;width:100%;margin:0;padding:11px 12px;border:1px solid #927269;border-radius:0;background:#fff;color:#3D2D29;font:400 16px/1.4 Jost,sans-serif}' +
    '.kk-form select{height:46px}.kk-form textarea{min-height:110px;resize:vertical}' +
    '.kk-form :is(input,select,textarea,button,a):focus-visible{outline:2px solid #A4736B;outline-offset:2px}' +
    '.kk-form .send{width:100%;margin-top:24px;padding:15px;border:0;background:#3D2D29;color:#FAF7F2;font:400 17px/1.3 Jost,sans-serif;cursor:pointer}' +
    '.kk-form .send[disabled]{opacity:.6;cursor:default}' +
    '.kk-form .shut{position:absolute;top:18px;right:18px;width:44px;height:44px;border:0;background:none;color:#3D2D29;font:300 30px/1 Jost,sans-serif;cursor:pointer}' +
    '.kk-form .problem{margin:16px 0 0;color:#8C2F23}.kk-form a{color:inherit}' +
    '.kk-form .trap{position:absolute;left:-9999px}.kk-form [hidden]{display:none!important}' +
    '@media (max-width:560px){.kk-form{padding:32px 22px 24px}.kk-form .grid{grid-template-columns:1fr}}';
  document.head.appendChild(css);
  var box = document.createElement('dialog');
  box.className = 'kk-form';
  box.setAttribute('aria-labelledby', 'kk-form-title');
  box.innerHTML = '<button type="button" class="shut" aria-label="Close">&times;</button>' +
    '<h2 id="kk-form-title" tabindex="-1" style="outline:0"></h2><p class="intro" role="status"></p>' +
    '<form novalidate><div class="grid">' +
    '<label><span>Name</span><input name="name" autocomplete="name" required></label>' +
    '<label><span>Company or brand</span><input name="company" autocomplete="organization" required></label>' +
    '<label class="wide"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>' +
    '<label class="wide full"><span>What are you looking for?</span><select name="looking_for" required>' +
    '<option value="">Choose one</option><option>Sponsored Instagram Reel</option><option>Sponsored TikTok video</option>' +
    '<option>Stories or carousel</option><option>UGC creation</option><option>Family travel or destination</option>' +
    '<option>Brand ambassadorship</option><option>Product photography</option><option>Commercial or lifestyle modeling</option>' +
    '<option>Press or something else</option></select></label>' +
    '<label class="full"><span>Budget (optional)</span><input name="budget"></label>' +
    '<label class="full"><span>Timeline (optional)</span><input name="timeline"></label>' +
    '<label class="wide full"><span>Tell me about your brand and your idea</span><textarea name="message" required></textarea></label>' +
    '</div><input class="trap" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<p class="problem" role="alert" hidden></p><button class="send"></button></form>';
  document.body.appendChild(box);
  var q = function (s) { return box.querySelector(s); };
  var form = q('form'), send = q('.send'), problem = q('.problem'), kit = false, address = '';
  var label = function () { return kit ? 'Request media kit' : 'Send inquiry'; };
  var say = function (text, direct) {
    problem.textContent = text;
    if (direct) {
      var a = document.createElement('a');
      a.href = 'mailto:' + address; a.textContent = address; a.className = 'direct';
      problem.append(' ', a);
    }
    problem.hidden = false;
  };
  q('.shut').addEventListener('click', function () { box.close(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || box.contains(a) || a.hasAttribute('data-direct')) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    kit = /media%20kit/i.test(href);
    address = decodeURIComponent(href.slice(7).split('?')[0]);
    q('h2').textContent = kit ? 'Request my media kit' : 'Let\u2019s work together';
    q('.intro').textContent = kit ? 'Tell me where to send it and I\u2019ll email it to you.' : 'Share a few details and I\u2019ll get back to you by email.';
    box.querySelectorAll('.full').forEach(function (el) {
      el.hidden = kit;
      el.querySelector('input,select,textarea').disabled = kit;
    });
    send.textContent = label(); send.disabled = false;
    problem.hidden = true; form.hidden = false;
    box.showModal(); box.scrollTop = 0; form.elements.name.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    problem.hidden = true;
    var bad = form.querySelector('input:invalid,select:invalid,textarea:invalid');
    if (bad) {
      var field = bad.closest('label').querySelector('span').textContent;
      say(bad.type === 'email' && bad.value ? 'Check the email address. It should look like name@company.com.' : 'Please fill in \u201c' + field.replace(/\?$/, '') + '.\u201d');
      bad.focus(); return;
    }
    send.disabled = true; send.textContent = 'Sending\u2026';
    var data = new FormData(form);
    data.append('_subject', (kit ? 'Media Kit Request: ' : 'Brand Partnership Inquiry: ') + form.elements.company.value);
    data.append('request', kit ? 'Media kit' : 'Partnership inquiry');
    fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      window.kkTrack(kit ? 'media_kit_request_sent' : 'inquiry_sent');
      form.reset(); form.hidden = true;
      q('h2').textContent = 'Thank you!';
      q('.intro').textContent = kit ? 'Your request is in. I\u2019ll email you my media kit.' : 'Your message is in. I\u2019ll reply by email.';
      q('h2').focus();
    }).catch(function () {
      send.disabled = false; send.textContent = label();
      say('That didn\u2019t send. Try again, or email me directly at', true);
    });
  });
})();

/* Campaign photo gallery: a logo opens a swipeable set of photos. */
(function () {
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  document.querySelectorAll('a[data-gallery]').forEach(function (link) {
    var box = document.getElementById(link.getAttribute('data-gallery'));
    if (!box) return;
    var row = box.querySelector('.kk-gal-row'), count = box.querySelector('.kk-gal-bar span');
    var steps = box.querySelectorAll('[data-step]'), total = row.children.length, at = 0;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mark = function (i) {
      at = i; if (!count) return; count.textContent = (i + 1) + ' of ' + total;
      steps[0].disabled = i === 0; steps[1].disabled = i === total - 1;
    };
    var go = function (i, instant) {
      i = Math.max(0, Math.min(total - 1, i));
      row.scrollTo({ left: i * row.clientWidth, behavior: instant || calm ? 'auto' : 'smooth' });
      return i;
    };
    link.addEventListener('click', function (e) { e.preventDefault(); box.showModal(); go(0, true); mark(0); row.focus({ preventScroll: true }); });
    row.addEventListener('scroll', function () {
      var i = Math.round(row.scrollLeft / row.clientWidth);
      if (i !== at) mark(i);
    }, { passive: true });
    steps.forEach(function (b) { b.addEventListener('click', function () { go(at + Number(b.getAttribute('data-step'))); }); });
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); go(at + (e.key === 'ArrowRight' ? 1 : -1));
    });
    box.querySelector('.kk-gal-x').addEventListener('click', function (e) { e.preventDefault(); box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  });
})();

/* Work With Me numbers: count up once, the first time they come into view. */
(function () {
  var nums = document.querySelectorAll('[data-count]');
  if (!nums.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var seen = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      var el = e.target, final = el.textContent, m = final.match(/^([\d.]+)(.*)$/), end = parseFloat(m[1]);
      var places = (m[1].split('.')[1] || '').length, start = null;
      el.innerHTML = '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></span><span aria-hidden="true"></span>';
      el.firstChild.textContent = final;
      var show = el.lastChild;
      show.textContent = (0).toFixed(places) + m[2];
      requestAnimationFrame(function step(now) {
        if (start === null) start = now;
        var p = Math.min((now - start) / 900, 1);
        if (p === 1) { el.textContent = final; return; }
        show.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(places) + m[2];
        requestAnimationFrame(step);
      });
    });
  }, { threshold: 0.2 });
  nums.forEach(function (n) { seen.observe(n); });
})();
