/* Boards: kompakte Karten, Mobil-Karussell, Lightbox mit Text und Pinch-Zoom.
   Ohne JS öffnet der Link das Originalbild direkt. */
(function(){
  /* Karussell: Snap, Punkte, Zähler. Nur auf schmalen Viewports sichtbar. */
  var track=document.getElementById('dp-track');
  if(track){
    var slides=[].slice.call(track.children);
    var dots=[].slice.call(document.querySelectorAll('.dp-pager .dp-dot'));
    var counter=document.querySelector('.dp-pager .dp-counter');
    function index(){
      var w=track.clientWidth||1;
      var i=Math.round(track.scrollLeft/w);
      return Math.max(0, Math.min(slides.length-1, i));
    }
    function sync(){
      var i=index();
      dots.forEach(function(d,n){
        var on=n===i;
        d.classList.toggle('is-active', on);
        if(on) d.setAttribute('aria-current','true');
        else d.removeAttribute('aria-current');
      });
      if(counter) counter.textContent=(i+1)+' / '+slides.length;
    }
    function go(i){
      i=(i+slides.length)%slides.length;
      var left=slides[i].offsetLeft-track.offsetLeft;
      if(typeof track.scrollTo==='function') track.scrollTo({left:left, behavior:'smooth'});
      else track.scrollLeft=left;
    }
    track.addEventListener('scroll', sync, {passive:true});
    dots.forEach(function(d){
      d.addEventListener('click', function(){ go(parseInt(d.getAttribute('data-i'),10)||0); });
    });
    window.addEventListener('resize', function(){ sync(); });
    sync();
  }

  var d=document.getElementById('dp-lightbox');
  if(!d||typeof d.showModal!=='function')return;
  var stage=d.querySelector('.dp-stage');
  var img=d.querySelector('.dp-stage img')||d.querySelector('img');
  var titleEl=d.querySelector('.dp-panel-title');
  var pointsEl=d.querySelector('.dp-panel-points');
  var anchors=[].slice.call(document.querySelectorAll('.dp-open'));
  var links=[];
  anchors.forEach(function(a){
    var h=a.getAttribute('href');
    if(!links.some(function(x){return x.getAttribute('href')===h})) links.push(a);
  });
  var cur=0;
  var cnt=d.querySelector('.dp-count');
  var scale=1,tx=0,ty=0,minScale=1,maxScale=6;
  var start=null;

  function apply(){
    img.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';
  }
  function usable(){
    var sw=stage.clientWidth, sh=stage.clientHeight;
    var top=72, bottom=16, side=12;
    if(sw>=700) side=52;
    return {x:side,y:top,w:Math.max(80,sw-side*2),h:Math.max(80,sh-top-bottom)};
  }
  function fit(){
    var u=usable();
    var iw=img.naturalWidth||1920, ih=img.naturalHeight||1080;
    minScale=Math.min(u.w/iw, u.h/ih);
    if(!isFinite(minScale)||minScale<=0)minScale=1;
    scale=minScale; tx=u.x+(u.w-iw*scale)/2; ty=u.y+(u.h-ih*scale)/2;
    apply();
  }
  function clamp(){
    var sw=stage.clientWidth, sh=stage.clientHeight;
    var iw=img.naturalWidth*scale, ih=img.naturalHeight*scale;
    if(iw<=sw) tx=(sw-iw)/2;
    else { var minX=sw-iw, maxX=0; if(tx<minX)tx=minX; if(tx>maxX)tx=maxX; }
    if(ih<=sh) ty=(sh-ih)/2;
    else { var minY=sh-ih, maxY=0; if(ty<minY)ty=minY; if(ty>maxY)ty=maxY; }
  }
  function zoomAt(cx,cy,next){
    next=Math.max(minScale, Math.min(maxScale,next));
    var k=next/scale;
    tx=cx-(cx-tx)*k; ty=cy-(cy-ty)*k; scale=next;
    clamp(); apply();
  }
  function fillPanel(a){
    var card=a.closest('.dp-card');
    var box=card?card.querySelector('.dp-details'):null;
    if(pointsEl) pointsEl.textContent='';
    if(!box){
      if(titleEl) titleEl.textContent='';
      return;
    }
    var h=box.querySelector('h3');
    if(titleEl) titleEl.textContent=h?h.textContent:'';
    var src=box.querySelector('ul');
    if(pointsEl){
      pointsEl.classList.toggle('dp-points--num', !!(src&&src.classList.contains('dp-points--num')));
      if(src){
        [].slice.call(src.querySelectorAll('li')).forEach(function(li){
          var n=document.createElement('li');
          n.textContent=li.textContent;
          pointsEl.appendChild(n);
        });
      }
    }
  }
  function show(i){
    cur=(i+links.length)%links.length;
    var a=links[cur], t=a.querySelector('img');
    img.src=a.getAttribute('href');
    img.alt=t?t.getAttribute('alt')||'':'';
    fillPanel(a);
    if(cnt)cnt.textContent=(cur+1)+' / '+links.length;
    if(img.complete&&img.naturalWidth){fit()}
    else img.onload=function(){fit()};
  }

  anchors.forEach(function(a){
    a.addEventListener('click',function(e){
      e.preventDefault();
      var h=a.getAttribute('href');
      var i=0;
      for(;i<links.length;i++) if(links[i].getAttribute('href')===h) break;
      show(i); d.showModal();
    });
  });
  function on(sel,fn){var b=d.querySelector(sel); if(b)b.addEventListener('click',function(e){e.stopPropagation();fn();});}
  on('.dp-close',function(){d.close()});
  on('.dp-prev',function(){show(cur-1)});
  on('.dp-next',function(){show(cur+1)});
  d.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){e.preventDefault();show(cur+1)}
    else if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1)}
  });
  d.addEventListener('close',function(){img.removeAttribute('src');scale=1;tx=0;ty=0});
  window.addEventListener('resize',function(){if(d.open)fit()});

  stage.addEventListener('wheel',function(e){
    e.preventDefault();
    var r=stage.getBoundingClientRect();
    zoomAt(e.clientX-r.left, e.clientY-r.top, scale*(e.deltaY<0?1.18:1/1.18));
  },{passive:false});

  var lastTap=0;
  stage.addEventListener('dblclick',function(e){
    var r=stage.getBoundingClientRect();
    if(scale<minScale*1.2) zoomAt(e.clientX-r.left,e.clientY-r.top,Math.min(maxScale,minScale*2.6));
    else fit();
  });

  var pointers={};
  function plist(){return Object.keys(pointers).map(function(k){return pointers[k]})}
  function dist(a,b){var dx=a.x-b.x,dy=a.y-b.y;return Math.sqrt(dx*dx+dy*dy)}
  stage.addEventListener('pointerdown',function(e){
    stage.setPointerCapture(e.pointerId);
    pointers[e.pointerId]={x:e.clientX,y:e.clientY};
    start={scale:scale,tx:tx,ty:ty,pts:plist().map(function(p){return {x:p.x,y:p.y}})};
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove',function(e){
    if(!pointers[e.pointerId])return;
    pointers[e.pointerId]={x:e.clientX,y:e.clientY};
    var pts=plist();
    if(!start)return;
    if(pts.length>=2){
      var a=pts[0],b=pts[1],sa=start.pts[0],sb=start.pts[1];
      if(!sa||!sb)return;
      var r=stage.getBoundingClientRect();
      var cx=((a.x+b.x)/2)-r.left, cy=((a.y+b.y)/2)-r.top;
      var factor=dist(a,b)/Math.max(1,dist(sa,sb));
      scale=Math.max(minScale,Math.min(maxScale,start.scale*factor));
      var k=scale/start.scale;
      var scx=((sa.x+sb.x)/2)-r.left, scy=((sa.y+sb.y)/2)-r.top;
      tx=cx-(scx-start.tx)*k; ty=cy-(scy-start.ty)*k;
      clamp(); apply();
    } else if(pts.length===1){
      var p=pts[0], s=start.pts[0];
      tx=start.tx+(p.x-s.x); ty=start.ty+(p.y-s.y);
      clamp(); apply();
    }
  });
  function up(e){
    var was=start;
    delete pointers[e.pointerId];
    var pts=plist();
    if(pts.length===0){
      stage.classList.remove('is-dragging');
      if(was&&was.pts.length===1&&scale<=minScale*1.05){
        var dx=(e.clientX-(was.pts[0].x));
        if(Math.abs(dx)>55) show(cur+(dx<0?1:-1));
      }
      start=null;
    } else {
      start={scale:scale,tx:tx,ty:ty,pts:pts.map(function(p){return {x:p.x,y:p.y}})};
    }
  }
  stage.addEventListener('pointerup',up);
  stage.addEventListener('pointercancel',up);
  stage.addEventListener('pointerleave',function(e){if(pointers[e.pointerId])up(e)});

  stage.addEventListener('pointerup',function(e){
    if(e.pointerType==='mouse')return;
    var now=Date.now();
    if(now-lastTap<280){
      var r=stage.getBoundingClientRect();
      if(scale<minScale*1.2) zoomAt(e.clientX-r.left,e.clientY-r.top,Math.min(maxScale,minScale*2.6));
      else fit();
      lastTap=0;
    } else lastTap=now;
  });
})();
