/* LIVE page: gold market open/closed status with countdown (New York time).
   Spot gold trades Sunday 18:00 to Friday 17:00 New York time, with a daily break 17:00-18:00. */
(function(){
  var fs=document.querySelector("[data-lv-fs]"), ch=document.getElementById("lv-chart");
  if(fs&&ch) fs.addEventListener("click",function(){ if(document.fullscreenElement) document.exitFullscreen(); else if(ch.requestFullscreen) ch.requestFullscreen(); else if(ch.webkitRequestFullscreen) ch.webkitRequestFullscreen(); else ch.classList.toggle("lv-max"); });
  var box=document.querySelector("[data-live-status]"); if(!box) return;
  var pill=box.querySelector(".lv-pill"), txt=box.querySelector(".lv-txt");
  var L={}; box.querySelectorAll("[data-lbl]").forEach(function(e){L[e.getAttribute("data-lbl")]=e.textContent;});
  function ny(d){ var p=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",weekday:"short",hour:"numeric",minute:"numeric",second:"numeric",hour12:false}).formatToParts(d), o={};
    p.forEach(function(x){o[x.type]=x.value}); return {wd:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(o.weekday),m:(+o.hour%24)*60+(+o.minute),s:+o.second}; }
  function isOpen(t){ if(t.wd===6) return false; if(t.wd===0) return t.m>=1080; if(t.wd===5) return t.m<1020; return t.m<1020||t.m>=1080; }
  function fmt(sec){ var d=Math.floor(sec/86400),h=Math.floor(sec%86400/3600),m=Math.floor(sec%3600/60); return (d?d+"d ":"")+(d||h?h+"h ":"")+m+"m"; }
  function tick(){
    var now=new Date(), t=ny(now), open=isOpen(t), s=0;
    // step forward a minute at a time until the state flips (at most one week)
    var base=t.m, wd=t.wd;
    for(var i=1;i<=10080;i++){ var mm=base+i, w=(wd+Math.floor(mm/1440))%7; if(isOpen({wd:w,m:mm%1440})!==open){ s=i*60-t.s; break; } }
    box.classList.toggle("open",open); box.classList.toggle("closed",!open);
    pill.textContent=open?L.open:L.closed;
    txt.textContent=(open?L.closes:L.opens)+" "+fmt(s);
  }
  tick(); setInterval(tick,15000);
})();
