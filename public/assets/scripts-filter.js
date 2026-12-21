// Scripts page filter: show cards whose data-tags contain the chosen group. Without JS every card stays visible.
(function(){
  var bar=document.querySelector(".sc-filter"),grid=document.getElementById("scgrid");
  if(!bar||!grid)return;
  var cards=grid.querySelectorAll(".sc"),empty=document.querySelector(".sc-empty");
  bar.addEventListener("click",function(e){
    var b=e.target.closest("button[data-f]");if(!b)return;
    var f=b.getAttribute("data-f"),shown=0;
    bar.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
    cards.forEach(function(c){var ok=f==="all"||(" "+c.getAttribute("data-tags")+" ").indexOf(" "+f+" ")>=0;c.hidden=!ok;if(ok)shown++;});
    if(empty)empty.hidden=shown>0;
  });
})();
