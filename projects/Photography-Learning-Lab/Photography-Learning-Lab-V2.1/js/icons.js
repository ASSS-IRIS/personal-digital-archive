/* 图标系统：全部为内联 SVG 线性图标，禁止使用 emoji 与符号字符充当图标。
   只保留实际使用的图标；menu / close 由 core.js 注入顶栏，避免两套图标来源。 */
window.PLL = window.PLL || {};
(function(){
"use strict";
var S='fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
var P={
 home:'<path d="M4 11.4 12 4.2l8 7.2V19a1.6 1.6 0 0 1-1.6 1.6H15v-5.4H9v5.4H5.6A1.6 1.6 0 0 1 4 19z"/>',
 camera:'<path d="M3.6 9A2 2 0 0 1 5.6 7h2.1l1.4-2.1h5.8L16.3 7h2.1a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.6" r="3.4"/>',
 book:'<path d="M5 5.2A1.7 1.7 0 0 1 6.7 3.5H19v14.2H6.7A1.7 1.7 0 0 0 5 19.4z"/><path d="M5 19.4a1.7 1.7 0 0 0 1.7 1.7H19"/><path d="M9 8.4h6M9 11.6h4"/>',
 eye:'<path d="M2.6 12S6.2 5.8 12 5.8 21.4 12 21.4 12 17.8 18.2 12 18.2 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="3"/>',
 quiz:'<path d="M8 3.6h8A1.6 1.6 0 0 1 17.6 5.2v14A1.6 1.6 0 0 1 16 20.8H8a1.6 1.6 0 0 1-1.6-1.6v-14A1.6 1.6 0 0 1 8 3.6z"/><path d="M9.4 12.3l1.9 1.9 3.4-3.7"/><path d="M9.4 7.4h5.2"/>',
 image:'<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2.4"/><circle cx="8.6" cy="9.6" r="1.6"/><path d="M4.2 17.4 9.4 12.6l3.4 3.2 2.6-2.4 4.4 4"/>',
 info:'<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2"/><path d="M12 7.9v.2"/>',
 menu:'<path d="M4.5 7.5h15M4.5 12h15M4.5 16.5h15"/>',
 close:'<path d="M6.6 6.6l10.8 10.8M17.4 6.6 6.6 17.4"/>',
 check:'<path d="M5.2 12.6 9.6 17l9.2-9.6"/>',
 cross:'<path d="M6.8 6.8l10.4 10.4M17.2 6.8 6.8 17.2"/>',
 search:'<circle cx="10.8" cy="10.8" r="6.2"/><path d="M15.4 15.4 20 20"/><path d="M8.6 10.8h4.4M10.8 8.6v4.4"/>',
 grid:'<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="2.2"/><path d="M9.2 3.6v16.8M14.8 3.6v16.8M3.6 9.2h16.8M3.6 14.8h16.8"/>'
};
/* name → <svg class="ico">；size 由 CSS 的 font-size / width 控制 */
function icon(name,cls){
  var body=P[name]||P.info;
  return '<svg class="ico'+(cls?" "+cls:"")+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false" '+S+'>'+body+'</svg>';
}
PLL.icon=icon;
PLL.ICON_NAMES=Object.keys(P);
}());
