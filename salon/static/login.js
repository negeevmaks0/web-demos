/* Vier Aufgaben, ein Formular: anmelden, Konto einrichten, Passwort vergessen, neues Passwort */
const code=location.hash.split("="),M={
  login:{t:"Anmelden",go:"Anmelden",e:1,p:1,alt:"Passwort vergessen"},
  forgot:{t:"Passwort vergessen",s:"Wir schicken Ihnen einen Link, mit dem Sie ein neues Passwort setzen. Er gilt eine Stunde.",go:"Link schicken",e:1,alt:"Zurück zur Anmeldung"},
  setup:{t:"Konto einrichten",s:"Mit dieser E-Mail und diesem Passwort melden Sie sich später an. Das Passwort braucht mindestens 10 Zeichen.",go:"Konto anlegen",e:1,p:1,n:1},
  reset:{t:"Neues Passwort",s:"Das Passwort braucht mindestens 10 Zeichen. Alle anderen Geräte werden abgemeldet.",go:"Passwort speichern",p:1,n:1}};
let mode=code[0]==="#einrichten"?"setup":code[0]==="#neu"?"reset":"login";
function set(m){mode=m;const x=M[m];$("t").textContent=x.t;$("s").textContent=x.s||"";$("s").hidden=!x.s;$("go").hidden=false;$("go").textContent=x.go;$("le").hidden=!x.e;$("lp").hidden=$("lv").hidden=!x.p;$("pw").autocomplete=x.n?"new-password":"current-password";$("alt").hidden=!x.alt;$("alt").textContent=x.alt||"";$("err").textContent=""}
$("alt").onclick=()=>{set(mode==="login"?"forgot":"login");$("email").focus()};
$("see").onchange=e=>$("pw").type=e.target.checked?"text":"password";
$("f").onsubmit=async e=>{e.preventDefault();const x=M[mode],email=$("email").value.trim(),password=$("pw").value,bad=(m,f)=>{$("err").textContent=m;f.focus()};
  if(x.e&&!/^\S+@\S+\.\S{2,}$/.test(email))return bad("Bitte geben Sie Ihre E-Mail ein.",$("email"));
  if(x.p&&password.length<(x.n?10:1))return bad(x.n?"Das Passwort braucht mindestens 10 Zeichen.":"Bitte geben Sie Ihr Passwort ein.",$("pw"));
  $("go").disabled=true;$("err").textContent="";
  try{
    if(mode==="forgot"){await api("forgot","POST",{email});$("s").textContent="Wenn es ein Konto mit dieser Adresse gibt, ist der Link unterwegs. Bitte schauen Sie auch im Spam-Ordner nach.";$("go").hidden=true}
    else{await api(mode==="login"?"login":"setup","POST",mode==="login"?{email,password}:{code:code[1]||"",password,...(mode==="setup"?{email}:{})});location.replace("admin.html")}
  }catch(m){$("err").textContent=m.message}
  $("go").disabled=false};
set(mode);if(mode!=="login")history.replaceState(null,"",location.pathname);
