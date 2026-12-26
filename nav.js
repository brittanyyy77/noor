/* noor nav.js — bottom navigation + page switching */
var currentPage="chat";
function switchPage(p){
currentPage=p;
document.querySelectorAll(".page").forEach(function(el){el.classList.remove("on")});
var pg=document.getElementById("page-"+p);if(pg)pg.classList.add("on");
document.querySelectorAll(".nav-btn").forEach(function(el){el.classList.remove("on")});
var nb=document.querySelector(".nav-btn[data-page=\""+p+"\"]");if(nb)nb.classList.add("on");
var hdr=document.getElementById("chat-header");if(hdr)hdr.style.display=(p==="chat")?"flex":"none";
var bar=document.querySelector(".bar");if(bar)bar.style.display=(p==="chat")?"flex":"none";
var tb=document.getElementById("toolbar");if(tb&&p!=="chat"){tb.classList.remove("on")}
if(p==="chat"&&typeof chat!=="undefined")chat.scrollTop=chat.scrollHeight;
}
document.addEventListener("DOMContentLoaded",function(){
var nav=document.querySelector(".nav-bar");
if(nav)nav.addEventListener("click",function(e){
var b=e.target.closest(".nav-btn");if(!b)return;
switchPage(b.getAttribute("data-page"));
});
});
