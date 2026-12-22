(function(){
  var hdr=document.getElementById('hdr');
  var b=document.getElementById('burger'), m=document.getElementById('menu');
  if(b&&m){b.addEventListener('click',function(){m.classList.toggle('open');});
    m.addEventListener('click',function(e){if(e.target.tagName==='A')m.classList.remove('open');});}

  // ---- menu item with options ----
  [].slice.call(document.querySelectorAll('.hassub')).forEach(function(h){
    var sb=h.querySelector('.subbtn');
    function set(o){h.classList.toggle('open',o);sb.setAttribute('aria-expanded',o?'true':'false');}
    sb.addEventListener('click',function(){set(!h.classList.contains('open'));});
    document.addEventListener('click',function(e){if(!h.contains(e.target))set(false);});
    h.addEventListener('keydown',function(e){if(e.key==='Escape'){set(false);sb.focus();}});
  });

  // ---- gallery bilingual toggle (EN | HE); prices are fixed ILS from the sheet; default HE ----
  var lang='he';
  try{var lc=localStorage.getItem('gallery_lang'); if(lc) lang=lc;}catch(e){}
  var ql=/[?&]lang=(en|he)\b/.exec(location.search); if(ql){lang=ql[1]; try{localStorage.setItem('gallery_lang',lang);}catch(e){}}
  function fmtPrice(ils){ if(!ils||isNaN(ils)) return ''; return '\u20aa'+Math.ceil(ils); }
  var toggle=document.querySelector('.lang-toggle');
  if(!toggle) lang=(document.documentElement.lang==='en')?'en':'he';   // page-lang
  function applyLang(){
    document.documentElement.lang=(lang==='he')?'he':'en';
    document.documentElement.dir=(lang==='he')?'rtl':'ltr';
    document.querySelectorAll('[data-en]').forEach(function(el){var t=el.getAttribute('data-'+lang); if(t!=null) el.textContent=t;});
    document.querySelectorAll('[data-href-en]').forEach(function(el){var u=el.getAttribute('data-href-'+lang); if(u) el.setAttribute('href',u);});
    if(toggle) toggle.querySelectorAll('button').forEach(function(x){x.classList.toggle('active', x.getAttribute('data-lang')===lang);});
    if(window.__lbRefresh) window.__lbRefresh();
  }
  if(toggle){
    toggle.querySelectorAll('button').forEach(function(x){x.addEventListener('click',function(){lang=x.getAttribute('data-lang'); try{localStorage.setItem('gallery_lang',lang);}catch(e){} applyLang();});});
    applyLang();
  }

  // ---- gallery lightbox ----
  var tiles=[].slice.call(document.querySelectorAll('.gtile[data-full]'));
  if(tiles.length){
    var lb=document.createElement('div'); lb.className='lb';
    lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label',document.documentElement.lang==='he'?'תצוגת תמונה':'Image view');
    lb.innerHTML='<button type="button" class="x" aria-label="'+(document.documentElement.lang==='he'?'סגירה':'Close')+'">\u00d7</button><button type="button" class="lbnav prev" aria-label="'+(document.documentElement.lang==='he'?'הקודם':'Previous')+'">\u2039</button><button type="button" class="lbnav next" aria-label="'+(document.documentElement.lang==='he'?'הבא':'Next')+'">\u203a</button><div class="box"><img alt=""><div class="cap"><h3></h3><p></p><div class="lbprice"></div><a class="lb-buy" target="_blank" rel="noopener"></a><div class="lb-ship"></div></div></div>';
    document.body.appendChild(lb);
    var im=lb.querySelector('.box img'), ti=lb.querySelector('h3'), de=lb.querySelector('p'), pr=lb.querySelector('.lbprice'), buy=lb.querySelector('.lb-buy'), ship=lb.querySelector('.lb-ship'), cur=0, opener=null;
    function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
    function show(i){cur=(i+tiles.length)%tiles.length;var t=tiles[cur];im.src=t.getAttribute('data-full');
      var he=(lang==='he');
      ti.textContent=(he&&t.getAttribute('data-title-he'))?t.getAttribute('data-title-he'):(t.getAttribute('data-title')||'');
      var dHe=t.getAttribute('data-desc-he'), dEn=t.getAttribute('data-desc');
      if(!toggle && dHe && dEn && document.documentElement.lang!=='en'){
        // no language toggle on this page (the art gallery): show Hebrew and English together
        de.innerHTML='<span class="lb-he">'+esc(dHe)+'</span><span class="lb-sep"></span><span class="lb-en">'+esc(dEn)+'</span>';
      } else {
        de.textContent=(he&&dHe)?dHe:(dEn||'');
      }
      var ils=parseFloat(t.getAttribute('data-ils')||''),ptxt=fmtPrice(ils);pr.textContent=ptxt;pr.style.display=ptxt?'':'none';
      if(ils){var amt=Math.ceil(ils);buy.href='https://paypal.me/LilianaOrbach/'+amt+'ILS';buy.textContent=he?'\u05dc\u05e8\u05db\u05d9\u05e9\u05d4':'Buy now';buy.style.display='';ship.textContent=he?'איסוף מהחלל שלנו ביפו (השוק היווני)':'Pickup from our Jaffa location (Greek Market)';ship.style.display='';}
      else{buy.style.display='none';ship.style.display='none';}
      im.alt=ti.textContent||'';
      if(!lb.classList.contains('open')){opener=document.activeElement;lb.classList.add('open');lb.querySelector('.x').focus();}}
    function closeLb(){lb.classList.remove('open');if(opener&&opener.focus)opener.focus();}
    window.__lbRefresh=function(){ if(lb.classList.contains('open')) show(cur); };
    tiles.forEach(function(t,i){t.addEventListener('click',function(){show(i);});
      t.setAttribute('tabindex','0');t.setAttribute('role','button');t.setAttribute('aria-label',(document.documentElement.lang==='he'&&t.getAttribute('data-title-he'))||t.getAttribute('data-title')||'');
      t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i);}});});
    lb.querySelector('.x').addEventListener('click',closeLb);
    lb.querySelector('.prev').addEventListener('click',function(e){e.stopPropagation();show(cur-1);});
    lb.querySelector('.next').addEventListener('click',function(e){e.stopPropagation();show(cur+1);});
    lb.addEventListener('click',function(e){if(e.target===lb)closeLb();});
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLb();else if(e.key==='Tab'){var f=[].slice.call(lb.querySelectorAll('button,a[href]')).filter(function(x){return x.offsetParent!==null;});if(f.length){var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}}else if(e.key==='ArrowRight')show(cur+1);else if(e.key==='ArrowLeft')show(cur-1);});
  }
})();