/* CTPCEA — CTP Conscious Energy Activator.
   Random 10-second rotator over the ten eye-slit strips, with "< >" arrows
   and an on/off toggle persisted in localStorage (default ON). */
(function(){
  var section = document.getElementById('ctpcea');
  var toggle = document.getElementById('ctpceaToggle');
  if(!section) return;
  var slides = [].slice.call(section.querySelectorAll('.ctpcea-slide'));
  if(slides.length < 2) return;
  var idx = Math.floor(Math.random() * slides.length);
  var timer = null;
  var queued = -1; /* next slide, preloaded during the 10s window */
  var reduceMotion = false;
  try{ reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  /* Mobile delivery: slides beyond the active one carry no src (data-src
     only) so the phone downloads just the visible strip. A slide's files
     are loaded before it is shown; the next slide is preloaded right after
     each show, so the 10s crossfade never waits on the network. */
  function loadCtpcea(sl){
    var img = sl.querySelector('img');
    if(!img || img.getAttribute('src')) return;
    var pic = sl.querySelector('picture');
    if(pic){
      var srcEl = pic.querySelector('source');
      if(srcEl && srcEl.dataset.srcset) srcEl.srcset = srcEl.dataset.srcset;
    }
    if(img.dataset.src) img.src = img.dataset.src;
  }
  function queueNext(){
    queued = randomNext();
    loadCtpcea(slides[queued]);
  }
  /* Show a slide only after its image has loaded, so a slow connection
     never shows the black strip mid-rotation. A 4s cap keeps a dead image
     from freezing the rotator; the previous slide stays visible meanwhile. */
  function showWhenReady(next, prev){
    var img = next.querySelector('img');
    var done = false;
    function activate(){
      if(done) return; done = true;
      if(prev && prev !== next) prev.classList.remove('is-active');
      next.classList.add('is-active');
    }
    if(!img || (img.complete && img.naturalWidth > 0)){ activate(); return; }
    img.addEventListener('load', activate, { once: true });
    img.addEventListener('error', activate, { once: true });
    setTimeout(activate, 4000);
  }
  function show(n){
    var prev = slides[idx];
    idx = (n + slides.length) % slides.length;
    var next = slides[idx];
    loadCtpcea(next);
    if(prev !== next){ showWhenReady(next, prev); }
  }
  function randomNext(){
    var pool = [];
    for(var i=0;i<slides.length;i++){ if(i!==idx) pool.push(i); }
    return pool[Math.floor(Math.random()*pool.length)];
  }
  function stop(){ if(timer){ clearInterval(timer); timer = null; } }
  function start(){
    stop();
    if(reduceMotion || section.classList.contains('is-off')) return;
    if(queued < 0) queueNext();
    timer = setInterval(function(){ show(queued); queueNext(); }, 10000);
  }
  function isOff(){
    try{ return localStorage.getItem('ctpcea-off') === '1'; }catch(e){ return false; }
  }
  function applyOff(off){
    section.classList.toggle('is-off', off);
    if(toggle){
      toggle.setAttribute('aria-pressed', off ? 'false' : 'true');
      toggle.classList.toggle('is-off', off);
    }
    try{ localStorage.setItem('ctpcea-off', off ? '1' : '0'); }catch(e){}
    if(off) stop(); else start();
  }
  /* Random start on every visit (never the same strip twice in a row). */
  loadCtpcea(slides[idx]);
  showWhenReady(slides[idx], slides[0]);
  if(isOff()){ applyOff(true); } else { start(); }
  if(toggle){
    toggle.addEventListener('click', function(){
      applyOff(!section.classList.contains('is-off'));
    });
  }
  var prevBtn = document.getElementById('ctpceaPrev');
  var nextBtn = document.getElementById('ctpceaNext');
  function manual(n){ show(n); queueNext(); start(); }
  if(prevBtn){ prevBtn.addEventListener('click', function(){ manual(idx-1); }); }
  if(nextBtn){ nextBtn.addEventListener('click', function(){ manual(idx+1); }); }
  document.addEventListener('visibilitychange', function(){
    if(document.hidden){ stop(); } else { start(); }
  });
})();
