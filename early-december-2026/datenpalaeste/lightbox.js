/* Lightbox für die Designboards: Klick/Tipp öffnet groß, Pfeile/Wischen blättern, Esc/× schließt.
   Ohne JS öffnet der Link das große Bild direkt. */
(function(){
  var d=document.getElementById('dp-lightbox'); if(!d||typeof d.showModal!=='function')return;
  var img=d.querySelector('img'), links=[].slice.call(document.querySelectorAll('.dp-board a')), cur=0;
  var cnt=d.querySelector('.dp-count');
  function show(i){
    cur=(i+links.length)%links.length; var a=links[cur], t=a.querySelector('img');
    img.src=a.getAttribute('href'); img.alt=t?t.alt:'';
    if(cnt)cnt.textContent=(cur+1)+' / '+links.length;
  }
  links.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();show(i);d.showModal();});});
  function on(sel,fn){var b=d.querySelector(sel); if(b)b.addEventListener('click',function(e){e.stopPropagation();fn();});}
  on('.dp-close',function(){d.close()}); on('.dp-prev',function(){show(cur-1)}); on('.dp-next',function(){show(cur+1)});
  d.addEventListener('click',function(e){if(e.target===d)d.close()});
  d.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){e.preventDefault();show(cur+1)} else if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1)}
  });
  var x0=null,y0=null;
  d.addEventListener('touchstart',function(e){if(e.touches.length===1){x0=e.touches[0].clientX;y0=e.touches[0].clientY}else x0=null},{passive:true});
  d.addEventListener('touchend',function(e){
    if(x0===null)return; var t=e.changedTouches[0], dx=t.clientX-x0, dy=t.clientY-y0; x0=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)show(cur+(dx<0?1:-1));
  },{passive:true});
  d.addEventListener('close',function(){img.removeAttribute('src')});
})();
