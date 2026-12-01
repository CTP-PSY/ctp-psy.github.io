/* ===== CTPVerse sites — random rotating square banner, bottom of the left column =====
   Picks a random sister site logo (different from the one showing) every 5 seconds
   and swaps the image + link. No fade — a plain swap. Starts on CTPVerse. */
(function(){
  var sites=[
    {name:'CTPVerse',href:'https://ctpverse.github.io/',img:'/assets/sites/ctpverse-org-avatar.jpg'},
    {name:'CTP-EOS',href:'https://ctp-eos.github.io/',img:'/assets/sites/ctp-eos-triangle-logo.jpg'},
    {name:'CTP Magazine',href:'https://ctp-magazine.github.io/',img:'/assets/sites/ctp-magazine-1254x1254.png'},
    {name:'FIN-DSP',href:'https://fin-dsp.github.io/',img:'/assets/sites/findsp-logo-200x200.jpg'},
    {name:'CTP Space Systems',href:'https://ctp-space-systems.github.io/',img:'/assets/sites/ctp-space-systems-org-avatar.jpg'},
    {name:'CTP Music',href:'https://ctp-music.github.io/',img:'/assets/sites/ctp-music-org-avatar.jpg'},
    {name:'CTPETEAMS',href:'https://ctpeteams.github.io/',img:'/assets/sites/ctpeteams-logo-400.jpg'},
    {name:'CTPIDM',href:'https://ctpidm.github.io/',img:'/assets/sites/ctpidm-org-avatar.jpg'},
    {name:'CTP The Great Pyramid Project',href:'https://ctp-tgp.github.io/',img:'/assets/sites/ctptgp-org-avatar.jpg'},
    {name:'CTPENN',href:'https://ctpenn.github.io/',img:'/assets/sites/ctpenn-org-avatar.jpg'}
  ];
  var link=document.getElementById('ctpverse-sites-link');
  var img=document.getElementById('ctpverse-sites-img');
  if(!link||!img||sites.length<2) return;
  var idx=0, timer=null, reduceMotion=false;
  try{ reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  function show(i){
    idx=i;
    link.href=sites[idx].href;
    link.title=sites[idx].name+' — visit the live site';
    img.src=sites[idx].img;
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
    if(reduceMotion) return;
    timer=setInterval(randomNext,5000);
  }
  document.addEventListener('visibilitychange',function(){ if(document.hidden){ stop(); } else { start(); } });
  start();
})();
