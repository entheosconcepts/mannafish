/* Adds a small "Show" button after every password box so the admin key can be seen while typing (Ken, 12 Dec). */
(function(){function add(i){if(i.dataset.sp)return;i.dataset.sp='1';var b=document.createElement('button');b.type='button';b.textContent='Show';b.style.cssText='margin:6px 0 0 8px;padding:6px 12px;font:inherit;font-size:.9rem;cursor:pointer;border-radius:8px';b.onclick=function(){var s=i.type==='password';i.type=s?'text':'password';b.textContent=s?'Hide':'Show'};i.insertAdjacentElement('afterend',b)}
function run(){[].forEach.call(document.querySelectorAll('input[type=password]'),add)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();setInterval(run,1500)})();
