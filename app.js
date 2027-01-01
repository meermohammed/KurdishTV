/* Kurdish TV v1.1
   Official website fallback. Direct streams remain empty until authorized URLs are supplied.
   Some broadcasters block iframe embedding; use the Open Official Website button in that case.
*/
(function () {
  "use strict";
  var CHANNELS = [
    {id:"k24",name:"Kurdistan 24",short:"K24",streamUrl:"",officialUrl:"https://www.kurdistan24.net/ckb/live_tv"},
    {id:"rudaw",name:"Rudaw TV",short:"R",streamUrl:"",officialUrl:"blob:https://www.rudaw.net/d705b9e8-1595-4f99-a1a4-39cbffb4ad49"},
    {id:"kurdsat",name:"Kurdsat",short:"K",streamUrl:"",officialUrl:"https://www.kurdsat.tv/ckb/watch-live"},
    {id:"nrt",name:"NRT",short:"NRT",streamUrl:"",officialUrl:"https://nrttv.com/"},
    {id:"kurdistan",name:"Kurdistan TV",short:"KT",streamUrl:"",officialUrl:""},
    {id:"kurdmax",name:"KurdMax",short:"KM",streamUrl:"",officialUrl:"https://kurdmax.tv/live-stream"}
  ];
  var video=document.getElementById("video"), frame=document.getElementById("officialFrame");
  var shell=document.getElementById("playerShell"), list=document.getElementById("channelList");
  var overlay=document.getElementById("playerOverlay"), title=document.getElementById("overlayTitle");
  var message=document.getElementById("overlayMessage"), openOverlay=document.getElementById("openOfficialBtn");
  var openPage=document.getElementById("openPageBtn"), status=document.getElementById("playerStatus");
  var currentName=document.getElementById("currentName"), retry=document.getElementById("retryBtn");
  var lowBtn=document.getElementById("lowDataBtn"), connection=document.getElementById("connectionText");
  var selected=-1, lowData=false, reconnectTimer=null, attempts=0, manualStop=false;

  function setStatus(s){status.textContent=s;}
  function overlayShow(t,m,showOpen){title.textContent=t;message.textContent=m;overlay.classList.remove("hidden");openOverlay.classList.toggle("hidden",!showOpen);}
  function overlayHide(){overlay.classList.add("hidden");}
  function stopTimer(){if(reconnectTimer){clearTimeout(reconnectTimer);reconnectTimer=null;}}
  function current(){return selected>=0?CHANNELS[selected]:null;}
  function openOfficial(){var c=current();if(c&&c.officialUrl){window.open(c.officialUrl,"_blank");}}
  openOverlay.addEventListener("click",openOfficial);openPage.addEventListener("click",openOfficial);

  function render(){
    list.innerHTML="";
    document.getElementById("channelCount").textContent=String(CHANNELS.length);
    CHANNELS.forEach(function(c,i){
      var b=document.createElement("button");b.type="button";b.className="channel"+(i===selected?" selected":"");b.setAttribute("role","listitem");b.setAttribute("data-index",String(i));
      b.innerHTML='<span class="channel-logo"></span><span class="channel-copy"><strong></strong><small></small></span><span class="channel-state"></span>';
      b.querySelector(".channel-logo").textContent=c.short;b.querySelector("strong").textContent=c.name;
      b.querySelector("small").textContent=c.streamUrl?"پەخشی ڕاستەوخۆ":"ماڵپەڕی فەرمی";
      b.querySelector(".channel-state").textContent=c.streamUrl?"●":"↗";
      b.addEventListener("click",function(){play(i);});list.appendChild(b);
    });
  }
  function play(i){
    if(i<0||i>=CHANNELS.length)return;
    selected=i;manualStop=false;attempts=0;stopTimer();render();
    var c=current();currentName.textContent=c.name;
    openPage.classList.toggle("hidden",!c.officialUrl);
    frame.removeAttribute("src");shell.classList.remove("site-mode","video-mode");
    video.pause();video.removeAttribute("src");video.load();
    if(c.streamUrl){
      shell.classList.add("video-mode");setStatus("بارکردنی پەخش...");
      overlayShow(c.name,"تکایە چاوەڕێ بکە...",false);
      video.src=c.streamUrl;video.preload=lowData?"none":"auto";video.load();
      var p=video.play();if(p&&p.catch)p.catch(function(){overlayShow(c.name,"پەخشکەرەکە Play داوا دەکات یان ئەم فۆرماتە پشتگیری ناکرێت.",false);setStatus("Play دابگرە");});
      return;
    }
    if(c.officialUrl){
      shell.classList.add("site-mode");frame.src=c.officialUrl;setStatus("ماڵپەڕی فەرمی");
      overlayShow(c.name,"هەوڵ دەدەین ماڵپەڕی فەرمی لە ناو ئەم پەنجەرەیەدا بکەینەوە. ئەگەر نەکرایەوە، دوگمەی ماڵپەڕی فەرمی بەکاربهێنە.",true);
      // Keep overlay visible until user dismisses it; iframe may block embedding.
      overlay.addEventListener("click",function dismiss(e){if(e.target===overlay){overlayHide();overlay.removeEventListener("click",dismiss);}});
      connection.textContent="ماڵپەڕی فەرمی: "+c.name;
    }else{
      setStatus("ماڵپەڕ نەدۆزرایەوە");
      overlayShow(c.name,"هێشتا لینکی فەرمی بۆ ئەم کەناڵە زیاد نەکراوە.",false);
      connection.textContent="چاوەڕوانی لینکی فەرمی";
    }
  }
  function reconnect(){
    var c=current();if(manualStop||!c||!c.streamUrl)return;
    stopTimer();if(attempts>=8){setStatus("پەیوەندی نەگەڕایەوە");return;}
    attempts++;reconnectTimer=setTimeout(function(){
      if(!navigator.onLine){reconnect();return;}
      video.src=c.streamUrl;video.load();var p=video.play();if(p&&p.catch)p.catch(function(){});
    },Math.min(30000,2000*attempts));
  }
  video.addEventListener("playing",function(){attempts=0;stopTimer();overlayHide();setStatus("پەخش دەکات");connection.textContent="پەیوەندی باشە";});
  video.addEventListener("waiting",function(){setStatus("چاوەڕوانی داتا...");});
  video.addEventListener("error",function(){setStatus("هەڵەی پەخش");overlayShow("کێشە لە پەخش","لینک یان فۆرماتی پەخش پشتگیری ناکرێت.",false);reconnect();});
  video.addEventListener("ended",function(){if(!manualStop)reconnect();});
  retry.addEventListener("click",function(){if(selected>=0)play(selected);});
  lowBtn.addEventListener("click",function(){lowData=!lowData;lowBtn.setAttribute("aria-pressed",lowData?"true":"false");lowBtn.textContent=lowData?"دۆخی ئینتەرنێتی لاواز: بەڵێ":"دۆخی ئینتەرنێتی لاواز: نا";video.preload=lowData?"none":"auto";document.getElementById("notice").textContent=lowData?"دۆخی ئینتەرنێتی لاواز چالاکە؛ بۆ کەمکردنەوەی داتا پێویستە کەناڵەکە لینکی کوالێتی نزمتر یان پەخشی گونجاوی هەبێت.":"تەنها ماڵپەڕ و پەخشی فەرمی یان ڕێگەپێدراو بەکاربهێنە. هەموو ماڵپەڕەکان ڕێگە بە نیشاندانی ناوخۆیی (iframe) نادەن.";});
  document.addEventListener("keydown",function(e){
    var buttons=list.querySelectorAll(".channel");if(!buttons.length)return;
    var idx=Array.prototype.indexOf.call(buttons,document.activeElement);
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();idx=idx<0?(selected>=0?selected:0):(idx+(e.key==="ArrowDown"?1:-1)+buttons.length)%buttons.length;buttons[idx].focus();}
    else if(e.key==="Enter"&&idx>=0){e.preventDefault();buttons[idx].click();}
    else if(e.key==="Escape"||e.key==="Backspace"){if(!overlay.classList.contains("hidden")){overlayHide();}else if(!video.paused){video.pause();manualStop=true;setStatus("وەستاوە");}}
  });
  window.addEventListener("offline",function(){setStatus("ئینتەرنێت پچڕاوە");connection.textContent="ئینتەرنێت نییە";});
  window.addEventListener("online",function(){connection.textContent="ئینتەرنێت گەڕایەوە";if(current()&&current().streamUrl)reconnect();});
  render();
})();