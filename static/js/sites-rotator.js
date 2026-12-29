/* ===== CTPVerse sites — random rotating square banner, bottom of the left column =====
   Picks a random sister site logo (different from the one showing) every 5 seconds
   and swaps the image + link. No fade — a plain swap. Starts on CTPVerse. */
(function(){
  var sites=[
    {name:'CTPVerse',href:'https://ctpverse.github.io/',img:'/assets/sites/ctpverse-org-avatar.jpg',mob:'/assets/sites/ctpverse-org-avatar-mobile.jpg'},
    {name:'CTP-EOS',href:'https://ctp-eos.github.io/',img:'/assets/sites/ctp-eos-triangle-logo.jpg',mob:'/assets/sites/ctp-eos-triangle-logo-mobile.jpg'},
    {name:'CTP Magazine',href:'https://ctp-magazine.github.io/',img:'/assets/sites/ctp-magazine-1254x1254.png',mob:'/assets/sites/ctp-magazine-1254x1254-mobile.jpg'},
    {name:'FIN-DSP',href:'https://fin-dsp.github.io/',img:'/assets/sites/findsp-logo-200x200.jpg',mob:'/assets/sites/findsp-logo-200x200-mobile.jpg'},
    {name:'CTP Space Systems',href:'https://ctp-space-systems.github.io/',img:'/assets/sites/ctp-space-systems-banner-plain.jpg',mob:'/assets/sites/ctp-space-systems-banner-plain-360.jpg'},
    {name:'CTP Space Systems',href:'https://ctp-space-systems.github.io/',img:'/assets/sites/ctp-space-systems-banner-logo-above.jpg',mob:'/assets/sites/ctp-space-systems-banner-logo-above-360.jpg'},
    {name:'CTP Space Systems',href:'https://ctp-space-systems.github.io/',img:'/assets/sites/ctp-space-systems-banner-logo-below.jpg',mob:'/assets/sites/ctp-space-systems-banner-logo-below-360.jpg'},
    {name:'CTP Music',href:'https://ctp-music.github.io/',img:'/assets/sites/ctp-music-org-avatar.jpg',mob:'/assets/sites/ctp-music-org-avatar-mobile.jpg'},
    {name:'CTPETEAMS',href:'https://ctpeteams.github.io/',img:'/assets/sites/ctpeteams-logo-400.jpg',mob:'/assets/sites/ctpeteams-logo-400-mobile.jpg'},
    {name:'CTPIDM',href:'https://ctpidm.github.io/',img:'/assets/sites/ctpidm-org-avatar.jpg',mob:'/assets/sites/ctpidm-org-avatar-mobile.jpg'},
    {name:'CTP The Great Pyramid Project',href:'https://ctp-tgp.github.io/',img:'/assets/sites/ctptgp-footer.jpg',mob:'/assets/sites/ctptgp-footer-mobile.jpg'},
    {name:'CTPENN',href:'https://ctpenn.github.io/',img:'/assets/sites/ctpenn-org-avatar.jpg',mob:'/assets/sites/ctpenn-org-avatar-mobile.jpg'},
    {name:'Club CTP',href:'https://club-ctp.github.io/',img:'/assets/sites/club-ctp-logo.png',mob:'/assets/sites/club-ctp-logo-mobile.jpg'},
    {name:'CTP Energy',href:'https://ctp-energy.github.io/',img:'/assets/sites/ctp-energy-logo.jpg',mob:'/assets/sites/ctp-energy-logo-mobile.jpg'},
    {name:'Follow FIN-DSP on SoundCloud',href:'https://soundcloud.com/fin-dsp',img:'/assets/sites/follow-fin-dsp-soundcloud.jpg',mob:'/assets/sites/follow-fin-dsp-soundcloud-mobile.jpg'},
    {name:'Follow FIN-DSP on YouTube',href:'https://www.youtube.com/@FIN-DSP',img:'/assets/sites/follow-fin-dsp-youtube.jpg',mob:'/assets/sites/follow-fin-dsp-youtube-mobile.jpg'}
  ];
  var link=document.getElementById('ctpverse-sites-link');
  var img=document.getElementById('ctpverse-sites-img');
  if(!link||!img||sites.length<2) return;
  var idx=0, timer=null;
  var mq=window.matchMedia?window.matchMedia('(max-width: 767px)'):null;
  function isMobile(){ return !!(mq&&mq.matches); }
  function show(i){
    idx=i;
    link.href=sites[idx].href;
    link.title=sites[idx].name+' — visit the live site';
    img.src=isMobile()&&sites[idx].mob?sites[idx].mob:sites[idx].img;
    img.alt=sites[idx].name;
  }
  function randomNext(){
    var n=idx;
    while(n===idx){ n=Math.floor(Math.random()*sites.length); }
    show(n);
  }
  function stop(){ if(timer){ clearInterval(timer); timer=null; } }
  function start(){
    stop();
    timer=setInterval(randomNext,5000);
  }
  /* Mobile load: this module sits at the bottom of the left column, far
     below the fold on phones — do not burn data swapping a new site logo
     every 5s until it nears the viewport, and stop again when scrolled away. */
  var rotVisible = false;
  function syncTimer(){
    if(rotVisible && !document.hidden){ start(); } else { stop(); }
  }
  document.addEventListener('visibilitychange',function(){ syncTimer(); });
  if(window.IntersectionObserver && img){
    var rObs = new IntersectionObserver(function(entries){
      rotVisible = !!(entries[0] && entries[0].isIntersecting);
      syncTimer();
    }, { rootMargin: '400px' });
    rObs.observe(img);
  } else {
    rotVisible = true;
  }
  show(0);
  if(mq&&mq.addEventListener){ mq.addEventListener('change',function(){ show(idx); }); }
  else if(mq&&mq.addListener){ mq.addListener(function(){ show(idx); }); }
  syncTimer();
})();
