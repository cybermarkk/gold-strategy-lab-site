/* Dark (default) / light theme. Runs in <head> so the page never flashes the wrong theme. */
(function(){
  var d=document.documentElement,k="gsl-theme";
  try{ if(localStorage.getItem(k)==="light") d.setAttribute("data-theme","light"); }catch(e){}
  function sync(b){ var l=d.getAttribute("data-theme")==="light"; b.setAttribute("aria-pressed",l?"true":"false"); }
  document.addEventListener("DOMContentLoaded",function(){
    document.querySelectorAll(".theme-t").forEach(function(b){
      sync(b);
      b.addEventListener("click",function(){
        var l=d.getAttribute("data-theme")!=="light";
        if(l) d.setAttribute("data-theme","light"); else d.removeAttribute("data-theme");
        try{ localStorage.setItem(k,l?"light":"dark"); }catch(e){}
        sync(b);
      });
    });
  });
})();
