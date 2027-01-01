/* CTPCEA — CTP Conscious Energy Activator.
   Random 10-second rotator over the 24 eye-slit strips, with "< >" arrows
   and a seven-mode cycle on the existing CTPCEA button (no dropdown, no new
   button): narrow slit (default, unchanged) -> half -> full -> close
   (tight eyes) -> closer (tighter eyes) -> Full zoom (just the eyes)
   -> off -> narrow ...
   The current mode persists in localStorage (ctpcea-size); readers who
   had the old ctpcea-off=1 migrate to off, and readers who had saved
   'dynamic' fall back to narrow (dynamic was removed Dec 8, 2026: the
   auto-morph resized the banner on the rotator's tick and pushed the
   reader's view up and down mid-read).
   Half and full serve REAL assets cropped from the same OIG source as the
   slit (ctpcea-N-half.jpg / ctpcea-N-full.jpg, plus -800 mobile), centered
   on the slit band — switching size reveals real content, never a zoom of
   the slit. Close serves a REAL tight-eyes crop of the same source
   (ctpcea-N-close-full.jpg, plus -800 mobile), cropped on that face's
   own eye centre with the eyes at the frame centre in every one, so
   crossfades don't jump. Close-ups come in three levels, all REAL crops
   of the same source at the same centre: close (D=490), closer
   (ctpcea-N-close2-full.jpg, D=750), Full zoom (ctpcea-N-close3-full.jpg,
   D=1100, just the eyes). (The close-half crops stay in the repo,
   unused since dynamic was removed.) */
