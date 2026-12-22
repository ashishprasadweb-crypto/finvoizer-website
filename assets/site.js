(function(){
var m=document.getElementById("menu"),l=document.getElementById("links");
if(m&&l){m.onclick=function(){var o=l.classList.toggle("open");m.setAttribute("aria-expanded",o)};
l.onclick=function(e){if(e.target.tagName==="A"){l.classList.remove("open");m.setAttribute("aria-expanded","false")}}}
var hd=document.querySelector("header");
function onScroll(){hd.classList.toggle("scrolled",window.scrollY>4)}
window.addEventListener("scroll",onScroll,{passive:true});onScroll();
var rows=document.getElementById("rows"),q=document.getElementById("q"),f=document.getElementById("f"),none=document.getElementById("none");
if(!rows||!q||!f)return;
var ROWS=[["Northwind Supply","INV-2041","$4,820.00","Approved","t-a"],["Halcyon Logistics","INV-8873","$12,350.50","Pending","t-p"],["Brightline Office","INV-1190","$640.25","Exception","t-e"],["Alder & Co.","INV-5517","$2,975.00","Pending","t-p"],["Meridian Freight","INV-3302","$8,110.00","Approved","t-a"]];
function renderRows(){var s=q.value.toLowerCase(),st=f.value,n=0;rows.innerHTML="";
ROWS.forEach(function(r){if((st&&r[3]!==st)||(s&&(r[0]+r[1]).toLowerCase().indexOf(s)<0))return;n++;
var tr=document.createElement("tr");[r[0],r[2]].forEach(function(t){var td=document.createElement("td");td.textContent=t;tr.appendChild(td)});
var td=document.createElement("td"),sp=document.createElement("span");sp.className="tag "+r[4];sp.textContent=r[3];td.appendChild(sp);tr.appendChild(td);rows.appendChild(tr)});
none.hidden=n>0}
q.oninput=f.onchange=renderRows;renderRows();
})();
