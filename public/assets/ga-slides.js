/* GS Apps: store-style picture rows (arrows, swipe) and a full-screen viewer. (c) 2026 Gold Strategy Lab */
(function(){
  document.querySelectorAll('.ga-shots').forEach(function(box){
    var t=box.querySelector('.ga-track'),p=box.querySelector('.prev'),n=box.querySelector('.next');
    function upd(){p.disabled=t.scrollLeft<10;n.disabled=t.scrollLeft+t.clientWidth>=t.scrollWidth-10;}
    function go(d){t.scrollBy({left:d*t.clientWidth*0.8,behavior:'smooth'});}
    p.onclick=function(){go(document.dir==='rtl'?1:-1)};n.onclick=function(){go(document.dir==='rtl'?-1:1)};
    t.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  });
  var lb=document.querySelector('.ga-lb');if(!lb)return;
  var img=lb.querySelector('img'),list=[],at=0,back=null;
  function show(i){at=(i+list.length)%list.length;var s=list[at].querySelector('img');img.src=s.src;img.alt=s.alt;}
  function close(){lb.hidden=true;document.body.style.overflow='';if(back)back.focus();}
  document.querySelectorAll('.ga-slide').forEach(function(b){b.onclick=function(){
    list=[].slice.call(b.parentNode.querySelectorAll('.ga-slide'));back=b;show(list.indexOf(b));
    lb.hidden=false;document.body.style.overflow='hidden';lb.querySelector('.ga-lb-x').focus();};});
  lb.querySelector('.prev').onclick=function(e){e.stopPropagation();show(at-1)};
  lb.querySelector('.next').onclick=function(e){e.stopPropagation();show(at+1)};
  lb.querySelector('.ga-lb-x').onclick=close;
  lb.onclick=function(e){if(e.target===lb)close();};
  addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1);});
  var x0=null;lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)show(at+(d<0?1:-1));x0=null;});
})();
