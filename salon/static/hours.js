/* Öffnungszeiten und "gerade geöffnet" */
{const now=new Date,h=opening(now),m=now.getHours()*60+now.getMinutes();
[1,2,3,4,5,6,0].forEach(i=>{const r=$("hours").insertRow();if(i===now.getDay())r.className="now";r.insertCell().textContent=DN[i];r.insertCell().textContent=HOURS[i]?`${HOURS[i][0]} bis ${HOURS[i][1]} Uhr`:"geschlossen"});
$("state").textContent=h&&m>=h[0]*60&&m<h[1]*60?`Heute geöffnet bis ${h[1]} Uhr`:h&&m<h[0]*60?`Heute geöffnet ab ${h[0]} Uhr`:"Gerade geschlossen, online buchen geht immer"}