(function(){
  var section = document.getElementById('ctpcea');
  var toggle = document.getElementById('ctpceaToggle');
  if(!section) return;
  var slides = [].slice.call(section.querySelectorAll('.ctpcea-slide'));
  if(slides.length < 2) return;
  var idx = Math.floor(Math.random() * slides.length);
  var timer = null;
  var reduceMotion = false;
  try{ reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  var STATES = ['narrow', 'half', 'full', 'close', 'closer', 'fullzoom', 'off'];
  var LABELS = { narrow: 'narrow slit', half: 'half size', full: 'full banner', close: 'close up', closer: 'closer', fullzoom: 'Full zoom', off: 'off' };
  /* A view is the rendered presentation: the height class and the image
     suffix. The three close modes show the tight eyes at full height,
     each closer than the last. */
  var VIEWS = {
    'narrow':     { cls: '',        suffix: '' },
    'half':       { cls: 'is-half', suffix: '-half' },
    'full':       { cls: 'is-full', suffix: '-full' },
    'close-full': { cls: 'is-full', suffix: '-close-full' },
    'closer':     { cls: 'is-full', suffix: '-close2-full' },
    'fullzoom':   { cls: 'is-full', suffix: '-close3-full' }
  };
  var mode = 'narrow';
  function currentView(){
    if(mode === 'close') return VIEWS['close-full'];
    if(mode === 'closer') return VIEWS['closer'];
    if(mode === 'fullzoom') return VIEWS['fullzoom'];
    if(mode === 'off') return null;
    return VIEWS[mode];
  }
  /* Rotation: the incoming slide's view-specific image is swapped in
     while the slide is still hidden, then we wait for it to decode
     BEFORE starting the 1.2s crossfade — otherwise the slide fades in
     black/empty and the image pops in mid-fade (the visible "jump").
     A short timeout caps the wait so a slow image never stalls rotation.
     A generation token makes rapid arrow clicks safe: only the latest
     requested transition applies. */
  var showToken = 0;
  var pendingTarget = -1;
  function show(n){
    var token = ++showToken;
    var prev = slides[idx];
    var target = (n + slides.length) % slides.length;
    var next = slides[target];
    if(prev === next) return;
    pendingTarget = target;
    var view = currentView();
    if(view) setSlideAssets(next, view);
    var img = next.querySelector('img');
    var wait = Promise.resolve();
    if(img){
      var decoded = null;
      try{ decoded = img.decode(); }catch(e){ decoded = null; }
      var timeout = new Promise(function(res){ setTimeout(res, 1500); });
      wait = Promise.race([Promise.resolve(decoded).catch(function(){}), timeout]);
    }
    wait.then(function(){
      if(token !== showToken) return; /* superseded by a newer show() */
      pendingTarget = -1;
      idx = target;
      prev.classList.remove('is-active');
      next.classList.add('is-active');
      preloadStateAssets(next);
    });
  }
  function randomNext(){
    var pool = [];
    for(var i=0;i<slides.length;i++){ if(i!==idx && i!==pendingTarget) pool.push(i); }
    return pool[Math.floor(Math.random()*pool.length)];
  }
  function stop(){ if(timer){ clearInterval(timer); timer = null; } }
  function start(){
    stop();
    if(reduceMotion || mode === 'off') return;
    timer = setInterval(function(){
      show(randomNext());
    }, 10000);
  }
  function readState(){
    try{
      var s = localStorage.getItem('ctpcea-size');
      if(s && STATES.indexOf(s) !== -1) return s;
      if(localStorage.getItem('ctpcea-off') === '1') return 'off';
    }catch(e){}
    return 'narrow';
  }
  /* Real half/full/close assets, derived from the narrow URL by naming
     convention. The narrow slit is one band of its OIG source; half/full
     are wider bands of the SAME source, centered on the slit band; the
     close-ups are tight eyes crops of the same source. The narrow URL is
     cached on first use so swapping back never derives from a sized URL. */
  function urlFor(narrowUrl, suffix, isMobile){
    if(!narrowUrl || !suffix) return narrowUrl;
    if(isMobile) return narrowUrl.replace('-800.jpg', suffix + '-800.jpg');
    return narrowUrl.replace(/\.jpg$/i, suffix + '.jpg');
  }
  function setSlideAssets(slide, view){
    if(!view) return;
    var img = slide.querySelector('img');
    if(!img) return;
    var srcEl = slide.querySelector('source');
    var narrow = img.getAttribute('data-narrow') || img.getAttribute('data-src') || img.getAttribute('src');
    if(!img.getAttribute('data-narrow')) img.setAttribute('data-narrow', narrow);
    var narrow800 = srcEl ? (srcEl.getAttribute('data-narrow-800') || srcEl.getAttribute('data-srcset') || srcEl.getAttribute('srcset')) : null;
    if(srcEl && narrow800 && !srcEl.getAttribute('data-narrow-800')) srcEl.setAttribute('data-narrow-800', narrow800);
    var newSrc = urlFor(narrow, view.suffix, false);
    if(newSrc && img.getAttribute('src') !== newSrc) img.setAttribute('src', newSrc);
    if(srcEl && narrow800){
      var newSrcset = urlFor(narrow800, view.suffix, true);
      if(newSrcset && srcEl.getAttribute('srcset') !== newSrcset) srcEl.setAttribute('srcset', newSrcset);
    }
  }
  function preloadStateAssets(slide){
    /* Mobile load: never spend slow data preloading the five size-mode
       variants. Only on a fast, non-save-data connection, and only when
       the browser is idle. Mode switches still load on demand. */
    try{
      var conn = navigator.connection;
      if(conn && (conn.saveData || /^(slow-)?[23]g$/.test(conn.effectiveType || ''))) return;
    }catch(e){}
    if(window.requestIdleCallback && !preloadStateAssets._idle){
      preloadStateAssets._idle = true;
      var self = slide;
      window.requestIdleCallback(function(){ preloadStateAssets._idle = false; preloadStateAssets(self); }, { timeout: 4000 });
      return;
    }
    var img = slide.querySelector('img');
    if(!img) return;
    var srcEl = slide.querySelector('source');
    var narrow = img.getAttribute('data-narrow') || img.getAttribute('data-src') || img.getAttribute('src');
    var narrow800 = srcEl ? (srcEl.getAttribute('data-narrow-800') || srcEl.getAttribute('data-srcset') || srcEl.getAttribute('srcset')) : null;
    var isMobile = false;
    try{ isMobile = window.matchMedia('(max-width: 700px)').matches; }catch(e){}
    var base = (isMobile && narrow800) ? narrow800 : narrow;
    var mob = isMobile && !!narrow800;
    ['-half', '-full', '-close-full', '-close2-full', '-close3-full'].forEach(function(suffix){
      var u = urlFor(base, suffix, mob);
      if(u){ var pre = new Image(); pre.src = u; }
    });
  }
  function applyState(state){
    mode = state;
    section.classList.remove('is-half', 'is-full', 'is-off');
    var view = currentView();
    if(state === 'off') section.classList.add('is-off');
    else if(view && view.cls) section.classList.add(view.cls);
    var off = (state === 'off');
    if(toggle){
      toggle.setAttribute('aria-pressed', off ? 'false' : 'true');
      toggle.classList.toggle('is-off', off);
      var next = STATES[(STATES.indexOf(state) + 1) % STATES.length];
      toggle.setAttribute('title', 'CTPCEA banner: ' + LABELS[state] + ' — click for ' + LABELS[next]);
    }
    try{ localStorage.setItem('ctpcea-size', state); }catch(e){}
    if(view) setSlideAssets(slides[idx], view);
    if(off) stop(); else start();
  }
  /* Random start on every visit (never the same strip twice in a row). */
  slides.forEach(function(s,i){ s.classList.toggle('is-active', i===idx); });
  applyState(readState());
  preloadStateAssets(slides[idx]);
  if(toggle){
    toggle.addEventListener('click', function(){
      applyState(STATES[(STATES.indexOf(mode) + 1) % STATES.length]);
    });
  }
  var prevBtn = document.getElementById('ctpceaPrev');
  var nextBtn = document.getElementById('ctpceaNext');
  function manual(delta){
    var base = pendingTarget !== -1 ? pendingTarget : idx;
    show(base + delta);
    start();
  }
  if(prevBtn){ prevBtn.addEventListener('click', function(){ manual(-1); }); }
  if(nextBtn){ nextBtn.addEventListener('click', function(){ manual(1); }); }
  document.addEventListener('visibilitychange', function(){
    if(document.hidden){ stop(); } else { start(); }
  });
})();
