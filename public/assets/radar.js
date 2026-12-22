// News Impact Radar: shows the next high-impact US release (from rednews.json, official dates) with a countdown.
(function(){
  var box=document.querySelector('[data-ir-next]');if(!box)return;
  function lbl(k){var e=box.querySelector('[data-lbl="'+k+'"]');return e?e.textContent:k;}
  fetch('/assets/rednews.json').then(function(r){return r.json();}).then(function(j){
    var now=Date.now(),ev=null;
    for(var i=0;i<j.events.length;i++){var t=Date.parse(j.events[i].u);if(t>now-3600e3){ev=j.events[i];ev.t0=t;break;}}
    if(!ev)return;
    box.querySelector('[data-ir-t]').textContent=ev.t;
    var d=new Date(ev.t0);
    box.querySelector('[data-ir-w]').textContent=d.toLocaleString(document.documentElement.lang||undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    var cd=box.querySelector('[data-ir-cd]');
    function tick(){var s=Math.round((ev.t0-Date.now())/1000);
      if(s<=0){cd.textContent=lbl('now');return;}
      var dd=Math.floor(s/86400),hh=Math.floor(s%86400/3600),mm=Math.floor(s%3600/60);
      cd.textContent=lbl('in')+' '+(dd?dd+lbl('d')+' ':'')+hh+lbl('h')+' '+mm+lbl('m');}
    tick();setInterval(tick,30000);box.hidden=false;
  }).catch(function(){});
})();
