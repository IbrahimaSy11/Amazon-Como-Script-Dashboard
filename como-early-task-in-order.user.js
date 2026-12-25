// ==UserScript==
// @name         COMO - Early Task In Order With Timer & Batcher Dashboard
// @namespace    https://github.com/uny2-ops
// @version      23.9.304
// @description  Batcher dashboard with local reports, Run actions, task order, Time Left, and QR — the dashboard itself runs on COMO only; the highlight-text QR generator works on any site
// @author       Ibrahsyw
// @match        https://como-operations-dashboard-iad.iad.proxy.amazon.com/*
// @match        https://na.store-management.f3.amazon.dev/*
// @match        *://*/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        unsafeWindow
// @connect      drive.corp.amazon.com
// @connect      na.store-management.f3.amazon.dev
// ==/UserScript==

(function () {
  'use strict';

  /* Restored dashboard with local reports. v23.9.226: tab-switch lag
     fixes only — Names renders in idle chunks from a cached sorted list
     (no localStorage/history sync on a click), Fastest reuses cached
     merged rows and renders at most 100 rows, rapid tab clicks coalesce
     into one render, Fastest no longer pulls synchronously on a click,
     Packages fit work is throttled with a cheap unchanged-grid skip and
     dashboard-only polling pauses off-dashboard. No feature changes.
     Lag remains the top priority. */

  /* v23.9.241: the iframe guard used to sit here, before the COMO-origin
     gate below — so on a framed non-COMO page (the IHM associate-tools
     page loads inside a frame) the script exited before the QR-only path
     could register its listener, and highlighting did nothing. The guard
     now sits just after the gate: the QR-only path runs in frames on
     non-COMO origins, and only the full dashboard is frame-gated. */

  /* On an authentication route, do absolutely nothing: no hooks, polling,
     observers, UI, storage work or retries while Global Identity owns the page. */
  if (/\/(?:login|signin|sso|oauth|saml|auth)(?:[/.]|$)/i.test(location.pathname)) return;

  /* A second installation must not stack network hooks and observers. */
  /* v23.9.256 (R12): also check/set a version-independent
     data-cbt-runtime attribute, so a cross-version double install cannot
     stack network hooks and observers; the documentElement guard keeps
     the check safe if the document has no root element yet. */
  if (document.documentElement && (document.documentElement.hasAttribute('data-cbt-runtime') ||
      document.documentElement.hasAttribute('data-cbt-runtime-v2399BP'))) return;
  if (document.documentElement) {
    document.documentElement.setAttribute('data-cbt-runtime', '1');
    document.documentElement.setAttribute('data-cbt-runtime-v2399BP', '1');
    document.documentElement.setAttribute('data-cbt-version', '23.9.304');
  }

  /* v23.9.239: qrcode-generator (MIT, Kazuhiko Arase) moved up from
     the QR section below. It is self-contained, so moving it changes
     nothing on COMO — and the any-site QR-only path below needs it
     before the COMO gate returns. */
  var qrcode = (function(){
    var module = { exports: {} }, exports = module.exports, define;
    var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1})},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(o*r,n*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});
    return module.exports;
  })();

  /* v23.9.239: BEGIN ANY-SITE QR-ONLY PATH ——————
     The user wants the highlight-text QR generator INSIDE this
     script, working on any website. The dashboard itself only
     runs on the two COMO origins (see the gate below). On any
     other site this block is ALL that runs: one selection
     listener, and the QR encoder only after a selection is made.
     No polling, no observers, no fetch, no storage — the same
     approach as the standalone any-site script, which is NOT
     shipped separately. Tampermonkey still parses this whole
     file on every page; the runtime work here is only the one
     listener below. */
  /* v23.9.244: the QR popup no longer carries the branding line, so
     these constants are gone. The dashboard branding (CBT_BRAND_*) is
     untouched. */

  var QA_QR_CSS =
    '#qa-qr-overlay {' +
      'position: fixed; inset: 0; z-index: 2147483646;' +
      'background: transparent !important;' +
      'display: flex; align-items: flex-end; justify-content: flex-end;' +
      'padding: 16px; box-sizing: border-box;' +
      'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;' +
      'pointer-events: none;' +
    '}' +
    '#qa-qr-overlay[data-qa-pos="bottom-left"] { align-items: flex-end; justify-content: flex-start; }' +
    '#qa-qr-overlay[data-qa-pos="bottom-center"] { align-items: flex-end; justify-content: center; }' +
    '#qa-qr-overlay[data-qa-pos="bottom-right"] { align-items: flex-end; justify-content: flex-end; }' +
    '#qa-qr-card {' +
      'pointer-events: auto; background: #ffffff !important;' +
      'border: 1px solid #d8e0e8; border-radius: 10px; width: 340px;' +
      'box-sizing: border-box; max-width: calc(100vw - 20px);' +
      'box-shadow: 0 8px 24px rgba(13,27,42,0.18), 0 2px 7px rgba(13,27,42,0.10);' +
      'overflow: hidden; animation: qaQrCornerIn .12s ease-out;' +
      'color: #0d1b2a; text-align: left;' +
    '}' +
    '@keyframes qaQrCornerIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }' +
    '#qa-qr-head {' +
      'position: relative; display: flex; align-items: center; justify-content: space-between;' +
      'min-height: 28px; padding: 7px 11px; background: #f7f9fb;' +
      'border-bottom: 1px solid #e1e7ee; cursor: default;' +
      'user-select: none; -webkit-user-select: none;' +
    '}' +
    '#qa-qr-title {' +
      'position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);' +
      'font-size: 15px; font-weight: 800; color: #0d1b2a;' +
      'letter-spacing: .045em; text-transform: uppercase; white-space: nowrap; pointer-events: none;' +
    '}' +
    '#qa-qr-left, #qa-qr-right {' +
      'cursor: pointer; border: none; background: transparent; color: #66788a;' +
      'width: 28px; height: 28px; border-radius: 6px;' +
      'display: inline-flex; align-items: center; justify-content: center;' +
      'padding: 0; line-height: 1; font-size: 18px; font-weight: 900;' +
      'transition: color .12s, background .12s, opacity .12s;' +
    '}' +
    '#qa-qr-left:hover:not(:disabled), #qa-qr-right:hover:not(:disabled) {' +
      'color: #2979ff; background: rgba(41,121,255,.08);' +
    '}' +
    '#qa-qr-left:disabled, #qa-qr-right:disabled { cursor: default; opacity: .28; }' +
    '#qa-qr-head-left, #qa-qr-head-right { display: flex; align-items: center; z-index: 1; }' +
    '#qa-qr-canvas-wrap { display: flex; align-items: center; justify-content: center; padding: 14px 14px 9px; background: #ffffff; }' +
    '#qa-qr-svg { width: 260px; height: 260px; border-radius: 5px; display: block; background: #ffffff; overflow: hidden; }' +
    '#qa-qr-svg svg { display: block; width: 100%; height: 100%; background: #ffffff; shape-rendering: crispEdges; }' +
    '#qa-qr-err { display: none; color: #d93025; font-size: 12px; font-weight: 700; text-align: center; padding: 0 10px 5px; }' +
    '#qa-qr-input {' +
      'display: block; width: calc(100% - 24px); box-sizing: border-box;' +
      'margin: 0 12px 14px; padding: 9px 12px; min-height: 44px;' +
      'border: 1px solid #d8e0e8; border-radius: 7px;' +
      'font-size: 20px; font-weight: 700; letter-spacing: .01em;' +
      'font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: #152536;' +
      'background: #ffffff; outline: none; text-align: center;' +
      'transition: border-color .12s, box-shadow .12s;' +
    '}' +
    '#qa-qr-input:focus { border-color: #2979ff; box-shadow: 0 0 0 2px rgba(41,121,255,.12); }';

  /* ---------- Popup state ---------- */
  var _qaOverlay = null;
  var _qaLastText = '';
  var _qaClosedText = '', _qaClosedAt = 0; /* v23.9.243: see _qrClosedText */
  var _qaClosedPressSeq = 0; /* v23.9.255: _cbtQrPressSeq at the last close */
  var _qaSelectionRoot = null; /* v23.9.243: see _qrSelectionRoot */
  var _qaOutsideHandler = null;
  var _qaBlurHandler = null; /* v23.9.256 (R8): window blur handler, removed in qaTeardown */
  /* v23.9.254: dismissal is outside-click only (no auto-close, no
     Escape). An outside mousedown only ARMS the dismissal — see
     qaOutsideIsEcho / the armed-press watch in qaOpen. */
  var _qaOutsidePress = null; /* {x, y, at} once an outside press arms */
  var _qaOutsideMoveHandler = null, _qaOutsideUpHandler = null,
      _qaOutsideCancelHandler = null;
  var _qaOpenedAt = 0; /* Date.now() of the last open (echo guard) */
  var _qaRenderRAF = 0, _qaLastRenderedText = null; /* v23.9.256 (L11): rAF throttle + last rendered text */
  var _qaOpenedPointerType = 'mouse'; /* pointerType that opened it */
  var _qaPos = 'bottom-center'; /* in-memory only; nothing is persisted */
  var QA_POSITIONS = ['bottom-left', 'bottom-center', 'bottom-right'];

  function qaCleanText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  /* True when the node lives inside our own popup (the card, its input,
     its brand link). Selections there must never trigger a new popup. */
  function qaInPopup(node) {
    if (!node) return false;
    if (node.nodeType === 3) node = node.parentNode;
    while (node) {
      if (node.nodeType === 1) {
        if (node.id === 'qa-qr-overlay') return true;
        var id = node.id || '';
        if (id.indexOf('qa-qr-') === 0) return true;
      }
      node = node.parentNode;
    }
    return false;
  }

  /* True when the node lives inside an editable field. Selections made
     while typing in inputs, textareas or contenteditable areas are ignored. */
  function qaInEditable(node) {
    if (!node) return false;
    if (node.nodeType === 3) node = node.parentNode;
    while (node) {
      if (node.nodeType === 1) {
        var tag = String(node.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
        if (node.isContentEditable) return true;
      }
      node = node.parentNode;
    }
    return false;
  }

  function qaSelectionFromObject(sel) {
    if (!sel || sel.isCollapsed || !sel.rangeCount) return '';
    var text = qaCleanText(sel.toString());
    if (!text) return '';
    try {
      if (qaInPopup(sel.anchorNode) || qaInPopup(sel.focusNode)) return '';
      if (qaInEditable(sel.anchorNode) || qaInEditable(sel.focusNode)) return '';
      var common = sel.getRangeAt(0).commonAncestorContainer;
      if (qaInPopup(common) || qaInEditable(common)) return '';
    } catch (e) {}
    return text;
  }

  function qaSelectionText(event) {
    /* Typing selections: ignore selections that start in an editable field. */
    var target = event && event.target ? event.target : null;
    if (target && qaInEditable(target)) return '';

    var candidates = [];
    function addSelection(sel) {
      if (!sel) return;
      if (candidates.indexOf(sel) === -1) candidates.push(sel);
    }

    try { addSelection(window.getSelection()); } catch (e0) {}
    try { addSelection(document.getSelection()); } catch (e1) {}

    /* If the highlight lives in an open shadow root, use that root's
       selection API when the browser exposes it. */
    try {
      var path = event && typeof event.composedPath === 'function'
        ? event.composedPath()
        : [];
      for (var i = 0; i < path.length; i++) {
        var node = path[i];
        if (!node) continue;
        var root = null;
        try {
          if (node.nodeType === 11) root = node;
          else if (node.getRootNode) root = node.getRootNode();
        } catch (e2) {}
        if (root && typeof root.getSelection === 'function') {
          try { addSelection(root.getSelection()); } catch (e3) {}
        }
      }
    } catch (e4) {}

    /* v23.9.243: closed shadow roots are UNSUPPORTED — the v241 fallback
       that used to live here was dead code (the event target is retargeted
       to the shadow host, so target.getRootNode() returns the document,
       nodeType 9, never the shadow root). No document-level API can read a
       selection inside a closed shadow root, so text highlighted there
       simply does not produce a QR. Open roots keep working via the
       composedPath walk above. */

    var best = '';
    for (var j = 0; j < candidates.length; j++) {
      var value = qaSelectionFromObject(candidates[j]);
      if (value && value.length > best.length) best = value;
    }
    return best;
  }

  /* ---------- QR rendering (same single-SVG-path approach as COMO:
     one path is far cheaper than hundreds of DOM nodes, and does not
     depend on Canvas APIs that some privacy extensions restrict) ---------- */
  function qaRender(text) {
    var host = document.getElementById('qa-qr-svg');
    var err = document.getElementById('qa-qr-err');
    if (!host) return;

    text = String(text || '');
    /* v23.9.256 (L11): same text as the last render — skip the re-encode. */
    if (text === _qaLastRenderedText) return;
    if (!text.trim()) {
      host.innerHTML = '';
      if (err) err.style.display = 'none';
      _qaLastRenderedText = text;
      return;
    }

    try {
      var qr = qrcode(0, 'M');
      qr.addData(text);
      qr.make();

      var n = qr.getModuleCount();
      var quiet = 4;
      var size = n + quiet * 2;
      var path = '';
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (!qr.isDark(r, c)) continue;
          path += 'M' + (c + quiet) + ' ' + (r + quiet) + 'h1v1h-1z';
        }
      }

      host.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" ' +
             'viewBox="0 0 ' + size + ' ' + size + '" ' +
             'preserveAspectRatio="xMidYMid meet" ' +
             'role="img" aria-label="Generated QR code">' +
          '<rect width="' + size + '" height="' + size + '" fill="#ffffff"/>' +
          '<path d="' + path + '" fill="#000000"/>' +
        '</svg>';

      if (err) {
        err.textContent = '';
        err.style.display = 'none';
      }
      _qaLastRenderedText = text;
    } catch (e) {
      host.innerHTML = '';
      if (err) {
        err.textContent = 'Could not generate QR code';
        err.style.display = 'block';
      }
      _qaLastRenderedText = null;
    }
  }

  /* v23.9.256 (L11): mirror the COMO rAF throttle (qrScheduleRender) —
     one render per frame while typing, not one QR encode per keystroke. */
  function qaScheduleRender(text) {
    if (_qaRenderRAF) {
      try { cancelAnimationFrame(_qaRenderRAF); } catch(e) {}
    }
    var raf = (typeof requestAnimationFrame === 'function')
      ? requestAnimationFrame
      : function(cb){ return setTimeout(cb, 16); };

    _qaRenderRAF = raf(function(){
      _qaRenderRAF = 0;
      qaRender(text);
    });
  }

  function qaRefreshArrowState() {
    if (!_qaOverlay) return;
    var leftBtn = _qaOverlay.querySelector('#qa-qr-left');
    var rightBtn = _qaOverlay.querySelector('#qa-qr-right');
    if (!leftBtn || !rightBtn) return;
    var idx = QA_POSITIONS.indexOf(_qaPos);
    if (idx < 0) idx = 2;
    leftBtn.disabled = idx === 0;
    rightBtn.disabled = idx === QA_POSITIONS.length - 1;
  }

  function qaApplyPosition() {
    if (!_qaOverlay) return;
    _qaOverlay.setAttribute('data-qa-pos', _qaPos);
    qaRefreshArrowState();
  }

  function qaMoveHorizontal(direction) {
    var idx = QA_POSITIONS.indexOf(_qaPos);
    if (idx < 0) idx = 2;
    var next = Math.max(0, Math.min(QA_POSITIONS.length - 1, idx + (direction < 0 ? -1 : 1)));
    if (next === idx) return;
    _qaPos = QA_POSITIONS[next];
    qaApplyPosition();
  }

  /* v23.9.254: remove the armed-press watch (move/up/cancel listeners)
     and forget the press. Idempotent — safe to call from qaTeardown,
     from the mouseup handler itself, and from a press inside the card. */
  function qaClearOutsideWatch() {
    if (_qaOutsideMoveHandler) {
      try { document.removeEventListener('mousemove', _qaOutsideMoveHandler, true); } catch(e) {}
      _qaOutsideMoveHandler = null;
    }
    if (_qaOutsideUpHandler) {
      try { document.removeEventListener('mouseup', _qaOutsideUpHandler, true); } catch(e) {}
      _qaOutsideUpHandler = null;
    }
    if (_qaOutsideCancelHandler) {
      try { document.removeEventListener('pointercancel', _qaOutsideCancelHandler, true); } catch(e) {}
      _qaOutsideCancelHandler = null;
    }
    _qaOutsidePress = null;
  }

  /* v23.9.254: is this mousedown the compatibility echo of the touch/pen
     gesture that just opened the popup? Chrome dispatches a synthetic
     mousedown after the pointerup of a touch drag-select (and pen
     drag-selects dispatch one too, with no firesTouch signal to tell it
     apart — hence the timing-only pen branch). A real mouse press is
     never an echo; a real touch/pen tap more than 500 ms after the open
     still dismisses. */
  function qaOutsideIsEcho(e) {
    if (!_qaOverlay || !_qaOpenedAt) return false;
    if (Date.now() - _qaOpenedAt >= QR_OPEN_ECHO_MS) return false;
    if (_qaOpenedPointerType === 'touch') {
      try { return !!(e && e.sourceCapabilities && e.sourceCapabilities.firesTouch); } catch(e2) { return false; }
    }
    if (_qaOpenedPointerType === 'pen') return true;
    return false;
  }

  function qaTeardown() {
    qaClearOutsideWatch();
    /* v23.9.256 (R8): the blur listener is registered with the outside
       handler in qaOpen and removed here, so it cannot accumulate. */
    if (_qaBlurHandler) { try { window.removeEventListener('blur', _qaBlurHandler, true); } catch(eB) {} _qaBlurHandler = null; }
    if (_qaRenderRAF) { try { cancelAnimationFrame(_qaRenderRAF); } catch(eR) {} _qaRenderRAF = 0; }
    _qaLastRenderedText = null;
    if (_qaOutsideHandler) {
      try { document.removeEventListener('mousedown', _qaOutsideHandler, true); } catch (e1) {}
      _qaOutsideHandler = null;
    }
    if (_qaOverlay && _qaOverlay.parentNode) _qaOverlay.parentNode.removeChild(_qaOverlay);
    _qaOverlay = null;
    _qaLastText = '';
  }

  function qaClose() {
    var _closedText = _qaLastText;
    qaTeardown();
    _qaClosedText = _closedText; _qaClosedAt = Date.now();
    _qaClosedPressSeq = _cbtQrPressSeq;
    /* The page text stays highlighted behind the popup. Left alone, the
       mouseup that follows the close would read that same selection and
       reopen the popup on its own. Dropping the selection means closed
       stays closed until a NEW highlight is made. */
    try {
      var s = window.getSelection();
      if (s && s.removeAllRanges) s.removeAllRanges();
    } catch (e) {}
    /* v23.9.243: also clear a selection held inside an open shadow root
       (recorded when the popup opened) — see qrClose. */
    try {
      if (_qaSelectionRoot && typeof _qaSelectionRoot.getSelection === 'function') {
        var rs = _qaSelectionRoot.getSelection();
        if (rs && rs.removeAllRanges) rs.removeAllRanges();
      }
    } catch (e2) {}
    _qaSelectionRoot = null;
  }

  function qaOpen(text) {
    text = String(text || '').trim();
    if (!text) return;
    /* v23.9.254: a fresh open (or re-highlight of the same text) starts
       a new echo window — the opening gesture's own compatibility
       mousedown must not dismiss what it just opened. */
    _qaOpenedAt = Date.now();

    /* Same text + already open = no DOM rebuild. But the user may have
       edited the input since opening — reset the field to the selected
       text and re-render so the popup matches the selection again
       instead of leaving a stale edit on screen. */
    if (_qaOverlay && _qaOverlay.isConnected && _qaLastText === text) {
      var _sameInput = _qaOverlay.querySelector('#qa-qr-input');
      if (_sameInput) _sameInput.value = text;
      qaRender(text);
      return;
    }

    qaTeardown();
    _qaLastText = text;

    _qaOverlay = document.createElement('div');
    _qaOverlay.id = 'qa-qr-overlay';
    _qaOverlay.innerHTML =
      '<div id="qa-qr-card" role="dialog" aria-label="QR Code">' +
        '<div id="qa-qr-head">' +
          '<span id="qa-qr-head-left">' +
            '<button id="qa-qr-left" type="button" title="Move QR left" aria-label="Move QR left">\u2190</button>' +
          '</span>' +
          '<span id="qa-qr-title">QR Code</span>' +
          '<span id="qa-qr-head-right">' +
            '<button id="qa-qr-right" type="button" title="Move QR right" aria-label="Move QR right">\u2192</button>' +
          '</span>' +
        '</div>' +
        '<div id="qa-qr-canvas-wrap"><div id="qa-qr-svg" aria-live="polite"></div></div>' +
        '<div id="qa-qr-err"></div>' +
        '<input id="qa-qr-input" type="text" spellcheck="false" autocomplete="off" aria-label="QR value" placeholder="Text to encode..."/>' +
      '</div>';

    document.body.appendChild(_qaOverlay);
    qaApplyPosition();

    var card = _qaOverlay.querySelector('#qa-qr-card');
    var input = _qaOverlay.querySelector('#qa-qr-input');
    /* v23.9.256 (R11): a null input used to be dereferenced before the
       outside-dismiss handler was registered, leaving an orphaned popup
       with no dismiss path. Tear down instead. */
    if (!input) { qaTeardown(); return; }
    input.value = text;

    var leftBtn = _qaOverlay.querySelector('#qa-qr-left');
    var rightBtn = _qaOverlay.querySelector('#qa-qr-right');

    if (leftBtn) {
      leftBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        qaMoveHorizontal(-1);
      });
    }
    if (rightBtn) {
      rightBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        qaMoveHorizontal(1);
      });
    }
    /* The text field is editable and the QR redraws live as you type. */
    input.addEventListener('input', function () {
      qaScheduleRender(input.value);
    });

    /* v23.9.254: dismissal is by outside CLICK only — no auto-close, no
       Escape. A mousedown outside only ARMS the dismissal; the popup
       closes on the mouseup, and only if the press did not move. A press
       that moves more than QR_OUTSIDE_DRAG_PX is a (re)highlight drag,
       not a click: the dismissal is cancelled and the drag's mouseup
       reopens/refreshes through the normal selection queue — so a fast
       highlight that is immediately re-dragged to fix it can no longer
       make the popup vanish. The closing mouseup is the same event the
       queue reads, and qaClose() drops the page selection, so it cannot
       reopen the popup. Clicks inside the card never arm anything. */
    _qaOutsideHandler = function (e) {
      if (!_qaOverlay || !card || card.contains(e.target)) { qaClearOutsideWatch(); return; }
      if (qaOutsideIsEcho(e)) return;
      if (_qaOutsidePress) qaClearOutsideWatch();
      var _qx = (e && isFinite(e.clientX)) ? e.clientX : 0;
      var _qy = (e && isFinite(e.clientY)) ? e.clientY : 0;
      _qaOutsidePress = { x: _qx, y: _qy, at: Date.now() };
      _qaOutsideMoveHandler = function (ev) {
        if (!_qaOutsidePress) return;
        var _mx = (ev && isFinite(ev.clientX)) ? ev.clientX : _qx;
        var _my = (ev && isFinite(ev.clientY)) ? ev.clientY : _qy;
        if (Math.abs(_mx - _qaOutsidePress.x) > QR_OUTSIDE_DRAG_PX ||
            Math.abs(_my - _qaOutsidePress.y) > QR_OUTSIDE_DRAG_PX) {
          qaClearOutsideWatch();
        }
      };
      _qaOutsideUpHandler = function () {
        var _press = _qaOutsidePress;
        qaClearOutsideWatch();
        if (!_press || !_qaOverlay) return;
        if (Date.now() - _press.at > 10000) return;
        qaClose();
      };
      _qaOutsideCancelHandler = function () { qaClearOutsideWatch(); };
      document.addEventListener('mousemove', _qaOutsideMoveHandler, true);
      document.addEventListener('mouseup', _qaOutsideUpHandler, true);
      document.addEventListener('pointercancel', _qaOutsideCancelHandler, true);
    };
    document.addEventListener('mousedown', _qaOutsideHandler, true);

    /* v23.9.256 (R8): a window blur while a press is armed means its
       mouseup may never arrive (alt-tab / window switch) — clear the
       armed watch instead of leaving it armed. The 10 s stale rule for
       the press itself is unchanged. */
    _qaBlurHandler = function(){ if (_qaOutsidePress) qaClearOutsideWatch(); };
    try { window.addEventListener('blur', _qaBlurHandler, true); } catch(eBlurReg) { _qaBlurHandler = null; } /* v23.9.256 (R8): registration is guarded like every other listener here — a host without window.addEventListener must not break the popup */

    qaRender(text);
  }

  function cbtShadowSelectionRoot(event) {
    /* The selection may live in an OPEN shadow root (COMO uses web
       components). composedPath() includes the root node for open roots;
       remember it so qrClose/qaClose can clear that selection too — a
       window-only clear leaves it highlighted and the next mouseup
       reopens the popup. Closed roots are not in the path (retargeted)
       and cannot be reached from outside: unsupported, see R6. */
    try {
      var path = event && typeof event.composedPath === 'function' ? event.composedPath() : [];
      for (var i = 0; i < path.length; i++) {
        var node = path[i];
        if (node && node.nodeType === 11 && typeof node.getSelection === 'function') {
          var rs = node.getSelection();
          if (rs && !rs.isCollapsed) return node;
        }
      }
    } catch(e) {}
    return null;
  }

  function qaOpenCurrentSelection(event) {
    var selected = qaSelectionText(event);
    if (!selected) return;
    /* v23.9.255: the popup was just closed on this same text — but only
       the closing click's own trailing read must not reopen it. A fresh
       press after the close (a new double-click, a new drag) is a
       deliberate re-highlight, so it opens again: the suppression only
       applies while no press has happened since the close
       (_qaClosedPressSeq === _cbtQrPressSeq). Different text, or a
       re-highlight after 1.5 s, still opens as before. */
    if (selected === _qaClosedText && Date.now() - _qaClosedAt < 1500 &&
        _qaClosedPressSeq === _cbtQrPressSeq) return;
    _qaSelectionRoot = cbtShadowSelectionRoot(event);
    _qaOpenedPointerType = (event && event.pointerType) || 'mouse';
    qaOpen(selected);
  }

  /* v23.9.253: is there a non-collapsed window selection? Plain
     clicks have none, so the QR queue functions can skip snapshotting
     composedPath() (a full ancestor-chain allocation per mouseup) and
     scheduling the rAF when there is nothing to open. The window
     selection covers document text and selections inside open shadow
     roots; closed roots are unsupported (v243) and selections inside
     inputs/textareas live outside window.getSelection() — the COMO queue
     checks qrControlSelection separately for those. */
  function cbtHasWindowSelection() {
    try {
      var _ws = window.getSelection();
      if (_ws && !_ws.isCollapsed) return true;
    } catch(eSelW) {}
    return false;
  }

  /* v23.9.254: shared by BOTH QR popups (COMO + any-site) — the outside
     click that dismisses a popup. A mousedown outside only ARMS the
     dismissal; it fires on the mouseup only if the press did not move
     (a press that moves is a (re)highlight drag, not a click). */
  var QR_OUTSIDE_DRAG_PX = 5;
  /* v23.9.254: touch/pen drag-selects dispatch a compatibility mousedown
     after the pointerup that opened the popup. A mousedown inside this
     window after a touch/pen open is that echo, not a click outside. */
  var QR_OPEN_ECHO_MS = 500;

  /* v23.9.255: sequence number of the last mouse/pointer press anywhere
     on the page, shared by BOTH QR popups. The v243 closed-text
     suppression (same text within 1.5 s of a close) cannot tell the
     closing click's own trailing read from a deliberate re-highlight of
     the same text (e.g. double-clicking the same word again) — but a
     press AFTER the close can: the closing click's press happened
     BEFORE the close, a fresh double-click's (or drag's) press happens
     after it. The close functions record the sequence at close time;
     the open functions only suppress while it has NOT advanced since
     the close. One permanent capture listener on 'pointerdown' only:
     every real press (mouse, touch, pen) produces exactly one
     pointerdown, and listening on 'mousedown' too would double-count
     and would sit ahead of the outside-dismiss handler in the document
     mousedown list. Started once, guarded — from cbtInitQrOnly's
     setup() on the non-COMO path and from the COMO QR section on the
     COMO path, i.e. AFTER the COMO gate and the v241 frame guard, so a
     framed COMO page still registers no listeners at all (the v241
     framed-COMO test asserts exactly that). It counts presses only —
     no polling, no observer, no timer. On a browser with no
     PointerEvent, pointerdown never fires and the counter never
     advances, so the suppression behaves exactly as in v254 (safe
     fallback). */
  var _cbtQrPressSeq = 0;
  var _cbtQrPressSeqStarted = false;
  function cbtQrNotePress() { _cbtQrPressSeq++; }
  function cbtQrStartPressSeq() {
    if (_cbtQrPressSeqStarted) return;
    /* v23.9.256 (R7): the "started" flag used to be set BEFORE the listener
       was registered, so a throwing addEventListener left the counter
       permanently "started" but never counting. Set it only after the
       registration succeeds. */
    try {
      document.addEventListener('pointerdown', cbtQrNotePress, true);
      _cbtQrPressSeqStarted = true;
    } catch (e) {}
  }

  function qaQueueSelectionOpen(event) {
    if (event && qaInPopup(event.target)) return;
    /* v23.9.253: the any-site path ignores editable targets anyway
       (qaSelectionText returns '' for them), so a window-only gate is
       equivalent to current behaviour. */
    if (!cbtHasWindowSelection()) return;

    /* Capture the useful event fields before the browser/event object is
       recycled. composedPath() is captured now for shadow-root support. */
    var snapshot = {
      target: event ? event.target : null,
      pointerType: event ? event.pointerType : undefined,
      path: []
    };
    try {
      if (event && typeof event.composedPath === 'function') {
        snapshot.path = event.composedPath();
      }
    } catch (e) {}
    snapshot.composedPath = function () { return snapshot.path || []; };

    /* Selection finalization happens after pointer/mouse up. One animation
       frame is enough — no repeated checking, no timer, no polling. */
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(function () {
        if (snapshot.target && snapshot.target.isConnected === false) return;
        qaOpenCurrentSelection(snapshot);
      });
    } else {
      qaOpenCurrentSelection(snapshot);
    }
  }

  /* QR-only setup: inject the scoped popup CSS and register the
     single selection listener. Deferred to DOMContentLoaded when
     the script runs at document-start and the DOM is not ready. */
  function cbtInitQrOnly() {
    function setup() {
      try {
        var style = document.createElement('style');
        style.id = 'qa-qr-style';
        style.textContent = QA_QR_CSS;
        (document.head || document.documentElement).appendChild(style);
      } catch (eQaStyle) {}
      /* v23.9.255: start the shared press sequence with the QR-only
         path (non-COMO origins, frames included). */
      cbtQrStartPressSeq();
      if (typeof PointerEvent !== 'undefined') {
        document.addEventListener('pointerup', qaQueueSelectionOpen, true);
      } else {
        document.addEventListener('mouseup', qaQueueSelectionOpen, true);
      }
      document.addEventListener('keyup', function (e) {
        if (!e || !e.shiftKey) return;
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' &&
            e.key !== 'ArrowUp' && e.key !== 'ArrowDown' &&
            e.key !== 'Home' && e.key !== 'End') return;
        qaQueueSelectionOpen(e);
      });
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setup);
    } else {
      setup();
    }
  }

  /* v23.9.239: END ANY-SITE QR-ONLY PATH —————— */

  /* One boolean, checked once: is this one of the two COMO origins
     this dashboard is built for? isComoSite() / isOutboundSite()
     are hoisted function declarations, so they are callable here.
     On any other site, run ONLY the QR path above and return before
     ANY dashboard code executes — no panel, no observers, no
     polling, no fetch/XHR hooks, no storage, no Firebase, no
     branding self-heal observer. On COMO origins the gate is false
     and the file runs exactly as v23.9.238. v23.9.241: the gate is
     evaluated before the iframe guard below, so the QR path also runs
     when a non-COMO page (e.g. the IHM associate-tools page) loads
     inside a frame. */
  var _cbtIsComoOrigin = false;
  try { _cbtIsComoOrigin = isComoSite() || isOutboundSite(); } catch (eComoGate) { _cbtIsComoOrigin = false; }
  if (!_cbtIsComoOrigin) { try { cbtInitQrOnly(); } catch (eQrOnly) {} return; }

  /* v23.9.241: the iframe guard moved here from the top of the IIFE.
     Only the full dashboard is frame-gated now: on COMO origins an
     iframe must still exit before any dashboard code runs — COMO and
     the Run checker can create same-origin frames, and a second runtime
     there would stack authenticated polling, observers, timers and
     network hooks. The iframe's native Amazon page still loads normally
     and remains readable by its parent. On non-COMO origins the gate
     above already returned after starting the QR-only path, so the
     highlight-text QR works inside frames there too. */
  if (window.top !== window.self) return;


  var _cbtAuthCache = {route: '', until: 0, value: false};
  var _cbtAuthSuspendedUntil = 0;
  var _cbtLastNativeJsonAt = 0;
  var CBT_AUTH_SUSPEND_MS = 15 * 60000;
  function cbtAuthCircuitOpen() { return Date.now() < _cbtAuthSuspendedUntil; }
  function cbtAuthLikeUrl(value) {
    try {
      var u = new URL(String(value || ''), location.href);
      return u.origin !== location.origin || /\/(?:login|signin|sso|oauth|saml|auth)(?:[/.]|$)/i.test(u.pathname) ||
        /(?:midway|identity|federat|authportal)/i.test(u.hostname);
    } catch(e) { return true; }
  }
  function cbtSuspendForAuth() {
    _cbtAuthSuspendedUntil = Math.max(_cbtAuthSuspendedUntil, Date.now() + CBT_AUTH_SUSPEND_MS);
    _cbtLastNativeJsonAt = 0;
    try { _cbtPassiveQueue.length = 0; } catch(e) {}
    try { _p1hQueue.length = 0; _p1hQueued.clear(); } catch(e2) {}
    try { _afaMissingMenuCheckSeq++; } catch(e3) {}
    try { document.querySelectorAll('.cbt-missing-probe-frame').forEach(function(frame){ frame.remove(); }); } catch(e4) {}
  }
  function cbtNativeSessionRecent(maxAge) {
    return !cbtAuthCircuitOpen() && _cbtLastNativeJsonAt > 0 &&
      Date.now() - _cbtLastNativeJsonAt < (maxAge || 60000);
  }
  function cbtAuthPage() {
    var route = location.href;
    if (_cbtAuthCache.route === route && Date.now() < _cbtAuthCache.until) return _cbtAuthCache.value;
    var value = /\/(?:login|signin|sso|oauth|saml|auth)(?:[/.]|$)/i.test(location.pathname) ||
      !!document.querySelector('input[type="password"]') ||
      !!(document.body && /Login with Global Identity|Invalid login\. Please try again/i.test(document.body.textContent || ''));
    _cbtAuthCache = {route: route, until: Date.now() + 1500, value: value};
    return value;
  }

  function cbtApplicationReady() {
    if (cbtAuthCircuitOpen() || cbtAuthPage()) return false;
    return isOutboundSite() || (isComoSite() && /\/store\/[^/]+(?:\/|$)/i.test(location.pathname));
  }

  var STORE_ID  = (window.location.href.split('store/')[1] || '').split('/')[0];
  var COMO_BASE = 'https://como-operations-dashboard-iad.iad.proxy.amazon.com';

  var style = document.createElement('style');
  style.textContent = `
    /* ═══════════════════════════════════════════════════
       COMO DASHBOARD — Unified Design System v21.7
       Palette: Navy chrome · White body · Blue accent
       Data: tabular-nums mono for all rates/times
    ═══════════════════════════════════════════════════ */

    /* ── Design tokens ── */
    :root {
      --cb-navy:      #0d1b2a;
      --cb-navy2:     #162236;
      --cb-navy3:     #1e2f45;
      --cb-blue:      #2979ff;
      --cb-blue-dim:  #1a56cc;
      --cb-green:     #00c853;
      --cb-amber:     #ffab00;
      --cb-red:       #ff3d3d;
      --cb-text:      #1a2332;
      --cb-text2:     #4a5568;
      --cb-text3:     #8896a8;
      --cb-border:    #e2e8f0;
      --cb-row-alt:   #f7fafd;
      --cb-surface:   #ffffff;
      --cb-radius:    10px;
      --cb-mono:      "SF Mono", "Fira Code", "Consolas", monospace;
      --cb-sans:      -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
    }

    /* ── Time Left column (task sorting) — ORIGINAL, untouched ── */
    .etf-timeleft {
      font-size: inherit; font-weight: 600;
      font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
      background: none !important; border: none !important;
      padding: 0 !important; border-radius: 0 !important; white-space: nowrap;
    }
    .etf-timeleft.overdue  { color: #f85149; font-weight: 700; }
    .etf-timeleft.critical { color: #e3b341; }
    .etf-timeleft.ok       { color: #3fb950; }
    .etf-col-header {
      font-size: inherit; font-weight: 400; color: #333;
      font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
      white-space: nowrap; text-align: center; width: 100%;
      display: flex; align-items: center; justify-content: center;
    }
    .etf-col-title-wrap { position: relative; display: inline-block; }
    .etf-col-icon {
      position: absolute; right: calc(100% + 0.22em); top: 50%;
      transform: translateY(-50%); line-height: 1;
    }
    .etf-col-cell { display: flex; align-items: center; justify-content: center; text-align: center; }

    /* ══════════════════════════════════════
       BATCHER TIMER PANEL — main board
    ══════════════════════════════════════ */
    #cbt-panel {
      width: 100%; box-sizing: border-box; max-width: 100%; min-width: 0;
      background: var(--cb-surface);
      border: 1px solid var(--cb-border);
      border-radius: var(--cb-radius);
      box-shadow: 0 4px 20px rgba(13,27,42,0.10), 0 1px 4px rgba(13,27,42,0.06);
      font-family: var(--cb-sans); color: var(--cb-text);
      margin-bottom: 16px; overflow: hidden;
    }
    #cbt-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 18px;
      background: #f0f4f8;
      border-bottom: 1px solid var(--cb-border);
    }
    #cbt-title {
      font-weight: 800; font-size: 16px; color: var(--cb-navy);
      letter-spacing: 0.04em; text-transform: uppercase;
      display: flex; align-items: center; gap: 8px;
      white-space: nowrap;
      flex-wrap: nowrap;
      flex-shrink: 0;
    }
    #cbt-title::before {
      content: ''; display: inline-block; width: 3px; height: 18px;
      background: var(--cb-blue); border-radius: 2px;
    }
    /* v23.9.237: branding — "DASHBOARD MADE BY IBRAHSYW", link opens the
       author's portfolio in a new tab. Readable in light and dark mode. */
    .cbt-brand { font-size: 12px; font-weight: 600; color: #5a7a96; white-space: nowrap; }
    /* v23.9.240: the brand name link pulses with a slow, subtle glow so
       it is obviously clickable. text-shadow only — no size or position
       change, so the pulse can never cause reflow or lag. */
    @keyframes cbtBrandGlow {
      0%, 100% { text-shadow: 0 0 2px rgba(41,121,255,.30); }
      50% { text-shadow: 0 0 10px rgba(41,121,255,.80), 0 0 18px rgba(41,121,255,.40); }
    }
    @keyframes cbtBrandGlowDark {
      0%, 100% { text-shadow: 0 0 3px rgba(88,166,255,.45); }
      50% { text-shadow: 0 0 12px rgba(88,166,255,.95), 0 0 22px rgba(88,166,255,.55); }
    }
    .cbt-brand-link { color: #2979ff; font-weight: 700; text-decoration: underline; animation: cbtBrandGlow 2s ease-in-out infinite; }
    #cbt-panel.dark .cbt-brand { color: #9ecbff; }
    #cbt-panel.dark .cbt-brand-link { color: #58a6ff; animation: cbtBrandGlowDark 2s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      .cbt-brand-link, #cbt-panel.dark .cbt-brand-link,
      #cbt-ac-drop.cbt-dark .cbt-brand-link {
        animation: none !important;
        text-shadow: 0 0 6px rgba(41,121,255,.55);
      }
    }
    .cbt-brand-footer { display: block; text-align: center; padding: 8px 0 10px; }
    /* v23.9.237: branding row at the bottom of the suggestions dropdown.
       The dropdown is NOT inside #cbt-panel, so the panel-scoped dark
       rules below do not reach it — it gets its own dark rules. */
    .cbt-brand-ac { display: block; text-align: center; padding: 8px 10px; border-top: 1px solid var(--cb-border); background: #f8fafc; }
    #cbt-controls { display: flex; gap: 10px; align-items: center; }
    #cbt-controls > span {
      cursor: pointer; color: var(--cb-text2); font-size: 13px; font-weight: 700;
      padding: 3px 7px; border-radius: 5px; transition: all 0.15s;
      border: 1px solid var(--cb-border);
    }
    #cbt-controls > span:hover { background: var(--cb-blue); color: #fff; border-color: var(--cb-blue); }

    /* ── Stats bar ── */
    #cbt-stats-bar {
      display: flex; justify-content: stretch; align-items: stretch;
      flex-wrap: nowrap;
      background: #e8eef5; border-bottom: 1px solid var(--cb-border);
    }
    .cbt-stat-card {
      flex: 1 1 0; min-width: 0;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 12px 8px; border-right: 1px solid var(--cb-border);
      position: relative; overflow: hidden;
    }
    .cbt-stat-card:last-child { border-right: none; }
    .cbt-stat-card::before {
      content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
      background: var(--cb-blue); opacity: 0.7;
    }
    .cbt-stat-icon { font-size: 18px; line-height: 1; margin-bottom: 4px; }
    .cbt-stat-label {
      font-size: 11px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase;
      color: #3a5068; margin-bottom: 5px;
      white-space: nowrap; overflow: hidden; text-overflow: clip;
    }
    .cbt-stat-value {
      font-size: 28px; font-weight: 900; color: var(--cb-navy);
      font-family: var(--cb-mono); line-height: 1; letter-spacing: -0.02em;
      display: flex; align-items: center; gap: 6px;
      white-space: nowrap;
    }
    #cbt-stat-dot {
      display: inline-block; width: 10px; height: 10px; border-radius: 50%;
      background: #aaa; flex-shrink: 0;
      box-shadow: 0 0 0 3px rgba(0,0,0,0.08);
      transition: background 0.3s, box-shadow 0.3s;
    }
    #cbt-stat-delta {
      display: none;
      flex-shrink: 0;
      font-size: 28px;
      font-weight: 900;
      line-height: 1;
      letter-spacing: 0;
      white-space: nowrap;
    }
    #cbt-stat-delta.need-more { display: inline-block; color: #ff3d3d; }
    #cbt-stat-delta.extra     { display: inline-block; color: #3fb950; }

    /* ── Tabs ── */
    #cbt-tabs {
      display: flex;
      background: #f8fafc;
      border-bottom: 1px solid var(--cb-border);
    }
    .cbt-tab {
      flex: 1; text-align: center; padding: 9px 0; font-size: 11px;
      font-weight: 700; color: var(--cb-text2); cursor: pointer;
      white-space: nowrap;
      text-transform: uppercase; letter-spacing: 0.1em;
      border-bottom: 2px solid transparent; transition: all 0.15s;
      position: relative;
    }
    .cbt-tab:hover { color: var(--cb-navy); }
    .cbt-tab.active { color: var(--cb-blue); border-bottom-color: var(--cb-blue); }

    /* ── Body / table ── */
    #cbt-body {
      padding: 0; height: 350px; max-height: 350px; min-height: 350px;
      overflow-y: auto; background: var(--cb-surface);
      scrollbar-width: thin; scrollbar-color: var(--cb-border) transparent;
    }
    #cbt-body::-webkit-scrollbar { width: 5px; }
    #cbt-body::-webkit-scrollbar-track { background: transparent; }
    #cbt-body::-webkit-scrollbar-thumb { background: var(--cb-border); border-radius: 3px; }

    #cbt-table, #cbt-hist-table, #cbt-weekly-table, #cbt-names-table {
      width: 100%; border-collapse: collapse;
    }
    #cbt-hist-table, #cbt-weekly-table { table-layout: fixed; }

    /* TODAY: lock all five columns so Latest Avg is always visible. */
    #cbt-hist-table th:nth-child(1), #cbt-hist-table td:nth-child(1) { width: 36%; }
    #cbt-hist-table th:nth-child(2), #cbt-hist-table td:nth-child(2) { width: 13%; }
    #cbt-hist-table th:nth-child(3), #cbt-hist-table td:nth-child(3) { width: 15%; }
    #cbt-hist-table th:nth-child(4), #cbt-hist-table td:nth-child(4) { width: 17%; }
    #cbt-hist-table th:nth-child(5), #cbt-hist-table td:nth-child(5) { width: 19%; }

    #cbt-weekly-table th:first-child, #cbt-weekly-table td:first-child { width: 30%; }
    #cbt-table thead tr, #cbt-hist-table thead tr,
    #cbt-weekly-table thead tr, #cbt-names-table thead tr {
      border-bottom: 2px solid var(--cb-border);
      background: #f8fafc; position: sticky; top: 0; z-index: 1;
    }
    #cbt-table th, #cbt-hist-table th, #cbt-weekly-table th, #cbt-names-table th {
      color: var(--cb-text2); font-weight: 700; font-size: 10px;
      text-transform: uppercase; letter-spacing: 0.1em;
      padding: 8px 10px; text-align: left;
      background: #f8fafc;
    }
    #cbt-table th:not(:first-child), #cbt-hist-table th:not(:first-child),
    #cbt-weekly-table th:not(:first-child) { text-align: center; }

    #cbt-table td, #cbt-hist-table td, #cbt-weekly-table td, #cbt-names-table td {
      padding: 9px 10px; border-bottom: 1px solid var(--cb-border);
      vertical-align: middle; text-align: center;
      font-size: 14px; color: var(--cb-text);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      transition: background 0.1s;
    }
    #cbt-table td:first-child, #cbt-hist-table td:first-child,
    #cbt-weekly-table td:first-child, #cbt-names-table td:first-child { text-align: left; }
    #cbt-table tbody tr:last-child td, #cbt-hist-table tbody tr:last-child td,
    #cbt-weekly-table tbody tr:last-child td, #cbt-names-table tbody tr:last-child td { border-bottom: none; }
    #cbt-table tbody tr:nth-child(even) td,
    #cbt-hist-table tbody tr:nth-child(even) td,
    #cbt-weekly-table tbody tr:nth-child(even) td,
    #cbt-names-table tbody tr:nth-child(even) td { background: var(--cb-row-alt); }
    #cbt-table tbody tr:hover td, #cbt-hist-table tbody tr:hover td,
    #cbt-weekly-table tbody tr:hover td, #cbt-names-table tbody tr:hover td {
      background: #edf2fb !important;
    }

    /* ── Data cells ── */
    .cbt-name-cell {
      font-size: 13px; font-weight: 700; color: var(--cb-text); cursor: pointer;
      transition: color 0.15s;
    }
    .cbt-name-cell:hover { color: var(--cb-blue); }
    .cbt-assoc {
      /* Locked metrics: a LOW row's name must render identically to every
         other name. Without a fixed line-height the inline LOW badge
         changes the row's line box and the name shifts size/position. */
      font-size: 14px !important; font-weight: 700 !important;
      letter-spacing: normal !important; line-height: 1.3 !important;
      font-family: var(--cb-sans) !important;
      color: var(--cb-text); cursor: pointer;
      display: inline-block; vertical-align: middle;
      transition: color 0.15s;
    }
    .cbt-assoc:hover { color: var(--cb-blue); }
    .cbt-ref { display: block; font-size: 10px; color: var(--cb-text3); font-family: var(--cb-mono); margin-top: 1px; }
    .cbt-elapsed {
      font-family: var(--cb-mono); font-size: 14px; font-weight: 700;
      font-variant-numeric: tabular-nums; color: var(--cb-green);
      background: rgba(0,200,83,0.08); border-radius: 4px;

      /* ONE identical geometry for green / yellow / red.
         Color is the only thing that changes between states. */
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 58px !important;
      min-width: 58px !important;
      max-width: 58px !important;
      height: 22px !important;
      min-height: 22px !important;
      max-height: 22px !important;
      padding: 0 !important;
      margin: 0 auto !important;
      text-align: center !important;
      line-height: 22px !important;
      box-sizing: border-box !important;
      position: static !important;
      transform: none !important;
    }
    .cbt-elapsed.warn { color: var(--cb-amber); background: rgba(255,171,0,0.1); }
    .cbt-elapsed.alert { color: var(--cb-red); background: rgba(255,61,61,0.1); }
    .cbt-rate {
      font-family: var(--cb-mono); font-size: 15px; font-weight: 800;
      font-variant-numeric: tabular-nums; color: var(--cb-green);
      display: inline-block;
    }
    .cbt-rate.warn { color: var(--cb-amber); }
    .cbt-rate.alert { color: var(--cb-red); }
    .cbt-rate.pending { color: var(--cb-text3); font-style: italic; font-weight: 400; font-size: 13px; }
    .cbt-hist-rate {
      font-family: var(--cb-mono); font-size: 15px; font-weight: 800;
      font-variant-numeric: tabular-nums;
      /* Fixed badge geometry: every green/amber/red rate uses the exact same
         box, and flex centering keeps the digits optically centered at every
         dashboard zoom level. */
      width: 38px; min-width: 38px; height: 24px;
      padding: 0 !important; border-radius: 4px;
      display: inline-flex !important;
      align-items: center; justify-content: center;
      line-height: 1 !important; text-align: center;
      box-sizing: border-box; vertical-align: middle;
    }
    .cbt-hist-rate.good  { color: #0a6e2e; background: rgba(0,200,83,0.1); }
    .cbt-hist-rate.warn  { color: #7a4f00; background: rgba(255,171,0,0.12); }
    .cbt-hist-rate.alert { color: #8b0000; background: rgba(255,61,61,0.1); }

    /* All three rate states use ONE identical centering rule.  The alert/red
       state intentionally has no special padding, transform, line-height or
       positioning; only its color/background differ from green and amber. */
    #cbt-panel .cbt-hist-rate.good,
    #cbt-panel .cbt-hist-rate.warn,
    #cbt-panel .cbt-hist-rate.alert {
      width: 38px !important;
      min-width: 38px !important;
      height: 24px !important;
      padding: 0 !important;
      margin: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      text-align: center !important;
      line-height: 1 !important;
      box-sizing: border-box !important;
      vertical-align: middle !important;
      transform: none !important;
      position: static !important;
    }
    .cbt-hist-meta { font-size: 14px; font-weight: 600; color: var(--cb-text); font-variant-numeric: tabular-nums; }

    /* ── Rank badges ── */
    .cbt-rank {
      display: inline-flex; align-items: center; justify-content: center;
      width: 20px; height: 20px; border-radius: 50%;
      font-size: 10px; font-weight: 800; margin-right: 6px;
      background: #e8ecf0; color: var(--cb-text2);
    }
    .cbt-rank.gold   { background: linear-gradient(135deg,#f6d365,#d4a017); color: #5a3800; }
    .cbt-rank.silver { background: linear-gradient(135deg,#d0d8e0,#9aabb8); color: #2a3540; }
    .cbt-rank.bronze { background: linear-gradient(135deg,#e8b97a,#b87333); color: #4a2000; }

    /* ── Slow batcher alert ── */
    .cbt-slow-alert {
      /* Compact badge directly beside the associate name. The Live row itself
         stays fixed-height, so this never makes a red row taller than others. */
      width: 52px; height: 16px; padding: 0 !important; margin: 0 !important;
      display: inline-flex; align-items: center; justify-content: center;
      box-sizing: border-box; flex: 0 0 52px; overflow: hidden;
      background: var(--cb-red); color: #fff;
      font-size: 9px; font-weight: 800; line-height: 1 !important;
      border-radius: 6px; vertical-align: middle;
      letter-spacing: 0.04em; text-transform: uppercase;
      box-shadow: 0 0 8px rgba(255,61,61,0.45);
      animation: cbt-slow-pulse 1.2s infinite;
    }
    @keyframes cbt-slow-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }

    /* ── Summary bars (Today / Weekly) ── */
    #cbt-weekly-summary, #cbt-hist-summary {
      display: flex; justify-content: space-around;
      padding: 10px 6px 12px;
      border-bottom: 1px solid var(--cb-border);
      background: linear-gradient(180deg, #f8fafc 0%, var(--cb-surface) 100%);
    }
    .cbt-ws-stat { text-align: center; }
    .cbt-ws-val {
      font-family: var(--cb-mono); font-size: 20px; font-weight: 900;
      color: var(--cb-navy); display: block; font-variant-numeric: tabular-nums;
    }
    .cbt-ws-label {
      font-size: 9px; color: var(--cb-text3); text-transform: uppercase;
      letter-spacing: 0.12em; font-weight: 700;
    }

    /* ── Search bars ── */
    #cbt-weekly-search, #cbt-hist-search, #cbt-live-search {
      padding: 8px 8px 4px; background: #f8fafc;
      border-bottom: 1px solid var(--cb-border);
      display: flex; align-items: center; gap: 6px;
    }
    #cbt-search-input, #cbt-hist-search-input, #cbt-live-search-input {
      flex: 1; padding: 7px 12px 7px 32px; background-color: var(--cb-surface);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238896a8' stroke-width='2.5' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: 11px center;
      border: 1.5px solid var(--cb-border); border-radius: 8px;
      color: var(--cb-text); font-size: 13px; outline: none;
      font-family: var(--cb-sans);
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    #cbt-search-input:focus, #cbt-hist-search-input:focus,
    #cbt-live-search-input:focus {
      border-color: var(--cb-blue);
      box-shadow: 0 0 0 3px rgba(41,121,255,0.14);
    }
    #cbt-live-search-clear, #cbt-hist-search-clear, #cbt-weekly-search-clear {
      font-size: 13px; border: none; background: none;
      cursor: pointer; color: var(--cb-text3);
      width: 24px; height: 24px; padding: 0; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      transition: color 0.15s, background 0.15s;
    }
    #cbt-live-search-clear:hover, #cbt-hist-search-clear:hover,
    #cbt-weekly-search-clear:hover { color: var(--cb-red); background: rgba(255,61,61,0.1); }

    #cbt-live-results { margin-top: 0; }
    #cbt-hof-search,
    #cbt-names-search {
      padding: 8px 8px 4px; background: #f8fafc;
      border-bottom: 1px solid var(--cb-border);
      display: flex; align-items: center; gap: 6px;
    }
    #cbt-hof-search-input,
    #cbt-names-search-input {
      flex: 1; padding: 7px 12px 7px 32px; background-color: var(--cb-surface);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238896a8' stroke-width='2.5' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: 11px center;
      border: 1.5px solid var(--cb-border); border-radius: 8px;
      color: var(--cb-text); font-size: 13px; outline: none;
      font-family: var(--cb-sans);
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    #cbt-hof-search-input:focus,
    #cbt-names-search-input:focus {
      border-color: var(--cb-blue);
      box-shadow: 0 0 0 3px rgba(41,121,255,0.14);
    }
    #cbt-hof-search-clear,
    #cbt-names-search-clear {
      font-size: 13px; border: none; background: none;
      cursor: pointer; color: var(--cb-text3);
      width: 24px; height: 24px; padding: 0; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      transition: color 0.15s, background 0.15s;
    }
    #cbt-hof-search-clear:hover,
    #cbt-names-search-clear:hover { color: var(--cb-red); background: rgba(255,61,61,0.1); }


    /* ── One shared associate-name search for every dashboard tab ── */
    #cbt-unified-search {
      width: 100%; height: 50px; box-sizing: border-box;
      padding: 7px 9px; background: #f8fafc;
      border-bottom: 1px solid var(--cb-border);
      display: flex; align-items: center;
    }
    #cbt-unified-search-box {
      position: relative; width: 100%; height: 36px;
      display: flex; align-items: center; box-sizing: border-box;
    }
    #cbt-unified-search-input {
      width: 100%; height: 36px; box-sizing: border-box;
      padding: 7px 94px 7px 34px;
      background-color: var(--cb-surface);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238896a8' stroke-width='2.5' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: 11px center;
      border: 1.5px solid var(--cb-border); border-radius: 8px;
      color: var(--cb-text); font-size: 13px; outline: none;
      font-family: var(--cb-sans);
      transition: border-color .15s, box-shadow .15s;
    }
    #cbt-unified-search-input:focus {
      border-color: var(--cb-blue);
      box-shadow: 0 0 0 3px rgba(41,121,255,.14);
    }
    #cbt-unified-search-count {
      position: absolute; right: 35px; top: 50%; transform: translateY(-50%);
      display: none; max-width: 58px; overflow: hidden; text-overflow: ellipsis;
      white-space: nowrap; pointer-events: none;
      color: var(--cb-text3); font-size: 10px; font-weight: 700;
      font-family: var(--cb-mono); font-variant-numeric: tabular-nums;
    }
    #cbt-unified-search-clear {
      position: absolute; right: 5px; top: 50%; transform: translateY(-50%);
      width: 25px; height: 25px; padding: 0; border: none; border-radius: 50%;
      background: transparent; color: var(--cb-text3); cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 13px; line-height: 1;
      transition: color .15s, background .15s;
    }
    #cbt-unified-search-clear:hover { color: var(--cb-red); background: rgba(255,61,61,.1); }

    /* ── Search result sections ── */
    .cbt-search-result-section {
      font-size: 9px; font-weight: 800; color: var(--cb-text2);
      text-transform: uppercase; letter-spacing: 0.12em;
      padding: 7px 12px 5px; border-top: 2px solid var(--cb-blue);
      border-bottom: 1px solid var(--cb-border);
      background: linear-gradient(180deg,#f0f4ff,#f8fafc);
    }
    .cbt-search-row {
      display: table; width: 100%; padding: 0;
      border-bottom: 1px solid var(--cb-border);
      margin: 0; box-sizing: border-box; height: 38px;
      transition: background 0.1s;
    }
    .cbt-search-row:hover { background: #edf2fb; }
    .cbt-search-row-name {
      display: table-cell; width: 35%; font-size: 13px; font-weight: 700;
      color: var(--cb-text); text-align: left; vertical-align: middle;
      padding: 5px 4px 5px 12px; overflow: hidden; text-overflow: ellipsis;
      white-space: nowrap; cursor: pointer; transition: color 0.15s;
    }
    .cbt-search-row-name:hover { color: var(--cb-blue) !important; }
    .cbt-search-row-mid {
      display: table-cell; width: 40%; font-size: 12px; color: var(--cb-text3);
      text-align: center; vertical-align: middle; padding: 5px 4px;
      font-family: var(--cb-mono); font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .cbt-search-row-rate {
      display: table-cell; width: 25%; font-size: 14px; font-weight: 800;
      text-align: right; vertical-align: middle;
      padding: 5px 12px 5px 4px; font-family: var(--cb-mono);
    }
    .cbt-search-row .cbt-hist-rate {
      font-size: 14px !important;
      display: inline-flex !important;
      align-items: center; justify-content: center;
      width: 38px; min-width: 38px; height: 24px;
      padding: 0 !important; line-height: 1 !important;
      text-align: center;
    }

    /* ── Sort headers ── */
    .cbt-sortable, .cbt-sortable-live, .cbt-sortable-hist {
      cursor: pointer; user-select: none; transition: color 0.15s;
    }
    .cbt-sortable:hover, .cbt-sortable-live:hover,
    .cbt-sortable-hist:hover { color: var(--cb-blue); }

    /* ── Empty / updated states ── */
    #cbt-empty, #cbt-hist-empty, #cbt-weekly-empty {
      display: none; text-align: center; color: var(--cb-text3);
      padding: 9px 0; font-style: italic; font-size: 13px; line-height: 1.2;
    }
    #cbt-updated { text-align: right; color: var(--cb-text3); font-size: 10px; padding: 4px 10px 6px; }

    /* ── Resize handle ── */
    #cbt-drag-bottom {
      width: 100%; height: 9px;
      background-color: #e6ecf3;
      background-image: radial-gradient(circle, #9fb2c6 1.1px, transparent 1.3px);
      background-size: 9px 9px; background-position: center; background-repeat: repeat-x;
      cursor: ns-resize; border-radius: 0 0 var(--cb-radius) var(--cb-radius);
      transition: background-color 0.2s; user-select: none;
    }
    #cbt-drag-bottom:hover { background-color: var(--cb-blue); }

    /* ── Font size controls ── */
    #cbt-font-dec, #cbt-font-inc { font-size: 12px !important; }

    /* ══════════════════════════════════════
       HEADER — pure white in both themes
    ══════════════════════════════════════ */
    #cbt-header { background: #FFFFFF !important; }
    #cbt-panel.dark #cbt-header {
      background: #FFFFFF !important;
      border-bottom: 1px solid #d9e0e8 !important;
    }
    /* header contents stay dark-on-white whichever theme is active */
    #cbt-panel.dark #cbt-title { color: var(--cb-navy) !important; }
    #cbt-panel.dark #cbt-title::before { background: var(--cb-blue) !important; }
    #cbt-panel.dark #cbt-controls > span { color: var(--cb-text2) !important; border-color: #dbe2ea !important; }
    #cbt-panel.dark #cbt-controls > span:hover {
      background: var(--cb-blue) !important; color: #fff !important; border-color: var(--cb-blue) !important;
    }

    /* ══════════════════════════════════════
       FORCE ASSIGN BUTTON
    ══════════════════════════════════════ */
    /* ══════════════════════════════════════
       SCRIPT UI IS NOT SELECTABLE
       Stops dashboard text becoming a QR code, and stops stray highlights
       while clicking around. Editable fields are exempt below so typing,
       caret movement and text editing all behave normally.
    ══════════════════════════════════════ */
    #cbt-panel, #cbt-tp, #cbt-qr-overlay, #cbt-afa-overlay, #cbt-ac-drop {
      -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; user-select: none;
    }
    #cbt-panel input, #cbt-panel textarea,
    #cbt-tp input, #cbt-tp textarea,
    #cbt-qr-overlay input, #cbt-qr-overlay textarea,
    #cbt-afa-overlay input, #cbt-afa-overlay textarea,
    #cbt-ac-drop input {
      -webkit-user-select: text !important; -moz-user-select: text !important;
      -ms-user-select: text !important; user-select: text !important;
    }

    /* ══════════════════════════════════════
       FORCE ASSIGN BUTTON — white label in every state
    ══════════════════════════════════════ */
    #cbt-afa-btn, #cbt-panel.dark #cbt-afa-btn {
      /* identical metrics to the A− / % / A+ / theme controls beside it:
         same font size, same vertical padding, same radius, same border */
      display: inline-flex !important; align-items: center; justify-content: center;
      font-size: 13px !important; line-height: 1.35 !important;
      padding: 3px 9px !important; border-radius: 5px !important;
      box-sizing: border-box; vertical-align: middle;
      background: linear-gradient(180deg, #3d87ff 0%, #2979ff 100%) !important;
      color: #FFFFFF !important; border: 1px solid #1f63d6 !important;
      font-weight: 700 !important; letter-spacing: .02em;
      white-space: nowrap; cursor: pointer;
      box-shadow: 0 1px 2px rgba(13,27,42,.16);
      transition: background .15s, box-shadow .15s, transform .1s;
    }
    #cbt-afa-btn:hover, #cbt-panel.dark #cbt-afa-btn:hover {
      background: linear-gradient(180deg, #2f7cf5 0%, #1f63d6 100%) !important;
      border-color: #1a54b8 !important; color: #FFFFFF !important;
      box-shadow: 0 3px 10px rgba(41,121,255,.38);
      transform: translateY(-1px);
    }
    #cbt-afa-btn:active, #cbt-panel.dark #cbt-afa-btn:active {
      transform: translateY(0); color: #FFFFFF !important;
      background: linear-gradient(180deg, #2569d8 0%, #1c58bd 100%) !important;
      box-shadow: 0 1px 2px rgba(13,27,42,.2);
    }
    /* running: deep amber so white stays legible on it */
    #cbt-afa-btn.busy, #cbt-panel.dark #cbt-afa-btn.busy,
    #cbt-afa-btn.busy:hover, #cbt-panel.dark #cbt-afa-btn.busy:hover {
      background: linear-gradient(180deg, #c8790a 0%, #a35c00 100%) !important;
      border-color: #8a4e00 !important; color: #FFFFFF !important;
    }
    /* finished cleanly */
    #cbt-afa-btn.ok, #cbt-panel.dark #cbt-afa-btn.ok {
      background: linear-gradient(180deg, #1f8f4a 0%, #16713a 100%) !important;
      border-color: #115c2f !important; color: #FFFFFF !important;
    }
    /* unavailable */
    #cbt-afa-btn.off, #cbt-panel.dark #cbt-afa-btn.off {
      background: linear-gradient(180deg, #8a97a6 0%, #6f7d8c 100%) !important;
      border-color: #5d6a78 !important; color: #FFFFFF !important;
      cursor: default; box-shadow: none; transform: none;
    }
    /* Nothing may fade or darken this label: covers every state, every
       descendant, inherited fills, opacity and text-shadow. */
    #cbt-afa-btn,
    #cbt-afa-btn *,
    #cbt-afa-btn:hover, #cbt-afa-btn:hover *,
    #cbt-afa-btn:active, #cbt-afa-btn:active *,
    #cbt-afa-btn:focus, #cbt-afa-btn:focus *,
    #cbt-afa-btn:focus-visible, #cbt-afa-btn:focus-visible *,
    #cbt-afa-btn:focus-within, #cbt-afa-btn:focus-within *,
    #cbt-afa-btn.busy, #cbt-afa-btn.busy *,
    #cbt-afa-btn.ok,   #cbt-afa-btn.ok *,
    #cbt-afa-btn.off,  #cbt-afa-btn.off *,
    #cbt-afa-btn[disabled], #cbt-afa-btn[disabled] *,
    #cbt-panel.dark #cbt-afa-btn, #cbt-panel.dark #cbt-afa-btn *,
    #cbt-panel.dark #cbt-afa-btn:hover, #cbt-panel.dark #cbt-afa-btn:hover *,
    #cbt-panel.dark #cbt-afa-btn:active, #cbt-panel.dark #cbt-afa-btn:active *,
    #cbt-panel.dark #cbt-afa-btn:focus, #cbt-panel.dark #cbt-afa-btn:focus *,
    #cbt-panel.dark #cbt-afa-btn.busy, #cbt-panel.dark #cbt-afa-btn.busy *,
    #cbt-panel.dark #cbt-afa-btn.ok,   #cbt-panel.dark #cbt-afa-btn.ok *,
    #cbt-panel.dark #cbt-afa-btn.off,  #cbt-panel.dark #cbt-afa-btn.off * {
      color: #FFFFFF !important;
      -webkit-text-fill-color: #FFFFFF !important;
      opacity: 1 !important;
      text-shadow: none !important;
      filter: none !important;
    }
    #cbt-afa-btn:focus-visible { outline: 2px solid #FFFFFF; outline-offset: 2px; }
    #cbt-afa-btn .cbt-afa-lbl { line-height: 1; }

    /* ══════════════════════════════════════
       NIGHT MODE — Force Assign popup
    ══════════════════════════════════════ */
    #cbt-afa-overlay.cbt-dark #cbt-afa-card {
      background: #0d1117; box-shadow: 0 20px 60px rgba(0,0,0,.6), 0 4px 16px rgba(0,0,0,.4);
    }
    #cbt-afa-overlay.cbt-dark #cbt-afa-head {
      background: linear-gradient(135deg,#0d1117,#161b22); border-bottom-color: #21262d;
    }
    #cbt-afa-overlay.cbt-dark #cbt-afa-title { color: #e6edf3; }
    #cbt-afa-overlay.cbt-dark #cbt-afa-title::before { background: #58a6ff; }
    #cbt-afa-overlay.cbt-dark #cbt-afa-x { color: #6e7b8d; }
    #cbt-afa-overlay.cbt-dark #cbt-afa-x:hover { color: #f85149; background: rgba(248,81,73,.14); }
    #cbt-afa-overlay.cbt-dark #cbt-afa-body { color: #c9d1d9; }
    #cbt-afa-overlay.cbt-dark #cbt-afa-lead b { color: #e6edf3; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-list { background: #161b22; border-color: #21262d; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-row { border-bottom-color: #21262d; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-ref { color: #e6edf3; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-msg { color: #8b99aa; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-row.ok   .cbt-afa-msg { color: #3fb950; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-row.bad  .cbt-afa-msg { color: #f85149; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-row.skip .cbt-afa-msg { color: #e3b341; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-warn {
      background: rgba(227,179,65,.12); border-color: rgba(227,179,65,.45); color: #e3b341;
    }
    #cbt-afa-overlay.cbt-dark #cbt-afa-bar { background: #21262d; }
    #cbt-afa-overlay.cbt-dark #cbt-afa-fill { background: #58a6ff; }
    #cbt-afa-overlay.cbt-dark #cbt-afa-foot { background: #161b22; border-top-color: #21262d; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-act {
      background: #161b22; border-color: #30363d; color: #c9d1d9;
    }
    #cbt-afa-overlay.cbt-dark .cbt-afa-act:hover { background: #21262d; border-color: #3d444d; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-act.go {
      background: #1f6feb; border-color: #1f6feb; color: #fff;
    }
    #cbt-afa-overlay.cbt-dark .cbt-afa-act.go:hover { background: #388bfd; border-color: #388bfd; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-act.stop { background: #da3633; border-color: #da3633; color: #fff; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-action-block {
      background: #161b22; border-color: #30363d;
    }
    #cbt-afa-overlay.cbt-dark .cbt-afa-action-copy { color: #8b99aa; }
    #cbt-afa-overlay.cbt-dark .cbt-missing-qr-tile {
      background: #161b22;
      border-color: #30363d;
    }
    #cbt-afa-overlay.cbt-dark .cbt-missing-qr-kind,
    #cbt-afa-overlay.cbt-dark .cbt-missing-qr-summary { color: #8b99aa; }
    #cbt-afa-overlay.cbt-dark .cbt-missing-qr-value {
      background: #0d1117;
      color: #e6edf3;
    }
    #cbt-afa-overlay.cbt-dark .cbt-missing-qr-count { color: #e6edf3; }
    #cbt-afa-overlay.cbt-dark .cbt-missing-qr-nav-btn {
      background: #161b22;
      border-color: #30363d;
      color: #e6edf3;
    }
    #cbt-afa-overlay.cbt-dark .cbt-missing-qr-nav-btn:hover {
      border-color: #58a6ff;
      color: #58a6ff;
      background: #0d1117;
    }
    #cbt-afa-overlay.cbt-dark .cbt-afa-opt {
      background: #161b22; border-color: #30363d; color: #c9d1d9;
    }
    #cbt-afa-overlay.cbt-dark .cbt-afa-opt:hover { background: #1c2333; border-color: #58a6ff; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-opt.off:hover { background: #161b22; border-color: #30363d; }
    #cbt-afa-overlay.cbt-dark .cbt-afa-note { color: #8b99aa; }

    /* ══════════════════════════════════════
       NIGHT MODE — Search by Name dropdown
    ══════════════════════════════════════ */
    #cbt-ac-drop.cbt-dark {
      background: #0d1117; border-color: #21262d;
      box-shadow: 0 12px 36px rgba(0,0,0,.55), 0 2px 8px rgba(0,0,0,.4);
      scrollbar-color: #21262d transparent;
    }
    #cbt-ac-drop.cbt-dark::-webkit-scrollbar-thumb { background: #21262d; }
    #cbt-ac-drop.cbt-dark .cbt-ac-hd {
      background: linear-gradient(180deg,#1a2233,#161b22);
      border-bottom-color: #21262d; color: #8faac0;
    }
    #cbt-ac-drop.cbt-dark .cbt-ac-item { border-bottom-color: #21262d; }
    #cbt-ac-drop.cbt-dark .cbt-ac-item:hover,
    #cbt-ac-drop.cbt-dark .cbt-ac-item.on { background: #1c2333; box-shadow: inset 3px 0 0 #58a6ff; }
    #cbt-ac-drop.cbt-dark .cbt-ac-nm { color: #c9d1d9; }
    #cbt-ac-drop.cbt-dark .cbt-ac-nm mark { background: rgba(88,166,255,.22); color: #58a6ff; }
    #cbt-ac-drop.cbt-dark .cbt-ac-tag { color: #6e7b8d; }
    #cbt-ac-drop.cbt-dark .cbt-ac-none { color: #6e7b8d; }
    #cbt-ac-drop.cbt-dark .cbt-ac-foot {
      background: #161b22; border-top-color: #21262d; color: #6e7b8d;
    }
    #cbt-ac-drop.cbt-dark .cbt-brand { color: #9ecbff; }
    #cbt-ac-drop.cbt-dark .cbt-brand-link { color: #58a6ff; animation: cbtBrandGlowDark 2s ease-in-out infinite; }
    #cbt-ac-drop.cbt-dark .cbt-brand-ac { background: #161b22; border-top-color: #21262d; }

    /* QR popup stays plain white in both themes — never themed, never scaled */
    #cbt-qr-card { background: #FFFFFF !important; }
    #cbt-scale-reset {
      font-size: 11px !important; font-variant-numeric: tabular-nums;
      min-width: 40px; text-align: center;
    }

    /* Scaling safeguards: at larger sizes long values must wrap inside their
       box rather than push a panel out of shape. */
    #cbt-qr-card, #cbt-afa-card { max-width: 92vw; }
    #cbt-qr-input { word-break: break-all; }
    .cbt-afa-msg  { word-break: break-word; }
    .cbt-afa-ref  { word-break: break-all; }
    #cbt-afa-lead { word-break: break-word; }

    /* ══════════════════════════════════════
       DARK MODE — Batcher Timer
    ══════════════════════════════════════ */
    #cbt-panel.dark {
      background: #0d1117 !important; border-color: #21262d !important;
      box-shadow: 0 4px 24px rgba(0,0,0,0.5) !important;
    }
    #cbt-panel.dark #cbt-header {
      background: linear-gradient(135deg,#0d1117,#161b22) !important;
      border-bottom-color: #21262d !important;
    }
    #cbt-panel.dark #cbt-title { color: #e6edf3 !important; }
    #cbt-panel.dark #cbt-title::before { background: #58a6ff !important; }
    #cbt-panel.dark #cbt-controls > span { color: #6e7b8d !important; border-color: rgba(110,123,141,0.2) !important; }
    #cbt-panel.dark #cbt-controls > span:hover { background: #58a6ff !important; color: #fff !important; border-color: #58a6ff !important; }
    #cbt-panel.dark #cbt-stats-bar { background: #161b22 !important; border-bottom-color: #21262d !important; }
    #cbt-panel.dark .cbt-stat-card { border-right-color: #21262d !important; }
    #cbt-panel.dark .cbt-stat-label { color: #c8d8ea !important; }
    #cbt-panel.dark .cbt-stat-value { color: #ffffff !important; text-shadow: 0 1px 4px rgba(0,0,0,0.4) !important; }
    #cbt-panel.dark #cbt-stat-dot { box-shadow: 0 0 0 3px rgba(255,255,255,0.08) !important; }
    #cbt-panel.dark #cbt-tabs { background: #0d1117 !important; border-bottom-color: #21262d !important; }
    #cbt-panel.dark .cbt-tab { color: #8b99aa !important; }
    #cbt-panel.dark .cbt-tab:hover { color: #c9d1d9 !important; }
    #cbt-panel.dark .cbt-tab.active { color: #58a6ff !important; border-bottom-color: #58a6ff !important; }
    #cbt-panel.dark #cbt-body { background: #0d1117 !important; scrollbar-color: #21262d transparent !important; }
    #cbt-panel.dark #cbt-table thead tr, #cbt-panel.dark #cbt-hist-table thead tr,
    #cbt-panel.dark #cbt-weekly-table thead tr, #cbt-panel.dark #cbt-names-table thead tr {
      background: #161b22 !important; border-bottom-color: #21262d !important;
    }
    #cbt-panel.dark #cbt-table th, #cbt-panel.dark #cbt-hist-table th,
    #cbt-panel.dark #cbt-weekly-table th, #cbt-panel.dark #cbt-names-table th {
      background: #161b22 !important; color: #8faac0 !important;
    }
    #cbt-panel.dark #cbt-table td, #cbt-panel.dark #cbt-hist-table td,
    #cbt-panel.dark #cbt-weekly-table td, #cbt-panel.dark #cbt-names-table td {
      color: #c9d1d9 !important; border-bottom-color: #21262d !important;
    }
    #cbt-panel.dark #cbt-table tbody tr:nth-child(even) td,
    #cbt-panel.dark #cbt-hist-table tbody tr:nth-child(even) td,
    #cbt-panel.dark #cbt-weekly-table tbody tr:nth-child(even) td,
    #cbt-panel.dark #cbt-names-table tbody tr:nth-child(even) td { background: #161b22 !important; }
    #cbt-panel.dark #cbt-table tbody tr:hover td, #cbt-panel.dark #cbt-hist-table tbody tr:hover td,
    #cbt-panel.dark #cbt-weekly-table tbody tr:hover td, #cbt-panel.dark #cbt-names-table tbody tr:hover td { background: #1c2333 !important; }
    #cbt-panel.dark .cbt-assoc { color: #c9d1d9 !important; }
    #cbt-panel.dark .cbt-assoc:hover { color: #58a6ff !important; }
    #cbt-panel.dark .cbt-name-cell { color: #c9d1d9 !important; }
    #cbt-panel.dark .cbt-name-cell:hover { color: #58a6ff !important; }
    #cbt-panel.dark .cbt-hist-meta { color: #c9d1d9 !important; }
    #cbt-panel.dark .cbt-elapsed { background: rgba(0,200,83,0.07) !important; }
    #cbt-panel.dark .cbt-elapsed.warn { background: rgba(255,171,0,0.07) !important; }
    #cbt-panel.dark .cbt-elapsed.alert { background: rgba(255,61,61,0.07) !important; }
    #cbt-panel.dark .cbt-hist-rate.good  { background: rgba(0,200,83,0.07) !important; color: #3fb950 !important; }
    #cbt-panel.dark .cbt-hist-rate.warn  { background: rgba(255,171,0,0.07) !important; color: #e3b341 !important; }
    #cbt-panel.dark .cbt-hist-rate.alert { background: rgba(255,61,61,0.07) !important; color: #f85149 !important; }
    #cbt-panel.dark .cbt-ws-val { color: #e6edf3 !important; }
    #cbt-panel.dark .cbt-ws-label { color: #8faac0 !important; }
    #cbt-panel.dark #cbt-weekly-summary, #cbt-panel.dark #cbt-hist-summary {
      background: linear-gradient(180deg,#161b22,#0d1117) !important;
      border-bottom-color: #21262d !important;
    }
    #cbt-panel.dark #cbt-weekly-search, #cbt-panel.dark #cbt-hist-search,
    #cbt-panel.dark #cbt-live-search, #cbt-panel.dark #cbt-names-search,
    #cbt-panel.dark #cbt-hof-search {
      background: #161b22 !important; border-bottom-color: #21262d !important;
    }
    #cbt-panel.dark #cbt-search-input, #cbt-panel.dark #cbt-hist-search-input,
    #cbt-panel.dark #cbt-live-search-input, #cbt-panel.dark #cbt-names-search-input,
    #cbt-panel.dark #cbt-hof-search-input {
      background-color: #0d1117 !important; border-color: #21262d !important; color: #c9d1d9 !important;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236e7b8d' stroke-width='2.5' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E") !important;
    }
    #cbt-panel.dark #cbt-search-input:focus, #cbt-panel.dark #cbt-hist-search-input:focus,
    #cbt-panel.dark #cbt-live-search-input:focus, #cbt-panel.dark #cbt-names-search-input:focus,
    #cbt-panel.dark #cbt-hof-search-input:focus {
      border-color: #58a6ff !important;
      box-shadow: 0 0 0 3px rgba(88,166,255,0.14) !important;
    }
    #cbt-panel.dark #cbt-unified-search { background: #161b22 !important; border-bottom-color: #21262d !important; }
    #cbt-panel.dark #cbt-unified-search-input {
      background-color: #0d1117 !important; color: #c9d1d9 !important; border-color: #30363d !important;
    }
    #cbt-panel.dark #cbt-unified-search-input:focus {
      border-color: #58a6ff !important; box-shadow: 0 0 0 3px rgba(88,166,255,.14) !important;
    }
    #cbt-panel.dark #cbt-unified-search-count,
    #cbt-panel.dark #cbt-unified-search-clear { color: #7a8fa3 !important; }
    #cbt-panel.dark #cbt-unified-search-clear:hover { color: #f85149 !important; background: rgba(248,81,73,.1) !important; }
    #cbt-panel.dark .cbt-search-result-section {
      background: linear-gradient(180deg,#1a2233,#161b22) !important;
      border-top-color: #58a6ff !important; border-bottom-color: #21262d !important; color: #8faac0 !important;
    }
    #cbt-panel.dark .cbt-search-row { border-bottom-color: #21262d !important; }
    #cbt-panel.dark .cbt-search-row:hover { background: #1c2333 !important; }
    #cbt-panel.dark .cbt-search-row-name { color: #c9d1d9 !important; }
    #cbt-panel.dark .cbt-search-row-name:hover { color: #58a6ff !important; }
    #cbt-panel.dark .cbt-search-row-mid { color: #7a8fa3 !important; }
    #cbt-panel.dark #cbt-updated { color: #3a4456 !important; }
    #cbt-panel.dark #cbt-drag-bottom { background-color: #21262d !important; }
    #cbt-panel.dark #cbt-drag-bottom:hover { background-color: #58a6ff !important; }

    /* ══════════════════════════════════════
       ASSOCIATE SEARCH PANEL (task page)
    ══════════════════════════════════════ */
    #cbt-tp {
      position: fixed !important; top: 90px !important; right: 12px !important;
      width: 420px !important; z-index: 9999 !important;
      background: var(--cb-surface);
      border: 1px solid var(--cb-border);
      border-radius: var(--cb-radius);
      box-shadow: 0 8px 32px rgba(13,27,42,0.18), 0 2px 8px rgba(13,27,42,0.10);
      font-family: var(--cb-sans); color: var(--cb-text); overflow: hidden;
    }
    #cbt-tp-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 14px;
      background: #f0f4f8;
      border-bottom: 1px solid var(--cb-border);
      cursor: move; user-select: none;
    }
    #cbt-tp.cbt-tp-dragging { transition: none; }
    #cbt-tp.cbt-tp-dragging #cbt-tp-header { cursor: grabbing; }
    #cbt-tp-title {
      font-weight: 800; font-size: 12px; color: var(--cb-navy);
      letter-spacing: 0.06em; text-transform: uppercase;
      display: flex; align-items: center; gap: 6px;
    }
    #cbt-tp-title::before {
      content: ''; display: inline-block; width: 2px; height: 14px;
      background: var(--cb-blue); border-radius: 2px;
    }
    #cbt-tp-controls { display: flex; gap: 8px; align-items: center; }
    #cbt-tp-font-dec, #cbt-tp-font-inc, #cbt-tp-collapse {
      font-size: 11px; font-weight: 800; cursor: pointer; user-select: none;
      color: var(--cb-text2); padding: 2px 6px; border-radius: 4px;
      border: 1px solid var(--cb-border); transition: all 0.15s;
    }
    #cbt-tp-font-dec:hover, #cbt-tp-font-inc:hover, #cbt-tp-collapse:hover {
      background: var(--cb-blue); color: #fff; border-color: var(--cb-blue);
    }
    /* Rolled up: header only, and the panel shrinks to fit it */
    #cbt-tp.cbt-tp-rolled #cbt-tp-body { display: none; }
    #cbt-tp-theme {
      font-size: 14px; cursor: pointer; padding: 2px 5px; border-radius: 4px;
      transition: all 0.15s;
    }
    #cbt-tp-theme:hover { background: var(--cb-border); }

    #cbt-tp-body {
      height: 220px; min-height: 220px; max-height: 220px;
      overflow-y: auto; background: var(--cb-surface);
      scrollbar-width: thin; scrollbar-color: var(--cb-border) transparent;
    }
    #cbt-tp-body::-webkit-scrollbar { width: 4px; }
    #cbt-tp-body::-webkit-scrollbar-thumb { background: var(--cb-border); border-radius: 3px; }

    /* search bar inside tp */
    #cbt-tp-body > div:first-child {
      padding: 8px 8px 4px; background: #f8fafc;
      border-bottom: 1px solid var(--cb-border);
      display: flex; align-items: center; gap: 6px;
    }
    #cbt-tp-search-input {
      flex: 1; padding: 7px 12px 7px 32px; background-color: var(--cb-surface);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238896a8' stroke-width='2.5' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: 11px center;
      border: 1.5px solid var(--cb-border); border-radius: 8px;
      color: var(--cb-text); font-size: 13px; outline: none;
      font-family: var(--cb-sans);
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    #cbt-tp-search-input:focus {
      border-color: var(--cb-blue);
      box-shadow: 0 0 0 3px rgba(41,121,255,0.14);
    }
    #cbt-tp-search-clear {
      font-size: 13px; border: none; background: none;
      cursor: pointer; color: var(--cb-text3);
      width: 24px; height: 24px; padding: 0; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      transition: color 0.15s, background 0.15s;
    }
    #cbt-tp-search-clear:hover { color: var(--cb-red); background: rgba(255,61,61,0.1); }

    #cbt-tp-results { }
    .cbt-tp-row {
      display: table; width: 100%;
      border-bottom: 1px solid var(--cb-border);
      height: 38px; margin: 0; box-sizing: border-box;
      transition: background 0.1s;
    }
    .cbt-tp-row:hover { background: #edf2fb; }
    .cbt-tp-row-name {
      display: table-cell; width: 55%; font-size: 13px; font-weight: 700;
      color: var(--cb-text); vertical-align: middle; padding: 3px 4px 3px 12px;
      cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      transition: color 0.15s;
    }
    .cbt-tp-row-name:hover { color: var(--cb-blue) !important; }
    .cbt-tp-row-mid {
      display: table-cell; width: 20%; font-size: 11px; color: var(--cb-text3);
      text-align: center; vertical-align: middle; font-family: var(--cb-mono);
    }
    .cbt-tp-row-rate {
      display: table-cell; width: 25%; font-size: 14px; font-weight: 800;
      text-align: right; vertical-align: middle; padding: 3px 12px 3px 4px;
      font-family: var(--cb-mono); font-variant-numeric: tabular-nums;
    }

    /* section headers in tp results */
    .cbt-search-result-section { }   /* already defined above */

    /* ── DARK MODE — Associate Search ── */
    #cbt-tp.dark {
      background: #0d1117 !important; border-color: #21262d !important;
      box-shadow: 0 8px 32px rgba(0,0,0,0.6) !important;
    }
    #cbt-tp.dark #cbt-tp-header {
      background: linear-gradient(135deg,#0d1117,#161b22) !important;
      border-bottom-color: #21262d !important;
    }
    #cbt-tp.dark #cbt-tp-title { color: #e6edf3 !important; }
    #cbt-tp.dark #cbt-tp-title::before { background: #58a6ff !important; }
    #cbt-tp.dark #cbt-tp-font-dec, #cbt-tp.dark #cbt-tp-font-inc, #cbt-tp.dark #cbt-tp-collapse {
      color: #6e7b8d !important; border-color: rgba(110,123,141,0.2) !important;
    }
    #cbt-tp.dark #cbt-tp-font-dec:hover, #cbt-tp.dark #cbt-tp-font-inc:hover, #cbt-tp.dark #cbt-tp-collapse:hover {
      background: #58a6ff !important; color: #fff !important; border-color: #58a6ff !important;
    }
    #cbt-tp.dark #cbt-tp-body {
      background: #0d1117 !important; scrollbar-color: #21262d transparent !important;
    }
    #cbt-tp.dark #cbt-tp-body > div:first-child {
      background: #161b22 !important; border-bottom-color: #21262d !important;
    }
    #cbt-tp.dark #cbt-tp-search-input {
      background-color: #0d1117 !important; border-color: #21262d !important; color: #c9d1d9 !important;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236e7b8d' stroke-width='2.5' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E") !important;
    }
    #cbt-tp.dark #cbt-tp-search-input:focus {
      border-color: #58a6ff !important;
      box-shadow: 0 0 0 3px rgba(88,166,255,0.14) !important;
    }
    #cbt-tp.dark .cbt-tp-row { border-bottom-color: #21262d !important; }
    #cbt-tp.dark .cbt-tp-row:hover { background: #1c2333 !important; }
    #cbt-tp.dark .cbt-tp-row-name { color: #c9d1d9 !important; }
    #cbt-tp.dark .cbt-tp-row-name:hover { color: #58a6ff !important; }
    #cbt-tp.dark .cbt-tp-row-mid { color: #7a8fa3 !important; }
    #cbt-tp.dark .cbt-search-result-section {
      background: linear-gradient(180deg,#1a2233,#161b22) !important;
      border-top-color: #58a6ff !important; border-bottom-color: #21262d !important; color: #8faac0 !important;
    }
    #cbt-tp.dark .cbt-search-row { border-bottom-color: #21262d !important; }
    #cbt-tp.dark .cbt-search-row:hover { background: #1c2333 !important; }
    #cbt-tp.dark .cbt-search-row-name { color: #c9d1d9 !important; }
    #cbt-tp.dark .cbt-search-row-name:hover { color: #58a6ff !important; }
    #cbt-tp.dark .cbt-search-row-mid { color: #7a8fa3 !important; }
    #cbt-tp.dark .cbt-hist-rate.good  { color: #3fb950 !important; background: rgba(0,200,83,0.07) !important; }
    #cbt-tp.dark .cbt-hist-rate.warn  { color: #e3b341 !important; background: rgba(255,171,0,0.07) !important; }
    #cbt-tp.dark .cbt-hist-rate.alert { color: #f85149 !important; background: rgba(255,61,61,0.07) !important; }

    /* ── UI polish (v21.10) ── */
    @keyframes cbtFadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
    #cbt-panel, #cbt-tp { animation: cbtFadeIn 0.28s ease-out; }

    /* row hover: left accent bar, no layout shift */
    #cbt-table tbody tr:hover td:first-child, #cbt-hist-table tbody tr:hover td:first-child,
    #cbt-weekly-table tbody tr:hover td:first-child, #cbt-names-table tbody tr:hover td:first-child {
      box-shadow: inset 3px 0 0 var(--cb-blue);
    }
    #cbt-panel.dark #cbt-table tbody tr:hover td:first-child, #cbt-panel.dark #cbt-hist-table tbody tr:hover td:first-child,
    #cbt-panel.dark #cbt-weekly-table tbody tr:hover td:first-child, #cbt-panel.dark #cbt-names-table tbody tr:hover td:first-child {
      box-shadow: inset 3px 0 0 #58a6ff;
    }
    .cbt-search-row:hover .cbt-search-row-name, .cbt-tp-row:hover .cbt-tp-row-name {
      box-shadow: inset 3px 0 0 var(--cb-blue);
    }
    #cbt-panel.dark .cbt-search-row:hover .cbt-search-row-name,
    #cbt-tp.dark .cbt-search-row:hover .cbt-search-row-name,
    #cbt-tp.dark .cbt-tp-row:hover .cbt-tp-row-name {
      box-shadow: inset 3px 0 0 #58a6ff;
    }

    /* stat card hover tint */
    .cbt-stat-card { transition: background 0.15s; }
    .cbt-stat-card:hover { background: rgba(41,121,255,0.06); }
    #cbt-panel.dark .cbt-stat-card:hover { background: rgba(88,166,255,0.07) !important; }
    /* v23.9.252: the #cbt-panel-copy placeholder CSS is REMOVED — the
       copy bar sat at the bottom of task and Packages pages (it was
       shown by detachMainPanel, which only ever runs off /dash). The
       dashboard appears only on the main /dash page now. */
    /* live pulse next to the updated timestamp */
    #cbt-updated::before {
      content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%;
      background: var(--cb-green); margin-right: 5px; vertical-align: middle;
      animation: cbt-live-blink 2s infinite;
    }
    @keyframes cbt-live-blink { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

    /* Inline copy confirmation: the clicked name turns green and a
       small "Copied" tag appears right beside it */
    .cbt-copied-name, .cbt-copied-name:hover { color: #0a9e43 !important; }
    #cbt-panel.dark .cbt-copied-name, #cbt-panel.dark .cbt-copied-name:hover,
    #cbt-tp.dark .cbt-copied-name, #cbt-tp.dark .cbt-copied-name:hover { color: #3fb950 !important; }
    .cbt-copied-tag {
      display: inline-block; margin-left: 6px; padding: 1px 7px;
      background: #00c853; color: #fff; font-size: 10px; font-weight: 800;
      border-radius: 5px; letter-spacing: .04em; text-transform: uppercase;
      vertical-align: middle; pointer-events: none;
      animation: cbt-tag-in .15s ease-out;
    }
    @keyframes cbt-tag-in { from { opacity: 0; transform: translateX(-3px); } to { opacity: 1; transform: none; } }

    /* ══════════════════════════════════════
       UNIFORM ROW GEOMETRY
       Live, Today, Weekly and Hall of Fame rows all share one fixed height,
       padding and vertical alignment. A SLOW row carries an extra inline
       badge, which previously grew the row; with the height fixed and the
       badge given line-height:1 it can no longer do that. Heights are in px
       inside the zoomed body, so they scale proportionally at every size.
    ══════════════════════════════════════ */
    #cbt-table tbody tr, #cbt-hist-table tbody tr,
    #cbt-weekly-table tbody tr, #cbt-hof-table tbody tr {
      height: 48px !important;
    }
    #cbt-table tbody td, #cbt-hist-table tbody td,
    #cbt-weekly-table tbody td, #cbt-hof-table tbody td {
      height: 48px !important; padding: 0 10px !important;
      vertical-align: middle !important; line-height: 1.3 !important;
      box-sizing: border-box; overflow: hidden;
    }
    /* A cell's height property is only a MINIMUM — content taller than it
       still grows the row, which is why the two-line Live cell stayed taller than
       the single-line Today / Weekly / Fastest cells. Every first cell now
       wraps its content in this fixed-height box instead, so all four tables
       resolve to exactly the same row geometry no matter what is inside. */
    .cbt-cw {
      display: flex; flex-direction: column; justify-content: center;
      width: 100%; min-width: 0;
      height: 40px; min-height: 40px; max-height: 40px;
      overflow: hidden; box-sizing: border-box;
    }

    /* ═══════════════════════════════════════════════════════════════
       LIVE TAB — HARD UNIFORM ROW GEOMETRY
       ---------------------------------------------------------------
       A native HTML table row can grow beyond its requested height when
       content needs more room. That is why SLOW rows could become taller than
       normal rows even though both requested 48px.

       Live now uses one strict 3-column grid for BOTH its header and every
       body row. Every body row is exactly 48px high and exactly 100% wide.
       Badge/color/text content is contained INSIDE that geometry and cannot
       resize the row.
    ═══════════════════════════════════════════════════════════════ */
    #cbt-table {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
      table-layout: fixed !important;
      border-collapse: collapse !important;
      box-sizing: border-box !important;
    }
    #cbt-table thead,
    #cbt-table tbody {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    #cbt-table thead tr,
    #cbt-table tbody tr {
      display: grid !important;
      grid-template-columns: minmax(0,40%) minmax(0,30%) minmax(0,30%) !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    #cbt-table tbody tr {
      height: 48px !important;
      min-height: 48px !important;
      max-height: 48px !important;
      overflow: hidden !important;
    }
    #cbt-table thead th,
    #cbt-table tbody td {
      width: auto !important;
      min-width: 0 !important;
      max-width: none !important;
      box-sizing: border-box !important;
      margin: 0 !important;
    }
    #cbt-table tbody td {
      height: 48px !important;
      min-height: 48px !important;
      max-height: 48px !important;
      padding: 0 10px !important;
      display: flex !important;
      align-items: center !important;
      overflow: hidden !important;
      line-height: 1.3 !important;
    }
    #cbt-table tbody td:first-child {
      justify-content: flex-start !important;
      text-align: left !important;
    }
    #cbt-table tbody td:nth-child(2),
    #cbt-table tbody td:nth-child(3) {
      justify-content: center !important;
      text-align: center !important;
    }
    #cbt-table tbody td:nth-child(2) {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      text-align: center !important;
    }
    #cbt-table tbody td:nth-child(2) .cbt-elapsed,
    #cbt-table tbody td:nth-child(2) .cbt-elapsed.warn,
    #cbt-table tbody td:nth-child(2) .cbt-elapsed.alert {
      margin-left: auto !important;
      margin-right: auto !important;
      transform: none !important;
      left: auto !important;
      right: auto !important;
    }
    #cbt-table .cbt-cw {
      width: 100% !important;
      height: 40px !important;
      min-height: 40px !important;
      max-height: 40px !important;
      overflow: hidden !important;
      box-sizing: border-box !important;
      flex: 0 1 auto !important;
    }
    #cbt-table .cbt-cw-top {
      width: 100% !important;
      height: 18px !important;
      min-height: 18px !important;
      max-height: 18px !important;
      overflow: hidden !important;
      box-sizing: border-box !important;
    }
    #cbt-table .cbt-live-status-slot {
      height: 16px !important;
      min-height: 16px !important;
      max-height: 16px !important;
      overflow: hidden !important;
      flex: 0 0 auto !important;
    }
    #cbt-table .cbt-slow-alert {
      height: 16px !important;
      min-height: 16px !important;
      max-height: 16px !important;
      line-height: 16px !important;
      padding: 0 !important;
      margin: 0 !important;
      box-sizing: border-box !important;
      transform: none !important;
      position: static !important;
    }
    #cbt-table .cbt-assoc,
    #cbt-table .cbt-ref,
    #cbt-table .cbt-rate {
      max-height: 18px !important;
      box-sizing: border-box !important;
    }
    #cbt-table .cbt-elapsed {
      width: 58px !important;
      min-width: 58px !important;
      max-width: 58px !important;
      height: 22px !important;
      min-height: 22px !important;
      max-height: 22px !important;
      margin-left: auto !important;
      margin-right: auto !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      text-align: center !important;
      padding: 0 !important;
      line-height: 22px !important;
      box-sizing: border-box !important;
      transform: none !important;
    }

    /* Live first-column geometry is identical for every rate state.
       The SLOW badge sits immediately beside the associate name, but the
       fixed-height wrapper keeps red/yellow/green rows exactly the same size.
       Rows without a badge do not reserve a fake empty status column. */
    .cbt-cw-top {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 5px;
      width: 100%;
      min-width: 0;
      height: 18px;
      box-sizing: border-box;
      overflow: hidden;
    }
    .cbt-cw-top .cbt-assoc {
      flex: 0 1 auto;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0;
    }
    .cbt-live-status-slot {
      flex: 0 0 auto;
      height: 18px;
      display: inline-flex; align-items: center; justify-content: flex-start;
      overflow: visible; box-sizing: border-box;
    }
    .cbt-cw .cbt-ref { display: block; margin-top: 1px !important; }
    /* consistent type sizing for every value in a row */
    #cbt-table tbody td .cbt-assoc, #cbt-hist-table tbody td .cbt-assoc,
    #cbt-weekly-table tbody td .cbt-assoc, #cbt-hof-table tbody td .cbt-assoc {
      font-size: 14px !important; font-weight: 700 !important; line-height: 1.3 !important;
    }
    #cbt-table tbody td .cbt-ref, #cbt-hof-table tbody td .cbt-ref {
      font-size: 10px !important; line-height: 1.2 !important; margin-top: 0 !important;
    }
    #cbt-table tbody td .cbt-elapsed, #cbt-table tbody td .cbt-rate,
    #cbt-hist-table tbody td .cbt-hist-meta, #cbt-hist-table tbody td .cbt-hist-rate,
    #cbt-weekly-table tbody td .cbt-hist-meta, #cbt-weekly-table tbody td .cbt-hist-rate,
    #cbt-hof-table tbody td .cbt-hist-meta, #cbt-hof-table tbody td .cbt-hist-rate {
      line-height: 1.3 !important; vertical-align: middle !important;
    }

    /* Search-result rows and Names use the same physical row height as the
       four data tables. This keeps a filtered/cross-tab result from looking
       shorter, taller or offset when it appears underneath the main table. */
    #cbt-names-table tbody tr, .cbt-search-row {
      height: 48px !important; min-height: 48px !important; box-sizing: border-box;
    }
    #cbt-names-table tbody td {
      height: 48px !important; padding: 0 10px !important;
      vertical-align: middle !important; line-height: 1.3 !important; box-sizing: border-box;
    }
    .cbt-search-row {
      display: grid !important; grid-template-columns: 40% 40% 20%;
      width: 100% !important; margin: 0 !important; padding: 0 !important;
      align-items: stretch; overflow: hidden;
    }
    .cbt-search-row-name, .cbt-search-row-mid, .cbt-search-row-rate {
      display: flex !important; align-items: center; height: 48px !important;
      box-sizing: border-box; min-width: 0; overflow: hidden;
    }
    .cbt-search-row-name { width: auto !important; padding: 0 10px !important; text-overflow: ellipsis; white-space: nowrap; }
    .cbt-search-row-mid  { width: auto !important; padding: 0 6px !important; justify-content: center; text-overflow: ellipsis; white-space: nowrap; }
    .cbt-search-row-rate {
      width: auto !important; padding: 0 10px !important;
      justify-content: center; white-space: nowrap;
      background: transparent !important; color: inherit;
    }
    .cbt-search-row-rate > .cbt-hist-rate {
      flex: 0 0 38px;
      width: 38px; min-width: 38px; height: 24px;
      display: inline-flex !important;
      align-items: center; justify-content: center;
      padding: 0 !important; line-height: 1 !important;
      text-align: center;
    }


    /* Stable column geometry on every summary table. Filtering now changes
       only which rows are visible; it cannot change column width or row width. */
    #cbt-hist-table, #cbt-weekly-table, #cbt-names-table { width: 100%; table-layout: fixed; }
    #cbt-hist-table th:nth-child(1), #cbt-hist-table td:nth-child(1) { width: 40%; }
    #cbt-hist-table th:nth-child(2), #cbt-hist-table td:nth-child(2) { width: 20%; }
    #cbt-hist-table th:nth-child(3), #cbt-hist-table td:nth-child(3) { width: 20%; }
    #cbt-hist-table th:nth-child(4), #cbt-hist-table td:nth-child(4) { width: 20%; }
    #cbt-weekly-table th:nth-child(1), #cbt-weekly-table td:nth-child(1) { width: 34%; }
    #cbt-weekly-table th:nth-child(2), #cbt-weekly-table td:nth-child(2) { width: 11%; }
    #cbt-weekly-table th:nth-child(3), #cbt-weekly-table td:nth-child(3) { width: 12%; }
    #cbt-weekly-table th:nth-child(4), #cbt-weekly-table td:nth-child(4) { width: 15%; }
    #cbt-weekly-table th:nth-child(5), #cbt-weekly-table td:nth-child(5) { width: 16%; }
    #cbt-weekly-table th:nth-child(6), #cbt-weekly-table td:nth-child(6) { width: 12%; }

    /* ══════════════════════════════════════
       HALL OF FAME
    ══════════════════════════════════════ */
    /* Every tab view is pinned to the panel's width so switching tabs can
       never widen, narrow or shift the dashboard. The Fastest table has the
       most columns, so it scrolls internally rather than pushing outward. */
    #cbt-live-view, #cbt-history-view, #cbt-weekly-view,
    #cbt-names-view, #cbt-hof-view {
      width: 100%; max-width: 100%; box-sizing: border-box;
    }
    #cbt-hof-view { overflow-x: auto; }
    #cbt-hof-table { width: 100%; max-width: 100%; table-layout: fixed; border-collapse: collapse; }
    #cbt-hof-table th:nth-child(1), #cbt-hof-table td:nth-child(1) { width: 36%; }
    #cbt-hof-table th:nth-child(2), #cbt-hof-table td:nth-child(2) { width: 14%; }
    #cbt-hof-table th:nth-child(3), #cbt-hof-table td:nth-child(3) { width: 14%; }
    #cbt-hof-table th:nth-child(4), #cbt-hof-table td:nth-child(4) { width: 18%; }
    #cbt-hof-table th:nth-child(5), #cbt-hof-table td:nth-child(5) { width: 18%; }
    #cbt-hof-table thead tr {
      border-bottom: 2px solid var(--cb-border); background: #f8fafc;
      position: sticky; top: 0; z-index: 1;
    }
    #cbt-hof-table th {
      color: var(--cb-text2); font-weight: 700; font-size: 10px;
      text-transform: uppercase; letter-spacing: 0.06em;
      padding: 8px 6px; text-align: center; background: #f8fafc; white-space: nowrap;
      /* short titles plus clipping: at larger sizes a heading now truncates
         inside its own column instead of running into the next one */
      overflow: hidden; text-overflow: ellipsis; max-width: 0;
    }
    #cbt-hof-table th:first-child, #cbt-hof-table td:first-child { text-align: left; }
    #cbt-hof-table td {
      border-bottom: 1px solid var(--cb-border); text-align: center;
      font-size: 14px; color: var(--cb-text);
    }
    #cbt-hof-table tbody tr:last-child td { border-bottom: none; }
    #cbt-hof-table tbody tr:nth-child(even) td { background: var(--cb-row-alt); }
    #cbt-hof-table tbody tr:hover td { background: #edf2fb !important; }
    #cbt-hof-table tbody tr:hover td:first-child { box-shadow: inset 3px 0 0 var(--cb-blue); }
    /* the podium */
    #cbt-hof-table tbody tr.cbt-hof-1 td { background: linear-gradient(90deg, rgba(212,160,23,.20), rgba(212,160,23,.02) 60%) !important; }
    #cbt-hof-table tbody tr.cbt-hof-2 td { background: linear-gradient(90deg, rgba(154,171,184,.20), rgba(154,171,184,.02) 60%) !important; }
    #cbt-hof-table tbody tr.cbt-hof-3 td { background: linear-gradient(90deg, rgba(184,115,51,.18), rgba(184,115,51,.02) 60%) !important; }
    #cbt-hof-table tbody tr.cbt-hof-1 .cbt-assoc,
    #cbt-hof-table tbody tr.cbt-hof-2 .cbt-assoc,
    #cbt-hof-table tbody tr.cbt-hof-3 .cbt-assoc { font-weight: 700 !important; }
    .cbt-hof-peak {
      font-family: var(--cb-mono); font-size: 15px; font-weight: 800;
      font-variant-numeric: tabular-nums; color: #0a6e2e;
      background: rgba(0,200,83,.10); padding: 2px 8px; border-radius: 4px; display: inline-block;
    }
    .cbt-hof-when { font-size: 11px; color: var(--cb-text3); font-variant-numeric: tabular-nums; white-space: nowrap; }
    #cbt-hof-empty {
      display: none; text-align: center; color: var(--cb-text3);
      padding: 16px 12px; font-style: italic; font-size: 13px; line-height: 1.5;
    }
    /* night mode */
    #cbt-panel.dark #cbt-hof-table thead tr { background: #161b22 !important; border-bottom-color: #21262d !important; }
    #cbt-panel.dark #cbt-hof-table th { background: #161b22 !important; color: #8faac0 !important; }
    #cbt-panel.dark #cbt-hof-table td { color: #c9d1d9 !important; border-bottom-color: #21262d !important; }
    #cbt-panel.dark #cbt-hof-table tbody tr:nth-child(even) td { background: #161b22 !important; }
    #cbt-panel.dark #cbt-hof-table tbody tr:hover td { background: #1c2333 !important; }
    #cbt-panel.dark #cbt-hof-table tbody tr:hover td:first-child { box-shadow: inset 3px 0 0 #58a6ff; }
    #cbt-panel.dark #cbt-hof-table tbody tr.cbt-hof-1 td { background: linear-gradient(90deg, rgba(246,211,101,.18), rgba(246,211,101,.02) 60%) !important; }
    #cbt-panel.dark #cbt-hof-table tbody tr.cbt-hof-2 td { background: linear-gradient(90deg, rgba(208,216,224,.16), rgba(208,216,224,.02) 60%) !important; }
    #cbt-panel.dark #cbt-hof-table tbody tr.cbt-hof-3 td { background: linear-gradient(90deg, rgba(232,185,122,.16), rgba(232,185,122,.02) 60%) !important; }
    #cbt-panel.dark .cbt-hof-peak { color: #3fb950 !important; background: rgba(0,200,83,.07) !important; }
    #cbt-panel.dark .cbt-hof-when { color: #7a8fa3 !important; }
    #cbt-panel.dark #cbt-hof-empty { color: #6e7b8d !important; }
    /* v23.9.243: these three used to carry inline colours in buildPanel,
       which beat the dark-mode stylesheet and left them unreadable in dark
       mode. The colours live here now (light values unchanged). */
    #cbt-names-count { color: #5a7a96; }
    #cbt-panel.dark #cbt-names-count { color: #8faac0 !important; }
    #cbt-names-empty { color: #aaa; }
    #cbt-panel.dark #cbt-names-empty { color: #8b9bab !important; }
    #cbt-hof-note { color: #888; }
    #cbt-panel.dark #cbt-hof-note { color: #7a8fa3 !important; }


    /* ══════════════════════════════════════
       QR CODE FROM SELECTED TEXT
    ══════════════════════════════════════ */
    #cbt-qr-overlay {
      position: fixed; inset: 0; z-index: 2147483646;
      background: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      padding: 16px;
      box-sizing: border-box;
      font-family: var(--cb-sans);
      pointer-events: none;
    }

    /* QR popup snaps only along the bottom row (left / center / right).
       A drag dropped in the middle third of the screen lands on
       bottom-center. No free-floating coordinates are kept, which makes
       placement stable. */
    #cbt-qr-overlay[data-qr-pos="bottom-left"]   { align-items:flex-end; justify-content:flex-start; }
    #cbt-qr-overlay[data-qr-pos="bottom-center"] { align-items:flex-end; justify-content:center; }
    #cbt-qr-overlay[data-qr-pos="bottom-right"]  { align-items:flex-end; justify-content:flex-end; }
    #cbt-qr-card {
      pointer-events: auto;
      background: #ffffff !important;
      border: 1px solid #d8e0e8;
      border-radius: 10px;
      width: 340px;
      box-sizing: border-box;
      max-width: calc(100vw - 20px);
      box-shadow: 0 8px 24px rgba(13,27,42,0.18), 0 2px 7px rgba(13,27,42,0.10);
      overflow: hidden;
      animation: cbtQrCornerIn .12s ease-out;
    }
    @keyframes cbtQrCornerIn {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    /* v23.9.253: the two QR branding rules that were here are REMOVED
       — v244 removed the branding line from both QR popups, so they
       styled nothing. */
    #cbt-qr-head {
      position: relative;
      display: flex; align-items: center; justify-content: space-between;
      min-height: 28px;
      padding: 7px 11px; background: #f7f9fb;
      border-bottom: 1px solid #e1e7ee;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }
    #cbt-qr-head:active { cursor: grabbing; }
    #cbt-qr-title {
      position: absolute;
      left: 50%; top: 50%;
      transform: translate(-50%, -50%);
      font-size: 15px; font-weight: 800; color: #0d1b2a;
      letter-spacing: .045em; text-transform: uppercase;
      display: flex; align-items: center; gap: 6px;
      white-space: nowrap;
      pointer-events: none;
    }
    #cbt-qr-left,
    #cbt-qr-right {
      cursor: pointer;
      border: none;
      background: transparent;
      color: #66788a;
      width: 28px;
      height: 28px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      line-height: 1;
      transition: color .12s, background .12s, opacity .12s;
    }
    #cbt-qr-left,
    #cbt-qr-right {
      font-size: 18px;
      font-weight: 900;
    }
    #cbt-qr-left:hover:not(:disabled),
    #cbt-qr-right:hover:not(:disabled) {
      color: var(--cb-blue);
      background: rgba(41,121,255,.08);
    }
    #cbt-qr-left:disabled,
    #cbt-qr-right:disabled {
      cursor: default;
      opacity: .28;
    }
    #cbt-qr-head-left,
    #cbt-qr-head-right {
      display: flex;
      align-items: center;
      z-index: 1;
    }
    #cbt-qr-canvas-wrap {
      display: flex; align-items: center; justify-content: center;
      padding: 14px 14px 9px;
      background: #ffffff;
    }
    #cbt-qr-svg {
      width: 260px;
      height: 260px;
      border-radius: 5px;
      display: block;
      background: #ffffff;
      overflow: hidden;
    }
    #cbt-qr-svg svg {
      display: block;
      width: 100%;
      height: 100%;
      background: #ffffff;
      shape-rendering: crispEdges;
    }
    #cbt-qr-err {
      display: none; color: var(--cb-red); font-size: 12px; font-weight: 700;
      text-align: center; padding: 0 10px 5px;
    }
    #cbt-qr-input {
      display: block; width: calc(100% - 24px); box-sizing: border-box;
      margin: 0 12px 14px; padding: 9px 12px;
      min-height: 44px;
      border: 1px solid #d8e0e8; border-radius: 7px;
      font-size: 20px; font-weight: 700; letter-spacing: .01em;
      font-family: var(--cb-mono); color: #152536;
      background: #ffffff;
      outline: none; text-align: center;
      transition: border-color .12s, box-shadow .12s;
    }
    #cbt-qr-input:focus {
      border-color: var(--cb-blue);
      box-shadow: 0 0 0 2px rgba(41,121,255,.12);
    }


    /* ══════════════════════════════════════
       AUTO FORCE ASSIGN
    ══════════════════════════════════════ */
    #cbt-afa-btn {
      cursor: pointer; font-size: 11px !important; font-weight: 800;
      letter-spacing: .04em; padding: 3px 9px !important;
      color: #fff !important; background: var(--cb-blue);
      border: 1px solid var(--cb-blue) !important; border-radius: 5px;
      transition: all .15s; white-space: nowrap;
    }
    #cbt-afa-btn:hover { background: var(--cb-blue-dim); border-color: var(--cb-blue-dim) !important; }
    #cbt-afa-btn.busy { background: var(--cb-amber); border-color: var(--cb-amber) !important; color: #3a2600 !important; }

    #cbt-afa-overlay {
      position: fixed; inset: 0; z-index: 2147483645;
      background: rgba(13,27,42,.45);
      display: flex; align-items: center; justify-content: center;
      font-family: var(--cb-sans); animation: cbtFadeIn .15s ease-out;
    }
    #cbt-afa-card {
      background: #fff; border-radius: 14px; width: 520px; max-width: 92vw;
      box-shadow: 0 20px 60px rgba(13,27,42,.35), 0 4px 16px rgba(13,27,42,.2);
      overflow: hidden; display: flex; flex-direction: column; max-height: 82vh;
    }
    #cbt-afa-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 13px 18px; background: #f0f4f8; border-bottom: 1px solid var(--cb-border);
    }
    #cbt-afa-title {
      font-size: 13px; font-weight: 800; color: var(--cb-navy);
      letter-spacing: .05em; text-transform: uppercase;
      display: flex; align-items: center; gap: 8px;
    }
    #cbt-afa-title::before { content: ''; width: 3px; height: 14px; background: var(--cb-blue); border-radius: 2px; }
    #cbt-afa-x {
      cursor: pointer; border: none; background: none; color: var(--cb-text3);
      font-size: 15px; width: 26px; height: 26px; border-radius: 50%; padding: 0;
      display: flex; align-items: center; justify-content: center; transition: all .15s;
    }
    #cbt-afa-x:hover { color: var(--cb-red); background: rgba(255,61,61,.1); }
    #cbt-afa-body { padding: 16px 18px; overflow-y: auto; color: var(--cb-text); font-size: 13px; line-height: 1.6; }
    #cbt-afa-lead { font-size: 14px; margin-bottom: 12px; }
    #cbt-afa-lead b { color: var(--cb-navy); font-size: 17px; }
    .cbt-afa-list {
      border: 1px solid var(--cb-border); border-radius: 8px;
      max-height: 136px; overflow-y: auto; background: var(--cb-row-alt);
    }
    .cbt-afa-row {
      display: flex; align-items: center; gap: 10px;
      padding: 7px 12px; border-bottom: 1px solid var(--cb-border);
      font-family: var(--cb-mono); font-size: 12px;
    }
    .cbt-afa-row:last-child { border-bottom: none; }
    .cbt-afa-ref { font-weight: 800; color: var(--cb-navy); min-width: 74px; }
    .cbt-afa-msg { color: var(--cb-text2); font-family: var(--cb-sans); flex: 1; }
    .cbt-afa-row.ok   .cbt-afa-msg { color: #0a6e2e; font-weight: 700; }
    .cbt-afa-row.bad  .cbt-afa-msg { color: #8b0000; font-weight: 700; }
    .cbt-afa-row.skip .cbt-afa-msg { color: #7a4f00; font-weight: 700; }
    .cbt-afa-warn {
      background: rgba(255,171,0,.12); border: 1px solid rgba(255,171,0,.5);
      color: #7a4f00; border-radius: 8px; padding: 9px 12px; margin-top: 12px;
      font-size: 12px; font-weight: 600;
    }
    #cbt-afa-bar {
      height: 8px; background: var(--cb-border); border-radius: 5px;
      overflow: hidden; margin: 6px 0 14px;
    }
    #cbt-afa-fill { height: 100%; width: 0%; background: var(--cb-blue); transition: width .25s ease-out; }
    #cbt-afa-foot {
      display: flex; justify-content: flex-end; gap: 9px;
      padding: 13px 18px; background: #f8fafc; border-top: 1px solid var(--cb-border);
    }
    .cbt-afa-act {
      cursor: pointer; font-size: 13px; font-weight: 700; padding: 8px 16px;
      border-radius: 8px; border: 1.5px solid var(--cb-border);
      background: #fff; color: var(--cb-text2); transition: all .15s;
    }
    .cbt-afa-act:hover { background: var(--cb-border); }
    .cbt-afa-act.go { background: var(--cb-blue); border-color: var(--cb-blue); color: #fff; }
    .cbt-afa-act.go:hover { background: var(--cb-blue-dim); border-color: var(--cb-blue-dim); }
    .cbt-afa-act.stop { background: var(--cb-red); border-color: var(--cb-red); color: #fff; }
    .cbt-afa-act.stop:hover { filter: brightness(.9); }
    .cbt-afa-act:disabled {
      opacity: .42; cursor: not-allowed; filter: grayscale(.15);
    }
    .cbt-afa-act:disabled:hover {
      background: inherit; border-color: inherit;
    }
    .cbt-afa-action-block {
      margin-top: 10px; padding: 11px 13px; border-radius: 8px;
      border: 1.5px solid var(--cb-border); background: var(--cb-row-alt);
      display: grid;
      grid-template-columns: 175px minmax(0, 1fr);
      align-items: center;
      column-gap: 10px;
    }
    .cbt-afa-action-block:first-of-type { margin-top: 12px; }
    .cbt-afa-action-block.off { opacity: .55; }
    .cbt-afa-action-btn {
      width: 175px !important;
      min-width: 175px !important;
      max-width: 175px !important;
      height: 40px !important;
      min-height: 40px !important;
      max-height: 40px !important;
      padding: 0 14px !important;
      margin: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      text-align: left !important;
      white-space: nowrap;
      flex-shrink: 0;
      box-sizing: border-box !important;
      line-height: 1 !important;
    }
    .cbt-afa-action-copy {
      min-width: 0;
      align-self: center;
      font-size: 12px; line-height: 1.45; color: var(--cb-text2);
      overflow-wrap: anywhere;
      word-break: normal;
    }

    /* Missing Package QR is a read-only helper inside the existing Run menu.
       It intentionally uses the same red alert language as the dashboard. */
    .cbt-afa-missing-btn {
      background: #d93025 !important;
      border-color: #d93025 !important;
      color: #ffffff !important;
      font-size: 12px !important;
      overflow: hidden !important;
      text-overflow: clip !important;
    }
    /* The Missing action has a longer label than the other actions. Give its
       grid column enough room so "Check Missing Package QR" is never clipped. */
    #cbt-afa-missing-block {
      grid-template-columns: 175px minmax(0, 1fr);
    }
    #cbt-afa-missing-block .cbt-afa-missing-btn {
      width: 175px !important;
      min-width: 175px !important;
      max-width: 175px !important;
      white-space: normal !important;
      line-height: 1.2 !important;
      overflow: visible !important;
    }
    .cbt-afa-missing-btn:hover {
      background: #b3261e !important;
      border-color: #b3261e !important;
    }
    .cbt-afa-missing-triangle {
      display: inline-block;
      margin-right: 7px;
      color: #ffffff;
      font-size: 15px;
      line-height: 1;
      transform: translateY(-1px);
    }
    #cbt-afa-card.cbt-afa-missing-qr-card { width: 980px; box-sizing: border-box; }
    #cbt-afa-card.cbt-afa-missing-qr-card #cbt-afa-title,
    #cbt-afa-card.cbt-afa-missing-qr-card #cbt-afa-bar { white-space: nowrap; flex-wrap: nowrap; }
    .cbt-missing-qr-summary {
      margin-bottom: 10px;
      color: var(--cb-text2);
      font-size: 12px;
      line-height: 1.5;
      text-align: center;
    }
    .cbt-missing-qr-nav {
      display: grid;
      grid-template-columns: 54px 1fr 54px;
      align-items: center;
      width: 100%;
      margin: 2px 0 14px;
      min-height: 38px;
    }
    .cbt-missing-qr-count {
      grid-column: 2;
      justify-self: center;
      font-family: var(--cb-mono);
      font-size: 17px;
      font-weight: 900;
      color: var(--cb-navy);
      white-space: nowrap;
    }
    .cbt-missing-qr-nav-btn {
      width: 42px;
      height: 34px;
      padding: 0;
      border: 1px solid var(--cb-border);
      border-radius: 7px;
      background: var(--cb-row-alt);
      color: var(--cb-navy);
      font-size: 23px;
      font-weight: 900;
      line-height: 1;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .cbt-missing-qr-nav-btn:hover {
      border-color: var(--cb-blue);
      color: var(--cb-blue);
      background: #edf2fb;
    }
    .cbt-missing-qr-prev { grid-column: 1; justify-self: start; }
    .cbt-missing-qr-next { grid-column: 3; justify-self: end; }
    .cbt-missing-qr-grid {
      display: grid;
      grid-template-columns: repeat(2, 260px);
      justify-content: center;
      /* Keep the two scanner targets very far apart so aiming at one QR does
         not easily place the other QR inside the scanner's field of view. */
      column-gap: 400px;
      row-gap: 50px;
      align-items: start;
    }
    .cbt-missing-qr-grid.single {
      grid-template-columns: 260px;
      justify-content: center;
    }
    .cbt-missing-qr-tile {
      border: 1px solid var(--cb-border);
      border-radius: 10px;
      background: #ffffff;
      padding: 12px;
      min-width: 0;
    }
    .cbt-missing-qr-kind {
      font-size: 11px;
      font-weight: 900;
      letter-spacing: .055em;
      text-transform: uppercase;
      color: var(--cb-text2);
      margin-bottom: 7px;
      text-align: center;
      white-space: nowrap;
    }
    .cbt-missing-qr-svg {
      width: 200px;
      min-width: 200px;
      max-width: 200px;
      height: 200px;
      min-height: 200px;
      max-height: 200px;
      aspect-ratio: 1 / 1;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
    }
    .cbt-missing-qr-svg svg {
      display: block;
      width: 100%;
      height: 100%;
      shape-rendering: crispEdges;
    }
    .cbt-missing-qr-value {
      margin-top: 10px;
      padding: 9px 10px;
      border-radius: 6px;
      background: var(--cb-row-alt);
      color: var(--cb-navy);
      font-family: var(--cb-mono);
      font-size: 18px;
      line-height: 1.25;
      font-weight: 900;
      text-align: center;
      white-space: nowrap;
      word-break: normal;
      box-sizing: border-box;
    }
    .cbt-afa-opt {
      display: flex; align-items: flex-start; gap: 9px; cursor: pointer;
      margin-top: 14px; padding: 11px 13px; border-radius: 8px;
      border: 1.5px solid var(--cb-border); background: var(--cb-row-alt);
      font-size: 13px; line-height: 1.5; transition: border-color .15s, background .15s;
    }
    .cbt-afa-opt:hover { border-color: var(--cb-blue); background: #edf2fb; }
    .cbt-afa-opt.off { opacity: .55; cursor: default; }
    .cbt-afa-opt.off:hover { border-color: var(--cb-border); background: var(--cb-row-alt); }
    .cbt-afa-opt input { margin-top: 2px; width: 15px; height: 15px; cursor: pointer; flex-shrink: 0; }
    .cbt-afa-note {
      font-size: 12px; color: var(--cb-text2); line-height: 1.55;
      padding: 8px 13px 0; }

    /* ══════════════════════════════════════
       ASSOCIATE AUTOCOMPLETE (assignment fields)
    ══════════════════════════════════════ */
    #cbt-ac-drop {
      position: fixed; z-index: 2147483647;   /* above any site modal */
      background: #fff; border: 1px solid var(--cb-border); border-radius: 9px;
      box-shadow: 0 12px 36px rgba(13,27,42,.28), 0 2px 8px rgba(13,27,42,.16);
      font-family: var(--cb-sans); overflow: hidden;
      max-height: 268px; overflow-y: auto; min-width: 220px;
      scrollbar-width: thin; scrollbar-color: var(--cb-border) transparent;
    }
    #cbt-ac-drop::-webkit-scrollbar { width: 5px; }
    #cbt-ac-drop::-webkit-scrollbar-thumb { background: var(--cb-border); border-radius: 3px; }
    .cbt-ac-hd {
      font-size: 9px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase;
      color: var(--cb-text2); padding: 8px 12px 6px;
      background: linear-gradient(180deg,#f0f4ff,#f8fafc);
      border-bottom: 1px solid var(--cb-border); position: sticky; top: 0;
    }
    .cbt-ac-item {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 9px 12px; cursor: pointer; border-bottom: 1px solid var(--cb-border);
      transition: background .1s;
    }
    .cbt-ac-item:last-child { border-bottom: none; }
    .cbt-ac-item:hover, .cbt-ac-item.on { background: #edf2fb; box-shadow: inset 3px 0 0 var(--cb-blue); }
    .cbt-ac-nm {
      font-family: var(--cb-mono); font-size: 13px; font-weight: 700; color: var(--cb-text);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cbt-ac-nm mark { background: rgba(41,121,255,.18); color: var(--cb-blue-dim); border-radius: 2px; padding: 0 1px; }
    .cbt-ac-tag { font-size: 10px; font-weight: 700; color: var(--cb-text3); letter-spacing: .05em; text-transform: uppercase; flex-shrink: 0; }
    .cbt-ac-none { padding: 13px 14px; font-size: 13px; color: var(--cb-text3); font-style: italic; text-align: center; }
    .cbt-ac-foot {
      padding: 6px 12px; font-size: 10px; color: var(--cb-text3);
      background: #f8fafc; border-top: 1px solid var(--cb-border); text-align: center;
    }

    /* Navbar: shared outer-control metrics; Run's label is never a second button. */
    #cbt-header { gap: 16px; flex-wrap: wrap; padding: 14px 18px; }
    #cbt-controls { gap: 8px; flex-wrap: wrap; justify-content: flex-end; margin-left: auto; }
    #cbt-panel #cbt-controls > span,
    #cbt-panel #cbt-controls > button {
      display: inline-flex !important; align-items: center; justify-content: center;
      box-sizing: border-box; height: 32px !important; min-height: 32px;
      min-width: 34px; padding: 0 10px !important; border-radius: 6px !important;
      font-size: 13px !important; line-height: 1 !important; font-weight: 700;
      white-space: nowrap; flex-shrink: 0;
      transition: background-color .15s, border-color .15s, box-shadow .15s;
    }
    #cbt-panel #cbt-controls > #cbt-scale-reset { min-width: 54px; font-variant-numeric: tabular-nums; }
    /* v23.9.250: back to the ORIGINAL size — the 124px fixed width from
       v248 made the button BIGGER than it was, and the user does not
       want that ("dont increase the button width or length keep it the
       same size"). The button is fixed at 78px (its original "▶ Run"
       size) so Run and Running render at exactly the same outer width
       and the header never moves. "Running" fits inside 78px because
       the ▶ icon is dropped for that label (see the afaSetBtn call
       sites) and the button's side padding is 5px: "Running" measures
       ~62px at 13px bold + 10px padding + 2px border = ~74px, inside
       78px (measured on DejaVu Sans Bold, the widest font; Segoe UI
       on the user's Windows Chrome renders narrower, so there is more
       headroom in practice). "▶ Run" (~44px text) and "⏹ Stop"
       (~48px text) fit too; "⏹ Stopping…" is transient and may
       ellipsize — the label span keeps its ellipsis safety net. */
    #cbt-panel #cbt-controls > #cbt-afa-btn { width: 78px !important; min-width: 78px !important; max-width: 78px !important; transform: none !important; padding: 0 5px !important; }
    #cbt-panel #cbt-controls > button#cbt-afa-btn {
      appearance:none; font-family:inherit !important; cursor:pointer;
      pointer-events:auto !important; touch-action:manipulation; user-select:none;
    }
    #cbt-panel #cbt-controls > button#cbt-afa-btn:hover { box-shadow:0 0 0 2px rgba(41,121,255,.35); }
    #cbt-panel #cbt-controls > button#cbt-afa-btn:focus-visible { outline:2px solid #2979ff; outline-offset:3px; }
    #cbt-panel #cbt-controls > button#cbt-afa-btn > .cbt-afa-lbl { pointer-events:none; user-select:none; }
    #cbt-panel #cbt-controls #cbt-afa-btn > .cbt-afa-lbl,
    #cbt-panel.dark #cbt-controls #cbt-afa-btn > .cbt-afa-lbl {
      display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border: 0 !important; padding: 0 !important; margin: 0;
      background: transparent !important; box-shadow: none !important; border-radius: 0 !important;
      font-size: inherit; line-height: inherit; color: inherit !important; cursor: inherit;
    }
    #cbt-panel #cbt-controls > #cbt-collapse-btn,
    #cbt-panel.dark #cbt-controls > #cbt-collapse-btn {
      background: #2979ff !important; border-color: #1f63d6 !important;
      color: #fff !important; -webkit-text-fill-color: #fff;
      box-shadow: 0 1px 2px rgba(13,27,42,.12);
    }
    #cbt-panel #cbt-controls > #cbt-collapse-btn:hover,
    #cbt-panel.dark #cbt-controls > #cbt-collapse-btn:hover {
      background: #1f63d6 !important; border-color: #1a54b8 !important;
    }
    #cbt-panel #cbt-controls > #cbt-collapse-btn:active { background: #1c58bd !important; }
    #cbt-panel #cbt-controls > span:focus-visible { outline: 2px solid #2979ff; outline-offset: 3px; }
    /* v23.9.276: dark/light and Search Package header
       buttons blue exactly like Run (same gradient,
       border, hover, active, shadow as #cbt-afa-btn),
       at the user's request (Dec 24, 2026). Same 32px
       header height from the shared controls rule;
       width fits the emoji. Both brightness modes. */
    #cbt-panel #cbt-controls > #cbt-theme-btn,
    #cbt-panel.dark #cbt-controls > #cbt-theme-btn,
    #cbt-panel #cbt-controls > #cbt-search-btn,
    #cbt-panel.dark #cbt-controls > #cbt-search-btn {
      background: linear-gradient(180deg, #3d87ff 0%, #2979ff 100%) !important;
      border: 1px solid #1f63d6 !important;
      color: #FFFFFF !important; -webkit-text-fill-color: #FFFFFF;
      font-size: 14px !important;
      box-shadow: 0 1px 2px rgba(13,27,42,.16);
    }
    #cbt-panel #cbt-controls > #cbt-theme-btn:hover,
    #cbt-panel.dark #cbt-controls > #cbt-theme-btn:hover,
    #cbt-panel #cbt-controls > #cbt-search-btn:hover,
    #cbt-panel.dark #cbt-controls > #cbt-search-btn:hover {
      background: linear-gradient(180deg, #2f7cf5 0%, #1f63d6 100%) !important;
      border-color: #1a54b8 !important; color: #FFFFFF !important;
      box-shadow: 0 3px 10px rgba(41,121,255,.38);
    }
    #cbt-panel #cbt-controls > #cbt-theme-btn:active,
    #cbt-panel #cbt-controls > #cbt-search-btn:active {
      background: linear-gradient(180deg, #2569d8 0%, #1c58bd 100%) !important;
    }

    /* Sort visually so Angular can retain ownership of its repeated DOM nodes. */
    .cbt-task-sort-layout { display: flex !important; flex-direction: column !important; }
    .cbt-task-sort-layout > job-card { flex: 0 0 auto; width: 100%; min-width: 0; }
    .cbt-task-sort-layout > :not(job-card) { order: -1; }
    .cbt-task-sort-layout > .job-card-header { order: -1 !important; }

    /* Tasks containing a package whose Last Known Location starts P-1-H. */
    job-card.cbt-p1h-highlight,
    job-card[data-cbt-p1h="1"],
    job-card.cbt-p1h-highlight > .row,
    job-card[data-cbt-p1h="1"] > .row,
    job-card.cbt-p1h-highlight > div.row > div[class*="col-"],
    job-card[data-cbt-p1h="1"] > div.row > div[class*="col-"] {
      background-color: #fff2a8 !important;
    }
    job-card.cbt-p1h-highlight,
    job-card[data-cbt-p1h="1"] {
      box-shadow: inset 5px 0 0 #f0b400, inset 0 0 0 1px rgba(176,124,0,.34) !important;
    }

    #cbt-header, #cbt-controls { flex-wrap: nowrap !important; }
    #cbt-header { overflow-x: auto; }
    #cbt-title { flex-shrink: 0; white-space: nowrap; }
    #cbt-controls { flex-shrink: 0; }

    /* Viewport safeguards for automatic scaling, without nested body zoom. */
    #cbt-tp, #cbt-afa-card, #cbt-qr-card { overflow: auto !important; }
    #cbt-tp { box-sizing: border-box; }
    #cbt-tp-header, #cbt-tp-body { min-width: 420px; box-sizing: border-box; }
    #cbt-tp-header, #cbt-tp-controls { flex-wrap: nowrap; }
    #cbt-tp-title, #cbt-tp-controls { flex-shrink: 0; white-space: nowrap; }
    #cbt-qr-card, #cbt-afa-card { flex-shrink: 0; }
    #cbt-afa-card { box-sizing: border-box; }
    #cbt-afa-card:not(.cbt-afa-missing-qr-card) { min-height: 0; }
    #cbt-afa-card:not(.cbt-afa-missing-qr-card) #cbt-afa-body { white-space: normal; flex: 1; }
    #cbt-afa-head, #cbt-afa-foot { white-space: nowrap; }
    #cbt-afa-foot { flex-wrap: nowrap; }
    .cbt-missing-qr-tile[data-qr-copy] { cursor: pointer; }
    .cbt-missing-qr-tile[data-qr-copy]:focus-visible { outline: 2px solid #2979ff; outline-offset: 3px; }
    .cbt-missing-qr-value { position: relative; }
    .cbt-missing-qr-value .cbt-copied-tag { position: absolute; right: 4px; bottom: 100%; background: #16803d; color: white; padding: 2px 6px; border-radius: 4px; font-size: 12px; }

    /* Larger dashboard type; fixed row geometry remains identical in every status. */
    #cbt-panel .cbt-tab { font-size: 16px; letter-spacing: .06em; }
    #cbt-panel table th { font-size: 14px; letter-spacing: .06em; white-space: nowrap; }
    #cbt-panel #cbt-live-search-input, #cbt-panel #cbt-hist-search-input,
    #cbt-panel #cbt-search-input, #cbt-panel #cbt-names-search-input { font-size: 18px; }
    #cbt-panel table tbody td .cbt-assoc, #cbt-panel .cbt-name-cell,
    #cbt-panel .cbt-search-row-name { font-size: 20px !important; line-height: 1.25 !important; }
    #cbt-panel table tbody td .cbt-ref { font-size: 13px !important; line-height: 1.2 !important; }
    #cbt-panel table tbody td .cbt-elapsed, #cbt-panel table tbody td .cbt-rate,
    #cbt-panel table tbody td .cbt-hist-rate, #cbt-panel table tbody td .cbt-hist-meta { font-size: 20px !important; }
    #cbt-panel table tbody td { font-size: 18px; }
    #cbt-panel #cbt-table .cbt-cw { height: 44px !important; min-height: 44px !important; max-height: 44px !important; }
    #cbt-panel #cbt-table .cbt-cw-top { height: 24px !important; min-height: 24px !important; max-height: 24px !important; }
    #cbt-panel #cbt-table .cbt-assoc, #cbt-panel #cbt-table .cbt-ref,
    #cbt-panel #cbt-table .cbt-rate { max-height: 24px !important; }
    #cbt-panel #cbt-table .cbt-elapsed { width: 76px !important; min-width: 76px !important; max-width: 76px !important; height: 26px !important; min-height: 26px !important; max-height: 26px !important; line-height: 26px !important; }
    #cbt-panel .cbt-slow-alert { font-size: 11px; }

    /* Rank is an independent, non-shrinking item; only the name may ellipsize. */
    #cbt-panel .cbt-cw { height: 46px !important; min-height: 46px !important; max-height: 46px !important; }
    #cbt-panel .cbt-cw-top, #cbt-panel #cbt-table .cbt-cw-top { height: 30px !important; min-height: 30px !important; max-height: 30px !important; gap: 8px; }
    #cbt-panel .cbt-cw-top > .cbt-rank {
      display: inline-flex; flex: 0 0 28px; width: 28px; min-width: 28px; max-width: 28px;
      height: 28px; min-height: 28px; max-height: 28px; border-radius: 50%;
      box-sizing: border-box; padding: 0; margin: 0; align-items: center; justify-content: center;
      line-height: 1; font-size: 16px; font-variant-numeric: tabular-nums; white-space: nowrap;
      vertical-align: middle; overflow: visible;
    }
    #cbt-panel .cbt-assoc, #cbt-panel .cbt-name-cell, #cbt-panel .cbt-search-row-name, #cbt-tp .cbt-tp-row-name { cursor: default; }

    /* v23.9.257: profile overlay/card styles removed with the profile
       view. Names are no longer clickable (cursor: default above stays). */
    .cbt-ac-nm { overflow: visible; text-overflow: clip; flex-shrink: 0; }
    .cbt-ac-hd, .cbt-ac-foot, .cbt-ac-none { white-space: nowrap; }

    /* Same fixed Live geometry, applied once by CSS instead of thousands of
       inline style writes whenever one rate changes. */
    #cbt-panel #cbt-live-view #cbt-table.cbt-live-geometry thead tr,
    #cbt-panel #cbt-live-view #cbt-table.cbt-live-geometry tbody tr {
      display:grid !important;
      grid-template-columns:minmax(0,40%) minmax(0,30%) minmax(0,30%) !important;
      width:100% !important; max-width:100% !important; box-sizing:border-box !important;
    }
    #cbt-panel #cbt-live-view #cbt-table.cbt-live-geometry tbody tr {
      height:48px !important; min-height:48px !important; max-height:48px !important;
      margin:0 !important; padding:0 !important; overflow:hidden !important;
    }
    #cbt-panel #cbt-live-view #cbt-table.cbt-live-geometry tbody tr > * {
      width:auto !important; min-width:0 !important;
      height:48px !important; min-height:48px !important; max-height:48px !important;
      padding:0 10px !important; margin:0 !important; display:flex !important;
      align-items:center !important; justify-content:center !important;
      overflow:hidden !important; box-sizing:border-box !important;
    }
    #cbt-panel #cbt-live-view #cbt-table.cbt-live-geometry tbody tr > :first-child { justify-content:flex-start !important; }
    #cbt-panel #cbt-live-view #cbt-table.cbt-live-geometry tbody tr > :nth-child(2) .cbt-elapsed {
      display:inline-flex !important; align-items:center !important; justify-content:center !important;
      width:58px !important; min-width:58px !important; max-width:58px !important;
      height:22px !important; min-height:22px !important; max-height:22px !important;
      padding:0 !important; margin-left:auto !important; margin-right:auto !important;
      text-align:center !important; line-height:22px !important; transform:none !important; box-sizing:border-box !important;
    }

  `

  /* Package display only: use UI Grid's own column auto-size handler.
     No package values, filters, links, selection or API requests are changed. */
  var _cbtPackageFitPending = null;
  var _cbtPackageFitState = new WeakMap();
  var _cbtPackageMeasureCanvas = null;
  var _cbtPackageFitLastRun = 0;
  var _cbtPackageNativePending = new WeakMap();

  function cbtPackagePage() {
    return isComoSite() && /\/packages?(?:\/|$)/i.test(location.pathname) && !cbtAuthPage();
  }

  function cbtPackageColumnToken(header) {
    var classes = (header.className || '').split(/\s+/);
    for (var i = 0; i < classes.length; i++) {
      if (/^ui-grid-coluiGrid-[A-Za-z0-9_-]+$/.test(classes[i])) return classes[i];
    }
    return null;
  }

  function cbtPackageTextWidth(text, font) {
    try {
      if (!_cbtPackageMeasureCanvas) _cbtPackageMeasureCanvas = document.createElement('canvas');
      var ctx = _cbtPackageMeasureCanvas.getContext('2d');
      if (ctx) { ctx.font = font; return ctx.measureText(text).width; }
    } catch(e) {}
    // Conservative fallback when canvas is unavailable; IDs use ordinary ASCII.
    return text.length * Math.max(8, (parseFloat(font) || 12) * 0.8);
  }

  function cbtPackageNativeWidth(gridEl, header, width) {
    try {
      var pageWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
      var angularApi = pageWindow.angular;
      if (!angularApi || !angularApi.element) throw new Error('Grid controller unavailable');
      var element = angularApi.element(gridEl);
      var ctrl = element.controller && element.controller('uiGrid');
      var grid = ctrl && ctrl.grid;
      if (!grid || !Array.isArray(grid.columns)) throw new Error('Grid model unavailable');
      var token = cbtPackageColumnToken(header);
      var column = grid.columns.find(function(col) { return token === 'ui-grid-col' + col.uid || /^scannableid$/i.test(String(col.name || '').replace(/\s+/g, '')); });
      if (!column || Number(column.width) >= width) return;
      if ((_cbtPackageNativePending.get(column) || 0) >= width) return;
      _cbtPackageNativePending.set(column, width);
      var update = function() {
        // An async grid update must not refresh a view we already left.
        if (!cbtPackagePage() || !gridEl.isConnected || !header.isConnected) {
          _cbtPackageNativePending.delete(column); return;
        }
        _cbtPackageNativePending.delete(column);
        if (Number(column.width) >= width) return;
        // Only the Scannable ID column is adjusted. Never reduce a manual width.
        column.width = Math.max(width, Number(column.width) || 0, Number(column.drawnWidth) || 0);
        column.hasCustomWidth = true;
        if (column.colDef) column.colDef.width = column.width;
        if (typeof grid.refresh === 'function') {
          var refreshed = grid.refresh();
          if (refreshed && refreshed.catch) refreshed.catch(function(){});
        } else if (typeof grid.queueGridRefresh === 'function') grid.queueGridRefresh();
      };
      var scope = element.scope && element.scope();
      if (scope && scope.$evalAsync) scope.$evalAsync(update);
      else update();
    } catch(e) {
      if (column) _cbtPackageNativePending.delete(column);
      var handle = header.querySelector('.ui-grid-column-resizer.right, [ui-grid-column-resizer]');
      if (handle) handle.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
    }
  }

  function cbtFitPackageIds() {
    if (!cbtPackagePage() || document.hidden) return;
    // Do not compete with UI Grid's filtering while its input is changing.
    var focused = document.activeElement;
    if (focused && focused.matches && focused.matches('input,textarea,select') &&
        focused.closest('.ui-grid, [ui-grid]') && Date.now() - _cbtLastPageMutation < 1000) { /* v23.9.226: was 400ms — do not compete with UI Grid while its filter input is still changing */
      cbtSchedulePackageFit();
      return;
    }
    /* v23.9.226: at most one fit run per second. Each run does layout
       reads and can trigger grid.refresh(), which fires more mutations,
       which scheduled another fit — the fit/refresh loop that froze
       Packages while it was loading or filtering. Inside the window,
       reschedule instead of running. */
    if (Date.now() - _cbtPackageFitLastRun < 1000) { cbtSchedulePackageFit(); return; }
    _cbtPackageFitLastRun = Date.now();
    var headers = document.querySelectorAll('.ui-grid-header-cell');
    for (var i = 0; i < headers.length; i++) {
      var header = headers[i];
      var label = header.querySelector('.ui-grid-header-cell-label');
      var text = (label ? label.textContent : header.textContent || '').replace(/\s+/g, ' ').trim();
      if (!/^scannable\s*id$/i.test(text)) continue;
      var gridEl = header.closest('.ui-grid, [ui-grid]');
      var token = cbtPackageColumnToken(header);
      if (!gridEl || !token) continue;
      var nodes = gridEl.querySelectorAll('.ui-grid-cell.' + token + ' .ui-grid-cell-contents');
      var previous = _cbtPackageFitState.get(header);
      var current = parseFloat(getComputedStyle(header).width) || header.getBoundingClientRect().width || 0;
      /* v23.9.226: cheap skip — if the visible cell set (first/middle/last
         IDs) and header width are unchanged and the header is already wide
         enough, skip the full values.join + per-cell canvas measure. */
      var _cheapKey = nodes.length + '|' + (nodes[0] ? (nodes[0].textContent || '').trim() : '') + '|' + (nodes.length > 2 ? (nodes[Math.floor(nodes.length / 2)].textContent || '').trim() : '') + '|' + (nodes.length ? (nodes[nodes.length - 1].textContent || '').trim() : '') + '|' + Math.round(current);
      if (previous && previous.cheapKey === _cheapKey && current >= previous.needed - 1) continue;
      // Read cheap text first. Grid refreshes and unrelated DOM changes often
      // contain exactly the same IDs; do not remeasure every cell in that case.
      var values = Array.from(nodes, function(node){ return (node.textContent || '').trim(); });
      var sample = nodes.length ? getComputedStyle(nodes[0]) : null;
      var inputKey = values.join('\x1f') + '|' + window.innerWidth + '|' + window.devicePixelRatio + '|' +
        (sample && sample.font) + '|' + (sample && sample.letterSpacing) + '|' +
        (sample && sample.paddingLeft) + '|' + (sample && sample.paddingRight);
      if (previous && previous.inputKey === inputKey) {
        if (current >= previous.needed - 1) continue;
        // A missing controller or an uncommitted Angular render must not
        // trigger repeated auto-size events on every grid mutation.
        if (Date.now() - previous.at < 3000) continue;
        previous.at = Date.now();
        cbtPackageNativeWidth(gridEl, header, previous.needed);
        continue;
      }
      var needed = 420, signature = 'minimum420';
      /* v23.9.223: all grid cells share one font — measure it once from
         the first cell instead of getComputedStyle() per cell, which is
         a forced layout read per cell on every scan. */
      var sharedFont = sample ? (sample.font || ((sample.fontSize || '12px') + ' ' + (sample.fontFamily || 'Arial'))) : null;
      var sharedSpacing = sample ? (parseFloat(sample.letterSpacing) || 0) : 0;
      var sharedPadL = sample ? (parseFloat(sample.paddingLeft) || 5) : 5;
      var sharedPadR = sample ? (parseFloat(sample.paddingRight) || 5) : 5;
      for (var j = 0; j < nodes.length; j++) {
        var value = values[j];
        if (!value) continue;
        var computed = sharedFont ? null : getComputedStyle(nodes[j]);
        var font = sharedFont || (computed.font || ((computed.fontSize || '12px') + ' ' + (computed.fontFamily || 'Arial')));
        var spacing = sharedFont ? sharedSpacing : (parseFloat(computed.letterSpacing) || 0);
        var padL = sharedFont ? sharedPadL : (parseFloat(computed.paddingLeft) || 5);
        var padR = sharedFont ? sharedPadR : (parseFloat(computed.paddingRight) || 5);
        // Padding and a spare character keep the final digit safely visible.
        var pixels = Math.ceil(cbtPackageTextWidth(value, font) + Math.max(0, value.length - 1) * spacing +
          padL + padR + 16);
        if (pixels > needed) { needed = pixels; signature = value + '|' + font + '|' + spacing; }
      }
      // CSS pixels match UI Grid widths even when browser zoom changes screen geometry.
      _cbtPackageFitState.set(header, { inputKey: inputKey, needed: needed, signature: signature, at: Date.now(), cheapKey: _cheapKey });
      if (current >= needed - 1) continue;
      cbtPackageNativeWidth(gridEl, header, needed);
    }
  }

  function cbtSchedulePackageFit() {
    /* v23.9.228: Packages fitting is NOT dashboard work — the Packages
       page is separate from the dashboard panel, so it runs while
       collapsed too (still 1s debounced, still throttled to one run
       per second in cbtFitPackageIds). */
    if (!cbtPackagePage() || _cbtPackageFitPending !== null) return;
    _cbtPackageFitPending = setTimeout(function() {
      _cbtPackageFitPending = null;
      try { cbtFitPackageIds(); } catch(e) {}
    }, 1000);  /* v23.9.226: fixed 1s — the old 500-1000ms delay let fits chain every ~500ms while the grid kept mutating */
  }

  /* ══════════════════════════════════════════
     PART 1 — EARLIEST TASK SORTING
  ══════════════════════════════════════════ */
  var _sortObserver = null, _attached = null;

  /* Collapses a burst of MutationObserver callbacks into one call.
     Four observers watch the whole document; on this dashboard a single
     Angular render can fire hundreds of records, and each callback did a
     full DOM sweep. The work is identical, just done once per burst
     instead of once per mutation. Intervals still cover the same jobs, so
     nothing is lost if a burst is coalesced. */
  function coalesced(fn, ms) {
    var pending = null;
    return function () {
      if (pending) return;
      pending = setTimeout(function () {
        pending = null;
        try { fn(); } catch (e) {}
      }, ms);
    };
  }

  /* Run non-visual/background work when the browser has breathing room.
     The timeout guarantees the work still happens even on a constantly busy
     dashboard. This is used for duplicated passive API processing and startup
     background syncs, never for the visible Live clock itself. */
  function cbtIdle(fn, timeout) {
    timeout = timeout == null ? 700 : timeout;
    try {
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(function(){ try { fn(); } catch(e) {} }, { timeout: timeout });
        return;
      }
    } catch(e) {}
    setTimeout(function(){ try { fn(); } catch(e2) {} }, Math.min(timeout, 120));
  }

  /* Let COMO paint its own first frame before this userscript mounts the
     heavier dashboard UI. This removes the small "website freezes, then loads"
     feeling without removing or changing any feature. */
  function cbtAfterFirstPaint(fn, delay) {
    delay = delay == null ? 140 : delay;
    var raf = (typeof requestAnimationFrame === 'function')
      ? requestAnimationFrame
      : function(cb){ return setTimeout(cb, 16); };
    raf(function(){
      raf(function(){
        setTimeout(function(){ try { fn(); } catch(e) {} }, delay);
      });
    });
  }

  /* Same idea, but scheduled for the next animation frame instead of a
     timer. Used where a delay would be SEEN: the Time Left column is
     destroyed by the page's own re-render, and anything slower than a frame
     shows up as the value blinking out and back. */
  function coalescedFrame(fn) {
    var pending = false;
    var raf = (typeof requestAnimationFrame === 'function')
      ? requestAnimationFrame
      : function (cb) { return setTimeout(cb, 16); };
    return function () {
      if (pending) return;
      pending = true;
      raf(function () {
        pending = false;
        try { fn(); } catch (e) {}
      });
    };
  }

  /* Performance guard:
     Whole-page observers must ignore DOM mutations created by this userscript
     itself. Otherwise every timer/stat/table update can wake another observer,
     which creates needless feedback work on the Amazon page. */
  var CBT_OWN_UI_SELECTOR =
    '#cbt-panel,#cbt-tp,#cbt-profile-overlay,#cbt-qr-overlay,#cbt-afa-overlay,#cbt-ac-drop,.etf-col-cell,.cbt-missing-probe-frame';

  function cbtIsOwnUiNode(node) {
    if (!node) return false;
    var el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || !el.matches) return false;
    try {
      if (el.matches(CBT_OWN_UI_SELECTOR)) return true;
      return !!(el.closest && el.closest(CBT_OWN_UI_SELECTOR));
    } catch(e) {
      return false;
    }
  }

  function cbtMutationIsOnlyOwnUi(mutation) {
    if (!mutation) return false;
    /* v23.9.256 (L1): the target check above already returns before any
       allocation when the mutation lands inside our own UI. The old code
       then built a fresh array out of added+removed nodes (two slice
       allocations per mutation) just to walk them — walk the live lists
       directly instead. Same result: true only when every touched node
       is own UI and at least one node was touched. */
    if (cbtIsOwnUiNode(mutation.target)) return true;

    if (mutation.type !== 'childList') return false;

    var _seen = false, _list, _i;
    for (var _g = 0; _g < 2; _g++) {
      _list = _g ? (mutation.removedNodes || []) : (mutation.addedNodes || []);
      for (_i = 0; _i < _list.length; _i++) {
        _seen = true;
        if (!cbtIsOwnUiNode(_list[_i])) return false;
      }
    }
    return _seen;
  }

  var _storeTimezoneCache = null;
  var _storeTimezoneCacheAt = 0;
  var _storeTimezoneCacheScope = '';
  var _parseTimeMemo = Object.create(null);
  var _parseTimeMemoDay = '';

  function getStoreTimezone() {
    var nowMs = Date.now();

    /* Scope the cache to the store currently present in the COMO URL. If the
       user switches stores through SPA navigation, the old store's timezone
       is discarded immediately rather than being retained for 10 minutes. */
    var scope = '';
    try {
      var sm = location.pathname.match(/\/store\/([^/]+)/i);
      scope = sm && sm[1] ? sm[1] : (location.host + location.pathname);
    } catch(e0) {
      scope = location.host || '';
    }

    if (_storeTimezoneCache && _storeTimezoneCacheScope === scope &&
        nowMs - _storeTimezoneCacheAt < 10 * 60 * 1000) {
      return _storeTimezoneCache;
    }

    if (_storeTimezoneCacheScope !== scope) {
      _storeTimezoneCache = null;
      _parseTimeMemo = Object.create(null);
      _parseTimeMemoDay = '';
    }

    var tz = null;
    var tzEl = document.querySelector('[class*="timezone"], [class*="time-zone"], .store-time, .current-time');
    if (tzEl) {
      var match = (tzEl.textContent || '').match(/([A-Za-z]+\/[A-Za-z_]+)/);
      if (match) tz = match[1];
    }

    /* v23.9.253: the body-HTML fallback is REMOVED — the first
       "America/..." string in the page could be any timezone (another
       store, a help article), and it shifted every today/week/hour
       bucket by that offset until the 10-minute cache expired. The
       store/time element above is the only page source trusted now;
       otherwise the store default (America/New_York, the user's store)
       applies. */

    _storeTimezoneCache = tz || 'America/New_York';
    _storeTimezoneCacheAt = nowMs;
    _storeTimezoneCacheScope = scope;
    return _storeTimezoneCache;
  }

  var _cbtDeadlineClock = { tz: '', second: null, day: '', date: null, instant: null };
  function cbtDeadlineDateKey(tz, now) {
    var cache = _cbtDeadlineClock;
    if (cache.tz !== tz || !cache.date) {
      cache.date = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit'
      });
      cache.instant = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
      });
      cache.tz = tz; cache.second = null;
    }
    var second = Math.floor(now.getTime() / 1000);
    if (cache.second !== second) {
      var parts = {};
      cache.date.formatToParts(now).forEach(function(p){ parts[p.type] = p.value; });
      cache.day = parts.year + '-' + parts.month + '-' + parts.day;
      cache.second = second;
    }
    return cache.day;
  }

  function parseTime(raw) {
    if (!raw) return null;
    var str = raw.replace(/[^\d:APMapm\s]/g, '').trim();
    var m = str.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m) return null;

    var tz = getStoreTimezone();
    var now = new Date();
    var dateStr;
    try { dateStr = cbtDeadlineDateKey(tz, now); }
    catch(e0) { dateStr = now.toLocaleDateString('en-CA'); }

    if (_parseTimeMemoDay !== dateStr + '|' + tz) {
      _parseTimeMemoDay = dateStr + '|' + tz;
      _parseTimeMemo = Object.create(null);
    }

    var memoKey = str.toUpperCase();
    if (Object.prototype.hasOwnProperty.call(_parseTimeMemo, memoKey)) {
      return _parseTimeMemo[memoKey];
    }

    var h = parseInt(m[1], 10), mn = parseInt(m[2], 10);
    var ap = m[3] ? m[3].toUpperCase() : null;
    if (ap === 'PM' && h < 12) h += 12;
    if (ap === 'AM' && h === 12) h = 0;

    if (mn > 59 || (ap ? (Number(m[1]) < 1 || Number(m[1]) > 12) : h > 23)) return null;
    var parts = dateStr.split('-').map(Number);
    var desired = Date.UTC(parts[0], parts[1] - 1, parts[2], h, mn, 0);
    var result = desired;
    try {
      var formatter = _cbtDeadlineClock.instant;
      if (!formatter || _cbtDeadlineClock.tz !== tz) return null;
      for (var pass = 0; pass < 3; pass++) {
        var fields = {};
        formatter.formatToParts(new Date(result)).forEach(function(p){ fields[p.type] = p.value; });
        var represented = Date.UTC(Number(fields.year), Number(fields.month) - 1,
          Number(fields.day), Number(fields.hour) % 24, Number(fields.minute), Number(fields.second));
        var correction = desired - represented;
        result += correction;
        if (!correction) break;
      }
      if (result > Date.now() + 8 * 3600000) result -= 86400000;
    } catch(e) { return null; }

    _parseTimeMemo[memoKey] = result;
    return result;
  }

  var _cbtSortOrder = new WeakMap(), _cbtSortNext = 0;

  function getBatchTarget(card, heading, knownTargetIndex) {
    // Prefer the named Batch Target column; other card times can change during refresh.
    var row = card.querySelector('div.row');
    if (heading === undefined) heading = document.querySelector('div.row.job-card-header');
    if (row && heading) {
      var columns = Array.from(row.querySelectorAll(':scope > div[class*="col-"]')).filter(function(col){ return !col.classList.contains('etf-col-cell'); });
      var targetIndex = knownTargetIndex;
      if (targetIndex === undefined) {
        var labels = Array.from(heading.querySelectorAll(':scope > div[class*="col-"]')).filter(function(col){ return !col.classList.contains('etf-col-cell'); });
        targetIndex = labels.findIndex(function(col){ return /batch\s*target/i.test(col.textContent || ''); });
      }
      if (targetIndex >= 0 && columns[targetIndex]) {
        var targetMatch = (columns[targetIndex].textContent || '').match(/\b(\d{1,2}:\d{2}\s*(?:AM|PM))\b/i);
        if (targetMatch) return parseTime(targetMatch[1]);
        /* v23.9.263: the mapped column held no time (heading/row
           columns out of line, or a heading from another
           section). Returning null here made EVERY card's
           target null, so the sort silently kept native
           order — the jumbled list the user reported. Fall
           through to the whole-card scan below instead. */
      }
    }
    /* textContent does not force a layout flush; innerText can. */
    /* v23.9.223: skip the whole-card TreeWalker when there is no AM/PM
       time in the card at all — the common case for progress-only updates. */
    if (!/\b\d{1,2}:\d{2}\s*(?:AM|PM)\b/i.test(card.textContent || '')) return null;
    var pieces = [], walker = document.createTreeWalker(card, 4), textNode;
    while ((textNode = walker.nextNode())) {
      if (!cbtIsOwnUiNode(textNode)) pieces.push(textNode.nodeValue || '');
    }
    var text = pieces.join(' ');
    var matches = text.match(/\b(\d{1,2}:\d{2}\s*(?:AM|PM))\b/gi);
    if (!matches) return null;
    var times = matches.map(parseTime).filter(Boolean);
    return times.length ? Math.min.apply(null, times) : null;
  }

  function sortNow(container) {
    var cards = Array.from(container.querySelectorAll(':scope > job-card'));
    if (!cards.length) return;
    var heading = document.querySelector('div.row.job-card-header');
    var targetIndex = heading ? Array.from(heading.querySelectorAll(':scope > div[class*="col-"]'))
      .filter(function(col){ return !col.classList.contains('etf-col-cell'); })
      .findIndex(function(col){ return /batch\s*target/i.test(col.textContent || ''); }) : -1;
    var data = cards.map(function (card) {
      /* Sorting and highlight restoration share the same pre-paint pass. */
      try { p1hApplyCachedToCard(card); } catch(eP1hSort) {}
      if (!_cbtSortOrder.has(card)) _cbtSortOrder.set(card, _cbtSortNext++);
      return { card: card, btMs: getBatchTarget(card, heading, targetIndex), order: _cbtSortOrder.get(card) };
    });
    /* v23.9.263: earliest Batch Target first (most overdue at the
       top); missing/unparseable/non-finite targets go last and
       can never poison the comparison with NaN; equal times
       keep the stable first-seen order. */
    data.sort(function (a, b) {
      var hasA = a.btMs != null && isFinite(a.btMs), hasB = b.btMs != null && isFinite(b.btMs);
      if (hasA && hasB && a.btMs !== b.btMs) return a.btMs - b.btMs;
      if (hasA && !hasB) return -1; if (hasB && !hasA) return 1;
      return a.order - b.order;
    });
    if (!container.classList.contains('cbt-task-sort-layout')) container.classList.add('cbt-task-sort-layout');
    data.forEach(function(item, i) {
      var order = String(i);
      if (item.card.style.order !== order) item.card.style.order = order;
    });
  }

  /* Progress, assignment and package-counter text cannot change deadline
     order. Only row structure, headings or actual time text need a re-sort.
     Inspect both old and new text so removal of a deadline is handled too. */
  function cbtMutationNeedsSort(mutation, container) {
    /* v23.9.256 (L1): the container itself can never be own UI — check
       identity first so a container-level mutation skips the own-UI
       closest() walks entirely. */
    var node = mutation.target;
    if (node === container) return true;
    if (cbtMutationIsOnlyOwnUi(mutation)) return false;
    var el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (el && el.closest && el.closest('.job-card-header')) return true;
    var time = /\b\d{1,2}:\d{2}\s*(?:AM|PM)\b/i;
    if (mutation.type === 'characterData') {
      return time.test(node.nodeValue || '') || time.test(mutation.oldValue || '');
    }
    var added = mutation.addedNodes || [], removed = mutation.removedNodes || [];
    for (var group = 0; group < 2; group++) {
      var nodes = group ? removed : added;
      for (var i = 0; i < nodes.length; i++) {
        var changed = nodes[i];
        if (changed.nodeType === 1 && changed.matches &&
            changed.matches('job-card,.job-card-header')) return true;
        /* v23.9.253: the old code read textContent here — a whole-subtree
           serialisation (string allocation) for every added/removed node.
           A job-card inside the subtree is what can move the sort order,
           and querySelector stops at the first match without building a
           string; a big subtree with no job-card inside cannot carry a
           time that moves the sort, so it is skipped entirely. Small
           subtrees still get the text test. */
        if (changed.nodeType === 1 && changed.querySelector && changed.querySelector('job-card,.job-card-header')) return true;
        if (changed.nodeType === 1 && changed.childElementCount > 50) continue;
        if (time.test(changed.textContent || '')) return true;
      }
    }
    return false;
  }

  function attach(container) {
    if (_attached === container) return;
    if (_sortObserver) _sortObserver.disconnect();
    /* v23.9.256 (R4): _attached used to be set BEFORE the fallible work,
       so one throw in sortNow() / observer creation permanently killed
       the sorter (ensureSortAttachment believed it was attached). Set it
       only after the observer exists and is observing, and guard the
       sort so a bad row cannot abort the attach. */
    /* v23.9.264: the sort layout CSS must exist whenever the
       sorter attaches — including the document-start
       bootstrap at the end of the IIFE, long before
       startCoreFeatures appends the style after first
       paint. Without it the inline order values have no
       flex container to act on and the list would paint
       in native order. All rules in the sheet are scoped
       to this script's own ids/classes, so appending it
       early cannot restyle COMO's native page;
       startCoreFeatures already guards on
       style.isConnected. */
    try {
      if (!style.isConnected) (document.head || document.documentElement).appendChild(style);
    } catch(eSortStyle) {}
    try { sortNow(container); } catch(eSortNow) {}
    // v23.9.223: sort once per animation frame, not once per mutation
    // batch. rAF still runs before paint, so no unsorted frame is shown,
    // but a burst of Angular updates no longer blocks the main thread
    // with a full sort per batch.
    var sortRun = coalescedFrame(function(){ if (container.isConnected) sortNow(container); });
    _sortObserver = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
        /* v23.9.256 (L1): container-level identity first — a mutation whose
           target IS the container needs a sort without any closest() /
           querySelector walks. Everything else still goes through
           cbtMutationNeedsSort, which keeps the header/time rules. */
        if (mutations[i].target === container) { sortRun(); return; }
        if (cbtMutationNeedsSort(mutations[i], container)) {
          sortRun();
          return;
        }
      }
    });
    /* v23.9.256 (L14): characterDataOldValue, so mutation.oldValue is
       actually populated for the cbtMutationNeedsSort characterData
       branch (it was always null before). No heading cache added. */
    _sortObserver.observe(container, { childList: true, subtree: true, characterData: true, characterDataOldValue: true });
    _attached = container;

    /* Once we have the actual job-card container, stop watching the entire
       Angular document. The local container observer above is sufficient. */
    try {
      if (bodyWatcher) bodyWatcher.disconnect();
      _bodyWatcherStarted = false;
    } catch(e) {}
  }

  function getContainer() {
    var c = document.querySelector('div.container-fluid.job-cards');
    if (c) return c;
    var first = document.querySelector('job-card');
    return first ? first.parentElement : null;
  }

  var _bodyWatcherStarted = false;
  /* This observer exists only while the task container is absent. Attach the
     sorter synchronously in the MutationObserver microtask (before paint),
     so Back/Operations Dashboard never shows one unsorted frame. */
  var bodyWatcher = new MutationObserver(function () {
    var c = getContainer();
    if (c) attach(c);
  });

  function ensureSortAttachment() {
    if (!isComoSite() || !isDashboardView()) {
      try { bodyWatcher.disconnect(); } catch(e) {}
      _bodyWatcherStarted = false;
      if (_sortObserver) _sortObserver.disconnect();
      _attached = null;
      return;
    }

    var c = getContainer();
    if (c) {
      if (_attached !== c || !_attached || !_attached.isConnected) attach(c);
      return;
    }

    /* Only while the container does not exist do we need a document-wide
       observer. It disconnects itself as soon as attach() succeeds. */
    if (!_bodyWatcherStarted) {
      try {
        bodyWatcher.observe(document.documentElement, { childList: true, subtree: true });
        _bodyWatcherStarted = true;
      } catch(e2) {}
    }
  }

  /* ══════════════════════════════════════════
     PART 2 — TIME LEFT COLUMN
  ══════════════════════════════════════════ */
  function fmtTimeLeft(targetMs) {
    var diffMs  = targetMs - Date.now();
    var diffMin = Math.floor(Math.abs(diffMs) / 60000);
    var diffSec = Math.floor((Math.abs(diffMs) % 60000) / 1000);
    if (diffMs < 0) return { text: 'Overdue ' + diffMin + 'm', cls: 'overdue' };
    if (diffMin < 10) return { text: diffMin + ':' + String(diffSec).padStart(2,'0') + ' left', cls: 'critical' };
    return { text: diffMin + ' min left', cls: 'ok' };
  }

  function findBatchTargetCol(row) {
    var cols = row.querySelectorAll(':scope > div[class*="col-"]');
    /* v23.9.256 (C7): two-pass search — the old single pass took the first
       column matching EITHER a time or "Batch Target", so an earlier
       time-bearing column won over the real Batch Target column. */
    for (var i = 0; i < cols.length; i++) {
      if (/batch\s*target/i.test(cols[i].textContent)) {
        return { col: cols[i], idx: i };
      }
    }
    for (var j = 0; j < cols.length; j++) {
      if (/\d{1,2}:\d{2}\s*(AM|PM)/i.test(cols[j].textContent)) {
        return { col: cols[j], idx: j };
      }
    }
    return null;
  }

  function timeLeftTypographyReference(btCol, isHeader) {
    if (!btCol) return null;
    var match = isHeader ? /batch\s*target/i : /\d{1,2}:\d{2}\s*(?:AM|PM)/i;
    try {
      var walker = document.createTreeWalker(btCol, 4); /* SHOW_TEXT */
      var textNode;
      while ((textNode = walker.nextNode())) {
        if (match.test(textNode.nodeValue || '')) return textNode.parentElement || btCol;
      }
    } catch(e) {}
    return btCol;
  }

  var _timeLeftTypographyCache = { header: null, row: null };
  function syncTimeLeftTypography(btCol, timeCol, isHeader) {
    if (!btCol || !timeCol || !btCol.isConnected || !timeCol.isConnected) return;
    try {
      var cacheKey = isHeader ? 'header' : 'row';
      var typography = _timeLeftTypographyCache[cacheKey];
      if (!typography) {
        var reference = timeLeftTypographyReference(btCol, isHeader) || btCol;
        var style = getComputedStyle(reference);
        typography = {
          fontSize: style.fontSize || '',
          lineHeight: style.lineHeight && style.lineHeight !== 'normal' ? style.lineHeight : ''
        };
        _timeLeftTypographyCache[cacheKey] = typography;
      }
      if (typography.fontSize) timeCol.style.fontSize = typography.fontSize;
      if (typography.lineHeight) timeCol.style.lineHeight = typography.lineHeight;
    } catch(e) {}
  }

  function syncAllTimeLeftTypography() {
    /* Browser zoom and responsive breakpoints fire resize. Invalidate the two
       cached values once, then reuse them across every task row. */
    _timeLeftTypographyCache.header = null;
    _timeLeftTypographyCache.row = null;
    document.querySelectorAll('div.row.job-card-header, job-card').forEach(function(host){
      var row = host.matches && host.matches('div.row.job-card-header')
        ? host : host.querySelector('div.row');
      if (!row) return;
      var timeCol = row.querySelector(':scope > .etf-col-cell');
      var found = findBatchTargetCol(row);
      if (timeCol && found) syncTimeLeftTypography(found.col, timeCol,
        row.classList.contains('job-card-header'));
    });
  }

  function injectRowTimer(row) {
    /* COMO can reuse a row while navigating into a task and back. Keep one
       Time Left cell only, then re-anchor it after Batch Target every time. */
    var existingCols = row.querySelectorAll(':scope > .etf-col-cell');
    var existingCol = existingCols.length ? existingCols[0] : null;
    for (var duplicateIndex = 1; duplicateIndex < existingCols.length; duplicateIndex++) {
      existingCols[duplicateIndex].remove();
    }
    var isHeader = row.classList.contains('job-card-header');
    var found = findBatchTargetCol(row);
    if (!found) {
      /* v23.9.249: NEVER delete the Time Left cell just because the Batch
         Target is momentarily unreadable (row still rendering, data not
         arrived yet). Deleting it made the disappearance sticky: the cell
         only came back if a later mutation re-queued the host, and the
         10s safety scan was collapsed-gated, so on the user's normal
         collapsed dashboard it stayed gone until the next route change.
         Keep the cell and show the placeholder instead; the next scan
         fills in the real countdown when the Batch Target text arrives.
         (Rows in the deliberately excluded Problem Solve / Partially
         Batched / Staged for Pickup sections are still cleared by
         refreshTimerHost before this runs — that exclusion is untouched.) */
      /* v23.9.250: also CREATE the cell when the row has none yet. A
         freshly rendered row whose Batch Target text has not arrived
         got no cell at all, and nothing re-created it until a later
         mutation or the 10s scan — up to 10s of missing number on
         every live re-render. The cell is appended to the row now and
         the next pass that finds the Batch Target re-anchors it after
         that column; until then it shows the "—" placeholder. */
      if (!existingCol) {
        existingCol = document.createElement('div');
        existingCol.className = 'col-lg-2 etf-col-cell';
        existingCol.style.cssText = 'padding-left:5px;padding-right:5px;';
        row.appendChild(existingCol);
      }
      if (existingCol) {
        if (isHeader) {
          if (!existingCol.querySelector('.etf-col-title-wrap')) {
            existingCol.innerHTML = '<span class="etf-col-header"><span class="etf-col-title-wrap"><span class="etf-col-icon" aria-hidden="true">\u23F1</span>Time Left</span></span>';
          }
        } else {
          var phEl = existingCol.querySelector('.etf-timeleft');
          if (!phEl) {
            phEl = document.createElement('span');
            existingCol.replaceChildren(phEl);
          }
          /* v23.9.253: if this cell already has a countdown (data-target),
             keep it — the Batch Target is only momentarily unreadable and
             the 1s tick keeps the last known countdown live until the
             target returns (the 10s scan re-anchors it then). Only a cell
             that never had a target gets the "—" placeholder: the old code
             deleted the target here, and the tick cannot restore a
             discarded target, so the loss was sticky. */
          if (!phEl.hasAttribute('data-target')) {
            if (phEl.textContent !== '—') phEl.textContent = '—';
            if (phEl.className !== 'etf-timeleft ok') phEl.className = 'etf-timeleft ok';
            phEl.removeAttribute('data-target');
          }
        }
      }
      return;
    }
    var btCol  = found.col;
    if (existingCol) {
      if (btCol.nextElementSibling !== existingCol && btCol.parentNode) {
        btCol.parentNode.insertBefore(existingCol, btCol.nextSibling);
      }
      if (isHeader) {
        if (!existingCol.querySelector('.etf-col-title-wrap')) {
          existingCol.innerHTML = '<span class="etf-col-header"><span class="etf-col-title-wrap"><span class="etf-col-icon" aria-hidden="true">\u23F1</span>Time Left</span></span>';
        }
        syncTimeLeftTypography(btCol, existingCol, true);
        return;
      }
      var rawMatch = (btCol.textContent || '').match(/\d{1,2}:\d{2}\s*(?:AM|PM)/i);
      var updatedTarget = rawMatch ? parseTime(rawMatch[0]) : null;
      var timerEl = existingCol.querySelector('.etf-timeleft');
      var display = updatedTarget ? fmtTimeLeft(updatedTarget) : {text: '—', cls: 'ok'};
      if (!timerEl) {
        timerEl = document.createElement('span');
        existingCol.replaceChildren(timerEl);
      }
      if (updatedTarget) timerEl.dataset.target = String(updatedTarget);
      else timerEl.removeAttribute('data-target');
      if (timerEl.textContent !== display.text) timerEl.textContent = display.text;
      var cls = 'etf-timeleft ' + display.cls;
      if (timerEl.className !== cls) timerEl.className = cls;
      syncTimeLeftTypography(btCol, existingCol, false);
      return;
    }
    var newCol = document.createElement('div');
    newCol.className = 'col-lg-2 etf-col-cell';
    newCol.style.cssText = 'padding-left:5px;padding-right:5px;';
    if (isHeader) {
      newCol.innerHTML = '<span class="etf-col-header"><span class="etf-col-title-wrap"><span class="etf-col-icon" aria-hidden="true">\u23F1</span>Time Left</span></span>';
    } else {
      var btRaw = btCol.textContent.replace(/[^\d:APMapm\s]/g, '').trim();
      var m2 = btRaw.match(/\d{1,2}:\d{2}\s*(?:AM|PM)/i);
      var btMs = m2 ? parseTime(m2[0]) : null;
      if (btMs) {
        var result = fmtTimeLeft(btMs);
        newCol.innerHTML = '<span class="etf-timeleft ' + result.cls + '" data-target="' + btMs + '">' + result.text + '</span>';
      } else {
        newCol.innerHTML = '<span class="etf-timeleft ok">\u2014</span>';
      }
    }
    if (btCol.parentNode) btCol.parentNode.insertBefore(newCol, btCol.nextSibling);
    syncTimeLeftTypography(btCol, newCol, isHeader);
  }

  /* Hoisted: this was a literal inside a doubly-nested loop that runs for
     every job card, every second. Same pattern, allocated once. */
  var EXCLUDED_SECTION_RE = /problem\s*solve|partially\s*batched|staged\s*for\s*pickup/i;

  var _cbtSectionMemo = null, _cbtSiblingMemo = null;
  /* v23.9.250: only a short, heading-like element with no task rows of its
     own can mark an excluded section. The old test ran the regex over the
     FULL textContent of every previous sibling at every ancestor level,
     so a big container — or a task card whose own status text mentions
     a section name — matched and silently excluded every later row,
     deleting its Time Left cell for good (and the 10s scan re-applied
     the same wrong exclusion, so it never came back). A genuine COMO
     section heading is a few words ("Problem Solve", "Partially Batched
     (3)") and contains no job-cards; a job-card or a page container
     can never be one. */
  var CBT_SECTION_HEADING_MAX_LEN = 160;
  function cbtSectionTextMatches(el) {
    var matched = false;
    try {
      var isRow = false;
      try { isRow = !!(el.matches && el.matches('job-card, div.row')); } catch (eM) { isRow = false; }
      var hasRows = false;
      try { hasRows = !!(el.querySelector && el.querySelector('job-card, div.row')); } catch (eQ) { hasRows = false; }
      if (!isRow && !hasRows) {
        var text = (el.textContent || '').trim();
        matched = text.length > 0 && text.length <= CBT_SECTION_HEADING_MAX_LEN &&
          EXCLUDED_SECTION_RE.test(text);
      }
    } catch (e) { matched = false; }
    if (!_cbtSectionMemo) return matched;
    if (!_cbtSectionMemo.has(el)) _cbtSectionMemo.set(el, matched);
    return _cbtSectionMemo.get(el);
  }
  function cbtEarlierSectionMatches(node) {
    var pending = [], prev = node.previousElementSibling, matched = false;
    while (prev) {
      if (_cbtSiblingMemo && _cbtSiblingMemo.has(prev)) { matched = _cbtSiblingMemo.get(prev); break; }
      pending.push(prev);
      prev = prev.previousElementSibling;
    }
    for (var i = pending.length - 1; i >= 0; i--) {
      matched = matched || cbtSectionTextMatches(pending[i]);
      if (_cbtSiblingMemo) _cbtSiblingMemo.set(pending[i], matched);
    }
    return matched;
  }
  function isInExcludedSection(el) {
    var node = el;
    while (node && node !== document.body) {
      if (cbtEarlierSectionMatches(node)) return true;
      if (node.parentElement) {
        var parentPrev = node.parentElement.previousElementSibling;
        if (parentPrev && cbtSectionTextMatches(parentPrev)) return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function injectAllTimers() {
    if (!isDashboardView() || document.hidden) return;
    _cbtSectionMemo = new WeakMap();
    _cbtSiblingMemo = new WeakMap();
    try {
      /* v23.9.250: one bad row must not kill the whole pass — each host
         is guarded, so a throwing row is skipped and the rest still
         get their Time Left cells. */
      document.querySelectorAll('div.row.job-card-header, job-card').forEach(function (host) {
        try { refreshTimerHost(host); } catch (eHost) {}
      });
    } finally { _cbtSectionMemo = null; _cbtSiblingMemo = null; }
  }

  /* v23.9.253: the 1s tick used to do two full row scans (a
     document-wide '.etf-timeleft[data-target]' walk, then the
     re-assertion pass's own host walk) plus up to 3 scoped queries per
     row (~600 selector queries/s at 200 rows). The countdown update and
     the missing-cell re-injection are now ONE pass over the same hosts:
     each host's row/cell/span is fetched once. tickTimers keeps its
     hidden/dashboard early return (the tick is the countdown updater);
     cbtReassertMissingTimers is kept as a function for compatibility
     and calls the same pass without updating countdowns. Per-host
     try/catch, as v250 did. Coverage is unchanged: the spans are
     created only by injectRowTimer under job-card rows, so every
     countdown span lives under one of these hosts. */
  function cbtTimerHostPass(updateCountdown) {
    document.querySelectorAll('div.row.job-card-header, job-card').forEach(function (host) {
      try {
        var row = null;
        if (host.matches && host.matches('div.row.job-card-header')) row = host;
        else {
          try { row = host.querySelector('div.row'); } catch (eR) { row = null; }
        }
        if (!row) return;
        var cell = null;
        try { cell = row.querySelector(':scope > .etf-col-cell'); } catch (eC) { cell = null; }
        if (cell) {
          var span = null;
          try { span = cell.querySelector('.etf-timeleft'); } catch (eS) { span = null; }
          if (span && span.hasAttribute('data-target')) {
            if (updateCountdown) {
              var targetMs = parseInt(span.dataset.target, 10);
              if (targetMs) {
                var result = fmtTimeLeft(targetMs);
                var nextClass = 'etf-timeleft ' + result.cls;
                if (span.textContent !== result.text) span.textContent = result.text;
                if (span.className !== nextClass) span.className = nextClass;
              }
            }
            return;
          }
          if (span && span.textContent) return;
        }
        refreshTimerHost(host);
      } catch (eHost) {}
    });
  }

  function tickTimers() {
    if (document.hidden || !isDashboardView()) return;
    try { cbtTimerHostPass(true); } catch(eTick) {}
  }

  function cbtReassertMissingTimers() {
    if (!isDashboardView()) return;
    try { cbtTimerHostPass(false); } catch(eReassert) {}
  }

  var _timerMutationHosts = new Set();
  var _timerMutationPending = false;

  function queueTimerHost(node, descendants) {
    if (!node) return false;
    if (node.nodeType !== 1) node = node.parentElement;
    if (!node) return false;

    var host = null;
    try {
      if (node.matches && node.matches('job-card, div.row.job-card-header')) host = node;
      else if (node.closest) host = node.closest('job-card, div.row.job-card-header');
    } catch(e) {}
    if (host) { _timerMutationHosts.add(host); return true; }

    if (descendants === false) return false;
    var found = false;
    try {
      node.querySelectorAll('job-card, div.row.job-card-header').forEach(function(h){
        _timerMutationHosts.add(h); found = true;
      });
    } catch(e2) {}
    return found;
  }

  function refreshTimerHost(host) {
    if (!host || !host.isConnected) return;

    if (isInExcludedSection(host)) {
      try { host.querySelectorAll('.etf-col-cell').forEach(function(col){ col.remove(); }); } catch(e) {}
      return;
    }

    var row = null;
    if (host.matches && host.matches('div.row.job-card-header')) row = host;
    else {
      try { row = host.querySelector('div.row'); } catch(e2) {}
    }
    if (row) injectRowTimer(row);
  }

  function flushTimerMutationHosts() {
    _timerMutationPending = false;
    if (!isDashboardView()) { _timerMutationHosts.clear(); return; }

    var hosts = Array.from(_timerMutationHosts);
    _timerMutationHosts.clear();
    _cbtSectionMemo = new WeakMap();
    _cbtSiblingMemo = new WeakMap();
    try { for (var i = 0; i < hosts.length; i++) { try { refreshTimerHost(hosts[i]); } catch (eFlushHost) {} } }
    finally { _cbtSectionMemo = null; _cbtSiblingMemo = null; }
    try { afaScheduleStaleCycleAutoComplete(700); } catch(e2) {}
  }

  var timerWatcher = new MutationObserver(function(mutations) {
    /* v23.9.250: do NOT drop mutations that arrive while the page is
       hidden. MutationObserver records are delivered once, as
       microtasks, even while hidden — the v23.9.243 early return
       discarded them, so task rows COMO re-rendered while the user
       was on another Windows virtual desktop came back with no Time
       Left cell and nothing re-queued them (that is exactly the "it
       only disappears when I switch to another desktop" report).
       Queueing is just Set.add — cheap while hidden; the real work
       happens in the rAF flush, which only fires once visible again
       (and the return handler flushes immediately — see
       cbtOnReturnToDashboard). isDashboardView() still gates: rows
       replaced on a non-dashboard route are dropped on purpose. */
    if (!isDashboardView()) return;

    var foundRelevant = false;
    for (var i = 0; i < mutations.length; i++) {
      /* Do not react to our own Time Left/stat/table DOM writes. */
      if (cbtMutationIsOnlyOwnUi(mutations[i])) continue;

      if (queueTimerHost(mutations[i].target, false)) foundRelevant = true;
      var added = mutations[i].addedNodes || [];
      for (var j = 0; j < added.length; j++) {
        /* Angular replaces task rows during live updates. Restore any cached
           yellow state inside this pre-paint observer so it never flashes off. */
        /* v23.9.256 (L1): identity pre-filter. A job-card / header node
           itself, or the job-cards container, is queued with the full
           walk (the container holds the cards as descendants). Any other
           added node is queued light (matches/closest only, no subtree
           querySelectorAll) — a descendant mutation inside an existing
           card is still healed by the 1s tick / 10s scan. */
        var _added = added[j];
        var _isHost = _added && _added.nodeType === 1 && _added.matches &&
          _added.matches('job-card, div.row.job-card-header');
        var _isCardsContainer = _added && _added.nodeType === 1 && _added.matches &&
          _added.matches('div.container-fluid.job-cards');
        if (_isHost || _isCardsContainer) {
          if (queueTimerHost(_added)) {
            foundRelevant = true;
            try { p1hApplyCachedToNode(_added); } catch(eP1hAdded) {}
          }
        } else if (queueTimerHost(_added, false)) {
          foundRelevant = true;
          try { p1hApplyCachedToNode(_added); } catch(eP1hAdded2) {}
        }
      }
      var removed = mutations[i].removedNodes || [];
      for (var r=0;r<removed.length;r++) {
        var old=removed[r];
        if(old.nodeType===1 && ((old.matches && old.matches('job-card')) ||
            (old.querySelector && old.querySelector('job-card')))) foundRelevant=true;
      }
    }

    if (!foundRelevant || _timerMutationPending) return;
    try { p1hScheduleVisibleScan(); } catch(eP1h) {}
    _timerMutationPending = true;
    var raf = (typeof requestAnimationFrame === 'function')
      ? requestAnimationFrame
      : function(cb){ return setTimeout(cb, 16); };
    raf(flushTimerMutationHosts);
  });

  /* ══════════════════════════════════════════
     PART 3 — BATCHERS + REMAINING + HOURLY RECOMMEND
  ══════════════════════════════════════════ */

  /* Recommendation design
     ---------------------
     The old recommendation divided remaining PACKAGES by live batcher speed.
     That could recommend "1" even when many carts were due soon.

     v23.9.84 deliberately does NOT use individual associate speed/rate.

     It treats each open batching job/cart as one unit of work and asks:
       "How many concurrent batchers are needed to clear these carts before
        their deadlines / before the next :57 planning point?"

     The recommendation is stable:
       - :57 store time starts a new hourly planning cycle.
       - During a cycle the number may INCREASE when rush/new urgent carts
         arrive, but it never decreases.
       - :55 → :57 is the normal release window, so next-cycle carts do not
         make the old cycle spike for two minutes. Truly urgent/overdue carts
         can still raise the recommendation.
       - At the next :57 the recommendation is recalculated from scratch.

     CONSERVATIVE PLANNING ASSUMPTIONS:
       - EVERY batcher is treated as slow/unpredictable for staffing.
       - One cart consumes 10 planning-minutes of one batcher.
         This is a conservative low-to-middle planning unit, NOT a claim that
         every associate works at the same speed.
       - A batcher is reusable: after finishing one cart, they can immediately
         take another. Capacity is therefore worker-minutes across the hour,
         not one permanently assigned batcher per cart.
       - The workload planning estimate is 10 minutes per cart.
       - Reserve 12% extra cart capacity (1–4 carts) for mid-hour rush work.
       - Normal task waves begin around :55 and are finalized at :57.
       - Normal hourly waves run from 2:55 AM through the final 8:55 PM wave.
       - From 9:00 PM until 2:55 AM, no NORMAL hourly wave/reserve is assumed;
         only carts actually present are staffed. Unexpected real carts still count.
       - Overdue carts are treated as needing attention within 8 minutes.
  */

  var CBT_REC_RELEASE_MINUTE       = 57;
  var CBT_REC_RELEASE_FREEZE_START = 55;
  var CBT_REC_FIRST_DROP_HOUR      = 2;   /* 2:55 AM */
  var CBT_REC_LAST_DROP_HOUR       = 20;  /* 8:55 PM */
  var CBT_REC_QUIET_START_HOUR     = 21;  /* 9:00 PM */
  var CBT_REC_CART_MINUTES         = 10;
  var CBT_REC_MAX_BATCHERS         = 38;
  var CBT_REC_STATE_PREFIX         = 'cbt_hourly_recommend_v8_progress_';

  /* Kept only because an older background Drive pull still assigns it.
     Recommendation no longer reads this value. */

  function cbtRecStoreKey() {
    return String(STORE_ID || 'unknown').replace(/[.$#\[\]\/]/g, '_');
  }

  function cbtRecStateKey() {
    return CBT_REC_STATE_PREFIX + cbtRecStoreKey();
  }

  function cbtRecLoadState() {
    var key = cbtRecStateKey();
    var raw = gmGet(key, null);
    if (raw == null) {
      try { raw = localStorage.getItem(key); } catch(e) {}
    }
    if (!raw) return null;
    try {
      var s = (typeof raw === 'string') ? JSON.parse(raw) : raw;
      return s && typeof s === 'object' ? s : null;
    } catch(e2) { return null; }
  }

  function cbtRecSaveState(state) {
    if (!state) return;
    var key = cbtRecStateKey();
    var json = JSON.stringify(state);
    if (gmGet(key, null) !== json) gmSet(key, json);
    try { if (localStorage.getItem(key) !== json) localStorage.setItem(key, json); } catch(e) {}
  }

  function cbtRecStoreClock(nowMs) {
    var now = new Date(nowMs || Date.now());
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: getStoreTimezone(),
        hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      }).formatToParts(now);

      var o = { year:0, month:0, day:0, hour:0, minute:0, second:0 };
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.type === 'year') o.year = parseInt(p.value,10)||0;
        else if (p.type === 'month') o.month = parseInt(p.value,10)||0;
        else if (p.type === 'day') o.day = parseInt(p.value,10)||0;
        else if (p.type === 'hour') o.hour = parseInt(p.value,10)||0;
        else if (p.type === 'minute') o.minute = parseInt(p.value,10)||0;
        else if (p.type === 'second') o.second = parseInt(p.value,10)||0;
      }
      if (o.hour === 24) o.hour = 0;
      return o;
    } catch(e) {
      return {
        year: now.getFullYear(), month: now.getMonth()+1, day: now.getDate(),
        hour: now.getHours(), minute: now.getMinutes(), second: now.getSeconds()
      };
    }
  }

  function cbtRecPad2(n) { return String(n).padStart(2, '0'); }

  function cbtRecIsScheduledDropHour(hour) {
    hour = Number(hour);
    return hour >= CBT_REC_FIRST_DROP_HOUR && hour <= CBT_REC_LAST_DROP_HOUR;
  }

  function cbtRecIsQuietHours(clock) {
    if (!clock) return false;
    var h = Number(clock.hour) || 0;
    var m = Number(clock.minute) || 0;

    /* Quiet period starts at 9:00 PM after the final 8:55 PM wave, and lasts
       until the next day's 2:55 AM wave begins loading. */
    if (h >= CBT_REC_QUIET_START_HOUR || h < CBT_REC_FIRST_DROP_HOUR) return true;
    if (h === CBT_REC_FIRST_DROP_HOUR && m < CBT_REC_RELEASE_FREEZE_START) return true;
    return false;
  }

  function cbtRecCycleInfo(nowMs) {
    var p = cbtRecStoreClock(nowMs);
    var releaseSerial = Date.UTC(p.year, p.month - 1, p.day, p.hour, 0, 0);

    /* Before :57, we are still inside the cycle that began at the PREVIOUS
       hour's :57. */
    if (p.minute < CBT_REC_RELEASE_MINUTE) releaseSerial -= 3600000;

    var rd = new Date(releaseSerial);
    var cycleKey =
      rd.getUTCFullYear() + '-' +
      cbtRecPad2(rd.getUTCMonth()+1) + '-' +
      cbtRecPad2(rd.getUTCDate()) + 'T' +
      cbtRecPad2(rd.getUTCHours()) + ':' +
      cbtRecPad2(CBT_REC_RELEASE_MINUTE);

    var minutesIntoCycle;
    if (p.minute >= CBT_REC_RELEASE_MINUTE) {
      minutesIntoCycle = (p.minute - CBT_REC_RELEASE_MINUTE) + p.second / 60;
    } else {
      minutesIntoCycle = (p.minute + (60 - CBT_REC_RELEASE_MINUTE)) + p.second / 60;
    }

    var toNextRelease = Math.max(0.25, 60 - minutesIntoCycle);
    var scheduledDropHour = cbtRecIsScheduledDropHour(p.hour);
    var quietHours = cbtRecIsQuietHours(p);

    /* :55–:57 is treated as a loading window ONLY during scheduled drop hours.
       At 9:55 PM, 10:55 PM, etc. there is no fake release window because no
       normal task wave is expected. */
    var inReleaseWindow =
      scheduledDropHour &&
      p.minute >= CBT_REC_RELEASE_FREEZE_START &&
      p.minute < CBT_REC_RELEASE_MINUTE;

    return {
      key: cycleKey,
      hour: p.hour,
      minute: p.minute,
      minutesInto: minutesIntoCycle,
      minutesToNextRelease: toNextRelease,
      scheduledDropHour: scheduledDropHour,
      quietHours: quietHours,
      inReleaseWindow: inReleaseWindow
    };
  }

  function cbtRecJobDeadlineMs(job) {
    if (!job || typeof job !== 'object') return null;
    var fields = [
      'jobBatchTarget', 'batchTarget', 'batchTargetTime',
      'targetTime', 'targetTimestamp', 'deadline'
    ];
    for (var i = 0; i < fields.length; i++) {
      var ms = cbtNormalizeEpochMs(job[fields[i]]);
      if (ms) return ms;
    }
    return null;
  }

  function cbtRecIsBatchingWork(job) {
    if (!job || typeof job !== 'object') return false;

    var state = String(job.operationState || job.state || '').toUpperCase();
    var open =
      state === 'IN_PROGRESS' ||
      state === 'NONE' ||
      state === 'BATCHING' ||
      state === 'NOT_STARTED' ||
      state === 'CREATED' ||
      state === 'ASSIGNABLE' ||
      state === 'UNASSIGNABLE';

    if (!open) return false;

    /* Do not staff the Batcher recommendation from Problem Solve / UNPACK
       records when those labels are explicitly present in the summary. */
    var typeText = [
      job.destinationType, job.jobType, job.taskType,
      job.operationType, job.workflowType
    ].filter(Boolean).join(' ').toUpperCase();

    if (typeText.indexOf('UNPACK') !== -1) return false;
    if (typeText.indexOf('PROBLEM') !== -1 && typeText.indexOf('SOLVE') !== -1) return false;

    return true;
  }


  var _cbtRecRates = { store: '', at: 0, values: [] };
  function cbtRecConservativeRate(jobs, nowMs) {
    var store = cbtRecStoreKey(), rates = [];
    if (_cbtRecRates.store !== store || nowMs - _cbtRecRates.at >= 60000 || nowMs < _cbtRecRates.at) {
      var history = getDisplayHistory(), seen = new Set(), values = [];
      Object.keys(history).forEach(function(key) {
        var events = history[key]._cbtEvents || {};
        Object.keys(events).forEach(function(id) {
          if (seen.has(id) || !cbtEventStoreMatches(id)) return;
          seen.add(id);
          var e = events[id];
          if (!e || typeof e !== 'object') return;
          var end = Number(e.endAt || e.at), sec = Number(e.sec), pkgs = Number(e.pkgs);
          if (!isFinite(end) || end <= 0 || end > nowMs ||
              end < nowMs - 6 * 3600000 || !isFinite(sec) || sec < 120 || pkgs < 5) return;
          var rate = pkgs * 60 / sec;
          if (isFinite(rate) && rate > 0 && rate <= CBT_MAX_VALID_RATE) values.push({ at: end, rate: rate });
        });
      });
      values.sort(function(a,b) { return b.at - a.at; });
      _cbtRecRates = { store: store, at: nowMs, values: values.slice(0,500).map(function(v) { return v.rate; }) };
    }
    rates = _cbtRecRates.values.slice();
    /* Unfinished elapsed spans never define the team's future-cart speed. */
    if (rates.length < 3) return null;
    rates.sort(function(a,b) { return a - b; });
    /* Lower quartile, not a personal best; never assume faster than the
       original 30-package / 10-minute baseline for general staffing. */
    return Math.min(3, rates[Math.floor((rates.length - 1) * 0.25)]);
  }

  var _cbtRecProgress=new Map();
  function cbtRecLiveRate(job, nowMs) {
    var state=String(job.operationState || job.state || '').toUpperCase();
    if(state!=='BATCHING' && state!=='IN_PROGRESS')return null;
    var key=String(job.jobId || job.id || job.shortClientRef || '');
    if(!key)return null;
    var pkgs=Number(job.packagesBatched);
    if(!isFinite(pkgs) || pkgs<0)return null;
    var detail=taskCache.get(job.shortClientRef), generation=cbtTaskGeneration(detail || job);
    var identity=cbtAssociateKey(job.associateId || job.associate || (detail && detail.associateId) || '');
    var cur=_cbtRecProgress.get(key);
    if(!cur || cur.store!==STORE_ID || cur.generation!==generation || cur.assoc!==identity ||
        pkgs<cur.pkgs || nowMs<cur.at){
      cur={store:STORE_ID,generation:generation,assoc:identity,pkgs:pkgs,at:nowMs,changedAt:nowMs,samples:[]};
      _cbtRecProgress.set(key,cur);
    }
    if(pkgs>cur.pkgs)cur.changedAt=nowMs;
    cur.pkgs=pkgs;cur.at=nowMs;
    var samples=cur.samples;
    if(!samples.length || samples[samples.length-1].at!==nowMs)samples.push({at:nowMs,pkgs:pkgs});
    while(samples.length>61 || (samples.length>1 && samples[1].at<nowMs-5*60000))samples.shift();
    var first=samples[0],elapsed=nowMs-first.at,delta=pkgs-first.pkgs;
    if(elapsed<60000 || delta<3 || nowMs-cur.changedAt>3*60000)return null;
    var rate=delta/(elapsed/60000);
    return isFinite(rate) && rate>0 && rate<=CBT_MAX_VALID_RATE?rate:null;
  }

  function cbtRecUniqueJobs(data) {
    var seen = new Map();
    var mainTasks = afaSectionCount(/^Tasks\s*\(\d+\)\s*$/i);
    (mainTasks === 0 || !Array.isArray(data) ? [] : data).forEach(function(job, i) {
      if (!job || typeof job !== 'object') return;
      var key = job.jobId || job.id || job.shortClientRef || ('unknown-' + i);
      /* A duplicate terminal row must not resurrect an open task. */
      var previous = seen.get(key);
      /* v23.9.225 (audit H1): replace a stored copy only when the incoming
         copy is batching work, or the stored copy is not. A terminal duplicate
         of an open job used to overwrite it, dropping the open job from
         openCount/remaining/recommended. */
      if (!previous || cbtRecIsBatchingWork(job) || !cbtRecIsBatchingWork(previous)) seen.set(key, job);
    });
    return Array.from(seen.values()).filter(cbtRecIsBatchingWork);
  }

  function cbtRecCalculate(data, nowMs) {
    nowMs = Number(nowMs) || Date.now();
    var cycle = cbtRecCycleInfo(nowMs), jobs = cbtRecUniqueJobs(data);
    var activeIds=new Set(jobs.map(function(job){return String(job.jobId || job.id || job.shortClientRef || '');}));
    _cbtRecProgress.forEach(function(value,key){if(!activeIds.has(key) || value.store!==STORE_ID)_cbtRecProgress.delete(key);});
    if (!jobs.length) return { raw:0, urgentRaw:0, openCount:0, rushReserve:0,
      overdue:0, dueByNextRelease:0, earliestMinutes:null, cycle:cycle,
      rate:null, fallbackCount:0, atRisk:0, capacityLimited:false, activeWorkers:0 };
    var rate = cbtRecConservativeRate(jobs, nowMs);
    var waiting = [], workers = new Map(), overdue = 0, intrinsicRisk = 0, fallbackCount = 0, stalled=0;
    var earliest = null, nextRelease = nowMs + cycle.minutesToNextRelease * 60000;
    jobs.forEach(function(job, i) {
      var state = String(job.operationState || job.state || '').toUpperCase();
      var active = state === 'IN_PROGRESS' || state === 'BATCHING';
      var expected = Number(job.totalExpectedPackages), done = Number(job.packagesBatched);
      /* Collected and batched can describe the same packages: never add them
         together when estimating batching work. */
      var known = isFinite(expected) && expected > 0;
      if (!isFinite(done) || done < 0) done = 0;
      var remaining = known ? Math.max(0, expected - done) : null;
      var ownRate = active ? cbtRecLiveRate(job, nowMs) : null;
      var progress=_cbtRecProgress.get(String(job.jobId || job.id || job.shortClientRef || ''));
      var isStalled=active && progress && nowMs-progress.changedAt>=3*60000;
      if(isStalled)stalled++;
      var useRate = ownRate != null ? Math.min(rate || 3, ownRate) : rate;
      var duration;
      if (known) duration = remaining / (useRate || 3);
      else { duration = CBT_REC_CART_MINUTES; fallbackCount++; }
      /* Include handoff/finishing overhead and a modest uncertainty margin. */
      duration = (duration + (active ? 0.75 : 1.5)) * 1.15;
      if(isStalled)duration+=5; /* Review allowance, not a team-wide speed penalty. */
      var deadline = cbtRecJobDeadlineMs(job);
      if (!deadline) { deadline = nextRelease; fallbackCount++; }
      var mins = (deadline - nowMs) / 60000;
      if (earliest == null || mins < earliest) earliest = mins;
      if (mins <= 0) overdue++;
      if (duration > mins) intrinsicRisk++;
      if (active) {
        var detail = taskCache.get(job.shortClientRef);
        var name = job.associateId || job.associate || (detail && (detail.associateId || detail.associate));
        var key = name ? cbtAssociateKey(String(name)) : 'active-' + i;
        workers.set(key, (workers.get(key) || 0) + duration);
      } else {
        /* Already impossible deadlines cannot be repaired by unlimited people.
           Flag the risk and use a disclosed recovery target for planning. */
        waiting.push({ duration: duration, deadline: mins,
          target: Math.max(mins, duration + 1, mins <= 0 ? CBT_REC_CART_MINUTES : 0) });
      }
    });
    waiting.sort(function(a,b) { return a.deadline - b.deadline; });
    var activeTimes = Array.from(workers.values());
    function simulate(count) {
      var available = activeTimes.slice();
      while (available.length < count) available.push(0);
      var missed = 0;
      for (var i = 0; i < waiting.length; i++) {
        var index = 0;
        for (var j = 1; j < available.length; j++) if (available[j] < available[index]) index = j;
        if (!available.length) { missed++; continue; }
        available[index] += waiting[i].duration;
        if (available[index] > waiting[i].target + 0.0001) missed++;
      }
      return missed;
    }
    var cap = Math.min(CBT_REC_MAX_BATCHERS, jobs.length);
    var low = Math.min(cap, Math.max(activeTimes.length, jobs.length ? 1 : 0));
    /* At most 38 bounded trials: select the first feasible greedy plan rather
       than assuming schedule feasibility is monotonic for every mixed queue.
       v23.9.253: if even the cap cannot clear the queue, the ladder would
       run all the way to cap anyway — jump straight there (one simulation
       instead of up to 38). No monotonicity is assumed: the ladder below
       is unchanged whenever the cap CAN clear it. */
    if (simulate(cap) > 0) low = cap;
    else while (low < cap && simulate(low) > 0) low++;
    var missed = simulate(low);
    return { raw: low, urgentRaw: low, openCount: jobs.length, rushReserve: 0,
      overdue: overdue, dueByNextRelease: waiting.filter(function(v) { return v.deadline <= cycle.minutesToNextRelease; }).length,
      earliestMinutes: earliest, cycle: cycle, rate: rate, fallbackCount: fallbackCount,
      atRisk: intrinsicRisk, capacityLimited: missed > 0, activeWorkers: activeTimes.length,stalled:stalled };
  }

  function cbtRecLockedValue(calc) {
    if (!calc || !calc.cycle) return 0;

    var state = cbtRecLoadState();
    var cycleKey = calc.cycle.key;
    var taskCap = Math.max(0, Math.min(CBT_REC_MAX_BATCHERS, Number(calc.openCount) || 0));

    if (!state || state.cycleKey !== cycleKey) {
      /* New :57 cycle: create a fresh baseline from the current workload. */
      var firstLocked = Math.max(0, Math.min(taskCap, Number(calc.raw) || 0));
      state = {
        cycleKey: cycleKey,
        locked: firstLocked,
        baseline: firstLocked,
        maxRaw: firstLocked,
        startedAt: Date.now(),
        updatedAt: Date.now()
      };
      cbtRecSaveState(state);
      return state.locked;
    }

    /* Real released work is scheduled by its deadline, including :55–:57. */
    var candidate = calc.raw;
    candidate = Math.max(0, Math.min(taskCap, Number(candidate) || 0));

    /* Escalate immediately; release staff only after 60 seconds of sustained
       lower demand. v23.9.225 (audit H2): a single transient empty poll used
       to drop Recommended to 0 immediately (candidate 0 bypassed the guard).
       Apply the same 60s lower-guard to 0 — an empty snapshot is no-data,
       not a zero workload, until it is sustained. */
    if (candidate < (Number(state.locked) || 0)) {
      if (state.lowerCandidate !== candidate) {
        state.lowerCandidate = candidate;
        state.lowerSince = Date.now();
        cbtRecSaveState(state);
      }
      if (Date.now() - Number(state.lowerSince) < 60000)
        return Math.max(0, Math.min(taskCap, Number(state.locked) || 0));
    } else if (state.lowerCandidate != null) {
      delete state.lowerCandidate;
      delete state.lowerSince;
      cbtRecSaveState(state);
    }
    if (candidate !== (Number(state.locked) || 0)) {
      state.locked = candidate;
      state.maxRaw = Math.max(Number(state.maxRaw)||0, candidate);
      state.updatedAt = Date.now();
      cbtRecSaveState(state);
    }

    return Math.max(0, Math.min(taskCap, Number(state.locked) || 0));
  }

  function cbtRecTooltip(calc, recommended) {
    if (!calc) return '';
    var parts = [];

    parts.push('Current staffing target: ' + recommended);
    parts.push('deadline-aware plan: remaining packages + handoff + 15% margin');
    parts.push(calc.rate != null ? 'conservative team rate: ' + calc.rate.toFixed(2) + ' packages/min' :
      'limited rate data: 3 packages/min baseline; unknown-size carts use 10m plus overhead');
    if (calc.fallbackCount) parts.push(calc.fallbackCount + ' missing-data fallbacks');
    if (calc.atRisk) parts.push(calc.atRisk + ' carts already late or individually at risk; extra people cannot split one cart');
    if (calc.stalled) parts.push(calc.stalled + ' stalled carts need review; not used as team speed');
    if (calc.capacityLimited) parts.push('staffing cap reached: recovery targets may still be missed');
    parts.push(calc.openCount + ' open cart' + (calc.openCount === 1 ? '' : 's'));

    if (calc.overdue > 0) {
      parts.push(calc.overdue + ' overdue');
    } else if (calc.earliestMinutes != null && isFinite(calc.earliestMinutes)) {
      parts.push('earliest due in ' + Math.max(0, Math.round(calc.earliestMinutes)) + 'm');
    }

    if (calc.rushReserve > 0) parts.push('+' + calc.rushReserve + ' rush reserve');
    if (calc.cycle && calc.cycle.quietHours) parts.push('overnight: no normal hourly drop expected');
    parts.push('total staff target, not extra staff; overdue work uses a recovery target');

    return parts.join(' · ');
  }

  var _statsDomCache = { dotColor: null };

  function updateStats(inProgress, remaining, recommended, dotColor, recTitle) {
    var elIP    = document.getElementById('cbt-stat-ip');
    var elRem   = document.getElementById('cbt-stat-rem');
    var elRec   = document.getElementById('cbt-stat-rec');
    var elDot   = document.getElementById('cbt-stat-dot');
    var elDelta = document.getElementById('cbt-stat-delta');

    var recText = recommended != null ? String(recommended) : '—';

    /* +N = need N more batchers; -N = N extra batchers. */
    var actualNum = Number(inProgress);
    var recNum = Number(recommended);
    var deltaText = '';
    var deltaClass = '';
    var deltaTitle = '';

    if (isFinite(actualNum) && isFinite(recNum) && recNum >= 0) {
      var diff = recNum - actualNum;
      if (diff > 0) {
        deltaText = '+' + diff;
        deltaClass = 'need-more';
        deltaTitle = 'Need ' + diff + ' more batcher' + (diff === 1 ? '' : 's');
      } else if (diff < 0) {
        var extra = Math.abs(diff);
        deltaText = '-' + extra;
        deltaClass = 'extra';
        deltaTitle = extra + ' extra batcher' + (extra === 1 ? '' : 's');
      }
    }

    if (elIP && elIP.textContent !== String(inProgress)) {
      elIP.textContent = inProgress;
    }
    if (elRem && elRem.textContent !== String(remaining)) {
      elRem.textContent = remaining;
    }
    if (elRec && elRec.textContent !== recText) {
      elRec.textContent = recText;
    }
    if (elDelta &&
        (elDelta.textContent !== deltaText || elDelta.className !== deltaClass)) {
      elDelta.textContent = deltaText;
      elDelta.className = deltaClass;
      elDelta.title = deltaTitle;
    }
    if (elRec && recTitle && elRec.title !== recTitle) {
      elRec.title = recTitle;
    }
    if (elDot && dotColor && (_statsDomCache.dotColor !== dotColor || !elDot.style.background)) {
      elDot.style.background = dotColor;
      elDot.style.boxShadow = '0 0 6px ' + dotColor;
      _statsDomCache.dotColor = dotColor;
    }

    var old = document.getElementById('etf-ps-stats');
    if (old) old.remove();
  }

  function removeFromHeader() {
    /* Direct ID lookup avoids re-querying/serializing the page header every
       stats refresh. This only removes the same legacy element as before. */
    var old = document.getElementById('etf-stats');
    if (old) old.remove();
  }

  function cbtUpdateTaskCounts() {
    if (!isDashboardView() || document.hidden) return;
    var priorSectionMemo = _cbtSectionMemo, priorSiblingMemo = _cbtSiblingMemo;
    _cbtSectionMemo = new WeakMap(); _cbtSiblingMemo = new WeakMap();
    try {
    var total=afaSectionCount(/^Tasks\s*\(\d+\)\s*$/i), pending=0, seen=new Set(), cards=0;
    document.querySelectorAll('job-card').forEach(function(card){
      /* v23.9.253: one bad card must not abort the whole counts pass —
         the callers have no per-card guard and the stats fetch/apply for
         this tick is skipped with it. */
      try {
      if(isInExcludedSection(card) || card.closest('[hidden],[aria-hidden="true"],#cbt-panel'))return;
      if(!card.getClientRects().length)return;
      var link=card.querySelector('a[href*="jobId="]');
      var identity=link ? link.getAttribute('href') : card;
      if(seen.has(identity))return;seen.add(identity);cards++;
      /* v23.9.253: the whole-card regex below already decides this — the
         old fallback re-scanned every descendant (10-20k element visits
         per call at 200 cards, 2-3x per stats cycle) and was dead code: a
         descendant's text is a subset of the card's textContent, so when
         the whole-card regex misses, no descendant can match either.
         Deleted. */
      var unassigned=/\b(?:UNASSIGNABLE|ASSIGNABLE)\b/i.test(card.textContent || '');
      if(unassigned)pending++;
      } catch(eTaskCard) {}
    });
    /* v23.9.229: no Tasks section AND no job cards means "no data yet",
       not "0 tasks" — e.g. on a reload before Angular has rendered the
       job list. Writing 0 here would clobber the persisted stats cache
       applied at mount. Skip the write; a later fetch re-reads the DOM
       once the cards exist. (A real zero still writes: the section
       heading "Tasks (0)" makes afaSectionCount return 0, not null.) */
    if(total==null && cards===0)return;
    if(total==null)total=cards;
    pending=Math.min(total,pending);
    [['cbt-stat-tasks',total],['cbt-stat-unassigned',pending]].forEach(function(pair){var el=document.getElementById(pair[0]);if(el && el.textContent!==String(pair[1]))el.textContent=String(pair[1]);});
    } finally { _cbtSectionMemo = priorSectionMemo; _cbtSiblingMemo = priorSiblingMemo; }
  }

  var _statsFetchInFlight = false, _cbtLastStatsFetch=0, _cbtLastStatsStore='';
  var _cbtStatsRevision=0, _cbtStatsCurrent=null, _cbtStatsInputSignature='';
  var _cbtStatsFreshThisSession=false; /* v23.9.230: true only once real (non-empty) stats have been applied this session — see the empty-data guard in cbtApplyCurrentStats */
  var _cbtStatsPending=null, _cbtStatsScheduled=false;
  function cbtQueueCurrentStats(data) {
    _cbtStatsPending={data:data,store:STORE_ID,revision:_cbtStatsRevision};
    if(_cbtStatsScheduled)return;
    _cbtStatsScheduled=true;
    cbtIdle(function(){
      _cbtStatsScheduled=false;var pending=_cbtStatsPending;_cbtStatsPending=null;
      if(pending && pending.store===STORE_ID && pending.revision===_cbtStatsRevision)cbtApplyCurrentStats(pending.data);
    },700);
  }
  function cbtApplyCurrentStats(data) {
    var signature=String(STORE_ID)+'|'+Math.floor(Date.now()/5000)+'|'+data.map(function(d){return cbtTaskSignature(d)+'|'+String(d.operationState || '')+'|'+String(d.jobBatchTarget || d.batchTarget || '');}).join('\n');
    if(signature===_cbtStatsInputSignature && _cbtStatsCurrent)return;
    _cbtStatsInputSignature=signature;
    /* v23.9.230: an empty summary/snapshot is "no data yet", not a
       real zero, until real stats have landed at least once THIS
       session. The v23.9.229 guard only protected the no-cache case:
       after the cache paint _cbtStatsCurrent was non-null, so the
       first empty summary overwrote the cached numbers with 0s AND
       persisted those 0s — poisoning the cache for every later reload
       (the user's screenshot: Batchers 0 / Recommended 0 / Remaining 0
       while Tasks 47 / Unassigned 25 were already in the DOM). The
       cache paint does NOT count as fresh. A genuine drop to zero
       still applies once real stats exist this session. */
    if ((!data || !data.length) && !_cbtStatsFreshThisSession) return;
    var jobs=cbtRecUniqueJobs(data),calc=cbtRecCalculate(data,Date.now());
    /* v23.9.225 (audit H3): a cart with null totalExpectedPackages used to
       contribute 0 to Remaining, silently hiding unknown work (e.g. 40 shown
       when the true remaining was 70). Exclude unknown-expected carts from
       the total and show "+N unknown" instead. */
    var _unknownExpected=0;
    var remaining=jobs.reduce(function(s,j){
      var _exp=j.totalExpectedPackages;
      if (_exp==null || _exp==='') { _unknownExpected++; return s; }
      return s+Math.max(0,Number(_exp)-Math.max(0,Number(j.packagesBatched)||0));
    },0);
    if (_unknownExpected>0) remaining=String(remaining)+' +'+_unknownExpected+' unknown';
    var actual=calc.activeWorkers || 0,recommended=cbtRecLockedValue(calc),color='gray';
    if(recommended>0)color=actual>=recommended?'#3fb950':((recommended-actual>=3 || actual/recommended<0.75)?'#f85149':'#e3b341');
    _cbtStatsCurrent={store:STORE_ID,args:[actual,remaining,recommended,color,cbtRecTooltip(calc,recommended)],at:Date.now()};
    _cbtStatsFreshThisSession=true; /* v23.9.230: real stats landed this session — an empty read after this is a genuine zero, not boot noise */
    try { cbtClearStatsStale(); } catch(eClearStale) {} /* v23.9.243: a good fetch clears the stale marker (see cbtMarkStatsStale) */
    _cbtStatsRevision++;
    /* v23.9.228: the stats strip stays visible while collapsed, so the
       stats DOM writes run in both states. Only the stats fetch
       (activeJobSummary) and these writes run — no Live clock, no full
       Live polling, no tab renders. */
    updateStats.apply(null,_cbtStatsCurrent.args);
    cbtUpdateTaskCounts();
    /* v23.9.229: persist the last-known stats (plus the Tasks/Unassigned
       counts just written) so a reload while collapsed can paint them
       synchronously instead of showing 0s/-- until the first fetch.
       Only what was actually computed is saved — no invented numbers. */
    try {
      var _cbtStatsTasksEl=document.getElementById('cbt-stat-tasks'), _cbtStatsUnassignedEl=document.getElementById('cbt-stat-unassigned');
      localStorage.setItem('cbt_stats_cache', JSON.stringify({store:STORE_ID,args:_cbtStatsCurrent.args,tasks:_cbtStatsTasksEl?_cbtStatsTasksEl.textContent:null,unassigned:_cbtStatsUnassignedEl?_cbtStatsUnassignedEl.textContent:null,at:_cbtStatsCurrent.at}));
    } catch(eStatsCacheSave) {}
  }
  var _cbtStatsStaleWarned = false;
  function cbtMarkStatsStale() {
    /* v23.9.243: a failed stats/live fetch used to be swallowed silently,
       so the strip kept showing old numbers as if they were live. Warn
       once per episode and mark the strip, so a stale strip is visible
       as stale. Cleared by cbtApplyCurrentStats on the next good fetch. */
    if (!_cbtStatsStaleWarned) { _cbtStatsStaleWarned = true; try { console.warn('[COMO] stats refresh failed — the stats strip may be stale'); } catch(e) {} }
    try {
      var el = document.getElementById('cbt-stat-ip');
      if (el && el.parentNode) { el.parentNode.setAttribute('data-cbt-stats-stale', '1'); el.parentNode.title = 'Stats may be stale — the last refresh failed'; }
    } catch(e2) {}
  }
  function cbtClearStatsStale() {
    _cbtStatsStaleWarned = false;
    try {
      var el = document.getElementById('cbt-stat-ip');
      if (el && el.parentNode) { el.parentNode.removeAttribute('data-cbt-stats-stale'); el.parentNode.title = ''; }
    } catch(e) {}
  }
  function fetchAndUpdate() {
    if (_statsFetchInFlight || document.hidden || !isDashboardView() || !cbtApplicationReady() || !STORE_ID || !cbtNativeSessionRecent(60000)) return; /* v23.9.228: the stats fetch (activeJobSummary only, 10s interval, 5s throttle) keeps running while collapsed so the visible stats strip stays live */
    // Read the inexpensive visible counts even when the API is throttled.
    cbtUpdateTaskCounts();
    if(_cbtLastStatsStore===STORE_ID && Date.now()-_cbtLastStatsFetch<5000)return;
    _cbtLastStatsStore=STORE_ID;_cbtLastStatsFetch=Date.now();
    _statsFetchInFlight = true;
    removeFromHeader();
    var requestStore = STORE_ID, statsRevision=_cbtStatsRevision;

    /* Use the original fetch for this script-owned stats request so our global
       passive JSON interceptor does not parse/process the same payload twice. */
    cbtFetchJson(COMO_BASE + '/api/store/' + encodeURIComponent(STORE_ID) + '/activeJobSummary?_cbt=' + Date.now(), {
      cache: 'no-store',
      credentials: 'include'
    })
      .then(function (r) { return r.data; })
      .then(function (data) {
        if (STORE_ID !== requestStore || !cbtApplicationReady()) return;
        if (!Array.isArray(data)) throw new Error('Unexpected job summary payload');
        if(statsRevision!==_cbtStatsRevision)return;
        cbtApplyCurrentStats(data);
        removeFromHeader();
      })
      .catch(function () { try { cbtMarkStatsStale(); } catch(eStale) {} })
      .then(function(){ _statsFetchInFlight = false; });
  }

  /* v23.9.229: last-known stats, persisted across reloads. On a fresh
     reload _cbtStatsCurrent is null (in-memory only), so the collapsed
     strip used to sit at 0s/-- until the first stats fetch — which the
     10s interval and the app/session gates could delay well past the
     reload. The cache is painted synchronously at mount instead, even
     if it is stale: last-known numbers beat 0s. Only what was actually
     saved is shown; with no cache the strip waits for the first fetch.
     A cache from another store is ignored. */
  var CBT_STATS_CACHE_KEY='cbt_stats_cache';
  function cbtLoadPersistedStats() {
    try {
      var raw=localStorage.getItem(CBT_STATS_CACHE_KEY);
      if(!raw) return null;
      var c=JSON.parse(raw);
      if(!c || c.store!==STORE_ID || !Array.isArray(c.args) || c.args.length<3) return null;
      return c;
    } catch(e){ return null; }
  }
  function cbtApplyPersistedStats() {
    var c=cbtLoadPersistedStats();
    if(!c) return false;
    /* v23.9.230: reject a poisoned cache — all-zero summary stats saved
       while jobs existed. That is the v23.9.229 bug (an empty first
       summary persisted as 0s); the user already has such a cache in
       his browser, so without this the first v230 reload would still
       paint 0s from it. Batchers 0 + Recommended 0 + Remaining 0 with
       Tasks present (or unknown) cannot be real. A genuinely empty
       store has Tasks 0 too, and that cache is still painted. The next
       real stats apply overwrites the key. */
    var _pzActual=Number(c.args[0]), _pzRec=Number(c.args[2]), _pzRem=Number(String(c.args[1]).split(' ')[0]);
    if (_pzActual===0 && _pzRec===0 && _pzRem===0 && (c.tasks==null || Number(c.tasks)>0)) return false;
    _cbtStatsCurrent={store:c.store,args:c.args,at:(c.at||0)};
    try { updateStats.apply(null,c.args); } catch(eStatsCacheApply) {}
    try {
      if (c.tasks!=null && isFinite(Number(c.tasks))) { var _t=document.getElementById('cbt-stat-tasks'); if(_t) _t.textContent=String(c.tasks); }
      if (c.unassigned!=null && isFinite(Number(c.unassigned))) { var _u=document.getElementById('cbt-stat-unassigned'); if(_u) _u.textContent=String(c.unassigned); }
    } catch(eStatsCacheTasks) {}
    return true;
  }

  /* v23.9.229: first stats fetch after a (re)mount. While collapsed the
     strip used to wait for the 10s interval, and the first attempt
     could be blocked by the app/session gates (app not ready, no
     native JSON seen yet), so a reload showed 0s/-- for a long time.
     Retry every 1s (max ~30 tries) until fresh stats land, then stop;
     the normal 10s interval takes over from there. No permanent
     faster interval is added. */
  var _cbtStatsFirstFetchTimer=null, _cbtStatsFirstFetchTries=0;
  function cbtStatsAreFresh() {
    return !!(_cbtStatsCurrent && _cbtStatsCurrent.store===STORE_ID && (Date.now()-(_cbtStatsCurrent.at||0))<=10000);
  }
  function cbtEnsureFirstStatsFetch() {
    if (cbtStatsAreFresh()) return;
    if (_cbtStatsFirstFetchTimer) return;
    _cbtStatsFirstFetchTries=0;
    var attempt=function(){
      _cbtStatsFirstFetchTimer=null;
      try { fetchAndUpdate(); } catch(eStatsFirst) {}
      if (cbtStatsAreFresh()) return;
      if (++_cbtStatsFirstFetchTries>=30) return;
      _cbtStatsFirstFetchTimer=setTimeout(attempt,1000);
    };
    _cbtStatsFirstFetchTimer=setTimeout(attempt,0);
  }

  /* ══════════════════════════════════════════
     PART 4 — BATCHER TIMER PANEL
  ══════════════════════════════════════════ */
  var POLL_MS = 4000, TICK_MS = 1000;  /* v23.9.223: was 2000/500 — elapsed text only changes once a second */
  /* v23.9.227 — collapse = truly off. One shared flag, read from the
     persisted state at parse time so the startup polling/render guards
     hold even before the panel is built. applyMainCollapseState() keeps
     it in sync with the ▲/▼ button; injectPanel() keeps it in sync on
     remount. Only the passive fetch/XHR capture path ignores it — that
     is the saver, and it must keep running while the panel is off.
     v23.9.228 exceptions: the stats fetch (activeJobSummary only) and
     the Packages column fit also ignore it — the stats strip stays
     visible while collapsed, and Packages is a separate page. */
  /* v23.9.229: the dashboard starts COLLAPSED on every page load,
     whatever state the previous session was left in — the user wants
     it closed by default. The flag is forced true at parse time (so
     no startup render/poll burst runs while open) and '1' is persisted
     so applyMainCollapseState() and injectPanel() agree. Expanding
     with ▼ during the session is unchanged. */
  var _cbtPanelCollapsed = true;
  try { localStorage.setItem('cbt_panel_collapsed', '1'); } catch(e) {}
  /* v23.9.235: collapse on navigating away from /dash inside this tab, like
     a reload. Since v23.9.229 the dashboard starts COLLAPSED on every page
     load; the same happens when he clicks away from the dashboard view
     inside COMO (a task, Packages, another section) — onRoute below calls
     this before detachMainPanel, and returning to /dash mounts collapsed.
     Switching to a different BROWSER tab (or opening a new tab) does NOT
     collapse: v23.9.234 did that via a visibilitychange hide handler and
     the user corrected it — open stays open across browser-tab switches.
     This is the ONE shared collapse path: same flag, same persisted state,
     same DOM hiding as the ▲ button (applyMainCollapseState). The button's
     closure state (isCollapsed inside buildPanel) is synced through the
     _cbtApplyCollapse hook exposed on the panel node, so the next ▼ click
     expands instead of collapsing again. If the panel node does not exist
     yet, the flag + persisted state are enough — injectPanel reads them on
     mount. Stats stay live while collapsed (v228/v229/v230) and the passive
     saver keeps recording; only the open panel is turned off. Returning to
     /dash never re-opens it — exactly like a reload. */
  /* ══════════════════════════════════════
     v23.9.237 — BRANDING, tamper-resistant while running.
     Text (exact): "DASHBOARD MADE BY IBRAHSYW". The name links to the
     author's public portfolio (v23.9.238: the Amazon Engage page was
     manager-only) and opens in a NEW tab (target=_blank),
     so it never navigates the COMO tab away.
     Honest limit: anyone who has the .user.js FILE can edit its text —
     no client-side script can prevent that. What this does is self-heal
     WHILE the script runs: if the branding is removed or changed in the
     browser (DevTools, another script, or an edited copy that keeps the
     rest of the code), cbtEnsureBranding() puts the exact text and link
     back. It is called on mount/remount, on tab switches and on profile
     renders, and a throttled MutationObserver re-runs it when a branding
     node is removed or its text/href changes. The observer only repairs
     branding — it never re-renders tabs or data — and the check is
     throttled to at most once per second, so it cannot cause lag.
     The branding lives in four places so it is visible from every
     angle: (a) the panel header — always shown, open or collapsed;
     (b) the panel body footer; (c) the associate profile card header;
     (d) the associate-suggestions dropdown (v23.9.237) — the shared
     #cbt-ac-drop used by the COMO Manager Action dialog and the Outbound
     assign modal. v23.9.237 also capitalises the text everywhere:
     "DASHBOARD MADE BY IBRAHSYW". Associate IDs and names in suggestion
     rows are NOT capitalised — capitalising a login would break assignment. */
  var CBT_BRAND_TEXT = 'DASHBOARD MADE BY IBRAHSYW';
  var CBT_BRAND_NAME = 'IBRAHSYW';
  var CBT_BRAND_URL = 'https://ibrahimasy11.github.io';
  function cbtBrandLinkEl() {
    var a = document.createElement('a');
    a.className = 'cbt-brand-link';
    a.setAttribute('href', CBT_BRAND_URL);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
    a.textContent = CBT_BRAND_NAME;
    return a;
  }
  function cbtBrandNode(cls) {
    var s = document.createElement('span');
    s.className = cls;
    s.setAttribute('data-cbt-brand', '1');
    s.appendChild(document.createTextNode('DASHBOARD MADE BY '));
    s.appendChild(cbtBrandLinkEl());
    return s;
  }
  function cbtBrandNodeIsGood(node) {
    if (!node || typeof node.textContent !== 'string') return false;
    if (node.textContent !== CBT_BRAND_TEXT) return false;
    var a = null;
    try { a = node.querySelector ? node.querySelector('a') : null; } catch(e) {}
    if (!a) return false;
    var href = null;
    try { href = a.getAttribute('href'); } catch(eH) {}
    if (href !== CBT_BRAND_URL) return false;
    if (a.target !== '_blank') return false;
    if (a.textContent !== CBT_BRAND_NAME) return false;
    return true;
  }
  /* Clicking the name must never collapse/close the panel or trigger any
     other panel action: stop the click at the link so no ancestor panel
     or profile handler reacts. The default navigation (new tab) still
     happens — stopPropagation does not prevent it. */
  function cbtBrandGuardLink(container) {
    if (!container || typeof container.querySelectorAll !== 'function') return;
    var links = container.querySelectorAll('a.cbt-brand-link');
    for (var i = 0; i < links.length; i++) {
      (function(a) {
        if (a._cbtBrandGuarded) return;
        a._cbtBrandGuarded = true;
        a.addEventListener('click', function(e) { try { e.stopPropagation(); } catch(eS) {} });
      })(links[i]);
    }
  }
  function cbtEnsureBranding() {
    try {
      var panel = null;
      try { panel = document.getElementById('cbt-panel'); } catch(eP) {}
      if (panel) {
        var header = panel.querySelector('#cbt-header');
        if (header) {
          var h = header.querySelector('[data-cbt-brand]');
          if (!cbtBrandNodeIsGood(h)) {
            if (h) { try { h.remove(); } catch(eR) {} }
            var title = header.querySelector('#cbt-title');
            var node = cbtBrandNode('cbt-brand');
            try { header.insertBefore(node, title ? title.nextSibling : header.firstChild); } catch(eI) {}
          }
          cbtBrandGuardLink(header);
        }
        var body = panel.querySelector('#cbt-body');
        if (body) {
          var f = body.querySelector('.cbt-brand-footer');
          if (!cbtBrandNodeIsGood(f)) {
            if (f) { try { f.remove(); } catch(eR2) {} }
            try { body.appendChild(cbtBrandNode('cbt-brand cbt-brand-footer')); } catch(eA) {}
          }
          cbtBrandGuardLink(body);
        }
      }
      /* v23.9.257: profile view removed — no brand self-heal for a
         profile card that can no longer exist. Header/footer/dropdown
         branding is untouched. */
      /* v23.9.237: the associate-suggestions dropdown. One shared element
         (#cbt-ac-drop) serves both dialogs that show suggestions — the COMO
         Manager Action "Assign to Associate" dialog and the Outbound assign
         modal — so one check covers both. The dropdown is rebuilt by
         acRender on every keystroke, which appends the brand itself; this
         block repairs it if something else removes or alters it in between. */
      var drop = null;
      try { drop = document.getElementById('cbt-ac-drop'); } catch(eD) {}
      if (drop) {
        var b = drop.querySelector('[data-cbt-brand]');
        if (!cbtBrandNodeIsGood(b)) {
          if (b) { try { b.remove(); } catch(eR4) {} }
          try { drop.appendChild(cbtBrandNode('cbt-brand cbt-brand-ac')); } catch(eA2) {}
        }
        cbtBrandGuardLink(drop);
      }
      /* v23.9.244: the COMO QR popup deliberately carries NO branding
         line any more, so the self-heal no longer touches it. The panel
         header/footer, profile card and suggestion dropdown above are
         still healed exactly as before. */
    } catch(e) {}
  }
  var _cbtBrandObserver = null;
  var _cbtBrandLastCheck = 0, _cbtBrandCheckTimer = null;
  function cbtScheduleBrandCheck() {
    /* v23.9.253: no brand check while the tab is hidden — a mutation
       storm on a background tab used to schedule a check every second
       for a brand nobody can see. At most one retry is kept pending so
       the check still runs after the tab returns. */
    /* v23.9.256 (L9): while hidden, do NOT re-arm a 1 s retry timer — the
       old branch re-armed indefinitely, one timer per second for as long
       as the tab stayed hidden. The check runs again when the tab
       returns: the return handler re-renders / re-polls (panelHealthCheck,
       requestLiveRender, pollActiveTasks), whose mutations fire the brand
       observers, and any remount heals branding directly
       (cbtEnsureBranding in injectPanel). Note, verified while building:
       the return handler itself does not call the brand check directly
       (panelHealthCheck returns early when the panel is already mounted)
       — see README. The observed subtree is NOT narrowed. */
    if (document.hidden) return;
    var now = Date.now();
    if (now - _cbtBrandLastCheck < 1000) {
      if (_cbtBrandCheckTimer === null) {
        _cbtBrandCheckTimer = setTimeout(function() { _cbtBrandCheckTimer = null; cbtScheduleBrandCheck(); }, 1000 - (now - _cbtBrandLastCheck));
      }
      return;
    }
    _cbtBrandLastCheck = now;
    try { cbtEnsureBranding(); } catch(e) {}
  }
  function cbtStartBrandObserver() {
    try {
      if (typeof MutationObserver !== 'function') return;
      if (_cbtBrandObserver) { try { _cbtBrandObserver.disconnect(); } catch(e) {} }
      var panel = document.getElementById('cbt-panel');
      if (!panel) return;
      _cbtBrandObserver = new MutationObserver(function() { cbtScheduleBrandCheck(); });
      _cbtBrandObserver.observe(panel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href'] });
    } catch(e) {}
  }
  /* v23.9.257: profile view removed — brand profile observer deleted. */
  /* v23.9.237: the suggestions dropdown lives under document.body, not
     inside #cbt-panel, so the panel observer never sees it. It gets its
     own observer, started by acRender when the dropdown is created and
     stopped by acClose when the dropdown is removed. Same throttle as the
     panel observer (cbtScheduleBrandCheck, at most once per second). */
  var _cbtBrandAcObserver = null;
  function cbtStartBrandAcObserver() {
    try {
      if (typeof MutationObserver !== 'function') return;
      if (_cbtBrandAcObserver) { try { _cbtBrandAcObserver.disconnect(); } catch(e) {} }
      var drop = document.getElementById('cbt-ac-drop');
      if (!drop) return;
      _cbtBrandAcObserver = new MutationObserver(function() { cbtScheduleBrandCheck(); });
      _cbtBrandAcObserver.observe(drop, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href'] });
    } catch(e) {}
  }
  function cbtStopBrandAcObserver() {
    try { if (_cbtBrandAcObserver) _cbtBrandAcObserver.disconnect(); } catch(e) {}
    _cbtBrandAcObserver = null;
  }

  function cbtCollapsePanelLikeReload() {
    _cbtPanelCollapsed = true;
    try { localStorage.setItem('cbt_panel_collapsed', '1'); } catch(e) {}
    var panel = null;
    try { panel = document.getElementById('cbt-panel'); } catch(eP) {}
    if (panel && typeof panel._cbtApplyCollapse === 'function') {
      try { panel._cbtApplyCollapse(true); } catch(eA) {}
      return;
    }
    if (!panel) return;
    try {
      var body = panel.querySelector('#cbt-body');
      if (body) { body.style.display = 'none'; body.style.minHeight = '0'; }
      var tabs = panel.querySelector('#cbt-tabs');
      if (tabs) tabs.style.display = 'none';
      var searchBar = panel.querySelector('#cbt-unified-search');
      if (searchBar) searchBar.style.display = 'none';
      var drag = panel.querySelector('#cbt-drag-bottom');
      if (drag) drag.style.display = 'none';
      var btn = panel.querySelector('#cbt-collapse-btn');
      if (btn) btn.textContent = '▼';
    } catch(eD) {}
  }
  var _cbtCatchUpPoll = false; /* one-time bypass of the collapsed guard in pollActiveTasks, set by cbtExpandCatchUp() */
  function cbtIsPanelCollapsed() { return !!_cbtPanelCollapsed; }
  /* v23.9.247: the ▶ Running button and the run flow must never expand
     the dashboard panel. Investigation of v23.9.246 found NO direct path
     from the Run button or a run start/finish to the panel: the click
     handler only opens the AFA progress modal, and afaRun/afaSummary only
     render into that modal. The real auto-expand path is the MOUNT-TIME
     RESTORE in injectPanel: it re-applies
     localStorage['cbt_panel_collapsed'], which flips to '0' the moment
     the panel is expanded once with ▼ — and the panel is remounted
     constantly while a job runs (panelWatcher MutationObserver, the 5s
     boardIsMisplaced check, route changes), so a remount during a run
     mounts the panel EXPANDED from that stale '0'. These helpers close
     it: the mount restore forces collapsed while a run is in progress,
     unless the user expanded the panel by hand DURING this run (only the
     ▼ button sets that flag, and it is cleared when a run ends). */
  var _cbtManualExpandDuringRun = false; /* ▼-only, cleared when a run ends */
  function cbtRunKeepsPanelCollapsed() {
    try { return typeof _afaRunning !== 'undefined' && !!_afaRunning && !_cbtManualExpandDuringRun; } catch(e) { return false; }
  }
  function cbtMountCollapsed() {
    try { if (localStorage.getItem('cbt_panel_collapsed') === '1') return true; } catch(e) {}
    return cbtRunKeepsPanelCollapsed();
  }
  function cbtReassertCollapsedIfWas(wasCollapsed) {
    if (!wasCollapsed) return;
    try { cbtCollapsePanelLikeReload(); } catch(e) {}
  }
  var WARN_ELAPSED_MIN = 15, ALERT_ELAPSED_MIN = 25;
  var WARN_RATE = 2.1, ALERT_RATE = 1.5;

  /* Trusted-rate guardrail.
     COMO packagesBatched is cumulative for the current job. A cumulative
     package count must never be divided by a newer/reset BATCHING sub-operation
     start. Rates above this ceiling are treated as invalid rather than shown
     or stored as real performance. */
  var CBT_MAX_VALID_RATE = 20;
  var CBT_OBS_RATE_MIN_WINDOW_MS = 30000;
  var _cbtObservedProgressByRef = Object.create(null);

  /* LIVE ELAPSED / CLOCK STABILITY
     --------------------------------
     Live time is derived from the CURRENT BATCHING operation returned by the
     authoritative active-jobs feed.  Passive page/API responses are still
     useful for names/package counts, but they are not allowed to choose or
     replace a live timer start.

     Important protections:
       - timestamps are normalized whether COMO sends seconds, milliseconds,
         microseconds, or an ISO timestamp;
       - when operationDetails contains more than one BATCHING operation,
         cumulative packages use the EARLIEST credible BATCHING start for that
         same job, preventing a newer sub-operation from resetting the timer;
       - the first authoritative start is locked, but the API may correct that
         lock BACKWARD if it later reveals an earlier credible start;
       - a reused cart/shortClientRef is recognized as a NEW job by job id,
         task id, created time, or a changed start after a missing-data gap;
       - removed carts keep their lock only briefly, not for hours;
       - when the response exposes an HTTP Date header, elapsed time runs from
         a monotonic server-calibrated clock, so a bad/changing workstation
         clock cannot make the timer jump or show the wrong duration. */
  var _cbtLiveStartByRef = Object.create(null);
  var _cbtMissingPollsByRef = Object.create(null);
  var CBT_START_RETAIN_AFTER_MISSING_MS = 30000;  // enough for a transient API gap
  var CBT_START_CACHE_TTL_MS = 15 * 60 * 1000;
  var CBT_MAX_LIVE_AGE_MS = 12 * 60 * 60 * 1000;

  var _cbtClockAnchorServerMs = null;
  var _cbtClockAnchorPerfMs = null;
  var _cbtClockLastNowMs = 0;

  function cbtPerfNow() {
    try {
      if (typeof performance !== 'undefined' && performance && typeof performance.now === 'function') {
        return performance.now();
      }
    } catch(e) {}
    return Date.now();
  }

  function cbtNowMs() {
    var now;
    if (_cbtClockAnchorServerMs != null && _cbtClockAnchorPerfMs != null) {
      now = _cbtClockAnchorServerMs + (cbtPerfNow() - _cbtClockAnchorPerfMs);
    } else {
      now = Date.now();
    }
    if (!isFinite(now)) now = Date.now();
    /* A clock used for an elapsed timer must never go backwards, even if the
       device clock is corrected while the page is open. */
    if (now < _cbtClockLastNowMs) now = _cbtClockLastNowMs;
    else _cbtClockLastNowMs = now;
    return now;
  }

  function cbtCalibrateServerClock(response, requestPerfMs) {
    try {
      if (!response || !response.headers || typeof response.headers.get !== 'function') return;
      var raw = response.headers.get('date') || response.headers.get('Date');
      if (!raw) return;
      var serverMs = Date.parse(raw);
      if (!isFinite(serverMs)) return;
      var receivePerf = cbtPerfNow();
      var halfRtt = Math.max(0, Math.min(2000, (receivePerf - requestPerfMs) / 2));
      var candidateNow = serverMs + halfRtt;

      if (_cbtClockAnchorServerMs == null || _cbtClockAnchorPerfMs == null) {
        _cbtClockAnchorServerMs = candidateNow;
        _cbtClockAnchorPerfMs = receivePerf;
        _cbtClockLastNowMs = candidateNow;
        return;
      }

      /* HTTP Date is normally whole-second precision. Do not re-anchor for
         sub-second rounding noise. Only correct a material (>5s) drift, such
         as the workstation clock being changed while the page is open. */
      var anchoredNow = _cbtClockAnchorServerMs + (receivePerf - _cbtClockAnchorPerfMs);
      if (Math.abs(candidateNow - anchoredNow) > 5000) {
        _cbtClockAnchorServerMs = candidateNow;
        _cbtClockAnchorPerfMs = receivePerf;
        if (candidateNow > _cbtClockLastNowMs) _cbtClockLastNowMs = candidateNow;
      }
    } catch(e) {}
  }

  function cbtNormalizeEpochMs(value) {
    if (value == null || value === '') return null;

    if (typeof value === 'string' && !/^[-+]?\d+(?:\.\d+)?$/.test(value.trim())) {
      var parsed = Date.parse(value);
      return isFinite(parsed) && parsed > 0 ? parsed : null;
    }

    var n = Number(value);
    if (!isFinite(n) || n <= 0) return null;

    /* Current epoch values are roughly:
         seconds      1.7e9
         milliseconds 1.7e12
         microseconds 1.7e15
         nanoseconds  1.7e18 */
    if (n >= 1e17) n = n / 1000000;
    else if (n >= 1e14) n = n / 1000;
    else if (n < 1e11) n = n * 1000;

    return isFinite(n) && n > 0 ? n : null;
  }

  function cbtTaskGeneration(data) {
    if (!data || typeof data !== 'object') return '';

    /* Prefer stable job/task identities. A generic `id` is still deliberately
       excluded because different COMO payload shapes can use it for unrelated
       objects that happen to describe the same cart. */
    var fields = ['jobId','jobID','taskId','taskID','jobUuid','jobUUID','taskUuid','taskUUID'];
    for (var i = 0; i < fields.length; i++) {
      var v = data[fields[i]];
      if (v != null && String(v).trim()) return 'job:' + String(v).trim();
    }

    /* Creation time is a stable fallback identity, but is NEVER used as the
       elapsed timer start. */
    var createdFields = ['created','createdAt','creationTime','createdTime'];
    for (var c = 0; c < createdFields.length; c++) {
      var createdMs = cbtNormalizeEpochMs(data[createdFields[c]]);
      if (createdMs) return 'created:' + Math.round(createdMs);
    }

    /* Last-resort identity only. Use the EARLIEST BATCHING start because the
       package counter is cumulative across BATCHING sub-operations. */
    var ops = Array.isArray(data.operationDetails) ? data.operationDetails : [];
    var earliest = Infinity;
    for (var j = 0; j < ops.length; j++) {
      var op = ops[j];
      if (!op || String(op.name || '').toUpperCase() !== 'BATCHING') continue;
      var ms = cbtNormalizeEpochMs(op.start);
      if (ms && ms < earliest) earliest = ms;
    }
    return isFinite(earliest) ? 'batch:' + Math.round(earliest) : '';
  }

  function cbtBatchingOpInfo(data, liveOnly) {
    if (!data || typeof data !== 'object') return null;
    var ops = Array.isArray(data.operationDetails) ? data.operationDetails : [];
    var wholeState = String(data.state || '').toUpperCase();
    var candidates = [];
    var hasLiveEvidence = wholeState === 'BATCHING';

    for (var i = 0; i < ops.length; i++) {
      var op = ops[i];
      if (!op || String(op.name || '').toUpperCase() !== 'BATCHING') continue;

      var startMs = cbtNormalizeEpochMs(op.start);
      if (!startMs) continue;

      var endMs = cbtNormalizeEpochMs(op.end);
      var opState = String(op.state || op.operationState || '').toUpperCase();
      var explicitActive =
        opState === 'IN_PROGRESS' ||
        opState === 'STARTED' ||
        opState === 'ACTIVE';
      var explicitDone =
        opState === 'COMPLETED' ||
        opState === 'COMPLETE' ||
        opState === 'FINISHED' ||
        opState === 'DONE';

      if (explicitActive) hasLiveEvidence = true;

      var credible = true;
      if (liveOnly && _cbtClockAnchorServerMs != null) {
        var nowMs = cbtNowMs();
        if (startMs > nowMs + 5 * 60 * 1000) credible = false;
        if (startMs < nowMs - CBT_MAX_LIVE_AGE_MS) credible = false;
      }

      if (!credible) continue;
      candidates.push({
        op: op,
        startMs: startMs,
        endMs: endMs,
        explicitActive: explicitActive,
        explicitDone: explicitDone,
        state: opState
      });
    }

    if (!candidates.length) return null;
    if (liveOnly && !hasLiveEvidence) return null;

    /* packagesBatched is cumulative for the job. Therefore the matching time
       interval must begin at the EARLIEST credible BATCHING start, not at a
       later BATCHING sub-operation that may have appeared after packages were
       already counted. */
    var earliest = candidates[0];
    var latestEnd = null;
    for (var j = 0; j < candidates.length; j++) {
      if (candidates[j].startMs < earliest.startMs) earliest = candidates[j];
      if (candidates[j].endMs && (!latestEnd || candidates[j].endMs > latestEnd)) {
        latestEnd = candidates[j].endMs;
      }
    }

    /* v23.9.243: also report the LATEST op's state, whether ANY op was
       cancelled, and whether any op explicitly finished — recordCompletedBatch
       needs them (a later-cancelled op must not be hidden behind the earliest
       op's COMPLETED, and an explicitly-done op with no end timestamp can
       still be recorded). `state` keeps its old meaning (earliest op). */
    var latestOp = candidates[0], anyCancelled = false, anyExplicitDone = false;
    for (var k = 0; k < candidates.length; k++) {
      if (candidates[k].startMs > latestOp.startMs) latestOp = candidates[k];
      var _cs = String(candidates[k].state || '').toUpperCase();
      if (_cs === 'CANCELLED' || _cs === 'CANCELED') anyCancelled = true;
      if (candidates[k].explicitDone) anyExplicitDone = true;
    }
    return {
      op: earliest.op,
      startMs: earliest.startMs,
      endMs: latestEnd,
      live: !!liveOnly,
      state: earliest.state,
      latestState: latestOp.state,
      anyCancelled: anyCancelled,
      explicitDone: anyExplicitDone
    };
  }

  function cbtRawBatchingStartMs(data, liveOnly) {
    var info = cbtBatchingOpInfo(data, !!liveOnly);
    return info ? info.startMs : null;
  }

  function cbtIsLiveBatch(data) {
    if (!data || typeof data !== 'object') return false;
    var jobState = String(data.state || '').toUpperCase();
    if (jobState === 'BATCHING') return true;
    if (/^(BATCHED|DROPPING|STOWING|COMPLETED|COMPLETE|CANCELLED|CANCELED|DONE|FINISHED|CLOSED)$/.test(jobState)) return false;
    var ops = Array.isArray(data.operationDetails) ? data.operationDetails : [];
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i];
      if (!op || String(op.name || '').toUpperCase() !== 'BATCHING') continue;
      var st = String(op.state || op.operationState || '').toUpperCase();
      if (st === 'IN_PROGRESS' || st === 'STARTED' || st === 'ACTIVE') return true;
    }
    return false;
  }

  function cbtObserveAuthoritativeLive(data) {
    if (!cbtIsLiveBatch(data) || !data.shortClientRef) return null;
    var ref = String(data.shortClientRef);
    var info = cbtBatchingOpInfo(data, true);
    if (!info || !info.startMs) return null;

    var now = cbtNowMs();
    var generation = cbtTaskGeneration(data);
    var cur = _cbtLiveStartByRef[ref];
    var replace = !cur;

    if (cur) {
      var oldGen = String(cur.generation || '');
      var newGen = String(generation || '');
      var bothBatchFallbacks =
        oldGen.indexOf('batch:') === 0 &&
        newGen.indexOf('batch:') === 0;

      /* Strong/created identity change means a genuinely new job. For the
         unstable last-resort batch:start identity, do not call it a new job
         while the cart has remained continuously present; the API may simply
         have revealed an earlier operation. */
      if (generation && cur.generation && generation !== cur.generation) {
        if (!(bothBatchFallbacks && !cur.missingSince)) replace = true;
      }

      /* A cart that disappeared and later returns with a different real start
         is a new batch even if no strong identity was available. */
      if (!replace && cur.missingSince && Math.abs(info.startMs - cur.ms) > 1000) {
        replace = true;
      }
    }

    if (replace) {
      cur = _cbtLiveStartByRef[ref] = {
        ms: info.startMs,
        generation: generation,
        lastSeen: now,
        missingSince: 0,
        source: 'api-earliest'
      };
      delete _cbtObservedProgressByRef[ref];
    } else {
      /* Critical v23.9.84 fix: for the SAME job, an authoritative API update
         may correct the clock only BACKWARD. It can never shorten elapsed time
         by introducing a newer BATCHING sub-operation. */
      if (info.startMs < cur.ms - 1000) {
        cur.ms = info.startMs;
        cur.source = 'api-corrected-earlier';
      }
      if (!cur.generation && generation) cur.generation = generation;
      else if (generation && String(cur.generation || '').indexOf('batch:') === 0 &&
               String(generation).indexOf('batch:') === 0) {
        cur.generation = generation;
      }
      cur.lastSeen = now;
      cur.missingSince = 0;
    }
    return cur.ms;
  }

  function cbtStableLiveStartMs(data, isLive) {
    if (!data || typeof data !== 'object') return null;
    var ref = data.shortClientRef != null ? String(data.shortClientRef) : '';
    var generation = cbtTaskGeneration(data);
    var cur = ref ? _cbtLiveStartByRef[ref] : null;

    if (cur) {
      /* Missing identity on a partial response is NOT a reason to reject the
         existing lock. If an actual new job generation is present, wait for
         that new task's own BATCHING start instead of borrowing the old one. */
      if (!generation || !cur.generation || generation === cur.generation) return cur.ms;
    }

    if (isLive) {
      /* Important fallback: activeJobsWithSiteSummary does not always carry
         operationDetails in every deployment/response. If another current COMO
         response contains the real BATCHING operation, allow it to seed the
         clock ONCE. We never use `created` for a live timer and never replace a
         same-generation lock after it has been chosen. */
      var info = cbtBatchingOpInfo(data, true);
      if (info && info.startMs) {
        if (!ref) return info.startMs;

        var now = cbtNowMs();
        var fresh = {
          ms: info.startMs,
          generation: generation,
          lastSeen: now,
          missingSince: 0,
          source: 'observed-live'
        };

        /* Different generation = the cart has a new batch, so a new start is
           correct. Otherwise only fill a missing lock; do not twitch between
           multiple timestamps. */
        if (!cur || (generation && cur.generation && generation !== cur.generation)) {
          _cbtLiveStartByRef[ref] = fresh;
          return fresh.ms;
        }

        return cur.ms;
      }

      return null;
    }

    /* For a finished batch, use the latest BATCHING operation if the live lock
       is unavailable, then fall back to created so history is not discarded. */
    var opMs = cbtRawBatchingStartMs(data, false);
    if (opMs) return opMs;
    return cbtNormalizeEpochMs(data.created);
  }

  function cbtForgetLiveStart(ref) {
    if (ref == null) return;
    ref = String(ref);
    try { delete _cbtLiveStartByRef[ref]; } catch(e) {}
    try { delete _cbtMissingPollsByRef[ref]; } catch(e) {}
    try { delete _cbtObservedProgressByRef[ref]; } catch(e) {}
  }

  function cbtMarkLiveMissing(ref) {
    ref = String(ref);
    var cur = _cbtLiveStartByRef[ref];
    if (cur && !cur.missingSince) cur.missingSince = cbtNowMs();
  }

  function cbtPruneOldLiveStarts() {
    var now = cbtNowMs();
    Object.keys(_cbtLiveStartByRef).forEach(function(ref) {
      var e = _cbtLiveStartByRef[ref];
      var expiredMissing = e && e.missingSince && (now - e.missingSince > CBT_START_RETAIN_AFTER_MISSING_MS);
      var expiredIdle = !e || !e.lastSeen || (now - e.lastSeen > CBT_START_CACHE_TTL_MS);
      if (expiredMissing || expiredIdle) {
        try { delete _cbtLiveStartByRef[ref]; } catch(err) {}
        try { delete _cbtMissingPollsByRef[ref]; } catch(err2) {}
        try { delete _cbtObservedProgressByRef[ref]; } catch(err3) {}
      }
    });
  }

  var STORAGE_KEY = 'cbt_history', DATE_KEY = 'cbt_history_date';
  var WEEKLY_KEY = 'cbt_weekly_history', WEEKLY_DAYS = 7;
  var ALL_NAMES_KEY = 'cbt_all_names';
  var DEVICE_ID_KEY  = 'cbt_device_id';

  // Persistent device ID — generated once, lives in GM storage forever
  function getDeviceId() {
    var id = gmGet(DEVICE_ID_KEY, null);
    if (!id) {
      id = 'dev_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
      gmSet(DEVICE_ID_KEY, id);
    }
    return id;
  }
  var MY_DEVICE_ID = null; // set in start()

  // ── Firebase Realtime Database sync ──
  // All three syncs (names, today, weekly) use your Firebase project.
  // Names use PATCH — server-side merge means a push can never remove
  // another computer's names at the database level.
  // History and weekly use per-device PUT paths so each computer only
  // touches its own slice; pulls read the full tree and sum other devices.
  var FIREBASE_URL          = 'https://como-sync-default-rtdb.firebaseio.com';
  var FIREBASE_NAMES_PATH   = '/como_names.json';
  function syncEnabled()    { return false; } // Firebase is locked; keep reports local.
  function syncUrl()        { return FIREBASE_URL + FIREBASE_NAMES_PATH; }
  function cbtReportRoot(kind) { return '/como_reports_v3/' + encodeURIComponent(STORE_ID || 'unknown') + '/' + kind; }
  function syncHistoryUrl() { return FIREBASE_URL + cbtReportRoot('today') + '.json'; }
  function syncWeeklyUrl()  { return FIREBASE_URL + cbtReportRoot('weekly') + '.json'; }
  function syncHistoryDeviceUrl(devId) { return FIREBASE_URL + cbtReportRoot('today') + '/devices/' + devId + '.json'; }
  function syncHistoryMetaUrl(devId)   { return FIREBASE_URL + cbtReportRoot('today') + '/meta/' + devId + '.json'; }
  function syncWeeklyDeviceUrl(devId)  { return FIREBASE_URL + cbtReportRoot('weekly') + '/devices/' + devId + '.json'; }
  function syncWeeklyMetaUrl(devId)    { return FIREBASE_URL + cbtReportRoot('weekly') + '/meta/' + devId + '.json'; }

  // ── Own vs Remote cache keys ──
  // OWN = only this device's recorded batches (pushed to Pantry)
  // REMOTE_CACHE = sum of all OTHER devices' slices (rebuilt on pull, never pushed)
  var OWN_WEEKLY_KEY            = 'cbt_own_weekly';
  var WEEKLY_PERIOD_KEY         = 'cbt_weekly_period_start';
  var REMOTE_HISTORY_KEY        = 'cbt_remote_history_cache';
  var REMOTE_HISTORY_DATE_KEY   = 'cbt_remote_history_date';
  var REMOTE_WEEKLY_KEY         = 'cbt_remote_weekly_cache';
  var REMOTE_WEEKLY_PERIOD_KEY  = 'cbt_remote_weekly_period_start';
  var HISTORY_SYNC_SCHEMA_KEY   = 'cbt_history_sync_schema_v2';
  var WEEKLY_SYNC_SCHEMA_KEY    = 'cbt_weekly_sync_schema_v2';

  function cbtEventStoreMatches(id) {
    try { return decodeURIComponent(id).split('|')[0] === String(STORE_ID || ''); } catch(e) { return false; }
  }
  function cbtStoreHistoryOnly(records) {
    var out={};
    Object.keys(records || {}).forEach(function(name) {
      var row=records[name];
      if (!row || typeof row!=='object') return;
      var events={};
      Object.keys(row._cbtEvents || {}).forEach(function(id) {
        if(cbtEventStoreMatches(id))events[id]=row._cbtEvents[id];
      });
      if(Object.keys(events).length)out[name]={assoc:row.assoc || name,_cbtEvents:events,_cbtLegacy:{}};
    });
    return out;
  }
  function cbtScopeReportStorage() {
    function localGet(key){try{return localStorage.getItem(key);}catch(e){return null;}}
    function localSet(key,value){try{localStorage.setItem(key,value);}catch(e){}}
    var suffix='_store_'+encodeURIComponent(STORE_ID || 'unknown');
    var pairs=[['cbt_history',function(v){STORAGE_KEY=v;}],['cbt_history_date',function(v){DATE_KEY=v;}],
      ['cbt_weekly_history',function(v){WEEKLY_KEY=v;}],['cbt_own_weekly',function(v){OWN_WEEKLY_KEY=v;}],
      ['cbt_weekly_period_start',function(v){WEEKLY_PERIOD_KEY=v;}],
      ['cbt_remote_history_cache',function(v){REMOTE_HISTORY_KEY=v;}],
      ['cbt_remote_history_date',function(v){REMOTE_HISTORY_DATE_KEY=v;}],
      ['cbt_remote_weekly_cache',function(v){REMOTE_WEEKLY_KEY=v;}],
      ['cbt_remote_weekly_period_start',function(v){REMOTE_WEEKLY_PERIOD_KEY=v;}]];
    pairs.forEach(function(pair){pair[1](pair[0]+suffix);});
    /* One non-destructive migration: retain only positively identified
       current-store cart events. Original unscoped data stays untouched. */
    var marker='cbt_report_store_migrated_v3'+suffix;
    if(!gmGet(marker,null) && !localGet(marker)){
      function read(key){
        var out={};
        [gmGet(key,null),localGet(key)].forEach(function(v){
          try {
            var part=typeof v==='string'?JSON.parse(v):v;
            if(!part || typeof part!=='object')return;
            Object.keys(part).forEach(function(name){
              if(key.indexOf('weekly')!==-1){
                if(!out[name])out[name]={};
                Object.keys(part[name] || {}).forEach(function(assoc){
                  out[name][assoc]=cbtMergePerformance(out[name][assoc],part[name][assoc],true);
                });
              }else out[name]=cbtMergePerformance(out[name],part[name],true);
            });
          }catch(ignore){}
        });return out;
      }
      function copy(oldKey,newKey,week){
        if(gmGet(newKey,null) || localGet(newKey))return;
        var old=read(oldKey), out={};
        if(week)Object.keys(old).forEach(function(day){out[day]=cbtStoreHistoryOnly(old[day]);});
        else out=cbtStoreHistoryOnly(old);
        var json=JSON.stringify(out);gmSet(newKey,json);localSet(newKey,json);
      }
      copy('cbt_history',STORAGE_KEY,false);copy('cbt_own_weekly',OWN_WEEKLY_KEY,true);
      copy('cbt_weekly_history',WEEKLY_KEY,true);
      copy('cbt_remote_history_cache',REMOTE_HISTORY_KEY,false);copy('cbt_remote_weekly_cache',REMOTE_WEEKLY_KEY,true);
      [['cbt_history_date',DATE_KEY],['cbt_weekly_period_start',WEEKLY_PERIOD_KEY],
       ['cbt_remote_history_date',REMOTE_HISTORY_DATE_KEY],['cbt_remote_weekly_period_start',REMOTE_WEEKLY_PERIOD_KEY]].forEach(function(pair){
        var value=gmGet(pair[0],null) || localGet(pair[0]);
        if(value && !gmGet(pair[1],null)){gmSet(pair[1],value);localSet(pair[1],value);}
      });
      gmSet(marker,true);localSet(marker,'1');
    }
    _dispHistCache=null;_dispWeekCache=null;
    _cbtBatchHistory=null;_cbtBatchHistoryDirty=false;
    _cbtBatchWeekly=null;_cbtBatchWeeklyDirty=false;_cbtBatchWeeklyPeriod=null;_cbtBatchWeeklyPush=false;
    _cbtWeeklyPrunedScope='';_cbtRemoteReads=Object.create(null);
    _cbtRecRates={store:'',at:0,values:[]};
  }

  var taskCache = new Map();
  var _cbtRequestSequence = 0, _cbtLastSnapshotSequence = 0;
  var _cbtLiveSnapshotReady = false;
  var _cbtSnapshotRefs = new Set(), _cbtIngestSequence = 0;
  var _cbtTaskSequences = new Map();
  var _cbtDataBatchDepth=0, _cbtBatchHistory=null, _cbtBatchHistoryDirty=false;
  var _cbtBatchMemoKeys=null; /* v23.9.256 (R3): completion memo keys set inside the current batch, so a failed deferred save can drop exactly those keys */
  var _cbtBatchWeekly=null, _cbtBatchWeeklyDirty=false, _cbtBatchWeeklyPeriod=null, _cbtBatchWeeklyPush=false;
  var _cbtBatchHof=null, _cbtBatchHofDirty=false;
  function cbtRunDataBatch(fn) {
    _cbtDataBatchDepth++;
    if (_cbtDataBatchDepth === 1) _cbtBatchMemoKeys = [];
    try { return fn(); }
    finally {
      _cbtDataBatchDepth--;
      if (!_cbtDataBatchDepth) {
        var history=_cbtBatchHistory, save=_cbtBatchHistoryDirty;
        var hof=_cbtBatchHof, saveHof=_cbtBatchHofDirty;
        var weekly=_cbtBatchWeekly, saveWeek=_cbtBatchWeeklyDirty;
        var weekPeriod=_cbtBatchWeeklyPeriod, pushWeek=_cbtBatchWeeklyPush;
        var _batchMemoKeys = _cbtBatchMemoKeys; _cbtBatchMemoKeys = null;
        _cbtBatchHistory=null; _cbtBatchHistoryDirty=false;
        _cbtBatchHof=null; _cbtBatchHofDirty=false;
        _cbtBatchWeekly=null; _cbtBatchWeeklyDirty=false; _cbtBatchWeeklyPeriod=null; _cbtBatchWeeklyPush=false;
        /* v23.9.256 (R3): the old code ignored the deferred save returns
           in this finally — a failed save kept the completion memo, so
           the cart was lost for the session (same root cause as C2).
           Delete exactly the memo keys this batch set on failure, so a
           later presentation retries. */
        var _hSaveOk = true, _wSaveOk = true;
        if (save && history) _hSaveOk = saveHistory(history);
        if (saveHof && hof) hofSaveOwnTotals(hof);
        if (saveWeek && weekly) _wSaveOk = saveWeekly(weekly,!pushWeek,weekPeriod);
        if ((!_hSaveOk || !_wSaveOk) && _batchMemoKeys) {
          try {
            for (var _mi = 0; _mi < _batchMemoKeys.length; _mi++) _cbtCompletionMemo.delete(_batchMemoKeys[_mi]);
          } catch(eMemoBatch) {}
        }
      }
    }
  }
  function cbtAssociateKey(value) {
    return typeof value === 'string' ? value.trim().toLowerCase() : '';
  }
  /* v23.9.226: the localStorage scan captured non-name strings into the
     Names list — the live list contained the URN
     "urn:cdo:SWIFTPickExecutionAsyncReactor:AWS:Default". Associate logins
     never contain ':', '/', '?', '#' or '\' — those mean a URN, URL, path
     or storage key, not a person. Reject such strings at every capture
     site, and purge any already stored (see loadAllNames). */
  function cbtIsPlausibleAssociateName(name) {
    if (!name || typeof name !== 'string') return false;
    name = name.trim();
    if (!name || name.length > 60) return false;
    if (/[:\/?#\\]/.test(name)) return false;
    return true;
  }
  function cbtLiveItems(payload) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== 'object') return null;
    if (payload.shortClientRef != null) return [payload];
    var found = false, items = [];
    ['summaries','tasks','results','items','jobs','data'].forEach(function(key){
      if (Array.isArray(payload[key])) { found = true; items = items.concat(payload[key]); }
    });
    return found ? items : null;
  }
  function cbtSourceUpdatedMs(data) {
    return cbtNormalizeEpochMs(data && (data.updatedAt || data.lastUpdated || data.modifiedAt || data.updated || data.lastModified)) || 0;
  }
  function cbtTaskSignature(data) {
    return [data.state, data.associateId, data.associate, data.driverAssignment,
      data.packagesBatched, data.packagesCollected, data.totalExpectedPackages,
      cbtTaskGeneration(data), cbtSourceUpdatedMs(data),
      (Array.isArray(data.operationDetails) ? data.operationDetails : []).filter(Boolean).map(function(op){ return [op.name,op.state,op.operationState,op.start,op.end].join(':'); }).join('|')].join('~');
  }
  function cbtApplyLiveSnapshot(payload, sequence) {
    /* v23.9.256 (L3): prove staleness BEFORE touching the payload at all —
       a snapshot older than the last applied one used to pay the
       cbtLiveItems envelope walk first. The canonical walk below still
       runs only for live snapshots. The deepCaptureNames + afaRecordJobs
       merge was NOT done: the two walks have different side effects and
       caps, and equivalence could not be proven by test (see README). */
    if (sequence != null && sequence < _cbtLastSnapshotSequence) return false;
    var items = cbtLiveItems(payload);
    // Unknown envelopes and failed reads never clear valid current work.
    if (items == null || sequence < _cbtLastSnapshotSequence) return false;
    var canonical = new Map();
    items.forEach(function(data){
      if (!data || data.shortClientRef == null) return;
      var ref = String(data.shortClientRef).trim(); if (!ref) return;
      var previous = canonical.get(ref);
      if (!previous) { canonical.set(ref,data); return; }
      var oldAt = cbtSourceUpdatedMs(previous), newAt = cbtSourceUpdatedMs(data);
      var oldInfo = cbtBatchingOpInfo(previous,false), newInfo = cbtBatchingOpInfo(data,false);
      var oldStart = oldInfo && oldInfo.startMs || 0, newStart = newInfo && newInfo.startMs || 0;
      if (newAt > oldAt || (newAt === oldAt && newStart > oldStart)) canonical.set(ref,data);
      else if (newAt === oldAt && newStart === oldStart) {
        // Complementary fragments of the same job can fill omitted fields.
        var merged = Object.assign({},previous,data);
        if (previous.state && !cbtIsLiveBatch(previous) && cbtIsLiveBatch(data)) { merged.state=previous.state; merged.operationDetails=previous.operationDetails; }
        if (cbtTaskGeneration(previous) && cbtTaskGeneration(data) &&
            cbtTaskGeneration(previous) !== cbtTaskGeneration(data)) return;
        if (!Array.isArray(data.operationDetails) || !data.operationDetails.length) merged.operationDetails = previous.operationDetails;
        canonical.set(ref,merged);
      }
    });
    _cbtLastSnapshotSequence = sequence;
    _cbtLiveSnapshotReady = true;
    _cbtSnapshotRefs = new Set();
    canonical.forEach(function(data,ref){ if (cbtIsLiveBatch(data)) _cbtSnapshotRefs.add(ref); });
    var previousSequence = _cbtIngestSequence;
    _cbtIngestSequence = sequence;
    try { cbtRunDataBatch(function(){
      canonical.forEach(function(data){ ingestItem(data,true); });
      taskCache.forEach(function(data,ref){
        if (_cbtSnapshotRefs.has(ref) || (_cbtTaskSequences.get(ref) || 0) > sequence) return;
        taskCache.delete(ref); cbtMarkLiveMissing(ref); _cbtTaskSequences.delete(ref);
      });
      deepCaptureNames(payload,0);
      try { afaRecordJobs(payload,0); } catch(e) {}
      try { p1hNoteLiveTaskChanges(canonical); } catch(eP1hChanges) {}
      if (!cbtIsPanelCollapsed()) { try { p1hScheduleVisibleScan(); } catch(eP1h) {} } /* v23.9.227: the visible scan is DOM work; the saver (ingest above) still runs */
    }); } finally { _cbtIngestSequence = previousSequence; }
    cbtPruneOldLiveStarts();
    // Reuse full Live data once per existing five-second stats cadence.
    // Incomplete totals continue to wait for the summary endpoint.
    if(items.length===0 || (canonical.size>0 && Array.from(canonical.values()).every(function(d){return d.totalExpectedPackages!=null && isFinite(Number(d.totalExpectedPackages));}))) {
      cbtQueueCurrentStats(Array.from(canonical.values()));
    } /* v23.9.230: snapshot stats run while collapsed too. This is the fast path open uses: COMO's own app delivers its first activeJobsWithSiteSummary snapshot seconds after boot, and the passive hook feeds it here regardless of collapse. Only the stats computation + strip write run — tab renders stay off (requestLiveRender below is collapsed-gated) and the empty-data guard in cbtApplyCurrentStats still applies, so an empty snapshot cannot stamp 0s. */
    requestLiveRender(); // Includes an authoritative empty array/count of zero.
    return true;
  }

  var activeTab = 'live';

  var _liveRenderPending = false;
  function requestLiveRender() {
    /* v23.9.257: profile view removed — no profile refresh on Live render. */
    /* Do not rebuild a hidden/non-mounted Live table. Data still updates in
       taskCache and renders immediately when Live becomes visible.

       The Live table body is #cbt-tbody. v23.9.24 accidentally checked a
       different/nonexistent ID, so taskCache filled but the first Live render
       was skipped until the user switched tabs. */
    if (document.hidden || activeTab !== 'live') return;
    if (cbtIsPanelCollapsed()) return; /* v23.9.227: no renders while off */
    if (!document.getElementById('cbt-tbody')) return;
    if (_liveRenderPending) return;

    _liveRenderPending = true;
    var raf = (typeof requestAnimationFrame === 'function')
      ? requestAnimationFrame
      : function(cb){ return setTimeout(cb, 16); };

    raf(function(){
      _liveRenderPending = false;
      if (activeTab === 'live' && document.getElementById('cbt-tbody')) {
        try { renderLive(); } catch(e) {}
      }
    });
  }
  var weeklySortKey = 'bestRate', weeklySortAsc = false, weeklySearchTerm = '';
  var liveSortKey = 'rate', liveSortAsc = false, liveSearchTerm = '';
  /* Set once the user actually clicks a Live column header. Until then the
     list keeps its default behaviour of floating LOW batchers to the top. */
  var liveSortUser = false;
  var historySortKey = 'bestRate', historySortAsc = false, historySearchTerm = '';
  var namesSearchTerm = '';
  var hofSearchTerm = '';
  /* One name-only search term is shared across every Batcher Timers tab.
     Switching tabs keeps the same associate query instead of clearing it. */
  var dashboardSearchTerm = '';
  var _allNamesCache = null;

  var _cbtFormatters = new Map();
  var _cbtTodayCache = { scope: '', second: -1, value: '' };
  function cbtFormatter(kind, timezone, options) {
    /* v23.9.253: the key used to ignore `options`, so two formatters
       of the same kind/timezone with different options shared one
       cached instance. Latent today (each kind is always called with
       the same options), but one wrong call site away from wrong dates. */
    var key = kind + '|' + timezone + '|' + JSON.stringify(options || {});
    var formatter = _cbtFormatters.get(key);
    if (!formatter) {
      formatter = new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: timezone }, options));
      if (_cbtFormatters.size >= 16) _cbtFormatters.delete(_cbtFormatters.keys().next().value);
      _cbtFormatters.set(key, formatter);
    }
    return formatter;
  }
  function cbtStoreDateKey(at, timezone) {
    return cbtFormatter('date', timezone || getStoreTimezone(), {
      year:'numeric', month:'numeric', day:'numeric'
    }).format(new Date(at));
  }
  function todayStr() {
    /* Today is the STORE'S calendar day, not the workstation's timezone.
       This makes every computer roll Today at the same store midnight. */
    try {
      var now = Date.now(), timezone = getStoreTimezone();
      var scope = String(STORE_ID) + '|' + timezone, second = Math.floor(now / 1000);
      if (_cbtTodayCache.scope !== scope || _cbtTodayCache.second !== second) {
        _cbtTodayCache = { scope:scope, second:second, value:cbtStoreDateKey(now,timezone) };
      }
      return _cbtTodayCache.value;
    } catch(e) {
      return new Date().toLocaleDateString('en-US');
    }
  }

  function cbtDateKeyParts(dateKey) {
    var m = String(dateKey || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return null;
    var mo = parseInt(m[1], 10), d = parseInt(m[2], 10), y = parseInt(m[3], 10);
    if (!mo || !d || !y) return null;
    return { y:y, m:mo, d:d };
  }

  function cbtDateKeyEpoch(dateKey) {
    var p = cbtDateKeyParts(dateKey);
    return p ? Date.UTC(p.y, p.m - 1, p.d) : NaN;
  }

  function cbtDateKeyFromEpoch(ms) {
    var d = new Date(ms);
    return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '/' + d.getUTCFullYear();
  }

  function cbtWeekStartForDateKey(dateKey) {
    var ms = cbtDateKeyEpoch(dateKey);
    if (!isFinite(ms)) return null;
    var dow = new Date(ms).getUTCDay(); /* Sunday = 0 */
    return cbtDateKeyFromEpoch(ms - dow * 86400000);
  }

  function currentWeekStartStr() {
    return cbtWeekStartForDateKey(todayStr()) || todayStr();
  }

  function cbtIsDateInCurrentWeek(dateKey) {
    var day = cbtDateKeyEpoch(dateKey);
    var start = cbtDateKeyEpoch(currentWeekStartStr());
    if (!isFinite(day) || !isFinite(start)) return false;
    return day >= start && day < start + 7 * 86400000;
  }

  function fmt(s) {
    if (s == null || isNaN(s) || s < 0) return '--:--';
    return String(Math.floor(s / 60)).padStart(2,'0') + ':' + String(Math.floor(s % 60)).padStart(2,'0');
  }
  function fmtHours(s) {
    if (!s) return '0h';
    var h = s / 3600;
    return h >= 1 ? h.toFixed(1) + 'h' : Math.round(s / 60) + 'm';
  }

  // loadWeekly / saveWeekly — OWN batches only. Never stores remote data.
  // Weekly is a true calendar week: Sunday 12:00 AM through Saturday 11:59 PM.
  function loadWeekly() {
    if (_cbtDataBatchDepth && _cbtBatchWeekly) return _cbtBatchWeekly;
    var currentWeek = currentWeekStartStr();
    var storedPeriod = null;
    try { storedPeriod = gmGet(WEEKLY_PERIOD_KEY, null); } catch(e0) {}
    if (!storedPeriod) {
      try { storedPeriod = localStorage.getItem(WEEKLY_PERIOD_KEY); } catch(e1) {}
    }

    var result = {};
    try {
      var gm = gmGet(OWN_WEEKLY_KEY, null) || gmGet(WEEKLY_KEY, null);
      if (gm) result = (typeof gm === 'string') ? JSON.parse(gm) : gm;
    } catch(e2) {}
    try {
      var localRaw = localStorage.getItem(OWN_WEEKLY_KEY) || localStorage.getItem(WEEKLY_KEY) || '{}';
      var ls = localRaw === gm ? {} : JSON.parse(localRaw);
      for (var dk in ls) {
        if (!result[dk]) result[dk] = {};
        for (var a in ls[dk]) { result[dk][a] = cbtMergePerformance(result[dk][a],ls[dk][a],true); }
      }
    } catch(e3) {}

    /* First run after upgrading: keep only dates that belong to THIS week.
       A real week transition is handled by cbtResetTodayForNewDay(), which
       explicitly clears the local weekly slice before pushing it. */
    result = sanitizeWeekly(result || {});

    if (storedPeriod !== currentWeek) {
      gmSet(WEEKLY_PERIOD_KEY, currentWeek);
      try { localStorage.setItem(WEEKLY_PERIOD_KEY, currentWeek); } catch(e4) {}
    }

    if (_cbtDataBatchDepth) _cbtBatchWeekly = result;
    return result;
  }

  function saveWeekly(w, skipPush, periodKey) {
    /* v23.9.224: typeof-guarded so extracted-slice test harnesses that
       stub save* functions without this helper still run. In the live
       script the helper is always defined (function declaration). */
    if (typeof cbtBumpHistoryDataVersion === 'function') cbtBumpHistoryDataVersion();
    cbtProfileChanged();
    _dispWeekCache = null;
    if (_cbtDataBatchDepth) {
      _cbtBatchWeekly=w; _cbtBatchWeeklyDirty=true;
      _cbtBatchWeeklyPeriod=periodKey || currentWeekStartStr();
      _cbtBatchWeeklyPush=_cbtBatchWeeklyPush || !skipPush;
      return true;
    }
    var currentWeek = periodKey || currentWeekStartStr();
    var clean = sanitizeWeekly(w || {}, periodKey);
    /* v23.9.232: safety net — if the sanitizer drops any day
       from the live key (e.g. a completion saved before the
       startup prune ran), archive those days first instead
       of silently losing them. The stored blob is unchanged
       (the days are still dropped from it); the typeof guard
       keeps extracted-slice test harnesses working. */
    try {
      if (typeof cbtArchiveHistoryDays === 'function') {
        var _dropped = {};
        Object.keys(w || {}).forEach(function(_dk){ if (!clean[_dk]) _dropped[_dk] = w[_dk]; });
        /* v23.9.253: if the archive save failed, the dropped days must
           stay in the blob — the old code dropped them either way (the
           save below writes `clean`), so a failed archive silently
           destroyed the detail. Restore them into clean; they stay
           until the next prune retries the archive. */
        if (Object.keys(_dropped).length) {
          if (cbtArchiveHistoryDays(_dropped) < 0) {
            Object.keys(_dropped).forEach(function(_dk){ clean[_dk] = _dropped[_dk]; });
          }
        }
      }
    } catch(eArchSave) {}
    var json = JSON.stringify(clean);
    /* v23.9.243: verify both mirrors and roll back on a half-write. GM and
       localStorage are two mirrors of the same blob; if one write fails
       (quota, crash between writes) the next load merges a stripped
       aggregate with the stale live row and double-counts it. A failed save
       now leaves both mirrors exactly as they were and reports false. */
    var _oldGm = null, _oldLs = null, _hadOldGm = false, _hadOldLs = false;
    try { _oldGm = gmGet(OWN_WEEKLY_KEY, null); _hadOldGm = (_oldGm != null); } catch(eOldG) {}
    try { _oldLs = localStorage.getItem(OWN_WEEKLY_KEY); _hadOldLs = (_oldLs != null); } catch(eOldL) {}
    try { localStorage.setItem(OWN_WEEKLY_KEY, json); } catch(eWL) {}
    try { gmSet(OWN_WEEKLY_KEY, json); } catch(eWG) {}
    /* v23.9.253: WEEKLY_PERIOD_KEY is NOT written here any more (see
       below) — the blob mirrors are verified first, and the period key
       only moves once the blob is known good (same disagreement as
       saveHistory's DATE_KEY). The old period is snapshotted here so
       the rollback below can restore it. */
    var _oldPeriodGm = null, _oldPeriodLs = null, _hadOldPeriodGm = false, _hadOldPeriodLs = false;
    try { _oldPeriodGm = gmGet(WEEKLY_PERIOD_KEY, null); _hadOldPeriodGm = (_oldPeriodGm != null); } catch(ePOG) {}
    try { _oldPeriodLs = localStorage.getItem(WEEKLY_PERIOD_KEY); _hadOldPeriodLs = (_oldPeriodLs != null); } catch(ePOL) {}
    /* Both mirrors must hold the new value: a GM=new / LS=old split is
       exactly the divergence that double-counts on the next load (the
       loader merges a stripped aggregate with the stale live row). */
    var _lsOk = false, _gmOk = false;
    try { _lsOk = (localStorage.getItem(OWN_WEEKLY_KEY) === json); } catch(eV) {}
    try { _gmOk = (gmGet(OWN_WEEKLY_KEY, null) === json); } catch(eV2) {}
    /* v23.9.253: hoisted out of the failure branch so the period-key
       rollback below (which runs on the success path) can reuse it. */
    var _rb = _hadOldGm ? _oldGm : (_hadOldLs ? _oldLs : null);
    if (!(_lsOk && _gmOk)) {
      if (_rb != null) {
        try { gmSet(OWN_WEEKLY_KEY, _rb); } catch(eRB) {}
        try { localStorage.setItem(OWN_WEEKLY_KEY, _rb); } catch(eRB2) {}
      } else {
        try { if (typeof GM_deleteValue === 'function') GM_deleteValue(OWN_WEEKLY_KEY); } catch(eRB4) {} /* v23.9.256 (C5/R1): as above */
        try { localStorage.removeItem(OWN_WEEKLY_KEY); } catch(eRB3) {}
      }
      return false;
    }
    /* v23.9.253: the period key moves only now, after the blob
       mirrors verified, and it is verified too — both mirrors must carry
       the new week. On any failure the blob is rolled back AND the old
       period is restored, so the blob and its period can never disagree
       again. */
    var _wPeriodGmOk = false, _wPeriodLsOk = false;
    try { localStorage.setItem(WEEKLY_PERIOD_KEY, currentWeek); } catch(eWPS) {}
    try { gmSet(WEEKLY_PERIOD_KEY, currentWeek); } catch(eWPG) {}
    try { _wPeriodLsOk = (localStorage.getItem(WEEKLY_PERIOD_KEY) === currentWeek); } catch(eWPV) {}
    try { _wPeriodGmOk = (gmGet(WEEKLY_PERIOD_KEY, null) === currentWeek); } catch(eWPV2) {}
    if (!(_wPeriodLsOk && _wPeriodGmOk)) {
      if (_rb != null) {
        try { gmSet(OWN_WEEKLY_KEY, _rb); } catch(eWPRB) {}
        try { localStorage.setItem(OWN_WEEKLY_KEY, _rb); } catch(eWPRB2) {}
      } else {
        try { if (typeof GM_deleteValue === 'function') GM_deleteValue(OWN_WEEKLY_KEY); } catch(eWPRB3b) {} /* v23.9.256 (C5/R1): as above */
        try { localStorage.removeItem(OWN_WEEKLY_KEY); } catch(eWPRB3) {}
      }
      try { if (_hadOldPeriodLs) localStorage.setItem(WEEKLY_PERIOD_KEY, _oldPeriodLs); else localStorage.removeItem(WEEKLY_PERIOD_KEY); } catch(eWPRB4) {}
      try { if (_hadOldPeriodGm) gmSet(WEEKLY_PERIOD_KEY, _oldPeriodGm); else if (typeof GM_deleteValue === 'function') GM_deleteValue(WEEKLY_PERIOD_KEY); } catch(eWPRB5) {}
      return false;
    }
    if (!skipPush) {
      setTimeout(function(){ if (typeof syncWeeklyPush === 'function') syncWeeklyPush(); }, 0);
    }
    return true;
  }

  // Remote weekly cache — other devices' data summed on pull, NEVER pushed.
  function loadRemoteWeekly() {
    var currentWeek = currentWeekStartStr();
    var period = null;
    try { period = gmGet(REMOTE_WEEKLY_PERIOD_KEY, null); } catch(e0) {}
    if (!period) {
      try { period = localStorage.getItem(REMOTE_WEEKLY_PERIOD_KEY); } catch(e1) {}
    }
    if (period !== currentWeek) return {};

    try {
      var gm = gmGet(REMOTE_WEEKLY_KEY, null);
      if (gm) return sanitizeWeekly((typeof gm === 'string') ? JSON.parse(gm) : gm);
    } catch(e2) {}
    try { return sanitizeWeekly(JSON.parse(localStorage.getItem(REMOTE_WEEKLY_KEY) || '{}')); }
    catch(e3) { return {}; }
  }

  function saveRemoteWeekly(w, periodKey) {
    /* v23.9.224: typeof-guarded so extracted-slice test harnesses that
       stub save* functions without this helper still run. In the live
       script the helper is always defined (function declaration). */
    if (typeof cbtBumpHistoryDataVersion === 'function') cbtBumpHistoryDataVersion();
    cbtProfileChanged();
    _dispWeekCache = null;
    var currentWeek = periodKey || currentWeekStartStr();
    var clean = sanitizeWeekly(w || {});
    var json = JSON.stringify(clean);
    gmSet(REMOTE_WEEKLY_KEY, json);
    gmSet(REMOTE_WEEKLY_PERIOD_KEY, currentWeek);
    try {
      localStorage.setItem(REMOTE_WEEKLY_KEY, json);
      localStorage.setItem(REMOTE_WEEKLY_PERIOD_KEY, currentWeek);
    } catch(e) {}
    /* v23.9.256 (C3): verify read-back and report success, as above. */
    var _rwLsOk = false, _rwGmOk = false;
    try { _rwLsOk = (localStorage.getItem(REMOTE_WEEKLY_KEY) === json) && (localStorage.getItem(REMOTE_WEEKLY_PERIOD_KEY) === currentWeek); } catch(eRV3) {}
    try { _rwGmOk = (gmGet(REMOTE_WEEKLY_KEY, null) === json) && (gmGet(REMOTE_WEEKLY_PERIOD_KEY, null) === currentWeek); } catch(eRV4) {}
    return _rwLsOk && ((typeof GM_setValue !== 'function') || _rwGmOk);
    // Never push — this is display-only aggregated data
  }

  // Display caches — avoid re-parsing JSON from storage on every keystroke/render.
  // Short TTL keeps date-rollover working; saves invalidate immediately.
  var _dispWeekCache = null, _dispWeekTime = 0;
  var _dispHistCache = null, _dispHistTime = 0;

  function cbtMergeLatestFields(target, source) {
    if (!target || !source) return;
    var sourceRate = Number(source.lastRate);
    if (!(sourceRate > 0) || !isFinite(sourceRate)) return;

    var targetRate = Number(target.lastRate);
    var sourceAt = Number(source.lastAt) || 0;
    var targetAt = Number(target.lastAt) || 0;

    /* v23.9.253: at equal timestamps of 0 the old code overwrote
       unconditionally, so a later-merged LOWER rate won (10@0 then 5@0
       -> 5). Keep the higher rate when neither side has a real time. */
    if (!(targetRate > 0) || sourceAt > targetAt || (sourceAt === targetAt && sourceAt === 0 && sourceRate > targetRate)) {
      target.lastRate = sourceRate;
      target.lastAt = sourceAt;
    }
  }

  function cbtMergeBestFields(target, source) {
    if (!target || !source) return;

    /* v23.9.84+ stores bestRate explicitly. For older cached rows, use the
       strongest recoverable value (bestRate -> lastRate -> avgRate). */
    /* v23.9.256 (C6): an avgRate over the trusted ceiling must not
       re-inflate bestRate after the sanitizer clamped it — only a
       plausible avgRate may contribute. */
    var _avgCandidate = Number(source.avgRate) || 0;
    if (_avgCandidate > CBT_MAX_VALID_RATE) _avgCandidate = 0;
    var candidate = Math.max(
      Number(source.bestRate) || 0,
      Number(source.lastRate) || 0,
      _avgCandidate
    );

    if (!(candidate > 0) || !isFinite(candidate)) return;
    if (!(Number(target.bestRate) > 0) || candidate > Number(target.bestRate)) {
      target.bestRate = candidate;
    }
  }

  // Merge own + remote for display only.
  // The current day's Today report is overlaid as today's Weekly slice so a
  // batcher appears in Weekly immediately — not one day later at rollover.
  function getDisplayWeekly() {
    var _now = Date.now();
    /* v23.9.256 (L4): 1.5 s -> 10 s, as above. No per-associate
       shortcut (v253 L4, still rejected). */
    if (_dispWeekCache && (_now - _dispWeekTime) < 10000) return _dispWeekCache;
    var own    = loadWeekly();
    var remote = loadRemoteWeekly();
    var out = {};

    function addSlice(slice) { cbtAddWeeklySlice(out,slice); }

    addSlice(own);
    addSlice(remote);

    /* Today's source of truth is Today itself. Replace any stale/legacy
       current-day weekly slice instead of adding it and double-counting. */
    var td = todayStr();
    delete out[td];

    var today = sanitizeHistory(getDisplayHistory());
    var todayKeys = Object.keys(today);
    if (todayKeys.length) {
      out[td] = {};
      for (var i = 0; i < todayKeys.length; i++) {
        var assoc = todayKeys[i], r2 = today[assoc];
        /* v23.9.253: carry the archived-aggregate flag (and the associate
           key) into the rebuilt slice — the old literal dropped the flag,
           so a capped associate's totals were counted only from the kept
           events in Weekly (and the same unflagged row was counted as
           legacy/unverified by the profile summary). No storage change:
           the flag already lives on the stored row and survives
           sanitizeHistory via cbtMergePerformance. */
        out[td][assoc] = {
          assoc:assoc, _cbtArchivedAggregate:!!r2._cbtArchivedAggregate,
          totalPkgs: r2.totalPkgs||0,
          totalSec: r2.totalSec||0,
          runs: r2.runs||0,
          totalMissing: r2.totalMissing||0,
          totalExpected: r2.totalExpected||0,
          bestRate: Math.max(Number(r2.bestRate)||0, Number(r2.lastRate)||0, ((Number(r2.avgRate)||0) > CBT_MAX_VALID_RATE ? 0 : (Number(r2.avgRate)||0))) || null, /* v23.9.256 (C6): same avgRate guard as cbtMergeBestFields */
          lastRate: Number(r2.lastRate) > 0 ? Number(r2.lastRate) : null,
          lastAt: Number(r2.lastAt) || 0, _cbtEvents:r2._cbtEvents || {}, _cbtLegacy:cbtPerformanceLegacy(r2)
        };
      }
    }

    Object.keys(out).forEach(function(day){ out[day]=cbtReconcileEventOwners(out[day]); });
    _dispWeekCache = out; _dispWeekTime = _now;
    return out;
  }

  function cbtGmRequest(options) {
    if (!syncEnabled() && String(options.url || '').indexOf(FIREBASE_URL + '/') === 0) {
      if (options.onerror) options.onerror({ status: 0 });
      return null;
    }
    var finished = false;
    function fail(event) {
      if (finished) return;
      finished = true;
      if (options.onerror) options.onerror(event);
    }
    var opts = Object.assign({}, options, {
      timeout: options.timeout || 15000,
      onload: function(res) {
        if (res.status < 200 || res.status >= 300) { fail(res); return; }
        /* Validate read JSON before any sync callback marks itself ready. */
        if (options.method === 'GET' && /firebaseio\.com/.test(options.url)) {
          try {
            var json = JSON.parse(res.responseText);
            if (json !== null && (typeof json !== 'object' || Array.isArray(json))) throw new Error('Invalid shared data');
          } catch(e) { fail(e); return; }
        }
        if (finished) return;
        finished = true;
        if (options.onload) options.onload(res);
      },
      onerror: fail, ontimeout: fail, onabort: fail
    });
    try { return GM_xmlhttpRequest(opts); }
    catch(e) { fail(e); return null; }
  }

  function gmGet(key, def) {
    try { if (typeof GM_getValue === 'function') { var v = GM_getValue(key); return (v===undefined||v===null) ? def : v; } } catch(e) {}
    return def;
  }
  function gmSet(key, val) {
    try { if (typeof GM_setValue === 'function') { GM_setValue(key, val); return true; } } catch(e) {}
    return false;
  }

  // ── Text size (zoom) for the main Batcher Timer panel ──
  /* ══════════════════════════════════════
     UI SCALE

     One scale for everything this script draws — board, popups, dropdowns
     and anything added later — so nothing is left behind at a fixed size.
     Applied with CSS zoom on each surface's root, which scales layout as
     well as text, so rows, columns, padding and icons all grow together
     and stay aligned instead of overlapping.

     It only ever touches elements this script created. The dashboard
     itself is never zoomed, and the browser's own zoom is untouched.
     A new preference starts at 70% at normal browser zoom, and adjusts across the full browser zoom range.
  ══════════════════════════════════════ */
  var HEADER_FIXED_SCALE = 1.15;     /* compact dashboard, including tabs/body */
  var STATS_FIXED_SCALE  = 1.15;     /* keep the stats strip proportional */
  /* A fresh key prevents different size values previously saved by Edge,
     Firefox and Chrome from making the same script render differently. */
  var UI_SCALE_KEY = 'cbt_ui_scale_cross_browser_v3';
  var UI_SCALE_MIN  = 0.01, UI_SCALE_MAX = Infinity, UI_SCALE_STEP = 0.1, UI_SCALE_DEFAULT = 0.7;
  var _uiScale = UI_SCALE_DEFAULT;
  var UI_BASE_VISIBLE_SCALE = 0.70;
  var SEARCH_POPUP_BASE_SCALE = 1.4, RUN_POPUP_BASE_SCALE = 1.5;
  var HIGHLIGHT_QR_BASE_SCALE = 0.85;
  var ASSOCIATE_AUTOCOMPLETE_BASE_SCALE = 1.6;

  function clampUiScale(v) {
    v = parseFloat(v);
    if (!isFinite(v)) v = UI_SCALE_DEFAULT;
    return Math.min(UI_SCALE_MAX, Math.max(UI_SCALE_MIN, Math.round(v * 10000) / 10000));
  }
  var _uiScaleBias = null;
  function cbtBrowserZoom() {
    /* devicePixelRatio includes operating-system display scaling and behaves
       differently in Firefox and Chromium. outerWidth / innerWidth gives the
       page-zoom ratio without mixing in the monitor's DPI scale. */
    var estimate = Number(window.outerWidth) / Number(window.innerWidth);
    if (!isFinite(estimate) || estimate < .2 || estimate > 5) estimate = 1;
    var levels = [.25,.3,.33,.4,.5,.6,.67,.75,.8,.9,1,1.1,1.25,1.5,1.75,2,2.5,3,4,5];
    function nearestLevel(value) {
      return levels.reduce(function(best, level){
        return Math.abs(level - value) < Math.abs(best - value) ? level : best;
      }, 1);
    }
    var ratioZoom = nearestLevel(estimate);
    var ratioReliable = Math.abs(ratioZoom - estimate) <= Math.max(.025, ratioZoom * .08);

    /* Firefox and some Chromium builds scale outerWidth together with the
       viewport, leaving the ratio near 1 at low browser zoom. A DPR below
       0.95 cannot be normal Windows display scaling, so it safely supplies
       the missing 25%-90% zoom signal without confusing 125% OS scaling. */
    var dpr = Number(window.devicePixelRatio) || 1;
    var dprZoom = nearestLevel(dpr);
    var dprReliable = Math.abs(dprZoom - dpr) <= Math.max(.025, dprZoom * .08);
    if ((!ratioReliable || ratioZoom === 1) && dpr < .95 && dprReliable) return dprZoom;
    return ratioReliable ? ratioZoom : 1;
  }
  function cbtAutomaticUiScale() {
    /* 70% is the larger normal-zoom visual baseline. Dividing by browser
       zoom keeps the apparent size constant: 25%, 30%, 67% and 100% all
       produce the same on-screen dashboard size in each supported browser. */
    return clampUiScale(UI_BASE_VISIBLE_SCALE / cbtBrowserZoom());
  }
  function cbtResponsivePopupScale() {
    /* The viewport-fit caps in applyUiScale/applyTpFontScale still shrink a
       card if necessary, but window shape no longer changes its base size. */
    return loadUiScale();
  }
  function loadUiScale() {
    if (_uiScaleBias == null) {
      var raw = gmGet(UI_SCALE_KEY, null);
      if (raw == null) { try { raw = localStorage.getItem(UI_SCALE_KEY); } catch(e) {} }
      var bias = raw == null ? 0 : Number(raw);
      _uiScaleBias = isFinite(bias) && bias > -UI_SCALE_DEFAULT ? bias : 0;
    }
    // A proportional manual adjustment continues following browser zoom
    // instead of reaching a fixed additive floor at higher browser zoom.
    return clampUiScale(cbtAutomaticUiScale() * (1 + _uiScaleBias / UI_SCALE_DEFAULT));
  }
  function saveUiScale(v) {
    _uiScaleBias = Math.round((clampUiScale(v) / cbtAutomaticUiScale() - 1) * UI_SCALE_DEFAULT * 10000) / 10000;
    gmSet(UI_SCALE_KEY, String(_uiScaleBias));
    try { localStorage.setItem(UI_SCALE_KEY, String(_uiScaleBias)); } catch(e) {}
  }

  /* Every root this script owns. Popups are scaled on their inner card, not
     their full-screen backdrop, so the backdrop still covers the viewport
     exactly and the card stays centred at any size. */
  var _uiScaleLoaded = false;
  var _cbtLastUiScaleZ = null, _cbtLastTimeLeftHosts = -1, _cbtLastTimeLeftWidth = -1;
  function applyUiScale() {
    // Cached preference + cheap width-ratio calculation; no polling or scans.
    _uiScaleLoaded = true;
    try { _uiScale = loadUiScale(); } catch(e) {}
    var z = _uiScale, popupZ=cbtResponsivePopupScale();
    /* Match the website's live Batch Target typography rather than guessing
       browser zoom. This remains exact when Firefox/Chrome/Edge resize. */
    /* v23.9.243: syncAllTimeLeftTypography re-walks every Time Left host
       and re-measures it — it only needs to run when something that
       affects typography changed: the UI zoom, the number of job-card
       hosts (remount / new rows), or the viewport width (browser zoom /
       responsive breakpoints). applyUiScale fires on tab switches,
       profile opens and remounts too, where the typography is already
       in sync. Per-row injection still syncs its own host. */
    var _tlHosts = document.querySelectorAll('div.row.job-card-header, job-card').length;
    if (z !== _cbtLastUiScaleZ || _tlHosts !== _cbtLastTimeLeftHosts || window.innerWidth !== _cbtLastTimeLeftWidth) {
      _cbtLastUiScaleZ = z; _cbtLastTimeLeftHosts = _tlHosts; _cbtLastTimeLeftWidth = window.innerWidth;
      syncAllTimeLeftTypography();
    }
    var panel = document.getElementById('cbt-panel');
    if (panel) {
      /* Keep the original proportions, but let A- / A+ resize the header
         and the three-number strip shown directly beneath it too. */
      var hdr = panel.querySelector('#cbt-header');
      if (hdr) hdr.style.zoom = Math.round(HEADER_FIXED_SCALE * z * 100) / 100;

      /* Batchers, Recommended and Remaining follow the same
         size change as the header, preserving their existing proportions. */
      var statsScale = Math.round(STATS_FIXED_SCALE * z * 100) / 100;
      panel.querySelectorAll('#cbt-stats-bar').forEach(function(stats){stats.style.zoom=statsScale;});

      /* Give tabs, search and table text the same readable base scale as
         the header. Zoom scales row heights and spacing with the text, so
         fixed row geometry is preserved without clipping larger letters. */
      ['#cbt-tabs', '#cbt-unified-search', '#cbt-body', '#cbt-drag-bottom'].forEach(function(sel){
        var el = panel.querySelector(sel);
        if (el) el.style.zoom = Math.round(HEADER_FIXED_SCALE * z * 100) / 100;
      });
    }
    var tp = document.getElementById('cbt-tp');
    if (tp) {
      // Scale the whole search panel once, including its header and controls.
      // Preserve its existing local A-/A+ preference as a proportional factor.
      applyTpFontScale(tp, loadTpFontScale());
      applyTpPos(tp);
    }
    ['cbt-afa-card', 'cbt-qr-card'].forEach(function(id){
      var card = document.getElementById(id); if (!card) return;
      var missingQr = card.classList.contains('cbt-afa-missing-qr-card');
      var popupScale = popupZ * (id === 'cbt-afa-card'
        ? (missingQr ? 1.3 : RUN_POPUP_BASE_SCALE)
        : HIGHLIGHT_QR_BASE_SCALE);
      {
        // Fit the complete fixed-layout card, keeping QR squares and proportions.
        var logicalWidth = missingQr ? 980 : (id==='cbt-qr-card' ? 340 : 560);
        card.style.width = logicalWidth + 'px';
        card.style.maxWidth = 'none'; card.style.maxHeight = 'none';
        var logicalHeight = Math.max(missingQr ? 470 : (id==='cbt-qr-card' ? 410 : 1),card.scrollHeight || 0,card.offsetHeight || 0);
        popupScale = Math.max(.01,Math.min(popupScale,
          Math.max(1,window.innerWidth - 24) / logicalWidth,
          Math.max(1,window.innerHeight - 24) / logicalHeight));
      }
      card.style.zoom = popupScale;
      /* v23.9.303: remember the Cart Actions top
         (rendered, after zoom) so Search Package
         can open in the same position as the Run
         action menu. Missing Package QR card is a
         different size, so it never sets this. */
      if (id === 'cbt-afa-card' && !missingQr) {
        try {
          var _runTop = card.getBoundingClientRect().top;
          if (isFinite(_runTop) && _runTop >= 0) {
            document.documentElement.style.setProperty(
              '--cbt-run-top', Math.round(_runTop) + 'px');
          }
        } catch (eRunTop) {}
      }

    });
    /* v23.9.275: Search Package footer carries the same
       zoom as the Run / Auto Complete card. The Back
       button declarations already mirror .cbt-afa-act,
       but that card is zoomed (popupZ x
       RUN_POPUP_BASE_SCALE) while the Search Package
       panel never was, so its Back rendered smaller.
       Zooming only the footer makes Back the same
       rendered size and follows A- / A+ and browser
       zoom through this same mechanism; the rest of
       the modal keeps its size. */
    var trkFoot = document.querySelector('#cbt-trk-panel .cbt-trk-foot');
    if (trkFoot) trkFoot.style.zoom = popupZ * RUN_POPUP_BASE_SCALE;
    /* v23.9.258: cbtScaleProfile() call deleted — v23.9.257 removed the
       profile view (and the function) but left this one call behind.
       It threw ReferenceError on every panel build, injectPanel()
       caught it and returned with _panel2Ref null, so the dashboard
       never showed up at all. Nothing to scale now that the profile
       view is gone. */
    var drop = document.getElementById('cbt-ac-drop');
    if (drop) {
      drop.style.zoom = popupZ * ASSOCIATE_AUTOCOMPLETE_BASE_SCALE;
      try { acPlace(); } catch(e) {}   /* re-anchor: zoom changes its metrics */
    }

  }

  /* Which theme is active right now. The board carries the truth once it
     exists; before that fall back to the stored preference. */
  function isDarkMode() {
    var p = document.getElementById('cbt-panel');
    if (p) return p.classList.contains('dark');
    try {
      var v = localStorage.getItem('cbt_dark');
      return v !== 'false' && v !== '0';
    } catch(e) { return true; }
  }

  /* Popups live on <body>, outside the board, so they cannot inherit its
     .dark class — they get their own marker instead. */
  function applyPopupTheme() {
    var dark = isDarkMode();
    ['cbt-afa-overlay', 'cbt-ac-drop', 'cbt-trk-panel'].forEach(function(id){
      var el = document.getElementById(id);
      if (el) el.classList.toggle('cbt-dark', dark);
    });
    /* v23.9.257: profile view removed — no profile overlay to theme. */
  }

  function setUiScale(v, skipSave) {
    _uiScale = clampUiScale(v);
    if (!skipSave) saveUiScale(_uiScale);
    applyUiScale();
  }
  function stepUiScale(dir) { setUiScale(_uiScale + dir * UI_SCALE_STEP); }
  function resetUiScale() {
    _uiScaleBias = 0;
    gmSet(UI_SCALE_KEY, '0');
    try { localStorage.setItem(UI_SCALE_KEY, '0'); } catch(e) {}
    applyUiScale();
  }

  // ── Text size (zoom) for the Associate Search (task detail) panel ──
  /* Reset only the old per-browser search-panel size discrepancy. The A-/A+
     controls continue to work and save from this common starting point. */
  var TP_FONT_SCALE_KEY = 'cbt_tp_font_scale_cross_browser_v2';
  function loadTpFontScale() {
    var raw = gmGet(TP_FONT_SCALE_KEY, null);
    if (raw == null) { try { raw = localStorage.getItem(TP_FONT_SCALE_KEY); } catch(e) {} }
    var v = parseFloat(raw);
    if (!v || isNaN(v)) v = 1;
    return Math.min(2.0, Math.max(0.7, v));
  }
  function saveTpFontScale(v) {
    gmSet(TP_FONT_SCALE_KEY, String(v));
    try { localStorage.setItem(TP_FONT_SCALE_KEY, String(v)); } catch(e) {}
  }
  function applyTpFontScale(tp, scale) {
    if (!tp) return;
    var body = tp.querySelector('#cbt-tp-body');
    if (body) body.style.zoom = 1;
    var automaticScale = cbtResponsivePopupScale();
    var effectiveScale = automaticScale * scale * SEARCH_POPUP_BASE_SCALE;
    tp.style.maxWidth='none';tp.style.maxHeight='none';
    effectiveScale=Math.max(.01,Math.min(effectiveScale,(window.innerWidth-24)/420,
      (window.innerHeight-24)/Math.max(1,tp.scrollHeight || tp.offsetHeight || 1)));
    tp.style.zoom=effectiveScale;
  }

  /* ══════════════════════════════════════
     BUILT-IN NAME ROSTER

     Baked into the script so a brand new install shows the full
     names list immediately, without waiting on a Pantry pull (and
     even if Pantry is down). Merged additively in loadAllNames:
     it only ever ADDS names, never removes captured ones. Also
     feeds the union push, so installing this script anywhere
     re-seeds the shared basket automatically.
  ══════════════════════════════════════ */
  var SEED_NAMES = [
    'aamarinp','abahmam','abbececi','abcam','abdldiop','abdouhdi','abdrayae','aboiguiw',
    'abrekenn','absoumao','adamjkev','adarpinc','aeltayea','afriksad','ajeffang','ajfofana',
    'alapasov','alayalst','alcisseo','alcmayor','aliceaed','alisonko','alphasoh','alpoliak',
    'alwnicho','alybalbe','amadoufb','amambald','amifmbow','aminpsan','amyreyei','andhjaim',
    'andijime','andricba','andruang','angecjos','angegerr','angelvif','angicohe','anrosalg',
    'anthrort','antwileo','antzeigl','anzaisma','aouantho','arafaabo','aramadia','aranerwi',
    'arlingma','arnolzie','ashbcruz','ashchhab','aspcompa','auberete','axevgali','baabdouy',
    'bagagnaz','baldemaq','bamamads','bamelony','barsoulj','basilsid','basnsyll','baspndao',
    'batomadi','bbarioua','bcissali','bdavtiff','bdawperr','bdialmam','bedhamed','bellocr',
    'benelomo','bengoce','benjxall','binsains','blasanay','bmadial','boikovik','bolivchr',
    'boubamba','boydgsad','boytanix','brandguk','briandih','bsamanca','bueqferm','burgwjay',
    'bushrbus','bvalleaa','cadamirt','camarmu','camuouma','candesem','cantesek','caquialv',
    'cardbjar','carllaca','carmfall','carrdiey','catmayor','cdiaousm','cespjohn','chaaceve',
    'chaplumm','charjff','chavjala','cheilcor','cheinkeb','cheisecd','chungsik','chxwashi',
    'chynnshu','cisibraa','cissuman','cixromer','cjolatee','clarzave','clauraym','clemenew',
    'clemityl','coasekou','coefiu','cofabias','conairol','condeib','conyyzza','cooppetc',
    'craipsta','cruanthr','cruengol','cuencjus','daantoia','dadoucou','dafodema','daireval',
    'dalomotn','daniupag','danniven','danuniql','danvallu','daquemur','davkrod','davoplea',
    'delbnash','dembasnd','denmit','dffries','dgmarie','dgodfrda','diadamad','diagnepa',
    'diahouss','dialamal','dialdaol','diallamq','diallokc','dialmaa','dialsism','dianmamo',
    'diaruism','dicaurm','diejocel','diithier','dinilvia','diokhaai','diomalto','diopras',
    'disouleg','divhario','djfbarry','djimrbas','dnadgill','dnivasq','dobsoshu','dozieni',
    'dracheim','dramgatt','dsofgino','dsukhcsi','dumamad','dvibrahi','eanrahma','ebrahbar',
    'ebrdeand','ecafriyi','edaodafa','ehhichez','ejwte','elaloada','elguerie','elhacezy',
    'elijmate','elmokhtr','eperlonj','erneqtor','espilorn','estjiord','evanjenr','evelagye',
    'famizama','faninima','fatalidu','fatimtoc','fatsanka','fbrissac','fcissmar','fcryvarg',
    'fezmerce','fgatlich','figuojef','fistoure','fmavanes','fmbirane','fortugre','freddzun',
    'galeangu','ganthoc','garcicaj','garcidmy','garyeria','gaskimch','gbalelha','gbeezoro',
    'gcomlanw','gcoredga','gdaiacal','genterre','gerrlale','gerushaw','ghoshhri','gilfoter',
    'gmakhou','gomeande','gomjoelh','gonzasle','goodmf','gosankan','grewmaha','grgojam',
    'gsteveje','guaringu','guendabd','guerxamy','guthjalm','guzanahi','haleemib','hannacob',
    'hatoumam','hcandici','helejon','henwsuar','heqxavie','herfalex','herrjonp','hhuekenn',
    'hibradia','hilliawj','hjoshuth','hkasal','hmamabar','holtdarn','hoytashl','hshawsmi',
    'hylyedim','hymjeavo','ibkamaga','ibrahdim','ibrahly','ibrahsyw','ibrahydr','ibrahyuf',
    'ibrsibdi','igargeov','iigordo','ijeudbea','iliacomp','imejerik','imjawara','imohtrao',
    'inrosann','iousanga','irvramio','isgconde','isialexs','isolkath','istaflor','jadcruzl',
    'jadrorti','jahbagol','jahkgres','jaitehmr','jamadeor','jambentw','jamelhic','jamzeron',
    'jasmoliu','javomccr','jaydelae','jaysatte','jcojorda','jddieppa','jeanjamd','jefhargr',
    'jehronhi','jelssycu','jenkantj','jeramirf','jersenlo','jezduran','jireespi','jjaquian',
    'jjoshun','jmicadol','joekamar','johlramo','johnbrim','jonattpe','josearab','joseekpo',
    'josupenc','juqxl','juscintr','justyjhe','juvalwda','kabaidre','kabmamay','kadiabag',
    'kadizbah','kaneybab','kaseebiw','kbaibrah','kdanvers','kecortew','kefimkab','keiraabo',
    'kellevyo','kemodouk','kensohen','kevicobo','kforjudi','khariop','kizilugu','knelskay',
    'krubf','ksebarom','kvictpen','lajacksa','lakjarea','lanctour','landioma','lansanca',
    'lantonit','laujdors','lazelled','lderobin','lebracks','lecheikh','leivdomi','lenmartj',
    'lesakati','levyaman','lismarro','litxmigu','lmadiall','lmajoh','lmedoune','lopmfran',
    'lpsm','lrosemal','lsiemitc','lthiedia','lucinago','luelizau','luihesca','luisdagu',
    'maantl','mabdelkz','mackmtra','madecast','mahamafp','mahpmoh','mamabab','mamabhau',
    'mamaksac','mambahi','mambaldn','marferny','marrgess','martikke','martimop','martnnlu',
    'martrabe','marudial','matalavg','mayxstev','mbeaubru','mbenguaq','mendujua','mendvicc',
    'merceaav','mesorana','meverth','michakpi','micheolo','micnathr','milvelez','minjesie',
    'mitjavan','mkaderab','mkevinri','mkkamag','mkmaimou','mlennalm','mmahsoum','mmentobu',
    'modysarr','mohabonk','mohamhor','mohhorma','molagran','montaldj','montjosl','moorleec',
    'morgewai','morrijup','morydiaw','motbab','mtejadda','muhaadno','mullingk','muscheqm',
    'mustahap','mveleant','naaskitc','naclearm','naquasr','natanthz','natvargv','nayabsan',
    'nazcruz','nelsisaa','netolent','nfjustin','nfrancie','ngibtale','nishabel','nisvkama',
    'njordawa','nkburgos','nkeid','nlonceni','nmousmoh','nolpjeme','nsecisse','nuhubila',
    'nundaisb','occeafre','ogaldeja','ogunkasz','ojamjade','olanaugu','olayatoh','omamaroa',
    'oraynaro','osarkaba','ouldmall','oumcherh','oumocomp','owilaniy','owusdkof','ozamoraa',
    'pablflox','pahmkabe','patrwdow','pceesarj','pearsoit','pemakond','penaroby','perejill',
    'persamil','perzpred','petteaur','pexjayde','pindatra','pmamfall','powequen','prakhyag',
    'prasiddg','pringmah','prjenish','qchamord','qcmayfie','qfeif','qgajohn','qostimot',
    'quameela','qugarciy','quilcarg','rabayube','rafrosab','raineyci','ralfpauw','ramorash',
    'ramstout','raymjonw','raymukta','rbfrandy','rdukomar','redominq','ridrisdi','rmamabal',
    'rmarlalm','robelijg','rodoetha','rodrzyes','rokurtis','romaryll','romasea','rooinnoc',
    'roscahli','rosjar','roventuq','royontho','rthokell','rudegou','rujoshux','ryohsant',
    'sackmamq','saidobay','sajnashg','salcpasc','samarmo','sambemag','sanolmou','sanyefru',
    'sappmalb','saseedia','savaneut','sawnain','sbrkaysh','scamaraa','scolliju','sdiallom',
    'sekofcam','sekouaxk','serralal','seymodqx','seynabgu','shadiebe','shamzabd','sharqalh',
    'shawnqch','shervini','sidibadd','sidqibra','silvelud','sirng','smihchr','smittril',
    'snfelici','soabdol','solinemm','solinoan','sotbilal','sozjohan','sramanw','stachone',
    'stesancn','stevmper','stnabreu','sybakart','syllmas','syzuriel','talondah','tamarmsm',
    'tamidmaj','tanguiju','taveaman','tazbtanz','tbowdent','tdialabo','tedariel','terelmun',
    'terrcgre','thcolliu','thiernes','thifdial','thsalter','thwamata','timotjco','tjohanze',
    'tkemoham','tmadial','topsebas','torcstac','toriilia','torluisv','touxmoha','traosaid',
    'tribthov','tsalybar','tsanchor','tvdiallo','tyasmi','ualtoure','ucalixte','uchambil',
    'uheamill','ulauretu','urearlyj','urenabee','ureroben','urgrisel','usaymahf','valdzand',
    'valnjes','varjesup','vcamajol','velezisn','verasjer','vicaira','viciisan','victoepe',
    'vincspai','vmamadb','vshanire','wabdiall','waldlyri','whlondyn','wilennsa','wiljosx',
    'willyalm','wilsalyk','wirashaj','wirpierr','wmamadd','wmamsidi','woodtame','woohblai',
    'wrigdiav','wsoashle','xalherna','xavieari','xcepanth','xdfrance','xfahadmu','xharlake',
    'xjaviere','yadieari','yanezsai','ybangour','ycasluis','yedelaro','yinetmor','ylopdavi',
    'youlahma','yousiahv','yzeidial','zbarrabd','zdialmam','zeloabig','zjeralyn','zjesluis',
    'zmahmodi'
  ];

  function loadAllNames() {
    if (_allNamesCache) return _allNamesCache;
    try {
      var raw = gmGet(ALL_NAMES_KEY, null);
      if (raw) { _allNamesCache = (typeof raw === 'string') ? JSON.parse(raw) : raw; }
    } catch(e) { _allNamesCache = null; }
    if (!_allNamesCache || typeof _allNamesCache !== 'object') _allNamesCache = {};
    try {
      var legacy = JSON.parse(localStorage.getItem(ALL_NAMES_KEY) || '{}');
      var merged = false;
      for (var lk in legacy) { if (!_allNamesCache[lk]) { _allNamesCache[lk] = legacy[lk]; merged = true; } }
      if (merged) gmSet(ALL_NAMES_KEY, JSON.stringify(_allNamesCache));
    } catch(e) {}
    // Fold in the built-in roster. Additive only: a name already stored
    // keeps its captured spelling, and nothing is ever removed.
    var seeded = false;
    for (var si = 0; si < SEED_NAMES.length; si++) {
      var sname = SEED_NAMES[si];
      var skey = sname.toLowerCase();
      if (!_allNamesCache[skey]) { _allNamesCache[skey] = sname; seeded = true; }
    }
    if (seeded) {
      var sjson = JSON.stringify(_allNamesCache);
      gmSet(ALL_NAMES_KEY, sjson);
      try { localStorage.setItem(ALL_NAMES_KEY, sjson); } catch(e) {}
    }
    var canonicalNames = Object.create(null);
    Object.keys(_allNamesCache).forEach(function(key){
      var name=_allNamesCache[key]; if (typeof name !== 'string') return;
      name=name.trim(); var canonical=cbtAssociateKey(name); if (!canonical) return;
      if (!canonicalNames[canonical]) canonicalNames[canonical]=name;
    });
    _allNamesCache=canonicalNames;
    /* v23.9.226: purge junk already stored (e.g. the URN above) so it is
       not rendered — and, because capture now rejects it, not re-added. */
    var _junkKeys=[];
    Object.keys(_allNamesCache).forEach(function(_jk){ if (!cbtIsPlausibleAssociateName(_allNamesCache[_jk])) _junkKeys.push(_jk); });
    if (_junkKeys.length) {
      _junkKeys.forEach(function(_jk){ delete _allNamesCache[_jk]; });
      try { var _cj=JSON.stringify(_allNamesCache); gmSet(ALL_NAMES_KEY, _cj); localStorage.setItem(ALL_NAMES_KEY, _cj); } catch(e) {}
    }
    return _allNamesCache;
  }
  var _namesSaveTimer = null;
  function persistAllNames() {
    if (_namesSaveTimer) return;
    _namesSaveTimer = setTimeout(function(){
      _namesSaveTimer = null;
      var json = JSON.stringify(_allNamesCache||{});
      gmSet(ALL_NAMES_KEY, json);
      try { localStorage.setItem(ALL_NAMES_KEY, json); } catch(e) {}
    }, 100);
  }

  // ── Names sync readiness gate ──
  // A push may not fire until the FIRST pull has completed (the Pantry
  // server answered), so a fresh install with an empty local list can
  // never clobber the shared basket. Pushes requested before that moment
  // are queued and flushed right after the first pull finishes.
  var _namesPulled = false;
  var _namesPushQueued = false;
  var _namesFirstPullRetry = null; // 5s retry loop until the first pull succeeds

  // Additive merge: absorb remote names into the local list. Never removes.
  function mergeRemoteNamesIntoLocal(remote) {
    var all = loadAllNames();
    var added = false;
    for (var k in remote) {
      if (typeof remote[k] === 'string') { var name=remote[k].trim(), key=cbtAssociateKey(name); if (key && cbtIsPlausibleAssociateName(name) && !all[key]) { all[key]=name; added=true; } }
    }
    if (added) { try { cbtBumpNamesVersion(); } catch(e) {} persistAllNames(); if (activeTab === 'names') renderNames(); }
    return added;
  }

  // True when the local list holds names the basket does not — i.e. the
  // basket is behind (first-ever install, or basket data loss) and a
  // re-seeding push is needed to bring it back to the full union.
  function localNamesMissingFromRemote(remote) {
    var all = loadAllNames();
    var keys = new Set(); Object.keys(remote || {}).forEach(function(k){ keys.add(cbtAssociateKey(remote[k])); });
    for (var k in all) { if (!keys.has(k)) return true; }
    return false;
  }

  var _namesPullInFlight = false;
  function syncPull(cb) {
    if (_namesPullInFlight) { if (cb) cb(false); return; }
    if (!syncEnabled()) { if (cb) cb(false); return; }
    _namesPullInFlight = true;
    try {
      cbtGmRequest({
        method: 'GET', url: syncUrl(), headers: { 'Content-Type': 'application/json' },
        onload: function(res){
          _namesPullInFlight = false;
          var added = false, localExtra = false;
          try {
            var remote = {};
            if (res.status >= 200 && res.status < 300 && res.responseText && res.responseText !== 'null') {
              remote = JSON.parse(res.responseText) || {};
            }
            // Firebase stores names flat: { "key": "Name", ... }
            added = mergeRemoteNamesIntoLocal(remote);
            localExtra = localNamesMissingFromRemote(remote);
          } catch(e) {}
          _namesPulled = true;
          if (_namesPushQueued || localExtra) {
            _namesPushQueued = false;
            syncPush();
          }
          if (cb) cb(added);
        },
        onerror: function(){
          _namesPullInFlight = false;
          if (!_namesPulled && !_namesFirstPullRetry) {
            _namesFirstPullRetry = setTimeout(function(){ _namesFirstPullRetry = null; syncPull(); }, 5000);
          }
          if (cb) cb(false);
        }
      });
    } catch(e) {
      _namesPullInFlight = false;
      if (!_namesPulled && !_namesFirstPullRetry) {
        _namesFirstPullRetry = setTimeout(function(){ _namesFirstPullRetry = null; syncPull(); }, 5000);
      }
      if (cb) cb(false);
    }
  }
  var _syncPushTimer = null;
  function syncPush() {
    if (!syncEnabled()) return;
    if (!_namesPulled) { _namesPushQueued = true; return; }
    if (_syncPushTimer) return;
    _syncPushTimer = setTimeout(function(){
      _syncPushTimer = null;
      try {
        var all = loadAllNames();
        // Firebase PATCH merges at the top level server-side — existing keys
        // are never removed. A push from any computer can only ADD names,
        // never shrink or overwrite the shared list. No read-before-write needed.
        cbtGmRequest({
          method: 'PATCH', url: syncUrl(),
          headers: { 'Content-Type': 'application/json' },
          data: JSON.stringify(all),
          onload: function(){},
          onerror: function(){ _namesPushQueued = true; }
        });
      } catch(e) {}
    }, 2500);
  }

  // ── History sync (push/pull) ──
  // Same readiness pattern as the names sync: pushes wait for the first
  // pull, failed pushes requeue instead of blind-posting, and the first
  // pull retries every 5s until Pantry answers. A blind POST on a failed
  // read used to replace the shared basket with ONLY this device's slice,
  // erasing every other device's data — that is what made each computer's
  // dashboard drift apart.
  var _histPulled = false;
  var _histPushQueued = false;
  var _histFirstPullRetry = null;
  var _weeklyPulled = false;
  var _weeklyPushQueued = false;
  var _weeklyFirstPullRetry = null;
  var _cbtReportWrites={today:{busy:false,pending:false,timer:null},weekly:{busy:false,pending:false,timer:null}};
  function cbtPushReport(kind) {
    if(!STORE_ID)return;
    var state=_cbtReportWrites[kind], week=kind==='weekly';
    function queued(value){if(week)_weeklyPushQueued=value;else _histPushQueued=value;}
    if (!(week?_weeklyPulled:_histPulled)) {queued(true);return;}
    if(state.busy || state.timer){state.pending=true;return;}
    state.timer=setTimeout(function(){
      state.timer=null;state.busy=true;state.pending=false;queued(false);
      var store=STORE_ID, schemaKey=week?WEEKLY_SYNC_SCHEMA_KEY:HISTORY_SYNC_SCHEMA_KEY;
      try {
        var devId=MY_DEVICE_ID || getDeviceId(), data={};
        var slice=week?sanitizeWeekly(loadWeekly()):sanitizeHistory(loadHistory());
        var meta={storeId:store,updatedAt:Date.now(),schema:3};
        if(week)meta.weekStart=currentWeekStartStr();else meta.date=todayStr();
        data['devices/'+devId]=slice;data['meta/'+devId]=meta;
        function finish(ok){
          state.busy=false;
          if(!ok){state.pending=true;queued(true);return;}
          gmSet(schemaKey,'3');
          if(state.pending || store!==STORE_ID)cbtPushReport(kind);
        }
        cbtGmRequest({method:'PATCH',url:week?syncWeeklyUrl():syncHistoryUrl(),
          headers:{'Content-Type':'application/json'},data:JSON.stringify(data),
          onload:function(res){finish(res.status>=200 && res.status<300);},
          onerror:function(){finish(false);}});
      } catch(e){state.busy=false;state.pending=true;queued(true);}
    },2500);
  }
  function syncHistoryPush() { if(syncEnabled())cbtPushReport('today'); }
  var _cbtRemoteReads = Object.create(null);
  function cbtRemoteReadState(kind) {
    var keys = kind==='today' ? [REMOTE_HISTORY_KEY,REMOTE_HISTORY_DATE_KEY] :
      kind==='weekly' ? [REMOTE_WEEKLY_KEY,REMOTE_WEEKLY_PERIOD_KEY] :
      [HOF_PEAKS_KEY,HOF_LATEST_KEY,HOF_REMOTE_KEY];
    return keys.map(function(key){
      var gm=null,local=null;
      try { gm=gmGet(key,null); } catch(e) {}
      try { local=localStorage.getItem(key); } catch(e2) {}
      return [typeof gm==='string' || gm==null?gm:JSON.stringify(gm),local];
    });
  }
  function cbtRemoteReadScope() {
    return String(STORE_ID)+'|'+getStoreTimezone()+'|'+todayStr()+'|'+String(MY_DEVICE_ID);
  }
  function cbtRemoteReadUnchanged(kind, raw) {
    var old=_cbtRemoteReads[kind];
    if (!old || old.scope!==cbtRemoteReadScope() || old.raw!==raw) return false;
    var state=cbtRemoteReadState(kind);
    return state.every(function(pair,i){return pair[0]===old.state[i][0] && pair[1]===old.state[i][1];});
  }
  function cbtRememberRemoteRead(kind, raw) {
    // Three bounded entries; no persistent or cross-tab cache. Any changed
    // response, local write, store, day or device forces normal reconciliation.
    if (typeof raw!=='string' || raw.length>2*1024*1024) { delete _cbtRemoteReads[kind];return; }
    _cbtRemoteReads[kind]={scope:cbtRemoteReadScope(),raw:raw,state:cbtRemoteReadState(kind)};
  }
  var _histPullInFlight = false;
  var _lastHistoryPullAt = 0;

  function syncHistoryPull(cb) {
    if (!syncEnabled()) { if (cb) cb(false); return; }
    if (_histPullInFlight) { if (cb) cb(false); return; }
    _histPullInFlight = true;
    var pullStore=STORE_ID,pullDay=todayStr();

    try {
      cbtGmRequest({
        method: 'GET', url: syncHistoryUrl(), headers: { 'Content-Type': 'application/json' },
        onload: function(res){
          _histPullInFlight = false;
          if(pullStore!==STORE_ID || pullDay!==todayStr()){if(cb)cb(false);return;}
          if (!(res.status >= 200 && res.status < 300) || !res.responseText) { if (cb) cb(false); return; }
          _lastHistoryPullAt = Date.now();

          var changed = false;
          _histPulled = true;
          if (_histPushQueued) { _histPushQueued = false; syncHistoryPush(); }
          if (cbtRemoteReadUnchanged('today',res.responseText)) { if(cb)cb(false);return; }

          try {
            var remoteCache = {};
            var currentDay = todayStr();

            if (res.status >= 200 && res.status < 300 && res.responseText && res.responseText !== 'null') {
              var basket = JSON.parse(res.responseText);
              if (basket && typeof basket === 'object') {
                var devId = MY_DEVICE_ID || getDeviceId();
                var devices = (basket.devices && typeof basket.devices === 'object') ? basket.devices : {};
                var meta = (basket.meta && typeof basket.meta === 'object') ? basket.meta : {};
                var anyModernMeta = Object.keys(meta).length > 0;

                for (var d in devices) {
                  if (d === devId) continue;

                  var md = meta[d];
                  var deviceDate = md && typeof md === 'object' ? md.date : null;

                  /* Modern slices are accepted ONLY for today's store date.
                     This is the key guarantee that yesterday cannot reappear
                     after midnight because another PC was asleep/offline. */
                  if (deviceDate && deviceDate !== currentDay) continue;

                  /* Legacy v23.9.31-and-older device nodes have no date
                     metadata. Keep them only while the Firebase basket has no
                     modern metadata at all, so an all-old installation still
                     migrates once. As soon as v23.9.84 devices are present,
                     undated stale nodes are not allowed into Today. */
                  if (!deviceDate && anyModernMeta) continue;

                  var slice = sanitizeHistory(devices[d] || {});
                  for (var a in slice) remoteCache[a]=cbtMergePerformance(remoteCache[a],slice[a],false);
                }
              }
            }

            for (var a2 in remoteCache) {
              remoteCache[a2].avgRate = remoteCache[a2].totalSec > 0
                ? remoteCache[a2].totalPkgs / (remoteCache[a2].totalSec / 60) : 0;
            }

            var oldRemote = loadRemoteHistory();
            var oldJson = JSON.stringify(sanitizeHistory(oldRemote || {}));
            var newJson = JSON.stringify(sanitizeHistory(remoteCache || {}));

            if (oldJson !== newJson || gmGet(REMOTE_HISTORY_DATE_KEY, null) !== currentDay) {
              saveRemoteHistory(remoteCache, currentDay);
              changed = true;

              cbtScheduleReportRefresh();
            }
            cbtRememberRemoteRead('today',res.responseText);
          } catch(e) {}

          if (cb) cb(changed);
        },
        onerror: function(){
          _histPullInFlight = false;
          if (!_histPulled && !_histFirstPullRetry) {
            _histFirstPullRetry = setTimeout(function(){ _histFirstPullRetry = null; syncHistoryPull(); }, 5000);
          }
          if (cb) cb(false);
        }
      });
    } catch(e) {
      _histPullInFlight = false;
      if (!_histPulled && !_histFirstPullRetry) {
        _histFirstPullRetry = setTimeout(function(){ _histFirstPullRetry = null; syncHistoryPull(); }, 5000);
      }
      if (cb) cb(false);
    }
  }

  // ── Weekly sync (push/pull) ──
  function syncWeeklyPush() { if(syncEnabled())cbtPushReport('weekly'); }
  var _weeklyPullInFlight = false;
  var _lastWeeklyPullAt = 0;

  function cbtAddWeeklySlice(target,slice) {
    slice=sanitizeWeekly(slice || {});
    Object.keys(slice).forEach(function(day){
      if (!target[day]) target[day]={};
      Object.keys(slice[day]).forEach(function(assoc){
        target[day][assoc]=cbtMergePerformance(target[day][assoc],slice[day][assoc],false);
      });
    });
  }

  function cbtLooksLikeWeeklyRoot(obj) {
    if (!obj || typeof obj !== 'object') return false;
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      /* Existing weekly keys are locale dates such as 8/12/2026. */
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(k) && obj[k] && typeof obj[k] === 'object') {
        return true;
      }
    }
    return false;
  }

  function syncWeeklyPull(cb) {
    if (!syncEnabled()) { if (cb) cb(false); return; }
    if (_weeklyPullInFlight) { if (cb) cb(false); return; }
    _weeklyPullInFlight = true;
    var pullStore=STORE_ID,pullWeek=currentWeekStartStr();

    try {
      cbtGmRequest({
        method: 'GET', url: syncWeeklyUrl(), headers: { 'Content-Type': 'application/json' },
        onload: function(res){
          _weeklyPullInFlight = false;
          if(pullStore!==STORE_ID || pullWeek!==currentWeekStartStr()){if(cb)cb(false);return;}
          if (!(res.status >= 200 && res.status < 300) || !res.responseText) { if (cb) cb(false); return; }
          _lastWeeklyPullAt = Date.now();

          var changed = false;
          _weeklyPulled = true;
          if (_weeklyPushQueued) { _weeklyPushQueued = false; syncWeeklyPush(); }
          if (cbtRemoteReadUnchanged('weekly',res.responseText)) { if(cb)cb(false);return; }

          try {
            var remoteCache = {};

            if (res.status >= 200 && res.status < 300 && res.responseText && res.responseText !== 'null') {
              var basket = JSON.parse(res.responseText);
              if (basket && typeof basket === 'object') {
                var devId = MY_DEVICE_ID || getDeviceId();
                var currentWeek = currentWeekStartStr();
                var devices = (basket.devices && typeof basket.devices === 'object') ? basket.devices : {};
                var meta = (basket.meta && typeof basket.meta === 'object') ? basket.meta : {};
                var anyModernMeta = Object.keys(meta).length > 0;
                var deviceKeys = Object.keys(devices);
                var usedDeviceData = false;

                for (var i = 0; i < deviceKeys.length; i++) {
                  var d = deviceKeys[i];
                  if (d === devId) continue;

                  var md = meta[d];
                  var deviceWeek = md && typeof md === 'object' ? md.weekStart : null;

                  /* New-week guarantee: a sleeping/offline computer that still
                     has LAST week's slice cannot repopulate the new Weekly tab. */
                  if (deviceWeek && deviceWeek !== currentWeek) continue;

                  /* Once modern metadata exists, undated legacy device slices
                     are not allowed to leak an unknown/old period into Weekly. */
                  if (!deviceWeek && anyModernMeta) continue;

                  var node = devices[d];

                  /* Be tolerant if a future/experimental build wrapped weekly
                     data in {data:{...}}. Current versions remain flat. */
                  var slice = (node && node.data && cbtLooksLikeWeeklyRoot(node.data))
                    ? node.data
                    : node;

                  if (cbtLooksLikeWeeklyRoot(slice)) {
                    cbtAddWeeklySlice(remoteCache, slice);
                    usedDeviceData = true;
                  }
                }

                /* One-time legacy migration only while the Firebase weekly tree
                   contains no modern week metadata at all. sanitizeWeekly()
                   still limits that legacy map to this Sunday-Saturday week. */
                if (!usedDeviceData && !anyModernMeta && cbtLooksLikeWeeklyRoot(basket)) {
                  cbtAddWeeklySlice(remoteCache, basket);
                } else if (!usedDeviceData && !anyModernMeta && basket.shared && cbtLooksLikeWeeklyRoot(basket.shared)) {
                  cbtAddWeeklySlice(remoteCache, basket.shared);
                } else if (!usedDeviceData && !anyModernMeta && basket.data && cbtLooksLikeWeeklyRoot(basket.data)) {
                  cbtAddWeeklySlice(remoteCache, basket.data);
                }
              }
            }

            pruneWeeklyOlderThan(WEEKLY_DAYS);

            var currentWeek2 = currentWeekStartStr();
            var oldPeriod = null;
            try { oldPeriod = gmGet(REMOTE_WEEKLY_PERIOD_KEY, null); } catch(e0) {}
            if (!oldPeriod) {
              try { oldPeriod = localStorage.getItem(REMOTE_WEEKLY_PERIOD_KEY); } catch(e1) {}
            }

            var oldJson = JSON.stringify(sanitizeWeekly(loadRemoteWeekly() || {}));
            var newJson = JSON.stringify(sanitizeWeekly(remoteCache || {}));

            if (oldJson !== newJson || oldPeriod !== currentWeek2) {
              saveRemoteWeekly(remoteCache, currentWeek2);
              changed = true;

              cbtScheduleReportRefresh();
            }
            cbtRememberRemoteRead('weekly',res.responseText);
          } catch(e) {}

          if (cb) cb(changed);
        },
        onerror: function(){
          _weeklyPullInFlight = false;
          if (!_weeklyPulled && !_weeklyFirstPullRetry) {
            _weeklyFirstPullRetry = setTimeout(function(){ _weeklyFirstPullRetry = null; syncWeeklyPull(); }, 5000);
          }
          if (cb) cb(false);
        }
      });
    } catch(e) {
      _weeklyPullInFlight = false;
      if (!_weeklyPulled && !_weeklyFirstPullRetry) {
        _weeklyFirstPullRetry = setTimeout(function(){ _weeklyFirstPullRetry = null; syncWeeklyPull(); }, 5000);
      }
      if (cb) cb(false);
    }
  }

  function captureName(item) {
    if (!item || typeof item !== 'object') return false;
    var name = item.associateId || item.associate || item.driverAssignment;
    if (!name || typeof name !== 'string') return false;
    name = name.trim();
    if (!name || name.length > 60) return false;
    if (!cbtIsPlausibleAssociateName(name)) return false; /* v23.9.226: URN/URL/key strings are not names */
    var key = name.toLowerCase();
    var all = loadAllNames();
    if (!all[key]) {
      all[key] = name;
      try { cbtBumpNamesVersion(); } catch(e) {}
      persistAllNames();
      syncPush();
      return true;
    }
    return false;
  }
  function _deepCaptureInner(obj, depth) {
    if (obj == null || depth > 6) return false;
    var added = false;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length && i < 5000; i++) {
        if (_deepCaptureInner(obj[i], depth + 1)) added = true;
      }
    } else if (typeof obj === 'object') {
      if (captureName(obj)) added = true;
      for (var k in obj) {
        var v = obj[k];
        if (v && typeof v === 'object') {
          if (_deepCaptureInner(v, depth + 1)) added = true;
        }
      }
    }
    return added;
  }
  function deepCaptureNames(obj, depth) {
    var added = _deepCaptureInner(obj, depth || 0);
    if (added && activeTab === 'names') renderNames();
    return added;
  }

  var _cbtNamesStorageScanBusy=false;
  function scanLocalStorageForNames() {
    if (_cbtNamesStorageScanBusy) return false;
    _cbtNamesStorageScanBusy=true;
    var keys=[], index=0, added=false;
    try { for (var i=0;i<localStorage.length;i++) keys.push(localStorage.key(i)); } catch(e) {}
    function next() {
      var started=performance.now(), processed=0;
      while (index<keys.length && processed<2 && performance.now()-started<4) {
        var key=keys[index++]; processed++;
        try {
          var value=key && localStorage.getItem(key);
          if (value && value.length>=2 && (value[0]==='{' || value[0]==='[')) {
            if (_deepCaptureInner(JSON.parse(value),0)) added=true;
          }
        } catch(e) {}
      }
      if (index<keys.length) { cbtIdle(next,900);return; }
      _cbtNamesStorageScanBusy=false; _namesScanLast=Date.now();
      if (added) { try { cbtBumpNamesVersion(); } catch(e) {} if (activeTab==='names') renderNames();syncPush(); }
    }
    cbtIdle(next,900);
    return false; // Discovery completes asynchronously and refreshes Names.
  }

  function addNameToAll(all, n) {
    if (!n || typeof n !== 'string') return false;
    n = n.trim();
    if (!n || n.length > 60) return false;
    if (!cbtIsPlausibleAssociateName(n)) return false; /* v23.9.226: URN/URL/key strings are not names */
    var k = n.toLowerCase();
    if (!all[k]) { all[k] = n; return true; }
    return false;
  }
  var _cbtNamesSyncRawKey = null;
  function syncNamesFromAllTabs() {
    var all = loadAllNames();
    var added = false;
    taskCache.forEach(function(d){
      if (addNameToAll(all, d.associateId||d.associate||d.driverAssignment)) added = true;
    });
    /* v23.9.253: the 5s background sync used to fully re-parse + re-merge
       the whole history and weekly blobs (two JSON parses + sanitize +
       re-summing every event) just to harvest associate NAMES. Names can
       only change when the blobs change, so compare the four raw blob
       strings first (cheap reads, no parse) and skip both loads when
       nothing moved. The day rollover still runs first (it is what the
       loadHistory call used to trigger as a side effect). */
    try { cbtResetTodayForNewDay(); } catch(e) {}
    var _rawKey = null;
    try {
      var _hGm = gmGet(STORAGE_KEY, null), _hLs = localStorage.getItem(STORAGE_KEY),
          _wGm = gmGet(OWN_WEEKLY_KEY, null) || gmGet(WEEKLY_KEY, null),
          _wLs = localStorage.getItem(OWN_WEEKLY_KEY) || localStorage.getItem(WEEKLY_KEY);
      if ((_hGm == null || typeof _hGm === 'string') && (_hLs == null || typeof _hLs === 'string') &&
          (_wGm == null || typeof _wGm === 'string') && (_wLs == null || typeof _wLs === 'string')) {
        _rawKey = [_hGm || '', _hLs || '', _wGm || '', _wLs || ''].join('\u0000');
      }
    } catch(eSyncRaw) { _rawKey = null; }
    if (_rawKey !== null && _rawKey === _cbtNamesSyncRawKey) {
      /* Blobs unchanged since the last sync: no new names from history/weekly. */
    } else {
      _cbtNamesSyncRawKey = _rawKey;
      try {
        var hist = loadHistory();
        Object.keys(hist).forEach(function(a){ if (addNameToAll(all, (hist[a]&&hist[a].assoc)||a)) added = true; });
      } catch(e) {}
      try {
        var weekly = loadWeekly();
        Object.keys(weekly).forEach(function(dk){
          Object.keys(weekly[dk]).forEach(function(a){ if (addNameToAll(all, (weekly[dk][a]&&weekly[dk][a].assoc)||a)) added = true; });
        });
      } catch(e) {}
    }
    if (added) {
      try { cbtBumpNamesVersion(); } catch(e) {}
      persistAllNames();
      syncPush();
    }
    return added;
  }

  /* v23.9.232 — history archive (never delete). Last month the
     script got laggy because the saved history/weekly blobs
     grow without bound: every save re-stringifies them, every
     load re-parses them, and every verification walks every
     stored event. Old-week slices and over-cap same-day carts
     are moved here instead of being deleted, so the live keys
     stay small while nothing is lost.
     Key: 'cbt_history_archive' (GM + localStorage, same shape
     as the live weekly data). Shape: {days:{dayKey:{assocKey:
     row}}, meta:{runs, pkgs, days, associates:{assocKey:
     {runs,pkgs}}}}. Retention: every day NOT in the current
     week, plus any carts past the 200-per-associate-per-day
     live cap, plus (v23.9.242) every past day of the current week,
     archived at the end of each day. Renders NEVER read the archive — Today/Weekly/
     Fastest/Names/profiles read only the live keys and show
     exactly what they showed before. To find old data, open
     DevTools -> Application -> Local Storage on the COMO site
     and look at the 'cbt_history_archive' key. There is no
     in-dashboard archive viewer (the user asked how to find
     the data; no viewer was requested). */
  var CBT_HISTORY_ARCHIVE_KEY = 'cbt_history_archive';
  var CBT_MAX_LIVE_EVENTS_PER_ASSOC_DAY = 200;
  var _cbtHistoryArchiveCorrupt = false; /* set when the stored archive blob is unparseable: saves then refuse to overwrite it (see cbtSaveHistoryArchive) */
  var CBT_ARCHIVE_MAX_JSON = 4500000; /* ~4.5 MB: localStorage quota is ~5 MB; refuse to grow past this (see D8) */
  function cbtLoadHistoryArchive() {
    var arch = null, _sawRaw = false, _parsedOk = false;
    try { var gm = gmGet(CBT_HISTORY_ARCHIVE_KEY, null); if (gm) { _sawRaw = true; try { arch = (typeof gm === 'string') ? JSON.parse(gm) : gm; _parsedOk = true; } catch(eP) {} } } catch(e0) {}
    if (!arch) { try { var _ls = localStorage.getItem(CBT_HISTORY_ARCHIVE_KEY); if (_ls) { _sawRaw = true; try { arch = JSON.parse(_ls); _parsedOk = true; } catch(eP2) {} } } catch(e1) {} }
    if (_sawRaw && !_parsedOk) { /* v23.9.243: a damaged blob must never be silently replaced with an empty archive (that would erase every archived day on the next save). Refuse saves until it is repaired by hand. */
      if (!_cbtHistoryArchiveCorrupt) { try { console.warn('[COMO] history archive is damaged (unparseable); refusing to overwrite it'); } catch(eW) {} }
      _cbtHistoryArchiveCorrupt = true;
    }
    /* v23.9.256 (R14): a present-but-wrong-shape days/meta used to be
       silently repaired, so saves then overwrote a corrupt archive. Flag
       it, exactly like the unparseable-blob case above, so saves refuse
       until it is repaired by hand. A fresh install (no raw blob at all)
       is NOT corruption. */
    var _shapeBad = false;
    if (!arch || typeof arch !== 'object') { arch = {}; _shapeBad = true; }
    if (!arch.days || typeof arch.days !== 'object') { arch.days = {}; _shapeBad = true; }
    if (!arch.meta || typeof arch.meta !== 'object') { arch.meta = {runs:0, pkgs:0, days:0, associates:{}}; _shapeBad = true; }
    if (_shapeBad && _sawRaw && _parsedOk) {
      if (!_cbtHistoryArchiveCorrupt) { try { console.warn('[COMO] history archive has a wrong-shape days/meta; refusing to overwrite it'); } catch(eW4) {} }
      _cbtHistoryArchiveCorrupt = true;
    }
    return arch;
  }
  function cbtSaveHistoryArchive(arch) {
    /* v23.9.243: returns true only if at least one mirror verifiably holds
       the new value. Previously the return value was ignored and failures
       were swallowed, so a quota failure silently destroyed per-cart detail
       when the caller stripped the live rows anyway. */
    if (_cbtHistoryArchiveCorrupt) return false;
    var json;
    try { json = JSON.stringify(arch || {days:{}, meta:{runs:0, pkgs:0, days:0, associates:{}}}); } catch(e) { return false; }
    if (json.length > CBT_ARCHIVE_MAX_JSON) {
      /* Archive is near the ~5 MB localStorage quota: compact days older than
         90 days to light aggregates (totals kept, per-cart detail dropped
         for those days only), then retry. Totals are preserved; only very
         old detail is shed. */
      try {
        var _cutoff = cbtStoreDateKey(Date.now() - 90 * 86400000);
        Object.keys(arch.days || {}).forEach(function(dk){
          /* v23.9.253: the old test compared the unpadded "M/D/YYYY" date
             strings lexicographically, so "11/9/2026" < "8/16/2026" was
             TRUE ('1' < '8') and October-December days were compacted
             while still recent. Compare epoch days instead (malformed keys
             give NaN, and NaN < x is false, so they are never compacted). */
          if (cbtDateKeyEpoch(dk) < cbtDateKeyEpoch(_cutoff)) Object.keys(arch.days[dk]).forEach(function(a){ arch.days[dk][a] = cbtAggregateProfileRow(arch.days[dk][a]); });
        });
        json = JSON.stringify(arch);
        try { console.warn('[COMO] history archive compacted days older than 90 days to totals (size limit)'); } catch(eW2) {}
      } catch(eC) {}
      if (json.length > CBT_ARCHIVE_MAX_JSON) return false;
    }
    var gmWrote = false, lsWrote = false;
    try { gmWrote = !!gmSet(CBT_HISTORY_ARCHIVE_KEY, json); } catch(eG) {}
    try { localStorage.setItem(CBT_HISTORY_ARCHIVE_KEY, json); lsWrote = true; } catch(eLS) {}
    var ok = false;
    try { if (gmWrote && gmGet(CBT_HISTORY_ARCHIVE_KEY, null) === json) ok = true; } catch(eR) {}
    try { if (!ok && lsWrote && localStorage.getItem(CBT_HISTORY_ARCHIVE_KEY) === json) ok = true; } catch(eR2) {}
    if (!ok) { try { console.warn('[COMO] history archive save failed verification'); } catch(eW3) {} }
    return ok;
  }
  function cbtLoadRawWeekly() {
    /* The stored weekly blob as-is, WITHOUT the current-week
       sanitize that loadWeekly() applies — prune needs to see
       old days to archive them. Display code must keep using
       loadWeekly(). */
    var result = {};
    try {
      var gm = gmGet(OWN_WEEKLY_KEY, null) || gmGet(WEEKLY_KEY, null);
      if (gm) result = (typeof gm === 'string') ? JSON.parse(gm) : gm;
    } catch(e0) {}
    try {
      var localRaw = localStorage.getItem(OWN_WEEKLY_KEY) || localStorage.getItem(WEEKLY_KEY) || '{}';
      var ls = JSON.parse(localRaw);
      for (var dk in ls) {
        if (!result[dk]) result[dk] = {};
        for (var a in ls[dk]) { result[dk][a] = cbtMergePerformance(result[dk][a], ls[dk][a], true); }
      }
    } catch(e1) {}
    return result || {};
  }
  function cbtArchiveHistoryDays(daysObj) {
    /* Merge {dayKey:{assocKey:row}} into the archive.
       v23.9.242: dedupe is by EVENT ID, not by merge —
       archiving the same carts twice (e.g. prune + a later
       save, or re-archiving a day whose live row was already
       stripped to aggregates) is harmless: rows that add no
       new event ids are skipped entirely, and rows that add
       some new events merge ONLY those events, on a zero
       legacy base. Merging a stripped aggregate's legacy
       totals again would double-count them (the legacy
       already includes those events). The archive meta
       counts only newly added events, so it never
       double-counts either. Returns the number of events
       archived by this call. */
    var archived = 0;
    try {
      var days = daysObj || {};
      var dayKeys = Object.keys(days);
      if (!dayKeys.length) return 0;
      var arch = cbtLoadHistoryArchive();
      dayKeys.forEach(function(dk){
        var slice = days[dk] || {};
        Object.keys(slice).forEach(function(a){
          var row = slice[a];
          if (!row || typeof row !== 'object') return;
          var key = cbtAssociateKey(row.assoc || a); if (!key) return;
          var beforeIds = {};
          if (arch.days[dk] && arch.days[dk][key]) Object.keys(arch.days[dk][key]._cbtEvents || {}).forEach(function(id){ beforeIds[id]=true; });
          var _incomingIds = Object.keys(row._cbtEvents || {});
          var _newIds = _incomingIds.filter(function(id){ return !beforeIds[id]; });
          var _beforeEvents = Object.assign({}, (arch.days[dk] && arch.days[dk][key] && arch.days[dk][key]._cbtEvents) || {});
          var _revisedIds = _incomingIds.filter(function(id){ return beforeIds[id] && cbtCompareCompletion(row._cbtEvents[id], _beforeEvents[id]) > 0; });
          if (arch.days[dk] && arch.days[dk][key] && _newIds.length === 0 && _revisedIds.length === 0) {
            /* Already archived: nothing new to store. (A
               stripped aggregate re-archived here would
               otherwise merge its legacy totals — which
               already include these events — a second time.) */
            return;
          }
          if (!arch.days[dk]) arch.days[dk] = {};
          if (arch.days[dk][key]) {
            /* v23.9.243: the archive row already exists — merge ONLY the
               new/revised events, on a zero legacy base. A full merge would
               add the incoming row's legacy totals on top of events the
               archive already holds (e.g. capped carts archived once, then
               the same day archived again with its legacy still holding
               them) and double-count them. */
            var _addRow = {assoc:key, _cbtLegacy:{}, _cbtEvents:{}};
            _newIds.concat(_revisedIds).forEach(function(id){ _addRow._cbtEvents[id] = row._cbtEvents[id]; });
            arch.days[dk][key] = cbtMergePerformance(arch.days[dk][key], _addRow, false);
          } else {
            arch.days[dk][key] = cbtMergePerformance(arch.days[dk][key], row, false);
          }
          var added = 0, addedPkgs = 0;
          Object.keys(arch.days[dk][key]._cbtEvents || {}).forEach(function(id){
            if (!beforeIds[id]) { added++; var e = arch.days[dk][key]._cbtEvents[id]; if (e) addedPkgs += cbtNonnegative(e.pkgs); }
          });
          /* v23.9.243: revised events change the totals by the delta between
             the new and old versions (runs stay the same — it is the same cart). */
          _revisedIds.forEach(function(id){ var _ne = row._cbtEvents[id], _oe = _beforeEvents[id]; addedPkgs += cbtNonnegative(_ne && _ne.pkgs) - cbtNonnegative(_oe && _oe.pkgs); });
          if (added > 0 || addedPkgs !== 0) {
            archived += added;
            if (!arch.meta.associates[key]) arch.meta.associates[key] = {runs:0, pkgs:0};
            arch.meta.associates[key].runs += added;
            arch.meta.associates[key].pkgs += addedPkgs;
            if (arch.meta.associates[key].pkgs < 0) arch.meta.associates[key].pkgs = 0;
            arch.meta.runs += added;
            arch.meta.pkgs += addedPkgs;
            if (arch.meta.pkgs < 0) arch.meta.pkgs = 0;
          }
        });
      });
      arch.meta.days = Object.keys(arch.days).length;
      if (!cbtSaveHistoryArchive(arch)) return -1; /* v23.9.243: archive write failed — the caller must NOT strip the live rows (see cbtArchivePastProfileDays) */
    } catch(e) { return -1; }
    return archived;
  }
  /* v23.9.242 — end-of-day profile archive. The profile data
     is the heavy part of storage: every associate's per-cart
     _cbtEvents (one entry per completed cart, with timestamps
     and package counts) for every day of the week. Every save
     re-stringifies it, every load re-parses it, and every
     verification walks every event — that is what made Fastest
     freeze on click and profiles slow to open. At the end of
     each day the per-cart detail for past days moves into the
     archive (cbt_history_archive, full detail kept, never
     deleted) and the live weekly row is replaced by a light
     aggregate (totals + best/last rate, no events). Weekly
     still shows who was fastest that week and Today still
     shows who was fastest that date — both read totals and
     rates from the aggregates (see the _cbtArchivedAggregate
     handling in cbtVerifiedReports). Only the per-cart detail
     moves. Profiles for today are untouched (today's detail
     stays live in Today); a past day's per-cart detail is
     storage-only after the archive (DevTools -> Application
     -> Local Storage, key cbt_history_archive) — there is no
     archive viewer, as before. */
  function cbtAggregateProfileRow(row) {
    if (!row || typeof row !== 'object') return row;
    /* Merge the row into a fresh object first so the totals
       below are the true totals (legacy base + all events),
       not the stored fields, which can predate a merge. */
    var merged = cbtMergePerformance({}, row, true);
    var legacy = {
      totalPkgs: cbtNonnegative(merged.totalPkgs),
      totalSec: cbtNonnegative(merged.totalSec),
      runs: cbtNonnegative(merged.runs),
      totalMissing: cbtNonnegative(merged.totalMissing),
      totalExpected: cbtNonnegative(merged.totalExpected),
      bestRate: Number(merged.bestRate) > 0 ? Number(merged.bestRate) : null,
      lastRate: Number(merged.lastRate) > 0 ? Number(merged.lastRate) : null,
      lastAt: Number(merged.lastAt) || 0,
      avgRate: Math.min(Number(merged.avgRate) || 0, CBT_MAX_VALID_RATE) /* v23.9.256 (C6): clamp — the sanitizers rebuild through here */
    };
    var out = Object.assign({}, merged, {_cbtLegacy: legacy, _cbtEvents: {}});
    out.totalPkgs = legacy.totalPkgs; out.totalSec = legacy.totalSec;
    out.runs = legacy.runs; out.totalMissing = legacy.totalMissing;
    out.totalExpected = legacy.totalExpected;
    out.bestRate = legacy.bestRate; out.lastRate = legacy.lastRate;
    out.lastAt = legacy.lastAt; out.avgRate = legacy.avgRate;
    /* Marks the row as an archived aggregate: its _cbtLegacy
       holds the archived carts' totals, so cbtVerifiedReports
       can fold them back into Weekly/Today totals without
       re-reading the archived detail. Preserved through
       merges (see cbtMergePerformance). */
    out._cbtArchivedAggregate = true;
    return out;
  }
  var _cbtProfileArchiveScope = '';
  function cbtArchivePastProfileDays() {
    /* Archive every past day of the CURRENT week out of the
       live weekly blob (days outside the current week are
       already archived by pruneWeeklyOlderThan). Runs at the
       day rollover and once per day on load (migration safety
       net for installs upgraded mid-week with past days still
       live). Days whose rows carry no events are already
       archived and are left alone. Returns {days, events}
       archived by this call. */
    var result = {days: 0, events: 0};
    try {
      var today = todayStr();
      var scope = String(STORE_ID) + '|' + getStoreTimezone() + '|' + currentWeekStartStr() + '|' + today;
      if (_cbtProfileArchiveScope === scope) return result;
      var w = (typeof cbtLoadRawWeekly === 'function') ? cbtLoadRawWeekly() : loadWeekly();
      var toArchive = {};
      Object.keys(w || {}).forEach(function(dk){
        if (dk === today) return;
        if (!cbtIsDateInCurrentWeek(dk)) return;
        var slice = w[dk];
        if (!slice || typeof slice !== 'object') return;
        var hasEvents = false;
        Object.keys(slice).forEach(function(a){
          var ev = (slice[a] || {})._cbtEvents || {};
          if (Object.keys(ev).length) hasEvents = true;
        });
        if (hasEvents) toArchive[dk] = slice;
      });
      var dayKeys = Object.keys(toArchive);
      if (!dayKeys.length) { _cbtProfileArchiveScope = scope; return result; }
      dayKeys.forEach(function(dk){
        Object.keys(toArchive[dk]).forEach(function(a){
          var ev = (toArchive[dk][a] || {})._cbtEvents || {};
          result.events += Object.keys(ev).length;
        });
      });
      var _archSaved = true;
      if (typeof cbtArchiveHistoryDays === 'function') { try { _archSaved = cbtArchiveHistoryDays(toArchive) >= 0; } catch(eArchCall) { _archSaved = false; } }
      if (!_archSaved) return {days: 0, events: 0}; /* v23.9.243: the archive write failed — leave the live rows untouched and do NOT mark the scope done, so the next call retries. Stripping here would destroy detail. */
      dayKeys.forEach(function(dk){
        Object.keys(w[dk]).forEach(function(a){
          w[dk][a] = cbtAggregateProfileRow(w[dk][a]);
        });
        result.days++;
      });
      /* saveWeekly's own safety net archives any old-week days
         the sanitizer drops, so nothing is lost by the save
         either. */
      if (!saveWeekly(w, true, currentWeekStartStr())) return {days: 0, events: 0}; /* v23.9.243: weekly save failed (mirrors rolled back) — do not mark the scope done; retry next call. */
      _cbtProfileArchiveScope = scope;
    } catch(e) {}
    return result;
  }
  function pruneWeeklyOlderThan(days) {
    /* `days` is retained in the signature for compatibility with older calls.
       Weekly is now a calendar report, so only this Sunday-Saturday period is
       valid regardless of a rolling 7-day count. */
    var currentWeek = currentWeekStartStr();

    /* v23.9.232: read the RAW stored weekly here, not
       loadWeekly() — the latter sanitizes to the current
       week in memory, so this loop could never see (or
       archive) the old days it exists to remove. Old days
       are archived first, then deleted from the live key.
       Remote weekly (other devices, display-only) is never
       archived or touched. */
    var w = (typeof cbtLoadRawWeekly === 'function') ? cbtLoadRawWeekly() : loadWeekly();
    var changed = false;
    var _oldDays = {};
    for (var dk of Object.keys(w)) {
      if (!cbtIsDateInCurrentWeek(dk)) { _oldDays[dk] = w[dk]; delete w[dk]; changed = true; }
    }
    if (changed) {
      /* v23.9.253: if the archive save failed, the old days must STAY in
         the live blob — the old code saved the pruned blob either way
         (the deletes above already ran), so a failed archive silently
         destroyed the detail. Skip the save; storage still holds the
         old days and the next call retries. The remote weekly prune
         below still runs (it only deletes the remote copy, which is
         display-only). */
      var _prArchOk = true;
      try { if (typeof cbtArchiveHistoryDays === 'function') _prArchOk = cbtArchiveHistoryDays(_oldDays) >= 0; } catch(eArch) { _prArchOk = false; }
      if (_prArchOk) saveWeekly(w, true, currentWeek);
    }

    var rc = loadRemoteWeekly();
    var rcChanged = false;
    for (var dk2 of Object.keys(rc)) {
      if (!cbtIsDateInCurrentWeek(dk2)) { delete rc[dk2]; rcChanged = true; }
    }
    if (rcChanged) saveRemoteWeekly(rc, currentWeek);
  }

  function rollDailyIntoWeekly() {
    try {
      // Read date from GM storage first (survives localStorage clears)
      var sd = gmGet(DATE_KEY, null) || localStorage.getItem(DATE_KEY);
      if (!sd) return;
      // Read history from GM storage first, fall back to localStorage
      var daily = {};
      try { var gmH = gmGet(STORAGE_KEY, null); if (gmH) daily = (typeof gmH === 'string') ? JSON.parse(gmH) : gmH; } catch(e) {}
      if (!Object.keys(daily).length) {
        try { daily = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch(e) {}
      }
      if (!Object.keys(daily).length) return;
      daily = sanitizeHistory(daily);
      if (!Object.keys(daily).length) return;
      var w = loadWeekly(); if (!w[sd]) w[sd] = {};
      for (var a of Object.keys(daily)) {
        var d2 = daily[a];
        w[sd][a] = cbtMergePerformance(w[sd][a],d2,true);
      }
      /* v23.9.225 (audit G2): save under the saved day's own week, so a
         Saturday roll is not dropped by the current-week filter. Mid-week
         this is the current week, unchanged. */
      /* v23.9.256 (R2): a failed weekly save must be visible to the
         caller — returning the merged week as if it saved let the reset
         wipe Today anyway. null means "roll failed, do not wipe". */
      if (saveWeekly(w, false, cbtWeekStartForDateKey(sd)) === false) return null;
      return w;
    } catch(e) {}
  }

  var CBT_TOTAL_FIELDS = ['totalPkgs','totalSec','runs','totalMissing','totalExpected'];
  function cbtNonnegative(value) { value = Number(value); return isFinite(value) && value >= 0 ? value : 0; }
  function cbtPerformanceLegacy(record) {
    var base = {}, events = record._cbtEvents || {};
    CBT_TOTAL_FIELDS.forEach(function(field){ base[field] = cbtNonnegative(record[field]); });
    if (record._cbtLegacy) {
      CBT_TOTAL_FIELDS.forEach(function(field){ base[field] = cbtNonnegative(record._cbtLegacy[field]); });
    } else {
      Object.keys(events).forEach(function(id){ var e=events[id];
        if (!e || typeof e !== 'object') return;
        /* v23.9.253: apply the same validity filter the merge loop
           applies — the old code subtracted ALL events here, including
           ones the merge then drops (pkgs<=0, sec<5, rate>20), so the
           legacy base came out too low (clamped at 0). Rows produced by
           the merge always carry _cbtLegacy, so this branch only runs
           for hand-built/stale rows, where the fix matches the merge's
           own filter. */
        var _vPkgs = Number(e.pkgs), _vSec = Number(e.sec);
        if (!(_vPkgs > 0) || !(_vSec >= 5) || !isFinite(_vSec)) return;
        var _vRate = _vPkgs / (_vSec / 60);
        if (!(_vRate > 0) || !isFinite(_vRate) || _vRate > CBT_MAX_VALID_RATE) return;
        base.totalPkgs -= cbtNonnegative(e.pkgs); base.totalSec -= cbtNonnegative(e.sec); base.runs -= 1;
        base.totalMissing -= cbtNonnegative(e.missing); base.totalExpected -= cbtNonnegative(e.expected);
      });
      CBT_TOTAL_FIELDS.forEach(function(field){ base[field] = Math.max(0,base[field]); });
    }
    var metadata=record._cbtLegacy || (Object.keys(events).length ? {} : record);
    var _legacyAvg = Number(metadata.avgRate) || 0;
    if (_legacyAvg > CBT_MAX_VALID_RATE) _legacyAvg = 0; /* v23.9.256 (C6): as above — a >20 avgRate must not re-inflate bestRate */
    base.bestRate=Math.max(Number(metadata.bestRate)||0,Number(metadata.lastRate)||0,_legacyAvg) || null;
    base.lastRate=Number(metadata.lastRate)>0?Number(metadata.lastRate):null; base.lastAt=Number(metadata.lastAt)||0;
    return base;
  }
  function cbtCompareCompletion(a,b) {
    if(!b)return 1;
    var revision=(Number(a.revision) || Number(a.endAt || a.at) || 0) -
      (Number(b.revision) || Number(b.endAt || b.at) || 0);
    if(revision)return revision;
    var time=(Number(a.endAt || a.at) || 0)-(Number(b.endAt || b.at) || 0);
    if(time)return time;
    /* Equal-revision conflicts have no reliable ordering. Prefer the lower
       package count deterministically rather than inflating a completion. */
    var packages=Number(b.pkgs)-Number(a.pkgs);
    if(packages)return packages;
    return JSON.stringify([a.sec,a.startAt,a.endAt,a.missing,a.expected,a.cartRef]).localeCompare(
      JSON.stringify([b.sec,b.startAt,b.endAt,b.missing,b.expected,b.cartRef]));
  }
  function cbtMergePerformance(target, source, aliases) {
    source = source || {}; target = target || {};
    var base = cbtPerformanceLegacy(target), extra = cbtPerformanceLegacy(source);
    CBT_TOTAL_FIELDS.forEach(function(field){ base[field] = aliases ? Math.max(base[field],extra[field]) : base[field]+extra[field]; });
    cbtMergeBestFields(base,extra); cbtMergeLatestFields(base,extra);
    var events = Object.assign({},target._cbtEvents || {});
    Object.keys(source._cbtEvents || {}).forEach(function(id){
      var e = source._cbtEvents[id];
      if (!e || typeof e !== 'object' || !(Number(e.pkgs)>0) || !(Number(e.sec)>=5)) return;
      var rate = Number(e.pkgs)/(Number(e.sec)/60);
      if (!(rate>0) || !isFinite(rate) || !isFinite(Number(e.sec)) || rate > CBT_MAX_VALID_RATE) return;
      var old = events[id];
      if (!old || cbtCompareCompletion(e,old)>0) events[id]=e;
    });
    var out = Object.assign({},target,{assoc:source.assoc || target.assoc,_cbtLegacy:base,_cbtEvents:events});
    /* v23.9.242: an archived aggregate's _cbtLegacy holds the
       archived carts' totals — keep the marker through merges
       (either side) so cbtVerifiedReports can still fold those
       totals back into Weekly/Today after the row is merged
       with newer data. */
    if ((target && target._cbtArchivedAggregate) || (source && source._cbtArchivedAggregate)) out._cbtArchivedAggregate = true;
    CBT_TOTAL_FIELDS.forEach(function(field){ out[field]=base[field]; });
    out.bestRate=base.bestRate; out.lastRate=base.lastRate; out.lastAt=base.lastAt;
    var latestEvent=null;
    Object.keys(events).forEach(function(id){ var e=events[id];
      out.totalPkgs += cbtNonnegative(e.pkgs); out.totalSec += cbtNonnegative(e.sec); out.runs += 1;
      /* v23.9.224: events stored before the record-time fix above can
         carry missing == expected while pkgs == expected. If every expected
         package was batched, none can be missing, so treat that stored value
         as 0 here. Stored history is NOT rewritten — this only affects the
         totals computed for display. (cbtPerformanceLegacy still subtracts
         the original stored missing from the legacy base, so the corrected
         re-add here cannot double-count.) */
      var missForDisplay=cbtNonnegative(e.missing);
      /* v23.9.225 (audit D3): the v224 rule only corrected the case
         pkgs==expected. Extend it — when the stored missing equals the
         expected, the cart actually delivered `pkgs` packages, so the
         missing cannot exceed expected - pkgs (e.g. {pkgs:20, missing:30,
         expected:30} -> true missing 10, not 30). Stored history is still
         NOT rewritten; display totals only. */
      if (missForDisplay>0 && Number(e.expected)>0 && missForDisplay===Number(e.expected)) missForDisplay=Math.max(0, Number(e.expected)-Number(e.pkgs));
      out.totalMissing += missForDisplay; out.totalExpected += cbtNonnegative(e.expected);
      var rate = Number(e.pkgs)/(Number(e.sec)/60);
      cbtMergeBestFields(out,{bestRate:rate});
      if (!latestEvent || Number(e.at)>Number(latestEvent.at) || (Number(e.at)===Number(latestEvent.at) && Number(e.revision)>Number(latestEvent.revision))) latestEvent=e;
    });
    if (latestEvent && Number(latestEvent.at)>=Number(out.lastAt || 0)) { out.lastRate=Number(latestEvent.pkgs)/(Number(latestEvent.sec)/60);out.lastAt=Number(latestEvent.at)||0; }
    out.avgRate=out.totalSec>0?out.totalPkgs/(out.totalSec/60):0;
    return out;
  }
  function cbtBatchEventId(data) {
    var generation = cbtTaskGeneration(data);
    if (!generation) return '';
    return encodeURIComponent([STORE_ID || '',String(data.shortClientRef || '').trim(),generation].join('|')).replace(/[.$#\[\]\/]/g,function(c){return '%'+c.charCodeAt(0).toString(16);});
  }

  function cbtReconcileEventOwners(records) {
    var owners=Object.create(null), changed=new Set();
    Object.keys(records).forEach(function(assoc){
      Object.keys(records[assoc]._cbtEvents || {}).forEach(function(id){
        var event=records[assoc]._cbtEvents[id], prior=owners[id];
        var order=prior?cbtCompareCompletion(event,prior.event):1;
        if (!prior || order>0 || (order===0 && assoc<prior.assoc)) {
          owners[id]={assoc:assoc,event:event};
        }
      });
    });
    Object.keys(records).forEach(function(assoc){
      var row=records[assoc], events=Object.assign({},row._cbtEvents || {});
      Object.keys(events).forEach(function(id){ if (owners[id].assoc!==assoc) { delete events[id]; changed.add(assoc); } });
      if (changed.has(assoc)) records[assoc]=cbtMergePerformance({},Object.assign({},row,{_cbtLegacy:cbtPerformanceLegacy(row),_cbtEvents:events}),true);
    });
    return records;
  }
  /* v23.9.253: a row over the sanity thresholds used to be dropped
     whole (sanitizeHistory / sanitizeWeekly `continue`) — one bad event
     destroyed a whole associate's day. Rebuild the row from its valid
     events only (the same filter cbtMergePerformance applies) and keep
     the non-event base; return null only when the rebuild is STILL over
     threshold (a corrupt legacy base), so the caller still drops it.
     The non-event base is the stored totals minus ALL events — NOT via
     cbtPerformanceLegacy, whose validity filter would leave the invalid
     events' contribution in the base (see C12). */
  function cbtRebuildOverThresholdRow(e, assocKey) {
    var validEvents = {};
    Object.keys(e._cbtEvents || {}).forEach(function(id){
      var ev = e._cbtEvents[id];
      if (!ev || typeof ev !== 'object') return;
      var pkgs = Number(ev.pkgs), sec = Number(ev.sec);
      if (!(pkgs > 0) || !(sec >= 5) || !isFinite(sec)) return;
      var rate = pkgs / (sec / 60);
      if (!(rate > 0) || !isFinite(rate) || rate > CBT_MAX_VALID_RATE) return;
      validEvents[id] = ev;
    });
    var leg = { totalPkgs: 0, totalSec: 0, runs: 0, totalMissing: 0, totalExpected: 0, bestRate: null, lastRate: null, lastAt: 0 };
    ['totalPkgs','totalSec','runs','totalMissing','totalExpected'].forEach(function(f){ leg[f] = cbtNonnegative(e[f]); });
    Object.keys(e._cbtEvents || {}).forEach(function(id){
      var ev = e._cbtEvents[id];
      if (!ev || typeof ev !== 'object') return;
      leg.totalPkgs = Math.max(0, leg.totalPkgs - cbtNonnegative(ev.pkgs));
      leg.totalSec = Math.max(0, leg.totalSec - cbtNonnegative(ev.sec));
      leg.runs = Math.max(0, leg.runs - 1);
      leg.totalMissing = Math.max(0, leg.totalMissing - cbtNonnegative(ev.missing));
      leg.totalExpected = Math.max(0, leg.totalExpected - cbtNonnegative(ev.expected));
    });
    /* lastAt / lastRate come from the valid events only, so a dropped
       event's timestamp cannot linger with a null rate. bestRate keeps
       the stored (clamped) value — the merge below takes the max over
       the valid events too. */
    var _lastAt = 0, _lastRate = null;
    Object.keys(validEvents).forEach(function(id){
      var ev = validEvents[id];
      if (Number(ev.at) > _lastAt) { _lastAt = Number(ev.at); _lastRate = (Number(ev.pkgs) > 0 && Number(ev.sec) >= 5) ? Number(ev.pkgs)/(Number(ev.sec)/60) : null; }
    });
    leg.lastAt = _lastAt; leg.lastRate = _lastRate;
    leg.bestRate = Number(e.bestRate) > 0 && Number(e.bestRate) <= CBT_MAX_VALID_RATE ? Number(e.bestRate) : null;
    var rebuilt = cbtMergePerformance({}, {assoc: assocKey, _cbtLegacy: leg, _cbtEvents: validEvents}, false);
    if (rebuilt.totalPkgs > 50000 || rebuilt.runs > 300) return null;
    if (rebuilt.totalSec > 60 && (rebuilt.totalPkgs / (rebuilt.totalSec / 60)) > CBT_MAX_VALID_RATE) return null;
    if (e._cbtArchivedAggregate) rebuilt._cbtArchivedAggregate = true;
    return rebuilt;
  }

  function sanitizeHistory(h) {
    var clean = {};
    for (var a in (h || {})) {
      var e = h[a];
      if (!e || typeof e !== 'object') continue;
      var pkgs = Number(e.totalPkgs) || 0;
      var runs = Number(e.runs) || 0;
      var sec  = Number(e.totalSec) || 0;
      if (pkgs > 50000 || runs > 300 || (sec > 60 && (pkgs / (sec / 60)) > CBT_MAX_VALID_RATE)) {
        /* v23.9.253: rebuild the row from its valid events instead of
           dropping the whole associate (see cbtRebuildOverThresholdRow)
           — the rebuilt row is kept only when it is under threshold. */
        if (typeof cbtRebuildOverThresholdRow === 'function') {
          var _rbH = cbtRebuildOverThresholdRow(e, a);
          if (_rbH) {
            var _rbKey = cbtAssociateKey(_rbH.assoc || a);
            if (_rbKey) clean[_rbKey] = clean[_rbKey] ? cbtMergePerformance(clean[_rbKey], _rbH, true) : _rbH;
          }
        }
        continue;
      }

      var c = Object.assign({}, e);
      if (Number(c.bestRate) > CBT_MAX_VALID_RATE) c.bestRate = null;
      if (Number(c.lastRate) > CBT_MAX_VALID_RATE) {
        c.lastRate = null;
        c.lastAt = 0;
      }
      if (Number(c.avgRate) > CBT_MAX_VALID_RATE) c.avgRate = CBT_MAX_VALID_RATE; /* v23.9.256 (C6): clamp stored avgRate */
      var key = cbtAssociateKey(c.assoc || a); if (!key) continue;
      c.assoc = key;
      CBT_TOTAL_FIELDS.forEach(function(field){ c[field]=cbtNonnegative(c[field]); });
      clean[key] = cbtMergePerformance(clean[key],c,true);
    }
    return cbtReconcileEventOwners(clean);
  }

  var _todayBoundaryTimer = null;
  var _cbtWeeklyPrunedScope = '';

  function cbtStoreClockParts() {
    try {
      var tz = getStoreTimezone();
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).formatToParts(new Date());

      var out = { hour: 0, minute: 0, second: 0 };
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'hour') out.hour = parseInt(parts[i].value, 10) || 0;
        else if (parts[i].type === 'minute') out.minute = parseInt(parts[i].value, 10) || 0;
        else if (parts[i].type === 'second') out.second = parseInt(parts[i].value, 10) || 0;
      }
      if (out.hour === 24) out.hour = 0;
      return out;
    } catch(e) {
      var d = new Date();
      return { hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() };
    }
  }

  function cbtResetTodayForNewDay() {
    var currentDay = todayStr();
    var currentWeek = currentWeekStartStr();
    var savedDay = null;
    try { savedDay = gmGet(DATE_KEY, null) || localStorage.getItem(DATE_KEY); } catch(e0) {}

    if (savedDay === currentDay) {

      /* Upgrade/migration safety: even without a day change, force local
         Weekly storage to the current Sunday period. */
      var pruneScope = String(STORE_ID) + '|' + getStoreTimezone() + '|' + currentWeek;
      if (_cbtWeeklyPrunedScope !== pruneScope) {
        try { pruneWeeklyOlderThan(WEEKLY_DAYS); _cbtWeeklyPrunedScope = pruneScope; } catch(e1) {}
      }
      /* v23.9.242: migration safety net — an install upgraded
         mid-week can still hold past days' full profile detail
         live. The archiver itself runs at most once per day
         (scope-keyed), so this is cheap on later calls. */
      try { if (typeof cbtArchivePastProfileDays === 'function') cbtArchivePastProfileDays(); } catch(e1a) {}
      return false;
    }

    var savedWeek = savedDay ? cbtWeekStartForDateKey(savedDay) : null;
    var crossedWeek = !!(savedDay && savedWeek && savedWeek !== currentWeek);

    if (savedDay && !crossedWeek) {
      /* Monday-Saturday midnight: yesterday belongs to the SAME current week,
         so preserve its Today report before clearing Today. */
      /* v23.9.256 (R2): a failed roll leaves Today intact for retry —
         the next call retries the roll instead of losing yesterday. */
      try { if (rollDailyIntoWeekly() === null) return false; } catch(e2) {}
      /* v23.9.242: yesterday's per-cart profile detail is now
         archived at the end of the day (full detail kept in
         cbt_history_archive) and the live weekly row for it is
         replaced by light aggregates — Weekly keeps showing
         the week's totals and fastest rates from those
         aggregates. */
      try { if (typeof cbtArchivePastProfileDays === 'function') cbtArchivePastProfileDays(); } catch(e2a) {}
    }

    if (crossedWeek) {
      /* v23.9.225 (audit G2): a device that missed the Sunday rollover used
         to wipe Weekly and clear Today without ever rolling Saturday in, so
         Saturday's carts vanished. Roll the saved day into the OLD week's
         slice FIRST, then archive that day's slice so it survives the
         new-week wipe below. The Weekly tab stays calendar-week only, so
         the archived day is preserved in storage, not displayed — see
         README (v23.9.225, G2). */
      var _rolledDay = null, _rollFailed = false;
      try { var _rw = rollDailyIntoWeekly(); if (_rw === null) _rollFailed = true; else if (_rw && savedDay && _rw[savedDay]) _rolledDay = _rw[savedDay]; } catch(e2r) {}
      /* v23.9.256 (R2): as above — a failed roll must not reach the wipe. */
      if (_rollFailed) return false;
      if (_rolledDay) {
        try {
          /* v23.9.253: the old blob held only the single most recent day
             and was overwritten on every Sunday crossing. Merge the day
             into the existing blob keyed by day instead; a corrupt
             existing blob starts fresh. (This blob is never read by the
             script — the full old week is also archived into
             cbt_history_archive above — so the shape change is safe.) */
          var _archPrev = null;
          try { _archPrev = JSON.parse(gmGet('cbt_weekly_archive', null) || localStorage.getItem('cbt_weekly_archive') || 'null'); } catch(eArchPrev) { _archPrev = null; }
          var _archDays = (_archPrev && typeof _archPrev === 'object' && _archPrev.days && typeof _archPrev.days === 'object') ? _archPrev.days : {};
          _archDays[savedDay] = { period: savedWeek, data: _rolledDay };
          var _arch = JSON.stringify({ period: savedWeek, days: _archDays });
          gmSet('cbt_weekly_archive', _arch);
          try { localStorage.setItem('cbt_weekly_archive', _arch); } catch(eArchLS) {}
        } catch(eArch) {}
      }
      /* Sunday 12:00 AM (or returning after missing the Sunday boundary):
         start a completely new Weekly report. Saturday/old-week data is no
         longer part of the current report. */
      /* v23.9.232: archive the whole old week before the wipe —
         the single-day cbt_weekly_archive write above is kept
         as-is; this accumulates every old-week day. The raw
         blob is read here because loadWeekly() already
         sanitizes to the current week. */
      /* v23.9.253: if the archive save failed, the old week must STAY
         live — the old code wiped it either way, so a failed archive
         silently destroyed a whole week. The next same-day call retries
         via pruneWeeklyOlderThan. The display-week cache is always
         cleared (it forces a reload from storage either way) and the
         Today-clearing tail below still runs (Today was already rolled
         into weekly before the archive attempt). */
      var _cwArchOk = true;
      try { if (typeof cbtLoadRawWeekly === 'function' && typeof cbtArchiveHistoryDays === 'function') { var _oldWeek = cbtLoadRawWeekly(); if (_oldWeek && Object.keys(_oldWeek).length) _cwArchOk = cbtArchiveHistoryDays(_oldWeek) >= 0; } } catch(eArchW) { _cwArchOk = false; }
      if (_cwArchOk) {
        /* v23.9.256 (R2/C3): check the wipe — a failed new-week save must
           not be followed by the Today wipe below. The old week was
           already archived, so a failure here is stale display only, and
           the next call retries. The remote wipe is a display cache; its
           failure is warned, not blocking. */
        if (saveWeekly({}, true, currentWeek) === false) return false;
        if (saveRemoteWeekly({}, currentWeek) === false) { try { console.warn('[COMO] remote weekly wipe failed verification'); } catch(eRemW) {} }
        try {
          if (_weeklyPulled) syncWeeklyPush();
          else _weeklyPushQueued = true;
        } catch(e3) {}
      }
      _dispWeekCache = null;
    } else {
      try { pruneWeeklyOlderThan(WEEKLY_DAYS); } catch(e4) {}
    }

    /* Every store midnight starts a completely empty Today report. */
    /* v23.9.256 (C3/R6): the old tail wiped Today with unverified direct
       writes — a failed GM write could resurrect yesterday as Today (and
       double-count it in Weekly). The wipe now goes through the verified
       saveHistory (blob + date key, both mirrors verified, rollback on
       failure — and it stamps DATE_KEY = today itself, so the direct
       date writes below are gone). On failure Today is left intact:
       retry once, and if it still fails return false so the next call
       retries instead of wiping blind. The remote-history clear is
       display-only and only runs after the verified wipe. */
    var _wipeOk = false;
    try { _wipeOk = saveHistory({}, true); } catch(eWipe) { _wipeOk = false; }
    if (!_wipeOk) {
      try { _wipeOk = saveHistory({}, true); } catch(eWipe2) { _wipeOk = false; }
    }
    if (!_wipeOk) return false;
    /* Restore the pre-v256 end state: the old tail removed the LS key
       (GM kept '{}'). The verified save above leaves '{}' in LS; removing
       it again keeps every reader's view identical, and if the remove
       itself fails LS still holds the verified empty blob — still empty. */
    try { localStorage.removeItem(STORAGE_KEY); } catch(eWipeLs) {}
    try {
      localStorage.removeItem(REMOTE_HISTORY_KEY);
      localStorage.setItem(REMOTE_HISTORY_DATE_KEY, currentDay);
    } catch(e6) {}
    try { if (saveRemoteHistory({}, currentDay) === false) { try { console.warn('[COMO] remote history wipe failed verification'); } catch(eRemH) {} } } catch(eRemH2) {}

    _dispHistCache = null;
    _dispWeekCache = null;

    if (_cbtCompletionMemo) _cbtCompletionMemo.clear();
    cbtScheduleReportRefresh();

    /* Publish an empty current-day slice immediately. */
    try { if (_histPulled) syncHistoryPush(); else _histPushQueued = true; } catch(e7) {}
    try { syncWeeklyPush(); } catch(e8) {}

    if (document.getElementById('cbt-hist-tbody')) {
      try { renderHistory(); } catch(e9) {}
    }
    if (document.getElementById('cbt-weekly-tbody')) {
      try { renderWeekly(); } catch(e10) {}
    }

    /* Pull current period data after clearing. Date/week metadata filters out
       stale data from computers still holding yesterday/last week's slices. */
    try { syncHistoryPull(); } catch(e11) {}
    try { syncWeeklyPull(); } catch(e12) {}
    return true;
  }

  function cbtScheduleTodayBoundary() {
    if (_todayBoundaryTimer) {
      try { clearTimeout(_todayBoundaryTimer); } catch(e0) {}
      _todayBoundaryTimer = null;
    }

    /* Wake near store midnight. Cap a single sleep at 6h so DST/timezone
       changes cannot leave the reset timer off by an hour. Four very cheap
       wakeups per day are far lighter than a permanent polling loop. */
    var p = cbtStoreClockParts();
    var seconds = (24 * 3600) - (p.hour * 3600 + p.minute * 60 + p.second);
    if (seconds <= 0) seconds = 1;
    var delay = Math.min(seconds * 1000 + 50, 6 * 3600 * 1000);

    _todayBoundaryTimer = setTimeout(function() {
      _todayBoundaryTimer = null;
      try { cbtResetTodayForNewDay(); } catch(e1) {}
      cbtScheduleTodayBoundary();
    }, delay);
  }

  function cbtStartTodayBoundaryClock() {
    try { cbtResetTodayForNewDay(); } catch(e0) {}
    cbtScheduleTodayBoundary();

    /* If the browser slept through midnight, reset immediately when the tab
       becomes visible/focused again. */
    document.addEventListener('visibilitychange', function() {
      if (document.hidden) return;
      try { cbtResetTodayForNewDay(); } catch(e1) {}
      cbtScheduleTodayBoundary();
    });
    window.addEventListener('focus', function() {
      try { cbtResetTodayForNewDay(); } catch(e2) {}
      cbtScheduleTodayBoundary();
    });
  }

  function loadHistory() {
    if (_cbtDataBatchDepth && _cbtBatchHistory) return _cbtBatchHistory;
    try {
      if (cbtResetTodayForNewDay()) return {};
      // Merge GM storage + localStorage so neither source beats the other
      var result = {};
      try { var gm = gmGet(STORAGE_KEY, null); if (gm) result = (typeof gm === 'string') ? JSON.parse(gm) : gm; } catch(e) {}
      try {
        var localRaw = localStorage.getItem(STORAGE_KEY) || '{}';
        var ls = localRaw === gm ? {} : JSON.parse(localRaw);
        for (var a in ls) {
          if (!result[a]) result[a] = ls[a];
          else result[a] = cbtMergePerformance(result[a],ls[a],true);
        }
      } catch(e) {}
      // Scrub any entries corrupted by old double-count bug
      var clean=sanitizeHistory(result);
      if (_cbtDataBatchDepth) _cbtBatchHistory=clean;
      return clean;
    } catch(e) { return {}; }
  }

  function saveHistory(h, skipPush) {
    /* v23.9.224: typeof-guarded so extracted-slice test harnesses that
       stub save* functions without this helper still run. In the live
       script the helper is always defined (function declaration). */
    if (typeof cbtBumpHistoryDataVersion === 'function') cbtBumpHistoryDataVersion();
    cbtProfileChanged();
    // saveHistory only ever saves THIS device's own recorded batches
    _dispHistCache = null;
    _dispWeekCache = null; /* Weekly includes Today live */
    if (_cbtDataBatchDepth) { _cbtBatchHistory=h;_cbtBatchHistoryDirty=true;return true; }
    var json = JSON.stringify(h);
    /* v23.9.243: same mirror verify + rollback as saveWeekly (see above). */
    var _hOldGm = null, _hOldLs = null, _hHadOldGm = false, _hHadOldLs = false;
    try { _hOldGm = gmGet(STORAGE_KEY, null); _hHadOldGm = (_hOldGm != null); } catch(eHOldG) {}
    try { _hOldLs = localStorage.getItem(STORAGE_KEY); _hHadOldLs = (_hOldLs != null); } catch(eHOldL) {}
    /* v23.9.253: DATE_KEY is NOT written here any more (see below) —
       the blob mirrors are verified first, and the date key only moves
       once the blob is known good. Writing it first meant a failed blob
       verify rolled the blob back to yesterday while DATE_KEY still
       said today, so yesterday's carts could be shown as Today and
       never rolled into Weekly. The old date key is snapshotted here so
       the rollback below can restore it. */
    var _hOldDateGm = null, _hOldDateLs = null, _hHadOldDateGm = false, _hHadOldDateLs = false;
    try { _hOldDateGm = gmGet(DATE_KEY, null); _hHadOldDateGm = (_hOldDateGm != null); } catch(eHDOG) {}
    try { _hOldDateLs = localStorage.getItem(DATE_KEY); _hHadOldDateLs = (_hOldDateLs != null); } catch(eHDOL) {}
    try { localStorage.setItem(STORAGE_KEY, json); } catch(eHS) {}
    gmSet(STORAGE_KEY, json);
    var _hLsOk = false, _hGmOk = false;
    try { _hLsOk = (localStorage.getItem(STORAGE_KEY) === json); } catch(eHV) {}
    try { _hGmOk = (gmGet(STORAGE_KEY, null) === json); } catch(eHV2) {}
    /* v23.9.253: hoisted out of the failure branch so the DATE_KEY
       rollback below (which runs on the success path) can reuse it. */
    var _hRb = _hHadOldGm ? _hOldGm : (_hHadOldLs ? _hOldLs : null);
    if (!(_hLsOk && _hGmOk)) {
      if (_hRb != null) {
        try { gmSet(STORAGE_KEY, _hRb); } catch(eHRB) {}
        try { localStorage.setItem(STORAGE_KEY, _hRb); } catch(eHRB2) {}
      } else {
        /* v23.9.256 (C5/R1): without a GM_deleteValue grant a failed save
           left the GM mirror holding the NEW blob while localStorage was
           empty — the next load resurrected the new data. Delete the GM
           key too when there was no old value (guarded: an old
           Tampermonkey without the grant falls back to the old
           behaviour). */
        try { if (typeof GM_deleteValue === 'function') GM_deleteValue(STORAGE_KEY); } catch(eHRB4) {}
        try { localStorage.removeItem(STORAGE_KEY); } catch(eHRB3) {}
      }
      return false;
    }
    /* v23.9.253: the date key moves only now, after the blob mirrors
       verified, and it is verified too — both mirrors must carry today.
       On any failure the blob is rolled back AND the old date key is
       restored (or the LS key removed if there was none), so the blob
       and its date can never disagree again. */
    var _today = todayStr();
    var _hDateGmOk = false, _hDateLsOk = false;
    try { localStorage.setItem(DATE_KEY, _today); } catch(eHDS) {}
    try { gmSet(DATE_KEY, _today); } catch(eHDG) {}
    try { _hDateLsOk = (localStorage.getItem(DATE_KEY) === _today); } catch(eHDV) {}
    try { _hDateGmOk = (gmGet(DATE_KEY, null) === _today); } catch(eHDV2) {}
    if (!(_hDateLsOk && _hDateGmOk)) {
      if (_hRb != null) {
        try { gmSet(STORAGE_KEY, _hRb); } catch(eHDRB) {}
        try { localStorage.setItem(STORAGE_KEY, _hRb); } catch(eHDRB2) {}
      } else {
        try { if (typeof GM_deleteValue === 'function') GM_deleteValue(STORAGE_KEY); } catch(eHDRB3b) {}
        try { localStorage.removeItem(STORAGE_KEY); } catch(eHDRB3) {}
      }
      try { if (_hHadOldDateLs) localStorage.setItem(DATE_KEY, _hOldDateLs); else localStorage.removeItem(DATE_KEY); } catch(eHDRB4) {}
      try { if (_hHadOldDateGm) gmSet(DATE_KEY, _hOldDateGm); else if (typeof GM_deleteValue === 'function') GM_deleteValue(DATE_KEY); } catch(eHDRB5) {}
      return false;
    }
    if (!skipPush) { setTimeout(function(){ if (typeof syncHistoryPush === 'function') syncHistoryPush(); }, 0); }
    return true;
  }
  // Remote history cache — other devices' data summed on pull, NEVER pushed
  function loadRemoteHistory() {
    /* A remote Today cache from yesterday must NEVER bleed into a new day. */
    var cacheDate = null;
    try { cacheDate = gmGet(REMOTE_HISTORY_DATE_KEY, null); } catch(e0) {}
    if (!cacheDate) {
      try { cacheDate = localStorage.getItem(REMOTE_HISTORY_DATE_KEY); } catch(e1) {}
    }
    if (cacheDate !== todayStr()) return {};

    try { var gm = gmGet(REMOTE_HISTORY_KEY, null); if (gm) return (typeof gm === 'string') ? JSON.parse(gm) : gm; } catch(e2) {}
    try { return JSON.parse(localStorage.getItem(REMOTE_HISTORY_KEY) || '{}'); } catch(e3) { return {}; }
  }
  function saveRemoteHistory(h, dateKey) {
    /* v23.9.224: typeof-guarded so extracted-slice test harnesses that
       stub save* functions without this helper still run. In the live
       script the helper is always defined (function declaration). */
    if (typeof cbtBumpHistoryDataVersion === 'function') cbtBumpHistoryDataVersion();
    cbtProfileChanged();
    _dispHistCache = null;
    _dispWeekCache = null; /* Weekly includes Today live */
    var json = JSON.stringify(h || {});
    var dk = dateKey || todayStr();
    gmSet(REMOTE_HISTORY_KEY, json);
    gmSet(REMOTE_HISTORY_DATE_KEY, dk);
    try {
      localStorage.setItem(REMOTE_HISTORY_KEY, json);
      localStorage.setItem(REMOTE_HISTORY_DATE_KEY, dk);
    } catch(e) {}
    /* v23.9.256 (C3): verify read-back and report success, like the other
       save functions (remote is display-only, so callers warn rather
       than block on a failure). GM is required only when the GM API
       exists. */
    var _rhLsOk = false, _rhGmOk = false;
    try { _rhLsOk = (localStorage.getItem(REMOTE_HISTORY_KEY) === json) && (localStorage.getItem(REMOTE_HISTORY_DATE_KEY) === dk); } catch(eRV) {}
    try { _rhGmOk = (gmGet(REMOTE_HISTORY_KEY, null) === json) && (gmGet(REMOTE_HISTORY_DATE_KEY, null) === dk); } catch(eRV2) {}
    return _rhLsOk && ((typeof GM_setValue !== 'function') || _rhGmOk);
    // Never push — display-only
  }
  // Merge own + remote for display only
  function getDisplayHistory() {
    var _now = Date.now();
    /* v23.9.256 (L4): 1.5 s -> 10 s, the verified-report TTL — a tab
       switch within the window reuses the display cache instead of
       rebuilding it. Saves still invalidate immediately. */
    if (_dispHistCache && (_now - _dispHistTime) < 10000) return _dispHistCache;
    var own    = loadHistory();
    var remote = sanitizeHistory(loadRemoteHistory());
    var out = {};
    function addSlice(slice) {
      Object.keys(slice).forEach(function(key){ out[key]=cbtMergePerformance(out[key],slice[key],false); });
    }
    addSlice(own);
    addSlice(remote);
    // Recompute avgRate
    for (var a2 in out) {
      out[a2].avgRate = out[a2].totalSec > 0 ? out[a2].totalPkgs / (out[a2].totalSec / 60) : 0;
    }
    out=cbtReconcileEventOwners(out);
    _dispHistCache = out; _dispHistTime = _now;
    return out;
  }

  /* ══════════════════════════════════════
     HALL OF FAME

     All recorded all-time peak rates. Two kinds of data, stored differently for
     good reason:

       peaks  -> ONE shared record per associate at /como_hof_v2/peaks/{login}.
                 A device only writes when its value is strictly higher than
                 what the server currently holds, so a saved best can only
                 ever ratchet upward — a stale device can never lower it.

       totals -> per-device slices at /como_hof_v2/totals/devices/{deviceId},
                 summed for display. Same architecture as Today and Weekly:
                 each machine owns its own slice, so nobody overwrites or
                 double-counts anyone else's history.

     Firebase is the source of truth so every computer and browser shows the
     same records; GM storage is only a cache for instant paint and for
     riding out a brief outage. Rank is never stored — it is derived from
     the peak values at render time, so someone else beating a record moves
     positions without touching anyone's saved number.
  ══════════════════════════════════════ */
  var HOF_MIN_PKGS = 20;      /* a record needs a real batch behind it */
  var HOF_MIN_SEC  = 120;
  var HOF_MAX_RATE = CBT_MAX_VALID_RATE; /* shared trusted-rate ceiling */
  var HOF_TOP      = 30; /* v23.9.226: TOP 30 ONLY, per the user's instruction — render at most 30 rows in any state; search still searches the full ranked board but shows at most 30 matches. Was Infinity — every Fastest click rendered every associate. */

  /* v23.9.84 TRUSTED FASTEST RESET
     --------------------------------
     Legacy Fastest records were calculated before the full-span timing fix.
     They cannot be safely repaired because each historical record did not
     retain enough raw timing evidence. Rather than guessing, Fastest starts a
     clean generation here. Old Firebase/local records are left untouched but
     are no longer read by this version.

     Every updated computer now shares /como_hof_v2. */
  var HOF_SCHEMA          = 2;
  /* User-requested Fastest reset: a fresh persistent generation prevents
     older devices from restoring pre-reset records during sync. */
  var HOF_FIREBASE_ROOT   = '/como_hof_v2_reset_v239117';
  var HOF_PEAKS_KEY       = 'cbt_hof_v2_reset_v239117_peaks';
  var HOF_LATEST_KEY      = 'cbt_hof_v2_reset_v239117_latest';
  var HOF_OWN_KEY         = 'cbt_hof_v2_reset_v239117_own_totals';
  var HOF_REMOTE_KEY      = 'cbt_hof_v2_reset_v239117_remote_totals';

  function hofUrl(path)      { return FIREBASE_URL + path + '.json'; }
  function hofRootPath(path) {
    path = String(path || '');
    if (path && path.charAt(0) !== '/') path = '/' + path;
    return HOF_FIREBASE_ROOT + path;
  }
  function hofKey(assoc) {
    /* Firebase keys may not contain . $ # [ ] / */
    return String(assoc || '').trim().toLowerCase().replace(/[.$#\[\]\/]/g, '_');
  }

  function hofLoadJson(key) {
    try { var gm = gmGet(key, null); if (gm) return (typeof gm === 'string') ? JSON.parse(gm) : gm; } catch(e) {}
    try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch(e) { return {}; }
  }
  function hofSaveJson(key, obj) {
    /* v23.9.256 (C4): verify read-back and report success — the HOF flush
       only drops its queue after a verified save (see cbtFlushHofBatches).
       (L7): the blob hash is stored here, at save time, so cbtHofRows can
       reuse it instead of re-hashing four blobs on every read. GM is
       required only when the GM API exists; without it, the localStorage
       mirror alone verifies. */
    var json = JSON.stringify(obj || {});
    if (gmGet(key,null)!==json) gmSet(key, json);
    try { if(localStorage.getItem(key)!==json)localStorage.setItem(key, json); } catch(e) {}
    var _hofLsOk = false, _hofGmOk = false;
    try { _hofLsOk = (localStorage.getItem(key) === json); } catch(eHV) {}
    try { _hofGmOk = (gmGet(key, null) === json); } catch(eHV2) {}
    var _hofGmAvail = (typeof GM_setValue === 'function');
    var _hofOk = _hofLsOk && (!_hofGmAvail || _hofGmOk);
    if (_hofOk) {
      /* The stored key is the blob part only (queue suffix stripped) —
         cbtHofStoredRawKey appends the live queue length at read time. */
      try { if (typeof cbtHofRawKey === 'function') _cbtHofStoredRawKey = cbtHofRawKey().replace(/\|q\d+$/, ''); } catch(eHK) {}
    }
    return _hofOk;
  }
  function hofLoadPeaks()        { return hofLoadJson(HOF_PEAKS_KEY) || {}; }
  function hofSavePeaks(p)       { try { cbtInvalidateHofRows(); } catch(e) {} return hofSaveJson(HOF_PEAKS_KEY, p); }
  function hofLoadLatest()       { return hofLoadJson(HOF_LATEST_KEY) || {}; }
  function hofSaveLatest(p)      { try { cbtInvalidateHofRows(); } catch(e) {} return hofSaveJson(HOF_LATEST_KEY, p); }
  function hofLoadOwnTotals()    {
    if (_cbtDataBatchDepth && _cbtBatchHof) return _cbtBatchHof;
    var totals=cbtNormalizeHofTotals(hofLoadJson(HOF_OWN_KEY) || {});
    if (_cbtDataBatchDepth) _cbtBatchHof=totals;
    return totals;
  }
  function hofSaveOwnTotals(t)   {
    try { cbtInvalidateHofRows(); } catch(e) {}
    if (_cbtDataBatchDepth) { _cbtBatchHof=t;_cbtBatchHofDirty=true;return true; }
    return hofSaveJson(HOF_OWN_KEY, cbtNormalizeHofTotals(t));
  }
  function hofLoadRemoteTotals() { return cbtNormalizeHofTotals(hofLoadJson(HOF_REMOTE_KEY) || {}); }
  function hofSaveRemoteTotals(t){ try { cbtInvalidateHofRows(); } catch(e) {} return hofSaveJson(HOF_REMOTE_KEY, cbtNormalizeHofTotals(t)); }

  /* Latest is different from Peak: it ALWAYS follows the newest completed
     batch, even if that rate is lower than the associate's personal best. */
  function hofMergeLatest(key, rec, batch) {
    if (!key || !rec) return false;
    var rate = Number(rec.rate), at = Number(rec.at) || 0;
    if (Number(rec.schema) !== HOF_SCHEMA) return false;
    if (!(Number(rec.pkgs) > 0) || Number(rec.elapsedSec) < 30) return false;
    if (!(rate > 0) || !isFinite(rate) || rate > CBT_MAX_VALID_RATE) return false;

    var latest = batch || hofLoadLatest();
    var cur = latest[key];
    var curAt = cur ? (Number(cur.at) || 0) : -1;

    if (cur && curAt > at) return false;
    if (cur && curAt === at && Number(cur.rate) === rate && (cur.assoc || '') === (rec.assoc || '')) return false;

    latest[key] = {
      assoc: rec.assoc || (cur && cur.assoc) || key,
      rate: rate,
      at: at,
      pkgs: Number(rec.pkgs) || 0,
      elapsedSec: Number(rec.elapsedSec) || 0,
      schema: Number(rec.schema) || HOF_SCHEMA,
      calc: rec.calc || 'packagesBatched/fullBatchingSpan'
    };
    try { cbtInvalidateHofRows(); } catch(e) {}
    if (!batch) hofSaveLatest(latest);
    return true;
  }

  /* v23.9.226 — Fastest burst: completed batches arrive in bursts, and
     every one re-rendered Fastest synchronously (twice per batch: once
     from hofPushLatest, once from hofRecordBatch, plus the report refresh).
     While on Fastest, coalesce those into at most one render per second;
     the render is re-checked at fire time, so if he has left Fastest by
     then, nothing renders at all. The tab-click render stays immediate
     (renderActiveSearchTab, via cbtScheduleTabRender). */
  var _cbtHofRenderTimer = null;
  function cbtScheduleHofRender() {
    if (_cbtHofRenderTimer) return;
    _cbtHofRenderTimer = setTimeout(function(){
      _cbtHofRenderTimer = null;
      if (activeTab !== 'hof' || document.hidden || cbtIsPanelCollapsed()) return; /* v23.9.227: a render scheduled before the collapse must not fire after it */
      try { renderHallOfFame(); } catch(e) {}
    }, 1000);
  }

  function hofPushLatest(key, assoc, rate, ts, pkgs, elapsedSec) {
    rate = Number(rate);
    ts = Number(ts) || Date.now();
    pkgs = Number(pkgs) || 0;
    elapsedSec = Number(elapsedSec) || 0;
    if (!key || !(rate > 0) || !isFinite(rate) || rate > CBT_MAX_VALID_RATE) return;
    if (!(elapsedSec >= 30) || !(pkgs > 0)) return;

    var rec = {
      assoc: assoc || key,
      rate: rate,
      at: ts,
      pkgs: pkgs,
      elapsedSec: elapsedSec,
      schema: HOF_SCHEMA,
      calc: 'packagesBatched/fullBatchingSpan'
    };
    hofMergeLatest(key, rec);

    if (!syncEnabled()) {
      cbtScheduleHofRender();
      return;
    }

    /* Read-before-write prevents an older/slower computer from overwriting a
       newer latest rate that another computer already published. */
    try {
      cbtGmRequest({
        method: 'GET', url: hofUrl(hofRootPath('/latest/' + key)),
        headers: { 'Content-Type': 'application/json' },
        onload: function(res) {
          var remote = null;
          try {
            if (res.status >= 200 && res.status < 300 && res.responseText && res.responseText !== 'null') {
              remote = JSON.parse(res.responseText);
            }
          } catch(e) {}

          if (remote && (Number(remote.at) || 0) > ts) {
            hofMergeLatest(key, remote);
            cbtScheduleHofRender();
            return;
          }

          cbtGmRequest({
            method: 'PUT', url: hofUrl(hofRootPath('/latest/' + key)),
            headers: { 'Content-Type': 'application/json' },
            data: JSON.stringify(rec),
            onload: function() {
              hofMergeLatest(key, rec);
              cbtScheduleHofRender();
            },
            onerror: function() {
              cbtScheduleHofRender();
            }
          });
        },
        onerror: function() {
          cbtScheduleHofRender();
        }
      });
    } catch(e) {}
  }

  /* Local cache only ever moves a peak upward. */
  function hofMergePeak(key, rec, batch) {
    if (!key || !rec || typeof rec.rate !== 'number' || !(rec.rate > 0)) return false;
    if (Number(rec.schema) !== HOF_SCHEMA) return false;
    if (Number(rec.rate) > HOF_MAX_RATE) return false;
    if (Number(rec.pkgs) < HOF_MIN_PKGS || Number(rec.elapsedSec) < HOF_MIN_SEC) return false;
    var peaks = batch || hofLoadPeaks();
    var cur = peaks[key];
    if (cur && typeof cur.rate === 'number' && cur.rate >= rec.rate) return false;
    peaks[key] = {
      assoc: rec.assoc || (cur && cur.assoc) || key,
      rate: rec.rate,
      at: rec.at || null,
      pkgs: Number(rec.pkgs) || 0,
      elapsedSec: Number(rec.elapsedSec) || 0,
      schema: Number(rec.schema) || HOF_SCHEMA,
      calc: rec.calc || 'packagesBatched/fullBatchingSpan'
    };
    try { cbtInvalidateHofRows(); } catch(e) {}
    if (!batch) hofSavePeaks(peaks);
    return true;
  }

  /* Read the server value, then write ONLY if ours is strictly higher. */
  function hofPushPeak(key, assoc, rate, ts, pkgs, elapsedSec) {
    rate = Number(rate);
    pkgs = Number(pkgs) || 0;
    elapsedSec = Number(elapsedSec) || 0;
    if (!(rate > 0) || !isFinite(rate) || rate > HOF_MAX_RATE) return;
    if (pkgs < HOF_MIN_PKGS || elapsedSec < HOF_MIN_SEC) return;
    if (!syncEnabled()) return;
    try {
      cbtGmRequest({
        method: 'GET', url: hofUrl(hofRootPath('/peaks/' + key)),
        headers: { 'Content-Type': 'application/json' },
        onload: function(res){
          var remote = null;
          try {
            if (res.status >= 200 && res.status < 300 && res.responseText && res.responseText !== 'null') {
              remote = JSON.parse(res.responseText);
            }
          } catch(e) {}
          if (remote && typeof remote.rate === 'number' && remote.rate >= rate) {
            hofMergePeak(key, remote);      /* server already holds a better one */
            cbtScheduleHofRender();
            return;
          }
          var rec = {
            assoc: assoc,
            rate: rate,
            at: ts,
            pkgs: pkgs,
            elapsedSec: elapsedSec,
            schema: HOF_SCHEMA,
            calc: 'packagesBatched/fullBatchingSpan'
          };
          cbtGmRequest({
            method: 'PUT', url: hofUrl(hofRootPath('/peaks/' + key)),
            headers: { 'Content-Type': 'application/json' },
            data: JSON.stringify(rec),
            onload: function(){
              hofMergePeak(key, rec);
              cbtScheduleHofRender();
            },
            onerror: function(){ hofMergePeak(key, rec); }   /* keep it locally, retry next record */
          });
        },
        onerror: function(){
          hofMergePeak(key, {
            assoc: assoc, rate: rate, at: ts,
            pkgs: pkgs, elapsedSec: elapsedSec,
            schema: HOF_SCHEMA,
            calc: 'packagesBatched/fullBatchingSpan'
          });
        }
      });
    } catch(e) {}
  }

  var _hofTotalsTimer = null;
  function hofPushTotals() {
    if (!syncEnabled()) return;
    if (_hofTotalsTimer) return;
    _hofTotalsTimer = setTimeout(function(){
      _hofTotalsTimer = null;
      try {
        var devId = MY_DEVICE_ID || getDeviceId();
        cbtGmRequest({
          method: 'PUT', url: hofUrl(hofRootPath('/totals/devices/' + devId)),
          headers: { 'Content-Type': 'application/json' },
          data: JSON.stringify(hofLoadOwnTotals()),
          onload: function(){}, onerror: function(){}
        });
      } catch(e) {}
    }, 2500);
  }

  var _hofPullInFlight = false;
  function hofPull(cb) {
    if (!syncEnabled()) { if (cb) cb(); return; }
    if (_hofPullInFlight) { if (cb) cb(); return; }
    _hofPullInFlight = true;
    try {
      cbtGmRequest({
        method: 'GET', url: hofUrl(HOF_FIREBASE_ROOT),
        headers: { 'Content-Type': 'application/json' },
        onload: function(res){
          try {
            if (res.status >= 200 && res.status < 300 && res.responseText && res.responseText !== 'null') {
              if (cbtRemoteReadUnchanged('hof',res.responseText)) {
                _hofPullInFlight=false; if(cb)cb(); return;
              }
              var data = JSON.parse(res.responseText) || {};
              // Parse local stores once, merge all records, then persist once.
              // Previously each record parsed and potentially rewrote the entire blob.
              var peaks = data.peaks || {}, localPeaks = hofLoadPeaks(), peaksChanged = false;
              for (var k in peaks) { if (hofMergePeak(k, peaks[k], localPeaks)) peaksChanged = true; }
              if (peaksChanged) hofSavePeaks(localPeaks);

              var latest = data.latest || {}, localLatest = hofLoadLatest(), latestChanged = false;
              for (var lk in latest) { if (hofMergeLatest(lk, latest[lk], localLatest)) latestChanged = true; }
              if (latestChanged) hofSaveLatest(localLatest);

              /* remote totals = every device except this one */
              var devId = MY_DEVICE_ID || getDeviceId();
              var devices = (data.totals && data.totals.devices) || {};
              var remote = {};
              for (var d in devices) {
                if (d === devId) continue;
                var slice = devices[d] || {};
                for (var a in slice) {
                  var r = slice[a] || {};
                  var normalized=hofKey(r.assoc || a); if (!normalized) continue;
                  remote[normalized]=cbtMergeHofTotals(remote[normalized],r,false);
                }
              }
              hofSaveRemoteTotals(remote);
              cbtScheduleHofRender();
              cbtRememberRemoteRead('hof',res.responseText);
            }
          } catch(e) {}
          _hofPullInFlight = false;
          if (cb) cb();
        },
        onerror: function(){ _hofPullInFlight = false; if (cb) cb(); }
      });
    } catch(e) { _hofPullInFlight = false; if (cb) cb(); }
  }

  /* Called for every completed batch. Totals always advance; the peak only
     moves when the batch is substantial enough to be a real record. */
  function cbtNormalizeHofTotals(totals) {
    var clean={};
    Object.keys(totals || {}).forEach(function(key){
      var row=totals[key], normalized=hofKey(row && row.assoc || key);
      if (normalized) clean[normalized]=cbtMergeHofTotals(clean[normalized],row,true);
    });
    cbtReconcileEventOwners(clean);
    Object.keys(clean).forEach(function(key){ clean[key].pkgs=clean[key].totalPkgs; });
    return clean;
  }
  function cbtMergeHofTotals(target,source,aliases) {
    function adapt(row) {
      row=Object.assign({},row || {});
      row.totalPkgs=cbtNonnegative(row.pkgs == null ? row.totalPkgs : row.pkgs);
      return row;
    }
    var result=cbtMergePerformance(adapt(target),adapt(source),!!aliases);
    result.pkgs=result.totalPkgs;
    return result;
  }
  /* v23.9.226 — Fastest burst, part 2: every completed batch used to do a
     full HOF load + save cycle of its own (hofLoadLatest + hofSaveLatest
     parse/stringify the whole latest blob per cart, hofLoadPeaks parses the
     whole peaks blob per cart for a check that can never fire while sync
     is off, and hofLoadOwnTotals/hofSaveOwnTotals re-normalize the whole
     totals blob). During a busy shift carts complete in bursts — a single
     4s snapshot can surface several at once — so that per-cart work
     stacked into the freeze that kept going after he left Fastest and
     then stopped when the burst ended. Completions are now queued and
     flushed once per burst: one load, one merge pass, one save. The
     history record itself is still written synchronously by
     recordCompletedBatch; only the derived HOF totals/latest are deferred
     (at most ~2s, via cbtIdle's timeout), and any Fastest render flushes
     the queue first (see cbtHofRows), so the board is never stale. */
  var _cbtHofPendingBatches = [];
  var _cbtHofFlushScheduled = false;
  var _hofPageHideFlushBound = false; /* v23.9.243: pagehide flush registered once (see hofRecordBatch) */
  function cbtScheduleHofFlush() {
    /* v23.9.243: flush even while collapsed. The old early return meant
       batches queued while the panel was collapsed sat in memory until it
       was expanded — if the tab closed first, the Fastest data was lost.
       The flush is pure storage work on an idle callback (no DOM), so
       there is no reason to skip it while collapsed. */
    if (_cbtHofFlushScheduled) return;
    _cbtHofFlushScheduled = true;
    cbtIdle(function(){ _cbtHofFlushScheduled = false; try { cbtFlushHofBatches(); } catch(e) {} }, 2000);
  }
  function cbtFlushHofBatches() {
    if (!_cbtHofPendingBatches.length) return;
    var queued = _cbtHofPendingBatches;
    _cbtHofPendingBatches = [];
    var own = hofLoadOwnTotals();
    var latest = hofLoadLatest();
    var latestChanged = false;
    var peaks = null; /* loaded lazily, only when sync is on */
    queued.forEach(function(q){
      var key = q.key;
      if (q.completion && q.completion.id) {
        var previous = own[key] && own[key]._cbtEvents && own[key]._cbtEvents[q.completion.id];
        var completedEvent = {pkgs:Number(q.pkgs),sec:Number(q.elapsedSec),at:Number(q.completion.at),revision:Number(q.completion.revision)};
        if (previous && cbtCompareCompletion(completedEvent,previous) <= 0) return;
        var addition = {assoc:q.assoc,_cbtEvents:{},_cbtLegacy:{}};
        addition._cbtEvents[q.completion.id] = completedEvent;
        own[key] = cbtMergeHofTotals(own[key],addition,false);
      } else {
        var legacy = own[key] ? cbtPerformanceLegacy(Object.assign({},own[key],{totalPkgs:own[key].pkgs})) : {};
        legacy.runs = cbtNonnegative(legacy.runs)+1; legacy.totalPkgs = cbtNonnegative(legacy.totalPkgs)+cbtNonnegative(q.pkgs);
        own[key] = cbtMergeHofTotals(Object.assign({},own[key],{_cbtLegacy:legacy}),{assoc:q.assoc,_cbtLegacy:{}},false);
      }
      var latestTs = q.completion && Number(q.completion.at) || Date.now();
      if (Number(q.rate) > 0 && isFinite(Number(q.rate)) && Number(q.rate) <= CBT_MAX_VALID_RATE) {
        if (syncEnabled()) {
          hofPushLatest(key, q.assoc, Number(q.rate), latestTs, q.pkgs, q.elapsedSec);
        } else {
          /* Sync is off: merge locally once for the whole burst instead of
             a full latest-blob parse + save per cart (what hofPushLatest
             did). The sync-on path above keeps its read-before-write. */
          var rec = {assoc:q.assoc || key, rate:Number(q.rate), at:latestTs, pkgs:Number(q.pkgs)||0, elapsedSec:Number(q.elapsedSec)||0, schema:HOF_SCHEMA, calc:'packagesBatched/fullBatchingSpan'};
          if (hofMergeLatest(key, rec, latest)) latestChanged = true;
        }
      }
      if (!syncEnabled()) { /* v23.9.243: peaks are local data too — sync only gates the Firebase PUT. Merge the peak locally (hofMergePeak enforces the same qualification: rate/pkgs/sec/schema) so a new personal best is ranked even while sync is off. Previously no new peak was ever recorded. */
        try { hofMergePeak(key, {assoc:q.assoc, rate:Number(q.rate), at:latestTs, pkgs:Number(q.pkgs)||0, elapsedSec:Number(q.elapsedSec)||0, schema:HOF_SCHEMA, calc:'packagesBatched/fullBatchingSpan'}); } catch(ePeakLocal) {}
        return; }
      if ((q.pkgs||0) < HOF_MIN_PKGS) return;
      if ((q.elapsedSec||0) < HOF_MIN_SEC) return;
      if (!(q.rate > 0) || q.rate > HOF_MAX_RATE) return;
      if (!peaks) peaks = hofLoadPeaks();
      var cur = peaks[key];
      if (cur && typeof cur.rate === 'number' && cur.rate >= q.rate) return;
      hofPushPeak(key, q.assoc, q.rate, latestTs, q.pkgs, q.elapsedSec);
    });
    /* v23.9.256 (C4): the queue used to be dropped at the top of this
       function, BEFORE these saves — a storage failure lost the batch's
       Fastest totals/peaks/latest for good. Only the verified saves
       below may consume the batch; on failure it goes back on the queue
       for the next flush (the Firebase push and the render are skipped
       too, so a failed local save cannot diverge from the server). The
       peak merges inside the loop above are idempotent (hofMergePeak
       only ever moves upward, and the own-totals merge dedupes by
       completion id), so a re-queued batch re-merges instead of
       double-counting. */
    var _flushOwnOk = hofSaveOwnTotals(own);
    var _flushLatestOk = !latestChanged || hofSaveLatest(latest);
    /* Only an explicit false is a failure: a deferred save (the batch
       path) or a caller that reports nothing must not be treated as a
       lost write — that would re-queue a batch that is already saved and
       skip the push + render for data that is fine. */
    if (_flushOwnOk === false || _flushLatestOk === false) {
      _cbtHofPendingBatches = queued.concat(_cbtHofPendingBatches);
      return;
    }
    hofPushTotals();
    cbtScheduleHofRender();
  }
  function hofRecordBatch(assoc, pkgs, elapsedSec, rate, completion) {
    /* v23.9.253: a batch without a completion id cannot be deduped — the
       flush's no-id fallback unconditionally adds +1 run / +pkgs, so any
       retry of the same batch double-counts it. The only caller
       (recordCompletedBatch) always passes {id, at, revision}. */
    if (!assoc || !completion || !completion.id) return;
    var key = hofKey(assoc);
    if (!key) return;
    /* v23.9.226: enqueue — the flush (above) does one load/merge/save for
       the whole burst instead of one per cart. */
    _cbtHofPendingBatches.push({assoc:assoc, key:key, pkgs:pkgs, elapsedSec:elapsedSec, rate:rate, completion:completion});
    /* v23.9.243: flush queued HOF batches before the page goes away — a
       pagehide without a flush used to lose whatever was still queued. */
    /* v23.9.243 (D11b): typeof-guard — a bare reference throws ReferenceError
       when hofRecordBatch is extracted alone (its flag var is not in scope), which
       broke the carried v226 test; typeof is safe on an undeclared variable. */
    if (typeof _hofPageHideFlushBound === 'undefined' || !_hofPageHideFlushBound) {
      _hofPageHideFlushBound = true;
      try { window.addEventListener('pagehide', function(){ try { cbtFlushHofBatches(); } catch(e) {} }); } catch(e) {}
    }
    cbtScheduleHofFlush();
  }

  function hofWhen(ts) {
    if (!ts) return '\u2014';
    try {
      var d = new Date(ts);
      if (isNaN(d.getTime())) return '\u2014';
      /* short date only, e.g. 08/06/26 */
      return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
    } catch(e) { return '\u2014'; }
  }

  /* v23.9.226 — Fastest tab-switch lag.
     Every render re-loaded and JSON-parsed 4 blobs (peaks, latest, own
     and remote totals), re-merged them, and re-counted every verified
     event per associate — on every Fastest click and on every
     hofRecordBatch / hofPushPeak / hofPushLatest callback. The merged,
     ranked rows are now cached and reused until the underlying HOF data
     changes. */
  var _cbtHofRowsCache = null, _cbtHofRowsCacheKey = '';
  var _cbtHofStoredRawKey = null; /* v23.9.256 (L7): blob hash stored by hofSaveJson, queue suffix stripped */
  function cbtInvalidateHofRows() { _cbtHofRowsCache = null; _cbtHofRowsCacheKey = ''; }
  /* v23.9.256 (L7): the blob hash is computed only on hofSave* (which
     already calls cbtInvalidateHofRows) and stored alongside the cache,
     instead of re-hashing the full blobs on every read. The queue length
     is still appended live — a pending flush must never hide behind a
     matching key. cbtHofRawKey itself is untouched (extract-based tests
     pull it alone), and a cross-tab HOF write clears the stored key via
     the storage handler below. The flush-before-rebuild order is
     unchanged. */
  function cbtHofStoredRawKey() {
    if (typeof _cbtHofStoredRawKey !== 'string' || !_cbtHofStoredRawKey) {
      try { _cbtHofStoredRawKey = cbtHofRawKey().replace(/\|q\d+$/, ''); }
      catch(eSK) { return cbtHofRawKey(); }
    }
    var _q = (typeof _cbtHofPendingBatches !== 'undefined' && _cbtHofPendingBatches) ? _cbtHofPendingBatches.length : 0;
    return _cbtHofStoredRawKey + '|q' + _q;
  }
  function cbtHofRawKey() {
    /* v23.9.253: the old key sampled only 8 evenly-spaced char codes,
       so two same-length blobs differing at an unsampled position
       produced identical keys (and a stale Fastest cache). Hash the FULL
       blob (djb2-style, same `length:sig` format) — the key only affects
       cache invalidation, so a more sensitive key can only cause more
       recomputation, never stale data. The hashing stays inline (no
       separate helper) so extract-based tests that pull cbtHofRawKey
       alone keep working. */
    function _sample(v) {
      if (v == null) return 'null';
      var raw = String(v);
      if (!raw.length) return '0';
      var sig = 5381;
      for (var i = 0; i < raw.length; i++) {
        sig = ((sig << 5) + sig + raw.charCodeAt(i)) >>> 0;
      }
      return raw.length + ':' + sig;
    }
    var key = String(STORE_ID);
    [HOF_PEAKS_KEY, HOF_LATEST_KEY, HOF_OWN_KEY, HOF_REMOTE_KEY].forEach(function(k){
      var g = null, l = null;
      try { g = gmGet(k, null); } catch(e) {}
      try { l = localStorage.getItem(k); } catch(e) {}
      key += '|' + _sample(g) + ':' + _sample(l);
    });
    /* v23.9.243: the queue holds batches not yet in the blobs — include its
       length so a pending flush cannot hide behind a matching key. */
    /* v23.9.243 (D14b): typeof-guard — a bare reference throws ReferenceError
       when cbtHofRawKey is extracted alone (its queue var is not in scope), which
       broke the carried v226 test; typeof is safe on an undeclared variable. */
    key += '|q' + ((typeof _cbtHofPendingBatches !== 'undefined' && _cbtHofPendingBatches) ? _cbtHofPendingBatches.length : 0);
    return key;
  }
  /* Builds the full ranked Fastest rows (peaks/latest/totals merged,
     verified runs/pkgs precomputed per associate) — once per data change,
     not once per render. Rank is stamped from the FULL ordering before
     any search filtering, as before. */
  function cbtHofRows() {
    /* v23.9.243: check the cache BEFORE flushing. The old code flushed the
       queue and rebuilt the merged totals on every call, then only used the
       cache as a last step — every Fastest tab click paid a flush plus four
       blob loads even when nothing had changed. The key includes the queue
       length, so a pending flush cannot hide behind a matching key; on a
       miss the flush runs, the key is recomputed, and the cache is checked
       again before rebuilding (a flush that changed nothing still hits). */
    var key = cbtHofStoredRawKey();
    if (_cbtHofRowsCache && _cbtHofRowsCacheKey === key) return _cbtHofRowsCache;
    try { cbtFlushHofBatches(); } catch(e) {}
    key = cbtHofStoredRawKey();
    if (_cbtHofRowsCache && _cbtHofRowsCacheKey === key) return _cbtHofRowsCache;
    var peaks   = hofLoadPeaks();
    var latest  = hofLoadLatest();
    var own     = hofLoadOwnTotals();
    var remote  = hofLoadRemoteTotals();
    /* Fastest is no longer Peak-only. Keep Peak as the ranking metric, while
       also admitting associates who have a Latest rate but have not yet met
       the Peak qualification threshold. Those rows remain unranked (—). */
    var mergedTotals={};
    Object.keys(own).concat(Object.keys(remote)).forEach(function(key){ if (!mergedTotals[key]) mergedTotals[key]=cbtMergeHofTotals(own[key],remote[key],false); });
    mergedTotals=cbtNormalizeHofTotals(mergedTotals);
    var allKeys = Object.create(null);
    for (var pk in peaks) allKeys[pk] = true;
    for (var lk0 in latest) allKeys[lk0] = true;

    var rows = [];
    for (var k in allKeys) {
      var p = peaks[k] || null;
      var l = latest[k] || null;
      var o = own[k] || {}, r = remote[k] || {}, combined = mergedTotals[k] || cbtMergeHofTotals(o,r,false);
      var peakRate =
        p && Number(p.schema) === HOF_SCHEMA &&
        Number(p.rate) > 0 && Number(p.rate) <= CBT_MAX_VALID_RATE &&
        Number(p.pkgs) >= HOF_MIN_PKGS && Number(p.elapsedSec) >= HOF_MIN_SEC
          ? Number(p.rate) : null;
      var latestRate =
        l && Number(l.schema) === HOF_SCHEMA &&
        Number(l.rate) > 0 && Number(l.rate) <= CBT_MAX_VALID_RATE &&
        Number(l.pkgs) > 0 && Number(l.elapsedSec) >= 30
          ? Number(l.rate) : null;
      /* v23.9.225 (audit F3): the comment above says latest-only associates
         are admitted unranked ("—"), but this guard dropped them. Admit an
         associate with a latest rate even without a qualifying peak; they
         stay unranked (rank null) as the sort/rank code already handles. */
      if (!(peakRate > 0) && !(latestRate > 0)) continue;

      /* v23.9.225 (audit F4): runs/pkgs mixed verified events with
         unverified legacy totals while peak/latest are verified-only. Show
         verified-event runs/pkgs, and keep the legacy part for the tooltip. */
      /* v23.9.242: do NOT walk every verified event here. The
         HOF totals blob holds every verified cart ever
         recorded, so this recount ran over the full history
         on every Fastest rebuild — the freeze on every Fastest
         click. Verified runs/pkgs are the merged totals minus
         the legacy (pre-event) base, both scalars already on
         the row, so this is O(1) per associate. The rows are
         still cached until the HOF data changes (v23.9.226),
         so a tab click reuses them with no re-read at all. */
      var _hofLegacy = cbtPerformanceLegacy(combined || {});
      var _vRuns = Math.max(0, (Number(combined.runs) || 0) - cbtNonnegative(_hofLegacy.runs));
      var _vPkgs = Math.max(0, (Number(combined.totalPkgs) || 0) - cbtNonnegative(_hofLegacy.totalPkgs));
      rows.push({
        key: k,
        assoc: (p && p.assoc) || (l && l.assoc) || o.assoc || r.assoc || k,
        rate: peakRate,
        at: p && p.at ? p.at : null,
        latestRate: latestRate,
        latestAt: l && l.at ? l.at : null,
        runs: _vRuns,
        pkgs: _vPkgs,
        legacyRuns: Math.max(0, (combined.runs || 0) - _vRuns),
        legacyPkgs: Math.max(0, (combined.pkgs || 0) - _vPkgs)
      });
    }

    /* Only qualifying peaks enter the ranked Fastest board. */
    rows.sort(function(a, b){
      var ap = Number(a.rate) > 0, bp = Number(b.rate) > 0;
      if (ap && !bp) return -1;
      if (!ap && bp) return 1;
      if (ap && bp) {
        if (b.rate !== a.rate) return b.rate - a.rate;
        if (b.pkgs !== a.pkgs) return b.pkgs - a.pkgs;
      } else {
        var ad = Number(a.latestAt) || 0, bd = Number(b.latestAt) || 0;
        if (bd !== ad) return bd - ad;
      }
      return a.assoc.toLowerCase().localeCompare(b.assoc.toLowerCase());
    });
    /* Rank is stamped from the FULL ordering before any filtering, so a
       searched associate keeps the position they actually hold on the board
       rather than being renumbered 1, 2, 3 within the results. */
    var peakRank = 0;
    for (var ri = 0; ri < rows.length; ri++) {
      rows[ri].rank = Number(rows[ri].rate) > 0 ? (++peakRank) : null;
    }
    _cbtHofRowsCache = rows;
    _cbtHofRowsCacheKey = key;
    return rows;
  }

  function renderHallOfFame() {
    if (cbtIsPanelCollapsed()) return; /* v23.9.227 */
    var tbody = document.getElementById('cbt-hof-tbody');
    if (!tbody) return;
    var emptyEl = document.getElementById('cbt-hof-empty');
    var noteEl  = document.getElementById('cbt-hof-note');

    /* v23.9.226: merged rows come from the cache — no re-parse, re-merge
       or per-associate event recount on a tab click. */
    var rows = cbtHofRows();
    var hofTerm = (hofSearchTerm || '').toLowerCase().trim();
    var filtered = rows;
    if (hofTerm) {
      /* Search the FULL ranked board, not just the first 100 rendered
         rows; retain full-board ranks. */
      filtered = rows.filter(function(x){
        return (x.assoc || '').toLowerCase().indexOf(hofTerm) !== -1;
      });
      filtered = prioritizeNameMatches(filtered, hofTerm, function(x){ return x.assoc; });
    }
    /* v23.9.226: the search-count badge must reflect the FULL filtered
       list. Only 30 rows are rendered, so a DOM scan would report at
       most 30. */
    _cbtUnifiedSearchCount = filtered.length;
    _cbtUnifiedSearchCountTab = 'hof';
    var shown = filtered.slice(0, HOF_TOP);

    if (!shown.length) {
      setHTML(tbody, '');
      if (emptyEl) {
        emptyEl.style.display = 'block';
        emptyEl.textContent = hofTerm
          ? ('No records match "' + hofSearchTerm + '"')
          : 'No records yet.';
      }
      if (noteEl) noteEl.textContent = '';
      requestUnifiedSearchCount();
      return;
    }
    if (emptyEl) emptyEl.style.display = 'none';
    if (noteEl) noteEl.textContent = filtered.length > shown.length
      ? ('+' + (filtered.length - shown.length) + ' more, refine search')
      : '';

    var html = '';
    for (var i = 0; i < shown.length; i++) {
      var e = shown[i];
      var rk = (typeof e.rank === 'number') ? e.rank : null;   /* null = no peak yet */
      var rankTxt = rk ? rk : '\u2013';
      var rankCls = rk === 1 ? 'gold' : rk === 2 ? 'silver' : rk === 3 ? 'bronze' : '';
      var rowCls  = (rk && rk <= 3) ? (' class="cbt-hof-' + rk + '"') : '';
      html += '<tr' + rowCls + '>' +
        '<td><span class="cbt-cw"><span class="cbt-cw-top">' +
          '<span class="cbt-rank ' + rankCls + '" style="font-size:' + Math.min(16,22 / (String(rankTxt).length * .64)).toFixed(2) + 'px">' + rankTxt + '</span><span class="cbt-assoc">' + afaEsc(e.assoc) +
          '</span></span></span></td>' +
        '<td><span class="cbt-hist-meta"' + ((e.legacyRuns || e.legacyPkgs) ? ' title="Verified only; legacy (unverified): ' + e.legacyRuns + ' runs, ' + e.legacyPkgs + ' pkgs"' : '') + '>' + e.runs + '</span></td>' +
        '<td><span class="cbt-hist-meta"' + ((e.legacyRuns || e.legacyPkgs) ? ' title="Verified only; legacy (unverified): ' + e.legacyRuns + ' runs, ' + e.legacyPkgs + ' pkgs"' : '') + '>' + e.pkgs + '</span></td>' +
        '<td>' + (typeof e.rate === 'number'
          ? ('<span class="cbt-hof-peak">' + e.rate.toFixed(1) + '</span>')
          : '<span class="cbt-hist-meta">\u2014</span>') + '</td>' +
        '<td>' + (Number(e.latestRate) > 0
          ? ('<span class="cbt-hist-rate ' +
              (Number(e.latestRate)>=WARN_RATE?'good':Number(e.latestRate)>=ALERT_RATE?'warn':'alert') +
              '">' + Number(e.latestRate).toFixed(1) + '</span>')
          : '<span class="cbt-hist-meta">\u2014</span>') + '</td>' +
      '</tr>';
    }
    setHTML(tbody, html);
    requestUnifiedSearchCount();
  }

  /* ══════════════════════════════════════════════════════
     COPY TO CLIPBOARD + VISUAL CONFIRMATION
  ══════════════════════════════════════════════════════ */
  /* execCommand fallback — navigator.clipboard needs a secure context and
     can reject, in which case the copy would silently do nothing. */
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var done = document.execCommand('copy');
      document.body.removeChild(ta);
      return done;
    } catch(e) { return false; }
  }

  function copyWithFeedback(el, text, ev) {
    if (!text) return;
    function confirmed() {
      /* Clear any previous inline confirmation first */
      document.querySelectorAll('.cbt-copied-tag').forEach(function(t){ if (t.parentNode) t.parentNode.removeChild(t); });
      document.querySelectorAll('.cbt-copied-name').forEach(function(n){ n.classList.remove('cbt-copied-name'); });
      if (!el) return;
      /* Highlight the copied name in green and show "Copied" beside it */
      el.classList.add('cbt-copied-name');
      var tag = document.createElement('span');
      tag.className = 'cbt-copied-tag';
      tag.textContent = 'Copied';
      el.appendChild(tag);
      clearTimeout(el._cbtCopyTimer);
      el._cbtCopyTimer = setTimeout(function(){
        el.classList.remove('cbt-copied-name');
        if (tag.parentNode) tag.parentNode.removeChild(tag);
      }, 1400);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(confirmed, function(){
          if (legacyCopy(text)) confirmed();
        });
      } else if (legacyCopy(text)) confirmed();
    } catch(e) {
      if (legacyCopy(text)) confirmed();
    }
  }

  // Skip innerHTML assignment when markup is unchanged — avoids DOM thrash on
  // the 2s poll cycle and preserves user text selection mid-read.
  function setHTML(el, html) {
    if (el && el._cbtLastHTML !== html) { el._cbtLastHTML = html; el.innerHTML = html; }
  }

  function cbtObservedProgressRate(data, nowMs) {
    if (!data || data.shortClientRef == null) return null;

    var ref = String(data.shortClientRef);
    var generation = cbtTaskGeneration(data);
    var pkgs = Number(data.packagesBatched);
    if (!isFinite(pkgs) || pkgs < 0) return null;

    nowMs = Number(nowMs) || cbtNowMs();
    var cur = _cbtObservedProgressByRef[ref];

    /* New job / first observation / counter reset: establish a baseline.
       IMPORTANT: packages already present at this moment are NOT credited to
       the future observation window. */
    if (!cur || (generation && cur.generation && generation !== cur.generation) ||
        pkgs < cur.lastPkgs) {
      cur = _cbtObservedProgressByRef[ref] = {
        generation: generation,
        basePkgs: pkgs,
        baseAt: nowMs,
        lastPkgs: pkgs,
        lastAt: nowMs
      };
      return null;
    }

    if (!cur.generation && generation) cur.generation = generation;

    if (pkgs > cur.lastPkgs) {
      cur.lastPkgs = pkgs;
      cur.lastAt = nowMs;
    }

    var elapsedMs = nowMs - cur.baseAt;
    var deltaPkgs = pkgs - cur.basePkgs;
    if (elapsedMs < CBT_OBS_RATE_MIN_WINDOW_MS || deltaPkgs <= 0) return null;

    var rate = deltaPkgs / (elapsedMs / 60000);
    if (!(rate > 0) || !isFinite(rate) || rate > CBT_MAX_VALID_RATE) return null;
    return rate;
  }

  var _cbtCurrentAttempts = new Map();
  function cbtComputeLiveRow(data) {
    var row=computeRow(data), now=cbtNowMs();
    var key=String(STORE_ID)+'|'+String(data.jobId || data.id || data.shortClientRef || '');
    var owner=String(data.associateId || data.associate || data.driverAssignment || '').trim().toLowerCase();
    /* v23.9.253: a stable associate id for the owner comparison below —
       the display name alone ("jdoe" vs "John Doe", same person) used to
       count as a reassignment and reset the live clock. */
    var ownerId=String(data.associateId || '').trim().toLowerCase();
    var generation=cbtTaskGeneration(data), start=null, count=Number(data.packagesBatched);
    var ops=Array.isArray(data.operationDetails)?data.operationDetails:[];
    ops.forEach(function(op){
      if(!op || String(op.name || '').toUpperCase()!=='BATCHING')return;
      var state=String(op.state || op.operationState || '').toUpperCase();
      if(cbtNormalizeEpochMs(op.end) || /^(COMPLETED|COMPLETE|FINISHED|DONE)$/.test(state))return;
      var time=cbtNormalizeEpochMs(op.start);
      /* v23.9.253: the EARLIEST open BATCHING start, not the latest —
         computeRow / recordCompletedBatch measure the attempt from its
         first start, so the live row used to show a shorter elapsed (and
         a higher rate) than the recorded one whenever a job was paused
         and resumed or the API re-sent the op list. */
      if(time && time<=now && now-time<=CBT_MAX_LIVE_AGE_MS && (!start || time<start))start=time;
    });
    /* v23.9.253: the owner changed only when the stable ids differ
       too — a display-name spelling change for the same associate is not
       a reassignment. When no stable id exists on either side, the name
       comparison stands. */
    var prior=_cbtCurrentAttempts.get(key), changedOwner=prior && owner && prior.owner && owner!==prior.owner &&
      !(ownerId && prior.ownerId && ownerId===prior.ownerId);
    /* v23.9.253: a new job is declared only when BOTH generations are
       stable `job:` identities that differ. The old both-`batch:`
       exemption (and its taskCache liveness lookup) is subsumed: a partial
       response that falls back to `created:` / `batch:` no longer resets
       the clock just because the API omitted jobId/created this time. A
       genuinely new job on a reused cart ref still resets via `newAttempt`
       (its BATCHING start differs) or `changedOwner`. */
    var newJob=prior && generation && prior.generation && generation!==prior.generation &&
      String(generation).indexOf('job:')===0 && String(prior.generation).indexOf('job:')===0;
    var newAttempt=prior && start && prior.apiStart && start!==prior.apiStart;
    if(!prior || newJob || newAttempt || changedOwner || (isFinite(count) && count<prior.lastPkgs)) {
      // A reassignment timestamp is not supplied by this API. Never claim the
      // previous owner's start as the new owner's time; label observation time.
      prior={owner:owner,ownerId:ownerId,generation:generation,apiStart:start,ms:changedOwner&&!newJob&&!newAttempt?now:start,
        observed:!!(changedOwner&&!newJob&&!newAttempt),baseAt:now,basePkgs:count,lastPkgs:count,lastChangeAt:now,pausedSince:0};
      _cbtCurrentAttempts.set(key,prior);
    } else {
      if(!prior.owner && owner)prior.owner=owner;
      if(ownerId && !prior.ownerId)prior.ownerId=ownerId;
      if(!prior.ms && start){prior.ms=start;prior.apiStart=start;}
      /* v23.9.225 (audit A4): pause detection. A cart that has not batched a
         package for >3 minutes is paused: freeze elapsed at the 3-minute
         mark and stop counting the idle interval toward its rate. A
         BATCHING op still in progress with unchanged packages is the same
         stall — the API gives no separate pause flag. Stored rates still
         use the full API span, so history is unaffected. */
      if(isFinite(count) && count!==prior.lastPkgs){ if(count>prior.lastPkgs)prior.lastChangeAt=now; prior.lastPkgs=count; prior.pausedSince=0; }
      if(!prior.lastChangeAt) prior.lastChangeAt=now;
      if(now-prior.lastChangeAt>180000){ if(!prior.pausedSince) prior.pausedSince=prior.lastChangeAt+180000; }
      else prior.pausedSince=0;
    }
    var effectiveNow=prior.pausedSince?prior.pausedSince:now;
    row.paused=!!prior.pausedSince;
    row.taskStartMs=row.startMs;row.taskElapsedSec=row.elapsedSec;
    row.startMs=prior.ms;row.elapsedSec=prior.ms?Math.max(0,(effectiveNow-prior.ms)/1000):null;
    row.timeTitle=row.paused?'Paused — no package batched for 3+ minutes; elapsed is frozen until work resumes':
      prior.observed?'Time since this dashboard observed reassignment; actual assignment time unavailable':
      prior.ms?'Time since current BATCHING attempt started; exact associate assignment time is not supplied':'Current attempt start unavailable';
    var sameSpan=!prior.observed && prior.ms && row.taskStartMs && Math.abs(prior.ms-row.taskStartMs)<1000;
    if(!sameSpan) {
      var minutes=(effectiveNow-prior.baseAt)/60000,delta=count-prior.basePkgs;
      var rate=minutes>=1 && delta>0?delta/minutes:null;
      row.scanRate=rate && isFinite(rate) && rate<=CBT_MAX_VALID_RATE?rate:null;
      row.rateSource=row.scanRate!==null?'observed-delta':'pending';
    } else if(row.paused) {
      /* Frozen elapsed with a full-span rate: recompute it from the frozen
         clock instead of the wall clock. */
      row.scanRate=(row.elapsedSec>30 && count>0)?count/(row.elapsedSec/60):null;
      row.rateSource=row.scanRate!==null?'paused':'pending';
    }
    return row;
  }

  function computeRow(data, forceFinished) {
    var inProg = forceFinished ? false : cbtIsLiveBatch(data);
    var info = cbtBatchingOpInfo(data, inProg);
    if (!info && !inProg) info = cbtBatchingOpInfo(data, false);

    var startMs = cbtStableLiveStartMs(data, inProg);
    var endMs = info && info.endMs ? info.endMs : null;
    var batchedN = Number(data.packagesBatched) || 0;
    var nowMs = cbtNowMs();

    /* Active batches always advance from the same monotonic/server-calibrated
       clock. For a completed batch, the latest BATCHING end is used. */
    var clockMs = (!inProg && endMs && startMs && endMs >= startMs) ? endMs : nowMs;
    var elapsedSec = startMs ? Math.max(0, (clockMs - startMs) / 1000) : null;

    var fullRate = (batchedN > 0 && elapsedSec > 30)
      ? batchedN / (elapsedSec / 60)
      : null;

    var scanRate = null;
    var rateSource = 'pending';

    /* Trust the API full-span calculation only when it is physically plausible
       under the dashboard's existing <=20 bags/min validity ceiling. */
    if (fullRate != null && isFinite(fullRate) && fullRate > 0 &&
        fullRate <= CBT_MAX_VALID_RATE) {
      scanRate = fullRate;
      rateSource = 'api-full-span';
    } else if (inProg) {
      /* If API timing is incomplete or mismatched, estimate from only the
         package INCREASE actually observed while this page has been watching.
         This prevents "35 existing packages / 30 seconds" fake spikes. */
      var observedRate = cbtObservedProgressRate(data, nowMs);
      if (observedRate != null) {
        scanRate = observedRate;
        rateSource = 'observed-delta';
      } else if (fullRate != null && fullRate > CBT_MAX_VALID_RATE) {
        rateSource = 'invalid-api-span';
      }
    } else if (fullRate != null && fullRate > CBT_MAX_VALID_RATE) {
      rateSource = 'invalid-api-span';
    }

    return {
      startMs: startMs,
      elapsedSec: elapsedSec,
      scanRate: scanRate,
      fullRate: fullRate,
      rateSource: rateSource,
      inProgress: inProg
    };
  }

  function ensureActiveAssociateInToday(data) {
    if (!data || !cbtIsLiveBatch(data)) return false;

    var assoc = data.associateId || data.associate || data.driverAssignment;
    if (typeof assoc !== 'string') return false;
    assoc = cbtAssociateKey(assoc);
    if (!assoc || assoc.length > 80) return false;

    var history = loadHistory();
    if (history[assoc]) return false;

    /* Presence-only row. It is intentionally zeroed so we do not invent a
       completed rate/run. When the batch finishes, recordCompletedBatch()
       adds the real packages/time/runs to this same associate record. */
    history[assoc] = {
      assoc: assoc,
      totalPkgs: 0,
      totalSec: 0,
      runs: 0,
      avgRate: 0,
      bestRate: null,
      lastRate: null,
      lastAt: 0,
      totalMissing: 0,
      totalExpected: 0,
      activeSeen: true,
      firstSeenDate: todayStr()
    };

    captureName(data);
    saveHistory(history);

    cbtScheduleReportRefresh();
    return true;
  }

  var _cbtCompletionMemo = new Map();
  function recordCompletedBatch(data,elapsedSec) {
    var assoc=cbtAssociateKey(data.associateId || data.associate || data.driverAssignment);
    var info=cbtBatchingOpInfo(data,false), pkgs=Number(data.packagesBatched), id=cbtBatchEventId(data);
    /* v23.9.243: the guard above was duplicated verbatim (dead copy). Also, an
       op explicitly COMPLETED but with no end timestamp still counts — use the
       source-updated time as the end (bounded: not before start, not more
       than 5 min in the future). */
    if (info && !info.endMs && info.explicitDone) {
      var _fbEnd = cbtSourceUpdatedMs(data) || 0;
      if (_fbEnd >= info.startMs && _fbEnd <= Date.now() + 5*60000) info.endMs = _fbEnd;
    }
    if (!assoc || !id || !info || !info.startMs || !info.endMs || !(pkgs>0)) return false;
    /* v23.9.225 (audit B3): a cancelled / partial cart must never be recorded
       as a completed run. */
    var _recState = String(data.state || '').toUpperCase();
    var _opState = String(info.state || '').toUpperCase();
    /* v23.9.243: also reject when ANY BATCHING op was cancelled (info.anyCancelled) — the old check read only the earliest op's state, so a cart whose first op completed and a later op was cancelled was recorded as a full completion. */
    if (_recState === 'CANCELLED' || _recState === 'CANCELED' || _opState === 'CANCELLED' || _opState === 'CANCELED' || info.anyCancelled) return false;
    var memoKey=id+'|'+assoc, signature=[cbtSourceUpdatedMs(data),pkgs,data.packagesCollected,data.totalExpectedPackages,info.startMs,info.endMs].join('|');
    if (_cbtCompletionMemo.get(memoKey)===signature) return false;
    // Use the completed API span; observation delays never alter history rate.
    elapsedSec=(info.endMs-info.startMs)/1000;
    var rate=pkgs/(elapsedSec/60);
    /* v23.9.225 (audit A5): a valid 8-pkgs-in-25s cart (19.2/min) was
       discarded entirely — never counted as a cart, a package, or even
       untracked. Record carts of 5s+ with their actual time and flag them
       short (<30s) so the profile note says so; under-5s records are still
       excluded as noise. */
    if (!(elapsedSec>=5) || !(rate>0) || !isFinite(rate) || rate>CBT_MAX_VALID_RATE) return false;
    var day=cbtStoreDateKey(info.endMs);
    var history=loadHistory(), weekly=null, _archiveOnly=false, _archRev=false;
    if (day !== todayStr()) {
      if (!cbtIsDateInCurrentWeek(day)) { /* v23.9.243: a cart first seen after the week boundary (finished Sat 23:59, surfaced Sun) must not be dropped — it belongs in the archive, and still counts for Fastest. */
        _archiveOnly = true; history = {};
      } else { weekly=loadWeekly(); history=weekly[day] || {}; }
    }
    var current=history[assoc] || {assoc:assoc};
    var expected=cbtNonnegative(data.totalExpectedPackages);
    /* v23.9.224: the API can report packagesCollected=0 at completion even
       though pkgs were batched (pkgs>0 is required above). Using 0 made
       missing = expected - 0 = expected, i.e. 100% miss for every cart —
       exactly what the live test saw (all 6 associates at 100%). A
       collected count of 0 or less at completion is not credible next to
       pkgs batched, so fall back to pkgs; a positive collected count is
       used exactly as before. */
    var collectedRaw=data.packagesCollected == null ? 0 : cbtNonnegative(data.packagesCollected);
    /* v23.9.243: only a missing/zero collected count falls back to pkgs (the
       v224 case — the API can report 0 at completion even though pkgs were
       batched). A positive collected count below pkgs is real data (packages
       genuinely not collected) and must NOT be overwritten with pkgs — the
       old max() assumed away exactly the losses Miss % exists to measure. */
    var collected = collectedRaw > 0 ? collectedRaw : pkgs;
    var event={cartRef:String(data.shortClientRef || ""),startAt:info.startMs,endAt:info.endMs,pkgs:pkgs,sec:elapsedSec,missing:Math.max(0,expected-collected),expected:expected,at:info.endMs,revision:cbtSourceUpdatedMs(data)||info.endMs,short:elapsedSec<30};
    _cbtCompletionMemo.delete(memoKey); _cbtCompletionMemo.set(memoKey,signature);
    /* v23.9.256 (R3): remember the key for the batch finally above, so a
       failed deferred save can drop it (the direct save paths delete it
       themselves via C2). */
    try { if (_cbtBatchMemoKeys) _cbtBatchMemoKeys.push(memoKey); } catch(eMemoBatch2) {}
    if (_cbtCompletionMemo.size>1000) _cbtCompletionMemo.delete(_cbtCompletionMemo.keys().next().value);
    var previous=current._cbtEvents && current._cbtEvents[id];
    if (previous && cbtCompareCompletion(event,previous)<=0) return false;
    /* v23.9.243: the event may already be archived (day archived, then a
       revised snapshot re-presents the cart). If the archived version is
       equal or better, skip; if ours is better, subtract the archived
       version's contribution from the row's legacy so the re-record cannot
       double-count — the archive copy is refreshed after the save below. */
    if (weekly && current._cbtArchivedAggregate && typeof cbtLoadHistoryArchive === 'function') {
      try {
        var _archDays = cbtLoadHistoryArchive().days || {};
        var _archRow = _archDays[day] && _archDays[day][assoc];
        var _archEv = _archRow && _archRow._cbtEvents && _archRow._cbtEvents[id];
        if (_archEv) {
          if (cbtCompareCompletion(event, _archEv) <= 0) return false;
          var _leg = current._cbtLegacy || {};
          _leg.totalPkgs = Math.max(0, cbtNonnegative(_leg.totalPkgs) - cbtNonnegative(_archEv.pkgs));
          _leg.totalSec = Math.max(0, cbtNonnegative(_leg.totalSec) - cbtNonnegative(_archEv.sec));
          _leg.runs = Math.max(0, cbtNonnegative(_leg.runs) - 1);
          _leg.totalMissing = Math.max(0, cbtNonnegative(_leg.totalMissing) - cbtNonnegative(_archEv.missing));
          _leg.totalExpected = Math.max(0, cbtNonnegative(_leg.totalExpected) - cbtNonnegative(_archEv.expected));
          current._cbtLegacy = _leg;
          _archRev = true;
        }
      } catch(eArchRevCheck) {}
    }
    var addition={assoc:assoc,_cbtEvents:{},_cbtLegacy:{}}; addition._cbtEvents[id]=event;
    history[assoc]=cbtMergePerformance(current,addition,false);
    history=cbtReconcileEventOwners(history);
    /* v23.9.232: bound live events per associate per day.
       Past 200 verified events in one day slice the oldest
       carts move to the archive (full event detail kept)
       and the live row is rebuilt from the kept events only,
       so live totals match the kept carts. Typical is under
       40 carts/associate/day, so totals are unaffected in
       practice; archived carts are counted in the archive
       meta, never silently dropped. */
    try {
      var _capEvts = history[assoc] && history[assoc]._cbtEvents;
      var _capIds = _capEvts ? Object.keys(_capEvts) : [];
      if (_capIds.length > CBT_MAX_LIVE_EVENTS_PER_ASSOC_DAY && typeof cbtArchiveHistoryDays === 'function') {
        _capIds.sort(function(a,b){ return (Number((_capEvts[a]||{}).at)||0) - (Number((_capEvts[b]||{}).at)||0); });
        var _capExcess = _capIds.slice(0, _capIds.length - CBT_MAX_LIVE_EVENTS_PER_ASSOC_DAY);
        var _capRow = {assoc:assoc, _cbtEvents:{}};
        _capExcess.forEach(function(_id){ _capRow._cbtEvents[_id]=_capEvts[_id]; });
        var _capDays = {}; _capDays[day] = {}; _capDays[day][assoc] = _capRow;
        /* v23.9.253: the archive runs FIRST, on a copy of the excess
           events, and the live row is only pruned when it succeeds. The
           old code deleted the excess from the live row BEFORE the
           archive call, so a failed archive save silently destroyed the
           detail. On failure the live row is left untouched (over 200
           events this once); the next completion retries the cap. */
        var _capArchOk = true;
        try { _capArchOk = cbtArchiveHistoryDays(_capDays) >= 0; } catch(eCapArch) { _capArchOk = false; }
        if (_capArchOk) {
        _capExcess.forEach(function(_id){ delete _capEvts[_id]; });
        /* v23.9.243: the rebuilt live row must KEEP the capped carts' totals
           in its legacy base. The old code passed cbtPerformanceLegacy() of
           the pruned row — which is only the pre-event base — so the capped
           carts vanished from every report. Sum the capped events into the
           legacy, then mark the row so verified reports fold those totals
           back in (same marker as the end-of-day archive). */
        var _capLegacy = cbtPerformanceLegacy(history[assoc]);
        var _capBest = Number(_capLegacy.bestRate) || 0, _capLastRate = Number(_capLegacy.lastRate) || 0, _capLastAt = Number(_capLegacy.lastAt) || 0;
        _capExcess.forEach(function(_id){ var _e = _capRow._cbtEvents[_id]; if (!_e) return;
          _capLegacy.totalPkgs = cbtNonnegative(_capLegacy.totalPkgs) + cbtNonnegative(_e.pkgs);
          _capLegacy.totalSec = cbtNonnegative(_capLegacy.totalSec) + cbtNonnegative(_e.sec);
          _capLegacy.runs = cbtNonnegative(_capLegacy.runs) + 1;
          _capLegacy.totalMissing = cbtNonnegative(_capLegacy.totalMissing) + cbtNonnegative(_e.missing);
          _capLegacy.totalExpected = cbtNonnegative(_capLegacy.totalExpected) + cbtNonnegative(_e.expected);
          var _r = (Number(_e.pkgs) > 0 && Number(_e.sec) >= 5) ? Number(_e.pkgs)/(Number(_e.sec)/60) : 0;
          if (_r > 0 && _r <= CBT_MAX_VALID_RATE) _capBest = Math.max(_capBest, _r);
          if (Number(_e.at) > _capLastAt) { _capLastAt = Number(_e.at); _capLastRate = _r; }
        });
        _capLegacy.bestRate = _capBest > 0 ? _capBest : null;
        _capLegacy.lastRate = _capLastRate > 0 ? _capLastRate : null;
        _capLegacy.lastAt = _capLastAt;
        history[assoc] = cbtMergePerformance({}, Object.assign({}, history[assoc], {_cbtLegacy: _capLegacy, _cbtEvents: _capEvts}), true);
        history[assoc]._cbtArchivedAggregate = true;
        }
      }
    } catch(eCap) {}
    captureName(data);
    if (_archiveOnly) { /* v23.9.243 (D3): out-of-week completion — archive it (dedupe by event id) instead of saving it into a week it does not belong to. */
      var _ad = {}; _ad[day] = {}; _ad[day][assoc] = history[assoc];
      /* v23.9.253: if the archive save failed, drop the completion memo
         (set at the top of this function) so a later presentation of the
         same cart retries the archive instead of being suppressed
         forever — the cart is recorded nowhere until the archive
         succeeds. */
      var _owArchOk = true;
      try { if (typeof cbtArchiveHistoryDays === 'function') _owArchOk = cbtArchiveHistoryDays(_ad) >= 0; } catch(eArchOW) { _owArchOk = false; }
      if (!_owArchOk) { try { _cbtCompletionMemo.delete(memoKey); } catch(eMemoDel) {} }
    } else if (weekly) { weekly[day]=history;
      /* v23.9.256 (C2): capture the save return — on failure drop the
         completion memo (set at the top of this function, mirroring the
         existing out-of-week _owArchOk pattern) so a later presentation
         of the same cart retries instead of losing it for the session
         while Fastest still shows it. */
      var _wOk256 = saveWeekly(weekly);
      if (!_wOk256) { try { _cbtCompletionMemo.delete(memoKey); } catch(eMemoDel2) {} }
      if (_archRev) { var _rd = {}; _rd[day] = {}; _rd[day][assoc] = history[assoc];
        try { if (typeof cbtArchiveHistoryDays === 'function') cbtArchiveHistoryDays(_rd); } catch(eArchRevSave) {} }
    }
    else {
      var _hOk256 = saveHistory(history);
      if (!_hOk256) { try { _cbtCompletionMemo.delete(memoKey); } catch(eMemoDel3) {} } /* v23.9.256 (C2): as above */
    }
    try { hofRecordBatch(assoc,pkgs,elapsedSec,rate,{id:id,at:info.endMs,revision:event.revision}); } catch(e) {}
    cbtScheduleReportRefresh();
    return true;
  }

  function ingestItem(item, authoritative) {
    if (!item || typeof item !== 'object' || item.shortClientRef == null) return false;
    var ref = String(item.shortClientRef).trim();
    if (!ref) return false;
    var incoming = Object.assign({}, item, { shortClientRef: ref });
    var existing = taskCache.get(ref);
    var sequence = _cbtIngestSequence || ++_cbtRequestSequence;
    if (sequence < (_cbtTaskSequences.get(ref) || 0)) return false;
    /* v23.9.253: a completed item is exempt from the sequence guard —
       a /complete or job-detail fetch that STARTED before the snapshot
       (so its sequence is older) used to be dropped even though its data
       is fresher than the snapshot, and completed carts are by
       definition not in _cbtSnapshotRefs, so the snapshot drop-off path
       could delete a live cart with no completion ever recorded. The
       downstream guards still apply (updatedAt compare, completion memo,
       previous-event compare, owner reconciliation). */
    var _incomingDone = false;
    try { var _incInfo = cbtBatchingOpInfo(incoming, false); _incomingDone = !!(_incInfo && _incInfo.endMs); } catch(eIncDone) {}
    if (!_incomingDone && !authoritative && sequence <= _cbtLastSnapshotSequence && !_cbtSnapshotRefs.has(ref)) return false;
    ['associateId','associate','driverAssignment'].forEach(function(field){
      if (typeof incoming[field] === 'string') incoming[field] = incoming[field].trim();
    });
    var oldUpdated = cbtSourceUpdatedMs(existing), newUpdated = cbtSourceUpdatedMs(incoming);
    if (oldUpdated && newUpdated && newUpdated < oldUpdated) return false;
    var incomingGen = cbtTaskGeneration(incoming);
    var existingGen = existing ? cbtTaskGeneration(existing) : '';

    /* The same CART_x reference can be reused by a later job. If the job/task
       identity changes, do not merge the new task with the old task's state. */
    /* v23.9.225 (audit B4): the both-batch: exemption only holds while the
       existing task is still live. A reused cart ref whose previous job is
       finished must reset — otherwise the new job inherits the old job's
       start, packages and rate. */
    if (existing && incomingGen && existingGen && incomingGen !== existingGen &&
        !(incomingGen.indexOf('batch:') === 0 && existingGen.indexOf('batch:') === 0 && cbtIsLiveBatch(existing))) {
      taskCache.delete(ref);
      cbtForgetLiveStart(ref);
      existing = null;
    }

    var incomingLive = cbtIsLiveBatch(incoming);
    if (existing && incoming.state === undefined && !Array.isArray(incoming.operationDetails)) incomingLive = cbtIsLiveBatch(existing);
    if (authoritative && incomingLive) cbtObserveAuthoritativeLive(incoming);

    /* Never let an older/out-of-order response move package progress backward. */
    if (existing && !authoritative) {
      var oldB = Number(existing.packagesBatched) || 0, newB = Number(incoming.packagesBatched) || 0;
      var oldC = Number(existing.packagesCollected) || 0, newC = Number(incoming.packagesCollected) || 0;
      if (newB < oldB || newC < oldC) {
        if (newB < oldB) incoming.packagesBatched = oldB;
        if (newC < oldC) incoming.packagesCollected = oldC;
      }
    }

    /* Completion is recognized from an explicit non-BATCHING state. A partial
       response that merely omits operationDetails is not treated as finished. */
    if (!incomingLive) {
      if (incoming.state === undefined && !Array.isArray(incoming.operationDetails)) return false;
      var mergedDone = existing ? Object.assign({},existing,incoming) : incoming;
      var finishedInfo = cbtBatchingOpInfo(mergedDone,false);
      // History requires a real API end time; disappearing rows are not
      // guessed completions and never use the current wall clock as an end.
      if (finishedInfo && finishedInfo.endMs) {
        var assoc=cbtAssociateKey(mergedDone.associateId || mergedDone.associate || mergedDone.driverAssignment);
        var id=cbtBatchEventId(mergedDone);
        var known=loadHistory()[assoc];
        /* v23.9.225 (audit B1): a cart this device never saw live (tab opened
           after it finished, or it finished and dropped off the live list
           between snapshots) was never recorded at all. Allow recording when
           the finished info is credible — a real BATCHING end at or before
           now, a plausible rate and package count (checked inside
           recordCompletedBatch) — even with no prior live sighting. The memo,
           previous-event compare and owner reconciliation inside
           recordCompletedBatch still prevent any cart being recorded twice. */
        var _firstSeenCredible = finishedInfo && isFinite(finishedInfo.endMs) &&
          isFinite(finishedInfo.startMs) && finishedInfo.endMs >= finishedInfo.startMs &&
          finishedInfo.endMs <= cbtNowMs() + 5 * 60 * 1000;
        if ((existing && cbtIsLiveBatch(existing)) ||
            (known && known._cbtEvents && known._cbtEvents[id]) || _cbtCompletionMemo.has(id+'|'+assoc) ||
            _firstSeenCredible) recordCompletedBatch(mergedDone);
      }
      var removed = taskCache.delete(ref);
      _cbtTaskSequences.delete(ref);
      cbtMarkLiveMissing(ref);
      return removed;
    }

    var merged = existing ? Object.assign({}, existing, incoming) : incoming;
    /* Some endpoints omit operationDetails on alternating responses. Preserve
       the last operation details for display metadata; the timer itself still
       comes only from the authoritative lock above. */
    if (existing && (!Array.isArray(incoming.operationDetails) || !incoming.operationDetails.length) &&
        Array.isArray(existing.operationDetails) && existing.operationDetails.length) {
      merged.operationDetails = existing.operationDetails;
    }
    ['packagesBatched','packagesCollected'].forEach(function(field){
      var value = incoming[field] == null ? Number(existing && existing[field]) || 0 : Number(incoming[field]);
      if (!isFinite(value) || value < 0) value = Number(existing && existing[field]) || 0;
      merged[field] = authoritative ? value : Math.max(Number(existing && existing[field]) || 0,value);
    });
    if (!merged.associateId && !merged.associate && merged.driverAssignment) merged.associate = merged.driverAssignment;

    /* Today/Weekly name presence is event-driven from real BATCHING records.
       No new observer or polling loop is added. */
    _cbtTaskSequences.set(ref,sequence);
    if (existing && cbtTaskSignature(existing) === cbtTaskSignature(merged)) return false;
    try { ensureActiveAssociateInToday(merged); } catch(e) {}
    taskCache.set(ref, merged);
    return true;
  }

  function ingestData(d, authoritative) {
    if (!d) return;
    return cbtRunDataBatch(function(){
    var changed = false;
    deepCaptureNames(d, 0);
    try { afaRecordJobs(d, 0); } catch(e) {}

    function take(i) { if (ingestItem(i, !!authoritative)) changed = true; }

    if (Array.isArray(d)) {
      d.forEach(take);
    } else if (d.shortClientRef != null) {
      take(d);
    } else {
      /* Do not stop at the first populated array. Some dashboard responses
         carry complementary records in summaries/tasks/results/items/jobs/data.
         Ingesting all of them prevents partial records from winning by accident. */
      ['summaries','tasks','results','items','jobs','data'].forEach(function(k) {
        if (Array.isArray(d[k])) d[k].forEach(take);
      });
    }

    if (changed && !authoritative) requestLiveRender();
    });
  }

  var _nativeFetch = window.fetch;
  var _cbtReadBackoff = Object.create(null);
  async function cbtFetchJson(url, options) {
    var endpoint = String(url).split('?')[0];
    if ((_cbtReadBackoff[endpoint] || 0) > Date.now()) throw new Error('Read temporarily paused');
    var ctrl = new AbortController();
    var timeout = setTimeout(function(){ ctrl.abort(); }, 15000);
    try {
      var response = await _nativeFetch.call(window, url, Object.assign({}, options, {signal: ctrl.signal}));
      if (!response.ok || response.redirected || !/json/i.test(response.headers.get('content-type') || '')) {
        if (response.status === 401 || response.status === 403 || response.redirected || cbtAuthLikeUrl(response.url)) cbtSuspendForAuth();
        _cbtReadBackoff[endpoint] = Date.now() + ((response.status === 401 || response.status === 403 || response.redirected) ? CBT_AUTH_SUSPEND_MS : 10000);
        throw new Error('Application JSON unavailable: ' + response.status);
      }
      var data = await response.json();
      delete _cbtReadBackoff[endpoint];
      return {response: response, data: data};
    } catch(e) {
      if (!_cbtReadBackoff[endpoint]) _cbtReadBackoff[endpoint] = Date.now() + 10000;
      throw e;
    } finally { clearTimeout(timeout); }
  }
  /* Preserve the existing helper used by user-triggered actions. */
  var _origFetch = function(){ return _nativeFetch.apply(window, arguments); };

  var _cbtPassiveQueue = [], _cbtPassiveBusy = false;
  var _cbtLastPageSnapshotAt = 0;
  var _cbtLastPageSnapshotStore = '';
  /* v23.9.196: typing in any page field (e.g. the Packages Scannable ID
     filter) briefly postpones parsing/walking of NON-live API responses so
     that work never lands between keystrokes. One passive capture listener. */
  var _cbtLastTypingAt = 0, CBT_TYPING_QUIET_MS = 600;
  function cbtNoteTyping(e) {
    try { if (e && e.target && cbtIsOwnUiNode(e.target)) return; } catch(err) {}
    _cbtLastTypingAt = Date.now();
  }
  document.addEventListener('keydown', cbtNoteTyping, true);
  document.addEventListener('input', cbtNoteTyping, true);
  /* Endpoint key for coalescing. Task/job/summary/cart endpoints keep their
     full URL (never coalesced). Other endpoints (e.g. package searches) use
     the path only, so a newer response supersedes an unprocessed older one. */
  function cbtPassiveKey(url) {
    try {
      var u = new URL(String(url || ''), location.href);
      if (/job|task|summary|cart|assign|complete/i.test(u.pathname)) return 'full:' + u.pathname + u.search;
      return 'path:' + u.pathname;
    } catch(e) { return 'raw:' + String(url || ''); }
  }
  function cbtQueuePassive(payload, requestStore, snapshot, sequence, url) {
    sequence = sequence || ++_cbtRequestSequence;
    var store = requestStore == null ? STORE_ID : requestStore;
    if (snapshot) _cbtPassiveQueue = _cbtPassiveQueue.filter(function(entry){ return !entry.snapshot || entry.store !== store || entry.sequence > sequence; });
    var key = snapshot ? '' : cbtPassiveKey(url);
    if (key && key.indexOf('path:') === 0) {
      var superseded = false, namesOnly = [];
      _cbtPassiveQueue = _cbtPassiveQueue.filter(function(entry){
        if (entry.snapshot || entry.store !== store || entry.key !== key) return true;
        if (entry.sequence > sequence) { superseded = true; return true; }
        /* Superseded: keep only the cheap associate-name harvest. */
        namesOnly.push({payload: entry.payload, store: entry.store, snapshot: false, sequence: entry.sequence, key: 'names', namesOnly: true});
        return false;
      });
      if (superseded) namesOnly.push({payload: payload, store: store, snapshot: false, sequence: sequence, key: 'names', namesOnly: true});
      _cbtPassiveQueue = _cbtPassiveQueue.concat(namesOnly);
      if (superseded) { cbtKickPassive(); return; }
    }
    _cbtPassiveQueue.push({payload: payload, store: store, snapshot: !!snapshot, sequence: sequence, key: key});
    /* v23.9.223: bound the queue — a burst of superseded responses must
       not sit behind the main thread. Snapshots are never dropped. */
    while (_cbtPassiveQueue.length > 30) {
      var dropIdx = -1;
      for (var di = 0; di < _cbtPassiveQueue.length; di++) { if (!_cbtPassiveQueue[di].snapshot) { dropIdx = di; break; } }
      if (dropIdx < 0) break;
      _cbtPassiveQueue.splice(dropIdx, 1);
    }
    cbtKickPassive();
  }
  /* Names from a superseded response: a regex over the raw text replaces a
     full JSON.parse + two recursive walks. Same fields captureName() reads. */
  var CBT_NAME_FIELD_RE = /"(?:associateId|associate|driverAssignment)"\s*:\s*"((?:[^"\\]|\\.){1,120})"/g;
  function cbtHarvestNamesOnly(payload) {
    if (payload && typeof payload === 'object') { deepCaptureNames(payload, 0); return; }
    var text = String(payload || ''), m, added = false;
    CBT_NAME_FIELD_RE.lastIndex = 0;
    while ((m = CBT_NAME_FIELD_RE.exec(text))) {
      var name; try { name = JSON.parse('"' + m[1] + '"'); } catch(e) { continue; }
      if (captureName({ associate: name })) added = true;
    }
    if (added && activeTab === 'names') renderNames();
  }
  function cbtKickPassive() {
    if (_cbtPassiveBusy) return;
    _cbtPassiveBusy = true;
    function drain() {
      var quietFor = Date.now() - _cbtLastTypingAt;
      if (quietFor < CBT_TYPING_QUIET_MS && _cbtPassiveQueue.length && !_cbtPassiveQueue[0].snapshot) {
        /* Live snapshots ahead of non-live work are allowed through. */
        var liveIndex = -1;
        for (var qi = 0; qi < _cbtPassiveQueue.length; qi++) { if (_cbtPassiveQueue[qi].snapshot) { liveIndex = qi; break; } }
        if (liveIndex < 0) { setTimeout(drain, CBT_TYPING_QUIET_MS - quietFor + 20); return; }
        _cbtPassiveQueue.unshift(_cbtPassiveQueue.splice(liveIndex, 1)[0]);
      }
      var next = _cbtPassiveQueue.shift();
      if (next && next.namesOnly) {
        try { if (next.store === STORE_ID) cbtHarvestNamesOnly(next.payload); } catch(eNames) {}
        next = null;
      }
      try {
        if (next && next.store === STORE_ID && cbtApplicationReady()) {
          var payload = typeof next.payload === 'string' ? JSON.parse(next.payload) : next.payload;
          if (next.snapshot) {
            if (cbtApplyLiveSnapshot(payload,next.sequence)) {
              _cbtLastPageSnapshotAt = Date.now(); _cbtLastPageSnapshotStore = next.store;
            }
          }
          else {
            _cbtIngestSequence = next.sequence;
            try { ingestData(payload); } finally { _cbtIngestSequence = 0; }
          }
        }
      } catch(e) {}
      if (_cbtPassiveQueue.length) cbtIdle(drain, 100);
      else _cbtPassiveBusy = false;
    }
    cbtIdle(drain, 700);
  }
  function cbtCaptureUrl(value) {
    try {
      var u = new URL(typeof value === 'string' ? value : value.url, location.href);
      var urlStore = (u.pathname.match(/\/store\/([^/]+)/i) || [])[1];
      return cbtApplicationReady() && (!urlStore || urlStore === STORE_ID) && u.origin === location.origin &&
        !/\/(?:login|signin|sso|oauth|saml|auth)(?:[/.]|$)/i.test(u.pathname);
    } catch(e) { return false; }
  }
  /* v23.9.223: only job/task/summary/cart responses are worth cloning
     and parsing a second time. Package grids and searches are large and
     carry no live-task data, so cloning them doubled parse + ingest work. */
  function cbtPassiveCaptureUrl(value) {
    try {
      var u = new URL(typeof value === 'string' ? value : value.url, location.href);
      if (/\/activeJobsWithSiteSummary(?:[?/#]|$)/.test(u.pathname)) return true;
      return /\/(?:job|task|summary|cart|assign|complete)/i.test(u.pathname);
    } catch(e) { return false; }
  }
  /* Transparent hook: return the native promise; never await or delay the page. */
  window.fetch = function() {
    var promise = _nativeFetch.apply(this, arguments);
    var requested = arguments[0], requestStore = STORE_ID, requestSequence = ++_cbtRequestSequence;
    var requestUrl = typeof requested === 'string' ? requested : requested && requested.url || '';
    var snapshot = /\/activeJobsWithSiteSummary(?:[?/#]|$)/.test(requestUrl);
    if (cbtCaptureUrl(requested)) promise.then(function(resp){
      try {
        if (!resp.ok || resp.redirected || !/json/i.test(resp.headers.get('content-type') || '') || cbtAuthLikeUrl(resp.url)) {
          if (resp.status === 401 || resp.status === 403 || resp.redirected || cbtAuthLikeUrl(resp.url)) cbtSuspendForAuth();
          return;
        }
        _cbtLastNativeJsonAt = Date.now();
        if (!cbtPassiveCaptureUrl(resp.url)) return;
        resp.clone().text().then(function(raw){ cbtQueuePassive(raw, requestStore, snapshot, requestSequence, requestUrl); }).catch(function(){});
      } catch(e) {}
    }, function(){});
    return promise;
  };

  var _xhrOpen = XMLHttpRequest.prototype.open, _xhrSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function(m, url) {
    this._cbtUrl = url;
    return _xhrOpen.apply(this, arguments);
  };
  function cbtXhrLoaded() {
    try {
      if (this.status === 401 || this.status === 403 || (this.responseURL && cbtAuthLikeUrl(this.responseURL))) {
        cbtSuspendForAuth(); return;
      }
      if (!cbtCaptureUrl(this._cbtUrl) || this.status < 200 || this.status >= 300 ||
          !/json/i.test(this.getResponseHeader('content-type') || '')) return;
      if (this.responseURL && !cbtCaptureUrl(this.responseURL)) return;
      _cbtLastNativeJsonAt = Date.now();
      if (!cbtPassiveCaptureUrl(this.responseURL || this._cbtUrl)) return;
      if (this.responseType === 'json') cbtQueuePassive(this.response,this._cbtStore,/\/activeJobsWithSiteSummary(?:[?/#]|$)/.test(this._cbtUrl),this._cbtSequence,this._cbtUrl);
      else if (!this.responseType || this.responseType === 'text') cbtQueuePassive(this.responseText,this._cbtStore,/\/activeJobsWithSiteSummary(?:[?/#]|$)/.test(this._cbtUrl),this._cbtSequence,this._cbtUrl);
    } catch(e) {}
  }
  XMLHttpRequest.prototype.send = function() {
    if (!this._cbtLoadBound) {
      this.addEventListener('load', cbtXhrLoaded);
      this._cbtLoadBound = true;
    }
    this._cbtStore = STORE_ID;
    this._cbtSequence = ++_cbtRequestSequence;
    return _xhrSend.apply(this, arguments);
  };

  var _cbtPollInFlight = false;
  async function pollActiveTasks() {
    var _catchUp = _cbtCatchUpPoll;
    /* v23.9.243: the one-shot flag is consumed ONLY when the poll actually
       runs. The old code cleared it before the guards, so a hidden tab or
       an unready session ate the expand catch-up and the panel never got
       its forced refresh. A poll already in flight covers the catch-up,
       so that case clears it. */
    if (_cbtPollInFlight) { _cbtCatchUpPoll = false; return; }
    if (document.hidden || !cbtApplicationReady() || !STORE_ID || !cbtNativeSessionRecent(60000) || (!isDashboardView() && !shouldShowSearchPanel()) || (cbtIsPanelCollapsed() && !_catchUp)) return; /* v23.9.227: no polling while collapsed; the expand catch-up passes once via _catchUp */ /* v23.9.226: Live polling is dashboard-only — it kept fetching/parsing the full activeJobs snapshot every 4s on Packages/task pages, applying it and ingesting names/rates nobody could see there. Passive fetch/XHR hooks still feed the task cache on those pages, and the poll resumes on return to /dash. */
    _cbtCatchUpPoll = false;
    /* Reuse a valid snapshot the site just delivered. The existing 2s timer
       remains the fallback if the site stops supplying fresh snapshots. */
    if (_cbtLastPageSnapshotStore === STORE_ID && Date.now() - _cbtLastPageSnapshotAt < 1800) return;
    _cbtPollInFlight = true;
    try {
      var requestStore = STORE_ID, requestSequence = ++_cbtRequestSequence;
      var liveUrl = COMO_BASE + '/store/' + encodeURIComponent(STORE_ID) + '/activeJobsWithSiteSummary?_cbt=' + Date.now();
      var requestPerf = cbtPerfNow();
      var result = await cbtFetchJson(liveUrl, {
        credentials:'include', cache:'no-store', headers:{Accept:'application/json'}
      });

      if (STORE_ID !== requestStore || !cbtApplicationReady()) return;
      var res = result.response;
      if (res.ok) {
        /* Use the server/proxy clock when available. This is specifically for
           elapsed-time correctness; the visible backend-updated timestamp below
           remains the user's local display time. */
        cbtCalibrateServerClock(res, requestPerf);

        cbtApplyLiveSnapshot(result.data,requestSequence);
        var jobExpiry = Date.now() - 6 * 3600000;
        Object.keys(_afaJobInfo).forEach(function(id){
          var info = _afaJobInfo[id];
          if (info.lastSeen && info.lastSeen < jobExpiry) {
            if (_afaJobIndex[info.ref] === id) delete _afaJobIndex[info.ref];
            delete _afaJobInfo[id];
          }
        });
      }
    } catch(e) { try { cbtMarkStatsStale(); } catch(eStale2) {} }
    finally {
      _cbtPollInFlight = false;
      if (result && STORE_ID === requestStore) requestLiveRender();
    }
  }

  function buildPanel() {
    var panel2 = document.createElement('div');
    panel2.id = 'cbt-panel';
    panel2.innerHTML =
      '<div id="cbt-header">' +
        '<span id="cbt-title">Batcher Timers</span>' +
        '<span class="cbt-brand" data-cbt-brand>DASHBOARD MADE BY <a class="cbt-brand-link" href="https://ibrahimasy11.github.io" target="_blank" rel="noopener noreferrer">IBRAHSYW</a></span>' +
        '<div id="cbt-controls">' +
          '<span id="cbt-theme-btn" title="Toggle Dark/Light">🌙</span>' +
          '<span id="cbt-search-btn" title="Search Package" role="button" aria-label="Search Package" tabindex="0">🔍</span>' +
          '<button type="button" id="cbt-afa-btn" title="Open cart actions" aria-haspopup="dialog" aria-expanded="false" aria-controls="cbt-afa-overlay">' +
            '<span class="cbt-afa-lbl">▶ Run</span>' +
          '</button>' +
          '<span id="cbt-collapse-btn" title="Collapse/Expand">▲</span>' +
        '</div>' +
      '</div>' +
      '<div id="cbt-stats-bar">' +
        '<div class="cbt-stat-card">' +
          '<div class="cbt-stat-icon">\uD83E\uDDBA</div>' +
          '<div class="cbt-stat-label">Batchers</div>' +
          '<div class="cbt-stat-value"><span id="cbt-stat-ip">\u2014</span><span id="cbt-stat-delta"></span></div>' +
        '</div>' +
        '<div class="cbt-stat-card">' +
          '<div class="cbt-stat-icon">\uD83D\uDCCA</div>' +
          '<div class="cbt-stat-label">Recommended</div>' +
          '<div class="cbt-stat-value"><span id="cbt-stat-rec">\u2014</span><span id="cbt-stat-dot"></span></div>' +
        '</div>' +
        '<div class="cbt-stat-card">' +
          '<div class="cbt-stat-icon">👤</div>' +
          '<div class="cbt-stat-label">Unassigned</div>' +
          '<div class="cbt-stat-value" id="cbt-stat-unassigned">—</div>' +
        '</div>' +
        '<div class="cbt-stat-card">' +
          '<div class="cbt-stat-icon">📋</div>' +
          '<div class="cbt-stat-label">Tasks</div>' +
          '<div class="cbt-stat-value" id="cbt-stat-tasks">—</div>' +
        '</div>' +
        '<div class="cbt-stat-card">' +
          '<div class="cbt-stat-icon">\uD83D\uDCE6</div>' +
          '<div class="cbt-stat-label">Remaining</div>' +
          '<div class="cbt-stat-value" id="cbt-stat-rem">\u2014</div>' +
        '</div>' +
      '</div>' +
      '<div id="cbt-tabs">' +
        '<span class="cbt-tab active" data-tab="live">Live</span>' +
        '<span class="cbt-tab" data-tab="history">Today</span>' +
        '<span class="cbt-tab" data-tab="weekly">Weekly</span>' +
        '<span class="cbt-tab" data-tab="hof" title="All fastest batchers with recorded data">Fastest</span>' +
        '<span class="cbt-tab" data-tab="names">Names</span>' +
      '</div>' +
      '<div id="cbt-unified-search">' +
        '<div id="cbt-unified-search-box">' +
          '<input id="cbt-unified-search-input" type="text" autocomplete="off" spellcheck="false" placeholder="Find associate by name..."/>' +
          '<span id="cbt-unified-search-count"></span>' +
          '<button id="cbt-unified-search-clear" type="button" title="Clear search">✕</button>' +
        '</div>' +
      '</div>' +
      '<div id="cbt-body">' +
        '<div id="cbt-live-view">' +
          '<table id="cbt-table" style="table-layout:fixed;width:100%;"><thead><tr>' +
            '<th class="cbt-sortable-live" data-sort="assoc" style="width:40%;text-align:left;">Associate</th>' +
            '<th class="cbt-sortable-live" data-sort="elapsed" style="width:30%;text-align:center;">Elapsed</th>' +
            '<th class="cbt-sortable-live" data-sort="rate" style="width:30%;text-align:center;">Bags/min \u25BC</th>' +
          '</tr></thead><tbody id="cbt-tbody"></tbody></table>' +
          '<div id="cbt-empty">Loading live data…</div>' +
          '<div id="cbt-live-results"></div>' +
        '</div>' +
        '<div id="cbt-history-view" style="display:none">' +
          '<div id="cbt-hist-summary"></div>' +
          '<table id="cbt-hist-table"><thead><tr>' +
            '<th class="cbt-sortable-hist" data-sort="assoc">Associate</th>' +
            '<th class="cbt-sortable-hist" data-sort="runs">Batch</th>' +
            '<th class="cbt-sortable-hist" data-sort="pkgs">Pkgs</th>' +
            '<th class="cbt-sortable-hist" data-sort="bestRate">Best \u25BC</th>' +
            '<th class="cbt-sortable-hist" data-sort="lastRate">Latest Avg</th>' +
          '</tr></thead><tbody id="cbt-hist-tbody"></tbody></table>' +
          '<div id="cbt-hist-empty">No history yet today</div>' +
          '<div id="cbt-hist-cross"></div>' +
        '</div>' +
        '<div id="cbt-weekly-view" style="display:none">' +
          '<div id="cbt-weekly-summary"></div>' +
          '<table id="cbt-weekly-table"><thead><tr>' +
            '<th class="cbt-sortable" data-sort="assoc">Associate</th>' +
            '<th class="cbt-sortable" data-sort="runs">Batch</th>' +
            '<th class="cbt-sortable" data-sort="pkgs">Pkgs</th>' +
            '<th class="cbt-sortable" data-sort="bestRate">Best \u25BC</th>' +
            '<th class="cbt-sortable" data-sort="lastRate">Last Avg</th>' +
            '<th class="cbt-sortable" data-sort="hrs">Hrs</th>' +
          '</tr></thead><tbody id="cbt-weekly-tbody"></tbody></table>' +
          '<div id="cbt-weekly-empty">No weekly data yet</div>' +
          '<div id="cbt-weekly-cross"></div>' +
        '</div>' +
        '<div id="cbt-names-view" style="display:none">' +
          '<div id="cbt-names-count" style="text-align:center;font-size:12px;padding:2px 0 4px;font-weight:600;"></div>' +
          '<table id="cbt-names-table"><thead><tr>' +
            '<th style="text-align:left;">Associate</th>' +
          '</tr></thead><tbody id="cbt-names-tbody"></tbody></table>' +
          '<div id="cbt-names-empty" style="display:none;text-align:center;padding:9px 0;font-size:13px;font-style:italic;line-height:1.2;">No names saved yet</div>' +
        '</div>' +
        '<div id="cbt-hof-view" style="display:none">' +
          '<table id="cbt-hof-table"><thead><tr>' +
            '<th>#\u2003Name</th>' +
            '<th>Batch</th>' +
            '<th>Pkgs</th>' +
            '<th>Peak</th>' +
            '<th>Last Avg</th>' +
          '</tr></thead><tbody id="cbt-hof-tbody"></tbody></table>' +
          '<div id="cbt-hof-empty"></div>' +
          '<div id="cbt-hof-note" style="text-align:center;padding:4px;font-size:11px;"></div>' +
        '</div>' +
        '<span class="cbt-brand cbt-brand-footer" data-cbt-brand>DASHBOARD MADE BY <a class="cbt-brand-link" href="https://ibrahimasy11.github.io" target="_blank" rel="noopener noreferrer">IBRAHSYW</a></span>' +
      '</div>' +
      '<div id="cbt-drag-bottom" title="Drag to resize"></div>';
    return panel2;
  }

  var _panel2Ref = null;

  /* ══════════════════════════════════════
     PANEL MOUNTING + SELF-HEAL

     The panel normally anchors to the <utilization> element. If that
     never renders (layout change, slow load, Angular re-render) the
     panel would silently never appear — so after a few failed tries
     we fall back to other stable anchors rather than giving up.
  ══════════════════════════════════════ */
  var PANEL_HEALTH_MS = 5000;  /* v23.9.223: was 2000 — observers + route checks cover remounts */
  var _mountFails = 0;
  /* While Date.now() is under this, the panel is checked every 400ms instead
     of every 2s. Set at startup and renewed on every route change, so
     returning to the dashboard re-mounts the board straight away rather than
     waiting for the next slow health tick. */
  var _fastMountUntil = 0;

  /* ── No automatic page reload ──
     If Angular temporarily removes the dashboard mount anchor, recover the
     panel in-place. Never call location.reload() from the userscript: a slow
     dashboard should be allowed to finish loading instead of being restarted. */
  /* ── Which site are we on? ──
     The script runs on two different tools:
       COMO Operations Dashboard  -> task sorting, Time Left, Batcher Timers
                                     board, and Search Associate on cart pages
       Outbound Dashboard / HWMS  -> Search Associate panel + QR only
     Everything COMO-specific stays off the Outbound site, and the Batcher
     Timers board never appears there. Saved names/history come from
     Tampermonkey storage and Firebase, both of which work across domains. */
  function isComoSite() {
    return location.hostname.indexOf('como-operations-dashboard') !== -1;
  }
  function isOutboundSite() {
    return location.hostname === 'na.store-management.f3.amazon.dev';
  }
  /* The Search Associate panel belongs on COMO cart pages and on every
     Outbound Dashboard page. */
  /* The floating Search Associate panel has been retired: the autocomplete
     types straight into the site's own assignment fields, so there is no
     longer anything to copy out of a side panel. The panel's code is left
     intact — set this back to true to bring it back if it is ever needed. */
  var SHOW_SEARCH_PANEL = false;

  function shouldShowSearchPanel() {
    if (!SHOW_SEARCH_PANEL) return false;
    if (isOutboundSite()) return true;
    return isTaskDetailPage();
  }

  /* A cart/task detail page. Only the Associate Search panel belongs here —
     the Batcher Timers board is for the dashboard view.
     Checked by URL as well as by DOM: on a fresh reload the script runs
     before Angular has rendered div.job-details, and the URL is known
     immediately, so the panel can mount right away. */
  var TASK_DETAIL_RE = /\/(jobdetails|task)(\b|\/|\?|#|$)/i;
  function isTaskDetailPage() {
    if (document.querySelector('div.job-details')) return true;
    return TASK_DETAIL_RE.test(location.pathname);
  }

  /* Routes the board must never appear on. This app does client-side routing,
     so the script stays loaded when you click Packages / Orders / Labor /
     Layout — without this check the board follows you onto those pages. */
  var NON_DASHBOARD_RE = /\/(packages|orders|labor|layout|associates?)(\b|\/|\?|#|$)/i;

  /* The ONLY page the board belongs on: /store/{id}/dash, the main COMO
     Operations Dashboard. Allowlist instead of blocklist, so task pages,
     cart and job-detail pages, the tasks/jobs lists, and anything new
     the app adds are all excluded by default. */
  var DASHBOARD_PATH_RE = /^\/store\/[^\/]+\/dash\/?$/i;

  function isDashboardView() {
    if (!isComoSite() || cbtAuthPage()) return false; /* board is COMO-only */

    /* The URL is authoritative. Angular can briefly leave a stale
       div.job-details node in the DOM while rebuilding the dashboard.
       Using that transient node here made the Batcher Timers panel detach,
       then reappear a moment later. The exact /store/{id}/dash path is
       already a strict allowlist, so stale task-detail DOM must not override it. */
    if (!DASHBOARD_PATH_RE.test(location.pathname)) return false;
    if (NON_DASHBOARD_RE.test(location.hash)) return false;
    return true;
  }

  /* True when the board is showing somewhere it shouldn't be. A parked
     panel (v23.9.251: moved to the hidden park host while off-dashboard)
     is NOT showing anywhere, so it is not misplaced. */
  function boardIsMisplaced() {
    var p = document.getElementById('cbt-panel');
    return !isDashboardView() && !!p && !p._cbtParked;
  }

  /* v23.9.251: PARK host for the board. A display:none child of
     document.body — Angular route changes rebuild the dashboard view
     (<utilization> and its parents) but never touch direct body children,
     so a parked panel survives a task/Packages visit intact. Created
     lazily; if there is no body yet (very early startup) the caller
     falls back to the old remove(). */
  function cbtGetParkHost() {
    try {
      var host = document.getElementById('cbt-park-host');
      if (host) return host;
      host = document.createElement('div');
      host.id = 'cbt-park-host';
      host.style.display = 'none';
      if (!document.body) return null;
      document.body.appendChild(host);
      return host;
    } catch(eParkHost) { return null; }
  }
  /* Detach the Batcher Timers board but KEEP the cached node, so its state
     and event listeners survive and it re-mounts instantly on the dashboard.
     v23.9.251: the node is PARKED, not removed. detachMainPanel() moves it
     to the hidden park host instead of p.remove(), so going to a task or
     Packages and back never makes the dashboard disappear and reload — on
     return injectPanel() moves the SAME node back to its mount point with
     its rendered content already in it. The width anchor and resize
     observers are stopped while parked (as before) and the brand observer
     is disconnected; injectPanel() re-installs all three on unpark. */
  function detachMainPanel() {
    var p = document.getElementById('cbt-panel');
    if (!p) return;
    if (p._cbtParked) return; /* already parked */
    /* v23.9.253: guarded like the width anchor and the brand-observer
       disconnect below — a throw here (mid-drag detach) used to abort
       the park and leave the panel visible on a task/Packages page. */
    if (p._cbtStopResize) { try { p._cbtStopResize(); } catch(eStopResize) {} }
    if (p._cbtStopWidthAnchor) { try { p._cbtStopWidthAnchor(); } catch(eWaD) {} p._cbtStopWidthAnchor = null; }
    try { if (_cbtBrandObserver) { _cbtBrandObserver.disconnect(); } _cbtBrandObserver = null; } catch(eBrandPark) {}
    p.style.width = '';
    var host = cbtGetParkHost();
    if (!host) { p.remove(); return; } /* no body yet: fall back to the old remove */
    p._cbtParked = true;
    p.style.display = 'none';
    try { host.appendChild(p); } catch(ePark) { p._cbtParked = false; p.remove(); }
    /* v23.9.252: nothing is left on screen off /dash any more. The
       copy is REMOVED (see E4): the park + synchronous unpark is what
       keeps the dashboard from disappearing on return, not a
       placeholder bar. */
  }

  /* The board has exactly ONE valid home: immediately before the
     <utilization> block in the dashboard's right-hand column.

     Earlier versions guessed at fallback anchors (.ng-scope, main-content)
     when <utilization> was missing — that is what caused the board to
     appear on cart detail pages. If the real anchor isn't present we now
     simply don't mount: better absent than in the wrong place. */
  /* v23.9.252: the COPY is REMOVED entirely — cbtCopyStatText /
     cbtShowPanelCopy / cbtHidePanelCopy and the #cbt-panel-copy CSS
     are gone. It was shown by detachMainPanel() (which only ever
     runs off /dash) and by the hidden branch of
     cbtOnReturnToDashboard() (any page), so the bar sat at the
     bottom of task and Packages pages — exactly what the user asked
     to remove ("i only want the dashboard to only appear in the
     main page"). On /dash itself the copy covered nothing: the
     panel is never detached while on /dash, a browser-tab switch
     leaves it mounted (v235), and the v251 synchronous unpark puts
     it back before the next paint on return. */
  function findMountPoint() {
    if (!isDashboardView()) return null;
    var el = document.querySelector('utilization.dashboard-utilization') ||
             document.querySelector('utilization');
    if (el && el.parentNode) return { el: el, mode: 'before' };
    return null;
  }

  /* v23.9.249: pin the panel width to its mount container, measured
     AFTER the layout settles and kept in sync afterwards — so the width
     is the same on first load and on every return from a task/Packages.
     The panel is `width: 100%` of its container, but it is mounted on the
     first mutation after a route change, while Angular is still rendering
     the dashboard and the page is still short: on Windows Chrome the
     classic scrollbar takes ~15px, so the right-hand column is a few px
     wider before COMO's data loads and the scrollbar appears, and nothing
     ever re-pinned the width afterwards. This helper fixes that:
     one requestAnimationFrame (one-shot settle, no polling) measures the
     mount container's content width — clientWidth minus horizontal
     padding, exactly what CSS `width: 100%` resolves to — and sets the
     panel's inline width to it; a ResizeObserver on the container
     re-applies it whenever the container resizes (layout settling,
     scrollbar appearing/disappearing, window resize), so a mount-time
     transient width is corrected as soon as the layout settles. The
     disconnect is stored as panel._cbtStopWidthAnchor (same pattern as
     _cbtStopResize) and is called in detachMainPanel() and cleared on
     every mount, so no observer outlives its panel. If the measured
     width is 0 the inline width is left alone and CSS width: 100%
     stands until the observer fires with a real size; without
     ResizeObserver the CSS width stands (no behaviour change). */
  function cbtAnchorPanelWidth(panel, parent) {
    try {
      panel = panel || document.getElementById('cbt-panel');
      if (!panel) return;
      if (typeof panel._cbtStopWidthAnchor === 'function') {
        try { panel._cbtStopWidthAnchor(); } catch(eWa0) {}
        panel._cbtStopWidthAnchor = null;
      }
      parent = parent || panel.parentNode;
      if (!parent) return;
      var sync = function() {
        try {
          /* v23.9.253: never write a width to a parked panel (an rAF
             scheduled just before a park used to fire afterwards), and
             drop the observer if its parent is gone. */
          if (!panel.isConnected || panel._cbtParked) return;
          if (parent.isConnected === false) {
            try { if (typeof panel._cbtStopWidthAnchor === 'function') panel._cbtStopWidthAnchor(); } catch(eDisc) {}
            panel._cbtStopWidthAnchor = null;
            return;
          }
          var cs = null;
          try { cs = getComputedStyle(parent); } catch(eCs) {}
          var w = parent.clientWidth || 0;
          if (cs) w -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
          if (w > 0 && panel.style.width !== (Math.round(w) + 'px')) panel.style.width = Math.round(w) + 'px';
        } catch(eSync) {}
      };
      if (typeof requestAnimationFrame === 'function') {
        try { requestAnimationFrame(sync); } catch(eRaf) { setTimeout(sync, 0); }
      } else {
        setTimeout(sync, 0);
      }
      if (typeof ResizeObserver === 'function') {
        try {
          var ro = new ResizeObserver(function() { sync(); });
          ro.observe(parent);
          panel._cbtStopWidthAnchor = function() { try { ro.disconnect(); } catch(eRo) {} };
        } catch(eObs) {}
      }
    } catch(eAnchor) {}
  }

  function injectPanel() {
    /* Only the dashboard view gets the board — not cart details,
       not Packages / Orders / Labor / Layout. */
    if (!isDashboardView()) { detachMainPanel(); return; }

    var existing = document.getElementById('cbt-panel');
    /* v23.9.251: a parked panel is connected (to the hidden park host) but
       NOT mounted — fall through and unpark it below instead of returning
       early. The flag/display are cleared only once the mount point
       exists (see the style reset below), so a failed mount leaves the
       panel parked and the retry chain re-runs injectPanel(). */
    var wasParked = !!(existing && existing._cbtParked);
    /* v23.9.256 (C8): the early return below used to run before the
       stale-twin removal further down, so a mounted DOM panel that is
       NOT the cached node persisted alongside the parked one. Remove
       the twin first — but only when the cached node exists and differs
       (never remove a working mounted panel when _panel2Ref is null). */
    if (existing && existing.isConnected && !wasParked && _panel2Ref && existing !== _panel2Ref) {
      try { existing.remove(); } catch(eStalePanel2) {}
      existing = null;
    }
    if (existing && existing.isConnected && !wasParked) return;
    /* v23.9.253: a DOM panel that is NOT the cached node (a stale twin
       from a second injection) is removed so two #cbt-panel nodes can
       never coexist. */
    if (existing && existing !== _panel2Ref) { try { existing.remove(); } catch(eStalePanel) {} }

    if (!_panel2Ref) {
      /* v23.9.253: only keep the built node if the attach succeeds — a
         throw halfway through attachPanelEvents used to leave a
         half-wired panel cached, so the toggle/theme/drag handlers were
         dead and attach was never retried. */
      var _builtPanel = null;
      try { _builtPanel = buildPanel(); attachPanelEvents(_builtPanel); _panel2Ref = _builtPanel; }
      catch(eAttachPanel) { _panel2Ref = null; return; }
    }

    var mount = findMountPoint();
    if (!mount) return;

    _panel2Ref.style.position = '';
    _panel2Ref.style.top = '';
    _panel2Ref.style.right = '';
    _panel2Ref.style.width = '';
    _panel2Ref.style.zIndex = '';
    /* v23.9.251: unpark — the mount point exists, so this insert is going
       ahead. Clear the parked flag and the parking display:none here (not
       at the top of the function) so a failed mount cannot strand the
       panel unparked-but-not-mounted. */
    _panel2Ref.style.display = '';
    try { _panel2Ref._cbtParked = false; } catch(eParkFlag) {}

    /* v23.9.243: go through the collapse hook first so the collapse
       closure (isCollapsed, read by the ▲/▼ handler) stays in sync with
       the DOM. The direct style writes below used to bypass it, so after
       a remount the first ▲/▼ click could do the wrong thing when the
       stored state had changed out-of-band (e.g. from another tab). The
       hook applies the same DOM state plus the saved height. */
    if (typeof _panel2Ref._cbtApplyCollapse === 'function') {
      try { _panel2Ref._cbtApplyCollapse(cbtMountCollapsed()); } catch(exHook) {} /* v23.9.247: never mount expanded during a run */
    } else {
    try {
      var savedH = localStorage.getItem('cbt_body_h');
      var collapsed0 = cbtMountCollapsed(); /* v23.9.247: never mount expanded during a run */
      var body0  = _panel2Ref.querySelector('#cbt-body');
      var tabs0  = _panel2Ref.querySelector('#cbt-tabs');
      var search0 = _panel2Ref.querySelector('#cbt-unified-search');
      var drag0 = _panel2Ref.querySelector('#cbt-drag-bottom');
      var collapse0 = _panel2Ref.querySelector('#cbt-collapse-btn');
      if (savedH && body0) {
        var h0 = parseFloat(savedH);
        body0.style.height    = h0 + 'px';
        body0.style.maxHeight = h0 + 'px';
      }
      if (collapsed0) {
        if (body0) { body0.style.display = 'none'; body0.style.minHeight = '0'; }
        if (tabs0) tabs0.style.display = 'none';
        if (search0) search0.style.display = 'none';
        if (drag0) drag0.style.display = 'none';
        if (collapse0) collapse0.textContent = '▼';
        _cbtPanelCollapsed = true;
      } else {
        if (body0) { body0.style.display = ''; if (!body0.style.minHeight || body0.style.minHeight === '0px') body0.style.minHeight = (parseFloat(savedH) || 350) + 'px'; }
        if (tabs0) tabs0.style.display = '';
        if (search0) search0.style.display = '';
        if (drag0) drag0.style.display = '';
        if (collapse0) collapse0.textContent = '▲';
        _cbtPanelCollapsed = false;
      }
    } catch(ex) {}
    }

    /* v23.9.253: the insert is the one unguarded DOM move in the unpark
       path — the parked flag was already cleared above, so if Angular
       replaced the mount parent between findMountPoint() and this line,
       the throw left the panel parked-but-flagged-mounted forever (every
       later check believed it was mounted). Restore the parked state on
       failure so the retry chain unparks it on the next tick. */
    try { mount.el.parentNode.insertBefore(_panel2Ref, mount.el); }
    catch(eInsert) {
      if (wasParked) { try { _panel2Ref._cbtParked = true; _panel2Ref.style.display = 'none'; } catch(eRepark) {} }
      return;
    }
    try { cbtAnchorPanelWidth(_panel2Ref, mount.el.parentNode); } catch(eAnchorMount) {}
    try { cbtEnsureBranding(); cbtStartBrandObserver(); } catch(eBrandMount) {}

    _mountFails = 0;              /* mounted successfully */
    try { applyUiScale(); } catch(ex) {}   /* restore the saved size */

    /* Only render the tab the user can actually see. Hidden tabs keep their
       data in storage/cache and render normally the moment the user clicks
       them. This removes a large burst of unnecessary DOM creation at startup. */
    /* v23.9.251: on an unpark the tab content is already rendered in
       the parked node — re-rendering it is the "loading" the user sees
       on return. While collapsed the body is hidden anyway, so skip the
       re-render and let the stats repaint below (persisted stats + a
       fresh fetch if stale) carry the visible strip. An expanded unpark
       still re-renders, so the visible tab is fresh. */
    if (!(wasParked && cbtIsPanelCollapsed())) {
      try { renderActiveSearchTab(); } catch(ex) { try { renderLive(); } catch(ex2) {} }
    }

    /* If the backend answered during the short mount window, make sure the
       freshly mounted Live table receives that cached data immediately. */
    if (activeTab === 'live' && taskCache.size) requestLiveRender();
    // Returning to the dashboard refreshes stats promptly after off-page polling pauses.
    /* v23.9.229: on a fresh reload _cbtStatsCurrent is null (in-memory
       only), so the strip used to sit at 0s/-- until the first stats
       fetch. Paint the last-known stats from storage synchronously
       first (only what was actually saved — no invented numbers),
       then re-read Tasks/Unassigned from the live DOM when it is
       available, then make sure a fresh fetch lands promptly. */
    if (!_cbtStatsCurrent || _cbtStatsCurrent.store !== STORE_ID) { try { cbtApplyPersistedStats(); } catch(eStatsCacheMount) {} }
    if (_cbtStatsCurrent && _cbtStatsCurrent.store===STORE_ID) { updateStats.apply(null,_cbtStatsCurrent.args); try { cbtUpdateTaskCounts(); } catch(eStatsRemount) {} }
    /* A remount (Packages -> dashboard, or a reload) fetches fresh stats
       when the stored numbers are older than the 10s stats interval;
       cbtEnsureFirstStatsFetch retries quickly while the app/session
       gates are not ready yet, instead of waiting for the interval. */
    try { cbtEnsureFirstStatsFetch(); } catch(eStatsFirstFetch) {}
    /* Reapply cached P-1-H highlights as soon as task rows return. */
    if (!cbtIsPanelCollapsed()) { try { p1hScheduleVisibleScan(); } catch(ex) {} } /* v23.9.227 */
  }

  /* Runs on an interval: if the panel is gone or was detached by an
     Angular re-render, rebuild and re-mount it automatically. */
  function panelHealthCheck() {
    cbtSchedulePackageFit();
    /* Anywhere but the dashboard view, the board stays hidden. */
    if (!isDashboardView()) { detachMainPanel(); _mountFails = 0; return; }

    var p = document.getElementById('cbt-panel');
    /* v23.9.251: a parked panel is connected but NOT mounted — fall through
       to injectPanel() so it is unparked, instead of returning early. */
    if (p && p.isConnected && !p._cbtParked) { _mountFails = 0; return; }

    injectPanel();

    if (!document.getElementById('cbt-panel')) {
      /* Anchor not on screen yet (or not a dashboard view) — just wait.
         Rebuilding the node wouldn't help and would lose panel state. */
      if (_mountFails < 1000) _mountFails++;
      /* Keep waiting/retrying in-place. Never reload the Amazon page. */
    }
  }

  /* Same idea for the Associate Search panel on task detail pages. */
  function taskPanelHealthCheck() {
    var onTaskPage = shouldShowSearchPanel();
    var tp = document.getElementById('cbt-tp');
    if (onTaskPage) {
      if (!tp || !tp.isConnected) injectTaskPanel();
    } else if (tp) {
      tp.remove();
    }
  }

  function setDashboardSearchTerm(value) {
    dashboardSearchTerm = value == null ? '' : String(value);
    liveSearchTerm = dashboardSearchTerm;
    historySearchTerm = dashboardSearchTerm;
    weeklySearchTerm = dashboardSearchTerm;
    namesSearchTerm = dashboardSearchTerm;
    hofSearchTerm = dashboardSearchTerm;
  }

  /* Name-only search: exact match first, then prefix matches, then contains.
     Rank badges are stamped before filtering and are never renumbered here. */
  function prioritizeNameMatches(list, term, getName) {
    term = (term || '').toLowerCase().trim();
    if (!term || !Array.isArray(list) || list.length < 2) return list;
    return list.map(function(item, idx){
      var name = String(getName(item) || '').toLowerCase();
      var score = name === term ? 0 : (name.indexOf(term) === 0 ? 1 : 2);
      return { item:item, idx:idx, score:score };
    }).sort(function(a,b){ return a.score - b.score || a.idx - b.idx; })
      .map(function(x){ return x.item; });
  }

  var _unifiedCountTimer = null;
  var _cbtVerifiedSearchTimer = null, _cbtVerifiedSearchTerm = '';
  /* v23.9.256 (L5c): the verified half of unified search (Today / Weekly /
     Saved Names, i.e. renderLiveSearch) runs on a 150 ms trailing timer;
     the Live table narrows instantly from taskCache via renderLive on the
     rAF tab render. An empty term still clears the results immediately. */
  function cbtScheduleVerifiedSearch(term) {
    _cbtVerifiedSearchTerm = term == null ? '' : String(term);
    if (_cbtVerifiedSearchTimer) { clearTimeout(_cbtVerifiedSearchTimer); _cbtVerifiedSearchTimer = null; }
    if (!_cbtVerifiedSearchTerm.trim()) {
      try { renderLiveSearch(''); } catch(e) {}
      return;
    }
    _cbtVerifiedSearchTimer = setTimeout(function(){
      _cbtVerifiedSearchTimer = null;
      if (activeTab !== 'live' || cbtIsPanelCollapsed()) return;
      try { renderLiveSearch(_cbtVerifiedSearchTerm); } catch(e2) {}
    }, 150);
  }
  /* v23.9.226: Names/Fastest set the exact search-match count when they
     render, because with chunked/capped rendering the DOM no longer holds
     every matching row when the badge is computed. */
  var _cbtUnifiedSearchCount = -1, _cbtUnifiedSearchCountTab = '';
  function requestUnifiedSearchCount() {
    if (cbtIsPanelCollapsed()) return; /* v23.9.227 */
    clearTimeout(_unifiedCountTimer);
    _unifiedCountTimer = setTimeout(updateUnifiedSearchCount, 0);
  }

  function updateUnifiedSearchCount() {
    var badge = document.getElementById('cbt-unified-search-count');
    if (!badge) return;
    var term = (dashboardSearchTerm || '').trim();
    if (!term) { badge.textContent = ''; badge.style.display = 'none'; return; }
    /* v23.9.226: use the render-time count when it belongs to the current
       tab; fall back to the DOM scan for Live/Today/Weekly. */
    if (_cbtUnifiedSearchCount >= 0 && _cbtUnifiedSearchCountTab === activeTab) {
      var _c = _cbtUnifiedSearchCount; _cbtUnifiedSearchCount = -1; _cbtUnifiedSearchCountTab = '';
      badge.textContent = _c + ' found';
      badge.style.display = 'block';
      return;
    }
    _cbtUnifiedSearchCount = -1; _cbtUnifiedSearchCountTab = '';
    var ids = { live:'cbt-live-view', history:'cbt-history-view', weekly:'cbt-weekly-view', hof:'cbt-hof-view', names:'cbt-names-view' };
    var view = document.getElementById(ids[activeTab] || 'cbt-live-view');
    if (!view) { badge.textContent = ''; badge.style.display = 'none'; return; }
    var seen = Object.create(null);
    var nodes = view.querySelectorAll('.cbt-assoc, .cbt-search-row-name, .cbt-name-cell');
    for (var i=0; i<nodes.length; i++) {
      /* v23.9.223: clone only when the node actually has junk children
         to strip — the common case is a plain name span, and cloning
         every name on every Live render was pure DOM churn. */
      var name;
      if (nodes[i].querySelector('.cbt-rank, .cbt-slow-alert, .cbt-copied-tag')) {
        var clone = nodes[i].cloneNode(true);
        var junk = clone.querySelectorAll('.cbt-rank, .cbt-slow-alert, .cbt-copied-tag');
        for (var j=0; j<junk.length; j++) junk[j].remove();
        name = (clone.textContent || '').trim().toLowerCase();
      } else {
        name = (nodes[i].textContent || '').trim().toLowerCase();
      }
      if (name && name !== '—') seen[name] = true;
    }
    var count = Object.keys(seen).length;
    badge.textContent = count + ' found';
    badge.style.display = 'block';
  }

  /* v23.9.226 — tab-switch lag: coalesce rapid tab clicks into one
     render. The visible tab still switches immediately in the click
     handler (highlight + view show/hide); only the heavy row rendering
     is deferred, and a second click while one is pending replaces it
     instead of queueing another full render. */
  var _cbtTabRenderHandle = null, _cbtTabRenderIsRaf = false;
  function cbtScheduleTabRender() {
    if (cbtIsPanelCollapsed()) { /* v23.9.227: a pending render dies with the collapse, not after it */
      if (_cbtTabRenderHandle !== null) {
        try {
          if (_cbtTabRenderIsRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(_cbtTabRenderHandle);
          else clearTimeout(_cbtTabRenderHandle);
        } catch(e) {}
        _cbtTabRenderHandle = null;
      }
      return;
    }
    if (_cbtTabRenderHandle !== null) {
      try {
        if (_cbtTabRenderIsRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(_cbtTabRenderHandle);
        else clearTimeout(_cbtTabRenderHandle);
      } catch(e) {}
      _cbtTabRenderHandle = null;
    }
    if (typeof requestAnimationFrame === 'function') {
      _cbtTabRenderIsRaf = true;
      _cbtTabRenderHandle = requestAnimationFrame(function(){
        _cbtTabRenderHandle = null;
        try { renderActiveSearchTab(); } catch(e) {}
      });
    } else {
      _cbtTabRenderIsRaf = false;
      _cbtTabRenderHandle = setTimeout(function(){
        _cbtTabRenderHandle = null;
        try { renderActiveSearchTab(); } catch(e) {}
      }, 16);
    }
  }

  /* v23.9.227 — expand = automatic catch-up. While collapsed, only the
     passive fetch/XHR capture saved data: completions were recorded into
     history by ingestItem/recordCompletedBatch, HOF batches were queued
     by hofRecordBatch, names were captured. Nothing rendered or polled.
     On ▼ the queued HOF batches flush, the day/week rollover is
     re-checked, every render cache is invalidated (HOF rows, sorted
     names, verified reports via one history-data-version bump), and one
     fresh Live snapshot is pulled — its first-seen-completed path
     (v23.9.225) records any cart that finished while collapsed — before
     the active tab renders fresh. No refresh, no extra click needed.
     The dedupe inside recordCompletedBatch (memo / previous-event
     compare / owner reconciliation) means a completion seen both by the
     passive capture and by this snapshot is still recorded once. */
  function cbtExpandCatchUp() {
    if (cbtIsPanelCollapsed()) return;
    try { cbtResetTodayForNewDay(); } catch(e) {}
    try { cbtFlushHofBatches(); } catch(e) {}
    try { cbtInvalidateHofRows(); } catch(e) {}
    try { cbtBumpNamesVersion(); } catch(e) {}
    try { cbtBumpHistoryDataVersion(); } catch(e) {}
    _cbtCatchUpPoll = true; /* one-time bypass of the collapsed guard in pollActiveTasks */
    try { pollActiveTasks(); } catch(e) {}
    try { fetchAndUpdate(); } catch(e) {}
    try { renderActiveSearchTab(); } catch(e) {}
  }

  function renderActiveSearchTab() {
    if (cbtIsPanelCollapsed()) return; /* v23.9.227: collapsed = off */
    if (activeTab === 'live') { renderLive(); cbtScheduleVerifiedSearch(dashboardSearchTerm); }
    else if (activeTab === 'history') renderHistory();
    else if (activeTab === 'weekly') renderWeekly();
    else if (activeTab === 'names') renderNames();
    else if (activeTab === 'hof') renderHallOfFame();
    requestUnifiedSearchCount();
  }

  function cbtHandleRunClick(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    /* Preserve Run/View/Stop behavior; native button activation also supports
       Enter and Space without adding competing keyboard/pointer handlers. */
    /* v23.9.247: snapshot the collapse state — opening the running view
       must never expand the panel, so re-assert it afterwards. */
    var _runClickWasCollapsed = false;
    try { _runClickWasCollapsed = cbtIsPanelCollapsed(); } catch(eCC) {}
    if (_afaRunning) {
      if (!_afaOverlay) { afaProgressView(_afaRunState && _afaRunState.mode); cbtReassertCollapsedIfWas(_runClickWasCollapsed); return; }
      _afaStop = true;
      afaSetBtn('⏹ Stopping…', true);
      var modalStop = document.querySelector('#cbt-afa-card [data-afa="stop"]');
      if (modalStop) { modalStop.textContent='⏹ Stopping…'; modalStop.disabled=true; }
      return;
    }
    try { afaConfirm(); }
    catch(error) {
      // A failed menu render must not look like an ignored click.
      try { console.error('COMO: could not open Cart Actions',error); } catch(ignore) {}
      afaShell('Cart Actions',
        '<div role="alert">Cart Actions could not open. No task action was started. Close this message and try Run again.</div>',
        '<button type="button" class="cbt-afa-act" data-afa="close">Close</button>');
      var close = _afaOverlay && _afaOverlay.querySelector('[data-afa="close"]');
      if (close) close.addEventListener('click',afaClose);
    }
    cbtReassertCollapsedIfWas(_runClickWasCollapsed);
  }
  function attachPanelEvents(panel2) {
    var unifiedSearch = panel2.querySelector('#cbt-unified-search-input');
    if (unifiedSearch) unifiedSearch.value = dashboardSearchTerm;
    panel2.querySelectorAll('.cbt-tab').forEach(function(tab) {
      tab.addEventListener('click', function() {
        panel2.querySelectorAll('.cbt-tab').forEach(function(t){t.classList.remove('active');});
        tab.classList.add('active');
        activeTab = tab.dataset.tab;
        /* Keep the same associate query while switching tabs. */
        setDashboardSearchTerm(dashboardSearchTerm);
        document.getElementById('cbt-live-view').style.display    = activeTab==='live'    ? '' : 'none';
        document.getElementById('cbt-history-view').style.display = activeTab==='history' ? '' : 'none';
        document.getElementById('cbt-weekly-view').style.display  = activeTab==='weekly'  ? '' : 'none';
        document.getElementById('cbt-names-view').style.display   = activeTab==='names'   ? '' : 'none';
        var hofView = document.getElementById('cbt-hof-view');
        if (hofView) hofView.style.display = activeTab==='hof' ? '' : 'none';
        /* v23.9.226: do NOT call hofPull() synchronously on a tab click —
           it is a no-op while sync is off, and a network round-trip on
           every Fastest click blocked the switch. Render from the cached
           rows immediately and refresh in the background. */
        if (activeTab==='hof') { try { cbtIdle(function(){ try { hofPull(); } catch(e) {} }, 700); } catch(e) {} }
        /* v23.9.226: coalesce rapid tab clicks into one render. */
        cbtScheduleTabRender();
        try { cbtEnsureBranding(); } catch(eBrandTab) {}

        /* A new computer should never sit on an empty Weekly/Today view while
           waiting for the 10-second background sync. Render cache instantly,
           then refresh shared Firebase data in the background. */
        if (activeTab === 'weekly' && (Date.now() - _lastWeeklyPullAt > 2500)) {
          try { syncWeeklyPull(); } catch(e2) {}
        } else if (activeTab === 'history' && (Date.now() - _lastHistoryPullAt > 2500)) {
          try { syncHistoryPull(); } catch(e3) {}
        }
      });
    });

    var afaBtn = panel2.querySelector('#cbt-afa-btn');
    if (afaBtn) afaBtn.addEventListener('click',cbtHandleRunClick);

    /* v23.9.276: header search button opens Search
       Package (moved out of the Run menu at the user's
       request, Dec 24, 2026). The header shows in both
       collapsed and expanded states. _cbtTrkOpenHook is
       assigned by the cbtTrk module at end of file;
       the click reads it at click time and checks
       before calling, so it cannot throw. */
    var searchBtn = panel2.querySelector('#cbt-search-btn');
    if (searchBtn) {
      var openSearchPackage = function() {
        if (typeof _cbtTrkOpenHook === 'function') {
          try { _cbtTrkOpenHook(); } catch (eTrkOpen) {}
        }
      };
      searchBtn.addEventListener('click', openSearchPackage);
      searchBtn.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openSearchPackage();
        }
      });
    }

    /* v23.9.84: restore the original VERTICAL dashboard length.
       Width stays exactly as before. The compact 240px default from older
       versions is migrated back to 350px once. If someone manually made the
       board taller than 350px, keep that larger custom height. */
    try {
      var restoreHeightKey = 'cbt_body_h_restore_v23944';
      if (!localStorage.getItem(restoreHeightKey)) {
        var savedBodyH = parseFloat(localStorage.getItem('cbt_body_h') || '350');
        if (!isFinite(savedBodyH) || savedBodyH <= 350) {
          localStorage.setItem('cbt_body_h', '350');
        }
        localStorage.setItem(restoreHeightKey, '1');
      }
    } catch(eRestore) {}

    /* v23.9.84: persist the dashboard's collapsed/open state across reloads. */
    var isCollapsed = false;
    try { isCollapsed = cbtMountCollapsed(); } catch(eCollapsedLoad) {} /* v23.9.247: never mount expanded during a run */
    var collapseBtn = panel2.querySelector('#cbt-collapse-btn');

    function applyMainCollapseState() {
      _cbtPanelCollapsed = isCollapsed; /* v23.9.227: the one flag every polling/render guard reads */
      var body = panel2.querySelector('#cbt-body');
      var tabs = panel2.querySelector('#cbt-tabs');
      var searchBar = panel2.querySelector('#cbt-unified-search');
      var drag = panel2.querySelector('#cbt-drag-bottom');
      var savedH = parseFloat(localStorage.getItem('cbt_body_h') || '350');
      if (!isFinite(savedH) || savedH < 350) savedH = 350;

      if (isCollapsed) {
        if (body) { body.style.display = 'none'; body.style.minHeight = '0'; }
        if (tabs) tabs.style.display = 'none';
        if (searchBar) searchBar.style.display = 'none';
        if (drag) drag.style.display = 'none';
        if (collapseBtn) collapseBtn.textContent = '▼';
      } else {
        if (body) {
          body.style.display = '';
          body.style.height = savedH + 'px';
          body.style.maxHeight = savedH + 'px';
          body.style.minHeight = savedH + 'px';
        }
        if (tabs) tabs.style.display = '';
        if (searchBar) searchBar.style.display = '';
        if (drag) drag.style.display = '';
        if (collapseBtn) collapseBtn.textContent = '▲';
      }
    }

    /* v23.9.234: expose the collapse applier on the node so a switch-away
       collapse goes through the same path as the ▲ button. */
    panel2._cbtApplyCollapse = function(collapsed) { isCollapsed = !!collapsed; applyMainCollapseState(); };

    applyMainCollapseState();

    collapseBtn.addEventListener('click', function() {
      /* v23.9.227: ▲ collapses on the FIRST click, always. The old
         shrink-first-to-350 step meant a manually enlarged board needed
         two clicks to actually close, so "close" never felt like off.
         The saved height is kept, so expanding restores it. */
      if (isCollapsed) {
        isCollapsed = false;
        /* v23.9.247: a manual expand during a run is the user's own
           choice — remember it so a remount during THIS run does not
           collapse the panel back on him. */
        try { if (typeof _afaRunning !== 'undefined' && _afaRunning) _cbtManualExpandDuringRun = true; } catch(eME) {}
        try { localStorage.setItem('cbt_panel_collapsed', '0'); } catch(ex) {}
        applyMainCollapseState();
        cbtExpandCatchUp();
      } else {
        isCollapsed = true;
        _cbtManualExpandDuringRun = false;
        try { localStorage.setItem('cbt_panel_collapsed', '1'); } catch(ex) {}
        applyMainCollapseState();
      }
    });

    var isDark = localStorage.getItem('cbt_dark') !== 'false';
    var themeBtn = panel2.querySelector('#cbt-theme-btn');
    function applyTheme() {
      if (isDark) { panel2.classList.add('dark'); themeBtn.textContent = '☀️'; }
      else { panel2.classList.remove('dark'); themeBtn.textContent = '🌙'; }
    }
    applyTheme();
    themeBtn.addEventListener('click', function() {
      isDark = !isDark;
      try { localStorage.setItem('cbt_dark', isDark); } catch(e) {}
      applyTheme();
      try { applyPopupTheme(); } catch(e) {}
    });

    applyUiScale();
    var dragStartY = 0, dragStartH = 350, dragContentH = 350, resizedH = null;
    var resizeBody = null, resizeTabs = null, resizeSearch = null;
    panel2._cbtStopResize = cbtBindMouseDrag(panel2.querySelector('#cbt-drag-bottom'), function(e) {
      dragStartY = e.clientY;
      resizeBody = panel2.querySelector('#cbt-body');
      if (!resizeBody) return false;
      dragStartH = resizeBody.offsetHeight || 350;
      dragContentH = resizeBody.scrollHeight || 9999;
      resizeTabs = panel2.querySelector('#cbt-tabs');
      resizeSearch = panel2.querySelector('#cbt-unified-search');
      resizedH = null;
      e.stopPropagation();
    }, function(e) {
      var newH = Math.min(dragContentH, Math.max(350, dragStartH + (e.clientY - dragStartY) / (HEADER_FIXED_SCALE * _uiScale)));
      if (newH === resizedH) return;
      resizedH = newH;
      resizeBody.style.height = newH + 'px';
      resizeBody.style.maxHeight = newH + 'px';
      resizeBody.style.minHeight = newH + 'px';
      if (resizeTabs) resizeTabs.style.display = '';
      if (resizeSearch) resizeSearch.style.display = '';
    }, function() {
      if (resizedH !== null) { try { localStorage.setItem('cbt_body_h', resizedH); } catch(ex) {} }
      resizeBody = resizeTabs = resizeSearch = null;
    }, function(){ return panel2.isConnected; });

    try {
      var savedH = localStorage.getItem('cbt_body_h');
      if (savedH) {
        var body = panel2.querySelector('#cbt-body');
        var h = parseFloat(savedH);
        if (body) { body.style.height = h + 'px'; body.style.maxHeight = h + 'px'; }
      }
      /* Height restoration must never override the persisted collapsed state. */
      applyMainCollapseState();
    } catch(ex) {}



    document.addEventListener('click', function(e) {
      if (e.target.id === 'cbt-unified-search-clear') {
        var inp = document.getElementById('cbt-unified-search-input');
        if (inp) inp.value = '';
        setDashboardSearchTerm('');
        renderActiveSearchTab();
        if (inp) inp.focus();
      }

    });

    /* v23.9.257: profile view removed — no document click/keydown
       listener opens a profile from a name anywhere. (The visibilitychange
       listener here only re-rendered the open profile, so it goes too.) */

    document.addEventListener('input', function(e) {
      if (e.target.id === 'cbt-unified-search-input') {
        setDashboardSearchTerm(e.target.value);
        /* v23.9.243: schedule the re-render (rAF, coalesced) instead of
           re-rendering the active tab synchronously on every keystroke —
           each keystroke used to rebuild the Names/Today/Weekly tables and
           re-walk the history blobs. Live still filters live because the
           Live row patch runs on the search term directly, so typing still
           narrows the Live table without a full render. */
        cbtScheduleTabRender();
      }
    });

    document.addEventListener('click', function(e) {
      var th = e.target.closest('.cbt-sortable');
      if (th && document.getElementById('cbt-weekly-table') && document.getElementById('cbt-weekly-table').contains(th)) {
        var key=th.dataset.sort;
        if(weeklySortKey===key){weeklySortAsc=!weeklySortAsc;}else{weeklySortKey=key;weeklySortAsc=false;}
        renderWeekly();
      }
      th = e.target.closest('.cbt-sortable-live');
      if (th && document.getElementById('cbt-table') && document.getElementById('cbt-table').contains(th)) {
        var key2=th.dataset.sort;
        /* liveSortKey starts as 'rate', so without the liveSortUser flag the
           very first Bags/min click fell into the "same key" branch and
           sorted ascending instead of descending. */
        if (liveSortUser && liveSortKey === key2) { liveSortAsc = !liveSortAsc; }
        else { liveSortKey = key2; liveSortAsc = false; liveSortUser = true; }
        renderLive();
      }
      th = e.target.closest('.cbt-sortable-hist');
      if (th && document.getElementById('cbt-hist-table') && document.getElementById('cbt-hist-table').contains(th)) {
        var key3=th.dataset.sort;
        if(historySortKey===key3){historySortAsc=!historySortAsc;}else{historySortKey=key3;historySortAsc=false;}
        renderHistory();
      }
    });
  }

  /* ── Live Search — searches across Today and Weekly ── */
  function renderLiveSearch(term) {
    var resultsEl = document.getElementById('cbt-live-results');
    if (!resultsEl) return;
    if (!term || term.trim() === '') { resultsEl.innerHTML = ''; requestUnifiedSearchCount(); return; }
    term = term.toLowerCase().trim();
    var html = '';
    var shown = new Set();

    var history = cbtVerifiedToday(), histEntries = Object.values(history).filter(function(e){ return e.assoc && e.assoc.toLowerCase().indexOf(term) !== -1; });
    histEntries = prioritizeNameMatches(histEntries, term, function(e){ return e.assoc; });
    if (histEntries.length > 0) {
      html += '<div class="cbt-search-result-section">TODAY</div>';
      histEntries.forEach(function(e) {
        shown.add(e.assoc.toLowerCase());
        var rateCls = e.avgRate >= WARN_RATE ? 'good' : e.avgRate >= ALERT_RATE ? 'warn' : 'alert';
        html += '<div class="cbt-search-row"><span class="cbt-search-row-name">' + afaEsc(e.assoc) + '</span>' +
        '<span class="cbt-search-row-mid"><span style="display:inline-block;width:45px;text-align:right;">' + e.runs + '</span> runs | <span style="display:inline-block;width:50px;text-align:left;">' + e.totalPkgs + '</span> pkgs</span>' +
        '<span class="cbt-search-row-rate"><span class="cbt-hist-rate ' + rateCls + '">' + e.avgRate.toFixed(1) + '</span></span></div>';
      });
    }

    var weekly = cbtVerifiedWeek(), agg = {};
    for (var dk of Object.keys(weekly)) {
      for (var a of Object.keys(weekly[dk])) {
        if (a.toLowerCase().indexOf(term) === -1) continue;
        if (!agg[a]) agg[a] = { assoc:a, totalPkgs:0, totalSec:0, runs:0, daysSet:new Set() };
        agg[a].totalPkgs += weekly[dk][a].totalPkgs;
        agg[a].totalSec  += weekly[dk][a].totalSec;
        agg[a].runs      += weekly[dk][a].runs;
        agg[a].daysSet.add(dk);
      }
    }
    var weeklyEntries = prioritizeNameMatches(Object.values(agg), term, function(e){ return e.assoc; });
    if (weeklyEntries.length > 0) {
      html += '<div class="cbt-search-result-section">WEEKLY</div>';
      weeklyEntries.forEach(function(e) {
        shown.add(e.assoc.toLowerCase());
        var avgRate = e.totalSec > 0 ? e.totalPkgs / (e.totalSec / 60) : 0; /* v23.9.256 (R10): divide-by-zero guard */
        var rateCls = avgRate >= WARN_RATE ? 'good' : avgRate >= ALERT_RATE ? 'warn' : 'alert';
        html += '<div class="cbt-search-row"><span class="cbt-search-row-name">' + afaEsc(e.assoc) + '</span>' +
        '<span class="cbt-search-row-mid"><span style="display:inline-block;width:45px;text-align:right;">' + e.daysSet.size + '</span> days | <span style="display:inline-block;width:50px;text-align:left;">' + e.totalPkgs + '</span> pkgs</span>' +
        '<span class="cbt-search-row-rate"><span class="cbt-hist-rate ' + rateCls + '">' + (isFinite(avgRate) ? avgRate.toFixed(1) : '—') + '</span></span></div>';
      });
    }

    html += savedNamesSearchHTML(term, shown);

    if (html === '') html = '<div style="text-align:center;color:#aaa;padding:10px;font-style:italic;font-size:14px;">No results found for "' + term + '"</div>';
    setHTML(resultsEl, html);
    requestUnifiedSearchCount();
  }

  /* The arrow was baked into the header markup and never moved. Redraw it
     on whichever column is active, pointing the way the list is ordered. */
  var LIVE_SORT_LABELS = { assoc: 'Associate', elapsed: 'Elapsed', rate: 'Bags/min' };
  function updateLiveSortHeaders() {
    var table = document.getElementById('cbt-table');
    if (!table) return;
    var ths = table.querySelectorAll('.cbt-sortable-live');
    for (var i = 0; i < ths.length; i++) {
      var th = ths[i];
      var k = th.dataset ? th.dataset.sort : th.getAttribute('data-sort');
      var base = LIVE_SORT_LABELS[k] ||
                 (th.textContent || '').replace(/[\u25B2\u25BC]/g, '').trim();
      var arrow = (k === liveSortKey) ? (liveSortAsc ? ' \u25B2' : ' \u25BC') : '';
      var next = base + arrow;
      if (th.textContent !== next) th.textContent = next;
    }
  }

  function lockLiveRowGeometry() {
    var table = document.getElementById('cbt-table');
    if (table && !table.classList.contains('cbt-live-geometry')) table.classList.add('cbt-live-geometry');
  }

  function cbtPatchLiveRows(tbody, views) {
    /* v23.9.224: keyed patch — MOVE existing <tr> nodes into the new order
       (insertBefore moves a node, it does not recreate it), update elapsed /
       rate text and classes in place, create a node only for a new key, and
       remove nodes whose key is gone. Previously any reorder fell back to a
       full setHTML rebuild, which recreated every row (and its listeners /
       focus / hover state) on almost every snapshot, because rows re-sort
       by bags/min as rates change. The full-rebuild fallback in renderLive
       is kept only when this patch cannot validate a row.
       v23.9.225 (audit I1/I2): the patch never compared the associate name
       or cart ref, so a reused cart ref kept showing the old cart's identity
       with the new cart's elapsed/rate. Update those cells in place. And
       duplicate Live keys collapse two rows into one — force a full rebuild
       instead of silently hiding a row. */
    var byKey = Object.create(null), i, row, key;
    for (i = 0; i < tbody.children.length; i++) {
      row = tbody.children[i];
      key = row.getAttribute('data-cbt-live-key');
      if (key && !byKey[key]) byKey[key] = row;
    }
    var seenKeys = Object.create(null);
    for (i = 0; i < views.length; i++) {
      if (seenKeys[views[i].key]) return false;
      seenKeys[views[i].key] = true;
    }
    var parts = [];
    for (i = 0; i < views.length; i++) {
      var v = views[i];
      row = byKey[v.key];
      if (row) {
        var elapsed = row.querySelector('.cbt-elapsed'), rate = row.querySelector('.cbt-rate');
        var slot = row.querySelector('.cbt-live-status-slot');
        var assocEl = row.querySelector('.cbt-assoc'), refEl = row.querySelector('.cbt-ref');
        if (!elapsed || !rate || !slot || !assocEl || !refEl) return false;
        parts.push({row: row, elapsed: elapsed, rate: rate, slot: slot, assocEl: assocEl, refEl: refEl});
      } else {
        if (!v.rowHtml) return false;
        var tmp = document.createElement('tbody');
        tmp.innerHTML = v.rowHtml;
        row = tmp.firstChild;
        if (!row || row.tagName !== 'TR') return false;
        var elapsed2 = row.querySelector('.cbt-elapsed'), rate2 = row.querySelector('.cbt-rate');
        var slot2 = row.querySelector('.cbt-live-status-slot');
        var assocEl2 = row.querySelector('.cbt-assoc'), refEl2 = row.querySelector('.cbt-ref');
        if (!elapsed2 || !rate2 || !slot2 || !assocEl2 || !refEl2) return false;
        parts.push({row: row, elapsed: elapsed2, rate: rate2, slot: slot2, assocEl: assocEl2, refEl: refEl2});
      }
    }
    function attr(node, k, value) { value = String(value); if (node.getAttribute(k) !== value) node.setAttribute(k, value); }
    for (var j = 0; j < views.length; j++) {
      var vv = views[j], pp = parts[j];
      attr(pp.elapsed, 'class', 'cbt-elapsed ' + vv.elCls);
      attr(pp.elapsed, 'data-start', vv.start);
      attr(pp.elapsed, 'data-live', vv.live);
      attr(pp.elapsed.parentElement, 'title', vv.timeTitle);
      if (pp.elapsed.textContent !== vv.elTxt) pp.elapsed.textContent = vv.elTxt;
      attr(pp.rate, 'class', 'cbt-rate ' + vv.rateCls);
      attr(pp.rate, 'title', vv.rateTitle);
      if (pp.rate.textContent !== vv.rateTxt) pp.rate.textContent = vv.rateTxt;
      var display = vv.slow ? '' : 'none';
      if (pp.slot.style.display !== display) pp.slot.style.display = display;
      if (vv.assoc != null && pp.assocEl.textContent !== vv.assoc) pp.assocEl.textContent = vv.assoc;
      if (vv.ref != null && pp.refEl.textContent !== vv.ref) pp.refEl.textContent = vv.ref;
    }
    /* Move (or insert) each row into its new position, in view order —
       but only rows that are not already there. An unconditional append
       would re-insert every row on every snapshot and wake the
       document-wide MutationObservers for no visible change. */
    for (i = 0; i < parts.length; i++) {
      if (tbody.children[i] !== parts[i].row) tbody.insertBefore(parts[i].row, tbody.children[i] || null);
    }
    // Drop rows whose key is no longer live — and any duplicate row for a
    // key that is still live (a second <tr> for the same key is a stale copy).
    var liveKeys = Object.create(null);
    for (i = 0; i < views.length; i++) liveKeys[views[i].key] = true;
    var seenDom = Object.create(null);
    for (i = tbody.children.length - 1; i >= 0; i--) {
      var dk = tbody.children[i].getAttribute('data-cbt-live-key');
      if (!liveKeys[dk] || seenDom[dk]) tbody.removeChild(tbody.children[i]);
      else seenDom[dk] = true;
    }
    // The DOM now differs from the last full HTML write.
    tbody._cbtLastHTML = null;
    return true;
  }

  function renderLive() {
    if (cbtIsPanelCollapsed()) return; /* v23.9.227 */
    var tbody=document.querySelector('#cbt-tbody'), empty=document.querySelector('#cbt-empty');
    if (!tbody||!empty) return;
    var lowerTerm = liveSearchTerm ? liveSearchTerm.toLowerCase() : '';
    // Compute each row's stats once — previously computeRow ran inside the sort
    // comparator (O(n log n) calls) and again in the render loop.
    var rows=[]; var liveAttemptKeys=new Set(); taskCache.forEach(function(d){
      if(cbtIsLiveBatch(d)) {
        liveAttemptKeys.add(String(STORE_ID)+'|'+String(d.jobId || d.id || d.shortClientRef || ''));
        if (lowerTerm) {
          var name = (d.associateId||d.associate||d.driverAssignment||d.shortClientRef||'').toLowerCase();
          if (name.indexOf(lowerTerm) === -1) return;
        }
        rows.push({ d: d, r: cbtComputeLiveRow(d) });
      }
    });
    /* v23.9.223: liveAttemptKeys is built in the rows pass above, so
       taskCache is walked once per render instead of twice. */
    _cbtCurrentAttempts.forEach(function(v,k){if(!liveAttemptKeys.has(k))_cbtCurrentAttempts.delete(k);});
    /* While the user is explicitly sorting by Bags/min, the LOW-first
       grouping is suspended — otherwise LOW rows stayed pinned at the top in
       their own fixed order and clicking the column appeared to do nothing.
       Every other time, LOW batchers still float to the top as before. */
    var groupLowFirst = !(liveSortUser && liveSortKey === 'rate');
    rows.sort(function(A,B){
      var a=A.d, b=B.d, ra=A.r, rb=B.r;
      if (groupLowFirst) {
        var slowA = ra.scanRate && ra.scanRate < ALERT_RATE && (ra.elapsedSec||0) > 120;
        var slowB = rb.scanRate && rb.scanRate < ALERT_RATE && (rb.elapsedSec||0) > 120;
        if (slowA && !slowB) return -1;
        if (!slowA && slowB) return 1;
        if (slowA && slowB) return (ra.scanRate||0) - (rb.scanRate||0);
      }
      var va, vb;
      if(liveSortKey==='assoc'){va=(a.associateId||a.associate||'').toLowerCase();vb=(b.associateId||b.associate||'').toLowerCase();return liveSortAsc?va.localeCompare(vb):vb.localeCompare(va);}
      else if(liveSortKey==='rate'){
        /* rows with no rate yet always sink to the bottom, whichever
           direction is active, so they never disturb the ordering */
        var hasA = (ra.scanRate != null && !isNaN(ra.scanRate));
        var hasB = (rb.scanRate != null && !isNaN(rb.scanRate));
        if (hasA && !hasB) return -1;
        if (!hasA && hasB) return 1;
        if (!hasA && !hasB) return 0;
        va = ra.scanRate; vb = rb.scanRate;      /* decimals compare fine */
      }
      else{va=ra.elapsedSec||0;vb=rb.elapsedSec||0;}
      return liveSortAsc?va-vb:vb-va;
    });
    updateLiveSortHeaders();
    if(rows.length===0){tbody._cbtLiveStructure = null;setHTML(tbody,'');empty.style.display='block';
      empty.textContent = _cbtLiveSnapshotReady ? 'No active batching tasks' : 'Loading live data…';
      var body2=document.querySelector('#cbt-body');
      if(body2&&!body2.style.height){body2.style.height='350px';body2.style.maxHeight='350px';}
      return;}

    empty.style.display='none';
    var html='', views=[];
    for(var i=0;i<rows.length;i++){
      /* v23.9.256 (R9): one bad row must not abort the whole Live render —
         skip it, exactly like the v253 tickLive / cbtUpdateTaskCounts
         pattern. */
      try {
      var data=rows[i].d,assoc=data.associateId||data.associate||data.driverAssignment||data.shortClientRef,shortRef=data.shortClientRef,r=rows[i].r;
      var elMin=r.elapsedSec!=null?r.elapsedSec/60:0;
      var elCls=r.elapsedSec!=null?(elMin>=ALERT_ELAPSED_MIN?'alert':elMin>=WARN_ELAPSED_MIN?'warn':''):'';
      var elTxt=r.elapsedSec!=null?fmt(r.elapsedSec):'--:--';
      var rateCls=r.scanRate!=null?(r.scanRate<ALERT_RATE?'alert':r.scanRate<WARN_RATE?'warn':''):'pending';
      var rateTxt=r.scanRate!=null?r.scanRate.toFixed(1):'\u2014';
      var rateTitle =
        r.rateSource==='paused' ? 'Paused — no package batched for 3+ minutes; elapsed is frozen until work resumes' :
        r.rateSource==='api-full-span' ? 'Rate: packages batched / full BATCHING elapsed time' :
        r.rateSource==='observed-delta' ? 'Rate fallback: package increase observed by this dashboard' :
        r.rateSource==='invalid-api-span' ? 'Rate hidden: API timing/count combination produced an invalid spike' :
        'Rate pending until enough trusted timing/progress is available';
      var slow=!!(r.scanRate!==null&&r.scanRate<ALERT_RATE&&r.elapsedSec>120&&!r.paused);
      var slowAlert='<span class="cbt-live-status-slot"'+(slow?'':' style="display:none"')+'><span class="cbt-slow-alert">⚠ SLOW</span></span>';
      var rowKey=String(data.jobId || data.id || shortRef || '')+'|'+String(assoc);
      /* v23.9.224: each view carries its row HTML so cbtPatchLiveRows
         can create a node for a genuinely new key instead of rebuilding
         the whole table. Row keys, classes, titles and the SLOW badge
         are unchanged. */
      var rowHtml='<tr data-cbt-live-key="'+afaEsc(rowKey)+'"><td><span class="cbt-cw"><span class="cbt-cw-top"><span class="cbt-assoc">'+afaEsc(assoc)+'</span>'+slowAlert+'</span><span class="cbt-ref">'+afaEsc(shortRef)+'</span></span></td>';
      rowHtml+='<td title="'+afaEsc(r.timeTitle || '')+'"><span class="cbt-elapsed '+elCls+'" data-start="'+(r.startMs||'')+'" data-live="'+((r.inProgress&&!r.paused)?'1':'0')+'">'+elTxt+'</span></td>';
      rowHtml+='<td><span class="cbt-rate '+rateCls+'" title="'+rateTitle+'">'+rateTxt+'</span></td></tr>';
      views.push({key:rowKey,elCls:elCls,elTxt:elTxt,start:r.startMs||'',live:(r.inProgress&&!r.paused)?'1':'0',
        timeTitle:r.timeTitle||'',rateCls:rateCls,rateTxt:rateTxt,rateTitle:rateTitle,slow:slow,assoc:assoc,ref:shortRef,paused:!!r.paused,rowHtml:rowHtml});
      html+=rowHtml;
      } catch(eLiveRow) {}
    }
    var structure = html.replace(/(<span class="cbt-elapsed [^"]*" data-start="[^"]*" data-live="[^"]*">)[^<]*(<\/span>)/g, '$1$2');
    if (tbody._cbtLiveStructure !== structure) {
      tbody._cbtLiveStructure = structure;
      if (!cbtPatchLiveRows(tbody,views)) {
        setHTML(tbody, html);
        lockLiveRowGeometry();
      }
    } else tickLive();
    requestUnifiedSearchCount();
  }

  function cbtHasPerformanceData(entry) {
    if (!entry || typeof entry !== 'object') return false;
    return ['runs','totalPkgs','totalSec','bestRate','lastRate','totalMissing','totalExpected'].some(function(key){
      var value = Number(entry[key]); return isFinite(value) && value > 0;
    });
  }

  function cbtVerifiedToday() {
    return cbtVerifiedReports({[todayStr()]:getDisplayHistory()},false).days[todayStr()] || {};
  }
  function cbtVerifiedWeek() {
    return cbtVerifiedReports(getDisplayWeekly(),true).days;
  }
  function cbtVerifiedReportNote(report) {
    var note = 'Verified unique cart completions only. ' + report.legacyAssociates +
      ' associate records contain unverifiable legacy totals; retained but excluded. ' +
      report.excludedEvents + ' out-of-period or invalid event copies excluded.';
    /* v23.9.225 (audit G1): sync is off, so Today/Weekly show only this
       device's carts. Say so in the summary note instead of letting the
       board look like a whole-store report. Totals are unchanged. */
    try { if (typeof syncEnabled === 'function' && !syncEnabled()) note += ' Reports are this device only while sync is off.'; } catch(eSyncNote) {}
    return note;
  }

  /* v23.9.224: history data version — bumps only when history/weekly
       data actually changes (cbtBumpHistoryDataVersion, called from the
       save* functions and the cross-tab storage handler). The verified
       cache used to key on _cbtProfileRevision, which increments on every
       profile refresh, AND on the slices object identity via a WeakMap —
       getDisplayHistory/getDisplayWeekly build a fresh object every 1.5s,
       so the cache almost never hit and every profile open re-verified
       ALL associates' history. Scoping the verification to one associate
       was rejected: the same cart id can appear under two associates, and
       only the full owner-resolution pass knows which copy is the winner,
       so a scoped pass could change that associate's verified totals.
       Keying on the data version instead keeps the full, exact
       verification and lets it actually hit. */
  var _cbtHistoryDataVersion = 0;
  /* v23.9.232 (verified, no behaviour change): Live-only
     snapshots do NOT bump this version. cbtApplyLiveSnapshot
     batches its writes through cbtRunDataBatch, which only
     calls saveHistory/saveWeekly when a completion was
     actually recorded (dirty flag); a snapshot with no new
     completion saves nothing, so the verified-report cache
     (10s TTL, keyed by this version) is not invalidated
     and cbtVerifiedReports is not re-run. Only real history
     writes (the save* functions), migrations, the cross-tab
     storage handler and the expand catch-up bump it. */
  function cbtBumpHistoryDataVersion() {
    _cbtHistoryDataVersion++;
    /* v23.9.225: the v224 cache is a plain object keyed by data version, so
       every save left a full verified result behind for the whole session.
       Prune it on bump — keep only the current version's entries. */
    try {
      if (typeof _cbtVerifiedReportCacheByKey !== 'undefined' && _cbtVerifiedReportCacheByKey) {
        var keep = '|' + _cbtHistoryDataVersion;
        Object.keys(_cbtVerifiedReportCacheByKey).forEach(function(k){
          if (k.indexOf(keep, k.length - keep.length) === -1) delete _cbtVerifiedReportCacheByKey[k];
        });
      }
    } catch(e) {}
  }
  var _cbtVerifiedReportCacheByKey = Object.create(null);
  /* v23.9.253: server-anchored wall time WITHOUT the monotonic clamp
     cbtNowMs applies for elapsed timers. Used only for the "event dated
     in the future" validity check below: after a device clock jumps
     forward and back, the clamped clock stays at the forward value and
     a genuinely future-dated event would pass the filter. A 5-minute
     grace (the same window recordCompletedBatch treats as a credible
     end time) keeps a just-recorded cart from being excluded while a
     corrected clock catches up. The typeof guards keep this safe when
     the function is extracted alone in a test harness. */
  function cbtWallNowMs() {
    var now;
    if (typeof _cbtClockAnchorServerMs !== 'undefined' && _cbtClockAnchorServerMs != null &&
        typeof _cbtClockAnchorPerfMs !== 'undefined' && _cbtClockAnchorPerfMs != null &&
        typeof cbtPerfNow === 'function') {
      now = _cbtClockAnchorServerMs + (cbtPerfNow() - _cbtClockAnchorPerfMs);
    } else {
      now = Date.now();
    }
    return isFinite(now) ? now : Date.now();
  }
  function cbtVerifiedReports(slices, weekly) {
    var days={}, owners=new Map(), legacy=new Set(), excluded=0;
    var tz=getStoreTimezone(), currentDay=todayStr(), now=cbtNowMs(), nowWall=cbtWallNowMs();
    var source=weekly?slices:(slices && slices[currentDay]) || slices;
    var cacheKey=String(STORE_ID)+'|'+tz+'|'+currentDay+'|'+weekly+'|'+_cbtHistoryDataVersion;
    var cached=_cbtVerifiedReportCacheByKey[cacheKey];
    if(cached && now>=cached.at && now-cached.at<10000)return cached.value;
    var dateFmt=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric'});
    Object.keys(slices || {}).forEach(function(bucket) {
      Object.keys(slices[bucket] || {}).forEach(function(name) {
        var row=slices[bucket][name];
        if (!row || typeof row!=='object') return;
        var assoc=cbtAssociateKey(row.assoc || name);
        if (!assoc) return;
        var base=cbtPerformanceLegacy(row);
        if (CBT_TOTAL_FIELDS.some(function(field){return base[field]>0;})) legacy.add(assoc);
        Object.keys(row._cbtEvents || {}).forEach(function(id) {
          if(!cbtEventStoreMatches(id)){excluded++;return;}
          var e=row._cbtEvents[id];
          if (!e || typeof e!=='object') {excluded++;return;}
          var at=Number(e.endAt || e.at), sec=Number(e.sec), pkgs=Number(e.pkgs);
          if(e.startAt!=null){
            var start=Number(e.startAt);
            if(!isFinite(start) || start<=0 || start>=at){excluded++;return;}
            sec=(at-start)/1000;
          }
          var rate=pkgs*60/sec;
          if (!isFinite(at) || at<=0 || at>nowWall + 5*60*1000 || isNaN(new Date(at).getTime()) ||
              !isFinite(sec) || sec<5 || !isFinite(pkgs) || pkgs<=0 ||
              !isFinite(rate) || rate>CBT_MAX_VALID_RATE) {excluded++;return;}
          var day=dateFmt.format(new Date(at));
          var normalized=Object.assign({},e,{at:at,endAt:at,sec:sec});
          var revision=Number(e.revision) || at, previous=owners.get(id);
          var order=previous?cbtCompareCompletion(normalized,previous.event):1;
          if (!previous || order>0 ||
              (order===0 && assoc.localeCompare(previous.assoc)<0)) {
            owners.set(id,{assoc:assoc,day:day,revision:revision,event:normalized});
          }
        });
      });
    });
    owners.forEach(function(item,id) {
      if(weekly ? !cbtIsDateInCurrentWeek(item.day) : item.day!==currentDay){excluded++;return;}
      var day=days[item.day] || (days[item.day]={});
      var row=day[item.assoc] || (day[item.assoc]={assoc:item.assoc,_cbtLegacy:{},_cbtEvents:{}});
      row._cbtEvents[id]=item.event;
    });
    /* v23.9.242: archived aggregates. A past day's live row
       carries no per-cart events any more — only light totals
       in _cbtLegacy, marked _cbtArchivedAggregate. Without
       this, verified days would drop those days entirely and
       Weekly would lose the whole earlier week at the first
       rollover. Fold the archived totals back in for marked
       rows only: unmarked legacy-only rows keep the old
       behaviour (untracked, not counted here). The marker's
       legacy is exactly the archived portion, so merging it
       under live events recorded for that day later cannot
       double-count. */
    Object.keys(slices || {}).forEach(function(bucket) {
      Object.keys(slices[bucket] || {}).forEach(function(name) {
        var row = slices[bucket][name];
        if (!row || typeof row !== 'object' || !row._cbtArchivedAggregate) return;
        var assoc = cbtAssociateKey(row.assoc || name);
        if (!assoc) return;
        var base = cbtPerformanceLegacy(row);
        if (!CBT_TOTAL_FIELDS.some(function(field){ return base[field] > 0; })) return;
        var day = weekly ? bucket : currentDay;
        if (weekly && !cbtIsDateInCurrentWeek(day)) return;
        if (!weekly && day !== currentDay) return;
        var existing = (days[day] && days[day][assoc]) || null;
        if (existing) {
          days[day][assoc] = cbtMergePerformance(existing, {assoc:assoc, _cbtLegacy:base, _cbtEvents:{}}, false);
        } else {
          if (!days[day]) days[day] = {};
          days[day][assoc] = {assoc:assoc, _cbtLegacy:base, _cbtEvents:{}};
        }
      });
    });
    Object.keys(days).forEach(function(day) {
      Object.keys(days[day]).forEach(function(assoc) {
        days[day][assoc]=cbtMergePerformance({},days[day][assoc],true);
      });
    });
    var result={days:days,legacyAssociates:legacy.size,excludedEvents:excluded};
    _cbtVerifiedReportCacheByKey[cacheKey]={key:cacheKey,at:now,value:result};
    return result;
  }

  /* v23.9.232 — chunked row painting for Today/Weekly (same shape
     as Names, v23.9.226). The full row list is sorted and searched
     first; only the first 100 rows are painted synchronously and
     the rest append in idle chunks (~50 rows each), so a store
     with hundreds of associates never blocks the main thread on
     one giant innerHTML. Search still filters the FULL list. A
     render token cancels stale chunks when the tab re-renders,
     and the full HTML is compared so an unchanged list never
     repaints at all. */
  var CBT_ROW_FIRST_PAINT = 100, CBT_ROW_CHUNK = 50;
  var _cbtHistRender = {token: 0}, _cbtWeeklyRender = {token: 0};
  function cbtPaintRowsChunked(tbody, renderState, rowsHtml) {
    if (!tbody || !renderState || !rowsHtml) return;
    var fullHtml = rowsHtml.join('');
    if (tbody._cbtFullHTML === fullHtml) return; /* DOM already shows this exact list */
    var myToken = ++renderState.token;
    tbody._cbtFullHTML = fullHtml;
    var first = rowsHtml.slice(0, CBT_ROW_FIRST_PAINT).join('');
    tbody.innerHTML = first; tbody._cbtLastHTML = first;
    if (rowsHtml.length <= CBT_ROW_FIRST_PAINT) return;
    var idx = CBT_ROW_FIRST_PAINT;
    var appendChunk = function(){
      if (myToken !== renderState.token || tbody.isConnected === false) return;
      var chunk = rowsHtml.slice(idx, idx + CBT_ROW_CHUNK).join('');
      try { tbody.insertAdjacentHTML('beforeend', chunk); } catch(e) { return; }
      idx += CBT_ROW_CHUNK;
      tbody._cbtLastHTML = rowsHtml.slice(0, idx).join('');
      if (idx < rowsHtml.length) cbtIdle(appendChunk, 300);
    };
    cbtIdle(appendChunk, 300);
  }
  function renderHistory() {
    if (cbtIsPanelCollapsed()) return; /* v23.9.227 */
    var tbody=document.querySelector('#cbt-hist-tbody'),empty=document.querySelector('#cbt-hist-empty'),summary=document.querySelector('#cbt-hist-summary');
    if(!tbody||!empty) return;
    var verified=cbtVerifiedReports({[todayStr()]:getDisplayHistory()},false);
    var history=verified.days[todayStr()] || {},entries=Object.values(history).filter(cbtHasPerformanceData);
    if(summary)summary.title=cbtVerifiedReportNote(verified);
    if(entries.length===0){tbody._cbtFullHTML='';setHTML(tbody,'');empty.style.display='block';empty.textContent=verified.legacyAssociates?'No verified completed carts today. Legacy records are retained.':'No completed carts today.';if(summary)summary.innerHTML='';
      if(historySearchTerm) renderHistoryCrossSearch(historySearchTerm);
      return;}
    empty.style.display='none';
    if(summary){
      var tA=entries.length,tS=entries.reduce(function(s,e){return s+e.totalSec;},0);
      var oR=tS>0?entries.reduce(function(s,e){return s+e.totalPkgs;},0)/(tS/60):0;
      var tMissing=entries.reduce(function(s,e){return s+(e.totalMissing||0);},0);
      var tExpected=entries.reduce(function(s,e){return s+(e.totalExpected||0);},0);
      var avgMissPct=tExpected>0?(tMissing/tExpected*100):0;
      summary.innerHTML='<div class="cbt-ws-stat"><span class="cbt-ws-val">'+tA+'</span><span class="cbt-ws-label">Batchers</span></div>'+
        '<div class="cbt-ws-stat"><span class="cbt-ws-val">'+oR.toFixed(1)+'</span><span class="cbt-ws-label">Avg Rate</span></div>'+
        '<div class="cbt-ws-stat"><span class="cbt-ws-val">'+avgMissPct.toFixed(1)+'%</span><span class="cbt-ws-label">Avg Miss %</span></div>';
    }

    /* Sort the FULL Today list first and stamp each associate's real display
       position. Search is applied only after that, so searching one person can
       never renumber that person to #1 just because they are the only match. */
    var ranked=entries.slice();
    ranked.sort(function(a,b){
      var va,vb;
      if(historySortKey==='assoc'){va=a.assoc.toLowerCase();vb=b.assoc.toLowerCase();return historySortAsc?va.localeCompare(vb):vb.localeCompare(va);}
      else if(historySortKey==='runs'){va=a.runs;vb=b.runs;}
      else if(historySortKey==='pkgs'){va=a.totalPkgs;vb=b.totalPkgs;}
      else if(historySortKey==='lastRate'){va=Number(a.lastRate)||0;vb=Number(b.lastRate)||0;}
      else if(historySortKey==='bestRate'){va=Number(a.bestRate)||0;vb=Number(b.bestRate)||0;}
      else{va=Number(a.bestRate)||0;vb=Number(b.bestRate)||0;}
      return historySortAsc?va-vb:vb-va;
    });
    for(var ri=0;ri<ranked.length;ri++) ranked[ri]._displayRank=ri+1;

    var filtered=ranked;
    if(historySearchTerm){var term=historySearchTerm.toLowerCase();filtered=ranked.filter(function(e){return e.assoc.toLowerCase().indexOf(term)!==-1;});filtered=prioritizeNameMatches(filtered,term,function(e){return e.assoc;});}
    var rowsHtml=[];
    for(var i=0;i<filtered.length;i++){
      /* v23.9.256 (R9): one bad row must not abort the whole Today render. */
      try {
      var e=filtered[i],bestRate=Number(e.bestRate)||0;
      var rateCls=bestRate>=WARN_RATE?'good':bestRate>=ALERT_RATE?'warn':'alert';
      var rk=e._displayRank||0;
      var rankCls=rk===1?'gold':rk===2?'silver':rk===3?'bronze':'';
      var latestRate=Number(e.lastRate), latestCls=latestRate>=WARN_RATE?'good':latestRate>=ALERT_RATE?'warn':'alert';
      rowsHtml.push('<tr><td><span class="cbt-cw"><span class="cbt-cw-top"><span class="cbt-rank '+rankCls+'" style="font-size:'+Math.min(16,22 / (String(rk).length * .64)).toFixed(2)+'px">'+rk+'</span><span class="cbt-assoc">'+afaEsc(e.assoc)+'</span></span></span></td>'
        +'<td><span class="cbt-hist-meta">'+e.runs+'</span></td><td><span class="cbt-hist-meta">'+e.totalPkgs+'</span></td>'
        +'<td>'+(bestRate>0?'<span class="cbt-hist-rate '+rateCls+'">'+bestRate.toFixed(1)+'</span>':'<span class="cbt-hist-meta">—</span>')+'</td>'
        +'<td>'+(latestRate>0?'<span class="cbt-hist-rate '+latestCls+'">'+latestRate.toFixed(1)+'</span>':'<span class="cbt-hist-meta">—</span>')+'</td></tr>');
      } catch(eHistRow) {}
    }
    cbtPaintRowsChunked(tbody, _cbtHistRender, rowsHtml);

    if(historySearchTerm) renderHistoryCrossSearch(historySearchTerm);
    else {
      var cross = document.getElementById('cbt-hist-cross');
      if(cross) cross.innerHTML='';
    }
    /* v23.9.232: the search-count badge must reflect the FULL
       filtered list. With chunked rendering only the first 100
       rows are in the DOM when the badge is computed, so a DOM
       scan would undercount. */
    _cbtUnifiedSearchCount = filtered.length;
    _cbtUnifiedSearchCountTab = 'history';
    requestUnifiedSearchCount();
  }

  function renderHistoryCrossSearch(term) {
    var crossEl = document.getElementById('cbt-hist-cross');
    if(!crossEl) return;
    if(!term){ crossEl.innerHTML=''; return; }
    term = term.toLowerCase();
    var weekly = cbtVerifiedWeek(), agg = {};
    for(var dk of Object.keys(weekly)){
      for(var a of Object.keys(weekly[dk])){
        if(a.toLowerCase().indexOf(term)===-1) continue;
        if(!agg[a]) agg[a]={assoc:a,totalPkgs:0,totalSec:0,runs:0,daysSet:new Set()};
        agg[a].totalPkgs+=weekly[dk][a].totalPkgs;
        agg[a].totalSec+=weekly[dk][a].totalSec;
        agg[a].runs+=weekly[dk][a].runs;
        agg[a].daysSet.add(dk);
      }
    }
    var entries = prioritizeNameMatches(Object.values(agg), term, function(e){ return e.assoc; });
    var shown = new Set();
    var todayHist = cbtVerifiedToday();
    Object.values(todayHist).forEach(function(e){ if(e.assoc.toLowerCase().indexOf(term)!==-1) shown.add(e.assoc.toLowerCase()); });
    var html='';
    if(entries.length>0){
      html+='<div class="cbt-search-result-section">WEEKLY</div>';
      entries.forEach(function(e){
        shown.add(e.assoc.toLowerCase());
        var avgRate=e.totalSec>0?e.totalPkgs/(e.totalSec/60):0;
        var rateCls=avgRate>=WARN_RATE?'good':avgRate>=ALERT_RATE?'warn':'alert';
        html+='<div class="cbt-search-row"><span class="cbt-search-row-name">'+afaEsc(e.assoc)+'</span>' +
        '<span class="cbt-search-row-mid"><span style="display:inline-block;width:45px;text-align:right;">'+e.daysSet.size+'</span> days | <span style="display:inline-block;width:50px;text-align:left;">'+e.totalPkgs+'</span> pkgs</span>' +
        '<span class="cbt-search-row-rate"><span class="cbt-hist-rate '+rateCls+'">'+avgRate.toFixed(1)+'</span></span></div>';
      });
    }
    html += savedNamesSearchHTML(term, shown);
    setHTML(crossEl, html);
  }

  function sanitizeWeekly(w, weekStart) {
    var clean = {};
    var _ws = weekStart || currentWeekStartStr();
    var _wsMs = weekStart ? cbtDateKeyEpoch(_ws) : null;
    for (var dk in (w || {})) {
      /* Weekly is CURRENT WEEK ONLY: Sunday 12:00 AM through Saturday.
         v23.9.225 (audit G2): when rolling a saved day into the OLD week's
         slice, filter by that week instead, or the roll is dropped. With no
         explicit week the original cbtIsDateInCurrentWeek check is kept
         unchanged, so existing callers and test harnesses are unaffected. */
      if (weekStart) {
        var _dkMs = cbtDateKeyEpoch(dk);
        if (!isFinite(_dkMs) || !isFinite(_wsMs) || _dkMs < _wsMs || _dkMs >= _wsMs + 7 * 86400000) continue;
      } else if (!cbtIsDateInCurrentWeek(dk)) continue;
      if (!w[dk] || typeof w[dk] !== 'object') continue;

      clean[dk] = {};
      for (var a in w[dk]) {
        var e = w[dk][a];
        if (!e || typeof e !== 'object') continue;
        var sec = Number(e.totalSec) || 0;
        if ((e.totalPkgs||0) > 50000 || (e.runs||0) > 300 || (sec > 60 && (Number(e.totalPkgs)||0) / (sec / 60) > CBT_MAX_VALID_RATE)) {
          /* v23.9.253: rebuild instead of dropping (see sanitizeHistory). */
          if (typeof cbtRebuildOverThresholdRow === 'function') {
            var _rbW = cbtRebuildOverThresholdRow(e, a);
            if (_rbW) clean[dk][a] = _rbW;
          }
          continue;
        }

        var c = Object.assign({}, e);
        if (Number(c.bestRate) > CBT_MAX_VALID_RATE) c.bestRate = null;
        if (Number(c.lastRate) > CBT_MAX_VALID_RATE) {
          c.lastRate = null;
          c.lastAt = 0;
        }
        if (Number(c.avgRate) > CBT_MAX_VALID_RATE) c.avgRate = CBT_MAX_VALID_RATE; /* v23.9.256 (C6): clamp stored avgRate */
        clean[dk][a] = c;
      }
      clean[dk] = sanitizeHistory(clean[dk]);
      if (!Object.keys(clean[dk]).length) delete clean[dk];
    }
    return clean;
  }

  function renderWeekly() {
    if (cbtIsPanelCollapsed()) return; /* v23.9.227 */
    var tbody=document.querySelector('#cbt-weekly-tbody'),empty=document.querySelector('#cbt-weekly-empty'),summary=document.querySelector('#cbt-weekly-summary');
    if(!tbody||!empty) return;
    var verified=cbtVerifiedReports(getDisplayWeekly(),true);
    var weekly=verified.days,agg={};
    if(summary)summary.title=cbtVerifiedReportNote(verified);
    for(var dayKey of Object.keys(weekly)){
      for(var assoc of Object.keys(weekly[dayKey])){
        var d3=weekly[dayKey][assoc];
        if(!agg[assoc])agg[assoc]={assoc:assoc,totalPkgs:0,totalSec:0,runs:0,totalMissing:0,totalExpected:0,daysSet:new Set(),bestRate:null,lastRate:null,lastAt:0};
        agg[assoc].totalPkgs+=d3.totalPkgs;agg[assoc].totalSec+=d3.totalSec;agg[assoc].runs+=d3.runs;
        agg[assoc].totalMissing+=(d3.totalMissing||0);agg[assoc].totalExpected+=(d3.totalExpected||0);agg[assoc].daysSet.add(dayKey);
        cbtMergeBestFields(agg[assoc], d3);
        cbtMergeLatestFields(agg[assoc], d3);
      }
    }
    var all=Object.values(agg).filter(cbtHasPerformanceData).map(function(a){
      /* v23.9.253: the caps below bound only the DISPLAYED integers.
         Rates used to be computed from the capped values, so an associate
         over 100,000 pkgs / 500 h / 500 runs showed a distorted Avg Rate.
         avgRate (and the summary below) now use the uncapped totals. */
      var pkgs = Math.min(a.totalPkgs, 100000);
      var sec  = Math.min(a.totalSec,  500*3600);
      var runs = Math.min(a.runs, 500);
      return{assoc:a.assoc,totalPkgs:pkgs,totalSec:sec,runs:runs,days:a.daysSet.size,avgRate:a.totalSec>0?a.totalPkgs/(a.totalSec/60):0,
        rawPkgs:a.totalPkgs,rawSec:a.totalSec,
        bestRate:Number(a.bestRate)>0?Number(a.bestRate):null,
        lastRate:Number(a.lastRate)>0?Number(a.lastRate):null,lastAt:Number(a.lastAt)||0,
        hrs:sec,missPct:a.totalExpected>0?(a.totalMissing/a.totalExpected*100):0,
        totalMissing:a.totalMissing||0,totalExpected:a.totalExpected||0};
    });
    if(all.length===0){tbody._cbtFullHTML='';setHTML(tbody,'');empty.style.display='block';empty.textContent=verified.legacyAssociates?'No verified completed carts this week. Legacy records are retained.':'No completed carts this week.';if(summary)summary.innerHTML='';
      if(weeklySearchTerm) renderWeeklyCrossSearch(weeklySearchTerm);
      return;}
    empty.style.display='none';
    if(summary){
      var tA=all.length,tS=all.reduce(function(s,e){return s+(e.rawSec||e.totalSec);},0);
      var oR=tS>0?all.reduce(function(s,e){return s+(e.rawPkgs||e.totalPkgs);},0)/(tS/60):0;
      /* v23.9.225 (audit D4): Weekly Avg Miss % was an unweighted mean of
         the per-associate percentages (1 cart at 100% + 10 carts at 0% = 50%,
         true 9.1%). Pool it like Today — sum missing / sum expected — and
         associates with no expected packages no longer count in any divisor. */
      var _tMiss=all.reduce(function(s,e){return s+(e.totalMissing||0);},0);
      var _tExp=all.reduce(function(s,e){return s+(e.totalExpected||0);},0);
      var tM=_tExp>0?(_tMiss/_tExp*100):0;
      summary.innerHTML='<div class="cbt-ws-stat"><span class="cbt-ws-val">'+tA+'</span><span class="cbt-ws-label">Batchers</span></div>'+
        '<div class="cbt-ws-stat"><span class="cbt-ws-val">'+oR.toFixed(1)+'</span><span class="cbt-ws-label">Avg Rate</span></div>'+
        '<div class="cbt-ws-stat"><span class="cbt-ws-val">'+tM.toFixed(1)+'%</span><span class="cbt-ws-label">Avg Miss %</span></div>';
    }

    /* Same rule as Today: rank/position comes from the complete Weekly table,
       then search hides non-matches without changing anybody's true position. */
    var ranked=all.slice();
    ranked.sort(function(a,b){
      var va,vb;
      if(weeklySortKey==='assoc'){va=a.assoc.toLowerCase();vb=b.assoc.toLowerCase();return weeklySortAsc?va.localeCompare(vb):vb.localeCompare(va);}
      else if(weeklySortKey==='runs'){va=a.runs;vb=b.runs;}
      else if(weeklySortKey==='pkgs'){va=a.totalPkgs;vb=b.totalPkgs;}
      else if(weeklySortKey==='bestRate'){va=Number(a.bestRate)||0;vb=Number(b.bestRate)||0;}
      else if(weeklySortKey==='lastRate'){va=Number(a.lastRate)||0;vb=Number(b.lastRate)||0;}
      else if(weeklySortKey==='hrs'){va=a.hrs;vb=b.hrs;}else{va=Number(a.bestRate)||0;vb=Number(b.bestRate)||0;}
      return weeklySortAsc?va-vb:vb-va;
    });
    for(var ri=0;ri<ranked.length;ri++) ranked[ri]._displayRank=ri+1;

    var filtered=ranked;
    if(weeklySearchTerm){var term=weeklySearchTerm.toLowerCase();filtered=ranked.filter(function(e){return e.assoc.toLowerCase().indexOf(term)!==-1;});filtered=prioritizeNameMatches(filtered,term,function(e){return e.assoc;});}
    var rowsHtml=[];
    for(var i=0;i<filtered.length;i++){
      /* v23.9.256 (R9): one bad row must not abort the whole Weekly render. */
      try {
      var e=filtered[i],bestRate=Number(e.bestRate)||0;
      var rateCls=bestRate>=WARN_RATE?'good':bestRate>=ALERT_RATE?'warn':'alert';
      var rk=e._displayRank||0;
      var rankCls=rk===1?'gold':rk===2?'silver':rk===3?'bronze':'';
      var latestRate=Number(e.lastRate), latestCls=latestRate>=WARN_RATE?'good':latestRate>=ALERT_RATE?'warn':'alert';
      rowsHtml.push('<tr><td><span class="cbt-cw"><span class="cbt-cw-top"><span class="cbt-rank '+rankCls+'" style="font-size:'+Math.min(16,22 / (String(rk).length * .64)).toFixed(2)+'px">'+rk+'</span><span class="cbt-assoc">'+afaEsc(e.assoc)+'</span></span></span></td>'
        +'<td><span class="cbt-hist-meta">'+e.runs+'</span></td>'
        +'<td><span class="cbt-hist-meta">'+e.totalPkgs+'</span></td>'
        +'<td>'+(bestRate>0?'<span class="cbt-hist-rate '+rateCls+'">'+bestRate.toFixed(1)+'</span>':'<span class="cbt-hist-meta">—</span>')+'</td>'
        +'<td>'+(latestRate>0?'<span class="cbt-hist-rate '+latestCls+'">'+latestRate.toFixed(1)+'</span>':'<span class="cbt-hist-meta">—</span>')+'</td>'
        +'<td><span class="cbt-hist-meta">'+fmtHours(e.totalSec)+'</span></td></tr>');
      } catch(eWeekRow) {}
    }
    cbtPaintRowsChunked(tbody, _cbtWeeklyRender, rowsHtml);

    if(weeklySearchTerm) renderWeeklyCrossSearch(weeklySearchTerm);
    else {
      var cross2 = document.getElementById('cbt-weekly-cross');
      if(cross2) cross2.innerHTML='';
    }
    /* v23.9.232: the search-count badge must reflect the FULL
       filtered list (chunked rendering leaves only the first
       100 rows in the DOM when the badge is computed). */
    _cbtUnifiedSearchCount = filtered.length;
    _cbtUnifiedSearchCountTab = 'weekly';
    requestUnifiedSearchCount();
  }

  function savedNamesSearchHTML(term, excludeSet) {
    term = (term||'').toLowerCase().trim();
    if (!term) return '';
    /* v23.9.253: the old code re-read the whole saved-names blob and
       re-sorted all 20,000 names on EVERY keystroke (the unified search
       also pays two full verified-report passes per keystroke, so this
       was the third full scan in one input). The cached sorted list
       (cbtSortedNames, version-keyed) is the same display names in the
       same localeCompare order. The exclude check uses the canonical key
       carried next to each display name — the sets callers pass hold
       keys like 'jdoe', not display names like 'John Doe', so checking
       the lowercased display name would fail to exclude anyone already
       shown above. The filter, the excludeSet check, the order, and
       the "+N more" count are all unchanged. */
    var matches = [];
    var _cachedNames = cbtSortedNames();
    var names = _cachedNames.names, keys = _cachedNames.keys || [], lower = _cachedNames.lower || [];
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      var _nl = lower[i] || n.toLowerCase();
      var k = keys[i] || _nl;
      if (_nl.indexOf(term) !== -1 && (!excludeSet || !excludeSet.has(k))) matches.push(n);
    }
    if (!matches.length) return '';
    matches = prioritizeNameMatches(matches, term, function(n){ return n; });
    var html = '<div class="cbt-search-result-section">SAVED NAMES</div>';
    matches.slice(0, 50).forEach(function(n){
      html += '<div class="cbt-search-row"><span class="cbt-search-row-name cbt-name-cell">' + afaEsc(n) + '</span>' +
        '<span class="cbt-search-row-mid"></span>' +
        '<span class="cbt-search-row-rate" style="color:#aaa;">—</span></div>';
    });
    if (matches.length > 50) html += '<div style="text-align:center;color:#888;padding:4px;font-size:11px;">+' + (matches.length-50) + ' more, refine search</div>';
    return html;
  }

  var _namesScanLast = 0;
  /* v23.9.226 — Names tab-switch lag.
     The sorted list is cached and reused across tab switches until the
     underlying names data changes (bumped in captureName /
     mergeRemoteNamesIntoLocal / syncNamesFromAllTabs / the storage
     handler). Sorting 600+ names on every click was pure waste. */
  var CBT_NAMES_FIRST_PAINT = 100, CBT_NAMES_CHUNK = 50;
  var _cbtNamesVersion = 0, _cbtNamesSortedCache = null, _cbtNamesSortedCacheKey = '';
  var _cbtNamesRenderToken = 0;
  function cbtInvalidateNamesList() { _cbtNamesSortedCache = null; _cbtNamesSortedCacheKey = ''; }
  function cbtBumpNamesVersion() { _cbtNamesVersion++; cbtInvalidateNamesList(); }
  function cbtSortedNames() {
    var all = loadAllNames();
    var key = String(_cbtNamesVersion) + '|' + Object.keys(all).length;
    if (_cbtNamesSortedCache && _cbtNamesSortedCacheKey === key) return _cbtNamesSortedCache;
    /* v23.9.253 (L2): keep the canonical key next to each display name,
       in the same sorted order — savedNamesSearchHTML excludes by key
       (the sets its callers pass hold canonical keys like 'jdoe', not
       display names like 'John Doe'), and a display name lowercased is
       NOT its key. .names stays the same display names in the same
       order, so the Names tab render is unaffected. */
    var pairs = Object.keys(all).map(function(k){ return {k:k, n:all[k]}; });
    pairs.sort(function(a,b){ return a.n.toLowerCase().localeCompare(b.n.toLowerCase()); });
    var names = pairs.map(function(p){ return p.n; });
    var keys = pairs.map(function(p){ return p.k; });
    /* v23.9.256 (L5a): the lowercased names are computed once per version
       alongside the sort, instead of once per name per keystroke. */
    var lower = pairs.map(function(p){ return p.n.toLowerCase(); });
    _cbtNamesSortedCache = { names: names, keys: keys, lower: lower, totalCount: names.length };
    _cbtNamesSortedCacheKey = key;
    return _cbtNamesSortedCache;
  }

  function renderNames() {
    if (cbtIsPanelCollapsed()) return; /* v23.9.227 */
    var tbody = document.getElementById('cbt-names-tbody');
    if (!tbody) return;
    /* v23.9.226: NO localStorage scan / history+weekly sync on a tab click.
       Those ran here whenever >5s had passed, parsing every stored JSON
       blob on the click that was supposed to be fast. They still run on
       the 5s background interval and at startup, and capture still
       re-renders when it adds a name. */
    var cached = cbtSortedNames();
    var totalCount = cached.totalCount;
    var names = cached.names;

    var term = (namesSearchTerm||'').toLowerCase().trim();
    if (term) {
      names = names.filter(function(n){ return n.toLowerCase().indexOf(term) !== -1; });
      names = prioritizeNameMatches(names, term, function(n){ return n; });
    }
    /* v23.9.226: the search-count badge must reflect the FULL filtered list.
       With chunked rendering only the first 100 rows are in the DOM when the
       badge is computed, so a DOM scan would report at most 100. */
    _cbtUnifiedSearchCount = names.length;
    _cbtUnifiedSearchCountTab = 'names';

    var countEl = document.getElementById('cbt-names-count');
    if (countEl) {
      countEl.textContent = totalCount + ' names saved';
      /* v23.9.243: the colour lives in the stylesheet now (see the
         #cbt-names-count rules) — the inline style used to beat dark mode. */
    }

    var emptyEl = document.getElementById('cbt-names-empty');
    if (!names.length) {
      setHTML(tbody, '');
      if (emptyEl) { emptyEl.style.display = 'block'; emptyEl.textContent = term ? 'No names match "' + namesSearchTerm + '"' : 'No names saved yet'; }
      requestUnifiedSearchCount();
      return;
    }
    if (emptyEl) emptyEl.style.display = 'none';

    var token = ++_cbtNamesRenderToken;
    /* v23.9.243: build row strings lazily, one chunk at a time. The old
       code mapped ALL names (thousands) into strings synchronously before
       the first paint, and re-joined the whole list on every chunk to
       maintain tbody._cbtLastHTML — O(n^2) joins. Only the first chunk is
       built now; the rest are built in idle time. The per-chunk growing
       join is gone: it only fed setHTML's skip-if-same cache, and the
       first paint below always replaces the list, so the cache is cleared
       explicitly instead. Search still filters the FULL sorted list above,
       not just the first 100 rows. */
    var _rowFor = function(n){
      return '<tr><td style="text-align:left;"><span class="cbt-name-cell">' + n + '</span></td></tr>';
    };
    var _buildChunk = function(start, count){
      var out = [];
      for (var i = start; i < Math.min(start + count, names.length); i++) out.push(_rowFor(names[i]));
      return out.join('');
    };
    var first = _buildChunk(0, CBT_NAMES_FIRST_PAINT);
    tbody._cbtLastHTML = null; /* force setHTML to replace: the list always changes here */
    setHTML(tbody, first);
    if (names.length > CBT_NAMES_FIRST_PAINT) {
      var idx = CBT_NAMES_FIRST_PAINT;
      var appendChunk = function(){
        if (token !== _cbtNamesRenderToken || tbody.isConnected === false) return;
        var chunk = _buildChunk(idx, CBT_NAMES_CHUNK);
        if (!chunk) return;
        try { tbody.insertAdjacentHTML('beforeend', chunk); } catch(e) { return; }
        idx += CBT_NAMES_CHUNK;
        if (idx < names.length) cbtIdle(appendChunk, 300);
      };
      cbtIdle(appendChunk, 300);
    }
    requestUnifiedSearchCount();
  }

  function renderWeeklyCrossSearch(term) {
    var crossEl = document.getElementById('cbt-weekly-cross');
    if(!crossEl) return;
    if(!term){ crossEl.innerHTML=''; return; }
    term = term.toLowerCase();
    var history = cbtVerifiedToday();
    var entries = Object.values(history).filter(function(e){ return e.assoc.toLowerCase().indexOf(term)!==-1; });
    entries = prioritizeNameMatches(entries, term, function(e){ return e.assoc; });
    var shown = new Set();
    /* v23.9.256 (L5b): the pruneWeeklyOlderThan side effect is gone — it
       is not search work, and the prune already runs on its own cadence
       (cbtResetTodayForNewDay / startup). Cross-search only reads. */
    /* This used to iterate pruneWeeklyOlderThan's return value, but that
       function returns nothing — Object.keys(undefined) threw and the
       cross-search below never rendered. Read the weekly data directly. */
    var weeklyData = cbtVerifiedWeek();
    for(var wdk of Object.keys(weeklyData)){
      for(var wa of Object.keys(weeklyData[wdk])){
        if(wa.toLowerCase().indexOf(term)!==-1) shown.add(wa.toLowerCase());
      }
    }
    var html='';
    if(entries.length>0){
      html+='<div class="cbt-search-result-section">TODAY</div>';
      entries.forEach(function(e){
        shown.add(e.assoc.toLowerCase());
        var rateCls=e.avgRate>=WARN_RATE?'good':e.avgRate>=ALERT_RATE?'warn':'alert';
        html+='<div class="cbt-search-row"><span class="cbt-search-row-name">'+afaEsc(e.assoc)+'</span>' +
        '<span class="cbt-search-row-mid"><span style="display:inline-block;width:45px;text-align:right;">'+e.runs+'</span> runs | <span style="display:inline-block;width:50px;text-align:left;">'+e.totalPkgs+'</span> pkgs</span>' +
        '<span class="cbt-search-row-rate"><span class="cbt-hist-rate '+rateCls+'">'+e.avgRate.toFixed(1)+'</span></span></div>';
      });
    }
    html += savedNamesSearchHTML(term, shown);
    setHTML(crossEl, html);
  }

  function tickLive() {
    if (document.hidden || activeTab !== 'live' || !isDashboardView() || cbtIsPanelCollapsed()) return; /* v23.9.226: idle off-dashboard; v23.9.227: idle while collapsed */

    var tbody = document.getElementById('cbt-tbody');
    if (!tbody || !tbody.isConnected) return;

    var nowMs = cbtNowMs();
    tbody.querySelectorAll('.cbt-elapsed[data-live="1"]').forEach(function(el){
      /* v23.9.253: one bad elapsed span must not abort the whole tick
         (the v250 per-host pattern, extended to this pass). */
      try {
      var startMs = parseFloat(el.dataset.start);
      if (!startMs) return;

      var sec = Math.max(0, (nowMs - startMs) / 1000);
      var min = sec / 60;
      var nextClass = 'cbt-elapsed ' +
        (min >= ALERT_ELAPSED_MIN ? 'alert' : min >= WARN_ELAPSED_MIN ? 'warn' : '');
      var nextText = fmt(sec);

      if (el.className !== nextClass) el.className = nextClass;
      if (el.textContent !== nextText) el.textContent = nextText;
      } catch(eLiveEl) {}
    });
  }


  /* ── Task Detail Panel ── */
  var _tpRef = null, _tpLiveTerm = '';
  var _cbtTpVerifiedTimer = null, _cbtTpVerifiedTerm = '';

  function buildTaskPanel() {
    var p = document.createElement('div');
    p.id = 'cbt-tp';
    var isDark = localStorage.getItem('cbt_dark') !== '0';
    if (isDark) p.classList.add('dark');

    p.innerHTML =
      '<div id="cbt-tp-header">' +
        '<span id="cbt-tp-title">Search Associate</span>' +
        '<div id="cbt-tp-controls">' +
          '<span id="cbt-tp-font-dec" title="Smaller text">A−</span>' +
          '<span id="cbt-tp-font-inc" title="Larger text">A+</span>' +
          '<span id="cbt-tp-theme" title="Toggle Dark/Light" style="font-size:16px;cursor:pointer;">' + (isDark?'☀️':'🌙') + '</span>' +
          '<span id="cbt-tp-collapse" title="Roll up/down">🔼</span>' +
        '</div>' +
      '</div>' +
      '<div id="cbt-tp-body">' +
        '<div style="padding:6px 8px;display:flex;align-items:center;gap:6px;">' +
          '<input id="cbt-tp-search-input" type="text" placeholder="Search any associate..."/>' +
          '<button id="cbt-tp-search-clear">✕</button>' +
        '</div>' +
        '<div id="cbt-tp-results"></div>' +
      '</div>';

    return p;
  }

  /* v23.9.256 (L5c + R9): the Live half of Task Panel search, shared by
     the instant render and the full (debounced) render so both show the
     same Live rows. One bad Live row is skipped, not fatal (R9). */
  function tpLiveSearchHTML(term, seen) {
    var html = '';
    taskCache.forEach(function(d){
      try {
      if (cbtIsLiveBatch(d)) {
        var name = (d.associateId||d.associate||d.driverAssignment||d.shortClientRef||'').toLowerCase();
        if (name.indexOf(term) !== -1 && !seen.has(name)) {
          seen.add(name);
          var r = computeRow(d);
          var displayName = d.associateId||d.associate||d.driverAssignment||d.shortClientRef||'—';
          var rc = !r.scanRate?'color:#aaa':r.scanRate>=WARN_RATE?'color:#2a9d2a':r.scanRate>=ALERT_RATE?'color:#e6a817':'color:#cc0000';
          html += '<div class="cbt-tp-row"><span class="cbt-tp-row-name">' + displayName + '</span><span class="cbt-tp-row-mid"></span><span class="cbt-tp-row-rate" style="' + rc + ';">' + (r.scanRate?r.scanRate.toFixed(1):'—') + '</span></div>';
        }
      }
      } catch(eTpLiveRow) {}
    });
    return html;
  }
  /* v23.9.256 (L5c): Live rows render immediately on every keystroke;
     the verified half (Today / Weekly / Saved Names) follows on a
     150 ms trailing timer via cbtScheduleTpVerifiedSearch below. */
  function tpRenderSearchLive(term) {
    var el = document.getElementById('cbt-tp-results'); if (!el) return;
    if (!term || !term.trim()) { el.innerHTML = ''; return; }
    var seen = new Set();
    setHTML(el, tpLiveSearchHTML(term.toLowerCase().trim(), seen));
  }
  function cbtScheduleTpVerifiedSearch(term) {
    _cbtTpVerifiedTerm = term == null ? '' : String(term);
    if (_cbtTpVerifiedTimer) { clearTimeout(_cbtTpVerifiedTimer); _cbtTpVerifiedTimer = null; }
    if (!_cbtTpVerifiedTerm.trim()) { try { tpRenderSearch(''); } catch(e) {} return; }
    _cbtTpVerifiedTimer = setTimeout(function(){
      _cbtTpVerifiedTimer = null;
      try { tpRenderSearch(_cbtTpVerifiedTerm); } catch(e2) {}
    }, 150);
  }

  function tpRenderSearch(term) {
    var el = document.getElementById('cbt-tp-results'); if (!el) return;
    if (!term || !term.trim()) { el.innerHTML = ''; return; }
    term = term.toLowerCase().trim();
    var html = '';
    var seen = new Set();

    html += tpLiveSearchHTML(term, seen);

    var hist = getDisplayHistory(); /* v23.9.243: the cached display history (10 s cache since v23.9.256, merged own+remote, avgRate recomputed), not a fresh loadHistory() parse + merge on every keystroke of a Task Panel search. */
    Object.values(hist).forEach(function(e){
      /* v23.9.256 (R9): one bad row must not abort the Task Panel search. */
      try {
      if (e.assoc.toLowerCase().indexOf(term) !== -1 && !seen.has(e.assoc.toLowerCase())) {
        seen.add(e.assoc.toLowerCase());
        var rc = e.avgRate>=WARN_RATE?'color:#2a9d2a':e.avgRate>=ALERT_RATE?'color:#e6a817':'color:#cc0000';
        html += '<div class="cbt-tp-row"><span class="cbt-tp-row-name">' + afaEsc(e.assoc) + '</span><span class="cbt-tp-row-mid"></span><span class="cbt-tp-row-rate" style="' + rc + ';">' + e.avgRate.toFixed(1) + '</span></div>';
      }
      } catch(eTpHistRow) {}
    });

    var weekly = cbtVerifiedWeek(), agg = {};
    for (var dk of Object.keys(weekly)) {
      for (var a of Object.keys(weekly[dk])) {
        if (a.toLowerCase().indexOf(term) === -1) continue;
        if (!agg[a]) agg[a] = {assoc:a,totalPkgs:0,totalSec:0};
        agg[a].totalPkgs+=weekly[dk][a].totalPkgs; agg[a].totalSec+=weekly[dk][a].totalSec;
      }
    }
    Object.values(agg).forEach(function(e){
      /* v23.9.256 (R9): one bad row must not abort the Task Panel search. */
      try {
      if (!seen.has(e.assoc.toLowerCase())) {
        seen.add(e.assoc.toLowerCase());
        var avg = e.totalSec>0 ? e.totalPkgs/(e.totalSec/60) : 0; /* v23.9.256 (R10): divide-by-zero guard */
        var rc = avg>=WARN_RATE?'color:#2a9d2a':avg>=ALERT_RATE?'color:#e6a817':'color:#cc0000';
        html += '<div class="cbt-tp-row"><span class="cbt-tp-row-name">' + afaEsc(e.assoc) + '</span><span class="cbt-tp-row-mid"></span><span class="cbt-tp-row-rate" style="' + rc + ';">' + (isFinite(avg) ? avg.toFixed(1) : '—') + '</span></div>';
      }
      } catch(eTpWeekRow) {}
    });

    // Saved names — anyone captured from localStorage/sync who isn't already shown above
    var savedHtml = savedNamesSearchHTML(term, seen);
    if (savedHtml) html += savedHtml;

    if (!html) html = '<div style="text-align:center;color:#aaa;padding:10px;font-size:13px;font-style:italic;">No results for "' + term + '"</div>';
    setHTML(el, html);
  }

  /* ── Search Associate panel: drag to move, position remembered ── */
  var TP_POS_KEY = 'cbt_tp_pos';

  function loadTpPos() {
    var raw = gmGet(TP_POS_KEY, null);
    if (raw == null) { try { raw = localStorage.getItem(TP_POS_KEY); } catch(e) {} }
    if (!raw) return null;
    try {
      var p = (typeof raw === 'string') ? JSON.parse(raw) : raw;
      if (p && typeof p.left === 'number' && typeof p.top === 'number') return p;
    } catch(e) {}
    return null;
  }
  function saveTpPos(left, top) {
    var json = JSON.stringify({ left: left, top: top });
    gmSet(TP_POS_KEY, json);
    try { localStorage.setItem(TP_POS_KEY, json); } catch(e) {}
  }
  /* Keep the panel reachable rather than boxed in: it may hang off any edge
     as long as a grabbable strip of the header stays on screen, so you can
     park it literally anywhere and still drag it back. */
  function clampTpPos(tp,left,top) {
    var scale=parseFloat(tp.style.zoom)||1, rect=tp.getBoundingClientRect();
    var width=rect.width || (tp.offsetWidth || 420)*scale;
    var height=rect.height || (tp.offsetHeight || 1)*scale;
    return {left:Math.max(8,Math.min(left,window.innerWidth-width-8)),
      top:Math.max(8,Math.min(top,window.innerHeight-height-8))};
  }
  /* The panel's own CSS declares `top: 90px !important; right: 12px !important`.
     A plain inline style loses to !important, which pinned the panel
     vertically at 90px — horizontal drags worked, vertical ones did nothing.
     Setting the position with matching priority frees it to go anywhere. */
  function tpSetPos(tp, left, top) {
    var zoom = parseFloat(tp.style.zoom) || 1;
    tp.style.setProperty('left', (left / zoom) + 'px', 'important');
    tp.style.setProperty('top', (top / zoom) + 'px', 'important');
    tp.style.setProperty('right',  'auto',      'important');
    tp.style.setProperty('bottom', 'auto',      'important');
  }
  /* Read the position from the box itself, not from inline styles. */
  function tpCurrentPos(tp) {
    var r = tp.getBoundingClientRect();
    return { left: r.left, top: r.top };
  }

  function applyTpPos(tp) {
    var p = loadTpPos();
    if (!p) {
      var scale=parseFloat(tp.style.zoom)||1;
      p={left:window.innerWidth-420*scale-12,top:90};
    }
    var c = clampTpPos(tp, p.left, p.top);
    tpSetPos(tp, c.left, c.top);
  }
  var _cbtActiveDragStops = new Set();
  function cbtCancelUiDrags() {
    /* v23.9.256 (R5): one throwing finish() used to abort onRoute
       mid-route with the route already marked handled. */
    Array.from(_cbtActiveDragStops).forEach(function(stop){ try { stop(); } catch(eDragStop) {} });
  }
  function cbtBindMouseDrag(handle, start, move, finish, connected) {
    var active=false, frame=null, latest=null;
    var raf=typeof requestAnimationFrame==='function'?requestAnimationFrame:function(fn){return setTimeout(fn,16);};
    var caf=typeof cancelAnimationFrame==='function'?cancelAnimationFrame:clearTimeout;
    function flush() {
      frame=null;
      if (!active || !connected()) { stop(); return; }
      var point=latest; latest=null;
      if(point)move(point);
    }
    function stop(e) {
      if (!active) return;
      // Finish the last pending position only for a normal release. Never
      // measure or move an off-page panel during blur/navigation cleanup.
      if(e && e.type==='mouseup' && connected()) {
        if(frame!==null){caf(frame);frame=null;}
        if(latest){var point=latest;latest=null;move(point);}
      }
      active=false;
      if(frame!==null){caf(frame);frame=null;}
      latest=null;
      document.removeEventListener('mousemove',onMove,true);
      document.removeEventListener('mouseup',stop,true);
      document.removeEventListener('visibilitychange',onVisibility,true);
      window.removeEventListener('blur',stop,true);
      _cbtActiveDragStops.delete(stop);
      finish();
    }
    function onVisibility(){if(document.hidden)stop();}
    function onMove(e) {
      if(!active)return;
      if(!connected() || (typeof e.buttons==='number' && !(e.buttons & 1))){stop();return;}
      latest={clientX:e.clientX,clientY:e.clientY};
      if(frame===null)frame=raf(flush);
    }
    if(handle)handle.addEventListener('mousedown',function(e){
      if(e.button!==0 || !connected())return;
      cbtCancelUiDrags();
      if(start(e)===false)return;
      active=true; latest=null;
      _cbtActiveDragStops.add(stop);
      document.addEventListener('mousemove',onMove,true);
      document.addEventListener('mouseup',stop,true);
      document.addEventListener('visibilitychange',onVisibility,true);
      window.addEventListener('blur',stop,true);
      e.preventDefault();
    });
    return stop;
  }
  function tpAttachDrag(tp) {
    var header = tp.querySelector('#cbt-tp-header');
    if (!header) return;
    var startX = 0, startY = 0, startLeft = 0, startTop = 0, lastPosition = null;

    tp._cbtStopDrag = cbtBindMouseDrag(header,function(e){
      /* the +/-, theme and roll buttons must stay clickable */
      if (e.target.closest('#cbt-tp-controls')) return false;
      var r = tp.getBoundingClientRect();
      startX = e.clientX; startY = e.clientY;
      startLeft = r.left;  startTop = r.top;
      /* pin to left/top so dragging works regardless of the right-anchored default */
      tpSetPos(tp, r.left, r.top);
      lastPosition = {left:r.left,top:r.top};
      tp.classList.add('cbt-tp-dragging');
    },function(e){
      var c = clampTpPos(tp, startLeft + (e.clientX - startX), startTop + (e.clientY - startY));
      tpSetPos(tp, c.left, c.top);
      lastPosition = c;
    },function(){
      tp.classList.remove('cbt-tp-dragging');
      if(lastPosition)saveTpPos(lastPosition.left,lastPosition.top);
    },function(){return tp.isConnected;});

    /* if the window shrinks, pull the panel back into view */
    window.addEventListener('resize', function(){
      if (!tp.isConnected || !loadTpPos()) return;
      var p = tpCurrentPos(tp);
      var c = clampTpPos(tp, p.left, p.top);
      tpSetPos(tp, c.left, c.top);
      saveTpPos(c.left, c.top);
    });
  }

  /* ── Roll the Search Associate panel up/down; state is remembered ── */
  var TP_ROLLED_KEY = 'cbt_tp_rolled';
  function loadTpRolled() {
    var raw = gmGet(TP_ROLLED_KEY, null);
    if (raw == null) { try { raw = localStorage.getItem(TP_ROLLED_KEY); } catch(e) {} }
    return raw === '1' || raw === true;
  }
  function saveTpRolled(rolled) {
    var v = rolled ? '1' : '0';
    gmSet(TP_ROLLED_KEY, v);
    try { localStorage.setItem(TP_ROLLED_KEY, v); } catch(e) {}
  }
  function applyTpRolled(tp, rolled) {
    if (rolled) tp.classList.add('cbt-tp-rolled');
    else tp.classList.remove('cbt-tp-rolled');
    var btn = tp.querySelector('#cbt-tp-collapse');
    if (btn) btn.textContent = rolled ? '🔽' : '🔼';
  }

  function tpAttachEvents(tp) {
    /* ── roll up / down ── */
    var _tpRolled = loadTpRolled();
    applyTpRolled(tp, _tpRolled);
    var rollBtn = tp.querySelector('#cbt-tp-collapse');
    if (rollBtn) rollBtn.addEventListener('click', function(){
      _tpRolled = !_tpRolled;
      applyTpRolled(tp, _tpRolled);
      saveTpRolled(_tpRolled);
      /* rolled up the panel is short — make sure it is still on screen */
      if (loadTpPos()) {
        var p = tpCurrentPos(tp);
        var c = clampTpPos(tp, p.left, p.top);
        tpSetPos(tp, c.left, c.top);
      }
    });

    // ── theme toggle ──
    var themeBtn = tp.querySelector('#cbt-tp-theme');
    if (themeBtn) themeBtn.addEventListener('click', function(){
      var isDark = tp.classList.toggle('dark');
      localStorage.setItem('cbt_dark', isDark ? '1' : '0');
      themeBtn.textContent = isDark ? '☀️' : '🌙';
      try { applyPopupTheme(); } catch(e) {}
    });

    // ── font size +/- ──
    var _tpFontScale = loadTpFontScale();
    applyTpFontScale(tp, _tpFontScale);

    var fontIncBtn = tp.querySelector('#cbt-tp-font-inc');
    var fontDecBtn = tp.querySelector('#cbt-tp-font-dec');
    if (fontIncBtn) fontIncBtn.addEventListener('click', function() {
      _tpFontScale = Math.min(2.0, Math.round((_tpFontScale + 0.1) * 10) / 10);
      saveTpFontScale(_tpFontScale);
      applyTpFontScale(tp, _tpFontScale);
      applyTpPos(tp);
    });
    if (fontDecBtn) fontDecBtn.addEventListener('click', function() {
      _tpFontScale = Math.max(0.7, Math.round((_tpFontScale - 0.1) * 10) / 10);
      saveTpFontScale(_tpFontScale);
      applyTpFontScale(tp, _tpFontScale);
      applyTpPos(tp);
    });

    // ── search input ──
    tp.addEventListener('input', function(e){
      if (e.target.id === 'cbt-tp-search-input') {
        _tpLiveTerm = e.target.value;
        /* v23.9.256 (L5c): Live narrows instantly; the verified half is
           debounced 150 ms trailing. */
        tpRenderSearchLive(_tpLiveTerm);
        cbtScheduleTpVerifiedSearch(_tpLiveTerm);
      }
    });

    // ── clear search ──
    tp.addEventListener('click', function(e){
      if (e.target.id === 'cbt-tp-search-clear') {
        var i = tp.querySelector('#cbt-tp-search-input');
        if (i) { i.value = ''; _tpLiveTerm = ''; if (_cbtTpVerifiedTimer) { clearTimeout(_cbtTpVerifiedTimer); _cbtTpVerifiedTimer = null; } tpRenderSearch(''); }
      }

    });
  }

  function injectTaskPanel() {
    var existingTp = document.getElementById('cbt-tp');
    if (existingTp && existingTp.isConnected) return;
    if (!shouldShowSearchPanel()) return;

    /* COMO's cart page clips fixed-position children, so ancestors get
       overflow:visible. The Outbound site needs none of that. */
    if (document.querySelector('div.job-details')) {
      var mainContent = document.querySelector('div.container.main-content') || document.querySelector('.container.main-content');
      if (mainContent) mainContent.style.overflow = 'visible';
      var body = document.querySelector('body');
      if (body) body.style.overflow = 'visible';
      var ngScope = document.querySelector('.ng-scope');
      if (ngScope) ngScope.style.overflow = 'visible';
      var el = document.querySelector('div.job-details');
      while (el && el !== document.body) {
        var s = window.getComputedStyle(el).overflow;
        if (s === 'hidden' || s === 'auto' || s === 'scroll') el.style.overflow = 'visible';
        el = el.parentElement;
      }
    }

    if (!_tpRef) {
      /* v23.9.253: same as injectPanel above — a failed attach leaves
         nothing half-wired cached, so the next health tick retries the
         whole build+attach. */
      var _tpBuilt = null;
      try { _tpBuilt = buildTaskPanel(); tpAttachDrag(_tpBuilt); tpAttachEvents(_tpBuilt); _tpRef = _tpBuilt; }
      catch(eAttachTp) { _tpRef = null; return; }
    }
    document.body.appendChild(_tpRef);
    applyUiScale();
  }

  /* Exactly one panel per page type:
       cart/task detail page -> Associate Search only
       dashboard view        -> Batcher Timers only                */
  var _panelMutationRun = coalesced(function() {
    try { ensureSortAttachment(); } catch(e0) {}
    if (shouldShowSearchPanel()) {
      /* cart/task detail, or any Outbound page -> Associate Search only */
      detachMainPanel();
      var tp = document.getElementById('cbt-tp');
      if (!tp || !tp.isConnected) injectTaskPanel();
      return;
    }
    /* nowhere the search panel belongs -> make sure it is gone */
    var tpOff = document.getElementById('cbt-tp');
    if (tpOff) { tpOff.remove(); }

    if (!isDashboardView()) { detachMainPanel(); return; }  /* Packages/Orders/etc */

    var mp = document.getElementById('cbt-panel');
    if (!mp || !mp.isConnected || mp._cbtParked) injectPanel();
  }, 50);

  var _cbtQuickMountPending = false;
  function cbtQuickDashboardMount() {
    if (document.hidden || !isDashboardView()) return;
    var panel = document.getElementById('cbt-panel');
    if (panel && panel.isConnected && !panel._cbtParked) return;
    /* v23.9.251: UNPARK SYNCHRONOUSLY. Moving the parked node back is just
       an insertBefore — it is safe inside observer delivery and history
       callbacks, and it puts the panel in the DOM in the same
       mutation-delivery microtask that inserted the anchor, BEFORE the
       next paint. Deferring it (setTimeout 0 / the 100ms retry chain)
       left a frame where /dash was shown without the panel — the flash
       the user sees when he comes back from a task, Packages, or another
       browser tab. A FRESH mount (no parked node) still yields via
       setTimeout, so framework cleanup can finish first. */
    if (panel && panel._cbtParked && findMountPoint()) { try { injectPanel(); } catch(eSyncUnpark) {} return; }
    if (_cbtQuickMountPending || !findMountPoint()) return;
    _cbtQuickMountPending = true;
    // Yield outside observer delivery/history callbacks so framework cleanup
    // can finish. Check the current route/anchor again before mounting.
    setTimeout(function(){
      _cbtQuickMountPending = false;
      if (!document.hidden && isDashboardView() && findMountPoint()) injectPanel();
    }, 0);
  }

  var _cbtLastPageMutation=0;
  var panelWatcher = new MutationObserver(function(mutations) {
    /* v23.9.243: a hidden tab needs no live DOM reaction — the browser
       delivers a backlog of mutations on return, and the catch-up paths
       (onRoute, pollActiveTasks) re-sync then. Skipping the loop entirely
       also skips the per-mutation sort-attachment + panel-mutation work. */
    if (document.hidden) return;
    // Packages is a virtualized, frequently filtered grid. Its row updates
    // need column fitting, not dashboard mounting/sorting/section scans.
    if (cbtPackagePage()) {
      for (var p = 0; p < mutations.length; p++) {
        if (!cbtMutationIsOnlyOwnUi(mutations[p])) {
          _cbtLastPageMutation = Date.now();
          cbtSchedulePackageFit();
          break;
        }
      }
      return;
    }
    try { cbtQuickDashboardMount(); } catch(e) {}
    /* v23.9.263: the task sorter lives in COMO's own task rows,
       not in the panel, so a dead sorter attachment heals even
       while collapsed (the user's normal state). Two property
       reads per mutation batch; ensureSortAttachment only
       attaches/sorts when the container actually changed. */
    if (isDashboardView() && (!_attached || !_attached.isConnected)) {
      try { ensureSortAttachment(); } catch(eSortHeal) {}
    }
    /* v23.9.227: collapsed = off — the quick mount above may still
       re-mount the collapsed header on return to /dash, but no mutation
       may trigger renders, package fits or panel work while off. */
    if (cbtIsPanelCollapsed()) return;
    /* Mount outside observer delivery so framework rebuilding can settle. */
    /* Our own Live clock, stats, QR, autocomplete, Time Left and modal updates
       must not cause a whole-page health/mount pass. The heavier attachment
       checks remain coalesced exactly as before. */
    for (var i = 0; i < mutations.length; i++) {
      if (!cbtMutationIsOnlyOwnUi(mutations[i])) {
        _cbtLastPageMutation=Date.now();
        /* On route returns, attach/sort before the coalesced panel work. The
           guard keeps ordinary live mutations on the existing local sorter. */
        if (!_attached || !_attached.isConnected) {
          try { ensureSortAttachment(); } catch(eSortReturn) {}
        }
        _panelMutationRun();
        cbtSchedulePackageFit();
        return;
      }
    }
  });

  /* ══════════════════════════════════════
     QR CODE FROM SELECTED TEXT
     Highlight any text on the page and a centered QR popup appears
     encoding it. The text field below the code is editable and the
     QR redraws live as you type. Click outside the card
     to close. The encoder library is embedded, so QR
     generation is instant, offline, and needs no external requests.
     qrcode-generator (MIT, Kazuhiko Arase) embedded below.
  ══════════════════════════════════════ */
  /* v23.9.239: the qrcode-generator library moved to the top of the IIFE (after the runtime guard) so the any-site QR-only path can use it before the COMO gate returns. */

  var _qrOverlay = null;
  var _qrRenderRAF = 0;
  var _qrLastRenderedText = null; /* v23.9.256 (L11): last rendered text — same-text refresh skips the re-encode */
  var _qrLastOpenedText = '';
  var _qrClosedText = '', _qrClosedAt = 0; /* v23.9.243: text + time of the last close — a mouseup on the same text within 1.5 s must not reopen the popup */
  var _qrClosedPressSeq = 0; /* v23.9.255: _cbtQrPressSeq at the last close */
  var _qrSelectionRoot = null; /* v23.9.243: open shadow root holding the selection (if any), so qrClose can clear it too */
  var _qrOutsideHandler = null;
  var _qrBlurHandler = null; /* v23.9.256 (R8): window blur handler, removed in qrTeardown */
  /* v23.9.254: dismissal is outside-click only (no auto-close, no
     Escape). An outside mousedown only ARMS the dismissal — see
     qrOutsideIsEcho / the armed-press watch in qrOpen. */
  var _qrOutsidePress = null; /* {x, y, at} once an outside press arms */
  var _qrOutsideMoveHandler = null, _qrOutsideUpHandler = null,
      _qrOutsideCancelHandler = null;
  var _qrOpenedAt = 0; /* Date.now() of the last open (echo guard) */
  var _qrOpenedPointerType = 'mouse'; /* pointerType that opened it */
  var _qrSelectionTimer = 0;
  var _qrDragCleanup = null;
  var QR_POSITION_KEY = 'cbt_qr_snap_position_v23953';
  var QR_DEFAULT_POSITION = 'bottom-center';
  var QR_ALLOWED_POSITIONS = {
    'bottom-left': 1,
    'bottom-center': 1,
    'bottom-right': 1
  };

  /* Every surface this script draws. Text inside these is not selectable and
     never becomes a QR code — the feature is for the page's own content. */
  var QR_UI_IDS = ['cbt-panel', 'cbt-tp', 'cbt-qr-overlay', 'cbt-afa-overlay', 'cbt-ac-drop'];

  function qrNormalizePosition(pos) {
    pos = String(pos || '');
    if (pos === 'middle-left') return 'bottom-left';
    if (pos === 'middle-center') return 'bottom-center'; /* v23.9.262: the old vertical-middle position is the bottom middle now */
    if (pos === 'center') return 'bottom-center'; /* v23.9.262: v261 could have saved the true-center value; it lands on bottom-center now */
    if (pos === 'middle-right') return 'bottom-right';
    return QR_ALLOWED_POSITIONS[pos] ? pos : QR_DEFAULT_POSITION;
  }

  function qrLoadPosition() {
    try {
      var saved = qrNormalizePosition(localStorage.getItem(QR_POSITION_KEY) || '');
      return saved;
    } catch(e) {}
    return QR_DEFAULT_POSITION;
  }

  function qrSavePosition(pos) {
    pos = qrNormalizePosition(pos);
    try { localStorage.setItem(QR_POSITION_KEY, pos); } catch(e) {}
    return pos;
  }

  function qrApplyPosition(pos) {
    if (!_qrOverlay) return;
    pos = qrNormalizePosition(pos);
    _qrOverlay.setAttribute('data-qr-pos', pos);
    qrRefreshArrowState();
  }

  function qrRefreshArrowState() {
    if (!_qrOverlay) return;

    var leftBtn = _qrOverlay.querySelector('#cbt-qr-left');
    var rightBtn = _qrOverlay.querySelector('#cbt-qr-right');
    if (!leftBtn || !rightBtn) return;

    var pos = _qrOverlay.getAttribute('data-qr-pos') || qrLoadPosition();
    var col = String(pos).split('-').pop();

    leftBtn.disabled = col === 'left';
    rightBtn.disabled = col === 'right';

    leftBtn.title = 'Move QR left';
    rightBtn.title = 'Move QR right';
  }

  function qrMoveHorizontal(direction) {
    if (!_qrOverlay) return;

    direction = direction < 0 ? -1 : 1;

    var current = _qrOverlay.getAttribute('data-qr-pos') || qrLoadPosition();
    var parts = String(current).split('-');
    var row = 'bottom';
    var cols = ['left', 'center', 'right'];
    var idx = cols.indexOf(parts[1]);
    if (idx < 0) idx = 2;

    var nextIdx = Math.max(0, Math.min(2, idx + direction));
    if (nextIdx === idx) {
      qrRefreshArrowState();
      return;
    }

    var nextPos = qrSavePosition(row + '-' + cols[nextIdx]);
    qrApplyPosition(nextPos);

  }

  /* Snap a dragged QR card along the bottom row: dropping it in the
     middle third of the screen, both ways, lands it on bottom-center;
     anywhere else it snaps to bottom-left / bottom-center /
     bottom-right by column. v23.9.262: the user corrected v261 — the
     menu belongs at the bottom middle, always, never in the true
     center of the screen. */
  function qrSnapPositionFromPoint(clientX, clientY) {
    var vw = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
    var vh = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);

    /* Middle third of the viewport, both ways: bottom-center. */
    if (clientX >= vw / 3 && clientX <= (vw * 2 / 3) &&
        clientY >= vh / 3 && clientY <= (vh * 2 / 3)) {
      return 'bottom-center';
    }

    var col = clientX < vw / 3
      ? 'left'
      : clientX > (vw * 2 / 3)
        ? 'right'
        : 'center';

    return 'bottom-' + col;
  }

  function qrEnableSnapDrag(card) {
    if (!card) return;
    var head = card.querySelector('#cbt-qr-head');
    if (!head) return;

    var dragging = false;
    var pointerId = null;
    var lastX = 0;
    var lastY = 0;

    function onMove(e) {
      if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return;
      lastX = e.clientX;
      lastY = e.clientY;
      try { e.preventDefault(); } catch(ignore) {}
    }

    function finish(e) {
      if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return;
      dragging = false;

      if (isFinite(e.clientX)) lastX = e.clientX;
      if (isFinite(e.clientY)) lastY = e.clientY;

      var pos = qrSavePosition(qrSnapPositionFromPoint(lastX, lastY));
      qrApplyPosition(pos);

      try {
        if (pointerId !== null && head.releasePointerCapture) {
          head.releasePointerCapture(pointerId);
        }
      } catch(ignore) {}
      pointerId = null;
      try { e.preventDefault(); } catch(ignore2) {}
    }

    function onDown(e) {
      /* Header controls keep their own click behavior and never start drag. */
      if (e.target && e.target.closest &&
          e.target.closest('#cbt-qr-left,#cbt-qr-right')) return;

      dragging = true;
      pointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;

      try {
        if (head.setPointerCapture) head.setPointerCapture(pointerId);
      } catch(ignore) {}
      try { e.preventDefault(); } catch(ignore2) {}
    }

    head.addEventListener('pointerdown', onDown);
    head.addEventListener('pointermove', onMove);
    head.addEventListener('pointerup', finish);
    head.addEventListener('pointercancel', finish);

    _qrDragCleanup = function(){
      try { head.removeEventListener('pointerdown', onDown); } catch(e0) {}
      try { head.removeEventListener('pointermove', onMove); } catch(e1) {}
      try { head.removeEventListener('pointerup', finish); } catch(e2) {}
      try { head.removeEventListener('pointercancel', finish); } catch(e3) {}
      dragging = false;
      pointerId = null;
    };
  }

  /* Walks up through shadow roots as well as normal parents. */
  function qrInScriptUI(node) {
    var n = node, guard = 0;
    while (n && guard++ < 200) {
      if (n.nodeType === 1 && n.id && QR_UI_IDS.indexOf(n.id) !== -1) return true;
      if (n.nodeType === 11 && n.host) { n = n.host; continue; }   /* shadow root */
      n = n.parentNode;
    }
    return false;
  }

  function qrRender(text) {
    var host = document.getElementById('cbt-qr-svg');
    var err = document.getElementById('cbt-qr-err');
    if (!host) return;

    text = String(text || '');
    /* v23.9.256 (L11): same text as the last render — skip the re-encode. */
    if (text === _qrLastRenderedText) return;
    if (!text.trim()) {
      host.innerHTML = '';
      if (err) err.style.display = 'none';
      _qrLastRenderedText = text;
      return;
    }

    try {
      var qr = qrcode(0, 'M');
      qr.addData(text);
      qr.make();

      var n = qr.getModuleCount();
      var quiet = 4;
      var size = n + quiet * 2;
      var path = '';

      /* One SVG path is substantially cheaper than hundreds of DOM nodes and
         does not depend on Canvas APIs, which some browser privacy extensions
         can restrict. */
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (!qr.isDark(r, c)) continue;
          var x = c + quiet;
          var y = r + quiet;
          path += 'M' + x + ' ' + y + 'h1v1h-1z';
        }
      }

      host.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" ' +
             'viewBox="0 0 ' + size + ' ' + size + '" ' +
             'preserveAspectRatio="xMidYMid meet" ' +
             'role="img" aria-label="Generated QR code">' +
          '<rect width="' + size + '" height="' + size + '" fill="#ffffff"/>' +
          '<path d="' + path + '" fill="#000000"/>' +
        '</svg>';

      if (err) {
        err.textContent = '';
        err.style.display = 'none';
      }
      _qrLastRenderedText = text;
    } catch(e) {
      host.innerHTML = '';
      if (err) {
        err.textContent = 'Could not generate QR code';
        err.style.display = 'block';
      }
      _qrLastRenderedText = null;
      try { console.warn('[CBT QR] QR generation failed:', e); } catch(ignore) {}
    }
  }

  function qrScheduleRender(text) {
    if (_qrRenderRAF) {
      try { cancelAnimationFrame(_qrRenderRAF); } catch(e) {}
    }
    var raf = (typeof requestAnimationFrame === 'function')
      ? requestAnimationFrame
      : function(cb){ return setTimeout(cb, 16); };

    _qrRenderRAF = raf(function(){
      _qrRenderRAF = 0;
      qrRender(text);
    });
  }

  /* v23.9.254: remove the armed-press watch (move/up/cancel listeners)
     and forget the press. Idempotent — safe to call from qrTeardown,
     from the mouseup handler itself, and from a press inside the card. */
  function qrClearOutsideWatch() {
    if (_qrOutsideMoveHandler) {
      try { document.removeEventListener('mousemove', _qrOutsideMoveHandler, true); } catch(e) {}
      _qrOutsideMoveHandler = null;
    }
    if (_qrOutsideUpHandler) {
      try { document.removeEventListener('mouseup', _qrOutsideUpHandler, true); } catch(e) {}
      _qrOutsideUpHandler = null;
    }
    if (_qrOutsideCancelHandler) {
      try { document.removeEventListener('pointercancel', _qrOutsideCancelHandler, true); } catch(e) {}
      _qrOutsideCancelHandler = null;
    }
    _qrOutsidePress = null;
  }

  /* v23.9.254: is this mousedown the compatibility echo of the touch/pen
     gesture that just opened the popup? Chrome dispatches a synthetic
     mousedown after the pointerup of a touch drag-select (and pen
     drag-selects dispatch one too, with no firesTouch signal to tell it
     apart — hence the timing-only pen branch). A real mouse press is
     never an echo; a real touch/pen tap more than 500 ms after the open
     still dismisses. */
  function qrOutsideIsEcho(e) {
    if (!_qrOverlay || !_qrOpenedAt) return false;
    if (Date.now() - _qrOpenedAt >= QR_OPEN_ECHO_MS) return false;
    if (_qrOpenedPointerType === 'touch') {
      try { return !!(e && e.sourceCapabilities && e.sourceCapabilities.firesTouch); } catch(e2) { return false; }
    }
    if (_qrOpenedPointerType === 'pen') return true;
    return false;
  }

  function qrTeardown() {
    qrClearOutsideWatch();
    /* v23.9.256 (R8): the blur listener is registered with the outside
       handler in qrOpen and removed here, so it cannot accumulate. */
    if (_qrBlurHandler) { try { window.removeEventListener('blur', _qrBlurHandler, true); } catch(eB) {} _qrBlurHandler = null; }
    _qrLastRenderedText = null;
    if (_qrDragCleanup) {
      try { _qrDragCleanup(); } catch(eDrag) {}
      _qrDragCleanup = null;
    }
    if (_qrSelectionTimer) {
      clearTimeout(_qrSelectionTimer);
      _qrSelectionTimer = 0;
    }
    if (_qrRenderRAF) {
      try { cancelAnimationFrame(_qrRenderRAF); } catch(e0) {}
      _qrRenderRAF = 0;
    }
    if (_qrOutsideHandler) {
      try { document.removeEventListener('mousedown', _qrOutsideHandler, true); } catch(e1) {}
      _qrOutsideHandler = null;
    }
    if (_qrOverlay && _qrOverlay.parentNode) _qrOverlay.parentNode.removeChild(_qrOverlay);
    _qrOverlay = null;
    _qrLastOpenedText = '';
  }

  function qrClose() {
    var _closedText = _qrLastOpenedText;
    qrTeardown();
    _qrClosedText = _closedText; _qrClosedAt = Date.now();
    _qrClosedPressSeq = _cbtQrPressSeq;
    /* The page text stays highlighted behind the popup. Left alone, a later
       mouseup would read that same selection and reopen the popup on its
       own. Dropping the selection means closed stays closed until a NEW
       highlight is made. */
    try {
      var s = window.getSelection();
      if (s && s.removeAllRanges) s.removeAllRanges();
    } catch(e) {}
    /* v23.9.243: also clear a selection held inside an open shadow root
       (recorded when the popup opened). A window-only clear left it
       highlighted and the next mouseup reopened the popup. */
    try {
      if (_qrSelectionRoot && typeof _qrSelectionRoot.getSelection === 'function') {
        var rs = _qrSelectionRoot.getSelection();
        if (rs && rs.removeAllRanges) rs.removeAllRanges();
      }
    } catch(e2) {}
    _qrSelectionRoot = null;
  }

  function qrOpen(text) {
    text = String(text || '').trim();
    if (!text) return;
    /* v23.9.254: a fresh open (or re-highlight of the same text) starts
       a new echo window — the opening gesture's own compatibility
       mousedown must not dismiss what it just opened. No auto-close any
       more: once open, the popup stays until an outside click. */
    _qrOpenedAt = Date.now();

    /* Same text + already open = no DOM rebuild. But the user may have
       edited the input since opening — reset the field to the selected
       text and re-render so the popup matches the selection again
       instead of leaving a stale edit on screen. */
    if (_qrOverlay && _qrOverlay.isConnected && _qrLastOpenedText === text) {
      var _sameInput = _qrOverlay.querySelector('#cbt-qr-input');
      if (_sameInput) _sameInput.value = text;
      qrRender(text);
      return;
    }

    qrTeardown();
    _qrLastOpenedText = text;

    _qrOverlay = document.createElement('div');
    _qrOverlay.id = 'cbt-qr-overlay';
    _qrOverlay.innerHTML =
      '<div id="cbt-qr-card" role="dialog" aria-label="QR Code">' +
        '<div id="cbt-qr-head">' +
          '<span id="cbt-qr-head-left">' +
            '<button id="cbt-qr-left" type="button" title="Move QR left" aria-label="Move QR left">←</button>' +
          '</span>' +
          '<span id="cbt-qr-title">QR Code</span>' +
          '<span id="cbt-qr-head-right">' +
            '<button id="cbt-qr-right" type="button" title="Move QR right" aria-label="Move QR right">→</button>' +
          '</span>' +
        '</div>' +
        '<div id="cbt-qr-canvas-wrap"><div id="cbt-qr-svg" aria-live="polite"></div></div>' +
        '<div id="cbt-qr-err"></div>' +
        '<input id="cbt-qr-input" type="text" spellcheck="false" autocomplete="off" aria-label="QR value" placeholder="Text to encode..."/>' +
      '</div>';

    document.body.appendChild(_qrOverlay);

    /* Position survives close/reopen and every new text highlight. */
    qrApplyPosition(qrLoadPosition());
    applyUiScale();

    var card = _qrOverlay.querySelector('#cbt-qr-card');
    var input = _qrOverlay.querySelector('#cbt-qr-input');
    /* v23.9.256 (R11): a null input used to be dereferenced before the
       outside-dismiss handler was registered, leaving an orphaned popup
       with no dismiss path. Tear down instead. */
    if (!input) { qrTeardown(); return; }
    input.value = text;

    var qrLeftBtn = _qrOverlay.querySelector('#cbt-qr-left');
    var qrRightBtn = _qrOverlay.querySelector('#cbt-qr-right');

    if (qrLeftBtn) {
      qrLeftBtn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        qrMoveHorizontal(-1);
      });
    }
    if (qrRightBtn) {
      qrRightBtn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        qrMoveHorizontal(1);
      });
    }
    /* v23.9.244: no cbtEnsureBranding() call here any more — it only
       existed to heal the QR card's branding line, which is gone. */

    qrRefreshArrowState();
    qrEnableSnapDrag(card);

    /* Re-render at most once per animation frame while editing. */
    input.addEventListener('input', function(){
      qrScheduleRender(input.value);
    });

    /* The page stays completely clear/clickable. A temporary document listener
       exists ONLY while the small QR card is open and only checks one contains()
       call. */
    /* v23.9.254: dismissal is by outside CLICK only — no auto-close, no
       Escape. A mousedown outside only ARMS the dismissal; the popup
       closes on the mouseup, and only if the press did not move. A press
       that moves more than QR_OUTSIDE_DRAG_PX is a (re)highlight drag,
       not a click: the dismissal is cancelled and the drag's mouseup
       reopens/refreshes through the normal selection queue — so a fast
       highlight that is immediately re-dragged to fix it can no longer
       make the popup vanish. The closing mouseup is the same event the
       queue reads, and qrClose() drops the page selection, so it cannot
       reopen the popup. Clicks inside the card never arm anything.
       (v23.9.243 note, superseded: the old code closed immediately on
       mousedown outside — that is exactly the race this fixes.) */
    _qrOutsideHandler = function(e) {
      if (!_qrOverlay || !card || card.contains(e.target)) { qrClearOutsideWatch(); return; }
      if (qrOutsideIsEcho(e)) return;
      if (_qrOutsidePress) qrClearOutsideWatch();
      var _qx = (e && isFinite(e.clientX)) ? e.clientX : 0;
      var _qy = (e && isFinite(e.clientY)) ? e.clientY : 0;
      _qrOutsidePress = { x: _qx, y: _qy, at: Date.now() };
      _qrOutsideMoveHandler = function(ev) {
        if (!_qrOutsidePress) return;
        var _mx = (ev && isFinite(ev.clientX)) ? ev.clientX : _qx;
        var _my = (ev && isFinite(ev.clientY)) ? ev.clientY : _qy;
        if (Math.abs(_mx - _qrOutsidePress.x) > QR_OUTSIDE_DRAG_PX ||
            Math.abs(_my - _qrOutsidePress.y) > QR_OUTSIDE_DRAG_PX) {
          qrClearOutsideWatch();
        }
      };
      _qrOutsideUpHandler = function() {
        var _press = _qrOutsidePress;
        qrClearOutsideWatch();
        if (!_press || !_qrOverlay) return;
        if (Date.now() - _press.at > 10000) return;
        qrClose();
      };
      _qrOutsideCancelHandler = function() { qrClearOutsideWatch(); };
      document.addEventListener('mousemove', _qrOutsideMoveHandler, true);
      document.addEventListener('mouseup', _qrOutsideUpHandler, true);
      document.addEventListener('pointercancel', _qrOutsideCancelHandler, true);
    };
    document.addEventListener('mousedown', _qrOutsideHandler, true);

    /* v23.9.256 (R8): a window blur while a press is armed means its
       mouseup may never arrive (alt-tab / window switch) — clear the
       armed watch instead of leaving it armed. The 10 s stale rule for
       the press itself is unchanged. */
    _qrBlurHandler = function(){ if (_qrOutsidePress) qrClearOutsideWatch(); };
    try { window.addEventListener('blur', _qrBlurHandler, true); } catch(eBlurReg) { _qrBlurHandler = null; } /* v23.9.256 (R8): registration is guarded like every other listener here — a host without window.addEventListener must not break the popup */

    qrRender(text);
  }

  function qrCleanSelectedText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function qrControlSelection(target) {
    if (!target || target.nodeType !== 1) return '';
    if (qrInScriptUI(target)) return '';

    var tag = String(target.tagName || '').toLowerCase();
    if (tag !== 'input' && tag !== 'textarea') return '';

    try {
      var start = Number(target.selectionStart);
      var end = Number(target.selectionEnd);
      if (!isFinite(start) || !isFinite(end) || end <= start) return '';
      return qrCleanSelectedText(String(target.value || '').slice(start, end));
    } catch(e) {
      return '';
    }
  }

  function qrInContentEditable(node) {
    /* Mirror of qaInEditable, scoped to contenteditable only: the COMO path
       deliberately still fires on plain input/textarea selections (they have
       their own selection API via qrControlSelection), but a selection made
       while editing rich text must not pop a QR. */
    if (!node) return false;
    if (node.nodeType === 3) node = node.parentNode;
    while (node) {
      if (node.nodeType === 1 && node.isContentEditable) return true;
      node = node.parentNode;
    }
    return false;
  }

  function qrSelectionFromObject(sel) {
    if (!sel || sel.isCollapsed || !sel.rangeCount) return '';

    var text = qrCleanSelectedText(sel.toString());
    if (!text) return '';

    try {
      if (qrInScriptUI(sel.anchorNode) || qrInScriptUI(sel.focusNode)) return '';
      if (qrInContentEditable(sel.anchorNode) || qrInContentEditable(sel.focusNode)) return '';
      var common = sel.getRangeAt(0).commonAncestorContainer;
      if (qrInScriptUI(common)) return '';
      if (qrInContentEditable(common)) return '';
    } catch(e) {}

    return text;
  }

  function qrSelectionText(event) {
    /* Inputs/textareas have their own selectionStart/selectionEnd API and do
       not always appear in window.getSelection(). */
    var direct = qrControlSelection(event && event.target);
    if (direct) return direct;
    /* v23.9.243: a selection that starts inside a contenteditable is
       editing, not a highlight to encode (see qrInContentEditable). */
    if (event && event.target && qrInContentEditable(event.target)) return '';

    var candidates = [];

    function addSelection(sel) {
      if (!sel) return;
      if (candidates.indexOf(sel) === -1) candidates.push(sel);
    }

    try { addSelection(window.getSelection()); } catch(e0) {}
    try { addSelection(document.getSelection()); } catch(e1) {}

    /* COMO uses KAT/web components. If the highlight lives in an open shadow
       root, use that root's selection API when the browser exposes it. */
    try {
      var path = event && typeof event.composedPath === 'function'
        ? event.composedPath()
        : [];

      for (var i = 0; i < path.length; i++) {
        var node = path[i];
        if (!node) continue;

        var root = null;
        try {
          if (node.nodeType === 11) root = node;
          else if (node.getRootNode) root = node.getRootNode();
        } catch(e2) {}

        if (root && typeof root.getSelection === 'function') {
          try { addSelection(root.getSelection()); } catch(e3) {}
        }
      }
    } catch(e4) {}

    var best = '';
    for (var j = 0; j < candidates.length; j++) {
      var value = qrSelectionFromObject(candidates[j]);
      if (value && value.length > best.length) best = value;
    }
    return best;
  }

  function qrOpenCurrentSelection(event) {
    var selected = qrSelectionText(event);
    if (!selected) return;
    /* v23.9.255: same closed-text suppression as the any-site path (see
       qaOpenCurrentSelection), now gated on the press sequence: it only
       blocks the closing click's own trailing read. A fresh press after
       the close (a new double-click, a new drag) is a deliberate
       re-highlight of the same text, so it opens again. */
    if (selected === _qrClosedText && Date.now() - _qrClosedAt < 1500 &&
        _qrClosedPressSeq === _cbtQrPressSeq) return;
    _qrSelectionRoot = cbtShadowSelectionRoot(event);
    _qrOpenedPointerType = (event && event.pointerType) || 'mouse';
    qrOpen(selected);
  }

  function qrQueueSelectionOpen(event) {
    if (event && qrInScriptUI(event.target)) return;
    /* v23.9.253: plain clicks have no selection — skip the composedPath()
       snapshot below. Inputs keep their selection outside
       window.getSelection(), so an input selection still passes via
       qrControlSelection. */
    if (!cbtHasWindowSelection()) {
      var _ctlSel = '';
      try { _ctlSel = qrControlSelection(event.target); } catch(eCtlSel) {}
      if (!_ctlSel) return;
    }

    if (_qrSelectionTimer) {
      clearTimeout(_qrSelectionTimer);
      _qrSelectionTimer = 0;
    }

    /* Capture the useful event fields before the browser/event object is
       recycled. composedPath() is captured now for shadow-root support. */
    var snapshot = {
      target: event ? event.target : null,
      pointerType: event ? event.pointerType : undefined,
      route: location.href,
      path: []
    };
    try {
      if (event && typeof event.composedPath === 'function') {
        snapshot.path = event.composedPath();
      }
    } catch(e) {}

    snapshot.composedPath = function(){ return snapshot.path || []; };

    /* Selection finalization happens after pointer/mouse up. One zero-delay
       task is enough; no repeated checking is needed. */
    _qrSelectionTimer = setTimeout(function(){
      _qrSelectionTimer = 0;
      if (location.href !== snapshot.route || (snapshot.target && snapshot.target.isConnected === false)) return;
      qrOpenCurrentSelection(snapshot);
    }, 0);
  }

  /* v23.9.255: start the shared press sequence on the COMO path —
     this code only runs after the COMO gate and the v241 frame guard. */
  cbtQrStartPressSeq();

  /* Restored QR feature. Capture phase is intentional: some COMO/KAT
     components stop mouse/pointer events before they bubble to document.
     Capture lets the QR feature see the completed selection without adding
     any observer, interval, polling, or network request. */
  if (typeof PointerEvent !== 'undefined') {
    document.addEventListener('pointerup', qrQueueSelectionOpen, true);
  } else {
    document.addEventListener('mouseup', qrQueueSelectionOpen, true);
  }

  /* Keyboard text selection remains supported. */
  document.addEventListener('keyup', function(e) {
    if (!e || !e.shiftKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' &&
        e.key !== 'ArrowUp' && e.key !== 'ArrowDown' &&
        e.key !== 'Home' && e.key !== 'End') return;
    qrQueueSelectionOpen(e);
  }, true);

  /* v23.9.254: no Escape close any more — dismissal is outside-click
     only, so the popup stays up however long the user wants it. */


  /* ══════════════════════════════════════
     AUTO FORCE ASSIGN

     Does exactly what doing it by hand does, just without opening each
     cart: POST /api/store/{storeId}/job/{jobId}/forceAssignable with
     {"ignoreProblemSolve": false}, on the page's own logged-in session.
     No auth, permission or CSRF handling is touched — the browser attaches
     the same session it uses for every other click, and nothing is
     requested that the account cannot already do by hand.

     Carts are read off the dashboard you are looking at: only rows whose
     status reads UNASSIGNABLE are eligible. Full job IDs come from the
     row's own link, falling back to the dashboard API responses the
     script already sees. One cart at a time, re-checked immediately
     before each request, never the same cart twice.
  ══════════════════════════════════════ */
  var AFA_DELAY_MS   = 900;    /* pause between carts */
  var AFA_TIMEOUT_MS = 15000;  /* give up on a single request after this */
  var _afaJobIndex = Object.create(null);  /* shortRef -> full job id */
  var _afaJobInfo  = Object.create(null);  /* job id -> { assignability, ref } */
  /* Duplicate prevention is scoped to ONE run: it is emptied when a run
     starts and again when it ends. A cart that failed, or that the request
     did not shift out of Partially Batched, therefore stays eligible for
     the next press of Force Assign instead of being locked out for the
     rest of the session. */
  var _afaDone     = Object.create(null);  /* job id -> claimed during THIS run */
  var _afaRunning  = false, _afaStop = false, _afaOverlay = null;
  var _afaRunState = null;
  /* v23.9.267: Tracking Lookup open hook. The header search
     button (v23.9.276; the Run menu before that) is defined
     before the cbtTrk module (end of file), so it calls
     through this hook; the module assigns it. Null until
     then, and the click checks before calling, so clicking
     before module init cannot throw. */
  var _cbtTrkOpenHook = null;
  /* v23.9.284: Search Package Back button hook restored
     (removed in v276) at the user's request
     (Dec 24, 2026): Back from the search list view
     closes Search Package and brings him to the Run
     menu (Cart Actions) — the same path as clicking
     Run, no cart action triggered. Guarded so a
     failure to open Run cannot throw or stick state.
     X/Esc/backdrop still close to the dashboard only. */
  var _cbtTrkBackHook = function () {
    try { cbtHandleRunClick(); } catch (eTrkBack) {}
  };

  /* Missing QR is checked only after the user explicitly clicks its button.
     Opening Run never creates authenticated hidden job-detail pages. */
  var _afaMissingMenuInfo = null;
  var _afaMissingMenuCheckSeq = 0;

  /* Job ids look like {storeId}_CHECKIN_SERVICE_PUP-C-{uuid} */
  function afaLooksLikeJobId(v) {
    if (typeof v !== 'string' || v.length < 30 || v.indexOf('_') === -1) return false;
    return STORE_ID ? v.indexOf(STORE_ID) === 0 : true;
  }

  /* Harvest shortRef -> full id from whatever JSON the dashboard fetches,
     so a row's short id can be resolved even if its link carries no href. */
  function afaRecordJobs(obj, depth) {
    if (obj == null || depth > 6) return;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length && i < 5000; i++) afaRecordJobs(obj[i], depth + 1);
      return;
    }
    if (typeof obj !== 'object') return;
    var ref = obj.shortClientRef;
    if (typeof ref === 'string' && ref) {
      var id = null, named = ['id','jobId','jobID','taskId'];
      for (var n = 0; n < named.length; n++) { if (afaLooksLikeJobId(obj[named[n]])) { id = obj[named[n]]; break; } }
      if (!id) { for (var k in obj) { if (afaLooksLikeJobId(obj[k])) { id = obj[k]; break; } } }
      if (id) {
        _afaJobIndex[ref] = id;
        var asg = afaAssignabilityFrom(obj);
        if (!_afaJobInfo[id]) _afaJobInfo[id] = { ref: ref, assignability: null };
        _afaJobInfo[id].ref = ref;
        _afaJobInfo[id].lastSeen = Date.now();
        _afaJobInfo[id].canComplete = afaCompletionCapability(obj);
        _afaJobInfo[id].completionCheckedAt = Date.now();
        if (asg) _afaJobInfo[id].assignability = asg;
        var assignedCart = afaAssignedCartFromJson(obj);
        if (assignedCart) _afaJobInfo[id].assignedCart = assignedCart;
      }
    }
    for (var k2 in obj) { var v = obj[k2]; if (v && typeof v === 'object') afaRecordJobs(v, depth + 1); }
  }

  /* Every dashboard row whose status reads UNASSIGNABLE.
     'ASSIGNABLE' rows are NOT matched: the test is for the whole word
     UNASSIGNABLE, and rows in the Partially Batched / Staged for Pickup
     sections are excluded exactly like the Time Left column excludes them. */
  /* Pull an ASSIGNABLE / UNASSIGNABLE verdict out of a job record.
     Field names are not assumed: any property whose name mentions
     "assign" and whose value is one of those two words counts. Falls back
     to a whole-object scan so a renamed field still resolves. */
  function afaAssignabilityFrom(obj) {
    if (!obj || typeof obj !== 'object') return null;
    var k, v;
    for (k in obj) {
      v = obj[k];
      if (typeof v !== 'string') continue;
      if (!/assign/i.test(k)) continue;
      if (/^UNASSIGNABLE$/i.test(v.trim())) return 'UNASSIGNABLE';
      if (/^ASSIGNABLE$/i.test(v.trim()))   return 'ASSIGNABLE';
    }
    for (k in obj) {
      v = obj[k];
      if (typeof v !== 'string') continue;
      if (/^UNASSIGNABLE$/i.test(v.trim())) return 'UNASSIGNABLE';
      if (/^ASSIGNABLE$/i.test(v.trim()))   return 'ASSIGNABLE';
    }
    return null;
  }

  /* Ask the server directly for one job's details. Read-only GET; if the
     endpoint is not there it simply fails and the caller falls back to the
     dashboard data the script already holds. */
    function afaFetchJobInfo(jobId) {
    if (!cbtNativeSessionRecent(60000)) return Promise.resolve(null);
    var url = COMO_BASE + '/api/store/' + STORE_ID + '/job/' + encodeURIComponent(jobId);
    var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, AFA_TIMEOUT_MS);
    var opts = { method: 'GET', credentials: 'include', headers: { 'Accept': 'application/json' } };
    if (ctrl) opts.signal = ctrl.signal;
    return _origFetch(url, opts).then(function(res){
      if (!res.ok || res.redirected || cbtAuthLikeUrl(res.url) || !/json/i.test(res.headers.get('content-type') || '')) {
        if (res.status === 401 || res.status === 403 || res.redirected || cbtAuthLikeUrl(res.url)) cbtSuspendForAuth();
        clearTimeout(timer); return null;
      }
      return res.json().then(function(j){ clearTimeout(timer); return j; }, function(){ clearTimeout(timer); return null; });
    }, function(){ clearTimeout(timer); return null; });
  }

  /* ══════════════════════════════════════
     P-1-H LAST KNOWN LOCATION HIGHLIGHT

     Reuses the existing read-only job-details endpoint. One request runs at
     a time, results are cached, and the existing dashboard update flow merely
     schedules a debounced scan. No extra MutationObserver or rapid interval.
  ══════════════════════════════════════ */
  var P1H_POSITIVE_CACHE_MS = 90000;
  var P1H_NEGATIVE_CACHE_MS = 180000;
  var P1H_RETRY_MS = 60000;
  /* Two paced reads provide much faster first-time highlighting while the
     cache and direct row index keep DOM/network pressure safely bounded. */
  var P1H_REQUEST_GAP_MS = 60;
  var P1H_MAX_REQUESTS = 2;
  var P1H_STARTUP_DELAY_MS = 800;
  var P1H_SESSION_KEY = 'cbt_p1h_positive_v239168';
  var _p1hCache = new Map();       /* job id -> {match, expires} */
  var _p1hRefToId = new Map();     /* visible short reference -> job id */
  var _p1hIdToRef = new Map();     /* job id -> most recent visible reference */
  var _p1hVisibleCards = new Map(); /* job id -> currently rendered rows */
  var _p1hQueue = [];
  var _p1hQueued = new Set();
  var _p1hInFlight = new Set();
  var _p1hActiveRequests = 0;
  var _p1hScheduleTimer = null;
  var _p1hPumpTimer = null;
  var _p1hPersistTimer = null;
  var _p1hLastScanAt = 0;
  var _p1hLastFullScanAt = 0, _p1hLastScanSig = ''; /* v23.9.256 (L8): last full visible scan + card signature */
  var _p1hStartupReadyAt = Date.now() + P1H_STARTUP_DELAY_MS;
  var _p1hLiveSignatures = new Map();

  function p1hRestorePositiveMatches() {
    try {
      var saved = JSON.parse(sessionStorage.getItem(P1H_SESSION_KEY) || 'null');
      if (!saved || saved.store !== STORE_ID || Date.now() - Number(saved.savedAt || 0) > 30 * 60000 ||
          !Array.isArray(saved.ids)) return;
      saved.ids.slice(0, 500).forEach(function(entry){
        var id = (entry && typeof entry === 'object') ? entry.id : entry;
        var ref = (entry && typeof entry === 'object') ? entry.ref : '';
        if (id) _p1hCache.set(String(id), { match: true, expires: 0 });
        if (id && ref) {
          _p1hRefToId.set(String(ref), String(id));
          _p1hIdToRef.set(String(id), String(ref));
        }
      });
    } catch(e) {}
  }

  function p1hPersistPositiveMatches() {
    if (_p1hPersistTimer !== null) return;
    _p1hPersistTimer = setTimeout(function(){
      _p1hPersistTimer = null;
      try {
        var ids = [];
        _p1hCache.forEach(function(entry, id){
          if (!entry || !entry.match || ids.length >= 500) return;
          var ref = _p1hIdToRef.get(id) || '';
          ids.push(ref ? { id: id, ref: ref } : id);
        });
        sessionStorage.setItem(P1H_SESSION_KEY, JSON.stringify({
          store: STORE_ID,
          savedAt: Date.now(),
          ids: ids
        }));
      } catch(e) {}
    }, 180);
  }

  p1hRestorePositiveMatches();

  /* Only meaningful task-state changes invalidate a cached location result.
     Package-progress counters intentionally are not part of this signature;
     otherwise every scan would restart the job-detail request cycle. */
  function p1hNoteLiveTaskChanges(canonical) {
    if (!canonical || typeof canonical.forEach !== 'function') return;
    var seen = new Set();
    canonical.forEach(function(data, ref){
      var id = _afaJobIndex[ref] || _p1hRefToId.get(ref);
      if (!id || !data) return;
      id = String(id); seen.add(id);
      var signature = [
        data.state || '', data.operationState || '',
        cbtTaskGeneration(data) || '',
        data.associateId || data.associate || '',
        data.driverAssignment || '', data.totalExpectedPackages || ''
      ].join('|');
      var previous = _p1hLiveSignatures.get(id);
      _p1hLiveSignatures.set(id, signature);
      if (previous !== undefined && previous !== signature) {
        var cached = _p1hCache.get(id);
        if (cached) cached.expires = 0;
      }
    });
    if (_p1hLiveSignatures.size > 500) {
      _p1hLiveSignatures.forEach(function(value, id){
        if (!seen.has(id) && !_p1hCache.has(id)) _p1hLiveSignatures.delete(id);
      });
    }
  }

  function p1hStartsHere(value) {
    return /^P-1-H/i.test(String(value == null ? '' : value).trim());
  }

  function p1hValueContainsMatch(value, depth) {
    if (value == null || depth > 3) return false;
    if (typeof value === 'string' || typeof value === 'number') return p1hStartsHere(value);
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length && i < 100; i++) {
        if (p1hValueContainsMatch(value[i], depth + 1)) return true;
      }
      return false;
    }
    if (typeof value !== 'object') return false;
    for (var k in value) {
      if (p1hValueContainsMatch(value[k], depth + 1)) return true;
    }
    return false;
  }

  function p1hPayloadMatches(root) {
    var matched = false;
    function walk(value, depth) {
      if (matched || value == null || depth > 9) return;
      if (Array.isArray(value)) {
        for (var i = 0; i < value.length && i < 4000 && !matched; i++) walk(value[i], depth + 1);
        return;
      }
      if (typeof value !== 'object') return;
      for (var key in value) {
        var normalized = String(key).replace(/[^a-z0-9]/gi, '').toLowerCase();
        if (normalized.indexOf('lastknownlocation') !== -1 &&
            p1hValueContainsMatch(value[key], 0)) {
          matched = true;
          return;
        }
      }
      for (var childKey in value) {
        var child = value[childKey];
        if (child && typeof child === 'object') walk(child, depth + 1);
        if (matched) return;
      }
    }
    walk(root, 0);
    return matched;
  }

  function p1hCardIdentity(card) {
    if (!card) return null;
    var link = null;
    try { link = card.querySelector('a[href*="jobId="]') || card.querySelector('a'); } catch(e) {}
    var ref = link ? String(link.textContent || '').trim() : '';
    var id = null;
    var href = link ? (link.getAttribute('href') || '') : '';
    var match = href.match(/[?&]jobId=([^&#]+)/i);
    if (match) {
      try { id = decodeURIComponent(match[1]); }
      catch(e2) { id = match[1]; }
    }
    if (!id && ref && _p1hRefToId.has(ref)) id = _p1hRefToId.get(ref);
    if (!id && ref && _afaJobIndex[ref]) id = _afaJobIndex[ref];
    if (id && ref) {
      var previousRef = _p1hIdToRef.get(String(id));
      _p1hRefToId.set(ref, String(id));
      _p1hIdToRef.set(String(id), ref);
      var known = _p1hCache.get(String(id));
      if (previousRef !== ref && known && known.match) p1hPersistPositiveMatches();
    }
    return id ? { id: String(id), ref: ref } : null;
  }

  function p1hSetCardHighlight(card, match, jobId) {
    if (!card) return;
    if (card.classList.contains('cbt-p1h-highlight') !== !!match)
      card.classList.toggle('cbt-p1h-highlight', !!match);
    if (match) {
      if (card.getAttribute('data-cbt-p1h') !== '1') card.setAttribute('data-cbt-p1h', '1');
      if (jobId && card.getAttribute('data-cbt-p1h-id') !== String(jobId))
        card.setAttribute('data-cbt-p1h-id', String(jobId));
    } else {
      if (card.hasAttribute('data-cbt-p1h')) card.removeAttribute('data-cbt-p1h');
      if (card.hasAttribute('data-cbt-p1h-id')) card.removeAttribute('data-cbt-p1h-id');
    }
  }

  function p1hRememberCard(jobId, card) {
    if (!jobId || !card) return;
    jobId = String(jobId);
    var cards = _p1hVisibleCards.get(jobId);
    if (!cards) { cards = []; _p1hVisibleCards.set(jobId, cards); }
    if (cards.indexOf(card) === -1) cards.push(card);
  }

  function p1hApplyCachedToCard(card) {
    var identity = p1hCardIdentity(card);
    if (!identity) return;
    p1hRememberCard(identity.id, card);
    var cached = _p1hCache.get(identity.id);
    if (cached) {
      p1hSetCardHighlight(card, cached.match, identity.id);
      return;
    }
    /* A framework-reused card must not inherit another task's highlight. */
    var highlightedId = card.getAttribute('data-cbt-p1h-id');
    if (highlightedId && highlightedId !== identity.id) p1hSetCardHighlight(card, false);
  }

  function p1hApplyCachedToNode(node) {
    if (!node || node.nodeType !== 1) return;
    /* v23.9.253: the node itself is usually the job-card (one mutation
       per card) — the old code paid a whole-subtree querySelectorAll for
       every one of those. A job-card never nests another job-card, so
       apply and return without the subtree walk. */
    if (node.matches && node.matches('job-card')) { p1hApplyCachedToCard(node); return; }
    if (node.querySelectorAll) {
      node.querySelectorAll('job-card').forEach(p1hApplyCachedToCard);
    }
  }

  function p1hApplyToVisibleJob(jobId, match) {
    if (!isDashboardView()) return;
    var cards = _p1hVisibleCards.get(String(jobId)) || [];
    var connected = [];
    cards.forEach(function(card){
      if (!card || !card.isConnected) return;
      connected.push(card);
      p1hSetCardHighlight(card, match, jobId);
    });
    if (connected.length) _p1hVisibleCards.set(String(jobId), connected);
    else _p1hVisibleCards.delete(String(jobId));
  }

  function p1hStartRequest(item) {
    _p1hActiveRequests++;
    _p1hInFlight.add(item.id);
    var requestStore = STORE_ID;
    var oldMatch = !!(_p1hCache.get(item.id) && _p1hCache.get(item.id).match);

    function finishRequest() {
      _p1hInFlight.delete(item.id);
      _p1hActiveRequests = Math.max(0, _p1hActiveRequests - 1);
      p1hSchedulePump(P1H_REQUEST_GAP_MS);
    }

    afaFetchJobInfo(item.id).then(function(payload){
      try {
        if (STORE_ID !== requestStore) return;
        var previous = _p1hCache.get(item.id);
        var matched = payload ? p1hPayloadMatches(payload) : !!(previous && previous.match);
        _p1hCache.set(item.id, {
          match: matched,
          expires: Date.now() + (payload
            ? (matched ? P1H_POSITIVE_CACHE_MS : P1H_NEGATIVE_CACHE_MS)
            : P1H_RETRY_MS)
        });
        p1hApplyToVisibleJob(item.id, matched);
        if (matched !== oldMatch) p1hPersistPositiveMatches();
      } catch(e) {
        var old = _p1hCache.get(item.id);
        _p1hCache.set(item.id, { match: !!(old && old.match), expires: Date.now() + P1H_RETRY_MS });
      }
    }, function(){
      if (STORE_ID !== requestStore) return;
      var previous = _p1hCache.get(item.id);
      _p1hCache.set(item.id, { match: !!(previous && previous.match), expires: Date.now() + P1H_RETRY_MS });
    }).then(finishRequest, finishRequest);
  }

  function p1hProcessQueue() {
    if (!_p1hQueue.length || document.hidden || !isDashboardView()) return;
    while (_p1hActiveRequests < P1H_MAX_REQUESTS && _p1hQueue.length) {
      var item = _p1hQueue.shift();
      _p1hQueued.delete(item.id);
      p1hStartRequest(item);
    }
  }

  function p1hSchedulePump(delay) {
    if (_p1hPumpTimer !== null || !_p1hQueue.length || document.hidden || !isDashboardView()) return;
    var startupWait = Math.max(0, _p1hStartupReadyAt - Date.now());
    _p1hPumpTimer = setTimeout(function(){
      _p1hPumpTimer = null;
      if (document.hidden || !isDashboardView()) return;
      cbtIdle(function(){
        if (!document.hidden && isDashboardView()) p1hProcessQueue();
      }, 900);
    }, Math.max(Number(delay) || 0, startupWait));
  }

  function p1hScanVisibleTasks() {
    if (!isDashboardView() || document.hidden) return;
    var now = Date.now();
    /* v23.9.256 (L8): skip a re-walk when the last full scan was under 2 s
       ago and the visible cards look unchanged (same count, same first
       and last card identity — a cheap proxy for "no card identity
       changed", bounded to 2 s). The queue already holds any ids it is
       still fetching (_p1hQueued / _p1hInFlight are checked per card
       below), so a skipped scan loses nothing. */
    var _sigCards = null;
    try { _sigCards = document.querySelectorAll('job-card'); } catch(eSig) { _sigCards = null; }
    var _sigCount = _sigCards ? _sigCards.length : 0;
    var _sigFirst = '', _sigLast = '';
    try {
      if (_sigCount) {
        var _sigF = p1hCardIdentity(_sigCards[0]); if (_sigF) _sigFirst = String(_sigF.id || '');
        var _sigL = p1hCardIdentity(_sigCards[_sigCount - 1]); if (_sigL) _sigLast = String(_sigL.id || '');
      }
    } catch(eSig2) {}
    var _sig = _sigCount + '|' + _sigFirst + '|' + _sigLast;
    if (now - _p1hLastFullScanAt < 2000 && _sig === _p1hLastScanSig) return;
    var visibleIds = new Set();
    _p1hVisibleCards = new Map();
    document.querySelectorAll('job-card').forEach(function(card){
      var identity = p1hCardIdentity(card);
      if (!identity) {
        /* During an Angular row rebuild the link can be absent for one frame.
           Keep the confirmed state until the row identity is available. */
        return;
      }
      visibleIds.add(identity.id);
      p1hRememberCard(identity.id, card);
      var cached = _p1hCache.get(identity.id);
      if (cached) p1hSetCardHighlight(card, cached.match, identity.id);
      else {
        var highlightedId = card.getAttribute('data-cbt-p1h-id');
        if (highlightedId && highlightedId !== identity.id) p1hSetCardHighlight(card, false);
      }
      if ((!cached || cached.expires <= now) && !_p1hQueued.has(identity.id) &&
          !_p1hInFlight.has(identity.id)) {
        _p1hQueued.add(identity.id);
        _p1hQueue.push(identity);
      }
    });

    /* Drop queued reads for rows that disappeared before their turn. */
    if (_p1hQueue.length) {
      _p1hQueue = _p1hQueue.filter(function(item){ return visibleIds.has(item.id); });
      _p1hQueued = new Set(_p1hQueue.map(function(item){ return item.id; }));
    }

    _p1hLastFullScanAt = now; _p1hLastScanSig = _sig;
    /* Bound memory without disturbing cached tasks still visible on screen. */
    if (_p1hCache.size > 500) {
      _p1hCache.forEach(function(entry, id){
        if (!visibleIds.has(id) && entry.expires + 5 * 60000 < now) _p1hCache.delete(id);
      });
    }
    p1hSchedulePump(0);
  }

  function p1hScheduleVisibleScan() {
    if (_p1hScheduleTimer !== null || !isDashboardView()) return;
    var scanDelay = Math.max(40, 250 - (Date.now() - _p1hLastScanAt));
    _p1hScheduleTimer = setTimeout(function(){
      _p1hScheduleTimer = null;
      _p1hLastScanAt = Date.now();
      try { p1hScanVisibleTasks(); } catch(e) {}
    }, scanDelay);
  }


  /* Deep-scan a fetched job payload for its assignability. */
  function afaAssignabilityDeep(obj, depth) {
    if (obj == null || depth > 6) return null;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length && i < 500; i++) {
        var r = afaAssignabilityDeep(obj[i], depth + 1);
        if (r) return r;
      }
      return null;
    }
    if (typeof obj !== 'object') return null;
    var direct = afaAssignabilityFrom(obj);
    if (direct) return direct;
    for (var k in obj) {
      var v = obj[k];
      if (v && typeof v === 'object') {
        var r2 = afaAssignabilityDeep(v, depth + 1);
        if (r2) return r2;
      }
    }
    return null;
  }

  /* Decide whether one Partially Batched cart may be force-assigned.
     Nothing is sent unless the cart is positively confirmed UNASSIGNABLE.
     Unknown status is treated as "do not touch", never as permission. */
  function afaVerifyForcible(item) {
    var cached = _afaJobInfo[item.id];
    if (cached && cached.assignability === 'ASSIGNABLE') {
      return Promise.resolve({ eligible: false, reason: 'already assignable' });
    }
    if (cached && cached.assignability === 'UNASSIGNABLE') {
      return Promise.resolve({ eligible: true, reason: 'unassignable (dashboard data)' });
    }
    return afaFetchJobInfo(item.id).then(function(info){
      var asg = info ? afaAssignabilityDeep(info, 0) : null;
      if (asg === 'ASSIGNABLE')   return { eligible: false, reason: 'already assignable' };
      if (asg === 'UNASSIGNABLE') return { eligible: true,  reason: 'unassignable (verified)' };
      return { eligible: false, reason: 'could not verify status \u2014 skipped' };
    });
  }

  /* Anchors sitting between one section heading and the next.
     Used to read the Partially Batched table without ever reaching into
     Staged for Pickup or Problem Solve. */
  function afaSectionAnchors(startRe, stopRes) {
    if (!document.body) return [];
    // Find short heading text without serializing every container subtree.
    // Ascending short parents also supports headings split across spans.
    var walker = document.createTreeWalker(document.body, 4), textNode;
    var start = null, stop = null;
    var checked = new WeakSet();
    while ((textNode = walker.nextNode())) {
      if (!(textNode.nodeValue || '').trim()) continue;
      var node = textNode.parentElement;
      if (!node || node.closest('#cbt-panel,#cbt-tp,#cbt-afa-overlay,#cbt-profile-overlay,script,style')) continue;
      while (node && node !== document.body && !checked.has(node)) {
        checked.add(node);
        var t = (node.textContent || '').trim();
        if (t.length >= 60) break;
        if (!start) {
          startRe.lastIndex = 0;
          if (startRe.test(t)) start = node;
        } else if (node !== start && !node.contains(start)) {
          for (var j = 0; j < stopRes.length; j++) {
            stopRes[j].lastIndex = 0;
            if (stopRes[j].test(t)) { stop = node; break; }
          }
        }
        if (stop) break;
        node = node.parentElement;
      }
      if (stop) break;
    }
    if (!start) return [];
    return Array.from(document.body.querySelectorAll('a')).filter(function(a){
      return (start === a || start.contains(a) || !!(start.compareDocumentPosition(a) & 4)) &&
        (!stop || (!(stop === a || stop.contains(a)) && !!(a.compareDocumentPosition(stop) & 4)));
    });
  }

  /* Carts listed under Partially Batched. This section shows no
     assignability column, so every row is only a CANDIDATE here — each one
     is verified individually before anything is sent. Problem Solve and
     Staged for Pickup act as hard stops for the scan. */
  /* The count the dashboard shows next to a section heading. Used as the
     authority the popup must agree with. */
  var _afaHeadingCache = new Map();
  function afaSectionCount(labelRe) {
    if (!document.body) return null;
    var cacheKey = labelRe.source + '/' + labelRe.flags;
    var visibility = new WeakMap();
    function visible(node) {
      if (!node || !node.isConnected) return false;
      if (visibility.has(node)) return visibility.get(node);
      var ok = !node.hidden && node.getAttribute('aria-hidden') !== 'true';
      if (ok) {
        var style = window.getComputedStyle(node);
        ok = style.display !== 'none' && style.visibility !== 'hidden' && style.visibility !== 'collapse';
      }
      if (ok && node.parentElement) ok = visible(node.parentElement);
      visibility.set(node, ok);
      return ok;
    }
    function count(node) {
      if (!node || node.closest('#cbt-panel,#cbt-tp,#cbt-afa-overlay,#cbt-profile-overlay') || !visible(node)) return null;
      var t = (node.textContent || '').trim();
      labelRe.lastIndex = 0;
      if (t.length >= 60 || !labelRe.test(t)) return null;
      var m = t.match(/\((\d+)\)/);
      return m ? parseInt(m[1], 10) : null;
    }
    var cached = _afaHeadingCache.get(cacheKey), result = count(cached);
    if (result !== null) return result;
    _afaHeadingCache.delete(cacheKey);
    var headings = document.body.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"],legend');
    for (var i = 0; i < headings.length; i++) {
      result = count(headings[i]);
      if (result !== null) { _afaHeadingCache.set(cacheKey, headings[i]); return result; }
    }
    /* Custom headings: inspect short text nodes, never serialize every
       container's subtree. Cache the matching element for subsequent ticks. */
    var walker = document.createTreeWalker(document.body, 4), textNode;
    while ((textNode = walker.nextNode())) {
      var text = (textNode.nodeValue || '').trim();
      labelRe.lastIndex = 0;
      if (!text || text.length >= 60 || !labelRe.test(text)) continue;
      result = count(textNode.parentElement);
      if (result !== null) { _afaHeadingCache.set(cacheKey, textNode.parentElement); return result; }
    }
    return null;
  }

  /* Pull the dashboard's current job list straight from the API and feed it
     through the recorder, so job IDs are up to date the moment the popup
     opens instead of relying on whatever happened to be intercepted
     earlier. Read-only; same session as every other call. */
  function afaRefreshJobData() {
    return new Promise(function(resolve){
      try {
        var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
        var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 6000);
        var opts = { credentials: 'include', headers: { Accept: 'application/json' } };
        if (ctrl) opts.signal = ctrl.signal;
        _origFetch(COMO_BASE + '/store/' + STORE_ID + '/activeJobsWithSiteSummary', opts)
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(j){
            clearTimeout(timer);
            if (j) { try { afaRecordJobs(j, 0); } catch(e) {} }
            resolve(j);
          }, function(){ clearTimeout(timer); resolve(null); });
      } catch(e) { resolve(null); }
    });
  }

  function afaScanPartiallyBatched() {
    var stops = [/^Staged\s+for\s+Pickup/i, /^Problem\s+Solve/i, /^Unassigned/i, /^Assigned/i];
    var anchors = afaSectionAnchors(/^Partially\s+Batched(\s*\(\d+\))?$/i, stops);
    var found = [], seen = Object.create(null);
    for (var i = 0; i < anchors.length; i++) {
      var a = anchors[i];
      var ref = (a.textContent || '').trim();
      if (!ref || ref.length > 24) continue;
      var id = null;
      var href = a.getAttribute('href') || '';
      var m = href.match(/jobId=([^&#]+)/i);
      if (m) { try { id = decodeURIComponent(m[1]); } catch(e) { id = m[1]; } }
      if (!id && _afaJobIndex[ref]) id = _afaJobIndex[ref];
      /* keyed on identity, never on position, so the same cart appearing
         twice in the markup is counted once */
      var key = id || ('ref:' + ref);
      if (seen[key]) continue;
      seen[key] = true;
      found.push({ ref: ref, id: id, partial: true });
    }
    return found;
  }

  function afaScanDashboard() {
    var found = [], seen = Object.create(null);
    var cards = document.querySelectorAll('job-card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      try { if (isInExcludedSection(card)) continue; } catch(e) {}
      var txt = card.innerText || card.textContent || '';
      if (!/UNASSIGNABLE/i.test(txt)) continue;
      var a = card.querySelector('a');
      var ref = a ? (a.textContent || '').trim() : '';
      var id = null;
      if (a) {
        var href = a.getAttribute('href') || '';
        var m = href.match(/jobId=([^&#]+)/i);
        if (m) { try { id = decodeURIComponent(m[1]); } catch(e2) { id = m[1]; } }
      }
      if (!id && ref && _afaJobIndex[ref]) id = _afaJobIndex[ref];
      var key = id || ('ref:' + ref + ':' + i);
      if (seen[key]) continue;
      seen[key] = true;
      found.push({ ref: ref || '(unknown)', id: id, unassignable: true });
    }
    return found;
  }

  /* ── Missing Package QR — READ ONLY ──
     This helper runs only after the user deliberately clicks the red action
     in ▶ Run. It checks the normal Tasks list plus Problem Solve, then finds
     jobs whose details contain a
     package with Status = MISSING or DAMAGED.

     QR #1 = the Scannable Id from the SAME MISSING/DAMAGED package row.
     QR #2 = the verified cart assigned to the task (for example CART_4637).
     v23.9.245: if the assigned cart cannot be verified yet — no cart
     exists for the task when the package is marked missing — QR #2 is
     still generated, from the package's Last Known Location, but only
     when that location IS a plain cart id such as CART_152. A slot
     (CART_PB2200_SLOT_4), a PB cart, or any other location text never
     becomes a cart QR; in that case only QR #1 is generated.

     Discovery checks only alert-looking rows in the main Tasks list for
     performance, but checks EVERY readable row in Problem Solve because
     missing/damaged packages can move there without the same warning
     marker. No writes, assignment changes, completion calls, or background
     observers are added by this feature. */

  function afaMissingText(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  }

  function afaMissingCartValue(v) {
    var s = afaMissingText(v);
    var m = s.match(/\bCART_[A-Z0-9][A-Z0-9_-]*\b/i);
    return m ? m[0] : '';
  }

  /* v23.9.245: last-resort cart QR. When the assigned task cart cannot be
     verified yet (no cart exists for the task when the package is marked
     missing), the package's Last Known Location is the only cart identifier
     available — but only when it IS a plain cart id (CART_152). A slot
     (CART_PB2200_SLOT_4), a PB cart, or any other location text is not a
     cart and never becomes a QR, so nothing is invented. */
  function afaMissingLocationCart(location) {
    var s = afaMissingText(location).toUpperCase();
    if (!/^CART_(?!PB|.*_SLOT_)[A-Z0-9]+$/.test(s)) return '';
    return s;
  }

  /* Return the cart assigned to the TASK, never a package's Last Known
     Location. (v23.9.245: the last-known-location cart QR is a render-time
     fallback in afaMissingQrResult, not here — this function still returns
     only verified task carts.) The old implementation accepted the first
     CART_ value anywhere
     in the response/table, so a location such as CART_PB2200_SLOT_4 could be
     rendered as the task cart QR. Candidates are now limited to cart-bearing
     task fields and package/location branches are explicitly excluded. */
  function afaAssignedCartFromJson(root) {
    var best = null;
    var visited = 0;

    function excludedPath(path) {
      return /(?:lastknown|location|package|packages|order|stow|slot)/i.test(path);
    }

    function visit(obj, depth, path, taskContext) {
      if (!obj || typeof obj !== 'object' || depth > 6 || visited++ > 5000) return;
      if (Array.isArray(obj)) {
        for (var a = 0; a < obj.length && a < 3000; a++) visit(obj[a], depth + 1, path + '[]', taskContext);
        return;
      }

      var localTask = taskContext ||
        typeof obj.shortClientRef === 'string' ||
        afaLooksLikeJobId(obj.id) || afaLooksLikeJobId(obj.jobId) || afaLooksLikeJobId(obj.taskId);

      for (var key in obj) {
        var value = obj[key];
        var nextPath = path ? path + '.' + key : key;
        var normalized = String(key).replace(/[^a-z0-9]/gi, '').toLowerCase();

        if (typeof value === 'string' && !excludedPath(nextPath)) {
          var cart = afaMissingCartValue(value);
          /* v23.9.253: the assigned-cart path must enforce the same
             plain-cart rule as the location fallback (v245) — a slot or
             PB value (CART_PB2200_SLOT_4) in a task field is not a cart
             and never becomes a QR, even if it appears in a cart-named
             field. */
          if (cart && !/^CART_(?!PB|.*_SLOT_)[A-Z0-9]+$/i.test(cart)) cart = '';
          if (cart) {
            var score = 0;
            if (/^(?:assigned|batching|destination)?cart(?:id|code|label|name|scannableid|barcode)?$/.test(normalized)) score += 140;
            else if (/cart/.test(normalized)) score += 95;
            else if (localTask && /^(?:scannableid|barcode|containerid|containerlabel)$/.test(normalized)) score += 75;
            if (localTask) score += 80;
            score += Math.max(0, 20 - depth * 3);
            if (score > 0 && (!best || score > best.score)) best = { value: cart, score: score };
          }
        }

        if (value && typeof value === 'object' && !excludedPath(nextPath)) {
          visit(value, depth + 1, nextPath, localTask);
        }
      }
    }

    visit(root, 0, '', false);
    return best ? best.value : '';
  }

  function afaMissingScannableFromObject(obj) {
    if (!obj || typeof obj !== 'object') return '';

    var preferred = [
      'scannableId', 'scannableID', 'scannable_id',
      'packageScannableId', 'packageScannableID',
      'bagScannableId', 'bagScannableID'
    ];

    for (var i = 0; i < preferred.length; i++) {
      var v = obj[preferred[i]];
      if (typeof v === 'string' && afaMissingText(v)) return afaMissingText(v);
    }

    for (var k in obj) {
      if (!/scannable.*id/i.test(k)) continue;
      var v2 = obj[k];
      if (typeof v2 === 'string' && afaMissingText(v2)) return afaMissingText(v2);
    }
    return '';
  }

  function afaMissingStatusFromObject(obj) {
    if (!obj || typeof obj !== 'object') return '';
    for (var k in obj) {
      if (!/status/i.test(k)) continue;
      var v = obj[k];
      if (typeof v !== 'string') continue;

      var status = v.trim().toUpperCase();
      if (status === 'MISSING' || status === 'DAMAGED') return status;
    }
    return '';
  }

  function afaNearbyCartConsensus(samples) {
    var counts = Object.create(null);
    for (var i = 0; i < samples.length; i++) {
      var value = afaMissingText(samples[i]).toUpperCase();
      if (!/^CART_(?!PB|.*_SLOT_)[A-Z0-9]+$/.test(value)) continue;
      counts[value] = (counts[value] || 0) + 1;
    }
    var winner = '', highest = 0, tied = false;
    Object.keys(counts).forEach(function(cart){
      if (counts[cart] > highest) { winner = cart; highest = counts[cart]; tied = false; }
      else if (counts[cart] === highest) tied = true;
    });
    return highest >= 2 && !tied ? winner : '';
  }

  function afaMissingInfoFromJson(root) {
    var missingIds = [];
    var problemPackages = [];
    var cart = afaAssignedCartFromJson(root);
    var sawPackageSignals = false;
    var seenProblem = Object.create(null);

    function walk(obj, depth) {
      if (obj == null || depth > 8) return;

      if (Array.isArray(obj)) {
        for (var i = 0; i < obj.length && i < 3000; i++) walk(obj[i], depth + 1);
        return;
      }
      if (typeof obj !== 'object') return;

      var hasStatusKey = false;
      var hasScannableKey = false;
      for (var k in obj) {
        if (/status/i.test(k)) hasStatusKey = true;
        if (/scannable.*id/i.test(k)) hasScannableKey = true;

      }

      if (hasStatusKey || hasScannableKey) sawPackageSignals = true;

      var packageStatus = afaMissingStatusFromObject(obj);
      if (packageStatus === 'MISSING' || packageStatus === 'DAMAGED') {
        var sid = afaMissingScannableFromObject(obj);
        var problemKey = packageStatus + '|' + sid;
        if (sid && !seenProblem[problemKey]) {
          seenProblem[problemKey] = true;
          missingIds.push(sid);
          problemPackages.push({ id: sid, status: packageStatus,
            location: afaMissingText(obj.lastKnownLocation || obj.last_known_location || '') });
        }
      }

      for (var k2 in obj) {
        var child = obj[k2];
        if (child && typeof child === 'object') walk(child, depth + 1);
      }
    }

    walk(root, 0);
    var problemsById = Object.create(null);
    problemPackages.forEach(function(p){ problemsById[p.id] = p; });
    function nearby(obj, depth) {
      if (!obj || typeof obj !== 'object' || depth > 8) return;
      if (Array.isArray(obj)) {
        /* One cart tally per package array, not one full tally for every
           missing/damaged package. Keep task arrays isolated. */
        var samples = [];
        for (var si = 0; si < obj.length && si < 3000; si++) {
          var sample = obj[si];
          if (sample && typeof sample === 'object' &&
              String(sample.status || sample.packageStatus || '').toUpperCase() === 'BATCHED') {
            samples.push(afaMissingCartValue(sample.lastKnownLocation || sample.last_known_location || ''));
          }
        }
        var fallback = afaNearbyCartConsensus(samples);
        for (var n = 0; n < obj.length && n < 3000; n++) {
          var status = afaMissingStatusFromObject(obj[n]);
          if (status) {
            var sid = afaMissingScannableFromObject(obj[n]);
            if (problemsById[sid]) problemsById[sid].cart = fallback;
          }
          nearby(obj[n], depth + 1);
        }
      } else {
        Object.keys(obj).forEach(function(k){ nearby(obj[k], depth + 1); });
      }
    }
    nearby(root, 0);
    return {
      missingIds: missingIds,
      problemPackages: problemPackages,
      cart: cart,
      sawPackageSignals: sawPackageSignals
    };
  }

  function afaMissingInfoFromDocument(doc) {
    if (!doc) return { missingIds: [], problemPackages: [], cart: '' };

    var missingIds = [];
    var problemPackages = [];
    var cart = '';
    var seen = Object.create(null);
    var rows = [];
    var tableCarts = new Map();

    try { rows = Array.prototype.slice.call(doc.querySelectorAll('tr')); } catch(e) {}

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var cells = [];
      try { cells = Array.prototype.slice.call(row.querySelectorAll('td')); } catch(e2) {}
      if (!cells.length) continue;

      var statusIdx = -1;
      var packageStatus = '';
      for (var s = 0; s < cells.length; s++) {
        var cellText = afaMissingText(cells[s].textContent || '').toUpperCase();
        if (cellText === 'MISSING' || cellText === 'DAMAGED') {
          statusIdx = s;
          packageStatus = cellText;
          break;
        }
      }
      if (statusIdx < 0) continue;

      /* The inspected COMO markup places Scannable Id immediately after the
         MISSING/DAMAGED status cell. Prefer that exact relationship. */
      var sid = '';
      if (cells[statusIdx + 1]) sid = afaMissingText(cells[statusIdx + 1].textContent || '');

      /* Fallback to the known Scannable Id class if table order ever shifts. */
      if (!sid) {
        try {
          var statusCell = row.querySelector('.jobdetails-package-status');
          if (statusCell && statusCell.nextElementSibling) {
            sid = afaMissingText(statusCell.nextElementSibling.textContent || '');
          }
        } catch(e3) {}
      }

      var problemKey = packageStatus + '|' + sid;
      if (sid && !seen[problemKey]) {
        seen[problemKey] = true;
        missingIds.push(sid);
        var table = row.closest('table');
        if (!tableCarts.has(table)) {
        var samples = [];
        for (var next = 0; next < rows.length; next++) {
          if (rows[next].closest('table') !== table) continue;
          var following = Array.prototype.slice.call(rows[next].querySelectorAll('td'));
          if (!following[statusIdx] || afaMissingText(following[statusIdx].textContent).toUpperCase() !== 'BATCHED') continue;
          /* Location is two columns after Scannable Id in COMO's package table. */
          /* Read the CART value from the BATCHED row itself: some COMO
             tables include a separate row-number/icon cell, shifting indexes. */
          var rowCart = '';
          for (var fc = 0; fc < following.length; fc++) {
            var candidate = afaMissingText(following[fc].textContent);
            if (/^CART_[A-Z0-9]+$/i.test(candidate) && !/^CART_PB/i.test(candidate)) rowCart = candidate;
          }
          samples.push(rowCart);
        }
        tableCarts.set(table, afaNearbyCartConsensus(samples));
        }
        problemPackages.push({ id: sid, status: packageStatus, cart: tableCarts.get(table),
          location: cells[statusIdx + 3] ? afaMissingText(cells[statusIdx + 3].textContent) : '' });
      }
    }

    return { missingIds: missingIds, problemPackages: problemPackages, cart: cart };
  }

  function afaDashboardCartLabel(label) {
    /* Cart/s can be a comma-separated list (L1260,L730). Use the first
       displayed cart as the dashboard fallback; package frequency can still
       select the dominant cart when that richer data is available. */
    var first = afaMissingText(label).split(/[,;\n]/)[0].trim().toUpperCase();
    if (!/^(?:CART_)?[A-Z]*\d+$/.test(first)) return '';
    return first.indexOf('CART_') === 0 ? first : 'CART_' + first;
  }

  function afaMissingCandidateFromAnchor(a, section, order, baseScore) {
    if (!a) return null;

    var ref = afaMissingText(a.textContent || '');
    if (!ref || ref.length > 40) return null;

    var id = null;
    var href = a.getAttribute('href') || '';
    var m = href.match(/jobId=([^&#]+)/i);
    if (m) {
      try { id = decodeURIComponent(m[1]); }
      catch(e) { id = m[1]; }
    }
    if (!id && ref && _afaJobIndex[ref]) id = _afaJobIndex[ref];
    if (!id) return null;

    var cachedJob = _afaJobInfo[id];
    var dashboardCart = '';
    /* Problem Solve uses dropped-job-card, not job-card. Its live markup
       has Id, Route, Cart/s as the first three direct columns. Never scan
       arbitrary row text: the route number is not the cart number. */
    var droppedRow = a.closest('.dropped-job-card');
    if (droppedRow && section === 'Problem Solve') {
      var droppedCols = droppedRow.querySelectorAll(':scope > div[class*="col-"]');
      var droppedLabel = droppedCols[2] ? afaMissingText(droppedCols[2].textContent) : '';
      dashboardCart = afaDashboardCartLabel(droppedLabel);
    }
    var host = a.closest('job-card');
    var row = host && host.querySelector('div.row');
    var heading = document.querySelector('div.row.job-card-header');
    if (row && heading) {
      var cols = Array.from(row.querySelectorAll(':scope > div[class*="col-"]')).filter(function(c){ return !c.classList.contains('etf-col-cell'); });
      var labels = Array.from(heading.querySelectorAll(':scope > div[class*="col-"]')).filter(function(c){ return !c.classList.contains('etf-col-cell'); });
      var ci = labels.findIndex(function(c){ return /^Cart(?:\/s|s)?$/i.test(afaMissingText(c.textContent)); });
      var label = ci >= 0 && cols[ci] ? afaMissingText(cols[ci].textContent) : '';
      dashboardCart = afaDashboardCartLabel(label) || dashboardCart;
    }
    return {
      ref: ref,
      id: id,
      cart: dashboardCart || cachedJob && cachedJob.assignedCart || '',
      section: section || 'Tasks',
      alertScore: Number(baseScore) || 0,
      domOrder: Number(order) || 0
    };
  }

  function afaHasMissingPackageSignal(node) {
    if (!node) return false;

    var txt = '';
    try { txt = afaMissingText(node.textContent || ''); } catch(e) {}

    /* Explicit package status if the dashboard ever renders it directly. */
    if (/\b(?:MISSING|DAMAGED)\b/i.test(txt)) return true;

    /* Current COMO alert badge can render as a warning triangle + count
       (for example ▲1 / ⚠1) rather than the literal characters A1. */
    /* Generic triangles also mark overdue Batch Targets. They are not
       evidence of a missing bag. Read only the dedicated package badge. */

    /* Keep backward compatibility with deployments that expose A1/A2 text. */
    /* A33/A12 etc. are cart names, not missing-package counts. */

    /* Icon fonts often render no useful textContent at all. Check only a
       handful of alert-ish class names inside THIS task row. This is cheap and
       does not open any job page or start any observer. */
    try {
      if (node.querySelector(
        '[title*="missing" i],[title*="damaged" i],' +
        '[aria-label*="missing" i],[aria-label*="damaged" i],.badge-danger'
      )) {
        return true;
      }
    } catch(e2) {}

    /* Last cheap fallback for Bootstrap / FontAwesome warning icons. */
    try {
      var html = String(node.innerHTML || '');
      if (/Task has missing or damaged packages/i.test(html)) {
        return true;
      }
    } catch(e3) {}

    return false;
  }

  function afaScanMissingCandidates() {
    var found = [], seen = Object.create(null);
    var cards = document.querySelectorAll('job-card');

    function pushCandidate(item) {
      if (!item || !item.id) return;
      var key = String(item.id);
      if (seen[key]) return;
      seen[key] = true;
      found.push(item);
    }

    /* 1) Normal Tasks list.
       Keep the existing Time Left exclusions untouched elsewhere; Missing QR
       has its own read-only scan and intentionally does not use those rules. */
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];

      /* Rows outside the main Tasks section are handled separately below so
         Problem Solve is included while Partially Batched stays excluded. */
      try {
        if (isInExcludedSection(card)) continue;
      } catch(e) {}

      var a = card.querySelector('a');
      var item = afaMissingCandidateFromAnchor(a, 'Tasks', i, 0);
      if (!item) continue;

      var txt = afaMissingText(card.textContent || '');

      /* Do not open every task's job-details page. Only rows with the actual
         dashboard warning signal are deep-checked, then Status=MISSING or
         Status=DAMAGED is still verified from the job details before the button enables. */
      if (!afaHasMissingPackageSignal(card)) continue;

      item.alertScore += 20;
      if (/\b(?:MISSING|DAMAGED)\b/i.test(txt)) item.alertScore += 30;

      pushCandidate(item);
    }

    /* 2) Problem Solve.
       Completed carts with an unstaged missing package can move here, so this
       section MUST be searched even though normal Time Left/Force actions
       intentionally exclude it. This remains read-only. */
    var psStops = [
      /^Partially\s+Batched/i,
      /^Staged\s+for\s+Pickup/i,
      /^Unassigned/i,
      /^Assigned/i,
      /^Utilization/i,
      /^Late\s+Batch/i
    ];
    var psAnchors = afaSectionAnchors(/^Problem\s+Solve(\s*\(\d+\))?$/i, psStops);
    for (var p = 0; p < psAnchors.length; p++) {
      /* Check EVERY readable Problem Solve job. A finished cart with an
         unstaged missing package can move here even if the row's alert icon
         is rendered differently or is temporarily absent. */
      pushCandidate(afaMissingCandidateFromAnchor(
        psAnchors[p],
        'Problem Solve',
        10000 + p,
        15
      ));
    }

    found.sort(function(a, b){
      if (b.alertScore !== a.alertScore) return b.alertScore - a.alertScore;
      return a.domOrder - b.domOrder;
    });

    return found;
  }

  function afaProbeMissingJobPage(item, shouldContinue) {
    return new Promise(function(resolve){
      if (!item || !item.id || !document.body || !cbtNativeSessionRecent(60000) || (shouldContinue && !shouldContinue())) {
        resolve(null);
        return;
      }

      var frame = document.createElement('iframe');
      var done = false;
      var started = Date.now();

      frame.setAttribute('aria-hidden', 'true');
      frame.className = 'cbt-missing-probe-frame';
      frame.tabIndex = -1;
      frame.style.cssText =
        'position:fixed!important;left:-10000px!important;top:-10000px!important;' +
        'width:1px!important;height:1px!important;opacity:0!important;' +
        'pointer-events:none!important;border:0!important;';

      function finish(result) {
        if (done) return;
        done = true;
        try { frame.remove(); }
        catch(e) {
          try { frame.parentNode && frame.parentNode.removeChild(frame); } catch(e2) {}
        }
        resolve(result);
      }

      function poll() {
        if (done) return;
        if (!cbtNativeSessionRecent(60000) || (shouldContinue && !shouldContinue())) { finish(null); return; }
        if (Date.now() - started > 5500) {
          finish(null);
          return;
        }

        var doc = null;
        try { doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document); }
        catch(e) {}

        if (doc) {
          try {
            var frameUrl = frame.contentWindow && frame.contentWindow.location && frame.contentWindow.location.href;
            var frameText = doc.body && doc.body.textContent || '';
            if ((frameUrl && frameUrl !== 'about:blank' && cbtAuthLikeUrl(frameUrl)) || /Login with Global Identity|Invalid login\. Please try again/i.test(frameText)) {
              cbtSuspendForAuth(); finish(null); return;
            }
          } catch(authError) {}
          var info = afaMissingInfoFromDocument(doc);
          if (info.missingIds.length) {
            info.cart = item.cart || '';
            info.ref = item.ref;
            info.id = item.id;
            info.section = item.section || 'Tasks';
            info.source = 'job-details-page';
            finish(info);
            return;
          }

          /* If the package table has clearly rendered and contains rows but no
             MISSING/DAMAGED status, there is no need to wait the full timeout. */
          try {
            var renderedRows = doc.querySelectorAll('tr.ng-scope, tr');
            var renderedText = afaMissingText(doc.body && doc.body.textContent || '');
            if (renderedRows.length >= 2 &&
                /Scannable\s*Id/i.test(renderedText) &&
                /Packages/i.test(renderedText) &&
                Date.now() - started > 900) {
              finish({ missingIds: [], problemPackages: [], cart: '', definitiveNone: true });
              return;
            }
          } catch(e2) {}
        }
        setTimeout(poll, 140);
      }

      frame.src = COMO_BASE + '/store/' + encodeURIComponent(STORE_ID) +
        '/jobdetails?jobId=' + encodeURIComponent(item.id) + '&cbtMissingQrProbe=1';
      document.body.appendChild(frame);
      setTimeout(poll, 140);
    });
  }

  function afaProbeMissingJob(item, shouldContinue) {
    if (shouldContinue && !shouldContinue()) return Promise.resolve(null);
    return afaFetchJobInfo(item.id).then(function(info){
      if (shouldContinue && !shouldContinue()) return null;
      if (info) {
        var parsed = afaMissingInfoFromJson(info);
        if (parsed.missingIds.length) {
          parsed.cart = parsed.cart || item.cart || '';
          parsed.ref = item.ref;
          parsed.id = item.id;
          parsed.section = item.section || 'Tasks';
          parsed.source = 'job-json';
          /* JSON may expose missing IDs without package location fields.
             Previously that returned early and never checked the real table. */
          if (!parsed.problemPackages.some(function(p){ return !!p.cart; }) && !item.cart) {
            return afaProbeMissingJobPage(item, shouldContinue).then(function(pageInfo){
              if (!pageInfo) return parsed;
              parsed.problemPackages.forEach(function(p){
                var match = (pageInfo.problemPackages || []).find(function(q){ return q.id === p.id; });
                if (match && match.cart) p.cart = match.cart;
                if (match && match.location) p.location = match.location;
              });
              return parsed;
            });
          }
          return parsed;
        }

        /* If this JSON clearly contained package/status data and none was
           MISSING/DAMAGED, trust it and skip the heavier page probe. */
        if (parsed.sawPackageSignals) return { missingIds: [], problemPackages: [], cart: '', definitiveNone: true };
      }

      /* Some deployments keep package rows in the Angular job-details page
         rather than the JSON endpoint. Fall back to a short hidden same-origin
         page probe only for this explicit user action. */
      return afaProbeMissingJobPage(item, shouldContinue);
    }, function(){
      return afaProbeMissingJobPage(item, shouldContinue);
    });
  }

  function afaFindFirstMissingJob(candidates, onProgress) {
    candidates = candidates || [];
    var idx = 0;

    function next() {
      if (idx >= candidates.length) return Promise.resolve(null);
      var item = candidates[idx++];

      if (typeof onProgress === 'function') {
        try { onProgress(idx, candidates.length, item); } catch(e) {}
      }

      return afaProbeMissingJob(item).then(function(info){
        if (info && info.missingIds && info.missingIds.length) return info;
        return next();
      });
    }

    return next();
  }

  /* Collect every verified missing-package ID across every requested section.
     Each entry keeps its own task/cart context so the carousel can show one
     missing package at a time without mixing carts between jobs. */
  var AFA_MISSING_CACHE_MS = 90000, _afaMissingProbeCache = new Map();
  function afaProbeMissingJobCached(item, shouldContinue) {
    var key = String(STORE_ID) + '|' + String(item && item.id);
    var hit = _afaMissingProbeCache.get(key);
    if (hit && Date.now() - hit.at < AFA_MISSING_CACHE_MS) {
      if (!hit.value) return Promise.resolve(null);
      return Promise.resolve(Object.assign({}, hit.value, {
        ref: item.ref, id: item.id, section: item.section || 'Tasks'
      }));
    }
    var store = STORE_ID;
    return afaProbeMissingJob(item, shouldContinue).then(function(info){
      var positive = !!(info && info.missingIds && info.missingIds.length);
      if (store === STORE_ID && (positive || (info && info.definitiveNone))) {
        _afaMissingProbeCache.delete(key);
        _afaMissingProbeCache.set(key, { at: Date.now(), value: positive ? info : null });
        while (_afaMissingProbeCache.size > 300) _afaMissingProbeCache.delete(_afaMissingProbeCache.keys().next().value);
      }
      return info;
    });
  }

  function afaFindAllMissingJobs(candidates, onProgress, shouldContinue, useCache) {
    candidates = candidates || [];
    var idx = 0;
    var entries = [];
    var seen = Object.create(null);

    function next() {
      if (idx >= candidates.length || (shouldContinue && !shouldContinue())) {
        return Promise.resolve({ entries: entries });
      }

      var item = candidates[idx++];

      if (typeof onProgress === 'function') {
        try { onProgress(idx, candidates.length, item); } catch(e) {}
      }

      return (useCache ? afaProbeMissingJobCached : afaProbeMissingJob)(item, shouldContinue).then(function(info){
        if (info && info.missingIds && info.missingIds.length) {
          var packages = Array.isArray(info.problemPackages) && info.problemPackages.length
            ? info.problemPackages
            : info.missingIds.map(function(id){ return { id: id, status: 'MISSING' }; });

          for (var i = 0; i < packages.length; i++) {
            var sid = afaMissingText(packages[i] && packages[i].id);
            var packageStatus = afaMissingText(packages[i] && packages[i].status).toUpperCase() || 'MISSING';
            if (!sid) continue;

            var key = String(info.id || item.id || '') + '|' + packageStatus + '|' + sid;
            if (seen[key]) continue;
            seen[key] = true;

            entries.push({
              missingId: sid,
              packageStatus: packageStatus,
              cart: info.cart || item.cart || packages[i].cart || '',
              location: afaMissingText(packages[i].location),
              ref: info.ref || item.ref || '',
              id: info.id || item.id || '',
              section: info.section || item.section || 'Tasks'
            });
          }
        }
        return new Promise(function(resolveNext){
          setTimeout(function(){ resolveNext(next()); }, 35);
        });
      }, function(){
        return new Promise(function(resolveNext){
          setTimeout(function(){ resolveNext(next()); }, 35);
        });
      });
    }

    return next();
  }

  function afaMissingQrEntries(info) {
    if (!info) return [];

    if (Array.isArray(info.entries)) {
      return info.entries.filter(function(entry){
        return entry && afaMissingText(entry.missingId);
      });
    }

    var out = [];
    var packages = Array.isArray(info.problemPackages) && info.problemPackages.length
      ? info.problemPackages
      : (Array.isArray(info.missingIds) ? info.missingIds : []).map(function(id){
          return { id: id, status: 'MISSING' };
        });

    for (var i = 0; i < packages.length; i++) {
      var sid = afaMissingText(packages[i] && packages[i].id);
      if (!sid) continue;
      out.push({
        missingId: sid,
        packageStatus: afaMissingText(packages[i] && packages[i].status).toUpperCase() || 'MISSING',
        cart: info.cart || packages[i].cart || '',
        location: afaMissingText(packages[i].location),
        ref: info.ref || '',
        id: info.id || '',
        section: info.section || 'Tasks'
      });
    }
    return out;
  }

  function afaQrSvgMarkup(value) {
    value = String(value == null ? '' : value);
    if (!value.trim()) return '';

    try {
      var qr = qrcode(0, 'M');
      qr.addData(value);
      qr.make();

      var n = qr.getModuleCount();
      var quiet = 4;
      var size = n + quiet * 2;
      var path = '';

      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (!qr.isDark(r, c)) continue;
          var x = c + quiet;
          var y = r + quiet;
          path += 'M' + x + ' ' + y + 'h1v1h-1z';
        }
      }

      return '<svg xmlns="http://www.w3.org/2000/svg" ' +
               'viewBox="0 0 ' + size + ' ' + size + '" ' +
               'preserveAspectRatio="xMidYMid meet" role="img" aria-label="Generated QR code">' +
               '<rect width="' + size + '" height="' + size + '" fill="#ffffff"/>' +
               '<path d="' + path + '" fill="#000000"/>' +
             '</svg>';
    } catch(e) {
      return '';
    }
  }

  function afaMissingQrTile(kind, value) {
    var svg = afaQrSvgMarkup(value);
    if (!svg) return '';

    return '<div class="cbt-missing-qr-tile" role="button" tabindex="0" data-qr-copy="' + afaEsc(value) + '" title="Click to copy ID" aria-label="Copy ' + afaEsc(kind) + ' ID">' +
      '<div class="cbt-missing-qr-kind">' + afaEsc(kind) + '</div>' +
      '<div class="cbt-missing-qr-svg">' + svg + '</div>' +
      '<div class="cbt-missing-qr-value" style="font-size:' + Math.min(16,210 / (Math.max(1,String(value).length) * .64)).toFixed(2) + 'px">' + afaEsc(value) + '</div>' +
    '</div>';
  }

  var _afaMissingLiveStop = null;
  function afaMissingQrResult(info) {
    var entries = afaMissingQrEntries(info);

    if (!entries.length) {
      afaShell(
        'Missing Package QR',
        '<div id="cbt-afa-lead">No MISSING or DAMAGED package was found in Tasks or Problem Solve.</div>' +
        '<div class="cbt-afa-note">Nothing was changed. This action is read-only.</div>',
        '<button class="cbt-afa-act" data-afa="back">Back</button>'
      );

      var emptyCard = _afaOverlay && _afaOverlay.querySelector('#cbt-afa-card');
      if (emptyCard) {
        emptyCard.addEventListener('click', function(e){
          var b = e.target.closest('[data-afa="back"]');
          if (b) afaConfirm();
        });
      }
      return;
    }

    var currentIndex = 0;

    afaShell(
      'Missing Package QR',
      '<div id="cbt-missing-qr-stage"></div>',
      '<button class="cbt-afa-act" data-afa="back">Back</button>' +
      '<button class="cbt-afa-act go" data-afa="close">Done</button>'
    );

    var card = _afaOverlay && _afaOverlay.querySelector('#cbt-afa-card');
    if (!card) return;
    card.classList.add('cbt-afa-missing-qr-card');

    /* afaShell creates/scales the card before this result class exists.
       Re-apply once here so the first QR frame has the compact viewport-fit scale. */
    try { applyUiScale(); } catch(eScale) {}

    function renderCurrent() {
      if (!_afaOverlay || !card.isConnected) return;

      var stage = card.querySelector('#cbt-missing-qr-stage');
      if (!stage) return;

      var entry = entries[currentIndex];
      var total = entries.length;
      var hasPrev = currentIndex > 0;
      var hasNext = currentIndex < total - 1;

      /* Only render an arrow when there is actually somewhere to go.
         The empty grid cell is just spacing; no hidden/disabled arrow exists. */
      var nav =
        '<div class="cbt-missing-qr-nav">' +
          (hasPrev
            ? '<button type="button" class="cbt-missing-qr-nav-btn cbt-missing-qr-prev" data-afa="missing-prev" aria-label="Previous missing package">←</button>'
            : '') +
          '<div class="cbt-missing-qr-count">' + (currentIndex + 1) + '/' + total + '</div>' +
          (hasNext
            ? '<button type="button" class="cbt-missing-qr-nav-btn cbt-missing-qr-next" data-afa="missing-next" aria-label="Next missing package">→</button>'
            : '') +
        '</div>';

      var packageStatus = afaMissingText(entry.packageStatus).toUpperCase() || 'MISSING';
      var packageKind = packageStatus === 'DAMAGED' ? 'Damaged Package' : 'Missing Package';
      var tiles = afaMissingQrTile(packageKind, entry.missingId);
      /* v23.9.245: no verified cart yet — generate the cart QR from the
         package's Last Known Location when it IS a plain cart id
         (CART_152). A verified cart always wins; a slot, PB cart or other
         location text yields no cart QR, exactly as before. */
      var cartValue = entry.cart || afaMissingLocationCart(entry.location);
      var hasCart = !!cartValue;
      var cartFromLocation = !entry.cart && hasCart;

      if (hasCart) {
        tiles += afaMissingQrTile('Cart', cartValue);
      }

      var note = hasCart
        ? (cartFromLocation
            ? packageKind + ' QR + cart QR from last known location (assigned cart could not be verified).'
            : packageKind + ' QR + cart QR.')
        : 'The assigned task cart could not be verified, so only the ' + packageKind.toLowerCase() + ' QR is shown.';

      stage.innerHTML =
        '<div class="cbt-missing-package-location" style="text-align:center;margin:8px 0;font-size:14px;color:inherit;overflow-wrap:anywhere">Last Known Location: <b>' +
          afaEsc(entry.location || 'Not available') + '</b></div>' +
        '<div class="cbt-missing-qr-summary">' +
          afaEsc(entry.section || 'Tasks') + ' · Task <b>' +
          afaEsc(entry.ref || '') + '</b> · ' + afaEsc(note) +
        '</div>' +
        nav +
        '<div class="cbt-missing-qr-grid' + (hasCart ? '' : ' single') + '">' +
          tiles +
        '</div>';
      var summary = stage.querySelector('.cbt-missing-qr-summary');
      if (summary) { summary.style.whiteSpace='nowrap'; summary.style.fontSize=Math.min(12,920 / (Math.max(1,summary.textContent.length) * .64)).toFixed(2)+'px'; }
      // Content-only fitting: inspect at most the summary and two ID labels.
      stage.querySelectorAll('.cbt-missing-qr-summary, .cbt-missing-qr-value').forEach(function(label){
        if (label.clientWidth > 0 && label.scrollWidth > label.clientWidth) {
          var available = label.clientWidth;
          if (label.classList.contains('cbt-missing-qr-value')) available = Math.max(1,available - 20);
          label.style.fontSize = (parseFloat(getComputedStyle(label).fontSize) * available / label.scrollWidth * .98).toFixed(2) + 'px';
        }
      });
      try { applyUiScale(); } catch(eScale) {}
    }

    renderCurrent();

    // One read-only JSON request at a time, only while this view is open.
    // Never load hidden copies of COMO in the automatic refresh path.
    var liveStopped = false, liveTimer = null, liveBusy = false;
    var liveChecked = new Map(), liveStore = String(STORE_ID);
    function liveActive() {
      return !liveStopped && card.isConnected && String(STORE_ID) === liveStore;
    }
    _afaMissingLiveStop = function() {
      liveStopped = true;
      clearTimeout(liveTimer);
    };
    function scheduleLive() {
      if (liveActive()) liveTimer = setTimeout(refreshLive, 2500);
    }
    function refreshLive() {
      if (!liveActive()) return;
      if (document.hidden || liveBusy || !cbtNativeSessionRecent(60000)) { scheduleLive(); return; }
      var now = Date.now();
      var candidates = afaScanMissingCandidates();
      var item = candidates.find(function(candidate) {
        return candidate.id && now - (liveChecked.get(candidate.id) || 0) >= 15000;
      });
      if (!item) { scheduleLive(); return; }
      liveChecked.set(item.id, now);
      liveBusy = true;
      afaFetchJobInfo(item.id).then(function(payload) {
        if (!liveActive() || !payload) return;
        var parsed = afaMissingInfoFromJson(payload);
        parsed.cart = parsed.cart || item.cart || '';
        parsed.id = item.id;
        parsed.ref = item.ref;
        parsed.section = item.section;
        var additions = afaMissingQrEntries(parsed);
        var changed = false;
        additions.forEach(function(entry) {
          var existing = entries.find(function(old) {
            return old.id === entry.id && old.missingId === entry.missingId;
          });
          if (!existing) { entries.push(entry); changed = true; return; }
          /* v23.9.257: the cart wait. Before this, the live re-check only
             ADDED new missing packages — an entry already on screen never
             picked up a cart that became verifiable later, so its cart QR
             never appeared without closing/reopening the menu. Now an
             already-shown entry adopts a newly verified cart from the same
             cheap re-check, and the menu re-renders in place. The verified
             assigned cart (parsed.cart) always wins, including over an
             earlier consensus cart; a consensus cart is adopted only when
             the entry has no cart yet. A location that is not a plain cart
             id still yields no cart QR — nothing is invented. */
          if (parsed.cart && existing.cart !== parsed.cart) { existing.cart = parsed.cart; changed = true; }
          else if (!existing.cart && entry.cart) { existing.cart = entry.cart; changed = true; }
          if (entry.location && entry.location !== existing.location) { existing.location = entry.location; changed = true; }
        });
        // Keep the selected entry and only redraw when a new ID was added.
        if (changed) renderCurrent();
      }).catch(function() {
        // Keep the current QR usable during transient network failures.
      }).then(function() { liveBusy = false; scheduleLive(); });
    }
    scheduleLive();

    function moveMissingQr(direction) {
      var nextIndex = currentIndex + direction;
      if (nextIndex < 0 || nextIndex >= entries.length) return false;
      currentIndex = nextIndex;
      renderCurrent();
      return true;
    }

    /* Keep keyboard focus on the Missing Package QR result so the physical
       keyboard arrows work immediately without requiring an extra click. */
    card.setAttribute('tabindex', '-1');
    card.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight');
    try { card.focus({ preventScroll: true }); }
    catch(eFocus) { try { card.focus(); } catch(eFocus2) {} }

    function copyQrTile(e) {
      var tile = e.target.closest('[data-qr-copy]');
      if (!tile || !card.contains(tile)) return false;
      e.preventDefault();
      copyWithFeedback(tile.querySelector('.cbt-missing-qr-value'), tile.getAttribute('data-qr-copy'), e);
      return true;
    }

    card.addEventListener('keydown', function(e){
      if (!e) return;
      if ((e.key === 'Enter' || e.key === ' ') && copyQrTile(e)) return;

      var isLeft = e.key === 'ArrowLeft' || e.keyCode === 37;
      var isRight = e.key === 'ArrowRight' || e.keyCode === 39;
      if (!isLeft && !isRight) return;

      /* Do not let the browser/page consume the arrow while this QR carousel
         is active. At the first/last result the unavailable direction simply
         does nothing, matching the on-screen arrow behavior. */
      try { e.preventDefault(); } catch(ignoreKey1) {}
      try { e.stopPropagation(); } catch(ignoreKey2) {}

      moveMissingQr(isLeft ? -1 : 1);
    });

    card.addEventListener('click', function(e){
      if (copyQrTile(e)) return;
      var b = e.target.closest('[data-afa]');
      if (!b) return;

      var action = b.getAttribute('data-afa');

      if (action === 'missing-prev') {
        moveMissingQr(-1);
        return;
      }

      if (action === 'missing-next') {
        moveMissingQr(1);
        return;
      }

      if (action === 'close') {
        afaClose();
      } else if (action === 'back') {
        afaConfirm();
      }
    });
  }

  /* ── Previous-cycle AM/PM Auto Complete ──
     A task with an AM target can occasionally reappear during PM (or a PM task
     during the following AM). A meridiem mismatch by itself is not enough:
     11:59 AM at 12:01 PM is valid current work. Require at least six hours of
     verified age, then ask COMO's native completeJob endpoint. Only the literal
     server response `true` is accepted as a completion.
     v23.9.257: this runner ALSO completes currently-ready tasks (same
     queue as the manual Auto Complete button — scan + fresh-backend
     verification), because the stale-cycle queue alone meant nothing ever
     completed by itself on a normal shift. The AM/PM rule above is
     unchanged; the automatic run never completes anything the manual
     button would not complete, and never falls back to Force Assign. */
  var AFA_STALE_CYCLE_MIN_AGE_MS = 6 * 60 * 60 * 1000;
  var AFA_STALE_CYCLE_MAX_AGE_MS = 36 * 60 * 60 * 1000;
  var AFA_STALE_CYCLE_RETRY_MS = 15 * 60 * 1000;
  var _afaStaleCycleTimer = null;
  var _afaStaleCycleRunning = false;
  var _afaStaleCycleAttempts = new Map();
  var _afaStaleCycleStore = '';
  var _afaStaleCycleLastScanAt = 0;

  function afaIsOppositePeriodStale(targetMs, targetPeriod, nowMs, currentHour) {
    targetMs = Number(targetMs);
    nowMs = Number(nowMs == null ? Date.now() : nowMs);
    currentHour = Number(currentHour);
    targetPeriod = String(targetPeriod || '').toUpperCase();
    if (!targetMs || (targetPeriod !== 'AM' && targetPeriod !== 'PM')) return false;
    var currentPeriod = currentHour >= 12 ? 'PM' : 'AM';
    var age = nowMs - targetMs;
    return targetPeriod !== currentPeriod &&
      age >= AFA_STALE_CYCLE_MIN_AGE_MS && age <= AFA_STALE_CYCLE_MAX_AGE_MS;
  }

  function afaScanStaleCycleCandidates() {
    if (!isDashboardView()) return [];
    var heading = document.querySelector('div.row.job-card-header');
    var targetIndex;
    if (heading) {
      var labels = Array.from(heading.querySelectorAll(':scope > div[class*="col-"]'))
        .filter(function(col){ return !col.classList.contains('etf-col-cell'); });
      targetIndex = labels.findIndex(function(col){ return /batch\s*target/i.test(col.textContent || ''); });
    }
    var clock = cbtStoreClockParts();
    var now = Date.now(), out = [], seen = Object.create(null);
    document.querySelectorAll('job-card').forEach(function(card){
      if (out.length >= 40) return;
      try { if (isInExcludedSection(card)) return; } catch(e0) {}
      var text = String(card.textContent || '');
      if (/\b(?:COMPLETED|COMPLETE|CANCELLED|CANCELED|DONE|FINISHED|CLOSED)\b/i.test(text)) return;
      var tm = text.match(/\b\d{1,2}:\d{2}\s*(AM|PM)\b/i);
      if (!tm) return;
      var targetMs = getBatchTarget(card, heading, targetIndex);
      if (!afaIsOppositePeriodStale(targetMs, tm[1], now, clock.hour)) return;

      var links = card.querySelectorAll('a'), a = null;
      for (var i = 0; i < links.length; i++) {
        if (/[?&]jobId=/i.test(links[i].getAttribute('href') || '')) { a = links[i]; break; }
      }
      if (!a && links.length) a = links[0];
      var ref = a ? String(a.textContent || '').trim() : '';
      var id = null, match = a && (a.getAttribute('href') || '').match(/[?&]jobId=([^&#]+)/i);
      if (match) { try { id = decodeURIComponent(match[1]); } catch(e1) { id = match[1]; } }
      if (!id && ref && _afaJobIndex[ref]) id = _afaJobIndex[ref];
      if (!id || seen[id]) return;
      seen[id] = true;
      out.push({ id: id, ref: ref || '(unknown)', targetMs: targetMs });
    });
    return out;
  }

  function afaRunStaleCycleAutoComplete() {
    _afaStaleCycleTimer = null;
    if (_afaStaleCycleRunning || _afaRunning || !isDashboardView() || !cbtNativeSessionRecent(60000)) return;
    if (_afaStaleCycleStore !== STORE_ID) {
      _afaStaleCycleStore = STORE_ID;
      _afaStaleCycleAttempts.clear();
      _afaStaleCycleLastScanAt = 0;
    }
    var now = Date.now();
    /* Angular progress updates can arrive continuously. The old-cart rule
       changes on an hours-long scale, so never rescan on every row mutation. */
    if (now - _afaStaleCycleLastScanAt < 30000) return;
    _afaStaleCycleLastScanAt = now;
    _afaStaleCycleAttempts.forEach(function(value, key){
      if (!value || now - value.at > 36 * 60 * 60 * 1000) _afaStaleCycleAttempts.delete(key);
    });
    var oldSectionMemo = _cbtSectionMemo, oldSiblingMemo = _cbtSiblingMemo;
    _cbtSectionMemo = new WeakMap(); _cbtSiblingMemo = new WeakMap();
    var candidates;
    try { candidates = afaScanStaleCycleCandidates(); }
    finally { _cbtSectionMemo = oldSectionMemo; _cbtSiblingMemo = oldSiblingMemo; }
    var queue = candidates.filter(function(item){
      var prior = _afaStaleCycleAttempts.get(item.id);
      return !prior || (!prior.ok && now - prior.at >= AFA_STALE_CYCLE_RETRY_MS);
    });

    /* v23.9.257: automatic ready-tasks pass (see header note). The ready
       queue is built EXACTLY like the manual Auto Complete queue, so the
       automatic run never completes anything the manual button would not
       complete. The run is claimed (_afaStaleCycleRunning) BEFORE the
       async verification, so no second run can overlap it; if the
       verification read fails, the stale queue alone still runs — a
       failed refresh must not block previous-cycle completions. */
    var readyCandidates = [];
    try { readyCandidates = afaScanCompletionCandidates(); } catch(eReady) {}

    _afaStaleCycleRunning = true;
    var index = 0, store = STORE_ID;
    function finish() { _afaStaleCycleRunning = false; }
    function runQueue(q) {
      queue = q; index = 0;
      if (!queue.length) { finish(); return; }
      next();
    }
    function next() {
      if (index >= queue.length || store !== STORE_ID || _afaRunning || !cbtNativeSessionRecent(60000)) { finish(); return; }
      var item = queue[index++];
      _afaStaleCycleAttempts.set(item.id, { at: Date.now(), ok: false });
      afaCompleteTask(item.id).then(function(result){
        var ok = afaCompletedOk(result);
        _afaStaleCycleAttempts.set(item.id, { at: Date.now(), ok: ok });
        if (result && (result.status === 401 || result.status === 403 || result.status === 429)) {
          if (result.status === 401 || result.status === 403) cbtSuspendForAuth();
          finish();
          return;
        }
        setTimeout(next, 450);
      }).catch(function(){ setTimeout(next, 450); });
    }
    if (!readyCandidates.length) { runQueue(queue); return; }
    afaRefreshCompletionData().then(function(payload){
      var ready = [];
      try { ready = afaFilterCurrentCompletionTasks(readyCandidates, payload); } catch(eReadyFilter) { ready = []; }
      var merged = afaMergeQueue(queue, ready).filter(function(item){
        var prior = _afaStaleCycleAttempts.get(item.id);
        return !prior || (!prior.ok && now - prior.at >= AFA_STALE_CYCLE_RETRY_MS);
      });
      runQueue(merged);
    }).catch(function(){ runQueue(queue); });
  }

  function afaScheduleStaleCycleAutoComplete(delay) {
    if (_afaStaleCycleTimer || _afaStaleCycleRunning || !isDashboardView()) return;
    if (_afaStaleCycleStore === STORE_ID && Date.now() - _afaStaleCycleLastScanAt < 30000) return;
    _afaStaleCycleTimer = setTimeout(afaRunStaleCycleAutoComplete, Math.max(250, Number(delay) || 700));
  }

  /* Manual Auto Complete continues to scan all current task sections. The
     native server remains the final authority for every completion. */
  var AFA_COMPLETE_PROBE_TIMEOUT_MS = 7000;

  function afaFindCompleteButton(doc) {
    if (!doc) return null;
    var buttons;
    try { buttons = doc.querySelectorAll('button'); } catch(e) { return null; }
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      var label = ((b.getAttribute('title') || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')).replace(/\s+/g, ' ').trim();
      if (!/complete\s*task/i.test(label)) continue;
      if (b.closest('[hidden], [aria-hidden="true"]')) continue;
      var visible=true, node=b;
      try {
        while(node && node.nodeType===1) {
          var style=doc.defaultView.getComputedStyle(node);
          if(style.display==='none' || style.visibility==='hidden' || style.visibility==='collapse') {visible=false;break;}
          node=node.parentElement;
        }
      } catch(eStyle) {}
      if(visible)return b;
    }
    return null;
  }

  /* If the job-details JSON exposes a clearly named boolean capability flag,
     trust that first. This is deliberately strict: unrelated "complete"
     counters/statuses are ignored, and only boolean keys that explicitly mean
     can/enable/allow/eligible/completable are accepted. */
  function afaCompleteCapabilityFlag(obj, depth) {
    if (obj == null || depth > 7) return null;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length && i < 600; i++) {
        var ar = afaCompleteCapabilityFlag(obj[i], depth + 1);
        if (ar !== null) return ar;
      }
      return null;
    }
    if (typeof obj !== 'object') return null;
    for (var k in obj) {
      var v = obj[k];
      if (typeof v !== 'boolean') continue;
      var key = String(k).replace(/[_\-\s]/g, '').toLowerCase();
      var explicit =
        /^(can|should|is)?(enable|enabled|allow|allowed|eligible|completable).*complete/.test(key) ||
        /^complete.*(enable|enabled|allow|allowed|eligible|completable)$/.test(key) ||
        /^(can|should)complete(job|task)?$/.test(key) ||
        /^(is)?completable(job|task)?$/.test(key);
      if (explicit) return v;
    }
    for (var k2 in obj) {
      var child = obj[k2];
      if (child && typeof child === 'object') {
        var r = afaCompleteCapabilityFlag(child, depth + 1);
        if (r !== null) return r;
      }
    }
    return null;
  }

  function afaProbeCompleteButtonState(jobId) {
    return new Promise(function(resolve){
      if (!jobId || !document.body) {
        resolve({ eligible: false, verified: false, reason: 'Complete Task eligibility could not be checked' });
        return;
      }

      var frame = document.createElement('iframe');
      frame.className = 'cbt-missing-probe-frame';
      var done = false, started = Date.now();
      var lastDisabled = null, stable = 0, stateSince = 0;
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      frame.style.cssText = 'position:fixed!important;left:-10000px!important;top:-10000px!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important;border:0!important;';

      function finish(result) {
        if (done) return;
        done = true;
        try { frame.remove(); } catch(e) { try { frame.parentNode && frame.parentNode.removeChild(frame); } catch(e2) {} }
        resolve(result);
      }

      function poll() {
        if (done) return;
        if (_afaRunning && _afaStop) {finish({eligible:false,verified:false,reason:'Stopped'});return;}
        if (Date.now() - started > AFA_COMPLETE_PROBE_TIMEOUT_MS) {
          finish({ eligible: false, verified: false, reason: 'Complete Task eligibility could not be verified' });
          return;
        }

        var doc = null, btn = null;
        try { doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document); } catch(e) {}
        try { btn = afaFindCompleteButton(doc); } catch(e2) {}

        if (btn) {
          var aria = String(btn.getAttribute('aria-disabled') || '').toLowerCase();
          var disabled = !!btn.disabled || btn.hasAttribute('disabled') || aria === 'true' || btn.classList.contains('disabled') || btn.matches(':disabled');
          if (disabled === lastDisabled) stable++; else { lastDisabled = disabled; stable = 1; stateSince=Date.now(); }

          /* Wait long enough for Angular's ng-disabled expression to settle.
             Enabled gets the longer dwell because a button can briefly render
             enabled before the controller finishes applying its state. */
          var dwell = disabled ? 400 : 900;
          if (stable >= 3 && Date.now() - stateSince >= dwell) {
            finish({
              eligible: !disabled,
              verified: true,
              reason: disabled ? 'Complete Task is disabled by the site' : 'Complete Task is enabled by the site'
            });
            return;
          }
        }
        setTimeout(poll, 120);
      }

      var src = COMO_BASE + '/store/' + encodeURIComponent(STORE_ID) + '/jobdetails?jobId=' + encodeURIComponent(jobId) + '&cbtAfaProbe=1';
      frame.src = src;
      document.body.appendChild(frame);
      setTimeout(poll, 120);
    });
  }

  function afaProbeCompletable(jobId) {
    return afaFetchJobInfo(jobId).then(function(info){
      var flag = info ? afaCompleteCapabilityFlag(info, 0) : null;
      if (flag !== null) {
        return {
          eligible: !!flag,
          verified: true,
          reason: flag ? 'Complete Task is enabled by job data' : 'Complete Task is disabled by job data'
        };
      }
      /* No explicit capability flag in the JSON: fall back to the exact UI
         control that the user would see on the real job-details page. */
      return afaProbeCompleteButtonState(jobId);
    }, function(){
      return afaProbeCompleteButtonState(jobId);
    });
  }

  /* An explicitly empty main Tasks section blocks Auto Complete, even when
     aggregate totals or side sections still contain job links. */
  function afaCompletionCapability(job) {
    if (!job || typeof job !== 'object') return null;
    var keys = ['canComplete','canCompleteTask','canCompleteJob',
      'completeTaskEnabled','completeJobEnabled','completionEligible','completable'];
    var allowed = false;
    for (var i = 0; i < keys.length; i++) {
      if (job[keys[i]] === false) return false;
      if (job[keys[i]] === true) allowed = true;
    }
    return allowed ? true : null;
  }

  function afaCompletionEligible(item) {
    var cached = item && _afaJobInfo[item.id];
    return !!(cached && cached.canComplete === true &&
      Date.now() - cached.completionCheckedAt < 30000);
  }

  function afaScanCompletionCandidates() {
    // Anchoring excludes the aggregate "Tasks (14):" status heading.
    if (afaSectionCount(/^Tasks\s*\(\d+\)\s*$/i) === 0) return [];
    var found = [], seen = Object.create(null), visibility=new WeakMap();
    function visible(node) {
      if(!node)return false;
      if(node.closest('#cbt-panel,#cbt-tp,#cbt-afa-overlay,#cbt-profile-overlay,[hidden],[aria-hidden="true"]'))return false;
      while(node && node!==document.body) {
        if(!visibility.has(node)) {
          var style=getComputedStyle(node);
          visibility.set(node,style.display!=='none' && style.visibility!=='hidden' && style.visibility!=='collapse');
        }
        if(!visibility.get(node))return false;
        node=node.parentElement;
      }
      return true;
    }
    function add(a, card) {
      if(!visible(a || card))return;
      var ref = a ? (a.textContent || '').trim() : '';
      var id = null, match = a && (a.getAttribute('href') || '').match(/[?&]jobId=([^&#]+)/i);
      if (match) { try { id=decodeURIComponent(match[1]); } catch(e) {id=match[1];} }
      if (!id && ref && _afaJobIndex[ref]) id=_afaJobIndex[ref];
      if (!id) return;
      if (seen[id]) return;
      seen[id]=true;
      found.push({ref:ref || '(unknown)',id:id,completeCandidate:true});
    }
    document.querySelectorAll('job-card').forEach(function(card){
      var links=card.querySelectorAll('a');
      var taskLink=null;
      for(var i=0;i<links.length;i++) {
        if (/[?&]jobId=/i.test(links[i].getAttribute('href') || '')) {taskLink=links[i];break;}
      }
      add(taskLink || links[0],card);
    });
    // Side sections may use plain anchors rather than job-card components.
    document.querySelectorAll('a[href*="jobId="]').forEach(function(a){add(a,null);});
    return found;
  }

  function afaCompletionItems(payload,depth) {
    depth=depth || 0;
    if(Array.isArray(payload))return payload;
    if(!payload || typeof payload!=='object' || depth>4)return null;
    var found=false,items=[];
    ['activeJobs','jobs','tasks','summaries','items','results','jobSummaries','activeJobSummaries'].forEach(function(key){
      if(Array.isArray(payload[key])){found=true;items=items.concat(payload[key]);}
    });
    if(found)return items;
    var wrappers=['data','result','response','activeJobsWithSiteSummary'];
    for(var i=0;i<wrappers.length;i++) {
      var nested=afaCompletionItems(payload[wrappers[i]],depth+1);
      if(nested!==null)return nested;
    }
    return null;
  }
  function afaRefreshCompletionData() {
    var store=STORE_ID;
    return afaRefreshJobData().then(function(payload){
      if(STORE_ID!==store)throw new Error('Store changed during task verification');
      if(afaCompletionItems(payload)!==null)return payload;
      // One fallback read, only on an explicit Auto Complete action.
      return cbtFetchJson(COMO_BASE+'/api/store/'+encodeURIComponent(store)+'/activeJobSummary',{
        credentials:'include',cache:'no-store',headers:{Accept:'application/json'}
      }).then(function(result){
        if(STORE_ID!==store)throw new Error('Store changed during task verification');
        if(afaCompletionItems(result.data)===null)throw new Error('Task refresh returned an unsupported response; no completion requests sent');
        try { afaRecordJobs(result.data,0); } catch(e) {}
        return result.data;
      });
    });
  }
  function afaFilterCurrentCompletionTasks(list, payload) {
    var items=afaCompletionItems(payload);
    if(items===null)throw new Error('Current task list could not be verified — no completion requests sent');
    var ids=new Set(),refs=new Set();
    items.forEach(function(row){
      if(!row || typeof row!=='object')return;
      if(/^(COMPLETED|COMPLETE|CANCELLED|CANCELED|DONE|FINISHED|CLOSED)$/.test(String(row.state || '').toUpperCase()))return;
      ['id','jobId','jobID','taskId'].forEach(function(k){if(row[k]!=null)ids.add(String(row[k]));});
      if(row.shortClientRef!=null)refs.add(String(row.shortClientRef).trim());
    });
    return (list || []).filter(function(item){return ids.has(String(item.id)) || refs.has(String(item.ref).trim());});
  }

  /* Merge candidate sources by cart identity. Flags are preserved because
     the Force Assign and Auto Complete modes build separate queues from the
     same dashboard data; Auto Complete never falls back to Force Assign. */
  function afaMergeQueue(base, extra) {
    var out = [];
    function same(a, b) {
      if (a.id && b.id && a.id === b.id) return true;
      return !!(a.ref && b.ref && a.ref === b.ref);
    }
    function add(it) {
      if (!it) return;
      var hit = null;
      for (var i = 0; i < out.length; i++) { if (same(out[i], it)) { hit = out[i]; break; } }
      if (!hit) {
        out.push({
          ref: it.ref, id: it.id,
          partial: !!it.partial,
          unassignable: !!it.unassignable,
          completeCandidate: !!it.completeCandidate
        });
        return;
      }
      if (!hit.id && it.id) hit.id = it.id;
      hit.partial = hit.partial || !!it.partial;
      hit.unassignable = hit.unassignable || !!it.unassignable;
      hit.completeCandidate = hit.completeCandidate || !!it.completeCandidate;
    }
    (base || []).forEach(add);
    (extra || []).forEach(add);
    return out;
  }

  /* Complete Task — the same call the site's own Complete Task button makes,
     captured from DevTools: POST with an empty JSON body, answering 200 with
     the literal `true`. Store and job ids are substituted per cart, and the
     browser attaches the existing session exactly as it does for a manual
     click. Nothing here is requested that the account cannot already do. */
  var AFA_COMPLETE_PATH = '/api/store/{storeId}/job/{jobId}/completeJob';
  var AFA_COMPLETE_BODY = {};

  /* The server answers a real completion with the literal `true`. A 200
     carrying anything else is NOT treated as success — better to report the
     odd response than to claim a cart was completed when it may not be. */
  function afaCompletedOk(r) {
    if (!r || !r.ok) return false;
    var body = String(r.body == null ? '' : r.body).trim().replace(/^"|"$/g, '');
    return /^true$/i.test(body);
  }

  function afaCompleteTask(jobId) {
    if (!AFA_COMPLETE_PATH) {
      return Promise.resolve({ ok: false, status: 0, body: 'Complete Task endpoint not configured' });
    }
    var url = COMO_BASE + AFA_COMPLETE_PATH
      .replace('{storeId}', encodeURIComponent(STORE_ID))
      .replace('{jobId}', encodeURIComponent(jobId));
    var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, AFA_TIMEOUT_MS);
    var opts = {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(AFA_COMPLETE_BODY)
    };
    if (ctrl) opts.signal = ctrl.signal;
    return _origFetch(url, opts).then(function(res){
      return res.text().then(
        function(t){ clearTimeout(timer); return { ok: res.ok, status: res.status, body: t }; },
        function(){ clearTimeout(timer); return { ok: false, status: res.status, body: 'Response body unavailable' }; }
      );
    }, function(err){
      clearTimeout(timer);
      return { ok: false, status: 0, body: (err && err.message) ? String(err.message) : 'network error' };
    });
  }

  /* The one write this feature makes — the same call the Yes button makes. */
  function afaForceAssign(jobId) {
    var url = COMO_BASE + '/api/store/' + STORE_ID + '/job/' + encodeURIComponent(jobId) + '/forceAssignable';
    var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, AFA_TIMEOUT_MS);
    var opts = {
      method: 'POST',
      credentials: 'include',          /* the page's existing session, nothing added */
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ ignoreProblemSolve: false })
    };
    if (ctrl) opts.signal = ctrl.signal;
    return _origFetch(url, opts).then(function(res){
      return res.text().then(
        function(t){ clearTimeout(timer); return { ok: res.ok, status: res.status, body: t }; },
        function(){ clearTimeout(timer); return { ok: false, status: res.status, body: 'Response body unavailable' }; }
      );
    }, function(err){
      clearTimeout(timer);
      return { ok: false, status: 0, body: (err && err.message) ? String(err.message) : 'network error' };
    });
  }

  /* ── modal ── */
  /* Keeps the icon and label as separate elements so they stay aligned. */
  function afaSetBtn(text, busy) {
    var b = document.getElementById('cbt-afa-btn');
    if (!b) return;
    var label = b.querySelector('.cbt-afa-lbl');
    if (!label) { label=document.createElement('span');label.className='cbt-afa-lbl';b.appendChild(label); }
    if (label.textContent !== text) label.textContent = text;
    if (busy) b.classList.add('busy'); else b.classList.remove('busy');
  }

  function afaClose() {
    if (_afaMissingLiveStop) { _afaMissingLiveStop(); _afaMissingLiveStop = null; }
    /* Hiding the view never cancels the independent action queue. */
    _afaMissingMenuInfo = null;
    _afaMissingMenuCheckSeq++;
    if (_afaOverlay && _afaOverlay.parentNode) _afaOverlay.parentNode.removeChild(_afaOverlay);
    _afaOverlay = null;
    var runButton = document.getElementById('cbt-afa-btn');
    if (runButton) runButton.setAttribute('aria-expanded','false');
    if (_afaRunning) afaSetBtn('Running', true);
    else { _afaRunState=null; afaSetBtn('▶ Run', false); }
  }
  function afaShell(title, bodyHtml, footHtml) {
    if (_afaMissingLiveStop) { _afaMissingLiveStop(); _afaMissingLiveStop = null; }
    var runButton = document.getElementById('cbt-afa-btn');
    if (runButton) runButton.setAttribute('aria-expanded','true');
    // Switching to another view invalidates read-only menu discovery, but
    // never stops an explicitly started assignment/completion action queue.
    _afaMissingMenuCheckSeq++;
    if (!_afaOverlay) {
      _afaOverlay = document.createElement('div');
      _afaOverlay.id = 'cbt-afa-overlay';
      document.body.appendChild(_afaOverlay);
      _afaOverlay.addEventListener('mousedown', function(e){ if (e.target === _afaOverlay) afaClose(); });
    }
    _afaOverlay.innerHTML =
      '<div id="cbt-afa-card">' +
        '<div id="cbt-afa-head"><span id="cbt-afa-title">' + title + '</span>' +
        '<button id="cbt-afa-x" title="Close">\u2715</button></div>' +
        '<div id="cbt-afa-body">' + bodyHtml + '</div>' +
        '<div id="cbt-afa-foot">' + footHtml + '</div>' +
      '</div>';
    var x = _afaOverlay.querySelector('#cbt-afa-x');
    if (x) x.addEventListener('click', afaClose);
    try { applyPopupTheme(); } catch(e) {}
    try { applyUiScale(); } catch(e) {}
  }
  function afaEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  document.addEventListener('visibilitychange',function(){
    if (document.hidden || !_afaOverlay || !_afaRunState) return;
    var state=_afaRunState;
    if (state.finished) afaSummary(state.results,state.stopped,state.retryable,state.mode);
    else afaProgress(state.done,state.total,state.ref,state.results);
  });

  function afaRowsHtml(items) {
    return '<div class="cbt-afa-list">' + items.map(function(it){
      var cls = it.ok === true ? 'ok' : (it.skip ? 'skip' : (it.ok === false ? 'bad' : ''));
      return '<div class="cbt-afa-row ' + cls + '">' +
             '<span class="cbt-afa-ref">' + afaEsc(it.ref) + '</span>' +
             '<span class="cbt-afa-msg">' + afaEsc(it.msg || (it.id ? 'ready' : 'task ID not found')) + '</span>' +
             '</div>';
    }).join('') + '</div>';
  }

  /* Step 1: show what would be touched and wait for a deliberate go-ahead. */
  /* Opens with a short "checking" state, refreshes the job data, then waits
     until the resolved list agrees with the count the dashboard prints
     (or gives up after a couple of seconds and reports what it has).
     This is what stopped the popup showing a stale 5-of-9. */
  function afaConfirm() {
    if (_afaRunning) { afaProgressView(_afaRunState && _afaRunState.mode); return; }
    var completedSuppress=null;
    if (_afaRunState && _afaRunState.finished) {
      var last=_afaRunState;
      completedSuppress={force:Object.create(null),partial:Object.create(null),complete:Object.create(null)};
      var bucket=completedSuppress[last.mode==='complete'?'complete':(last.mode==='partial'?'partial':'force')];
      (last.results || []).forEach(function(r){
        if (!r || r.ok!==true) return;
        if (r.id) bucket['id:'+String(r.id)]=true;
        if (r.ref) bucket['ref:'+String(r.ref)]=true;
      });
      _afaRunState=null;
    }

    /* Opening ▶ Run must be instant. Do NOT show the old animated
       "Checking the dashboard..." screen. Render the current action menu from
       the DOM immediately. Each individual action performs a fresh backend
       refresh right before execution, so removing this opening loader does not
       make Force Assign / Partial / Auto Complete stale. */
    var oldSectionMemo = _cbtSectionMemo, oldSiblingMemo = _cbtSiblingMemo;
    _cbtSectionMemo = new WeakMap(); _cbtSiblingMemo = new WeakMap();
    try {
      var pbNow = afaScanPartiallyBatched();
      var expected = afaSectionCount(/^Partially\s+Batched(\s*\(\d+\))?$/i);
      afaConfirmRender(afaScanDashboard(), pbNow, expected, completedSuppress);
    } finally {
      _cbtSectionMemo = oldSectionMemo; _cbtSiblingMemo = oldSiblingMemo;
    }
  }

  function afaConfirmRender(list, pbAll, pbExpected, suppress) {
    /* Three completely independent actions:
         1) Force Assign         -> UNASSIGNABLE only
         2) Partially Batched    -> Partially Batched only
         3) Auto Complete        -> all tasks with enabled Complete Task
       No checkbox can mix one queue into another. */

    suppress = suppress || {
      force: Object.create(null),
      partial: Object.create(null),
      complete: Object.create(null)
    };

    function isSuppressed(action, item) {
      var bucket = suppress[action];
      if (!bucket || !item) return false;
      if (item.id && bucket['id:' + String(item.id)]) return true;
      if (item.ref && bucket['ref:' + String(item.ref)]) return true;
      return false;
    }

    /* The page's own DOM can lag behind a successful Force Assign/Complete
       request. When returning with Back, hide tasks that THIS run already
       succeeded on so the menu immediately reflects the completed action
       instead of offering the same cart again. */
    list = (list || []).filter(function(x){ return !isSuppressed('force', x); });
    pbAll = (pbAll || []).filter(function(x){ return !isSuppressed('partial', x); });

    var ready = list.filter(function(x){ return x.id; });
    var noId  = list.filter(function(x){ return !x.id; });

    var pbReady = pbAll.filter(function(x){ return x.id; });
    var pbFound = (pbExpected != null) ? Math.max(pbExpected, pbAll.length) : pbAll.length;
    var pbUnresolved = Math.max(0, pbFound - pbReady.length);

    var forceDisabled   = ready.length === 0;
    var partialDisabled = pbReady.length === 0;

    function actionBlock(action, label, count, disabled, copy) {
      return '<div class="cbt-afa-action-block' + (disabled ? ' off' : '') + '">' +
        '<button type="button" class="cbt-afa-act go cbt-afa-action-btn" data-afa="' + action + '"' +
          (disabled ? ' disabled' : '') + '>' +
          label + (count != null ? ' (' + count + ')' : '') +
        '</button>' +
        '<span class="cbt-afa-action-copy">' + copy + '</span>' +
      '</div>';
    }

    var forceBlock = actionBlock(
      'force',
      '▶ Force Assign',
      ready.length,
      forceDisabled,
      forceDisabled
        ? 'No UNASSIGNABLE carts are available right now.'
        : 'Runs only the UNASSIGNABLE carts. Partially Batched is not included.'
    );

    var partialBlock = actionBlock(
      'partial',
      '▶ Partially Batched',
      pbReady.length,
      partialDisabled,
      partialDisabled
        ? (pbFound
            ? 'No Partially Batched cart has a readable task ID yet.'
            : 'No Partially Batched carts are available right now.')
        : 'Runs only Partially Batched carts. Each one is verified before Force Assign.'
    );

    /* v23.9.257: Auto Complete button restored to the Run menu (removed in
       earlier versions). One DOM scan at menu-open time, same as the Force
       Assign / Partially Batched counts above; the queue itself is rebuilt
       from fresh backend data when the button is clicked (runFresh). */
    var completeReady = afaScanCompletionCandidates()
      .filter(function(x){ return x.id && !isSuppressed('complete', x); });
    var completeDisabled = completeReady.length === 0;

    var completeBlock = actionBlock(
      'complete',
      '▶ Auto Complete',
      completeReady.length,
      completeDisabled,
      completeDisabled
        ? 'No tasks with Complete Task available right now.'
        : 'Runs only tasks with Complete Task enabled by the site. Never falls back to Force Assign.'
    );

    /* v23.9.296: Search Package added back to the Run
       menu at the user's request (Dec 24, 2026), between
       the Auto Complete row and the Missing Package row.
       Same action-block row style; the blue header
       search button stays too. Clicking closes Cart
       Actions and opens Search Package clear/focused
       through _cbtTrkOpenHook. Read-only. */
    var searchBlock = actionBlock(
      'search',
      '▶ Search Package',
      null,
      false,
      'Find a package by its last characters and see its QR code and items. Read-only.'
    );

    var missingCandidates = afaScanMissingCandidates().filter(function(item){
      var hit = _afaMissingProbeCache.get(String(STORE_ID) + '|' + String(item.id));
      /* A verified empty result survives closing/reopening Run. Unknown and
         timed-out reads remain eligible; absence of data is not proof of none. */
      return !(hit && Date.now() - hit.at < AFA_MISSING_CACHE_MS && hit.value === null);
    });
    _afaMissingMenuInfo = null;

    var missingBlock =
      '<div class="cbt-afa-action-block' + (missingCandidates.length ? '' : ' off') + '" id="cbt-afa-missing-block">' +
        '<button type="button" class="cbt-afa-act cbt-afa-action-btn cbt-afa-missing-btn" ' +
          'id="cbt-afa-missing-btn" data-afa="missingqr"' + (missingCandidates.length ? '' : ' disabled') + '>' +
          '<span class="cbt-afa-missing-triangle">▲</span>' +
          'Missing Package' +
        '</button>' +
        '<span class="cbt-afa-action-copy" id="cbt-afa-missing-copy">' +
          (missingCandidates.length
            ? 'Click to check warning rows in Tasks plus every Problem Solve row. No hidden page opens until you click.'
            : 'No missing/damaged candidates remain. This button is disabled; new task warnings are checked when Run opens again.') +
        '</span>' +
      '</div>';

    var warnings = '';
    if (noId.length) {
      warnings += '<div class="cbt-afa-warn">' + noId.length +
        ' UNASSIGNABLE cart(s) have no readable task ID yet and are not included.</div>';
    }
    if (pbUnresolved) {
      warnings += '<div class="cbt-afa-warn">' + pbUnresolved +
        ' Partially Batched cart(s) have no readable task ID yet and are not included.</div>';
    }

    /* v23.9.274: the "UNASSIGNABLE CARTS" ready-rows list
       was removed from the Run menu at the user's request
       (Dec 24, 2026) - the Force Assign button already
       shows the count. Display only: counts, eligibility
       and the no-readable-task-ID warnings above are
       unchanged, and afaRowsHtml stays for the
       progress/summary views. */
    afaShell(
      'Cart Actions',
      '<div id="cbt-afa-lead">Choose an action. Each button performs <b>only the action shown</b>.</div>' +
      forceBlock +
      partialBlock +
      completeBlock +
      searchBlock +
      missingBlock +
      warnings +
      '<div class="cbt-afa-note">Each action only affects its own cart group. Problem Solve is never touched. Missing Package QR is read-only.</div>',
      '<button class="cbt-afa-act" data-afa="close">Close</button>'
    );

    var card = _afaOverlay.querySelector('#cbt-afa-card');
    if (!card) return;

    /* Confirm an actual MISSING or DAMAGED package before enabling this action.
       This runs only when ▶ Run is opened, not in the background. */
    var missingCheckSeq = ++_afaMissingMenuCheckSeq;
    var missingOverlay = _afaOverlay;
    var missingStore = STORE_ID, missingRoute = location.href;
    function missingCheckActive() {
      return !!_afaOverlay && _afaOverlay === missingOverlay &&
        missingCheckSeq === _afaMissingMenuCheckSeq &&
        STORE_ID === missingStore && location.href === missingRoute;
    }

    function setMissingMenuState(info, finished) {
      if (!missingCheckActive()) return;

      var btn = document.getElementById('cbt-afa-missing-btn');
      var block = document.getElementById('cbt-afa-missing-block');
      var copy = document.getElementById('cbt-afa-missing-copy');
      if (!btn || !block || !copy) return;

      var verifiedEntries = afaMissingQrEntries(info);

      if (verifiedEntries.length) {
        _afaMissingMenuInfo = info;
        btn.disabled = false;
        btn.innerHTML = '<span class="cbt-afa-missing-triangle">▲</span>Missing Package';
        block.classList.remove('off');
        var damagedCount = verifiedEntries.filter(function(entry){
          return afaMissingText(entry.packageStatus).toUpperCase() === 'DAMAGED';
        }).length;
        var missingCount = verifiedEntries.length - damagedCount;

        var parts = [];
        if (missingCount) parts.push(missingCount + ' MISSING');
        if (damagedCount) parts.push(damagedCount + ' DAMAGED');

        copy.textContent =
          parts.join(' + ') + ' package' +
          (verifiedEntries.length === 1 ? '' : 's') +
          ' found. Click to open QR' +
          (verifiedEntries.length === 1 ? '' : 's') +
          (verifiedEntries.length > 1 ? ' with left/right navigation.' : '.');
        cbtScheduleUiScale();
        return;
      }

      _afaMissingMenuInfo = null;
      btn.disabled = true;
      block.classList.add('off');

      if (finished) {
        btn.innerHTML = '<span class="cbt-afa-missing-triangle">▲</span>Missing Package';
        copy.textContent =
          'No MISSING or DAMAGED package was found in Tasks or Problem Solve. This button is disabled.';
      }
      cbtScheduleUiScale();
    }

    /* Refresh immediately before every run. This avoids stale closures after
       changing Live/Today/Weekly/Fastest/Names tabs or leaving the popup open
       while the dashboard itself changes. */
    function runFresh(action, button) {
      if (!button || button.disabled || _afaRunning) return;

      button.disabled = true;
      _afaRunning=true;_afaStop=false;
      _afaRunState={mode:action,done:0,total:0,ref:'',results:[],finished:false};
      afaProgressView(action);

      /* v23.9.257: Auto Complete (manual button, restored). The queue is
         built from the previously orphaned completion helpers: scan all
         current task sections, then verify against fresh backend data, so
         only tasks still active in the current payload run. The server
         stays the final authority — afaRun mode 'complete' calls
         afaCompleteTask per item and never falls back to Force Assign.
         The same queue also drives the automatic run (see
         afaRunStaleCycleAutoComplete), so manual and automatic complete
         exactly the same things. */
      if (action === 'complete') {
        afaRefreshCompletionData().then(function(payload){
          if (_afaStop) {_afaRunning=false;_cbtManualExpandDuringRun=false;afaSetBtn('▶ Run',false);afaSummary([],true,0,action);return;}
          var queue = afaFilterCurrentCompletionTasks(
            afaScanCompletionCandidates().filter(function(x){ return x.id && !isSuppressed('complete', x); }),
            payload);
          if (!queue.length) {
            _afaRunning=false;_cbtManualExpandDuringRun=false;afaSetBtn('▶ Run',false);
            afaSummary([],false,0,action);
            return;
          }
          afaRun(queue, { mode: 'complete', autoComplete: true, completeOnly: true });
        }).catch(function(error){
          _afaRunning=false;_cbtManualExpandDuringRun=false;afaSetBtn('▶ Run',false);
          afaSummary([{ref:'Refresh',ok:false,msg:String(error && error.message || error || 'Task refresh failed')}],_afaStop,0,action);
        });
        return;
      }

      /* Refresh silently. The old visible "Checking..." state looked like a
         second loader after the user had already chosen an action. */
      afaRefreshJobData().then(function(){
        if (_afaStop) {_afaRunning=false;_cbtManualExpandDuringRun=false;afaSetBtn('▶ Run',false);afaSummary([],true,0,action);return;}

        var queue = [];
        var opts = {};

        if (action === 'force') {
          queue = afaScanDashboard()
            .filter(function(x){ return x.id && !isSuppressed('force', x); });
          opts = { mode: 'force', autoComplete: false, completeOnly: false };
        } else if (action === 'partial') {
          queue = afaScanPartiallyBatched()
            .filter(function(x){ return x.id && !isSuppressed('partial', x); });
          opts = { mode: 'partial', autoComplete: false, completeOnly: false };
        }

        if (!queue.length) {
          _afaRunning=false;_cbtManualExpandDuringRun=false;afaSetBtn('▶ Run',false);
          afaSummary([],false,0,action);
          return;
        }

        afaRun(queue, opts);
      }).catch(function(error){
        _afaRunning=false;_cbtManualExpandDuringRun=false;afaSetBtn('▶ Run',false);
        afaSummary([{ref:'Refresh',ok:false,msg:String(error && error.message || error || 'Task refresh failed')}],_afaStop,0,action);
      });
    }

    card.addEventListener('click', function(e){
      var b = e.target.closest('[data-afa]');
      if (!b) return;
      var action = b.getAttribute('data-afa');

      if (action === 'close') {
        afaClose();
        return;
      }

      /* v23.9.296: Search Package row - close Cart
         Actions first, then open Search Package
         clear/focused through the same hook the header
         search button uses. Guarded so a missing hook
         cannot throw. */
      if (action === 'search') {
        afaClose();
        if (typeof _cbtTrkOpenHook === 'function') {
          try { _cbtTrkOpenHook(); } catch (eTrkOpenRun) {}
        }
        return;
      }

      if (action === 'missingqr') {
        if (b.disabled || !missingCandidates.length) return;
        if (afaMissingQrEntries(_afaMissingMenuInfo).length) {
          afaMissingQrResult(_afaMissingMenuInfo); return;
        }
        var copy = document.getElementById('cbt-afa-missing-copy');
        if (!cbtNativeSessionRecent(60000)) {
          if (copy) copy.textContent = 'Check paused to protect your login. Refresh the signed-in dashboard, then open Run again.';
          return;
        }
        b.disabled = true;
        b.innerHTML = '<span class="cbt-afa-missing-triangle">▲</span>Checking…';
        afaFindAllMissingJobs(missingCandidates, function(done, total, item){
          if (!missingCheckActive()) return;
          var progressCopy = document.getElementById('cbt-afa-missing-copy');
          if (progressCopy) progressCopy.textContent = 'Checking ' + (item.section || 'Tasks') + ' · ' + done + ' of ' + total + '…';
        }, missingCheckActive, true).then(function(info){
          if (!missingCheckActive()) return;
          setMissingMenuState(info || null, true);
          if (afaMissingQrEntries(info).length) afaMissingQrResult(info);
        }).catch(function(){ setMissingMenuState(null, true); });
        return;
      }

      if (action === 'force' || action === 'partial' || action === 'complete') {
        runFresh(action, b);
      }
    });
  }

  function afaProgressView(mode) {
    var isComplete = mode === 'complete';
    var isPartial = mode === 'partial';
    var title = isComplete ? 'Auto Complete' : (isPartial ? 'Partially Batched' : 'Force Assign');
    afaShell(title + ' \u2014 running',
      '<div id="cbt-afa-lead"><span id="cbt-afa-count">Starting\u2026</span></div>' +
      '<div id="cbt-afa-bar"><div id="cbt-afa-fill"></div></div>' +
      '<div id="cbt-afa-live"></div>',
      '<button class="cbt-afa-act" data-afa="hide">Hide</button>' +
      '<button class="cbt-afa-act stop" data-afa="stop">⏹ Stop</button>');
    var card = _afaOverlay.querySelector('#cbt-afa-card');
    card.addEventListener('click', function(e){
      var b = e.target.closest('[data-afa]');
      if (b && b.getAttribute('data-afa') === 'hide') {afaClose();return;}
      if (b && b.getAttribute('data-afa') === 'stop') {
        _afaStop = true;
        b.textContent = '⏹ Stopping\u2026';
        b.disabled = true;
      }
    });
    afaSetBtn('⏹ Stop',true);
    if (_afaRunState) afaProgress(_afaRunState.done,_afaRunState.total,_afaRunState.ref,_afaRunState.results);
  }
  function afaProgress(done, total, ref, results) {
    if (_afaRunState && !_afaRunState.finished) {
      _afaRunState.done=done;_afaRunState.total=total;_afaRunState.ref=ref;_afaRunState.results=results;
    }
    if (document.hidden || !_afaOverlay) return;
    var c = document.getElementById('cbt-afa-count');
    if (c) c.innerHTML = 'Processing <b>' + done + '</b> of <b>' + total + '</b>' + (ref ? ' \u2014 cart ' + afaEsc(ref) : '');
    var f = document.getElementById('cbt-afa-fill');
    if (f) f.style.width = Math.round((done / Math.max(1, total)) * 100) + '%';
    var live = document.getElementById('cbt-afa-live');
    if (live && results.length) live.innerHTML = afaRowsHtml(results.slice(-6));
  }

  function afaSummary(results, stopped, retryable, mode) {
    _afaRunState={finished:true,results:results,stopped:stopped,retryable:retryable,mode:mode};
    if (document.hidden || !_afaOverlay) return;
    var isComplete = mode === 'complete';
    var isPartial = mode === 'partial';
    var title = isComplete ? 'Auto Complete' : (isPartial ? 'Partially Batched' : 'Force Assign');
    var okN   = results.filter(function(r){ return r.ok === true; }).length;
    var skipN = results.filter(function(r){ return r.skip; }).length;
    var badN  = results.filter(function(r){ return r.ok === false && !r.skip; }).length;
    afaShell(title + ' \u2014 finished',
      '<div id="cbt-afa-lead">' + (stopped ? 'Stopped early. ' : '') +
      '<b>' + okN + '</b> ' + (isComplete ? 'completed' : 'assigned') +
      (skipN ? ', <b>' + skipN + '</b> skipped' : '') +
      (badN  ? ', <b>' + badN  + '</b> failed'  : '') + '.</div>' +
      (isPartial && retryable
        ? '<div class="cbt-afa-warn">' + retryable + ' cart(s) are still listed under Partially Batched. Press the Partially Batched button again to retry them.</div>'
        : '') +
      (results.length ? afaRowsHtml(results) : '<div style="color:var(--cb-text2)">Nothing was processed.</div>'),
      '<button class="cbt-afa-act" data-afa="back">Back</button>' +
      '<button class="cbt-afa-act go" data-afa="close">Done</button>');
    var card = _afaOverlay.querySelector('#cbt-afa-card');
    card.addEventListener('click', function(e){
      var b = e.target.closest('[data-afa]');
      if (!b) return;

      var action = b.getAttribute('data-afa');
      if (action === 'close') {
        afaClose();
        return;
      }

      if (action === 'back') {
        _afaRunState=null;
        /* The dashboard DOM can take a few seconds to visually remove a cart
           after a successful write. Build a suppression map from the exact
           successful results of THIS run, then return instantly to Cart
           Actions. This makes counts/buttons correct immediately without any
           loading animation and prevents the same successful cart from being
           run again while the page catches up. */
        var suppress = {
          force: Object.create(null),
          partial: Object.create(null),
          complete: Object.create(null)
        };

        var bucketName = mode === 'complete'
          ? 'complete'
          : (mode === 'partial' ? 'partial' : 'force');

        results.forEach(function(r){
          if (!r || r.ok !== true) return;
          if (r.id) suppress[bucketName]['id:' + String(r.id)] = true;
          if (r.ref) suppress[bucketName]['ref:' + String(r.ref)] = true;
        });

        var pbNow = afaScanPartiallyBatched();
        var expected = afaSectionCount(/^Partially\s+Batched(\s*\(\d+\))?$/i);

        afaConfirmRender(afaScanDashboard(), pbNow, expected, suppress);

        /* Refresh job IDs silently in the background. There is deliberately no
           visible loader here. */
        try { afaRefreshJobData(); } catch(e) {}
        return;
      }
    });
  }

  /* Step 2: one cart at a time, re-checked immediately before each send. */
  function afaRun(list, opts) {
    opts = opts || {};
    var runMode = opts.mode || (opts.autoComplete ? 'complete' : 'force');
    var autoComplete = runMode === 'complete' || !!opts.autoComplete;
    var completeOnly = runMode === 'complete' || !!opts.completeOnly || autoComplete;
    _afaRunning = true; _afaStop = false;
    _afaDone = Object.create(null);        /* fresh claim map for this run only */
    var partialRefs = Object.create(null);
    list.forEach(function(it){ if (it.partial) partialRefs[it.ref] = true; });
    /* The dashboard header behaves like a coding playground:
       ▶ Run while idle, ⏹ Stop while an action is executing. */
    afaSetBtn('⏹ Stop', true);
    var showProgress=!!_afaOverlay || !_afaRunState;
    /* v23.9.247: a run starting must never expand the panel — snapshot
       the collapsed state now and re-assert it when the run opens its
       view and when it finishes (finish() below). */
    var _runStartWasCollapsed = false;
    try { _runStartWasCollapsed = cbtIsPanelCollapsed(); } catch(eRC) {}
    var results = [], i = 0, finished = false;
    _afaRunState={mode:runMode,done:0,total:list.length,ref:'',results:results,finished:false};
    if(showProgress){afaProgressView(runMode);cbtReassertCollapsedIfWas(_runStartWasCollapsed);}
    else afaSetBtn('Running',true);

    function finish() {
      if (finished) return;
      finished=true;
      var stopped = _afaStop;
      /* Re-read the dashboard: any cart still sitting under Partially
         Batched can simply be run again next time. */
      afaRefreshJobData().catch(function(){return null;}).then(function(){
        _afaRunning=false;_cbtManualExpandDuringRun=false;afaSetBtn('▶ Run',false);
        var stillThere = Object.create(null), retryable = 0;
        try {
          afaScanPartiallyBatched().forEach(function(x){
            stillThere[x.ref] = true;
            if (x.id) stillThere[x.id] = true;
          });
        } catch(e) {}
        results.forEach(function(r){
          if (partialRefs[r.ref] && stillThere[r.ref]) { r.retry = true; retryable++; }
        });
        _afaDone = Object.create(null);     /* nothing carries into the next run */
        afaSummary(results, stopped, retryable, runMode);
        cbtReassertCollapsedIfWas(_runStartWasCollapsed); /* v23.9.247: finishing a run never expands the panel */
      });
    }
    function next(delay) {
      i++;
      // Background runs need no visual pacing. Each request/check is still awaited.
      if (document.hidden) Promise.resolve().then(step);
      else setTimeout(step,delay);
    }

    function step() {
      if (_afaStop || i >= list.length) return finish();
      var item = list[i];
      afaProgress(i + 1, list.length, item.ref, results);

      if (!item.id) { results.push({ ref: item.ref, ok: false, msg: 'task ID not found' }); return next(60); }
      if (_afaDone[item.id]) { results.push({ ref: item.ref, skip: true, ok: false, msg: 'already handled in this run' }); return next(60); }

      function doneResult(row, delay) {
        results.push(row);
        afaProgress(i + 1, list.length, item.ref, results);
        if (_afaStop) {finish();return;}
        next(delay == null ? AFA_DELAY_MS : delay);
      }

      function completeNow() {
        _afaDone[item.id] = true;   /* claim before the write: never twice in one run */
        return afaCompleteTask(item.id).then(function(r){
          if (afaCompletedOk(r)) {
            doneResult({ ref: item.ref, ok: true, msg: 'Completed \u2014 Complete Task enabled by site' });
          } else {
            var w = r.status ? ('HTTP ' + r.status) : (r.body || 'no response');
            if (r.ok && r.body) w += ' \u2014 unexpected response: ' + String(r.body).replace(/\s+/g, ' ').slice(0, 60);
            doneResult({ ref: item.ref, skip: !r.status, ok: false, msg: 'Complete Task failed \u2014 ' + w });
          }
        });
      }

      function forceNow(noteWhy) {
        _afaDone[item.id] = true;
        return afaForceAssign(item.id).then(function(r){
          if (r.ok) {
            doneResult({ ref: item.ref, id: item.id, ok: true, msg: 'Force Assigned (HTTP ' + r.status + ')' + (noteWhy ? ' \u2014 ' + noteWhy : '') });
          } else {
            var why = r.status ? ('HTTP ' + r.status) : 'no response';
            if (r.body) why += ' \u2014 ' + String(r.body).replace(/\s+/g, ' ').slice(0, 90);
            doneResult({ ref: item.ref, ok: false, msg: why });
          }
        });
      }

      function continueWithoutCompletion(probeReason) {
        /* Partially Batched carries no assignability column, so preserve its
           existing verify-before-force behavior. */
        if (item.partial) {
          afaVerifyForcible(item).then(function(v){
            if (!v.eligible) {
              doneResult({ ref: item.ref, skip: true, ok: false, msg: 'partially batched \u2014 ' + v.reason }, 120);
              return;
            }
            forceNow('partially batched' + (probeReason ? '; ' + probeReason : ''));
          });
          return;
        }

        /* A completion-only row was added solely because Auto Complete is on.
           If the site's own button is not enabled, never turn it into a Force
           Assign action. */
        if (item.completeCandidate && !item.unassignable) {
          doneResult({ ref: item.ref, skip: true, ok: false, msg: probeReason || 'Complete Task not available' }, 80);
          return;
        }

        /* Ordinary Force Assign rows must still be UNASSIGNABLE right now. */
        var live = afaScanDashboard();
        var still = live.some(function(x){ return x.id ? x.id === item.id : x.ref === item.ref; });
        if (!still) {
          doneResult({ ref: item.ref, skip: true, ok: false, msg: 'no longer unassignable \u2014 skipped' }, 60);
          return;
        }
        forceNow(probeReason || '');
      }

      /* Independent Partially Batched mode: never let a regular
         UNASSIGNABLE/completion candidate leak into this run. */
      if (runMode === 'partial' && !item.partial) {
        doneResult({ ref: item.ref, skip: true, ok: false, msg: 'Skipped \u2014 not a Partially Batched cart' }, 60);
        return;
      }

      /* Independent Force Assign mode: never process a Partially Batched row.
         Partial carts have their own button and their own run. */
      if (runMode === 'force' && item.partial) {
        doneResult({ ref: item.ref, skip: true, ok: false, msg: 'Skipped \u2014 use Partially Batched button' }, 60);
        return;
      }

      /* Native Complete Task is an atomic eligibility check + completion.
         Never wait for iframe rendering: background tabs can suspend that UI.
         Only literal true counts as success; no force-assign fallback. */
      if (autoComplete || completeOnly) {
        _afaDone[item.id]=true;
        afaCompleteTask(item.id).then(function(r){
          // Record an in-flight result before honoring Stop.
          if (afaCompletedOk(r)) {
            doneResult({ref:item.ref,id:item.id,ok:true,msg:'Completed — server allowed Complete Task'},100);
            return;
          }
          var hard=!r || !r.status || r.status===401 || r.status===403 || r.status===429 || r.status>=500;
          var reason=hard?'Complete Task request failed':'Complete Task not allowed';
          if (r && r.status) reason+=' (HTTP '+r.status+')';
          if (r && r.body) reason+=' — '+String(r.body).replace(/\s+/g,' ').slice(0,80);
          // Avoid sending the rest of the queue against expired auth or a rate limit.
          if (r && (r.status===401 || r.status===403 || r.status===429)) _afaStop=true;
          doneResult({ref:item.ref,ok:false,skip:!hard,msg:reason},100);
        }).catch(function(error){
          doneResult({ref:item.ref,ok:false,msg:'Complete Task request failed — '+String(error && error.message || error).slice(0,80)},100);
        });
        return;
      }

      continueWithoutCompletion('');
    }
    step();
  }

  /* ══════════════════════════════════════
     ASSOCIATE AUTOCOMPLETE

     Types ahead inside the site's own assignment fields — the Manager
     Action "Assign to Associate" box on COMO, and "Enter associate ID" in
     the Outbound "Assign procurement lists" window — so there is no more
     copying out of a side panel.

     It only ever inserts a login that already exists in the saved
     associate list (the same list the Names tab and the old search panel
     use). Nothing is derived, transformed or invented from a typed name,
     so an ID can never be guessed. Selecting somebody fills the field and
     stops there: submitting stays a deliberate click on Assign / Confirm.
  ══════════════════════════════════════ */
  var AC_MIN_CHARS = 2;     /* start suggesting from the 2nd character */
  var AC_MAX_ROWS  = 12;
  var _acDrop = null, _acInput = null, _acItems = [], _acIdx = -1;
  var _acHost = null;              /* the <kat-input> custom element, when there is one */
  var _acWatch = null, _acRect = '';

  /* Our own inputs must never get a second autocomplete on top. */
  /* Events crossing a shadow boundary are retargeted: at document level
     e.target is the outermost shadow HOST, not the field inside it. The
     composed path still starts at the true element, so read it from there.
     This is what stopped the Outbound field from ever being recognised. */
  function acRealTarget(e) {
    try {
      if (typeof e.composedPath === 'function') {
        var path = e.composedPath();
        if (path && path.length) return path[0];
      }
    } catch(err) {}
    return e.target;
  }

  /* The Outbound modal's field, reached through its nested open shadow roots:
       kat-modal[data-testid="assign-modal"]
         kat-input-group.assign-searchbar        -> shadowRoot
           kat-input[data-testid="assign-searchbar-input"] -> shadowRoot
             input[part="input"]
     Each hop tolerates the element being in light DOM instead, so a markup
     change on one level does not break the whole lookup. */
  function acFindKatInput(scope) {
    /* Confirmed structure (verified in DevTools):
         kat-modal[data-testid="assign-modal"]
           kat-input-group.assign-searchbar            <- light DOM
             kat-input[data-testid="assign-searchbar-input"]   <- LIGHT DOM child
               #shadow-root (open)
                 input[part="input"][placeholder="Enter associate ID"]
       The kat-input is NOT inside inputGroup.shadowRoot, so light DOM is
       tried first at that level; the shadow lookups remain as fallbacks in
       case a future build nests it differently. The katal-id is never used
       because it changes between renders. */
    var modal = scope ||
                document.querySelector('kat-modal[data-testid="assign-modal"]') ||
                acAssignModalEl(); /* v23.9.243: never a bare kat-modal — see acAssignModalEl */
    if (!modal) return null;
    var group = modal.querySelector('kat-input-group.assign-searchbar') ||
                (modal.shadowRoot && modal.shadowRoot.querySelector('kat-input-group.assign-searchbar')) ||
                modal.querySelector('kat-input-group') ||
                (modal.shadowRoot && modal.shadowRoot.querySelector('kat-input-group'));
    if (!group) return null;
    var host = group.querySelector('kat-input[data-testid="assign-searchbar-input"]') ||
               (group.shadowRoot && group.shadowRoot.querySelector('kat-input[data-testid="assign-searchbar-input"]')) ||
               group.querySelector('kat-input') ||
               (group.shadowRoot && group.shadowRoot.querySelector('kat-input'));
    if (!host) return null;
    var input = (host.shadowRoot && host.shadowRoot.querySelector('input[part="input"][placeholder="Enter associate ID"]')) ||
                (host.shadowRoot && host.shadowRoot.querySelector('input[part="input"]')) ||
                (host.shadowRoot && host.shadowRoot.querySelector('input')) ||
                host.querySelector('input');
    if (!input) return null;
    return { host: host, input: input };
  }

  /* Last-resort sweep: walk every open shadow root looking for an
     associate-ish input, in case the testids or class names change. */
  function acDeepFindInput(root, depth) {
    if (!root || depth > 6) return null;
    var nodes;
    try { nodes = root.querySelectorAll('*'); } catch(e) { return null; }
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.tagName === 'INPUT' && acIsAssociateField(n)) return { host: n.getRootNode && n.getRootNode().host || null, input: n };
      if (n.shadowRoot) {
        var found = acDeepFindInput(n.shadowRoot, depth + 1);
        if (found) return found;
      }
    }
    return null;
  }

  function acIsOurs(el) {
    if (!el || !el.id) return false;
    return el.id.indexOf('cbt-') === 0;
  }

  /* Label text sitting near a field, used to recognise it. */
  function acContextText(el) {
    var bits = [];
    try {
      if (el.id) {
        var lab = document.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(el.id) : el.id) + '"]');
        if (lab) bits.push(lab.textContent || '');
      }
      var wrapLab = el.closest ? el.closest('label') : null;
      if (wrapLab) bits.push(wrapLab.textContent || '');
      var p = el.parentElement;
      for (var i = 0; i < 3 && p; i++) { bits.push(p.textContent || ''); p = p.parentElement; }
    } catch(e) {}
    return bits.join(' ').slice(0, 400);
  }

  /* Is this the associate / user-id box of an assignment dialog?
     Matched on wording rather than on class names, which are generated
     and change between deployments. */
  /* The ONLY two places associate suggestions may appear:
       COMO     -> the Manager Action dialog behind "Assign to Associate"
       Outbound -> kat-modal[data-testid="assign-modal"] ("Assign
                   procurement lists" -> "Enter associate ID")
     Anything not inside one of those containers is rejected outright. This
     is what previously let the dropdown attach to Search Historical, Search
     and Resolve and other page-level search boxes: those fields merely
     mention "associate ID" in their placeholder, and the old test looked at
     wording alone with no container requirement. */
  /* Search and Resolve exception
     ----------------------------
     This field was intentionally excluded before because generic page search
     boxes could accidentally receive associate suggestions. The user now
     wants the name/login popup back ONLY on Outbound -> Search and Resolve.

     Detection is deliberately strict:
       - Outbound site only
       - the page heading/tab must identify Search and Resolve, OR the search
         input must carry the known multi-ID Search and Resolve placeholder
       - the field must be the page's main search input
       - when a search-type selector is present, it must be set to Associate ID

     This is checked only when the user focuses/types in a field, so it adds no
     background polling and no continuous DOM work. */
  function acIsSearchResolvePage() {
    if (!isOutboundSite()) return false;

    var path = (location.pathname || '').toLowerCase();
    if (/search[^a-z0-9]*and[^a-z0-9]*resolve|search[^a-z0-9]*resolve/.test(path)) return true;

    try {
      var heads = document.querySelectorAll('h1,h2,h3,[role="heading"]');
      for (var i = 0; i < heads.length; i++) {
        var t = (heads[i].textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (t === 'search and resolve') return true;
      }
    } catch(e) {}

    return false;
  }

  function acSearchResolveModeIsAssociate(input) {
    var scope = null;
    try {
      scope = input.closest('form') ||
              input.closest('[class*="search"]') ||
              input.parentElement;
    } catch(e) {
      scope = input.parentElement;
    }

    /* Native select used by the current Search and Resolve page. */
    try {
      var selects = (scope || document).querySelectorAll('select');
      for (var i = 0; i < selects.length; i++) {
        var s = selects[i];
        var txt = '';
        try {
          txt = ((s.options && s.selectedIndex >= 0 && s.options[s.selectedIndex])
                   ? s.options[s.selectedIndex].textContent
                   : s.value) || '';
        } catch(e2) { txt = s.value || ''; }
        txt = txt.replace(/\s+/g, ' ').trim().toLowerCase();
        if (/associate\s*id|associate/.test(txt)) return true;
      }
    } catch(e3) {}

    /* Katal/custom select fallback. Keep the search local first. */
    try {
      var root = scope || document;
      var custom = root.querySelectorAll('kat-select,[role="combobox"],button,[aria-haspopup="listbox"]');
      for (var j = 0; j < custom.length; j++) {
        var ct = (custom[j].textContent || custom[j].getAttribute('value') || custom[j].getAttribute('aria-label') || '')
          .replace(/\s+/g, ' ').trim().toLowerCase();
        if (/^associate\s*id$|associate\s*id/.test(ct)) return true;
      }
    } catch(e4) {}

    /* If no selector can be read, only accept the exact known Search and
       Resolve search box when its own metadata explicitly references
       Associate ID. This keeps Search Historical and unrelated search fields
       excluded. */
    var own = [
      input.getAttribute('placeholder'),
      input.getAttribute('aria-label'),
      input.getAttribute('name'),
      input.getAttribute('id')
    ].filter(Boolean).join(' ').toLowerCase();

    return /associate\s*id/.test(own) &&
           (/procurement\s*list\s*id/.test(own) || /order\s*id/.test(own) || /status/.test(own));
  }

  function acIsSearchResolveAssociateField(el) {
    if (!el || el.tagName !== 'INPUT' || acIsOurs(el)) return false;
    if (!isOutboundSite()) return false;

    var type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type !== 'text' && type !== 'search' && type !== '') return false;
    if (el.disabled || el.readOnly) return false;

    var own = [
      el.getAttribute('placeholder'),
      el.getAttribute('aria-label'),
      el.getAttribute('name'),
      el.getAttribute('id')
    ].filter(Boolean).join(' ').toLowerCase();

    /* The screenshot/current page uses one broad search input whose
       placeholder mentions status, zone, order ID, procurement list ID and
       associate ID. That signature is strong enough even if the SPA URL
       itself is generic. */
    var knownSearchBox =
      /associate\s*id/.test(own) &&
      (/procurement\s*list\s*id/.test(own) || (/status/.test(own) && /zone/.test(own)));

    if (!knownSearchBox && !acIsSearchResolvePage()) return false;
    return acSearchResolveModeIsAssociate(el);
  }

  function acInAssignmentContainer(el) {
    var n = el, guard = 0;
    while (n && guard++ < 200) {
      if (n.nodeType === 1) {
        var tag = (n.tagName || '').toLowerCase();
        if (tag === 'kat-modal') {
          var tid = n.getAttribute ? (n.getAttribute('data-testid') || '') : '';
          return /assign/i.test(tid);        /* only the assign modal */
        }
        var role = n.getAttribute ? (n.getAttribute('role') || '') : '';
        var cls  = (typeof n.className === 'string') ? n.className : '';
        if (tag === 'dialog' || role === 'dialog' || role === 'alertdialog' ||
            /(^|\s|-)(modal|dialog)(\s|-|$)/i.test(cls)) {
          /* a dialog qualifies only if it is an assignment dialog */
          var txt = '';
          try { txt = (n.textContent || '').slice(0, 800); } catch(e) {}
          return /assign/i.test(txt);
        }
      }
      if (n.nodeType === 11 && n.host) { n = n.host; continue; }   /* shadow root */
      n = n.parentNode;
    }
    return false;                                /* not in a dialog at all */
  }

  function acIsAssociateField(el) {
    if (!el || el.tagName !== 'INPUT' || acIsOurs(el)) return false;

    /* The one page-level exception: Outbound -> Search and Resolve with
       Associate ID selected. All other page-level searches remain excluded. */
    if (acIsSearchResolveAssociateField(el)) return true;

    if (!acInAssignmentContainer(el)) return false;
    var type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type !== 'text' && type !== 'search' && type !== '') return false;
    if (el.disabled || el.readOnly) return false;
    var own = [el.getAttribute('placeholder'), el.getAttribute('name'), el.getAttribute('id'),
               el.getAttribute('aria-label'), el.getAttribute('ng-model'), el.getAttribute('formcontrolname')]
              .filter(Boolean).join(' ');
    var hay = (own + ' ' + acContextText(el)).toLowerCase();
    if (/associate|assoc\b|\blogin\b|user\s*id|userid|employee|\bassign/.test(hay)) return true;
    return false;
  }

  /* Rank matches: whole-word/prefix hits first, then anything containing
     the term, alphabetical inside each group. */
  function acSearch(term) {
    term = (term || '').toLowerCase().trim();
    if (term.length < AC_MIN_CHARS) return [];
    var all = loadAllNames(), pre = [], mid = [];
    for (var k in all) {
      var idx = k.indexOf(term);
      if (idx === 0) pre.push(all[k]);
      else if (idx > 0) mid.push(all[k]);
      if (pre.length + mid.length > 400) break;
    }
    /* v23.9.256 (L10): sort only as many rows as can be shown. Prefix
       matches come first, so when they already fill AC_MAX_ROWS the
       contains-matches are never sorted at all; otherwise only the
       remaining slots of `mid` are sorted. `total` is unchanged. No
       observer early-return (a modal opening via an attribute-only
       mutation could be missed). */
    function byName(a, b){ return a.toLowerCase().localeCompare(b.toLowerCase()); }
    pre.sort(byName);
    var shown = pre.slice(0, AC_MAX_ROWS);
    if (shown.length < AC_MAX_ROWS) shown = shown.concat(mid.sort(byName).slice(0, AC_MAX_ROWS - shown.length));
    return { rows: shown, total: pre.length + mid.length };
  }

  function acEsc(s) {
    return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function acHighlight(name, term) {
    var i = name.toLowerCase().indexOf(term.toLowerCase());
    if (i === -1 || !term) return acEsc(name);
    return acEsc(name.slice(0, i)) + '<mark>' + acEsc(name.slice(i, i + term.length)) +
           '</mark>' + acEsc(name.slice(i + term.length));
  }

  function acClose() {
    try { cbtStopBrandAcObserver(); } catch(eAcObs) {}
    if (_acDrop && _acDrop.parentNode) _acDrop.parentNode.removeChild(_acDrop);
    _acDrop = null; _acItems = []; _acIdx = -1;
  }

  function acPlace() {
    if (!_acDrop || !_acInput) return;
    /* The dropdown carries the UI zoom, and zoom multiplies the used value
       of left/top/width — so divide by it to land on the real viewport
       pixels of the field. Without this the list drifts off the input as
       soon as the size is changed. */
    var logicalWidth=_acDrop._cbtLogicalWidth || 320;
    var z=Math.max(.01,Math.min(cbtResponsivePopupScale()*ASSOCIATE_AUTOCOMPLETE_BASE_SCALE,Math.max(1,window.innerWidth-16)/logicalWidth));
    _acDrop.style.zoom=z;
    var r = _acInput.getBoundingClientRect();
    var w = Math.min(Math.max(r.width, logicalWidth * z), Math.max(1, window.innerWidth - 16));
    _acDrop.style.minWidth = '0';
    _acDrop.style.boxSizing = 'border-box';
    var left = Math.min(r.left, window.innerWidth - w - 8);
    _acDrop.style.width = (w / z) + 'px';
    _acDrop.style.left  = (Math.max(8, left) / z) + 'px';
    /* flip above the field when there is no room below */
    var below = window.innerHeight - r.bottom;
    if (below < 180 && r.top > below) {
      _acDrop.style.top = 'auto';
      _acDrop.style.bottom = ((window.innerHeight - r.top + 4) / z) + 'px';
      _acDrop.style.maxHeight = (Math.max(1, r.top - 12) / z) + 'px';
    } else {
      _acDrop.style.bottom = 'auto';
      _acDrop.style.top = ((r.bottom + 4) / z) + 'px';
      _acDrop.style.maxHeight = (Math.max(1, below - 12) / z) + 'px';
    }
  }

  var _acRenderTimer = null, _acRenderTerm = undefined;
  function acRender(term) {
    /* v23.9.243: acRender runs on every input event and on every change of
       the associate list — debounced 120 ms (trailing) so a burst of
       keystrokes renders once, with the LATEST term. The work itself is
       unchanged; only the timing is. */
    _acRenderTerm = term;
    if (_acRenderTimer) return;
    _acRenderTimer = setTimeout(function(){ _acRenderTimer = null; acRenderNow(_acRenderTerm); }, 120);
  }
  function acRenderNow(term) {
    if (!_acInput) return;
    var res = acSearch(term);
    var rows = res.rows || [], total = res.total || 0;
    if (!_acDrop) {
      _acDrop = document.createElement('div');
      _acDrop.id = 'cbt-ac-drop';
      document.body.appendChild(_acDrop);
      try { _acDrop.style.zoom = cbtResponsivePopupScale() * ASSOCIATE_AUTOCOMPLETE_BASE_SCALE; } catch(e) {}
      try { applyPopupTheme(); } catch(e) {}
      /* mousedown, not click: fires before the field loses focus */
      _acDrop.addEventListener('mousedown', function(e){
        var row = e.target.closest('.cbt-ac-item');
        if (!row) return;
        e.preventDefault(); e.stopPropagation();
        acPick(row.getAttribute('data-name'));
      });
    }
    _acItems = rows;
    _acIdx = rows.length ? 0 : -1;
    var html = '<div class="cbt-ac-hd">Associates</div>';
    if (!rows.length) {
      html += '<div class="cbt-ac-none">No matches found</div>';
    } else {
      html += rows.map(function(n, i){
        return '<div class="cbt-ac-item' + (i === 0 ? ' on' : '') + '" data-name="' + acEsc(n) + '">' +
                 '<span class="cbt-ac-nm">' + acHighlight(n, term) + '</span>' +
                 '<span class="cbt-ac-tag">login</span>' +
               '</div>';
      }).join('');
      if (total > rows.length) {
        html += '<div class="cbt-ac-foot">' + (total - rows.length) + ' more \u2014 keep typing to narrow</div>';
      }
    }
    _acDrop.innerHTML = html;
    /* v23.9.237: branding at the BOTTOM of the suggestions dropdown, after
       the rows (and the "N more" foot when present), so it never covers a
       suggestion row and never intercepts a row click. It is not a
       .cbt-ac-item, so the dropdown's mousedown handler ignores it and it
       can never be picked as an associate; its link opens the Engage page
       in a new tab. Re-appended on every render because the innerHTML
       rebuild above destroys it each keystroke. */
    try { _acDrop.appendChild(cbtBrandNode('cbt-brand cbt-brand-ac')); cbtBrandGuardLink(_acDrop); cbtStartBrandAcObserver(); } catch(eBrandAc) {}
    _acDrop._cbtLogicalWidth=Math.max(320,rows.reduce(function(width,row){ return Math.max(width,String(row).length*8+110); },0));
    acPlace();
  }

  function acMove(step) {
    if (!_acDrop || !_acItems.length) return;
    _acIdx = (_acIdx + step + _acItems.length) % _acItems.length;
    var nodes = _acDrop.querySelectorAll('.cbt-ac-item');
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.toggle('on', i === _acIdx);
    if (nodes[_acIdx] && nodes[_acIdx].scrollIntoView) nodes[_acIdx].scrollIntoView({ block: 'nearest' });
  }

  /* Write the chosen login into the site's own field.
     Uses the native value setter plus input/change events so frameworks
     (AngularJS on COMO, React on Outbound) register the change as if it
     had been typed. Nothing is submitted. */
  function acFire(el) {
    /* composed:true so the event escapes the shadow root and the app's own
       listeners (and any framework value tracker) actually see it */
    try { el.dispatchEvent(new Event('input',  { bubbles: true, composed: true })); } catch(e) {}
    try { el.dispatchEvent(new Event('change', { bubbles: true, composed: true })); } catch(e) {}
    try { el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, composed: true })); } catch(e) {}
  }

  function acSetValue(el, value, host) {
    try {
      var proto = (el instanceof HTMLTextAreaElement) ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(el, value); else el.value = value;
    } catch(e) { el.value = value; }
    acFire(el);
    /* Mirror onto the custom element itself: Katal components hold their own
       value property, and Confirm stays disabled until that one is set. */
    if (host && host !== el) {
      try { host.value = value; } catch(e) {}
      try { if (host.setAttribute) host.setAttribute('value', value); } catch(e) {}
      acFire(host);
    }
  }

  function acPick(name) {
    if (!name || !_acInput) return;
    var el = _acInput;
    acSetValue(el, name, _acHost); /* exact stored login — never derived */
    acClose();
    try { el.focus(); if (el.setSelectionRange) el.setSelectionRange(name.length, name.length); } catch(e) {}
  }

  /* ── wiring: delegated, so dialogs created later are covered ── */
  document.addEventListener('focusin', function(e){
    var el = acRealTarget(e);
    if (!acIsAssociateField(el)) return;
    acBind(el, null);
    _acInput = el;
    if ((el.value || '').trim().length >= AC_MIN_CHARS) acRender(el.value);
  }, true);

  document.addEventListener('input', function(e){
    var t = acRealTarget(e);

    /* Search and Resolve can change its search type while the text box remains
       focused. Bind lazily on the first keystroke once Associate ID is active. */
    if (t !== _acInput && acIsSearchResolveAssociateField(t)) {
      acBind(t, null);
      _acInput = t;
      _acHost = null;
    }

    if (t !== _acInput) return;
    var v = t.value || '';
    if (v.trim().length < AC_MIN_CHARS) { acClose(); return; }
    acRender(v);
  }, true);

  document.addEventListener('keydown', function(e){
    if (!_acDrop || acRealTarget(e) !== _acInput) return;
    /* v23.9.243: stopPropagation on arrows — the input's own keydown
       handler (acBind) also moves the highlight, and this capture-phase
       handler runs first, so one press used to move two rows. Stopping
       propagation here means exactly one move; if this guard ever fails
       (retargeted event), the input handler still moves once. */
    if (e.key === 'ArrowDown')      { e.preventDefault(); e.stopPropagation(); acMove(1); }
    else if (e.key === 'ArrowUp')   { e.preventDefault(); e.stopPropagation(); acMove(-1); }
    else if (e.key === 'Enter')     {
      if (_acIdx >= 0 && _acItems[_acIdx]) { e.preventDefault(); e.stopPropagation(); acPick(_acItems[_acIdx]); }
    }
    else if (e.key === 'Escape')    { e.preventDefault(); e.stopPropagation(); acClose(); }
    else if (e.key === 'Tab')       { acClose(); }
  }, true);

  document.addEventListener('mousedown', function(e){
    if (!_acDrop) return;
    var t = acRealTarget(e);
    if (_acDrop.contains(t) || _acDrop.contains(e.target) || t === _acInput) return;
    acClose();
  }, true);

  /* Bind directly to a native input living inside a shadow root. Delegated
     document listeners do reach it, but binding on the element itself is
     immune to any stopPropagation the component does internally. */
  /* True when the field sits inside a dialog, so page-level search boxes
     never get focus stolen on load — only fields in a popup do. */
  function acInModal(el) {
    var n = el, guard = 0;
    while (n && guard++ < 200) {
      if (n.nodeType === 1) {
        var tag = (n.tagName || '').toLowerCase();
        if (tag === 'kat-modal' || tag === 'dialog') return true;
        if (n.getAttribute) {
          var role = n.getAttribute('role');
          if (role === 'dialog' || role === 'alertdialog') return true;
        }
        var cls = (typeof n.className === 'string') ? n.className : '';
        if (/(^|\s|-)(modal|dialog|popup)(\s|-|$)/i.test(cls)) return true;
      }
      if (n.nodeType === 11 && n.host) { n = n.host; continue; }
      n = n.parentNode;
    }
    return false;
  }

  /* Put the caret in the field as soon as its popup appears, exactly once,
     so typing can start immediately. Waits for the input to actually be
     laid out, and backs off if focus is already in some other field. */
  /* document.activeElement only reports the outermost host when focus is
     inside a shadow root — descend to find what is really focused. */
  function acDeepActive() {
    var a = null;
    try { a = document.activeElement; } catch(e) { return null; }
    var guard = 0;
    while (a && a.shadowRoot && a.shadowRoot.activeElement && guard++ < 12) {
      a = a.shadowRoot.activeElement;
    }
    return a;
  }

  /* Focus the field once its popup is really on screen, then confirm it
     actually took — Katal builds the modal in stages and can move focus
     after our first attempt, which is why a single focus() call did not
     stick on the Outbound dialog. Retries only until it lands, and stops
     immediately if the user has clicked into something else. */
  function acAutoFocus(input) {
    if (!input || input._cbtAcFocused) return;
    input._cbtAcFocused = true;
    var tries = 0, MAX = 40;              /* ~4s of settling at most */
    var focusRoute = location.href;

    function userIsElsewhere() {
      var a = acDeepActive();
      return !!(a && a !== input && a !== document.body &&
                (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable));
    }

    function again(delay) {
      if (typeof requestAnimationFrame === 'function' && delay <= 16) requestAnimationFrame(attempt);
      else setTimeout(attempt, delay);
    }

    function attempt(){
      if (++tries > MAX || !input.isConnected || location.href !== focusRoute) return;
      var r;
      try { r = input.getBoundingClientRect(); } catch(e) { return; }
      if (!r || (!r.width && !r.height)) { again(100); return; }   /* not laid out yet */
      if (acDeepActive() === input) return;          /* focus landed: stop */
      if (userIsElsewhere()) return;                 /* user moved on: stop */
      /* focus the native input itself — focusing the custom element does
         nothing, which is why the attribute alone was unreliable */
      try { input.focus({ preventScroll: true }); } catch(e) { try { input.focus(); } catch(e2) {} }
      /* verify next frame, then again shortly after the modal animation */
      again(tries < 6 ? 16 : 120);
    }
    attempt();
  }

  function acBind(input, host) {
    if (!input || input._cbtAcBound) { if (host && input) input._cbtAcHost = host; return; }
    input._cbtAcBound = true;
    if (host) input._cbtAcHost = host;
    /* Only auto-focus a field that is actually on screen. A hidden modal's
       input would otherwise consume the single focus attempt at page load. */
    if (acInModal(input)) {
      var br;
      try { br = input.getBoundingClientRect(); } catch(e) { br = null; }
      if (br && (br.width || br.height)) acAutoFocus(input);
    }
    input.addEventListener('focus', function(){
      _acInput = input; _acHost = input._cbtAcHost || null;
      if ((input.value || '').trim().length >= AC_MIN_CHARS) acRender(input.value);
    });
    input.addEventListener('input', function(){
      _acInput = input; _acHost = input._cbtAcHost || null;
      var v = input.value || '';
      if (v.trim().length < AC_MIN_CHARS) { acClose(); return; }
      acRender(v);
    });
    input.addEventListener('keydown', function(e){
      if (!_acDrop || _acInput !== input) return;
      if (e.key === 'ArrowDown')    { e.preventDefault(); acMove(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); acMove(-1); }
      else if (e.key === 'Enter')   { if (_acIdx >= 0 && _acItems[_acIdx]) { e.preventDefault(); e.stopPropagation(); acPick(_acItems[_acIdx]); } }
      else if (e.key === 'Escape')  { e.preventDefault(); e.stopPropagation(); acClose(); }
      else if (e.key === 'Tab')     { acClose(); }
    });
  }

  /* ── Assignment modal watcher ──
     Fires once per opening. The modal, both shadow roots and the native
     input all appear at different moments, and the component moves focus
     while it finishes animating — so this waits for the real input to
     exist, focuses THAT (not the custom element), then verifies. */
  var _acModalSeen = null;

  /* "Open" means the modal is really on screen — not merely present in the
     DOM. Katal keeps the modal mounted and toggles visible, so matching it
     while hidden made the watcher mark the opening as handled at page load
     and skip the real one. That single fallback selector is what defeated
     every earlier focus attempt. */
  function acModalIsOpen(m) {
    if (!m) return false;
    var v = m.getAttribute && m.getAttribute('visible');
    if (v === 'false') return false;
    var r;
    try { r = m.getBoundingClientRect(); } catch(e) { return false; }
    return !!(r && (r.width || r.height));
  }

  function acAssignModalEl() {
    var all;
    try { all = document.querySelectorAll('kat-modal'); } catch(e) { return null; }
    var fallback = null;
    for (var i = 0; i < all.length; i++) {
      if (!acModalIsOpen(all[i])) continue;
      if (all[i].getAttribute('data-testid') === 'assign-modal') return all[i];
      /* v23.9.243: the fallback used to be ANY open kat-modal — an unrelated
         modal (settings, info, …) could become the "assign modal" and the
         suggestions would bind to the wrong field. Only an assign modal
         qualifies now. */
      var _tid = all[i].getAttribute('data-testid') || '';
      if (!fallback && /assign/i.test(_tid)) fallback = all[i];
    }
    return fallback;
  }

  /* Any other dialog holding an associate field (COMO's Manager Action). */
  function acGenericModalEl() {
    var sels = ['[role="dialog"]', '[role="alertdialog"]', 'dialog[open]', '.modal.in', '.modal'];
    for (var s = 0; s < sels.length; s++) {
      var nodes;
      try { nodes = document.querySelectorAll(sels[s]); } catch(e) { continue; }
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var r;
        try { r = n.getBoundingClientRect(); } catch(e) { continue; }
        if (!r.width && !r.height) continue;                 /* not visible */
        try {
          var ins = n.querySelectorAll('input');
          for (var k = 0; k < ins.length; k++) if (acIsAssociateField(ins[k])) return n;
        } catch(e) {}
      }
    }
    return null;
  }

  function acWatchAssignModal() {
    var modal = acAssignModalEl() || acGenericModalEl();
    if (!modal) { _acModalSeen = null; return; }   /* closed: arm for next time */
    if (_acModalSeen === modal) return;            /* this opening already handled */

    /* find the REAL native input; if the shadow roots are not built yet,
       bail out and let the next tick try again */
    var found = acFindKatInput(modal) || acFindKatInput();
    if (!found) {
      var deep = acDeepFindInput(modal, 0) || acDeepFindInput(document, 0);
      if (!deep) return;
      found = deep;
    }
    /* the input must be laid out before focusing is meaningful */
    var rr;
    try { rr = found.input.getBoundingClientRect(); } catch(e) { rr = null; }
    if (!rr || (!rr.width && !rr.height)) return;   /* still animating: try next tick */
    _acModalSeen = modal;
    acBind(found.input, found.host);
    found.input._cbtAcFocused = false;             /* allow one focus per opening */
    acAutoFocus(found.input);
  }

  /* The assign modal is created on demand and its shadow roots appear with
     it, so poll for the field rather than assuming it exists at load. */
  var _cbtAcLastScan = 0;
  /* v23.9.253: last DOM mutation seen by the autocomplete observer (F11). */
  var _cbtAcLastMutation = 0;
  function acScanForFields() {
    _cbtAcLastScan = Date.now();
    try { acWatchAssignModal(); } catch(e) {}
    var found = acFindKatInput();
    if (found) { acBind(found.input, found.host); return; }
    /* light-DOM assignment fields (COMO's Manager Action dialog) */
    try {
      var plain = document.querySelectorAll('input');
      for (var i = 0; i < plain.length; i++) {
        if (!plain[i]._cbtAcBound && acIsAssociateField(plain[i])) acBind(plain[i], null);
      }
    } catch(e) {}
    /* fall back to a deep sweep only while a modal is actually open */
    if (acAssignModalEl() || acGenericModalEl()) {
      var scope = acAssignModalEl() || acGenericModalEl();
      var deep = scope && acDeepFindInput(scope, 0);
      if (deep) acBind(deep.input, deep.host);
    }
  }

  /* Keep the portal glued to the field: the modal body scrolls, and scroll
     events inside a shadow root do not reach document listeners. Also
     closes the dropdown the moment the field goes away with the modal. */
  function acTick() {
    if (!_acDrop) return;
    if (!_acInput || !_acInput.isConnected) { acClose(); return; }
    var r = _acInput.getBoundingClientRect();
    if (!r.width && !r.height) { acClose(); return; }   /* modal closed / field hidden */
    var sig = Math.round(r.left) + ':' + Math.round(r.top) + ':' + Math.round(r.width);
    if (sig !== _acRect) { _acRect = sig; acPlace(); }
  }

  var _cbtUiResizeFrame = null;
  function cbtScheduleUiScale(){
    if (_cbtUiResizeFrame !== null) return;
    _cbtUiResizeFrame = requestAnimationFrame(function(){
      _cbtUiResizeFrame = null;
      try { applyUiScale(); } catch(e) {}
    });
  }
  window.addEventListener('resize',cbtScheduleUiScale);
  var _cbtAcPlaceFrame = null;
  /* v23.9.256 (L13): scroll fires far more often than frames — coalesce
     acPlace() through the same rAF pattern as cbtScheduleUiScale. */
  function cbtScheduleAcPlace(){
    if (_cbtAcPlaceFrame !== null) return;
    var raf = (typeof requestAnimationFrame === 'function') ? requestAnimationFrame : function(cb){ return setTimeout(cb, 16); };
    _cbtAcPlaceFrame = raf(function(){ _cbtAcPlaceFrame = null; try { if (_acDrop) acPlace(); } catch(e) {} });
  }
  window.addEventListener('scroll', function(){ if (_acDrop) cbtScheduleAcPlace(); }, true);
  var _acObserver = null;

  function acWatchRelevant() {
    if (!cbtApplicationReady()) return false;
    if (isOutboundSite() || isTaskDetailPage()) return true;
    return !!(acAssignModalEl() || acGenericModalEl());
  }

  function startAutocompleteWatch() {
    if (_acObserver || _acWatch) return;

    try {
      var acMutationRun = coalesced(function(){
        if (!acWatchRelevant() && !_acDrop) return;
        acScanForFields();
      }, 140);

      _acObserver = new MutationObserver(function(mutations){
        /* v23.9.253: stamp every firing, even while hidden, so a modal
           opened while the tab was away is not missed by the 1s watch
           below — the interval skips re-scanning only when no mutation
           has fired since the last scan. */
        _cbtAcLastMutation = Date.now();
        if (document.hidden) return;
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].type==='attributes' && !_acDrop) continue;
          if (!cbtMutationIsOnlyOwnUi(mutations[i])) {
            acMutationRun();
            return;
          }
        }
      });
      _acObserver.observe(document.documentElement, {
        childList: true, subtree: true,
        attributes: true, attributeFilter: ['visible', 'aria-hidden', 'open']
      });
    } catch(e) {}

    _acWatch = setInterval(function(){
      try {
        if (_acDrop) acTick();
        /* v23.9.253: the 1s watch used to re-scan every input on the page
           every 2s even when a field was already bound and nothing had
           changed. Skip the scan when a field is bound AND no mutation
           has fired since the last scan — the observer above still fires
           acScanForFields on any DOM change. */
        if (!(_acInput && _acInput.isConnected && _cbtAcLastMutation < _cbtAcLastScan) &&
            !document.hidden && acWatchRelevant() && Date.now() - _cbtAcLastScan >= 2000) acScanForFields();
      } catch(e2) {}
    }, 1000);  /* v23.9.223: was 450ms / 900ms — the observer still fires immediately on modal changes */

    try { if (acWatchRelevant()) acScanForFields(); } catch(e3) {}
  }

  var _cbtStartupDone = false;

  function cbtResetTodayWeeklyV2() {
    var RESET_KEY = 'cbt_today_weekly_reset_v23948';
    try {
      if (gmGet(RESET_KEY, null) || localStorage.getItem(RESET_KEY)) return;
    } catch(e0) {}

    var today = todayStr();
    var week = currentWeekStartStr();
    var empty = '{}';

    /* Reset TODAY on this computer. */
    try { gmSet(STORAGE_KEY, empty); } catch(e1) {}
    try { gmSet(DATE_KEY, today); } catch(e2) {}
    try { localStorage.setItem(STORAGE_KEY, empty); } catch(e3) {}
    try { localStorage.setItem(DATE_KEY, today); } catch(e4) {}

    /* Reset TODAY remote-display cache. */
    try { gmSet(REMOTE_HISTORY_KEY, empty); } catch(e5) {}
    try { gmSet(REMOTE_HISTORY_DATE_KEY, today); } catch(e6) {}
    try { localStorage.setItem(REMOTE_HISTORY_KEY, empty); } catch(e7) {}
    try { localStorage.setItem(REMOTE_HISTORY_DATE_KEY, today); } catch(e8) {}

    /* Reset WEEKLY on this computer, including the legacy fallback key so it
       cannot be re-imported by loadWeekly(). */
    try { gmSet(OWN_WEEKLY_KEY, empty); } catch(e9) {}
    try { gmSet(WEEKLY_KEY, empty); } catch(e10) {}
    try { gmSet(WEEKLY_PERIOD_KEY, week); } catch(e11) {}
    try { localStorage.setItem(OWN_WEEKLY_KEY, empty); } catch(e12) {}
    try { localStorage.setItem(WEEKLY_KEY, empty); } catch(e13) {}
    try { localStorage.setItem(WEEKLY_PERIOD_KEY, week); } catch(e14) {}

    /* Reset WEEKLY remote-display cache. */
    try { gmSet(REMOTE_WEEKLY_KEY, empty); } catch(e15) {}
    try { gmSet(REMOTE_WEEKLY_PERIOD_KEY, week); } catch(e16) {}
    try { localStorage.setItem(REMOTE_WEEKLY_KEY, empty); } catch(e17) {}
    try { localStorage.setItem(REMOTE_WEEKLY_PERIOD_KEY, week); } catch(e18) {}

    _dispHistCache = null;
    _dispWeekCache = null;

    try { if (typeof cbtBumpHistoryDataVersion === 'function') cbtBumpHistoryDataVersion(); } catch(eMig) {}
    gmSet(RESET_KEY, '1');
    try { localStorage.setItem(RESET_KEY, '1'); } catch(e19) {}
  }

  function cbtTrustedRateMigration() {
    var KEY = 'cbt_trusted_rate_migration_v23940';
    try {
      if (gmGet(KEY, null) || localStorage.getItem(KEY)) return;
    } catch(e0) {}

    /* Re-save local Today through the new sanitizer. */
    try {
      var h = null;
      /* v23.9.253: parse the GM value and the localStorage value in
         separate try/catch blocks — a corrupt GM blob used to abort the
         localStorage fallback (same try), silently skipping the
         migration for the session. */
      try { var gh = gmGet(STORAGE_KEY, null); if (gh) h = typeof gh === 'string' ? JSON.parse(gh) : gh; } catch(eMigGH) { h = null; }
      if (!h) { try { h = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch(eMigLH) { h = null; } }
      if (h && typeof h === 'object') {
        var cleanH = sanitizeHistory(h);
        var hJson = JSON.stringify(cleanH);
        gmSet(STORAGE_KEY, hJson);
        localStorage.setItem(STORAGE_KEY, hJson);
      }
    } catch(e1) {}

    /* Re-save local Weekly through the new sanitizer. */
    try {
      var wk = null;
      /* v23.9.253: same separate-parse fix as the Today branch above. */
      try { var gw = gmGet(OWN_WEEKLY_KEY, null); if (gw) wk = typeof gw === 'string' ? JSON.parse(gw) : gw; } catch(eMigGW) { wk = null; }
      if (!wk) { try { wk = JSON.parse(localStorage.getItem(OWN_WEEKLY_KEY) || '{}'); } catch(eMigLW) { wk = null; } }
      if (wk && typeof wk === 'object') {
        var cleanW = sanitizeWeekly(wk);
        var wJson = JSON.stringify(cleanW);
        gmSet(OWN_WEEKLY_KEY, wJson);
        localStorage.setItem(OWN_WEEKLY_KEY, wJson);
      }
    } catch(e2) {}

    /* Legacy Fastest cleanup is retained only for backward compatibility.
       v23.9.84 reads the clean v2 Fastest namespace instead. */
    try {
      var peaks = hofLoadPeaks(), cleanP = {};
      for (var pk in peaks) {
        if (Number(peaks[pk] && peaks[pk].rate) > 0 &&
            Number(peaks[pk].rate) <= CBT_MAX_VALID_RATE) cleanP[pk] = peaks[pk];
      }
      hofSavePeaks(cleanP);

      var latest = hofLoadLatest(), cleanL = {};
      for (var lk in latest) {
        if (Number(latest[lk] && latest[lk].rate) > 0 &&
            Number(latest[lk].rate) <= CBT_MAX_VALID_RATE) cleanL[lk] = latest[lk];
      }
      hofSaveLatest(cleanL);
    } catch(e3) {}
    try { if (typeof cbtBumpHistoryDataVersion === 'function') cbtBumpHistoryDataVersion(); } catch(eMig2) {}

    _dispHistCache = null;
    _dispWeekCache = null;

    gmSet(KEY, '1');
    try { localStorage.setItem(KEY, '1'); } catch(e4) {}
  }

  function runLegacyDataMigration() {
    /* v23.9.84 intentionally starts Today + Weekly clean. Do not import any
       pre-reset local history into the new shared generation. */
    if (gmGet('cbt_today_weekly_reset_v23948', null)) return;

    /* One-time migration kept exactly for compatibility with older installs. */
    var CLEAN_KEY = 'cbt_cleaned_v21_9';
    if (gmGet(CLEAN_KEY, null)) return;

    try {
      var oldWeekly = null;
      try {
        var gv = gmGet(WEEKLY_KEY, null);
        if (gv) oldWeekly = (typeof gv === 'string') ? JSON.parse(gv) : gv;
      } catch(e) {}
      if (!oldWeekly) {
        try { oldWeekly = JSON.parse(localStorage.getItem(WEEKLY_KEY) || '{}'); } catch(e2) {}
      }
      if (oldWeekly && Object.keys(oldWeekly).length > 0) {
        var cleanedOld = sanitizeWeekly(oldWeekly);
        if (Object.keys(cleanedOld).length > 0) {
          var json = JSON.stringify(cleanedOld);
          gmSet(OWN_WEEKLY_KEY, json);
          gmSet(WEEKLY_PERIOD_KEY, currentWeekStartStr());
          try {
            localStorage.setItem(OWN_WEEKLY_KEY, json);
            localStorage.setItem(WEEKLY_PERIOD_KEY, currentWeekStartStr());
          } catch(e3) {}
        }
      }
    } catch(e4) {}

    try {
      var oldHistory = null;
      try {
        var ghv = gmGet(STORAGE_KEY, null);
        if (ghv) oldHistory = (typeof ghv === 'string') ? JSON.parse(ghv) : ghv;
      } catch(e5) {}
      if (!oldHistory) {
        try { oldHistory = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch(e6) {}
      }
      if (oldHistory && Object.keys(oldHistory).length > 0) {
        var cleanedHist = sanitizeHistory(oldHistory);
        if (Object.keys(cleanedHist).length > 0) {
          var hjson = JSON.stringify(cleanedHist);
          gmSet(STORAGE_KEY, hjson);
          try { localStorage.setItem(STORAGE_KEY, hjson); } catch(e7) {}
        }
      }
    } catch(e8) {}

    saveRemoteHistory({}, todayStr());
    saveRemoteWeekly({});
    gmSet(CLEAN_KEY, '1');
  }

  /* v23.9.224: return-to-dashboard handler, registered early (in
     startCoreFeatures) so a tab-switch / back-forward return refreshes the
     panel even if startBackgroundFeatures has not run yet — that runs only
     after the page settles, up to ~8s in. Guarded against double
     registration; the polling it triggers still goes through the
     cbtNativeSessionRecent auth guard, which is not bypassed. */
  var _cbtReturnHandlerRegistered = false;
  function cbtOnReturnToDashboard() {
    /* v23.9.252: the copy is REMOVED — nothing is shown while the tab is
       hidden any more. The panel stays mounted on a browser-tab switch
       (v235), and the synchronous unpark covers the return from a
       task/Packages, so there is nothing left to cover. */
    if (document.hidden) return;
    /* v23.9.263: heal a sorter attachment lost while hidden
       (container replaced) so the list is earliest-first the
       moment the user looks at it. No-op if already attached
       to the current container. */
    try { ensureSortAttachment(); } catch(e9s) {}
    /* v23.9.264: force one synchronous sort on return.
       Mutations that landed while the tab was hidden
       only queued the rAF-coalesced sort, and rAF does
       not run in a hidden tab — without this the first
       visible frame could still show the pre-change
       order. One sort of the already-attached list,
       before first paint; a no-op cost when nothing
       changed. Covers tab-switch return and BFCache
       pageshow. */
    try { if (_attached && _attached.isConnected) sortNow(_attached); } catch(e9s2) {}
    try { panelHealthCheck(); taskPanelHealthCheck(); requestLiveRender(); pollActiveTasks(); } catch(e9p) {}
    /* v23.9.250: heal Time Left synchronously on return to the tab.
       Mutations that arrived while hidden used to be discarded by
       timerWatcher, so rows COMO re-rendered on another virtual
       desktop came back without a number until the next 10s scan.
       This runs before the first paint of the newly visible page, so
       the number is back the moment the user looks at the dashboard. */
    /* v23.9.256 (L2): injectAllTimers() only — it creates the cells, so
       the numbers are back the moment the user looks. tickTimers() runs
       on its next 1s tick (the setInterval in the startup block), not
       synchronously here before first paint. */
    try { if (isDashboardView()) { injectAllTimers(); } } catch(e9t) {}
    /* v23.9.253: the full-body P1H scan below is REMOVED — the visible
       scan scheduled on the same line re-scans the visible cards anyway,
       so this was a second full job-card walk on every return,
       synchronously before first paint. Timer healing stays synchronous
       (the countdowns are user-visible, v250). */
    try { p1hScheduleVisibleScan(); } catch(e9h) {}
  }
  function cbtRegisterReturnHandler() {
    if (_cbtReturnHandlerRegistered) return;
    _cbtReturnHandlerRegistered = true;
    document.addEventListener('visibilitychange', cbtOnReturnToDashboard);
    /* v23.9.235: NO collapse on a browser-tab switch. v23.9.234 registered a
       second visibilitychange listener that collapsed the panel whenever
       the page became hidden — that was wrong. Switching
       to a different browser tab (or opening a new tab) must leave the panel
       exactly as it was: open stays open, closed stays closed. Only
       navigating away from /dash inside this same tab collapses it (see
       onRoute in installRouteHealth). cbtOnReturnToDashboard above returns
       early while hidden, so a return only refreshes the panel, never
       collapses or re-opens it. */
    window.addEventListener('pageshow', cbtOnReturnToDashboard);
  }

  function installRouteHealth() {
    var lastHandledRoute = null, highlightRetry = null, routeUiTimer = null;
    /* React immediately to real SPA route changes. Polling below is only a
       slower safety net for unusual route transitions the History patch misses. */
    function onRoute(e) {
      var route = location.pathname + location.search + location.hash;
      /* v23.9.243: a Back/Forward restore fires pageshow with
         event.persisted and the SAME route — the old early return left
         the expanded panel and stale state exactly as they were. Force a
         re-handle, and collapse on return to /dash: the user's rule is
         "click on a task and I go back, the dashboard should be closed".
         Switching browser tabs is unaffected (that fires visibilitychange,
         not a persisted pageshow). */
      if (e && e.persisted) {
        lastHandledRoute = null;
        if (isDashboardView()) { try { cbtCollapsePanelLikeReload(); } catch(eCol) {} }
      }
      if (route === lastHandledRoute) return;
      lastHandledRoute = route;
      /* v23.9.256 (R5): the route is marked handled above and stays marked
         even if the body below throws — a half-handled route must not
         re-run, and a throw must not leave the dashboard unmounted. */
      try {
      cbtCancelUiDrags();
      if (_qrSelectionTimer) { clearTimeout(_qrSelectionTimer); _qrSelectionTimer = 0; }
      if (routeUiTimer !== null) { clearTimeout(routeUiTimer); routeUiTimer = null; }
      if (highlightRetry !== null) { clearTimeout(highlightRetry); highlightRetry = null; }
      var nextStore = (location.pathname.match(/\/store\/([^/]+)/i) || [])[1] || '';
      if (nextStore !== STORE_ID) {
        STORE_ID = nextStore;
        /* v23.9.225: bump the history data version on a store change so the
           verified-report and profile caches (both keyed on it, and the
           profile key now also on STORE_ID) cannot serve the old store's
           totals. Clear the old store's live-attempt and stats state. */
        try { if (typeof cbtBumpHistoryDataVersion === 'function') cbtBumpHistoryDataVersion(); } catch(eStoreVer) {}
        try { _cbtCurrentAttempts.clear(); } catch(eStoreAtt) {}
        try { _cbtStatsCurrent = null; } catch(eStoreStats) {}
        taskCache.clear();
        _p1hCache.clear(); _p1hRefToId.clear(); _p1hIdToRef.clear();
        _p1hVisibleCards.clear(); _p1hLiveSignatures.clear();
        _p1hQueue.length = 0; _p1hQueued.clear(); _p1hInFlight.clear();
        if (_p1hPumpTimer !== null) { clearTimeout(_p1hPumpTimer); _p1hPumpTimer = null; }
        _p1hStartupReadyAt = Date.now() + P1H_STARTUP_DELAY_MS;
        try { sessionStorage.removeItem(P1H_SESSION_KEY); } catch(eP1hStore) {}
        _cbtTaskSequences.clear(); _cbtSnapshotRefs.clear(); _cbtLastSnapshotSequence = 0;
        _cbtLiveSnapshotReady = false;
        _cbtLiveStartByRef = Object.create(null);
        _cbtMissingPollsByRef = Object.create(null);
        _cbtObservedProgressByRef = Object.create(null);
        _afaJobIndex = Object.create(null);
        _afaJobInfo = Object.create(null);
        _storeTimezoneCache = null;
        cbtScopeReportStorage();
        _histPulled=false;_weeklyPulled=false;
        _histPushQueued=false;_weeklyPushQueued=false;
        cbtScheduleReportRefresh();
      }
      if (!isDashboardView()) { try { cbtCollapsePanelLikeReload(); } catch(eC) {} detachMainPanel(); }
      _fastMountUntil = Date.now() + 15000;
      cbtSchedulePackageFit();
      try { ensureSortAttachment(); } catch(e0) {}
      if (isDashboardView()) {
        cbtQuickDashboardMount();
        /* Angular may insert the mount anchor after history changes. Use one
           bounded retry chain, cancelled by a newer route, not a new observer.
           v23.9.224: 2.5s -> 10s — a slow dashboard load could outlast the
           old chain, leaving the panel unmounted until the 5s health check. */
        var returnRoute = route, returnStarted = Date.now();
        (function retryDashboardMount(){
          if (lastHandledRoute !== returnRoute || !isDashboardView()) return;
          var currentPanel = document.getElementById('cbt-panel');
          /* v23.9.251: a parked panel is connected but NOT mounted — keep
             retrying until it is unparked, instead of returning early. */
          if (currentPanel && currentPanel.isConnected && !currentPanel._cbtParked) return;
          cbtQuickDashboardMount();
          if (Date.now() - returnStarted < 10000) setTimeout(retryDashboardMount, 100);
        })();
      }
      else panelHealthCheck();
      // Only mount the search UI for the final route in a rapid navigation
      // burst, after the native history callback has returned.
      routeUiTimer = setTimeout(function(){
        routeUiTimer = null;
        if (location.pathname + location.search + location.hash === route) taskPanelHealthCheck();
      },0);
      if (isDashboardView()) {
        /* v23.9.256 (L2): the synchronous full-body scan is gone — the
           scheduled visible scan on the next line already covers it. */
        try { p1hScheduleVisibleScan(); } catch(eP1hRoute) {}
        highlightRetry = setTimeout(function(){
          highlightRetry = null;
          if (isDashboardView()) { try { p1hScheduleVisibleScan(); } catch(eP1hRoute2) {} }
        }, 450);
      }
      } catch (eRoute) {}
    }

    var _push = history.pushState, _repl = history.replaceState;
    history.pushState = function () {
      var r = _push.apply(this, arguments);
      try { onRoute(); } catch(e) {}
      return r;
    };
    history.replaceState = function () {
      var r = _repl.apply(this, arguments);
      try { onRoute(); } catch(e) {}
      return r;
    };

    window.addEventListener('popstate', onRoute);
    window.addEventListener('hashchange', onRoute);
    // Back/Forward cache restores can happen without another DOMContentLoaded.
    window.addEventListener('pageshow', onRoute);

    var lastPath = location.pathname + location.hash;
    setInterval(function () {
      var now = location.pathname + location.hash;
      if (now !== lastPath) {
        lastPath = now;
        onRoute();
      }
    }, 1000);  /* v23.9.223: was 500 — pushState/replaceState/popstate already notify immediately */

    setInterval(function () {
      if (document.hidden) return;
      if (boardIsMisplaced()) detachMainPanel();
    }, 5000);  /* v23.9.223: was 1000 */
  }

  function startCoreFeatures() {
    /* Style + visible UI mount happen together AFTER COMO has had a chance to
       paint its own page, so there is no unstyled flash and less competition
       with Angular's initial render. */
    /* Count the P-1-H background-request grace period from the moment the
       dashboard features actually start, not from early userscript parsing.
       Slow COMO startups therefore still receive the full quiet window. */
    _p1hStartupReadyAt = Math.max(_p1hStartupReadyAt,
      Date.now() + P1H_STARTUP_DELAY_MS);
    try {
      if (!style.isConnected) document.head.appendChild(style);
    } catch(e) {}

    try {
      _uiScale = loadUiScale();
      _uiScaleLoaded = true;
    } catch(e2) {
      _uiScale = UI_SCALE_DEFAULT;
    }

    setInterval(panelHealthCheck, PANEL_HEALTH_MS);
    setInterval(taskPanelHealthCheck, PANEL_HEALTH_MS);

    _fastMountUntil = Date.now() + 30000;  /* v23.9.223: was 60000 */
    var _fastMountTimer = setInterval(function(){
      if (Date.now() > _fastMountUntil) { clearInterval(_fastMountTimer); return; } /* v23.9.243: the 1s fast-mount scan only exists for the first seconds after load — clear it instead of letting it run (and return) forever. */
      if (document.hidden) return;

      /* Once the correct UI for the current page is mounted, the normal
         observers/2s health check are enough. Avoid duplicate 500ms scans. */
      if (isDashboardView()) {
        var mp = document.getElementById('cbt-panel');
        if (mp && mp.isConnected && !mp._cbtParked) return;
      } else if (shouldShowSearchPanel()) {
        var tp = document.getElementById('cbt-tp');
        if (tp && tp.isConnected) return;
      }

      try { panelHealthCheck(); taskPanelHealthCheck(); } catch(e3) {}
    }, 1000);  /* v23.9.223: was 500 */

    window.addEventListener('load', function(){
      try { panelHealthCheck(); taskPanelHealthCheck(); } catch(e4) {}
    });

    try {
      panelWatcher.observe(document.documentElement, { childList: true, subtree: true });
    } catch(e5) {}

    try { ensureSortAttachment(); } catch(e6) {}
    try { if (isDashboardView()) injectPanel(); } catch(e7) {}
    try { injectTaskPanel(); } catch(e8) {}
    installRouteHealth();
    try { cbtRegisterReturnHandler(); } catch(eR) {}  /* v23.9.224: early return handler */

    /* Start associate-field autocomplete only after the main page has painted. */
    try { startAutocompleteWatch(); } catch(e9) {}

    /* Store-midnight Today reset is one scheduled timer, not a polling loop. */
    try { cbtStartTodayBoundaryClock(); } catch(e10) {}

    if (isComoSite()) {
      /* v23.9.250: the 1s tick and the 10s safety scan are registered
         FIRST, each in its own try/catch, before the initial
         injectAllTimers() runs. In v249 all of this sat inside one
         try/catch after injectAllTimers() — if that first pass ever
         threw, the tick and the scan were never created at all and
         Time Left froze/disappeared for the whole session. */
      /* Visible Time Left values still tick every second. The expensive
         whole-page safety scan is only every 10s; mutations are handled
         immediately and locally by timerWatcher above. The tick is NOT
         gated on collapse (v23.9.250): Time Left lives in COMO's own
         task rows, not in the panel, and the v23.9.227 gate froze every
         number on the user's normal collapsed dashboard. */
      try { setInterval(function(){ try { tickTimers(); } catch(e10) {} }, 1000); } catch (eTickReg) {}
      try {
        setInterval(function(){
          if (document.hidden || !isDashboardView()) return;
          /* v23.9.249: injectAllTimers() runs even while the panel is
             collapsed — Time Left lives in COMO's own task rows, not in
             the panel, so the rows are visible either way, and this 10s
             pass is the heal that re-creates a Time Left cell whose
             Batch Target data arrived late. Gating it on collapse (the
             v23.9.227 rule) left a cell deleted by a racing flush gone
             for good on the user's normal collapsed dashboard. The
             stale-cycle auto-complete scheduling keeps the collapsed
             guard — that one IS panel/run work. */
          try { injectAllTimers(); } catch(e11) {}
          /* v23.9.263: same heal for the task sorter — if Angular
             replaced the job-cards container, re-attach (and
             re-sort earliest-first) here. Existing 10s tick,
             no new interval; a no-op while the container is
             unchanged, so steady-state re-sorts do not grow. */
          try { ensureSortAttachment(); } catch(e11s) {}
          /* v23.9.257: the v23.9.227 collapsed gate for stale-cycle
             scheduling is removed — the mutation-flush path already
             schedules the same work while collapsed (the user's normal
             state), and the 30 s scan throttle bounds the cost. */
          try { afaScheduleStaleCycleAutoComplete(700); } catch(e11b) {}
        }, 10000);  /* v23.9.223: was 5000 — timerWatcher + 1s tick cover changes in between */
      } catch (eScanReg) {}
      /* v23.9.250: timerWatcher also watches characterData — Angular
         updates Batch Target text in place (text-node edits), and
         those never queued a re-injection before. panelWatcher keeps
         childList-only (see COMO_lag_fixes_tests). */
      try { timerWatcher.observe(document.documentElement, { childList: true, subtree: true, characterData: true }); } catch (eObs) {}
      try { injectAllTimers(); } catch (eInit) {}
      try { afaScheduleStaleCycleAutoComplete(1400); } catch (eAfa) {}

      /* Authoritative Live data + stats keep the same refresh cadence. */
      pollActiveTasks();
      fetchAndUpdate();
      setInterval(pollActiveTasks, POLL_MS);
      setInterval(tickLive, TICK_MS);
      setInterval(fetchAndUpdate, 10000);  /* v23.9.223: was 5000 */
    }
  }

  function cbtRunStartupJobs(jobs) {
    var index = 0;
    function next() {
      if (index >= jobs.length) return;
      cbtIdle(function(){
        try { jobs[index++](); } catch(e) {}
        if (index < jobs.length) setTimeout(next, 180);
      }, 700);
    }
    next();
  }

  /* v23.9.257: the associate PROFILE VIEW is removed (user request) — no
     profile overlay opens on any name click, anywhere. What stays, and why:
     cbtProfileSummary / cbtProfileLiveRate below are pure data functions
     (per-associate totals from recorded slices / live rows); they render
     nothing and open no UI, and they are the only probe the tests have for
     archived-aggregate folding into display totals (v243 D1, v253 C17).
     cbtArchivePastProfileDays / cbtAggregateProfileRow are data recording
     (weekly archive), not the profile view, and are untouched.
     cbtProfileChanged is kept as a no-op so the saveHistory / saveWeekly /
     saveRemoteHistory / saveRemoteWeekly, cbtScheduleReportRefresh and
     storage-handler call sites keep working unchanged. */
  function cbtProfileChanged() {}
  function cbtProfileSummary(slices, assoc, timezone, weekly, expandedHour) {
    if(weekly==null)weekly=Object.keys(slices).some(function(day){return day!==todayStr();});
    var report=cbtVerifiedReports(slices,weekly);
    var total={}, days=Object.keys(report.days), key=cbtAssociateKey(assoc), legacyCarts=0,legacyPkgs=0;
    Object.keys(slices).forEach(function(day){
      if(weekly?!cbtIsDateInCurrentWeek(day):day!==todayStr())return;
      Object.keys(slices[day] || {}).forEach(function(name){
        var row=slices[day][name];
        /* v23.9.243: rows marked _cbtArchivedAggregate are counted in the
           tracked totals below (their legacy IS the verified archived
           total) — do not also list them as unverified. */
        if(row && !row._cbtArchivedAggregate && cbtAssociateKey(row.assoc || name)===key){
          var old=cbtPerformanceLegacy(row);legacyCarts+=old.runs;legacyPkgs+=old.totalPkgs;
        }
      });
    });
    days.forEach(function(day){
      var records=report.days[day];
      Object.keys(records).forEach(function(k){
        var row=records[k];
        if (cbtAssociateKey(row.assoc || k)===key) total=cbtMergePerformance(total,row,false);
      });
    });
    var hours={}, trackedPkgs=0, trackedCarts=0, trackedSec=0, latestAt=0, latestRate=null, fast=0, lastId=null, shortCarts=0, lastRev=0;
    /* v23.9.224: reuse one formatter per kind (cbtFormatter caches by
       kind) instead of constructing a new Intl.DateTimeFormat for every
       event — construction was the expensive part. The hour bucket is
       still derived from the same formatToParts values as before, so
       hour labels are unchanged. */
    var fmtParts=cbtFormatter('profile-parts',timezone,{minute:'2-digit',second:'2-digit'});
    var hourFmt=cbtFormatter('profile-hour',timezone,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
    Object.keys(total._cbtEvents || {}).forEach(function(id){
      var e=total._cbtEvents[id], at=Number(e.at), pkgs=Number(e.pkgs), sec=Number(e.sec);
      if (!isFinite(at) || at<=0 || !isFinite(pkgs) || !(pkgs>0) || !isFinite(sec) || sec<5) return;
      var rate=pkgs/(sec/60); if (!isFinite(rate) || rate>CBT_MAX_VALID_RATE) return;
      if (sec<30) shortCarts++;
      var day=cbtStoreDateKey(at,timezone);
      if (days.indexOf(day)===-1) return;
      var parts=fmtParts.formatToParts(new Date(at)), minute=0, second=0;
      parts.forEach(function(p){if(p.type==='minute') minute=Number(p.value);if(p.type==='second') second=Number(p.value);});
      var start=at-minute*60000-second*1000-(at%1000);
      var bucket=hours[start] || (hours[start]={at:start,label:hourFmt.format(new Date(start)),carts:0,pkgs:0,sec:0,details:[]});
      bucket.carts++;bucket.pkgs+=pkgs;bucket.sec+=sec;
      var ref=e.cartRef;
      if(!ref){try{ref=decodeURIComponent(id).split('|')[1];}catch(ignore){}}
      /* v23.9.232: lazy details — only the expanded hour gets
         per-cart detail rows built. Hour aggregates
         (carts/pkgs/sec/rate) are still computed for every
         hour, so totals/average/fastest/latest are
         unchanged; building + hashing detail objects for
         hours nobody opens was pure waste on profiles with
         hundreds of carts. */
      if (expandedHour != null && String(start) === String(expandedHour)) bucket.details.push({ref:ref || 'Cart ID unavailable',start:Number(e.startAt) || at-sec*1000,end:at,pkgs:pkgs,sec:sec,rate:rate});
      trackedSec+=sec;
      /* v23.9.225 (audit E3): a latest-cart tie at the same `at` used to be
         first-in-iteration wins, contradicting the merged `lastRate`. Prefer
         the higher revision on a tie. */
      var _rev=Number(e.revision)||0;
      if(at>latestAt||(at===latestAt&&_rev>lastRev)){latestAt=at;latestRate=rate;lastId=id;lastRev=_rev;}
      trackedPkgs+=pkgs;trackedCarts++;fast=Math.max(fast,rate);
    });
    /* v23.9.243: the merged `total` already holds the FULL totals —
       legacy scalars (archived days, capped carts) plus live events —
       because cbtMergePerformance adds the legacy base under the events.
       The event-only loop above can only see live carts, so before this
       fix every past day's profile showed 0 carts with the verified
       totals mislabelled "unverified". Fold the merged scalars in
       (never below the tracked counts). Hour buckets stay event-only:
       archived days have totals but no per-cart hour detail. */
    var _foldRuns=Math.max(trackedCarts,Number(total.runs)||0);
    var _foldPkgs=Math.max(trackedPkgs,Number(total.totalPkgs)||0);
    var _foldSec=Math.max(trackedSec,Number(total.totalSec)||0);
    var _foldFast=Math.max(fast,Number(total.bestRate)||0);
    var _foldLatest=(latestRate!=null?latestRate:(Number(total.lastRate)>0?Number(total.lastRate):null));
    var _foldLastAt=Math.max(latestAt,Number(total.lastAt)||0);
    return {carts:_foldRuns,pkgs:_foldPkgs,
      average:_foldSec>0?_foldPkgs/(_foldSec/60):null,
      fastest:_foldFast || null,latest:_foldLatest,lastAt:_foldLastAt,lastId:lastId,
      hours:Object.keys(hours).map(function(k){return hours[k];}).sort(function(a,b){return a.at-b.at;}),
      untrackedCarts:legacyCarts,
      untrackedPkgs:legacyPkgs,
      shortCarts:shortCarts,
      /* v23.9.253: how much of the totals comes from archived days whose
         per-cart detail is gone by design (see the note below). */
      archivedCarts:Math.max(0,_foldRuns-trackedCarts),
      archivedPkgs:Math.max(0,_foldPkgs-trackedPkgs)};
  }
  function cbtProfileLiveRate(assoc) {
    /* v23.9.225 (audit A8): the profile used computeRow's full-span rate
       (with its own >30s gate) while the Live table shows cbtComputeLiveRow
       (observed attempt start, pause freeze, observed-delta fallback). Use
       the same source, so the profile's "Current live rate" matches Live. */
    var pkgs=0, sec=0, key=cbtAssociateKey(assoc);
    taskCache.forEach(function(d){
      if (!cbtIsLiveBatch(d) || cbtAssociateKey(d.associateId || d.associate || d.driverAssignment || '')!==key) return;
      var row=cbtComputeLiveRow(d), count=Number(d.packagesBatched);
      if (isFinite(count) && count>0 && isFinite(row.elapsedSec) && row.elapsedSec>0 && row.scanRate!=null && row.scanRate<=CBT_MAX_VALID_RATE) { pkgs+=count;sec+=row.elapsedSec; }
    });
    return sec>0?pkgs/(sec/60):null;
  }
  /* v23.9.257: profile view removed — cbtCloseProfile,
     cbtScrollProfileDetailIntoView, cbtFocusProfileHour,
     cbtScheduleProfileDetailScroll, cbtRenderProfile, cbtOpenProfile and
     cbtProfileFromEvent are deleted. No name click opens a profile. */
  var _cbtReportRefreshPending=false;
  function cbtScheduleReportRefresh() {
    cbtProfileChanged();
    if (_cbtReportRefreshPending) return;
    _cbtReportRefreshPending=true;
    cbtIdle(cbtRefreshVisibleReport,300);
  }
  function cbtRefreshVisibleReport() {
    _cbtReportRefreshPending=false;
    _dispHistCache = null; _dispWeekCache = null;
    if (document.hidden || cbtIsPanelCollapsed()) return; /* v23.9.227 */
    if (activeTab === 'history') renderHistory();
    else if (activeTab === 'weekly') renderWeekly();
    else if (activeTab === 'hof') cbtScheduleHofRender(); /* v23.9.226: coalesced, fire-time tab check */
    else if (activeTab === 'names') renderNames();
    else requestLiveRender();
  }

  function cbtWhenPageSettles(fn) {
    var started=Date.now();
    function check() {
      var now=Date.now(), elapsed=now-started;
      if (elapsed>=8000 || (elapsed>=2500 && document.readyState==='complete' && now-_cbtLastPageMutation>=350)) {
        cbtIdle(fn,1200);return;
      }
      setTimeout(check,250);
    }
    check();
  }
  function startBackgroundFeatures() {
    /* These are important, but none of them needs to compete with the website's
       first paint. They are started after the visible board is already usable. */
    cbtRunStartupJobs([
      function(){ runLegacyDataMigration(); },
      function(){ syncNamesFromAllTabs(); },
      function(){ scanLocalStorageForNames(); }
    ]);

    setInterval(function(){
      if (document.hidden || !isDashboardView() || cbtIsPanelCollapsed()) return; /* v23.9.226: Names history/weekly sync is dashboard-only work; v23.9.227: idle while collapsed */
      cbtIdle(function(){
        if (document.hidden) return;
        if (syncNamesFromAllTabs() && activeTab === 'names') renderNames();
      }, 700);
    }, 5000);


    window.addEventListener('storage',function(event){
      if ([STORAGE_KEY,OWN_WEEKLY_KEY,REMOTE_HISTORY_KEY,REMOTE_WEEKLY_KEY,ALL_NAMES_KEY,HOF_PEAKS_KEY,HOF_LATEST_KEY,HOF_REMOTE_KEY,HOF_OWN_KEY].indexOf(event.key) === -1) return;
      if (event.key === ALL_NAMES_KEY) { _allNamesCache = null; try { cbtBumpNamesVersion(); } catch(e) {} }
      else { if (typeof cbtBumpHistoryDataVersion === 'function') cbtBumpHistoryDataVersion(); cbtProfileChanged(); }
      if ([HOF_PEAKS_KEY, HOF_LATEST_KEY, HOF_REMOTE_KEY, HOF_OWN_KEY].indexOf(event.key) !== -1) { try { cbtInvalidateHofRows(); } catch(e) {} try { _cbtHofStoredRawKey = null; } catch(eHofKey) {} /* v23.9.256 (L7): another tab rewrote the blobs — the stored hash must be recomputed */ }
      if(event.key===OWN_WEEKLY_KEY || event.key===REMOTE_WEEKLY_KEY)_cbtWeeklyPrunedScope='';
      cbtScheduleReportRefresh();
    });
    /* Refresh local views and the native COMO snapshot on return.
       v23.9.224: same handler as the early one registered in
       startCoreFeatures — cbtRegisterReturnHandler() is a no-op if it
       already ran, so this is never registered twice. */
    try { cbtRegisterReturnHandler(); } catch(e9p) {}

  }

  function start() {
    if (_cbtStartupDone) return;
    if (!cbtApplicationReady()) {
      setTimeout(start, 1500);
      return;
    }
    _cbtStartupDone = true;
    MY_DEVICE_ID = getDeviceId();
    cbtScopeReportStorage();
    /* Mount visible UI first. Background initialization must not hold up the
       dashboard; preserve migration ordering before starting shared sync. */
    cbtAfterFirstPaint(function(){
      startCoreFeatures();
      cbtRunStartupJobs([
        function(){ cbtResetTodayWeeklyV2(); },
        function(){ cbtTrustedRateMigration(); },
        function(){
          cbtWhenPageSettles(startBackgroundFeatures);
        }
      ]);
    }, 0);
  }

  /* v23.9.265: TRACKING LOOKUP (last 4 -> full ID + QR), integrated
     from the standalone "COMO - Tracking Lookup" v1.4.0 by andijime
     at the user's request (Dec 24, 2026), restyled to match this
     dashboard: the nav entry clones the Packages nav link's own
     classes (same size, same color, no emoji), and the panel uses
     this script's dark palette (#0d1117 / #161b22 / #21262d /
     #e6edf3 / #8b99aa / #58a6ff, Run-button blue #1f6feb) and font
     stack instead of the original orange theme. Read-only: every
     request below is a GET; nothing stages, assigns, completes or
     submits. COMO store pages only — this block sits after the
     COMO gate and the frame guard, and cbtTrkInit() re-checks the
     store path, so non-COMO sites keep ONLY the highlight-text QR
     (no tab, no Alt+T, no observer, no fetch, no storage) and
     framed COMO registers nothing. QR codes use this script's own
     built-in qrcode encoder (no external @require). Lag: no
     polling interval is added — fetches happen only on open /
     search / Show item actions behind 60s caches, and the
     Packages filter fill is a bounded, self-disconnecting
     observer. */
  /* v23.9.266: nav-click fix. Live on Dec 24, 2026 the
     Tracking Lookup nav entry showed correctly but
     clicking it did nothing, while Alt+T opened the
     panel fine — COMO/Angular nav handling swallowed
     the v265 bubble-phase click on an href='#' anchor
     (and an element listener dies if Angular clones
     the tab). The click is now handled in the capture
     phase by a document delegate keyed on
     closest('#cbt-trk-tab') plus a capture listener
     on the li, deduped per event so one click toggles
     exactly once; the anchor has no href (no hash
     routing), keeps the cloned Packages classes, and
     open re-appends panel/style if Angular removed
     them. No other behavior changes. */
  /* v23.9.267: at the user's request the nav entry is
     removed entirely; Tracking Lookup is opened from
     the Run menu (action block in Cart Actions, via
     the _cbtTrkOpenHook declared with the _afa vars)
     or Alt+T, and the search menu is a centered
     modal in the middle of the screen — backdrop
     overlay, flex-centered card, no slide-from-side.
     A stale #cbt-trk-tab from v265/v266 is removed on
     init/open. Features and read-only behavior are
     unchanged. */
  /* v23.9.269: verification checklist removed at the
     user's request (Dec 24, 2026). Result cards no
     longer show step 1 check the DP batch cart / step 2
     check the last staged location / locked step 3, and
     the "Before remaking a bag" guide is gone. One
     "Show item" button per card immediately runs the
     HWMS bag lookup and shows all items (toggle
     "Hide item"). Dead checklist code removed with it:
     step persistence, staged-location memory, the
     activeJobsWithSiteSummary fetch that ran on every
     search, and the jobSummary/job staged-location
     fetches. Search fetches only the packages list;
     Show item fetches HWMS. Read-only as before. */
  /* v23.9.270: modal cleanup at the user's request
     (Dec 24, 2026). Alt+T hint and shortcut removed —
     Search Package opens from the Run menu only (Esc
     still closes). Recent searches removed: no chips
     row and search history is no longer recorded.
     Paste button removed. Find button restyled to
     match the dashboard Run button (blue gradient,
     hover/active/focus states) at full input-row
     height. Everything else unchanged. */
  /* v23.9.271: "Refresh data" aligned with the Find
     button at the user's request (Dec 24, 2026). The
     link sits directly under Find in a column of
     exactly the button's width (shared
     --cbt-trk-find-w), centered, same right edge;
     the packages-loaded status stays on the left.
     Empty search box shows nothing: clearing the
     input (or opening empty / under 3 chars) empties
     the results area at once, no stale cards, and an
     in-flight search cannot repaint after clearing.
     A Back button in the header closes the modal and
     reopens the Run menu; X/Esc/backdrop close to the
     dashboard only. Brightness/theme follows the
     dashboard: this panel is in applyPopupTheme()'s
     popup list (.cbt-dark class, like the Run menu
     overlay), colors are --trk-* variables (light
     values mirror the Run menu light theme, dark
     values under .cbt-dark), the theme toggle updates
     it live, and opening re-applies the current
     theme. QR stays black-on-white in both modes. */
  /* v23.9.272: Back button moved to the bottom at the
     user's request (Dec 24, 2026, screenshots of the
     Auto Complete finished modal and Search Package).
     No arrow, label exactly "Back", in a footer row at
     the modal bottom, right-aligned, same position and
     style as the Auto Complete modal's Back button
     (#cbt-afa-foot / .cbt-afa-act declarations mirrored
     with --trk-* theme variables, both brightness
     modes). Header is title left, X right again.
     Footer stays visible below the results scroll
     area. Click still closes and reopens the Run menu;
     X/Esc/backdrop close to the dashboard only. */
  /* v23.9.273: automatic search at the user's request
     (Dec 24, 2026): typing in the LAST 4 box searches
     by itself, no Enter or Find press needed. A single
     250ms debounce timeout (reset per keystroke, no
     polling interval) fires once at least 3 characters
     are present - 3 chars, 4 chars, or a longer pasted
     ID. Enter/Find still search immediately and cancel
     any pending auto-search. Empty / 1-2 chars still
     shows nothing and cancels the pending timer; the
     60s packages cache and runSeq guard mean only the
     latest query paints. */
  /* v23.9.275: Back button same size as the Auto
     Complete modal's Back at the user's request
     (Dec 24, 2026). The declarations already mirrored
     .cbt-afa-act; the size differed because
     applyUiScale() zooms the Run / Auto Complete card
     (popupZ x RUN_POPUP_BASE_SCALE) and never scaled
     this panel. The footer now carries that same zoom
     in applyUiScale(), re-applied on open, so Back
     renders the same size at every dashboard scale.
     Label, position, click and brightness unchanged. */
  /* v23.9.276: Search Package moved to the header at
     the user's request (Dec 24, 2026, header
     screenshot). The Run menu action block is gone
     (Force Assign first again); a blue search-emoji
     button sits in the header right next to the
     dark/light button, and the dark/light button is
     blue exactly like Run (same gradient/border/
     hover/active, both modes). Header shows collapsed
     and expanded, so search works in both. Back now
     just closes to the dashboard like X/Esc/backdrop
     (_cbtTrkBackHook removed); Back size/position/
     style, modal, auto-search, Show item and
     brightness following unchanged. */
  /* v23.9.277: cart-ID-only results + detail menu at
     the user's request (Dec 24, 2026). Search results
     show ONLY the cart ID per match (one clickable
     row per package, no QR/buttons/details); clicking
     the cart ID opens its own bigger detail menu in
     the modal body (large cart ID heading, full
     tracking ID, ~200px QR, badges, location/temp/
     type/order/batch/updated/delivery, Copy ID / Big
     QR / Open in Packages, Show item). Footer Back
     returns detail -> list, list -> close; typing a
     new search returns to the list. Auto-search,
     empty-box clearing, brightness and read-only
     behavior unchanged. */
  /* v23.9.278: ID-only results list at the user's
     correction (Dec 24, 2026). He does not want to see
     the cart in the list - rows show ONLY the full
     tracking/package ID (no cart number, QR, buttons
     or details), sized to fit on one line. Clicking
     an ID opens the same bigger detail menu as v277,
     now headed by the big tracking ID; the cart is
     still in the Location detail line. Back detail ->
     list, list -> close; auto-search, empty-box
     clearing, brightness and read-only behavior
     unchanged. */
  /* v23.9.279: Show item QR/text bigger at the
     user's request (Dec 24, 2026). Item ASIN QR
     72px -> 116px (click zoom kept), product photo
     44px -> 88px (SX160 source), item name 17px
     semibold, ASIN/bin line 14px, quantity 24px,
     bag header 16px, bag meta 14px. List/detail/
     Back/auto-search/brightness/read-only behavior
     unchanged. */
  /* v23.9.280: Show item list scrolls inside a
     capped container at the user's request
     (Dec 24, 2026) so more items do not expand
     the menu taller. Item rows (and rest-of-list
     rows) sit in .cbt-trk-items, max-height 296px
     (about 2 rows at v279 sizes) + overflow-y
     auto; bag header/meta fixed above; scrollbar
     uses --trk-* theme variables. Everything else
     unchanged. */
  /* v23.9.281: items load automatically at the
     user's request (Dec 24, 2026). The Big QR button
     and the Show item / Hide item button are removed
     from the detail menu (Copy ID and Open in
     Packages remain; clicking the QR itself still
     zooms). Clicking a package ID opens the detail
     menu and immediately runs the HWMS bag lookup -
     loading message, then the items appear with no
     press (v280 capped scroll kept; errors show in
     the items area). A bag sequence guard stops
     stale items painting after Back, a new search,
     closing, or opening another package; the same
     package reuses bagCache. Everything else
     unchanged. */
  /* v23.9.282: the search bar is clear on every
     open at the user's request (Dec 24, 2026).
     Searching, exiting the menu (X / Esc / backdrop
     / Back), then clicking search again used to
     bring back the old text and results; now every
     open starts with an empty input (LAST 4
     placeholder), empty results, list view, input
     focused. Closing cancels the pending
     auto-search and bumps both sequence guards so
     an in-flight search/lookup cannot repaint into
     the fresh open. Everything else unchanged. */
  /* v23.9.283: blue Show item button + its own items
     menu at the user's request (Dec 24, 2026). The
     detail menu buttons are Copy ID, Show item
     (blue, Find gradient), Open in Packages; items
     no longer render inside the detail menu (the
     HWMS lookup prefetches in the background on
     detail open, in-flight deduped). Clicking Show
     item opens another menu in the modal body:
     Items heading + count, package ID, bag
     header/meta, then every item in its own
     full-width rectangle section (width:100%,
     bordered card, v279 big QR/photo/text), items
     scrolling inside max-height:52vh. Loading/error
     show in the items menu. Back: items -> detail
     -> ID list -> close. Everything else unchanged. */
  /* v23.9.284: Back from the search list brings him
     to the Run menu at the user's request
     (Dec 24, 2026). Footer Back in the list view
     (empty or with results) closes Search Package
     and opens the Run menu (Cart Actions) through
     the restored _cbtTrkBackHook ->
     cbtHandleRunClick(), guarded, no cart action.
     Back items -> detail and detail -> ID list are
     unchanged; X/Esc/backdrop close to the
     dashboard only; reopening starts clear (v282).
     Everything else unchanged. */
  /* v23.9.285: highlight the matching characters in
     the search results at the user's request
     (Dec 24, 2026). Each results-list ID row wraps
     every non-overlapping occurrence of the searched
     text in <mark> (ending matches highlight the
     ending occurrence, contains matches the contained
     occurrence), case-insensitive, same --trk-mark
     style as the detail heading, readable in dark
     and light brightness. cbtTrkHighlight marks all
     occurrences now (was last occurrence only), so
     the detail heading stays consistent. Segments
     are escaped individually. Row click/keyboard
     unchanged. Everything else unchanged. */
  /* v23.9.286: items grid + big item popup at the
     user's request (Dec 24, 2026, detail screenshot
     + hand drawing of item boxes in a grid). Show
     item still opens the entire different items
     menu automatically (prefetch, loading/error in
     menu), but items are a 2-column grid of
     rectangle cards (ASIN QR, photo, name, qty,
     ASIN/bin small) scrolling inside the 52vh cap,
     bag header/meta above. Clicking a card pops
     the item up big in the middle of the screen:
     centered overlay above the modal, 260px ASIN
     QR, big photo, name 20px, ASIN + copy, Bin,
     quantity big, bag/location info; X, outside
     click, or Esc closes the popup only. Popup
     follows brightness (inside the panel). Back
     flows unchanged; closing the modal or typing
     a new search closes the popup too. Everything
     else unchanged. */
  /* v23.9.287: items auto-show in detail + "Item"
     button at the user's clarification (Dec 24,
     2026). Clicking a package shows its items
     below the details again without any press
     (HWMS lookup on detail open, loading message,
     bag header/meta + item rows big QR/text,
     capped 296px scroll). The blue button next to
     Copy ID is renamed exactly "Item"; clicking it
     replaces the detail menu with a brand new menu
     only showing the items (v286 2-column grid,
     card click = big centered popup). Back from
     items re-renders detail with items from cache,
     no refetch flash. Everything else unchanged. */
  /* v23.9.288: Item menu fits evenly, no scrolling,
     at the user's request (Dec 24, 2026). The
     whole purpose of the Item menu is one full
     photo of all the items instead of scrolling:
     the modal widens (min(1100px,96vw), 94vh) and
     compacts only in the items view, grid columns
     and card QR/photo/text scale by item count
     (1/2/3-6/7-12/13-20/21+ items -> 1/2/3/4/5/6
     columns), the 52vh scroll cap is gone, and
     every box is the same width and height
     (1fr columns and rows, foot pinned bottom).
     Rest-of-list items are a one-line summary in
     the Item menu so they cannot break the fit;
     detail keeps its 296px cap and expandable
     rest list. Card popup and Back flows
     unchanged. Everything else unchanged. */
  /* v23.9.304: Show item items menu positioned
     in the MIDDLE of the screen at the user's
     request (Dec 24, 2026). The wide items view
     backdrop now centers vertically as well as
     horizontally (align-items:center, equal 3vh
     top/bottom padding), auto height up to
     max-height:94vh, even grid, never scrolls,
     no search bar. List/detail keep the v303
     Run-menu top anchor and short 62vh cap.
     Everything else unchanged. */
  /* v23.9.303: Search Package in the same
     position as the Run action menu at the
     user's request (Dec 24, 2026). Cart Actions
     is centered (flex align/justify center, no
     padding; 560px logical card zoomed by
     applyUiScale). Search Package keeps the
     short 62vh cap and horizontal centering,
     but its top anchor is the actual Cart
     Actions top, remembered by applyUiScale in
     --cbt-run-top (12vh fallback before Run has
     opened), so the search bar lands where the
     Run menu top was. Wide Show item menu caps
     the anchor at 3vh so the grid fits 94vh.
     Everything else unchanged. */
  /* v23.9.302: Search Package menu SHORT again
     at the user's request (Dec 24, 2026): keep it
     short how it was; when a lot of scannable IDs
     are available it must not expand a lot or go
     up - scroll instead of showing everything.
     List/detail modal: auto height capped at
     max-height:62vh, top anchored (12vh) so the
     search bar stays in the same spot; the list
     scrolls inside past the cap. Detail QR is
     vh-capped so detail fits the cap, no scroll.
     Show item items menu: auto height up to
     max-height:94vh (3vh top padding wide), even
     grid, never scrolls; tier sizes and wide
     chrome restored to the bigger v299 values.
     Everything else unchanged. */
  /* v23.9.301: Search Package modal fixed MEDIUM
     height at the user's request (Dec 24, 2026):
     "Increase the length a little bit but don't
     make it that short ... don't make it that long
     or that short. If it doesn't fit you could
     just make me scroll it." Fixed height:80vh
     (not 94vh long, not short auto), top anchored
     with 10vh top padding, same spot/height in
     list/detail/items; the list scrolls inside
     when packages don't fit. Show item never
     scrolls: wide chrome compacted a little and
     item tiers t3-t6 QR/text trimmed slightly so
     the even grid fits 80vh. Detail fits 80vh.
     Everything else unchanged. */
  /* v23.9.300: Search Package modal anchored at
     a fixed top spot at the user's request (Dec
     24, 2026, 2WJ/2WJJ screenshots): "make it sure
     it always stat on that spot and ... there a
     look of the package you make it me scrool it
     fine". The backdrop aligns flex-start with
     3vh top padding and the modal is a fixed
     height:94vh in every view, so the title and
     search bar never move as results change; the
     list scrolls inside when there are lots of
     packages. Detail/items keep the same top
     anchor and never scroll. Everything else
     unchanged. */
  /* v23.9.299: no search bar in the Show item
     items menu at the user's request (Dec 24,
     2026, items screenshot): "remove the search
     bar from that tab". The wide items view hides
     the whole search row (input, Find, meta/
     Refresh line); the input and its query stay
     untouched, so Back/Package to detail/list
     restores the bar with the query intact.
     Opening items blurs the input so typing
     cannot auto-search away. Freed height goes
     to the items grid; still never scrolls.
     List/detail keep the search bar. Everything
     else unchanged. */
  /* v23.9.298: Search Package list rows are
     always big at the user's request (Dec 24,
     2026, v297 FMN screenshot): "for thayt tab i
     dont care if i have to scroll just make sure
     i donw scrool on show item". The v297 count
     tiers that shrank rows are gone - every row
     is the FMNB-image size (20px font, 16px
     vertical padding, 10px gap) in the narrow
     single-column modal, and the list container
     scrolls (themed scrollbar) when there are
     many matches. Search box and Back footer are
     outside the scrolling area; section headings
     stick to the top of the list. Show item
     items menu, detail and popup still never
     scroll. Everything else unchanged. */
  /* v23.9.297: Search Package list always looks
     like the user's second screenshot (Dec 24,
     2026, FMN/FMNB): one column of big ID rows in
     the narrow modal, exact-ending section then
     ALSO CONTAINS, highlight kept. No widening
     and no multi-column grid for many matches;
     row size scales down by total shown and rows
     flex-shrink so all fit one screen, never
     scrolling. Detail/items widths unchanged.
     Everything else unchanged. */
  /* v23.9.296: Search Package button added back to
     the Run menu at the user's request (Dec 24,
     2026, Cart Actions screenshot), BETWEEN the
     Auto Complete row and the Missing Package row.
     Clicking it closes Cart Actions and opens
     Search Package clear/focused via
     _cbtTrkOpenHook, same as the header search
     button, which stays. Back from the search list
     still returns to the Run menu. Everything else
     unchanged. */
  /* v23.9.295: Package button moved between the
     item count and the package ID in the items
     heading at the user's request (Dec 24, 2026):
     "Items - 5 items  [Package]  <scannable ID>".
     margin-left:auto far-right placement removed;
     the ID ellipsizes instead of pushing the button
     off. Click behavior and no-scroll fit unchanged.
     Everything else unchanged. */
  /* v23.9.294: Bin location evenly positioned on
     every item card at the user's request (Dec 24,
     2026): the card text column is a flex column and
     the footer is pinned to the card bottom with a
     fixed two-line structure (ASIN line, then Bin
     line, each fixed height), so Bin is in the exact
     same place no matter the item-name length. Bin
     text is white (#ffffff in dark mode, near-black
     in light brightness), bold 800, bigger than the
     ASIN (--trk-binfs = sub + 2px per tier); qty stays
     right-aligned on the Bin line. Name clamp t3
     3 -> 2 lines and QR trimmed t4-t6 pay for the
     extra footer line; no-scroll even fit kept. The
     big item popup Bin line matches. Everything
     else unchanged. */
  /* v23.9.293: blue "Package" button in the items
     menu heading at the user's request (Dec 24,
     2026): on the right side of the "Items - N
     items  <package ID>" heading row, clicking it
     brings him back to the detail menu (QR code +
     details, normal modal size), in addition to
     the Back footer button, which stays (items ->
     detail -> ID list -> Run menu). Compact button
     (13px, 4px 12px padding) and the wide heading
     margin trimmed 6 -> 4px so the heading row
     does not break the no-scroll fit. Only shown
     in the items menu. Everything else unchanged. */
  /* v23.9.292: left/right arrows on the big item
     popup at the user's request (Dec 24, 2026):
     clicking an item card pops it up big with a
     left (previous) and right (next) arrow button
     on the sides, moving through the bag items in
     grid order (rest-of-list is a summary line
     only, so it is not navigated). NO wrap: at the
     last item the right arrow is disabled/greyed
     and it stays there until he moves back; the
     left arrow is disabled at the first item.
     Keyboard Left/Right arrows navigate the same
     way, a "n / total" indicator shows position,
     and the popup content updates in place.
     Esc/X/outside click still close the popup
     only. Everything else unchanged. */
  /* v23.9.291: detail menu shows ONLY the QR code
     and its details at the user's request (Dec 24,
     2026): the auto-shown items section below the
     package details is removed (no item rows, no bag
     header/meta, no loading message in detail), the
     blue button next to Copy ID is renamed back to
     exactly "Show item", and the detail modal returns
     to normal (not widened) size. The HWMS lookup
     still prefetches in the background on detail open
     so Show item opens fast; clicking it shows the
     items-only even no-scroll grid menu (full photo,
     click a box = big centered popup) exactly as
     v288-v290. Never scroll anywhere (v290) kept.
     Everything else unchanged. */
  /* v23.9.290: NEVER scroll in Search Package, at
     the user's request (Dec 24, 2026): every view
     fits one screen. List rows go into an even grid
     tiered by match count (columns grow, rows
     shrink); the detail menu widens like the Item
     menu and its auto-shown items use the same even
     no-scroll grid beside the package details (the
     296px scroll cap and the expandable rest list
     are gone - rest is one summary line); the item
     popup is vh-capped; the modal body is
     overflow:hidden, so no Search Package view can
     scroll at all. Item menu grid/text unchanged. */
  /* v23.9.289: Item menu text bigger, at the
     user's request (Dec 24, 2026). Card name/
     ASIN-Bin/qty fonts grow in every tier
     (3-6 items: name 15 -> 19px, 3 lines;
     ASIN/Bin 12 -> 15px; qty 22 -> 28px),
     heading/bag text +2px, using the whitespace
     in the even boxes; QR trimmed only where
     the bigger text needs the height
     (t3 92 -> 86, t4 56 -> 50, t5 44 -> 42,
     t6 30 -> 26px)
     and wide chrome padding trimmed to pay for
     the bigger heading. No-scroll even fit,
     tier columns and everything else unchanged. */
  var cbtTrk = (function () {
    var CACHE_MS = 60 * 1000;   /* re-use the package list for 60s between lookups */
    var MAX_SHOW = 25;          /* safety cap on cards rendered */
    var PANEL_ID = 'cbt-trk-panel';
    var HWMS = 'https://na.store-management.f3.amazon.dev';

    function cbtTrkStoreId(pathname) {
      var m = String(pathname || '').match(/\/store\/([0-9a-f-]{36})(?:\/|$)/i) ||
              String(pathname || '').match(/\/store\/([^/]+)(?:\/|$)/i);
      return m ? m[1] : '';
    }
    function cbtTrkIsStorePage(pathname, hostname) {
      var host = hostname != null ? hostname : location.hostname;
      var path = pathname != null ? pathname : location.pathname;
      return String(host).indexOf('como-operations-dashboard') !== -1 &&
        !!cbtTrkStoreId(path);
    }
    var storeId = cbtTrkStoreId(location.pathname);
    var API = '/api/store/' + storeId + '/packages';

    /* ---------------- data ---------------- */
    var cache = { at: 0, list: [], loading: null };
    function cbtTrkGetPackages(force) {
      if (!force && cache.list.length && Date.now() - cache.at < CACHE_MS) {
        return Promise.resolve(cache.list);
      }
      if (cache.loading) return cache.loading;
      cache.loading = fetch(API, { credentials: 'include' })
        .then(function (r) {
          if (!r.ok) throw new Error('COMO API ' + r.status +
            (r.status === 401 || r.status === 403 ? ' — sign in again (Midway)' : ''));
          return r.json();
        })
        .then(function (d) {
          var arr = Array.isArray(d) ? d : (d.packages || d.items || d.data || []);
          cache = { at: Date.now(), list: arr, loading: null };
          return arr;
        })
        .catch(function (e) { cache.loading = null; throw e; });
      return cache.loading;
    }

    function cbtTrkSearch(list, raw) {
      var q = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!q) return { q: q, exact: [], partial: [] };
      var exact = [], partial = [];
      (list || []).forEach(function (p) {
        var id = String((p && p.scannableId) || '').toUpperCase();
        if (!id) return;
        if (id === q || id.slice(-q.length) === q) exact.push(p);
        else if (id.indexOf(q) !== -1) partial.push(p);
      });
      var byRecent = function (a, b) { return (b.lastModified || 0) - (a.lastModified || 0); };
      exact.sort(byRecent); partial.sort(byRecent);
      return { q: q, exact: exact, partial: partial };
    }

    /* ---------------- HWMS: tracking code -> procurement list -> items ---------------- */
    function cbtTrkHwmsGet(path) {
      var url = HWMS + path;
      return new Promise(function (resolve, reject) {
        if (typeof GM_xmlhttpRequest !== 'function') {
          fetch(url, { credentials: 'include' })
            .then(function (r) {
              return r.ok ? r.json() : Promise.reject(new Error('HWMS ' + r.status));
            })
            .then(resolve, reject);
          return;
        }
        GM_xmlhttpRequest({
          method: 'GET', url: url, anonymous: false, timeout: 20000,
          headers: { Accept: 'application/json' },
          onload: function (r) {
            if (r.status === 401 || r.status === 403 ||
                /midway|<html/i.test(String(r.responseText || '').slice(0, 200))) {
              reject(new Error('HWMS sign-in needed — open HWMS in a tab once (Midway), then retry'));
              return;
            }
            if (r.status < 200 || r.status >= 300) {
              var m = '';
              try { m = JSON.parse(r.responseText).message || ''; } catch (e) {}
              reject(new Error('HWMS ' + r.status + (m ? ' — ' + m : '')));
              return;
            }
            try { resolve(JSON.parse(r.responseText)); }
            catch (e) { reject(new Error('HWMS returned non-JSON')); }
          },
          onerror: function () { reject(new Error('Could not reach HWMS')); },
          ontimeout: function () { reject(new Error('HWMS timed out')); }
        });
      });
    }

    var bagCache = {};
    var bagLoading = {};
    function cbtTrkGetBag(trackingId) {
      if (bagCache[trackingId]) return Promise.resolve(bagCache[trackingId]);
      if (bagLoading[trackingId]) return bagLoading[trackingId];
      var f = encodeURIComponent('trackingId:' + trackingId);
      var src = 'active';
      var req = cbtTrkHwmsGet('/api/v1/searchactiveprocurementlistsummaries/' + storeId +
          '/search?searchFilters=' + f + '&itemIdFilterCondition=ANY_MATCH')
        .then(function (act) {
          var sums = act.procurementListSummaries || [];
          if (sums.length) return sums;
          src = 'historical';
          return cbtTrkHwmsGet('/api/v1/searchhistoricalprocurementlistsummaries/' +
              storeId + '/search?searchFilters=' + f)
            .then(function (hist) { return hist.historicalProcurementListSummaries || []; });
        })
        .then(function (sums) {
          var lists = [];
          var chain = Promise.resolve();
          sums.slice(0, 5).forEach(function (s) {
            chain = chain.then(function () {
              var plId = s.procurementListId;
              return cbtTrkHwmsGet('/api/v1/searchprocurementlistdetails/' + storeId +
                  '/search?procurementListId=' + encodeURIComponent(plId))
                .catch(function () {
                  /* details API only allows a 7-day window — retry centred
                     on when the list was active */
                  var t = s.modifiedOn || s.lastActivityTime ||
                    s.procurementListCreatedTime || Math.floor(Date.now() / 1000);
                  return cbtTrkHwmsGet('/api/v1/searchprocurementlistdetails/' + storeId +
                    '/search?procurementListId=' + encodeURIComponent(plId) +
                    '&startTime=' + (t - 3 * 86400) +
                    '&endTime=' + Math.min(t + 3 * 86400, Math.floor(Date.now() / 1000)));
                })
                .then(function (det) {
                  var d = det.procurementListDetails || {};
                  var meta = (d.procurementLists || {})[plId] || {};
                  var titles = d.asins || {};
                  var all = (d.items || []).map(function (it) {
                    return {
                      asin: it.asin,
                      title: (titles[it.asin] || {}).title || '(no title)',
                      picked: it.itemsPicked, requested: it.requestedQuantity,
                      total: it.totalItems, shorted: it.itemsShorted,
                      toPick: it.itemsToPick, uom: it.unitOfMeasure,
                      bins: (it.locations || []).map(function (l) { return l.locationId; }),
                      containers: it.containers || [],
                      inBag: (it.trackingCodes || []).indexOf(trackingId) !== -1 ||
                        (it.containers || []).some(function (c) {
                          return c.trackingId === trackingId;
                        })
                    };
                  });
                  var bag = (s.containers || []).filter(function (c) {
                        return c.trackingId === trackingId;
                      })[0] ||
                    all.reduce(function (acc, i) { return acc.concat(i.containers); }, [])
                      .filter(function (c) { return c.trackingId === trackingId; })[0] || {};
                  var otherBags = [];
                  all.forEach(function (i) {
                    i.containers.forEach(function (c) {
                      if (c.trackingId && c.trackingId !== trackingId &&
                          otherBags.indexOf(c.trackingId) === -1) {
                        otherBags.push(c.trackingId);
                      }
                    });
                  });
                  lists.push({
                    plId: plId, src: src, bag: bag,
                    status: meta.status || s.status,
                    zone: String(meta.pickZone || s.pickZone || '').toUpperCase(),
                    picker: (meta.associateInfo || s.associateInfo || {}).associateId ||
                      bag.slamAssociateId,
                    orderIds: meta.orderIds || s.orderIds || [s.orderId],
                    deliveryType: meta.deliveryType || s.deliveryType,
                    window: meta.deliveryWindow || s.deliveryWindow,
                    items: all.filter(function (i) { return i.inBag; }),
                    otherItems: all.filter(function (i) { return !i.inBag; }),
                    otherBags: otherBags
                  });
                });
            });
          });
          return chain.then(function () {
            var res = { trackingId: trackingId, lists: lists };
            bagCache[trackingId] = res;
            return res;
          });
        });
      bagLoading[trackingId] = req;
      var clearLoading = function () {
        if (bagLoading[trackingId] === req) delete bagLoading[trackingId];
      };
      req.then(clearLoading, clearLoading);
      return req;
    }

    /* v23.9.288: Item menu size tier by item
       count - columns grow and cards shrink so
       every item fits on one screen for a full
       photo, no scrolling. QR/photo/text sizes
       per tier live in the .cbt-trk-tier-* CSS. */
    function cbtTrkItemTier(n) {
      if (n <= 1) return { name: 't1', cols: 1 };
      if (n === 2) return { name: 't2', cols: 2 };
      if (n <= 6) return { name: 't3', cols: 3 };
      if (n <= 12) return { name: 't4', cols: 4 };
      if (n <= 20) return { name: 't5', cols: 5 };
      return { name: 't6', cols: 6 };
    }
    /* v23.9.298: no list size tiers - rows are
       always the big FMNB-image size and the list
       scrolls instead of shrinking (see the
       .cbt-trk-listwrap CSS). Show item still
       never scrolls. */
    /* v23.9.291: the even, no-scroll item grid is
       the Show item items menu only (detail renders
       no items), sized by cbtTrkItemTier. */
    function cbtTrkBagHtml(res, layout) {
      var totalItems = res.lists.reduce(function (a, l) {
        return a + l.items.length;
      }, 0);
      var tier = cbtTrkItemTier(totalItems);
      var itemsCls = 'cbt-trk-items cbt-trk-items-grid ' +
        'cbt-trk-tier-' + tier.name +
        '';
      var gridStyle = ' style="grid-template-columns:repeat(' +
        tier.cols + ',1fr)"';
      if (!res.lists.length) {
        return '<div class="cbt-trk-msg warn">HWMS has no procurement list for this ' +
          'tracking code (it may be older than HWMS history, or not a picked bag).</div>';
      }
      return res.lists.map(function (l, li) {
        var units = l.items.reduce(function (a, i) { return a + (Number(i.picked) || 0); }, 0);
        var win = l.window
          ? cbtTrkFmtTime(l.window.windowStartUtc) + '–' +
            cbtTrkFmtTime(l.window.windowEndUtc).split(', ').pop()
          : '—';
        /* v23.9.286: each item is a rectangle card
           in the 2-column grid; clicking the card
           pops the item up big in the middle. */
        var row = function (i, ii, other) {
          return '<div class="cbt-trk-item" role="button" tabindex="0" ' +
            'data-a="itempop" data-list="' + li + '" data-other="' +
            (other ? '1' : '0') + '" data-idx="' + ii + '" ' +
            'title="Click to see this item big">' +
            '<div class="cbt-trk-item-top">' +
            '<div class="cbt-trk-aqr">' + cbtTrkQrSvg(i.asin) + '</div>' +
            '<img src="https://m.media-amazon.com/images/P/' + cbtTrkEsc(i.asin) +
              '.01._SCLZZZZZZZ_SX160_.jpg" onerror="this.style.visibility=\'hidden\'">' +
            '</div>' +
            '<div class="cbt-trk-item-t"><div class="nm">' + cbtTrkEsc(i.title) + '</div>' +
            '<div class="cbt-trk-item-foot"><div class="sub">' +
            '<div class="cbt-trk-asinrow"><b class="asin">' +
              cbtTrkEsc(i.asin) + '</b>' +
              (i.shorted ? ' · <b class="bad">' + cbtTrkEsc(i.shorted) + ' shorted</b>' : '') +
              (i.toPick ? ' · <b class="warn-t">' + cbtTrkEsc(i.toPick) +
                ' still to pick</b>' : '') +
            '</div>' +
            '<div class="cbt-trk-bin">Bin ' +
              cbtTrkEsc(i.bins.join(', ') || '—') + '</div>' +
            '</div>' +
            '<div class="cbt-trk-qty">' + cbtTrkEsc(i.picked == null ? '—' : i.picked) +
              '<small>/' + cbtTrkEsc(i.requested != null ? i.requested :
                (i.total != null ? i.total : '—')) + '</small></div>' +
            '</div></div></div>';
        };
        return '<div class="cbt-trk-bag">' +
          '<div class="cbt-trk-bag-hd"><b>' + l.items.length + ' item' +
            (l.items.length === 1 ? '' : 's') + ' · ' + units + ' unit' +
            (units === 1 ? '' : 's') + '</b> in this bag ' +
            '<span class="cbt-trk-badge b-st">' + cbtTrkEsc(l.status || '—') + '</span>' +
            (l.zone ? '<span class="cbt-trk-badge b-ok">' + cbtTrkEsc(l.zone) + '</span>' : '') +
          '</div>' +
          '<div class="cbt-trk-kv">' +
            '<span>Procurement list:</span> <a href="' + HWMS +
              '/search?PROCUREMENT_LIST_ID=' + encodeURIComponent(l.plId) +
              '" target="_blank">' + cbtTrkEsc(l.plId) + '</a><br>' +
            '<span>Bag (scannable):</span> ' + cbtTrkEsc(l.bag.scannableId || '—') +
              ' &nbsp; <span>Slammed by:</span> ' +
              cbtTrkEsc(l.bag.slamAssociateId || l.picker || '—') + '<br>' +
            '<span>Last bag location:</span> ' + cbtTrkEsc(l.bag.location || '—') +
              ' &nbsp; <span>' + cbtTrkEsc(l.deliveryType || '') + '</span> ' + win +
          '</div>' +
          (l.items.length
            ? '<div class="' + itemsCls + '"' + gridStyle + '>' +
              l.items.map(function (i, ii) { return row(i, ii, false); }).join('') +
              '</div>'
            : '<div class="cbt-trk-msg">No items are linked to this bag in HWMS.</div>') +
          (l.otherItems.length
            /* v23.9.290: rest of the list is one
               summary line in EVERY view, so it can
               never push a view into scrolling. */
            ? '<div class="cbt-trk-restline">Rest of this procurement list — ' +
              l.otherItems.length + ' item(s) in ' +
              (l.otherBags.length || 'other') +
              ' other bag(s), not in this bag</div>'
            : '') +
        '</div>';
      }).join('');
    }

    /* ---------------- helpers ---------------- */
    function cbtTrkEsc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function cbtTrkFmtTime(t) {
      if (!t) return '—';
      var ms = t > 1e12 ? t : t * 1000;
      return new Date(ms).toLocaleString('en-US', {
        timeZone: 'America/New_York', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      });
    }
    function cbtTrkAgo(t) {
      if (!t) return '';
      var ms = t > 1e12 ? t : t * 1000;
      var m = Math.round((Date.now() - ms) / 60000);
      return m < 60 ? m + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago'
        : Math.round(m / 1440) + 'd ago';
    }
    function cbtTrkPrettyLoc(loc) {
      if (!loc) return '—';
      var cart = String(loc).match(/^PICK_CART_[0-9a-f-]+_SLOT_(\d+)$/i);
      if (cart) return 'Pick cart · Slot ' + cart[1];
      return loc;
    }
    /* v23.9.285: highlight every non-overlapping
       occurrence of the searched text (case-
       insensitive) in an ID; each segment escaped
       individually so splitting cannot inject HTML. */
    function cbtTrkHighlight(id, q) {
      var s = String(id == null ? '' : id);
      var needle = String(q == null ? '' : q);
      if (!needle) return cbtTrkEsc(s);
      var hay = s.toUpperCase();
      var ndl = needle.toUpperCase();
      var out = '', pos = 0, i;
      while ((i = hay.indexOf(ndl, pos)) !== -1) {
        out += cbtTrkEsc(s.slice(pos, i)) + '<mark>' +
          cbtTrkEsc(s.slice(i, i + ndl.length)) + '</mark>';
        pos = i + ndl.length;
      }
      return out + cbtTrkEsc(s.slice(pos));
    }
    function cbtTrkQrSvg(text) {
      try {
        if (typeof qrcode !== 'function') {
          return '<div class="cbt-trk-noqr">QR unavailable</div>';
        }
        var qr = qrcode(0, 'M'); qr.addData(String(text)); qr.make();
        return qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
      } catch (e) { return '<div class="cbt-trk-noqr">QR error</div>'; }
    }
    function cbtTrkCopy(text, btn) {
      function done() {
        if (!btn) return;
        var o = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = o; }, 1200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          cbtTrkCopyFallback(text); done();
        });
      } else { cbtTrkCopyFallback(text); done(); }
    }
    function cbtTrkCopyFallback(text) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      } catch (e) {}
    }
    /* ---------------- styles (dashboard dark theme) ---------------- */
    var CBT_TRK_CSS =
    /* Modal (v23.9.267, anchored v23.9.300,
       short capped v23.9.302, Run position
       v23.9.303): backdrop overlay covering the
       viewport, card centered horizontally
       (justify-content:center, same as the Run
       action menu) and top anchored at the
       actual Cart Actions top (--cbt-run-top,
       remembered by applyUiScale; 12vh fallback
       before Run has opened) with SHORT auto
       height capped at max-height:62vh in
       list/detail, so few results = short menu,
       many IDs scroll inside instead of
       expanding it, and the search bar sits
       where the Run menu top was. The wide Show
       item menu is instead positioned in the
       MIDDLE of the screen (v23.9.304:
       align-items:center, equal 3vh top/bottom
       padding), max-height:94vh so the even grid
       fits, never scrolls. */
    '#' + PANEL_ID + '{--cbt-trk-find-w:104px;--trk-bg:#ffffff;--trk-surface:#f7fafd;--trk-head:linear-gradient(135deg,#f0f4f8,#f8fafc);--trk-border:var(--cb-border,#e2e8f0);--trk-border2:#c3cedb;--trk-text:var(--cb-text,#1a2332);--trk-text2:var(--cb-text2,#4a5568);--trk-muted:var(--cb-text3,#8896a8);--trk-accent:var(--cb-blue,#2979ff);--trk-sec-hover:var(--cb-border,#e2e8f0);--trk-mark:rgba(41,121,255,.22);--trk-warn-bg:rgba(255,171,0,.12);--trk-warn-border:rgba(255,171,0,.5);--trk-warn-text:#7a4f00;--trk-err-bg:rgba(255,61,61,.08);--trk-err-border:rgba(255,61,61,.4);--trk-err-text:#8b0000;--trk-ok-bg:#e6f4ea;--trk-ok-text:#0a6e2e;--trk-mis-bg:#fde8e8;--trk-mis-text:#8b0000;--trk-st-bg:#e8eef5;--trk-st-text:#1a56cc;--trk-bad:#8b0000;--trk-warnt:#7a4f00;--trk-backdrop:rgba(13,27,42,.45);--trk-foot:#f8fafc;--trk-back-bg:#ffffff;--trk-back-border:var(--cb-border,#e2e8f0);--trk-back-text:var(--cb-text2,#4a5568);--trk-back-hover:var(--cb-border,#e2e8f0);--trk-bincol:#0b1220;position:fixed;inset:0;' +
      'z-index:99999;display:none;' +
      'align-items:flex-start;justify-content:center;' +
      'padding:var(--cbt-run-top,12vh) 16px 3vh;' +
      'background:var(--trk-backdrop);color:var(--trk-text);' +
      'font-family:var(--cb-sans,-apple-system,"Segoe UI","Helvetica Neue",Arial,sans-serif)}' +
    '#' + PANEL_ID + '.open{display:flex}' +
    '#' + PANEL_ID + '.cbt-dark{--trk-bg:#0d1117;--trk-surface:#161b22;--trk-head:linear-gradient(135deg,#0d1117,#161b22);--trk-border:#21262d;--trk-border2:#30363d;--trk-text:#e6edf3;--trk-text2:#c9d1d9;--trk-muted:#8b99aa;--trk-accent:#58a6ff;--trk-sec-hover:#30363d;--trk-mark:rgba(88,166,255,.35);--trk-warn-bg:#2a2110;--trk-warn-border:#6e5a1e;--trk-warn-text:#ffd58a;--trk-err-bg:#2a1215;--trk-err-border:#6e1e26;--trk-err-text:#ffb3b3;--trk-ok-bg:#123d24;--trk-ok-text:#7ee2a8;--trk-mis-bg:#4a1515;--trk-mis-text:#ff9b9b;--trk-st-bg:#1d3550;--trk-st-text:#9cc9ff;--trk-bad:#ff9b9b;--trk-warnt:#ffd58a;--trk-backdrop:rgba(0,0,0,.55);--trk-foot:#161b22;--trk-back-bg:#161b22;--trk-back-border:#30363d;--trk-back-text:#c9d1d9;--trk-back-hover:#21262d;--trk-back-hover-border:#3d444d;--trk-bincol:#ffffff;}' +
    '#' + PANEL_ID + ' .cbt-trk-modal{width:min(640px,96vw);height:auto;max-height:62vh;' +
      'display:flex;flex-direction:column;background:var(--trk-bg);' +
      'border:1px solid var(--trk-border);border-radius:12px;overflow:hidden;' +
      'box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
    /* v23.9.288: Item menu only - modal widens and
       the chrome compacts so every item box fits
       on one screen for a full photo, no scroll.
       Other views keep the normal modal size. */
    '#' + PANEL_ID + '.cbt-trk-wide{align-items:center;' +
      'padding:3vh 16px}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-modal{' +
      'width:min(1100px,96vw);height:auto;max-height:94vh}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-hd{padding:10px 16px}' +
    /* v23.9.299: no search bar in the items menu -
       the whole search row (input, Find, meta/
       Refresh line) is hidden in the wide view;
       it returns, query intact, in detail/list. */
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-in{display:none}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-body{padding:8px 16px;' +
      'display:flex;flex-direction:column;overflow:hidden}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-items-hd{display:flex;' +
      'align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:6px}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-items-title{font-size:20px}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-bagwrap{flex:1;min-height:0;' +
      'display:flex;flex-direction:column}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-bag{flex:1;min-height:0;' +
      'display:flex;flex-direction:column;margin-top:0;padding:8px}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-bag-hd{' +
      'font-size:16px;margin-bottom:2px}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-bag .cbt-trk-kv{' +
      'font-size:13px;line-height:1.35}' +
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-foot{padding:10px 18px}' +
    '#' + PANEL_ID + ' .cbt-trk-restline{font-size:13px;' +
      'color:var(--trk-muted);margin-top:6px}' +
    '#' + PANEL_ID + ' .cbt-trk-hd{padding:14px 16px;' +
      'background:var(--trk-head);' +
      'border-bottom:1px solid var(--trk-border);display:flex;align-items:center;gap:8px}' +
    '#' + PANEL_ID + ' .cbt-trk-hd b{font-size:16px;flex:1}' +
    /* Footer + Back mirror the Auto Complete modal
       (#cbt-afa-foot / .cbt-afa-act): flex-end row,
       13px 18px padding, top border; Back is the dark
       secondary button, 13px/700, 8px 16px, radius 8.
       Theme variables carry both brightness modes
       (light #f8fafc/#fff, dark #161b22/#30363d). */
    '#' + PANEL_ID + ' .cbt-trk-foot{display:flex;justify-content:flex-end;' +
      'gap:9px;padding:13px 18px;background:var(--trk-foot);' +
      'border-top:1px solid var(--trk-border);white-space:nowrap;' +
      'flex-wrap:nowrap;flex-shrink:0}' +
    '#' + PANEL_ID + ' .cbt-trk-back{cursor:pointer;font-size:13px;' +
      'font-weight:700;padding:8px 16px;border-radius:8px;' +
      'border:1.5px solid var(--trk-back-border);' +
      'background:var(--trk-back-bg);color:var(--trk-back-text);' +
      'transition:all .15s;white-space:nowrap}' +
    '#' + PANEL_ID + ' .cbt-trk-back:hover{background:var(--trk-back-hover);' +
      'border-color:var(--trk-back-hover-border,var(--trk-back-border))}' +
    '#' + PANEL_ID + ' .cbt-trk-x{background:none;border:0;color:var(--trk-muted);' +
      'font-size:22px;cursor:pointer;line-height:1}' +
    '#' + PANEL_ID + ' .cbt-trk-in{padding:14px 16px;border-bottom:1px solid var(--trk-border);' +
      'background:var(--trk-surface)}' +
    '#' + PANEL_ID + ' .cbt-trk-row{display:flex;gap:8px;align-items:stretch}' +
    '#' + PANEL_ID + ' input.cbt-trk-q{flex:1;min-width:0;font-size:26px;letter-spacing:6px;' +
      'text-transform:uppercase;font-family:var(--cb-mono,Consolas,monospace);' +
      'padding:8px 12px;border-radius:8px;border:2px solid var(--trk-border2);background:var(--trk-bg);' +
      'color:var(--trk-text);outline:none}' +
    '#' + PANEL_ID + ' input.cbt-trk-q:focus{border-color:var(--trk-accent);' +
      'box-shadow:0 0 0 3px rgba(88,166,255,.14)}' +
    '#' + PANEL_ID + ' .cbt-trk-btn{background:#1f6feb;color:#fff;border:1px solid #1f6feb;' +
      'border-radius:8px;padding:0 14px;font-weight:700;cursor:pointer;font-size:13px}' +
    /* Find mirrors the dashboard Run button (#cbt-afa-btn:
       blue gradient, border, weight, hover/active/focus)
       at Run-menu action-button radius/padding scale,
       full height of the LAST 4 input row. */
    '#' + PANEL_ID + ' .cbt-trk-find{display:inline-flex;align-items:center;' +
      'justify-content:center;align-self:stretch;box-sizing:border-box;' +
      'width:var(--cbt-trk-find-w);min-width:var(--cbt-trk-find-w);' +
      'padding:8px 22px;background:linear-gradient(180deg,#3d87ff 0%,#2979ff 100%);' +
      'border:1.5px solid #1f63d6;border-radius:8px;color:#fff;font-size:15px;' +
      'font-weight:700;letter-spacing:.02em;white-space:nowrap;cursor:pointer;' +
      'box-shadow:0 1px 2px rgba(13,27,42,.16);' +
      'transition:background .15s,box-shadow .15s,transform .1s}' +
    '#' + PANEL_ID + ' .cbt-trk-find:hover{' +
      'background:linear-gradient(180deg,#2f7cf5 0%,#1f63d6 100%);' +
      'border-color:#1a54b8;box-shadow:0 3px 10px rgba(41,121,255,.38);' +
      'transform:translateY(-1px)}' +
    '#' + PANEL_ID + ' .cbt-trk-find:active{transform:translateY(0);' +
      'background:linear-gradient(180deg,#2569d8 0%,#1c58bd 100%);' +
      'box-shadow:0 1px 2px rgba(13,27,42,.2)}' +
    '#' + PANEL_ID + ' .cbt-trk-find:focus-visible{' +
      'outline:2px solid #fff;outline-offset:2px}' +
    '#' + PANEL_ID + ' .cbt-trk-btn.sec{background:var(--trk-border);color:var(--trk-text);border-color:var(--trk-border2)}' +
    '#' + PANEL_ID + ' .cbt-trk-btn[disabled]{opacity:.45;cursor:not-allowed}' +
    /* Refresh data aligned under the Find button: same
       column width (shared --cbt-trk-find-w), same gap as
       the input row, so its right edge lines up with
       Find's right edge; link centered in the column. */
    '#' + PANEL_ID + ' .cbt-trk-meta{margin-top:8px;font-size:12px;color:var(--trk-muted);' +
      'display:flex;gap:8px;align-items:baseline}' +
    '#' + PANEL_ID + ' .cbt-trk-status{flex:1;min-width:0}' +
    '#' + PANEL_ID + ' .cbt-trk-refresh{flex:0 0 var(--cbt-trk-find-w);' +
      'box-sizing:border-box;text-align:center}' +
    '#' + PANEL_ID + ' .cbt-trk-meta a{color:var(--trk-accent)}' +
    /* v23.9.290: body never scrolls - every view
       is sized to fit the modal (flex column,
       min-height:0 so grids fill what is left).
       v23.9.298: the search list inside the body
       is the one exception - it scrolls so its
       rows can stay big; Show item/detail/popup
       still fit without scrolling. */
    '#' + PANEL_ID + ' .cbt-trk-body{flex:1;min-height:0;' +
      'display:flex;flex-direction:column;overflow:hidden;' +
      'padding:12px 16px;background:var(--trk-bg)}' +
    '#' + PANEL_ID + ' .cbt-trk-msg{padding:14px;border-radius:8px;background:var(--trk-surface);' +
      'border:1px solid var(--trk-border);color:var(--trk-text2);font-size:14px}' +
    '#' + PANEL_ID + ' .cbt-trk-msg.warn{background:var(--trk-warn-bg);border-color:var(--trk-warn-border);color:var(--trk-warn-text)}' +
    '#' + PANEL_ID + ' .cbt-trk-msg.err{background:var(--trk-err-bg);border-color:var(--trk-err-border);color:var(--trk-err-text)}' +
    '#' + PANEL_ID + ' .cbt-trk-sec{margin:10px 0 6px;font-size:12px;' +
      'text-transform:uppercase;letter-spacing:1px;color:var(--trk-muted)}' +
    /* v23.9.298: list rows always big (20px font,
       16px vertical padding, 10px gap) in one
       column in the narrow modal, however many
       matches; the list container scrolls instead
       of rows shrinking. Section headings stick
       to the top of the scrolling list; the search
       box and Back footer are outside it. Themed
       scrollbar via --trk-* variables. Show item
       items menu/detail/popup never scroll. */
    '#' + PANEL_ID + ' .cbt-trk-listwrap{flex:1;min-height:0;' +
      'overflow-y:auto;overflow-x:hidden;' +
      'scrollbar-width:thin;' +
      'scrollbar-color:var(--trk-border2) transparent;' +
      'padding-right:4px}' +
    '#' + PANEL_ID + ' .cbt-trk-listwrap::-webkit-scrollbar{' +
      'width:10px}' +
    '#' + PANEL_ID + ' .cbt-trk-listwrap::-webkit-scrollbar-track{' +
      'background:transparent}' +
    '#' + PANEL_ID + ' .cbt-trk-listwrap::-webkit-scrollbar-thumb{' +
      'background:var(--trk-border2);border-radius:5px}' +
    '#' + PANEL_ID + ' .cbt-trk-listwrap .cbt-trk-sec{' +
      'position:sticky;top:0;z-index:1;' +
      'background:var(--trk-bg);margin:0;' +
      'padding:10px 0 6px}' +
    '#' + PANEL_ID + ' .cbt-trk-listgrid{display:grid;' +
      'grid-template-columns:1fr;gap:10px}' +
    '#' + PANEL_ID + ' .cbt-trk-listgrid .cbt-trk-idrow{' +
      'box-sizing:border-box;margin-bottom:0;' +
      'display:flex;align-items:center;' +
      'font-size:20px;padding:16px}' +
    '#' + PANEL_ID + ' .cbt-trk-card{background:var(--trk-surface);border:1px solid var(--trk-border);' +
      'border-radius:10px;padding:12px;margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap}' +
    '#' + PANEL_ID + ' .cbt-trk-card.multi{border-color:var(--trk-accent)}' +
    /* v23.9.277: results list rows show ONLY the ID;
       detail menu is bigger (heading, QR, text).
       v23.9.278: the row ID is the tracking/package
       ID, not the cart number; sized to fit a full
       20-char ID on one line, never truncated. */
    '#' + PANEL_ID + ' .cbt-trk-idrow{background:var(--trk-surface);' +
      'border:1px solid var(--trk-border);border-radius:10px;' +
      'padding:16px;margin-bottom:10px;cursor:pointer;' +
      'font-family:var(--cb-mono,Consolas,monospace);' +
      'font-size:clamp(15px,4.5vw,20px);' +
      'font-weight:700;letter-spacing:1px;color:var(--trk-text);' +
      'white-space:nowrap;overflow:hidden}' +
    '#' + PANEL_ID + ' .cbt-trk-idrow:hover{border-color:var(--trk-accent);' +
      'background:var(--trk-sec-hover)}' +
    '#' + PANEL_ID + ' .cbt-trk-idrow:focus-visible{' +
      'outline:2px solid var(--trk-accent);outline-offset:2px}' +
    /* v23.9.285: matching characters highlighted in
       list rows, same style as the detail heading. */
    '#' + PANEL_ID + ' .cbt-trk-idrow mark{' +
      'background:var(--trk-mark);color:var(--trk-text);' +
      'border-radius:3px;padding:0 2px}' +
    '#' + PANEL_ID + ' .cbt-trk-card.detail{padding:14px;gap:14px;' +
      'flex:1;min-height:0;margin-bottom:0;align-content:flex-start}' +
    '#' + PANEL_ID + ' .cbt-trk-detail-id{flex-basis:100%;' +
      'font-family:var(--cb-mono,Consolas,monospace);' +
      'font-size:clamp(20px,6vw,32px);' +
      'font-weight:800;letter-spacing:1px;color:var(--trk-text);' +
      'white-space:nowrap;overflow:hidden}' +
    '#' + PANEL_ID + ' .cbt-trk-detail-id mark{' +
      'background:var(--trk-mark);color:var(--trk-text);' +
      'border-radius:3px;padding:0 2px}' +
    /* v23.9.302: detail QR vh-capped so the detail
       menu fits the short 62vh cap, no scroll. */
    '#' + PANEL_ID + ' .cbt-trk-qr.big{width:min(200px,20vh);' +
      'min-width:min(200px,20vh);height:min(200px,20vh)}' +
    '#' + PANEL_ID + ' .cbt-trk-card.detail .cbt-trk-id{font-size:20px}' +
    '#' + PANEL_ID + ' .cbt-trk-card.detail .cbt-trk-kv{font-size:14px}' +
    '#' + PANEL_ID + ' .cbt-trk-card.detail .cbt-trk-acts button{' +
      'font-size:13px;padding:7px 12px}' +
    '#' + PANEL_ID + ' .cbt-trk-qr{width:150px;min-width:150px;height:150px;background:#fff;' +
      'border-radius:6px;padding:4px;cursor:zoom-in}' +
    '#' + PANEL_ID + ' .cbt-trk-qr svg{width:100%;height:100%}' +
    '#' + PANEL_ID + ' .cbt-trk-noqr{color:#333;font-size:12px;padding:8px}' +
    '#' + PANEL_ID + ' .cbt-trk-info{flex:1;min-width:0}' +
    '#' + PANEL_ID + ' .cbt-trk-id{font-family:var(--cb-mono,Consolas,monospace);' +
      'font-size:17px;font-weight:700;word-break:break-all;color:var(--trk-text)}' +
    '#' + PANEL_ID + ' .cbt-trk-id mark{background:var(--trk-mark);color:var(--trk-text);' +
      'border-radius:3px;padding:0 2px}' +
    '#' + PANEL_ID + ' .cbt-trk-kv{font-size:12px;color:var(--trk-text2);margin-top:6px;line-height:1.55}' +
    '#' + PANEL_ID + ' .cbt-trk-kv span{color:var(--trk-muted)}' +
    '#' + PANEL_ID + ' .cbt-trk-kv a{color:var(--trk-accent)}' +
    '#' + PANEL_ID + ' .cbt-trk-badge{display:inline-block;font-size:11px;font-weight:700;' +
      'border-radius:4px;padding:1px 6px;margin-right:4px}' +
    '#' + PANEL_ID + ' .b-ok{background:var(--trk-ok-bg);color:var(--trk-ok-text)}' +
    '#' + PANEL_ID + ' .b-mis{background:var(--trk-mis-bg);color:var(--trk-mis-text)}' +
    '#' + PANEL_ID + ' .b-st{background:var(--trk-st-bg);color:var(--trk-st-text)}' +
    '#' + PANEL_ID + ' .cbt-trk-acts{margin-top:8px;display:flex;gap:6px;flex-wrap:wrap}' +
    '#' + PANEL_ID + ' .cbt-trk-acts button{font-size:12px;padding:5px 9px;border-radius:6px}' +
    /* v23.9.283: Show item is blue like Find/Copy ID
       (same blue gradient + border as .cbt-trk-find). */
    '#' + PANEL_ID + ' .cbt-trk-showitem{' +
      'background:linear-gradient(180deg,#3d87ff 0%,#2979ff 100%);' +
      'border:1.5px solid #1f63d6;color:#fff;font-weight:700}' +
    '#' + PANEL_ID + ' .cbt-trk-showitem:hover{' +
      'background:linear-gradient(180deg,#2f7cf5 0%,#1f63d6 100%);' +
      'border-color:#1a54b8}' +
    /* v23.9.293: "Package" button in the items
       heading - blue like Show item/Find, compact so
       the heading row keeps the no-scroll fit;
       heading margin trimmed to pay.
       v23.9.295: sits between the item count and the
       package ID (no margin-left:auto). */
    '#' + PANEL_ID + '.cbt-trk-wide .cbt-trk-items-hd{' +
      'margin-bottom:4px}' +
    '#' + PANEL_ID + ' .cbt-trk-packagebtn{' +
      'align-self:center;flex:0 0 auto;' +
      'background:linear-gradient(180deg,#3d87ff 0%,#2979ff 100%);' +
      'border:1.5px solid #1f63d6;border-radius:8px;color:#fff;' +
      'font-size:13px;font-weight:700;line-height:1.2;' +
      'padding:4px 12px;cursor:pointer;white-space:nowrap}' +
    '#' + PANEL_ID + ' .cbt-trk-packagebtn:hover{' +
      'background:linear-gradient(180deg,#2f7cf5 0%,#1f63d6 100%);' +
      'border-color:#1a54b8}' +
    /* v23.9.283: items menu heading (own menu). */
    '#' + PANEL_ID + ' .cbt-trk-items-hd{margin-bottom:10px}' +
    '#' + PANEL_ID + ' .cbt-trk-items-title{font-size:20px;' +
      'font-weight:800;color:var(--trk-text)}' +
    '#' + PANEL_ID + ' .cbt-trk-items-count{color:var(--trk-accent)}' +
    '#' + PANEL_ID + ' .cbt-trk-items-id{' +
      'font-family:var(--cb-mono,Consolas,monospace);font-size:15px;' +
      'font-weight:700;color:var(--trk-muted);min-width:0;' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' +
      'margin-top:2px}' +
    '#' + PANEL_ID + ' .cbt-trk-bagwrap{flex-basis:100%;margin-top:4px}' +
    '#' + PANEL_ID + ' .cbt-trk-bag{background:var(--trk-bg);border:1px solid var(--trk-border2);' +
      'border-radius:8px;padding:12px;margin-top:6px}' +
    '#' + PANEL_ID + ' .cbt-trk-bag-hd{font-size:16px;margin-bottom:6px}' +
    '#' + PANEL_ID + ' .cbt-trk-bag .cbt-trk-kv{font-size:14px}' +
    /* v23.9.280: detail item rows scroll inside a
       capped box instead of expanding the menu.
       v23.9.288: the Item menu grid does NOT
       scroll - it fills the remaining modal height
       and every box is even (1fr columns set
       inline by tier, 1fr rows), sized so all
       items fit one full photo. */
    '#' + PANEL_ID + ' .cbt-trk-items{display:grid;gap:10px;' +
      'overflow:hidden}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid{flex:1;min-height:0;' +
      'grid-auto-rows:1fr;align-items:stretch;margin-top:8px}' +
    /* Tier sizes: QR (vh-capped so short screens
       still fit), name/sub/qty fonts, card padding,
       name line clamp. Photo scales off the QR. */
    '#' + PANEL_ID + ' .cbt-trk-tier-t1{--trk-qr:min(150px,26vh);' +
      '--trk-nm:24px;--trk-sub:16px;--trk-binfs:18px;--trk-qty:32px;' +
      '--trk-qtysub:18px;--trk-pad:16px;--trk-lines:3}' +
    '#' + PANEL_ID + ' .cbt-trk-tier-t2{--trk-qr:min(140px,24vh);' +
      '--trk-nm:22px;--trk-sub:16px;--trk-binfs:18px;--trk-qty:30px;' +
      '--trk-qtysub:17px;--trk-pad:14px;--trk-lines:3}' +
    '#' + PANEL_ID + ' .cbt-trk-tier-t3{--trk-qr:min(86px,10.75vh);' +
      '--trk-nm:19px;--trk-sub:15px;--trk-binfs:17px;--trk-qty:28px;' +
      '--trk-qtysub:15px;--trk-pad:9px;--trk-lines:2}' +
    '#' + PANEL_ID + ' .cbt-trk-tier-t4{--trk-qr:min(42px,5.5vh);' +
      '--trk-nm:16px;--trk-sub:14px;--trk-binfs:16px;--trk-qty:24px;' +
      '--trk-qtysub:13px;--trk-pad:7px;--trk-lines:2}' +
    '#' + PANEL_ID + ' .cbt-trk-tier-t5{--trk-qr:min(34px,4.25vh);' +
      '--trk-nm:14px;--trk-sub:13px;--trk-binfs:15px;--trk-qty:20px;' +
      '--trk-qtysub:11px;--trk-pad:6px;--trk-lines:1}' +
    '#' + PANEL_ID + ' .cbt-trk-tier-t6{--trk-qr:min(22px,2.75vh);' +
      '--trk-nm:13px;--trk-sub:12px;--trk-binfs:14px;--trk-qty:17px;' +
      '--trk-qtysub:10px;--trk-pad:4px;--trk-lines:1}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-item{' +
      'height:100%;overflow:hidden;gap:6px;padding:var(--trk-pad)}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-aqr{' +
      'width:var(--trk-qr);min-width:var(--trk-qr);height:var(--trk-qr)}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-item img{' +
      'width:calc(var(--trk-qr)*.76);min-width:calc(var(--trk-qr)*.76);' +
      'height:calc(var(--trk-qr)*.76)}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-item-t .nm{' +
      'font-size:var(--trk-nm);display:-webkit-box;' +
      '-webkit-box-orient:vertical;-webkit-line-clamp:var(--trk-lines);' +
      'line-clamp:var(--trk-lines);overflow:hidden}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-item-t .sub{' +
      'font-size:var(--trk-sub)}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-qty{' +
      'font-size:var(--trk-qty)}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-qty small{' +
      'font-size:var(--trk-qtysub)}' +
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-item-foot{' +
      'margin-top:auto}' +
    /* v23.9.294: Bin in the exact same place on every
       card - fixed-height ASIN line, then fixed-height
       Bin line (white, bold 800, bigger than ASIN);
       qty right-aligned on the Bin line. */
    '#' + PANEL_ID + ' .cbt-trk-items-grid .cbt-trk-item-t .sub{' +
      'margin-top:0}' +
    '#' + PANEL_ID + ' .cbt-trk-asinrow{' +
      'height:calc(var(--trk-sub,15px)*1.45);' +
      'line-height:1.45;white-space:nowrap;overflow:hidden;' +
      'text-overflow:ellipsis}' +
    '#' + PANEL_ID + ' .cbt-trk-bin{' +
      'height:calc(var(--trk-binfs,17px)*1.35);line-height:1.35;' +
      'font-size:var(--trk-binfs,17px);font-weight:800;' +
      'letter-spacing:.2px;color:var(--trk-bincol,#ffffff);' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    /* v23.9.290: no scroll caps or scrollbars
       anywhere in Search Package - detail items
       use the even grid above. */
    /* v23.9.286: each item is a rectangle card in
       the grid (full column width); click pops it
       up big in the middle of the screen. */
    '#' + PANEL_ID + ' .cbt-trk-item{display:flex;flex-direction:column;' +
      'gap:8px;width:100%;box-sizing:border-box;cursor:pointer;' +
      'background:var(--trk-surface);' +
      'border:1px solid var(--trk-border2);border-radius:10px;' +
      'padding:12px;margin:0}' +
    '#' + PANEL_ID + ' .cbt-trk-item:hover{border-color:var(--trk-accent)}' +
    '#' + PANEL_ID + ' .cbt-trk-item:focus-visible{' +
      'outline:2px solid var(--trk-accent);outline-offset:2px}' +
    '#' + PANEL_ID + ' .cbt-trk-item-top{display:flex;gap:10px;' +
      'align-items:center;flex:0 0 auto}' +
    '#' + PANEL_ID + ' .cbt-trk-item-foot{display:flex;gap:8px;' +
      'align-items:flex-end;justify-content:space-between;' +
      'margin-top:auto;padding-top:4px;flex:0 0 auto}' +
    '#' + PANEL_ID + ' .cbt-trk-item img{width:88px;min-width:88px;height:88px;object-fit:contain;' +
      'background:#fff;border-radius:6px}' +
    '#' + PANEL_ID + ' .cbt-trk-aqr{width:116px;min-width:116px;height:116px;background:#fff;' +
      'border-radius:6px;padding:3px;cursor:zoom-in}' +
    '#' + PANEL_ID + ' .cbt-trk-aqr svg{width:100%;height:100%;pointer-events:none}' +
    '#' + PANEL_ID + ' .cbt-trk-item-t{flex:1;min-width:0;' +
      'min-height:0;display:flex;flex-direction:column}' +
    '#' + PANEL_ID + ' .cbt-trk-item-t .nm{font-size:16px;font-weight:600;' +
      'line-height:1.35;color:var(--trk-text)}' +
    '#' + PANEL_ID + ' .cbt-trk-item-t .sub{font-size:13px;line-height:1.45;' +
      'margin-top:4px;color:var(--trk-muted);min-width:0}' +
    '#' + PANEL_ID + ' .cbt-trk-item-t .sub a{color:var(--trk-accent)}' +
    '#' + PANEL_ID + ' .cbt-trk-item-t .asin{color:var(--trk-text);' +
      'font-family:var(--cb-mono,Consolas,monospace)}' +
    '#' + PANEL_ID + ' .bad{color:var(--trk-bad)} #' + PANEL_ID + ' .warn-t{color:var(--trk-warnt)}' +
    '#' + PANEL_ID + ' .cbt-trk-qty{font:700 24px var(--cb-mono,Consolas,monospace);' +
      'color:var(--trk-accent);white-space:nowrap}' +
    '#' + PANEL_ID + ' .cbt-trk-qty small{font-size:14px;color:var(--trk-muted)}' +
    '#cbt-trk-zoom{position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:100000;' +
      'display:flex;align-items:center;justify-content:center;flex-direction:column;' +
      'gap:12px;cursor:zoom-out}' +
    '#cbt-trk-zoom .z{background:#fff;padding:14px;border-radius:10px;' +
      'width:min(70vh,90vw);height:min(70vh,90vw)}' +
    '#cbt-trk-zoom .z svg{width:100%;height:100%}' +
    '#cbt-trk-zoom .t{color:#e6edf3;font:700 28px var(--cb-mono,Consolas,monospace);' +
      'letter-spacing:2px}' +
    /* v23.9.286: clicked item pops up BIG in the
       middle of the screen - centered overlay
       above the modal, inside the panel so the
       --trk-* brightness variables apply. */
    '#' + PANEL_ID + ' .cbt-trk-itempop{position:fixed;inset:0;' +
      'z-index:100001;display:flex;align-items:center;' +
      'justify-content:center;gap:12px;padding:16px;' +
      'background:var(--trk-backdrop)}' +
    /* v23.9.292: card leaves room for the left/right
       arrow buttons beside it (52px each + gaps). */
    '#' + PANEL_ID + ' .cbt-trk-itempop-card{position:relative;' +
      'width:min(520px,calc(94vw - 120px));max-height:94vh;' +
      'overflow:hidden;' +
      'box-sizing:border-box;background:var(--trk-bg);' +
      'color:var(--trk-text);border:1px solid var(--trk-border2);' +
      'border-radius:12px;padding:20px;' +
      'box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-x{position:absolute;top:8px;' +
      'right:12px;background:none;border:0;color:var(--trk-muted);' +
      'font-size:26px;cursor:pointer;line-height:1}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-top{display:flex;gap:16px;' +
      'align-items:center;flex-wrap:wrap}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-qr{width:min(260px,36vh);' +
      'min-width:min(260px,36vh);height:min(260px,36vh);' +
      'background:#fff;border-radius:8px;padding:6px}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-qr svg{width:100%;height:100%}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-card img{width:min(160px,22vh);' +
      'min-width:min(160px,22vh);height:min(160px,22vh);object-fit:contain;' +
      'background:#fff;border-radius:8px}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-nm{font-size:20px;' +
      'font-weight:700;line-height:1.35;margin-top:14px;' +
      'display:-webkit-box;-webkit-box-orient:vertical;' +
      '-webkit-line-clamp:3;line-clamp:3;overflow:hidden}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-sub{font-size:15px;' +
      'line-height:1.5;margin-top:6px;color:var(--trk-muted)}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-sub a{color:var(--trk-accent)}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-sub .asin{color:var(--trk-text);' +
      'font-family:var(--cb-mono,Consolas,monospace)}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-bin{font-size:18px;' +
      'font-weight:800;letter-spacing:.2px;' +
      'color:var(--trk-bincol,#ffffff);margin-top:2px}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-qty{font:700 34px ' +
      'var(--cb-mono,Consolas,monospace);color:var(--trk-accent);' +
      'margin-top:8px}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-qty small{font-size:18px;' +
      'color:var(--trk-muted)}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-kv{font-size:14px;' +
      'color:var(--trk-text2);margin-top:10px;line-height:1.55}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-kv span{color:var(--trk-muted)}' +
    /* v23.9.292: left/right arrows beside the popup
       card, vertically centered, dashboard style,
       brightness following; disabled (greyed) at the
       first/last item - no wrap. Position "n / total"
       bottom-right of the card. */
    '#' + PANEL_ID + ' .cbt-trk-itempop-nav{flex:0 0 auto;' +
      'width:52px;height:52px;border-radius:50%;cursor:pointer;' +
      'background:var(--trk-surface);color:var(--trk-text);' +
      'border:1.5px solid var(--trk-border2);font-size:32px;' +
      'font-weight:700;line-height:1;display:flex;' +
      'align-items:center;justify-content:center;' +
      'box-shadow:0 8px 24px rgba(0,0,0,.45);transition:all .15s}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-nav:hover:not(:disabled){' +
      'background:var(--trk-sec-hover)}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-nav:disabled{opacity:.3;' +
      'cursor:default;box-shadow:none}' +
    '#' + PANEL_ID + ' .cbt-trk-itempop-pos{position:absolute;' +
      'bottom:12px;right:16px;font-size:15px;font-weight:700;' +
      'color:var(--trk-muted)}';

    /* ---------------- panel ---------------- */
    var panel = null, input = null, body = null, meta = null;
    var styleEl = null;
    var runSeq = 0;
    /* v23.9.277: 'list' (ID rows) or 'detail'
       (one package's own bigger menu); last search
       results are kept so Back can re-render the list
       without refetching. v23.9.283 adds 'items'
       (Show item's own menu) and remembers the open
       detail so Back from items re-renders it. */
    var cbtTrkView = 'list';
    var cbtTrkResults = null;
    var cbtTrkDetail = null;
    /* v23.9.281: bumped whenever the detail menu is
       left/replaced so an in-flight HWMS lookup can
       never paint stale items. */
    var cbtTrkBagSeq = 0;
    /* v23.9.286: last HWMS bag result (item cards
       index into it for the big popup) and the
       popup element while it is open. */
    var cbtTrkBagRes = null;
    var cbtTrkItemPop = null;
    /* v23.9.292: flat bag items in grid order plus the
       popup's current index into them (arrows move it,
       clamped at both ends - never wraps). */
    var cbtTrkItemPopFlat = [];
    var cbtTrkItemPopIdx = -1;
    var AUTO_SEARCH_MS = 250;  /* typing debounce, no Enter needed */
    var cbtTrkAutoTimer = null;
    function cbtTrkCancelAutoSearch() {
      if (cbtTrkAutoTimer) {
        clearTimeout(cbtTrkAutoTimer);
        cbtTrkAutoTimer = null;
      }
    }

    function cbtTrkBuildPanel() {
      styleEl = document.createElement('style');
      styleEl.id = 'cbt-trk-style';
      styleEl.textContent = CBT_TRK_CSS;
      (document.head || document.documentElement).appendChild(styleEl);
      panel = document.createElement('div');
      panel.id = PANEL_ID;
      panel.innerHTML =
        '<div class="cbt-trk-modal">' +
        '<div class="cbt-trk-hd"><b>Search Package</b>' +
          '<button class="cbt-trk-x" title="Close (Esc)">×</button></div>' +
        '<div class="cbt-trk-in">' +
          '<div class="cbt-trk-row">' +
            '<input class="cbt-trk-q" maxlength="20" placeholder="LAST 4" ' +
              'autocomplete="off" spellcheck="false">' +
            '<button type="button" class="cbt-trk-btn cbt-trk-find" ' +
              'data-a="go">Find</button>' +
          '</div>' +
          '<div class="cbt-trk-meta"><span class="cbt-trk-status">' +
            'Enter the 4 characters the DP gives you.</span>' +
            '<span class="cbt-trk-refresh">' +
            '<a href="#" data-a="refresh">Refresh data</a></span></div>' +
        '</div>' +
        '<div class="cbt-trk-body"></div>' +
        '<div class="cbt-trk-foot">' +
          '<button type="button" class="cbt-trk-back" ' +
            'data-a="back">Back</button></div></div>';
      document.body.appendChild(panel);
      input = panel.querySelector('.cbt-trk-q');
      body = panel.querySelector('.cbt-trk-body');
      meta = panel.querySelector('.cbt-trk-status');
      panel.querySelector('.cbt-trk-x').onclick = cbtTrkClosePanel;
      panel.addEventListener('click', cbtTrkOnPanelClick);
      panel.addEventListener('keydown', function (e) {
        /* v23.9.286: Esc closes the big item popup
           only, not the whole modal. */
        if (e.key === 'Escape' && cbtTrkItemPop) {
          e.preventDefault();
          e.stopPropagation();
          cbtTrkCloseItemPop();
          return;
        }
        /* v23.9.292: Left/Right arrows move through
           the items while the popup is open (clamped,
           no wrap); stopPropagation so the document
           handler does not move a second step. */
        if (cbtTrkItemPop &&
            (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          e.stopPropagation();
          cbtTrkNavItemPop(e.key === 'ArrowRight' ? 1 : -1);
          return;
        }
        var row = e.target.closest ?
          e.target.closest('.cbt-trk-idrow') : null;
        if (row && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          cbtTrkOpenDetail(row.dataset.group,
            parseInt(row.dataset.idx, 10));
          return;
        }
        /* v23.9.286: Enter/Space on an item card
           pops it up big (not when the key is on a
           link/button inside the card). */
        var card = e.target.closest ?
          e.target.closest('.cbt-trk-item') : null;
        if (card && (e.key === 'Enter' || e.key === ' ') &&
            !(e.target.closest &&
              e.target.closest('a,button'))) {
          e.preventDefault();
          cbtTrkOpenItemPop(parseInt(card.dataset.list, 10),
            card.dataset.other === '1',
            parseInt(card.dataset.idx, 10));
        }
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          cbtTrkCancelAutoSearch();
          cbtTrkRun();
        }
        if (e.key === 'Escape') {
          if (cbtTrkItemPop) cbtTrkCloseItemPop();
          else cbtTrkClosePanel();
        }
      });
      input.addEventListener('input', function () {
        input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        cbtTrkCancelAutoSearch();
        if (input.value.length < 3) {
          /* No letters (or under 3): nothing shows up.
             Clear stale results at once and bump runSeq so
             a search already in flight cannot repaint. */
          runSeq++;
          cbtTrkBagSeq++;
          cbtTrkCloseItemPop();
          cbtTrkSetWide(false);
          cbtTrkView = 'list';
          cbtTrkResults = null;
          cbtTrkDetail = null;
          if (body) body.innerHTML = '';
          return;
        }
        /* Automatic search: no Enter/Find press needed.
           One debounce timeout, reset per keystroke; the
           run reads the input when it fires, so fast
           typing searches only the final query. */
        cbtTrkAutoTimer = setTimeout(function () {
          cbtTrkAutoTimer = null;
          cbtTrkRun();
        }, AUTO_SEARCH_MS);
      });
    }
    /* v23.9.288: wide modal only in the Item menu
       (full-photo fit); every other view is the
       normal modal size. */
    function cbtTrkSetWide(on) {
      if (panel) panel.classList.toggle('cbt-trk-wide', !!on);
    }
    function cbtTrkOpenPanel() {
      if (!cbtTrkIsStorePage()) return;
      cbtTrkRemoveStaleTab();
      if (!panel) cbtTrkBuildPanel();
      /* Angular may have removed the panel/style on a
         re-render; put them back so 'open' is visible. */
      if (styleEl && !styleEl.isConnected) {
        (document.head || document.documentElement)
          .appendChild(styleEl);
      }
      if (document.body && panel.parentNode !== document.body) {
        document.body.appendChild(panel);
      }
      panel.classList.add('open');
      cbtTrkSetWide(false);
      /* Brightness follows the dashboard: re-apply the
         current theme on open (theme toggle updates it
         live via applyPopupTheme's popup list). */
      if (typeof applyPopupTheme === 'function') {
        try { applyPopupTheme(); } catch (eTheme) {}
      } else {
        var _dark = true;
        try {
          var _v = localStorage.getItem('cbt_dark');
          _dark = _v !== 'false' && _v !== '0';
        } catch (eTheme2) {}
        panel.classList.toggle('cbt-dark', _dark);
      }
      /* Back button size follows the dashboard scale:
         apply the footer zoom on open too (the panel may
         have been built after the last applyUiScale). */
      if (typeof applyUiScale === 'function') {
        try { applyUiScale(); } catch (eScale) {}
      }
      /* v23.9.282: every open starts clear - empty
         search bar (LAST 4 placeholder), empty
         results, list view, never the old search,
         leftover detail, or items. Bumping both
         sequence guards also stops anything still
         in flight from repainting into this open. */
      cbtTrkCancelAutoSearch();
      cbtTrkCloseItemPop();
      input.value = '';
      cbtTrkView = 'list';
      cbtTrkResults = null;
      cbtTrkDetail = null;
      runSeq++;
      cbtTrkBagSeq++;
      if (body) body.innerHTML = '';
      setTimeout(function () { input.focus(); input.select(); }, 60);
      cbtTrkGetPackages(false).then(function (l) {
        cbtTrkSetMeta(l.length.toLocaleString() + ' packages loaded · ' +
          new Date(cache.at).toLocaleTimeString());
      }).catch(function () {});
    }
    function cbtTrkClosePanel() {
      /* v23.9.282: closing cancels the pending
         auto-search and invalidates any in-flight
         search/lookup, so nothing repaints after
         exit or into the next (clear) open. */
      cbtTrkCancelAutoSearch();
      cbtTrkCloseItemPop();
      runSeq++;
      cbtTrkBagSeq++;
      cbtTrkView = 'list';
      cbtTrkDetail = null;
      cbtTrkSetWide(false);
      if (panel) panel.classList.remove('open');
    }
    function cbtTrkIsOpen() {
      return !!(panel && panel.classList.contains('open'));
    }
    function cbtTrkSetMeta(t) { if (meta) meta.textContent = t; }

    function cbtTrkOnPanelClick(e) {
      /* Backdrop click (the overlay itself, outside the centered
         card) closes; clicks inside the card never do. */
      if (e.target === panel) { cbtTrkClosePanel(); return; }
      /* v23.9.286: big item popup - outside click or
         X closes it only; copy inside still works;
         other clicks inside never fall through. */
      if (cbtTrkItemPop) {
        if (e.target === cbtTrkItemPop) {
          cbtTrkCloseItemPop();
          return;
        }
        var pa = e.target.closest ?
          e.target.closest('[data-a]') : null;
        if (pa && pa.dataset.a === 'itempop-close') {
          e.preventDefault();
          cbtTrkCloseItemPop();
          return;
        }
        if (pa && (pa.dataset.a === 'itempop-prev' ||
            pa.dataset.a === 'itempop-next')) {
          e.preventDefault();
          if (!pa.disabled) {
            cbtTrkNavItemPop(
              pa.dataset.a === 'itempop-next' ? 1 : -1);
          }
          return;
        }
        if (pa && pa.dataset.a === 'copy') {
          e.preventDefault();
          cbtTrkCopy(pa.dataset.id, pa);
          return;
        }
        if (e.target.closest &&
            e.target.closest('.cbt-trk-itempop')) return;
      }
      var a = e.target.closest ? e.target.closest('[data-a]') : null;
      if (!a) {
        var qr = e.target.closest ? e.target.closest('.cbt-trk-qr') : null;
        if (qr) cbtTrkZoom(qr.dataset.id);
        return;
      }
      e.preventDefault();
      var act = a.dataset.a, id = a.dataset.id;
      if (act === 'back') {
        /* v23.9.284: Back goes items menu -> detail
           menu -> ID list -> Run menu. From the list
           view (empty or with results) Back closes
           Search Package and opens the Run menu
           (Cart Actions) at the user's request
           (Dec 24, 2026); X/Esc/backdrop still close
           to the dashboard only. */
        if (cbtTrkView === 'items') cbtTrkShowDetail();
        else if (cbtTrkView === 'detail') cbtTrkShowList();
        else {
          cbtTrkClosePanel();
          if (typeof _cbtTrkBackHook === 'function') {
            try { _cbtTrkBackHook(); } catch (eTrkBack) {}
          }
        }
        return;
      }
      if (act === 'items') { cbtTrkOpenItems(id); return; }
      if (act === 'package') {
        /* v23.9.293: "Package" button in the items
           heading brings him back to the detail menu
           (QR code + details), same as Back. */
        if (cbtTrkView === 'items') cbtTrkShowDetail();
        return;
      }
      if (act === 'itempop') {
        cbtTrkOpenItemPop(parseInt(a.dataset.list, 10),
          a.dataset.other === '1',
          parseInt(a.dataset.idx, 10));
        return;
      }
      if (act === 'detail') {
        cbtTrkOpenDetail(a.dataset.group, parseInt(a.dataset.idx, 10));
        return;
      }
      if (act === 'go') { cbtTrkCancelAutoSearch(); cbtTrkRun(); }
      if (act === 'refresh') {
        cbtTrkCancelAutoSearch();
        cbtTrkSetMeta('Refreshing…');
        cbtTrkRun(true);
      }
      if (act === 'copy') cbtTrkCopy(id, a);
      if (act === 'zoom') cbtTrkZoom(id);
      if (act === 'grid') {
        location.href = '/store/' + storeId + '/packages#trk=' + encodeURIComponent(id);
      }
    }

    /* v23.9.291: the detail menu shows only the QR
       code and its details, so opening it only
       PREFETCHES the bag in the background (nothing
       renders there); "Show item" opens the items
       menu, whose loader paints the grid. The
       sequence guard means only the lookup for the
       view currently on screen may paint. A cached
       result paints synchronously in the items menu
       (no refetch flash); prefetch errors are
       swallowed here and surface in the items menu. */
    function cbtTrkLoadBag(id) {
      var seq = ++cbtTrkBagSeq;
      var wrap = body ? body.querySelector('.cbt-trk-bagwrap') : null;
      if (!wrap) {
        cbtTrkGetBag(id).catch(function () {});
        return;
      }
      function paint(res) {
        if (seq !== cbtTrkBagSeq) return;
        if (cbtTrkView !== 'detail' && cbtTrkView !== 'items') return;
        cbtTrkBagRes = res;
        wrap.innerHTML = cbtTrkBagHtml(res, cbtTrkView);
        var countEl = body.querySelector('.cbt-trk-items-count');
        if (countEl) {
          var n = res.lists.reduce(function (a, l) {
            return a + l.items.length;
          }, 0);
          countEl.textContent = ' · ' + n + ' item' + (n === 1 ? '' : 's');
        }
      }
      if (bagCache[id]) { paint(bagCache[id]); return; }
      wrap.innerHTML = '<div class="cbt-trk-msg">Looking up ' + cbtTrkEsc(id) +
        ' on HWMS…</div>';
      cbtTrkGetBag(id).then(paint).catch(function (e) {
        if (seq === cbtTrkBagSeq &&
            (cbtTrkView === 'detail' || cbtTrkView === 'items')) {
          cbtTrkBagRes = null;
          wrap.innerHTML = '<div class="cbt-trk-msg err">' + cbtTrkEsc(e.message) +
            '<br><a href="' + HWMS + '/search?TRACKING_ID=' + encodeURIComponent(id) +
            '" target="_blank">Open this tracking code on HWMS</a></div>';
        }
      });
    }

    /* v23.9.286: clicked item pops up BIG in the
       middle of the screen - centered overlay
       above the modal with a 260px ASIN QR, big
       photo, name, ASIN + copy, Bin, quantity and
       bag/location info, all clear. X, outside
       click, or Esc closes the popup only.
       v23.9.292: left/right arrow buttons beside
       the card (and keyboard Left/Right) move to
       the previous/next bag item in grid order,
       updating the popup in place. NO wrap: at
       the last item the right arrow is disabled
       and it stays there until he moves back;
       the left arrow is disabled at the first
       item. A "n / total" indicator shows the
       position. Rest-of-list items are a summary
       line only (not in the grid), so arrows
       navigate the bag items only. */
    function cbtTrkCloseItemPop() {
      cbtTrkItemPopFlat = [];
      cbtTrkItemPopIdx = -1;
      if (!cbtTrkItemPop) return;
      var el = cbtTrkItemPop;
      cbtTrkItemPop = null;
      if (el.parentNode) el.parentNode.removeChild(el);
      else if (el.remove) el.remove();
    }
    function cbtTrkNavItemPop(dir) {
      if (!cbtTrkItemPop || !cbtTrkItemPopFlat.length) return;
      var next = cbtTrkItemPopIdx + (dir > 0 ? 1 : -1);
      /* Clamp, never wrap: pressing right on the
         last item (or left on the first) stays put. */
      if (next < 0) next = 0;
      if (next > cbtTrkItemPopFlat.length - 1) {
        next = cbtTrkItemPopFlat.length - 1;
      }
      if (next === cbtTrkItemPopIdx) return;
      cbtTrkItemPopIdx = next;
      cbtTrkRenderItemPop();
    }
    function cbtTrkRenderItemPop() {
      var entry = cbtTrkItemPopFlat[cbtTrkItemPopIdx];
      if (!cbtTrkItemPop || !entry) return;
      var l = entry.l, i = entry.i;
      var total = cbtTrkItemPopFlat.length;
      var atFirst = cbtTrkItemPopIdx <= 0;
      var atLast = cbtTrkItemPopIdx >= total - 1;
      cbtTrkItemPop.innerHTML =
        '<button type="button" ' +
          'class="cbt-trk-itempop-nav cbt-trk-itempop-prev" ' +
          'data-a="itempop-prev" title="Previous item (Left arrow)" ' +
          'aria-label="Previous item"' +
          (atFirst ? ' disabled aria-disabled="true"' : '') +
          '>\u2039</button>' +
        '<div class="cbt-trk-itempop-card">' +
        '<div class="cbt-trk-itempop-pos">' +
          (cbtTrkItemPopIdx + 1) + ' / ' + total + '</div>' +
        '<button type="button" class="cbt-trk-itempop-x" ' +
          'data-a="itempop-close" title="Close (Esc)">×</button>' +
        '<div class="cbt-trk-itempop-top">' +
          '<div class="cbt-trk-itempop-qr">' + cbtTrkQrSvg(i.asin) + '</div>' +
          '<img src="https://m.media-amazon.com/images/P/' + cbtTrkEsc(i.asin) +
            '.01._SCLZZZZZZZ_SX320_.jpg" ' +
            'onerror="this.style.visibility=\'hidden\'">' +
        '</div>' +
        '<div class="cbt-trk-itempop-nm">' + cbtTrkEsc(i.title) + '</div>' +
        '<div class="cbt-trk-itempop-sub"><b class="asin">' +
          cbtTrkEsc(i.asin) + '</b> ' +
          '<a href="#" data-a="copy" data-id="' + cbtTrkEsc(i.asin) +
            '">copy</a>' +
          (i.shorted ? ' · <b class="bad">' + cbtTrkEsc(i.shorted) +
            ' shorted</b>' : '') +
          (i.toPick ? ' · <b class="warn-t">' + cbtTrkEsc(i.toPick) +
            ' still to pick</b>' : '') +
        '</div>' +
        '<div class="cbt-trk-itempop-bin">Bin ' +
          cbtTrkEsc(i.bins.join(', ') || '—') + '</div>' +
        '<div class="cbt-trk-itempop-qty">' +
          cbtTrkEsc(i.picked == null ? '—' : i.picked) +
          '<small>/' + cbtTrkEsc(i.requested != null ? i.requested :
            (i.total != null ? i.total : '—')) + '</small></div>' +
        '<div class="cbt-trk-itempop-kv">' +
          '<span>Bag (scannable):</span> ' +
            cbtTrkEsc(l.bag.scannableId || '—') + '<br>' +
          '<span>Last bag location:</span> ' +
            cbtTrkEsc(l.bag.location || '—') +
            (l.zone ? ' &nbsp; <span>Zone:</span> ' + cbtTrkEsc(l.zone) : '') +
            (l.status ? ' &nbsp; <span>Status:</span> ' +
              cbtTrkEsc(l.status) : '') + '<br>' +
          '<span>Slammed by:</span> ' +
            cbtTrkEsc(l.bag.slamAssociateId || l.picker || '—') +
        '</div></div>' +
        '<button type="button" ' +
          'class="cbt-trk-itempop-nav cbt-trk-itempop-next" ' +
          'data-a="itempop-next" title="Next item (Right arrow)" ' +
          'aria-label="Next item"' +
          (atLast ? ' disabled aria-disabled="true"' : '') +
          '>\u203a</button>';
    }
    function cbtTrkOpenItemPop(li, other, ii) {
      if (!panel || !cbtTrkBagRes) return;
      var l = cbtTrkBagRes.lists[li];
      if (!l) return;
      var i = (other ? l.otherItems : l.items)[ii];
      if (!i) return;
      cbtTrkCloseItemPop();
      if (other) {
        /* Rest-of-list is a summary line only, never
           a card; if reached anyway it stands alone
           (both arrows disabled, 1 / 1). */
        cbtTrkItemPopFlat = [{ l: l, i: i }];
        cbtTrkItemPopIdx = 0;
      } else {
        /* Every bag item across lists, in grid order. */
        cbtTrkItemPopFlat = [];
        cbtTrkItemPopIdx = 0;
        cbtTrkBagRes.lists.forEach(function (list, listIdx) {
          list.items.forEach(function (item, itemIdx) {
            if (listIdx === li && itemIdx === ii) {
              cbtTrkItemPopIdx = cbtTrkItemPopFlat.length;
            }
            cbtTrkItemPopFlat.push({ l: list, i: item });
          });
        });
      }
      var el = document.createElement('div');
      el.className = 'cbt-trk-itempop';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      panel.appendChild(el);
      cbtTrkItemPop = el;
      cbtTrkRenderItemPop();
    }

    function cbtTrkZoom(id) {
      var old = document.getElementById('cbt-trk-zoom');
      if (old) old.remove();
      var z = document.createElement('div');
      z.id = 'cbt-trk-zoom';
      z.innerHTML = '<div class="z">' + cbtTrkQrSvg(id) + '</div>' +
        '<div class="t">' + cbtTrkEsc(id) + '</div>' +
        '<div style="color:#8b99aa;font-size:13px">Click anywhere / Esc to close</div>';
      z.onclick = function () { z.remove(); };
      document.addEventListener('keydown', function k(ev) {
        if (ev.key === 'Escape') {
          z.remove();
          document.removeEventListener('keydown', k);
        }
      });
      document.body.appendChild(z);
    }

    /* v23.9.278: the list shows ONLY the tracking /
       package ID (Scannable Id) - never the cart
       number (the cart stays in the detail Location
       line). */
    function cbtTrkRow(p, group, idx, q) {
      return '<div class="cbt-trk-idrow" role="button" tabindex="0" ' +
        'data-a="detail" data-group="' + group + '" data-idx="' + idx +
        '" title="Show details">' +
        cbtTrkHighlight(p.scannableId, q) + '</div>';
    }
    function cbtTrkListHtml(res) {
      var q = res.q, exact = res.exact, partial = res.partial;
      /* v23.9.298: one column of always-big rows;
         the list scrolls when there are many
         matches instead of rows shrinking. */
      var grid = function (arr, group) {
        return '<div class="cbt-trk-listgrid">' +
          arr.slice(0, MAX_SHOW).map(function (p, i) {
            return cbtTrkRow(p, group, i, q);
          }).join('') + '</div>';
      };
      var html = '<div class="cbt-trk-listwrap">';
      if (exact.length === 1) {
        html += '<div class="cbt-trk-sec">1 match ending in ' +
          cbtTrkEsc(q) + '</div>' + grid(exact, 'exact');
      } else if (exact.length > 1) {
        html += '<div class="cbt-trk-sec"><b>' + exact.length +
          ' packages</b> end in <b>' + cbtTrkEsc(q) +
          '</b> — tap an ID, newest first</div>';
        html += grid(exact, 'exact');
      }
      if (partial.length) {
        html += '<div class="cbt-trk-sec">' +
          (exact.length ? 'Also contains' : 'No ID ends in') + ' ' +
          cbtTrkEsc(q) +
          (exact.length ? '' : ' — these contain it somewhere') +
          ' (' + partial.length + ')</div>';
        html += grid(partial, 'partial');
      }
      html += '</div>';
      if (!exact.length && !partial.length) {
        html = '<div class="cbt-trk-msg err">No package found for <b>' +
          cbtTrkEsc(q) + '</b>.<br><br>' +
          '• Double-check the letters with the DP (0/O, 1/I, 5/S, 8/B ' +
          'mix-ups are common).<br>' +
          '• COMO only returns the newest ~' +
          res.listLength.toLocaleString() +
          ' packages - very old ones may not be in the list.<br>' +
          '• Hit Refresh data if it was just slammed.</div>';
      }
      return html;
    }
    function cbtTrkShowList() {
      cbtTrkCloseItemPop();
      cbtTrkBagSeq++;
      /* v23.9.298: the list stays in the narrow modal
         however many matches - one column of always-
         big rows, scrolling inside the list. */
      cbtTrkSetWide(false);
      cbtTrkView = 'list';
      cbtTrkDetail = null;
      if (body && cbtTrkResults) {
        body.innerHTML = cbtTrkListHtml(cbtTrkResults);
        body.scrollTop = 0;
      }
    }
    function cbtTrkOpenDetail(group, idx) {
      if (!cbtTrkResults || !body) return;
      var arr = group === 'partial' ? cbtTrkResults.partial
        : cbtTrkResults.exact;
      var p = arr && arr[idx];
      if (!p) return;
      cbtTrkDetail = { p: p, q: cbtTrkResults.q };
      cbtTrkShowDetail();
    }
    function cbtTrkShowDetail() {
      if (!cbtTrkDetail || !body) return;
      cbtTrkCloseItemPop();
      cbtTrkBagSeq++;
      /* v23.9.291: detail is normal modal size again
         and shows only the QR code and its details -
         no items section below. */
      cbtTrkSetWide(false);
      cbtTrkView = 'detail';
      body.innerHTML = cbtTrkCard(cbtTrkDetail.p, cbtTrkDetail.q,
        false, true);
      body.scrollTop = 0;
      /* v23.9.291: prefetch the bag in the background
         so "Show item" opens fast; nothing renders
         in the detail menu. */
      cbtTrkLoadBag(cbtTrkDetail.p.scannableId);
    }
    /* v23.9.291: "Show item" opens a brand new menu only
       showing the items - the detail menu behind it
       disappears (body replaced): heading, bag
       header/meta, v286 2-column grid of item cards. */
    function cbtTrkOpenItems(id) {
      if (!body || !id) return;
      cbtTrkCloseItemPop();
      /* v23.9.299: search bar hidden here - blur it
         so typing cannot auto-search away; the
         query itself is left intact for Back. */
      if (input && typeof input.blur === 'function') {
        input.blur();
      }
      cbtTrkSetWide(true);
      cbtTrkView = 'items';
      body.innerHTML =
        '<div class="cbt-trk-items-hd">' +
          '<div class="cbt-trk-items-title">Items' +
            '<span class="cbt-trk-items-count"></span></div>' +
          '<button type="button" class="cbt-trk-packagebtn" ' +
            'data-a="package">Package</button>' +
          '<div class="cbt-trk-items-id">' + cbtTrkEsc(id) + '</div>' +
        '</div>' +
        '<div class="cbt-trk-bagwrap">' +
          '<div class="cbt-trk-msg">Looking up ' + cbtTrkEsc(id) +
          ' on HWMS…</div></div>';
      body.scrollTop = 0;
      cbtTrkLoadBag(id);
    }

    function cbtTrkCard(p, q, multi, detail) {
      var id = p.scannableId;
      var orders = (p.orderIds && p.orderIds.length ? p.orderIds : [p.orderId])
        .filter(Boolean);
      var status = p.missing
        ? '<span class="cbt-trk-badge b-mis">MISSING</span>' : '';
      return '<div class="cbt-trk-card' + (multi ? ' multi' : '') +
          (detail ? ' detail' : '') + '">' +
        (detail
          ? '<div class="cbt-trk-detail-id">' +
            cbtTrkHighlight(id, q) + '</div>'
          : '') +
        '<div class="cbt-trk-qr' + (detail ? ' big' : '') +
          '" data-id="' + cbtTrkEsc(id) +
          '" title="Click to enlarge">' + cbtTrkQrSvg(id) + '</div>' +
        '<div class="cbt-trk-info">' +
          (detail ? ''
            : '<div class="cbt-trk-id">' + cbtTrkHighlight(id, q) +
              '</div>') +
          '<div class="cbt-trk-kv">' +
            '<span class="cbt-trk-badge b-st">' + cbtTrkEsc(p.status || '—') + '</span>' +
            status +
            (p.active ? '<span class="cbt-trk-badge b-ok">ACTIVE</span>' : '') + '<br>' +
            '<span>Location:</span> ' +
              cbtTrkEsc(cbtTrkPrettyLoc(p.locationId || p.lastKnownLocation)) +
              (p.locationClass ? ' <span>(' + cbtTrkEsc(p.locationClass) + ')</span>' : '') +
              '<br>' +
            '<span>Temp:</span> ' + cbtTrkEsc(p.temperatureZone || '—') +
              ' &nbsp; <span>Type:</span> ' + cbtTrkEsc(p.clientId || '—') + '<br>' +
            '<span>Order:</span> ' + (orders.map(function (o) {
                return '<a href="/store/' + storeId + '/purchase?orderId=' +
                  encodeURIComponent(o) + '" target="_blank">' + cbtTrkEsc(o) + '</a>';
              }).join(', ') || '—') + '<br>' +
            (p.lastKnownBatchId
              ? '<span>Batch:</span> ' + cbtTrkEsc(p.lastKnownBatchId) + '<br>' : '') +
            '<span>Updated:</span> ' + cbtTrkFmtTime(p.lastModified) +
              ' <span>(' + cbtTrkAgo(p.lastModified) + ')</span>' +
              ' &nbsp; <span>Delivery:</span> ' + cbtTrkFmtTime(p.deliveryStartTime) +
          '</div>' +
          '<div class="cbt-trk-acts">' +
            '<button class="cbt-trk-btn" data-a="copy" data-id="' + cbtTrkEsc(id) +
              '">Copy ID</button>' +
            '<button class="cbt-trk-btn cbt-trk-showitem" data-a="items" ' +
              'data-id="' + cbtTrkEsc(id) + '">Show item</button>' +
            '<button class="cbt-trk-btn sec" data-a="grid" data-id="' + cbtTrkEsc(id) +
              '">Open in Packages</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    function cbtTrkRun(force) {
      if (!panel) cbtTrkBuildPanel();
      var seq = ++runSeq;
      cbtTrkCloseItemPop();
      cbtTrkSetWide(false);
      cbtTrkBagSeq++;
      var q = String(input.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (q.length < 3) {
        /* No letters / under 3: results area stays empty,
           no hint, no stale cards. Refresh (force) still
           reloads the package list and meta line only. */
        cbtTrkView = 'list';
        cbtTrkResults = null;
        body.innerHTML = '';
        if (!force) return Promise.resolve();
        return cbtTrkGetPackages(true).then(function (list) {
          if (seq !== runSeq) return null;
          cbtTrkSetMeta(list.length.toLocaleString() +
            ' packages loaded · ' +
            new Date(cache.at).toLocaleTimeString());
          body.innerHTML = '';
          return null;
        }).catch(function () {
          if (seq === runSeq) body.innerHTML = '';
          return null;
        });
      }
      /* Typing a new search returns to the list view. */
      cbtTrkView = 'list';
      cbtTrkDetail = null;
      body.innerHTML = '<div class="cbt-trk-msg">Searching COMO packages…</div>';
      return cbtTrkGetPackages(!!force).then(function (list) {
        if (seq !== runSeq) return null;
        cbtTrkSetMeta(list.length.toLocaleString() + ' packages loaded · ' +
          new Date(cache.at).toLocaleTimeString());
        if (!q) { body.innerHTML = ''; return null; }
        var found = cbtTrkSearch(list, q);
        cbtTrkResults = { q: q, exact: found.exact,
          partial: found.partial, listLength: list.length };
        cbtTrkView = 'list';
        /* v23.9.298: narrow modal, one column, always;
           big rows, list scrolls. */
        cbtTrkSetWide(false);
        body.innerHTML = cbtTrkListHtml(cbtTrkResults);
        return null;
      }).catch(function (e) {
        if (seq === runSeq) {
          cbtTrkView = 'list';
          cbtTrkResults = null;
          body.innerHTML = '<div class="cbt-trk-msg err">Could not load packages: ' +
            cbtTrkEsc(e.message) + '</div>';
        }
      });
    }

    /* v23.9.267: no COMO nav entry anymore. If a stale
       #cbt-trk-tab from v265/v266 is still in the DOM (script
       replaced without a page reload), remove it. */
    function cbtTrkRemoveStaleTab() {
      var stale = document.getElementById('cbt-trk-tab');
      if (!stale) return;
      if (stale.parentNode) stale.parentNode.removeChild(stale);
      else if (stale.remove) stale.remove();
    }

    /* ---- Packages page: auto-fill the Scannable Id filter ---- */
    function cbtTrkFillPackagesFilter() {
      var m = String(location.hash || '').match(/trk=([A-Z0-9]+)/i);
      if (!/\/packages/.test(location.pathname) || !m) return;
      var val = decodeURIComponent(m[1]);
      function tryFill() {
        var headers = document.querySelectorAll('.ui-grid-header-cell');
        for (var i = 0; i < headers.length; i++) {
          if (/Scannable Id/i.test(headers[i].textContent || '')) {
            var inp = headers[i].querySelector('input.ui-grid-filter-input');
            if (inp) {
              inp.value = val;
              inp.dispatchEvent(new Event('input', { bubbles: true }));
              inp.dispatchEvent(new Event('change', { bubbles: true }));
              return true;
            }
          }
        }
        return false;
      }
      if (tryFill()) return;
      /* Bounded observer instead of a polling interval: disconnects
         on fill or after 10s, whichever comes first. */
      var obs = new MutationObserver(function () {
        if (tryFill()) { obs.disconnect(); clearTimeout(timer); }
      });
      var timer = setTimeout(function () { obs.disconnect(); }, 10000);
      if (document.body) {
        obs.observe(document.body, { childList: true, subtree: true });
      } else { clearTimeout(timer); }
    }

    /* ---------------- init (COMO store pages only) ---------------- */
    var inited = false;
    function cbtTrkInit() {
      if (inited) return;
      if (!cbtTrkIsStorePage()) return;
      if (typeof cbtAuthPage === 'function' && cbtAuthPage()) return;
      inited = true;
      cbtTrkRemoveStaleTab();
      cbtTrkFillPackagesFilter();
      window.addEventListener('hashchange', cbtTrkFillPackagesFilter);
      document.addEventListener('keydown', function (e) {
        /* v23.9.292: Left/Right navigate the big item
           popup (clamped, no wrap) when focus is
           outside the panel; the panel handler stops
           propagation when focus is inside, so one
           press moves exactly one item. */
        if (cbtTrkItemPop &&
            (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
            !document.getElementById('cbt-trk-zoom')) {
          e.preventDefault();
          cbtTrkNavItemPop(e.key === 'ArrowRight' ? 1 : -1);
          return;
        }
        if (e.key !== 'Escape') return;
        /* v23.9.286: Esc closes the big item popup
           only; the modal stays open. */
        if (cbtTrkItemPop) { cbtTrkCloseItemPop(); return; }
        if (cbtTrkIsOpen() &&
            !document.getElementById('cbt-trk-zoom')) {
          cbtTrkClosePanel();
        }
      });
    }

    /* Wire the Run menu button (defined earlier in the file)
       to this module. Assigned at module evaluation; the menu
       click null-checks the hook, and openPanel itself refuses
       off store pages. */
    _cbtTrkOpenHook = cbtTrkOpenPanel;

    return {
      init: cbtTrkInit,
      _test: {
        storeId: cbtTrkStoreId,
        isStorePage: cbtTrkIsStorePage,
        search: cbtTrkSearch,
        esc: cbtTrkEsc,
        highlight: cbtTrkHighlight,
        prettyLoc: cbtTrkPrettyLoc,
        card: cbtTrkCard,
        row: cbtTrkRow,
        listHtml: cbtTrkListHtml,
        openDetail: cbtTrkOpenDetail,
        showDetail: cbtTrkShowDetail,
        openItems: cbtTrkOpenItems,
        openItemPop: cbtTrkOpenItemPop,
        navItemPop: cbtTrkNavItemPop,
        getItemPopIdx: function () { return cbtTrkItemPopIdx; },
        closeItemPop: cbtTrkCloseItemPop,
        getItemPop: function () { return cbtTrkItemPop; },
        showList: cbtTrkShowList,
        getView: function () { return cbtTrkView; },
        loadBag: cbtTrkLoadBag,
        run: cbtTrkRun,
        onPanelClick: cbtTrkOnPanelClick,
        bagHtml: cbtTrkBagHtml,
        itemTier: cbtTrkItemTier,
        setWide: cbtTrkSetWide,
        removeStaleTab: cbtTrkRemoveStaleTab,
        css: CBT_TRK_CSS,
        openPanel: cbtTrkOpenPanel,
        closePanel: cbtTrkClosePanel,
        autoSearchMs: AUTO_SEARCH_MS,
        hasAutoTimer: function () { return !!cbtTrkAutoTimer; },
        isOpen: cbtTrkIsOpen,
        getPanel: function () { return panel; },
        getStyleEl: function () { return styleEl; }
      }
    };
  })();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      try { cbtTrk.init(); } catch (eTrk) {}
    });
  } else {
    try { cbtTrk.init(); } catch (eTrk) {}
  }

  /* v23.9.264: start the task sorter IMMEDIATELY, at
     document-start script execution — do not wait for
     DOMContentLoaded, the cbtApplicationReady retry, or
     startCoreFeatures after first paint (the v263 path,
     which let Angular paint the native jumbled order
     first and then visibly jump). If the cards are
     already in the DOM (late injection, reload),
     attach() sorts them synchronously right here. If
     they are not (the usual Angular async render),
     ensureSortAttachment() arms bodyWatcher now, so the
     container's first appearance attaches and sorts in
     the MutationObserver microtask, before that frame
     paints. Off-dashboard / non-COMO this is a no-op
     disconnect, and startCoreFeatures' later
     ensureSortAttachment() call is an idempotent no-op
     once attached. No new interval, no polling. */
  try { ensureSortAttachment(); } catch(eSortEarly) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

})();


