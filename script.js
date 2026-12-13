
(function(){"use strict";
// name, country, base temp C (typical), climate: dry|humid|cold|mild, rain bias 0-1
var CITIES=[
["Tadipatri","India",33,"dry",.15],["Anantapur","India",32,"dry",.18],["Bengaluru","India",27,"mild",.35],
["Hyderabad","India",31,"dry",.25],["Chennai","India",33,"humid",.35],["Mumbai","India",31,"humid",.5],
["Delhi","India",30,"dry",.2],["Kolkata","India",31,"humid",.45],["Pune","India",29,"mild",.3],
["Kochi","India",30,"humid",.6],["Jaipur","India",32,"dry",.15],["Lucknow","India",30,"dry",.25],
["Dubai","UAE",36,"dry",.05],["Riyadh","Saudi Arabia",37,"dry",.04],["Doha","Qatar",36,"dry",.05],
["Singapore","Singapore",30,"humid",.65],["Kuala Lumpur","Malaysia",31,"humid",.6],["Bangkok","Thailand",32,"humid",.5],
["London","UK",15,"mild",.45],["New York","USA",18,"mild",.35],["San Francisco","USA",17,"mild",.2],
["Toronto","Canada",12,"cold",.35],["Sydney","Australia",22,"mild",.3],["Tokyo","Japan",20,"mild",.4],
["Cairo","Egypt",30,"dry",.03],["Nairobi","Kenya",24,"mild",.3]];
var KEY="tousi025-weather",unit="C",current=CITIES[2];
try{var sv=JSON.parse(localStorage.getItem(KEY)||"null");if(sv){if(sv.unit==="F")unit="F";
 var f=CITIES.filter(function(c){return c[0]===sv.city})[0];if(f)current=f}}catch(e){}
var $=function(id){return document.getElementById(id)};
function hash(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){var a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function dayKey(offset){var d=new Date();d.setDate(d.getDate()+offset);return d.toISOString().slice(0,10)}
function simulate(city,offset){var r=rng(hash(city[0]+dayKey(offset)));
 var seasonal=Math.sin((new Date().getMonth()+offset/30)/12*6.28)*3;
 var high=city[2]+seasonal+(r()*6-3),low=high-(6+r()*5);
 var rain=Math.min(.95,Math.max(0,city[4]+(r()*.5-.25)));
 var cond=rain>.62?"Rain showers":rain>.42?"Cloudy":rain>.25?"Partly cloudy":"Sunny";
 var humBase={dry:35,humid:78,cold:55,mild:58}[city[3]];
 return{high:high,low:low,rain:rain,cond:cond,
  humidity:Math.round(Math.min(96,Math.max(12,humBase+(r()*24-12)+rain*18))),
  wind:Math.round(4+r()*26),uv:Math.max(1,Math.round((cond==="Sunny"?9:cond==="Partly cloudy"?6:3)+r()*2-1))}}
function hourly(city){var t=simulate(city,0),r=rng(hash(city[0]+dayKey(0)+"h")),out=[];
 for(var h=0;h<24;h+=3){var curve=Math.sin((h-6)/24*6.28)*.5+.5;
  out.push({h:h,temp:t.low+(t.high-t.low)*curve+(r()*1.6-.8)})}return out}
function fmt(c){return unit==="C"?Math.round(c)+"°C":Math.round(c*9/5+32)+"°F"}
function save(){try{localStorage.setItem(KEY,JSON.stringify({city:current[0],unit:unit}))}catch(e){}}
function render(){var t=simulate(current,0),nowH=new Date().getHours();
 var hr=hourly(current),cur=hr.reduce(function(a,p){return Math.abs(p.h-nowH)<Math.abs(a.h-nowH)?p:a},hr[0]);
 $("cityName").textContent=current[0]+", "+current[1];
 $("cond").textContent=t.cond+" (simulated)";
 $("temp").textContent=fmt(cur.temp);
 $("feels").textContent="High "+fmt(t.high)+" · Low "+fmt(t.low)+" · Simulated for "+dayKey(0);
 $("hum").textContent=t.humidity+"%";$("wind").textContent=t.wind+" km/h";
 $("uv").textContent=t.uv;$("rain").textContent=Math.round(t.rain*100)+"%";
 $("unitBtn").textContent=unit==="C"?"Show °F":"Show °C";
 var days=$("days");days.innerHTML="";
 for(var i=0;i<7;i++){var d=simulate(current,i),dt=new Date();dt.setDate(dt.getDate()+i);
  var el=document.createElement("div");el.className="day";
  el.innerHTML="<div></div><b></b><div></div><small></small>";
  el.children[0].textContent=i===0?"Today":dt.toLocaleDateString("en-IN",{weekday:"short"});
  el.children[1].textContent=fmt(d.high);el.children[2].textContent="low "+fmt(d.low);
  el.children[3].textContent=d.cond+" · rain "+Math.round(d.rain*100)+"%";days.appendChild(el)}
 $("chartAlt").textContent="Hourly (simulated): "+hr.map(function(p){return p.h+":00 "+fmt(p.temp)}).join(", ")+".";
 draw(hr);save()}
function draw(hr){var cv=$("chart"),ctx=cv.getContext&&cv.getContext("2d");if(!ctx)return;
 var W=cv.width,H=cv.height,temps=hr.map(function(p){return p.temp});
 var min=Math.min.apply(null,temps)-2,max=Math.max.apply(null,temps)+2;
 ctx.clearRect(0,0,W,H);ctx.strokeStyle="#155e86";ctx.lineWidth=3;ctx.beginPath();
 hr.forEach(function(p,i){var x=50+i*(W-90)/(hr.length-1),y=H-40-(p.temp-min)/(max-min)*(H-80);
  i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();
 ctx.font="14px Verdana";ctx.fillStyle="#12344a";
 hr.forEach(function(p,i){var x=50+i*(W-90)/(hr.length-1),y=H-40-(p.temp-min)/(max-min)*(H-80);
  ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fillStyle="#f2a541";ctx.fill();
  ctx.fillStyle="#12344a";ctx.fillText(fmt(p.temp),x-16,y-12);ctx.fillText(p.h+":00",x-16,H-12)})}
function search(q){q=(q||"").trim().toLowerCase();
 if(!q){$("msg").textContent="Type a city name first.";return false}
 var hit=CITIES.filter(function(c){return c[0].toLowerCase()===q})[0]||
         CITIES.filter(function(c){return c[0].toLowerCase().indexOf(q)===0})[0]||
         CITIES.filter(function(c){return c[0].toLowerCase().indexOf(q)>-1})[0];
 if(!hit){$("msg").textContent="City not in the built-in list ("+CITIES.length+" cities). Try Bengaluru, Dubai or London.";return false}
 current=hit;$("msg").textContent="";$("suggest").hidden=true;render();return true}
$("goBtn").onclick=function(){search($("q").value)};
$("q").addEventListener("keydown",function(e){if(e.key==="Enter")search(this.value)});
$("q").addEventListener("input",function(){var q=this.value.trim().toLowerCase(),box=$("suggest");
 if(q.length<1){box.hidden=true;return}
 var hits=CITIES.filter(function(c){return c[0].toLowerCase().indexOf(q)>-1}).slice(0,6);
 box.innerHTML="";box.hidden=!hits.length;
 if(!hits.length){box.hidden=false;var d=document.createElement("button");d.textContent="No matching city in built-in list";d.disabled=true;box.appendChild(d);return}
 hits.forEach(function(c){var b=document.createElement("button");b.textContent=c[0]+", "+c[1];
  b.onclick=function(){$("q").value=c[0];search(c[0])};box.appendChild(b)})});
$("unitBtn").onclick=function(){unit=unit==="C"?"F":"C";render()};
var chips=$("chips");["Tadipatri","Bengaluru","Dubai","London","Singapore"].forEach(function(n){
 var b=document.createElement("button");b.textContent=n;b.onclick=function(){$("q").value=n;search(n)};chips.appendChild(b)});
render();
window.APP={search:search,simulate:simulate,cities:CITIES,current:function(){return current},unit:function(){return unit}};
})();
