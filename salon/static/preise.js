async function show(){
  $("prices").replaceChildren(...Array.from({length:7},()=>el("li",{class:"skel",style:"height:88px"})));
  try{await load()}catch(e){return $("prices").replaceChildren(el("li",{},el("p",{},e.message),el("button",{type:"button",class:"text",onclick:show},"Noch einmal laden")))}
  $("prices").replaceChildren(...SERVICES.map(s=>el("li",{},el("a",{href:"termin.html?l="+s.id,"aria-label":`${s.name}, ${s.price} €, ${dur(s.min)}, Termin buchen`},el("b",{},s.name),el("span",{class:"d"},s.text),el("span",{class:"t"},dur(s.min)),el("span",{class:"p"},s.price+" €"),el("i")))))}
show();
