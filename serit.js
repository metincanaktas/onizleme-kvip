(function () {
  'use strict';
  var d = document, h = d.documentElement, w = window;
  w.__serit = 1;
  var az = w.matchMedia('(prefers-reduced-motion: reduce)');
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  function io(fn, opt) { return 'IntersectionObserver' in w ? new IntersectionObserver(fn, opt) : null; }

  var tepe = $('#tepe'), o1 = io(function (e) { h.classList.toggle('kay', !e[0].isIntersecting); });
  if (tepe && o1) o1.observe(tepe);

  var son = $('#rezervasyon'), o7 = io(function (e) { h.classList.toggle('sonda', e[0].isIntersecting); }, { threshold: 0.08 });
  if (son && o7) o7.observe(son);

  var o2 = io(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('gor'); o2.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.cik, .kapi').forEach(function (el) { if (o2) o2.observe(el); else el.classList.add('gor'); });

  {
    var enCok = 0, isaret = $$('.harita [data-d], .kart[data-n]');
    var hepsi = function () { isaret.forEach(function (el) { el.classList.add('var'); }); };
    var o3 = io(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = +e.target.dataset.n; if (n <= enCok) return;
        enCok = n;
        isaret.forEach(function (el) { if (+(el.dataset.d || el.dataset.n) <= enCok) el.classList.add('var'); });
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    if (!o3) hepsi(); else $$('.kart[data-n]').forEach(function (k) { o3.observe(k); });
  }

  var menu = $('.menu');
  function kapat(m, hemen) {
    if (!m || !m.open) return;
    if (!hemen && !az.matches) {
      m.classList.add('kapaniyor');
      setTimeout(function () { m.open = false; m.classList.remove('kapaniyor'); }, 210);
    } else m.open = false;
  }
  if (menu) {
    menu.addEventListener('toggle', function () { h.classList.toggle('menu-acik', menu.open); });
    $('summary', menu).addEventListener('click', function (e) { if (menu.open) { e.preventDefault(); kapat(menu); } });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { kapat(menu, true); }); });
    d.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) kapat(menu); });
  }
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !menu || !menu.open) return;
    kapat(menu); var s = $('summary', menu); if (s) s.focus();
  });

  var M = w.KVMesaj, form = $('#rez-form');
  function iso(t) { return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  function acWa(href) {
    var a = d.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener';
    d.body.appendChild(a); a.click(); a.remove();
  }
  function bicimle(el, t) {  // WhatsApp *bold* -> <b>, built with text nodes only
    el.textContent = '';
    t.split('\n').forEach(function (s, i) {
      if (i) el.appendChild(d.createTextNode('\n'));
      var m = /^\*([^*]+)\*(.*)$/.exec(s);
      if (m) { var b = d.createElement('b'); b.textContent = m[1]; el.appendChild(b); el.appendChild(d.createTextNode(m[2])); }
      else el.appendChild(d.createTextNode(s));
    });
  }
  if (M && form) {
    var E = form.elements, bugun = iso(new Date()), onz = $('#rz-mesaj'), pano = $('.pano'), tyazi = $('.tarih-yazi', form),
      baska = $('.baska', form), ucus = $('.ucus', form), eskiP = {};
    E.tarih.min = bugun;
    function deger() {
      var hz = $('[name=hizmet]:checked', form);
      return { hizmet: hz ? hz.value : '', nereden: E.nereden.value, nereye: E.nereye.value, tarih: E.tarih.value, saat: E.saat.value,
        yolcu: E.yolcu.value, ucus: hz && hz.value === 'havaalani' ? E.ucus.value : '' };
    }
    function hata(hs) {
      ['nereden', 'nereye', 'tarih', 'saat', 'yolcu', 'ucus'].forEach(function (k) {
        var el = E[k], s = $('[data-hata="' + k + '"]', form); if (!el || !el.setAttribute) return;
        if (hs[k]) { el.setAttribute('aria-invalid', 'true'); if (s) { s.textContent = hs[k]; el.setAttribute('aria-describedby', s.id); } }
        else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); if (s) s.textContent = ''; }
      });
    }
    function panoYaz(k, deg) {
      var b = $('[data-p="' + k + '"]', pano); if (!b || eskiP[k] === deg) return;
      eskiP[k] = deg; b.textContent = deg;
      if (!az.matches) { b.classList.remove('cevir'); void b.offsetWidth; b.classList.add('cevir'); }
    }
    function yenile() {
      var v = deger(), hv = v.hizmet === 'havaalani';
      var t = M.metin({ hizmet: v.hizmet, nereden: v.nereden || '…', nereye: v.nereye || '…', tarih: v.tarih, saat: v.saat, yolcu: v.yolcu || 1, ucus: v.ucus });
      if (!v.tarih) t = t.replace('*Tarih:* ', '*Tarih:* …');
      bicimle(onz, t);
      form.classList.toggle('yol-dolu', !!(M.temiz(v.nereden) && M.temiz(v.nereye)));
      tyazi.textContent = M.tarihYaz(v.tarih);
      ucus.hidden = !hv; pano.hidden = !hv;
      if (hv) {   // the board changes only when the visitor types or taps, never on its own
        panoYaz('ucus', M.temiz(v.ucus).toUpperCase() || '…');
        panoYaz('tarih', v.tarih ? v.tarih.slice(8, 10) + '.' + v.tarih.slice(5, 7) : '…');
        panoYaz('saat', v.saat || '…');
        panoYaz('yolcu', String(Number(v.yolcu) || 1));
      }
    }
    form.addEventListener('change', function (e) {
      if (e.target.name === 'gun') {
        var g = e.target.value; baska.hidden = g !== 'baska';
        if (g === 'baska') { E.tarih.value = ''; E.tarih.focus(); try { if (E.tarih.showPicker) E.tarih.showPicker(); } catch (x) {} }
        else E.tarih.value = M.gunIso(g, bugun);
      }
      yenile();
      if (e.target.getAttribute && (e.target.name === 'gun' || e.target.getAttribute('aria-invalid'))) hata(M.denetle(deger(), bugun).hatalar);
    });
    form.addEventListener('input', function (e) { yenile(); if (e.target.getAttribute('aria-invalid')) hata(M.denetle(deger(), bugun).hatalar); });
    $$('.sayac button', form).forEach(function (b) {
      b.addEventListener('click', function () {
        var y = Math.min(16, Math.max(1, (parseInt(E.yolcu.value, 10) || 1) + (+b.dataset.adim)));
        E.yolcu.value = y; yenile();
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = deger(), r = M.denetle(v, bugun); hata(r.hatalar);
      if (!r.ok) { var ilk = $('[aria-invalid=true]', form); if (ilk) ilk.focus(); return; }
      acWa(M.link(v));
    });
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-hizmet]'); if (!a) return;
      var r = $('[name=hizmet][value="' + a.dataset.hizmet + '"]', form);
      if (r) { r.checked = true; yenile(); }
      setTimeout(function () { E.nereden.focus({ preventScroll: true }); }, az.matches ? 0 : 500);
    });
    yenile();
  }

  var fare = w.matchMedia('(hover: hover) and (pointer: fine)');
  if (fare.matches && !az.matches) {
    var kap = d.createElement('div');
    kap.className = 'imlec'; kap.setAttribute('aria-hidden', 'true'); kap.innerHTML = '<i class="im-halka"></i><i class="im-nokta"></i>';
    d.body.appendChild(kap);
    var halka = $('.im-halka', kap), nokta = $('.im-nokta', kap);
    var TIK = 'a, button, summary, label, input, select, textarea, [role=button]';
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var t = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
      nokta.style.transform = t; halka.style.transform = t;
      if (!h.classList.contains('imlec-var')) h.classList.add('imlec-var');
    }, { passive: true });
    d.addEventListener('pointerover', function (e) {
      h.classList.toggle('imlec-tik', !!(e.target.closest && e.target.closest(TIK)));
    }, { passive: true });
    d.addEventListener('pointerdown', function () { h.classList.add('imlec-bas'); });
    d.addEventListener('pointerup', function () { h.classList.remove('imlec-bas'); });
    h.addEventListener('mouseleave', function () { h.classList.remove('imlec-var'); });
    var kapat2 = function () {
      if (fare.matches && !az.matches) return;
      if (kap.parentNode) kap.parentNode.removeChild(kap);
      h.classList.remove('imlec-var'); h.classList.remove('imlec-tik');
    };
    if (az.addEventListener) { az.addEventListener('change', kapat2); fare.addEventListener('change', kapat2); }
  }

  var hv = $('.h-video'), hb = $('.h-oynat');
  var bekliyor = false;
  function oynat() {
    if (bekliyor || !hv.paused) return;
    bekliyor = true; hv.preload = 'auto';
    var pr = hv.play();
    if (pr && pr.then) pr.then(function () { bekliyor = false; }, function (e) { bekliyor = false; if (e && e.name === 'NotAllowedError') hb.hidden = false; });
    else bekliyor = false;
  }
  if (hv && hb) {
    hv.removeAttribute('controls');
    var tasarruf = !!(navigator.connection && navigator.connection.saveData) || w.matchMedia('(prefers-reduced-data: reduce)').matches;
    hb.addEventListener('click', function () { hb.hidden = true; hv.dataset.izin = '1'; oynat(); });
    if (az.matches || tasarruf) hb.hidden = false;
    else { hv.dataset.izin = '1'; var basla = function () { hv.dataset.yuklendi = '1'; oynat(); };
      var sonra = function () { setTimeout(basla, 800); };
      if (d.readyState === 'complete') sonra(); else w.addEventListener('load', sonra, { once: true }); }
    var o9 = io(function (es) {
      var e = es[es.length - 1];
      if (!e.isIntersecting) { if (!hv.paused) hv.pause(); }
      else if (hv.dataset.izin && hv.dataset.yuklendi && hv.paused && !hv.dataset.pencere) oynat();
    });
    if (o9) o9.observe(hv);
  }

  var dlg = $('.film-pencere'), dv = dlg && $('video', dlg), sonKart = null;
  if (dlg && dlg.showModal && dv) {
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-film]'); if (!a) return;
      e.preventDefault(); sonKart = a;
      var im = $('img', a); dv.poster = im ? (im.currentSrc || im.src) : '';
      dv.src = a.dataset.film;
      if (hv) { hv.dataset.pencere = '1'; hv.pause(); }
      dlg.showModal();
      var pr = dv.play(); if (pr && pr.catch) pr.catch(function () {});
    });
    $('.f-kapat', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () {
      dv.pause(); dv.removeAttribute('src'); dv.load();
      if (hv) { delete hv.dataset.pencere; if (hv.dataset.izin) oynat(); }
      if (sonKart) sonKart.focus();
    });
  }
})();
