/* Parallax on phones and tablets (20.12.26). Desktop keeps the fixed backgrounds from the stylesheet.
   The wedding day page has its own copy of this for its bands, so those are skipped here. */
(function(){
  var q=matchMedia('(max-width:760px),(hover:none)'), still=matchMedia('(prefers-reduced-motion:reduce)'), busy=false;
  var bgs=[].slice.call(document.querySelectorAll('.photohero:not(.wed-band) .bg.fixed,.pagehero .bg.fixed,.hero .bg'));
  var bands=[].slice.call(document.querySelectorAll('.imgband'));
  if(!bgs.length&&!bands.length) return;
  function prog(r){ var vh=innerHeight; return Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/((vh+r.height)/2))); }
  function move(){
    busy=false; var on=q.matches&&!still.matches;
    bgs.forEach(function(b){
      if(!on){ b.style.transform=''; return; }
      var r=b.parentNode.getBoundingClientRect(); if(r.bottom<-50||r.top>innerHeight+50) return;
      b.style.transform='translate3d(0,'+(-prog(r)*r.height*.12).toFixed(1)+'px,0)';
    });
    bands.forEach(function(b){
      if(!on){ b.style.backgroundPosition=''; return; }
      var r=b.getBoundingClientRect(); if(r.bottom<-50||r.top>innerHeight+50) return;
      b.style.backgroundPosition='50% '+(50+prog(r)*50).toFixed(1)+'%';
    });
  }
  function ask(){ if(!busy){ busy=true; requestAnimationFrame(move); } }
  addEventListener('scroll',ask,{passive:true}); addEventListener('resize',ask); ask();
})();
