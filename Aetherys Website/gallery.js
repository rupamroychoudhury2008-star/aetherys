"use strict";
const modal=document.querySelector("#lightbox"), pic=document.querySelector("#light-image"), title=document.querySelector("#light-title"), full=document.querySelector("#full-link");
document.querySelectorAll("button.plate").forEach(b=>b.addEventListener("click",()=>{
 const img=b.querySelector("img");title.textContent=b.dataset.name;pic.alt=img.alt;pic.src=b.dataset.full||img.getAttribute("src");full.href=pic.src;modal.showModal();
}));
modal.addEventListener("click",e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
