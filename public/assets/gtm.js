window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
// Speed: load Google Tag Manager after the page has finished loading (or on the visitor's first
// scroll/click/key/touch, whichever comes first), so it no longer blocks the first paint.
// Events pushed to dataLayer before then are queued and sent once GTM loads.
(function(){
  var done=false,ev=['scroll','pointerdown','keydown','touchstart','mousemove'];
  function load(){
    if(done)return;done=true;
    for(var i=0;i<ev.length;i++)removeEventListener(ev[i],load,{passive:true});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=GTM-MFN5SK9H';document.head.appendChild(s);
  }
  for(var i=0;i<ev.length;i++)addEventListener(ev[i],load,{passive:true,once:true});
  function later(){setTimeout(load,3000);}
  if(document.readyState==='complete')later();else addEventListener('load',later,{once:true});
})();
