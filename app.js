import React, { useState } from "react";
import { createRoot } from "react-dom/client";

const TVA_NOTE = "TVA non applicable, article 293B du code général des impôts";
const REGLEMENT_NOTE = "Règlement par espèces ou virement bancaire uniquement.";
const PWD_HASH = "db5452a0913feb811ee8dcc19f34f7ef2933c1c5a4c9a0856997accf81aa66a9";

const INFO_EMETTEUR = {
  nom: "Validire Quentin Guy Joseph", entreprise: "VTHERMIQUE",
  sous_titre: "Plomberie Chauffage Climatisation", tel: "0766882771",
  adresse: "873 CHE des Sables", cp_ville: "30130 Saint-Paulet-de-Caisson",
  email: "quentin.validire@gmail.com", siret: "93831791400019", tva: "FR77938317914",
};

const OUVRAGES_DEFAUT = [
  { id:"o1", nom:"Forfait recherche de fuite", description:"Suite à l'apparition d'infiltrations. Recherche effectuée par inspection visuelle. Constat et localisation de la fuite.", prix:115, unite:"U", photo:null },
  { id:"o2", nom:"Remplacement joint kit WEDI", description:"Ajout d'un cordon d'étanchéité mastic en périphérie du receveur. Vérification de l'étanchéité après intervention.", prix:85, unite:"U", photo:null },
  { id:"o3", nom:"Nettoyage clim murale — unité intérieure seule", description:"Forfait nettoyage climatisation murale. Nettoyage des filtres, de l'unité intérieure, désinfection, nettoyage des plastiques.", prix:75, unite:"mo", photo:null },
  { id:"o4", nom:"Nettoyage clim murale — unité intérieure + extérieure", description:"Forfait nettoyage climatisation murale. Nettoyage des filtres, de l'unité intérieure, désinfection, nettoyage des plastiques, nettoyage de l'unité extérieure, vérification visuelle de l'ensemble du matériel.", prix:95, unite:"mo", photo:null },
  { id:"o5", nom:"Nettoyage clim gainable — unité intérieure + extérieure", description:"Forfait nettoyage climatisation gainable et unité extérieure. Nettoyage des filtres, des bouches intérieures, désinfection, nettoyage des plastiques, nettoyage de l'unité extérieure, vérification visuelle de l'ensemble du matériel.", prix:144.50, unite:"mo", photo:null },
  { id:"o6", nom:"Nettoyage clim multi-split (par unité intérieure)", description:"Nettoyage approfondi : filtres, échangeurs, bac de condensats, vérification des liaisons frigorifiques. Par unité intérieure.", prix:90, unite:"U", photo:null },
  { id:"o7", nom:"Installation clim murale monobloc + raccordements", description:"Installation d'une climatisation murale monobloc avec raccordement électrique et mécanique de la climatisation.", prix:310, unite:"mo", photo:null },
  { id:"o8", nom:"Dépose chaudière murale gaz avec condamnation gaz", description:"Dépose d'une chaudière murale gaz avec condamnation de l'arrivée gaz.", prix:80, unite:"mo", photo:null },
  { id:"o9", nom:"Carottage d'un mur avec location carotteuse", description:"Carottage d'un mur avec location carotteuse incluse.", prix:180, unite:"mo", photo:null },
  { id:"o10", nom:"Main d'œuvre installation ballon eau chaude", description:"Main d'œuvre pour l'installation d'un ballon d'eau chaude. Raccordements hydrauliques et électriques, mise en service.", prix:280, unite:"mo", photo:null },
  { id:"o11", nom:"Installation chauffe-eau 65L", description:"Main d'œuvre pour l'installation d'un chauffe-eau 65 litres. Raccordements hydrauliques et électriques, mise en service.", prix:200, unite:"mo", photo:null },
  { id:"o12", nom:"Évacuation ancien chauffe-eau", description:"Dépose et évacuation de l'ancien chauffe-eau.", prix:50, unite:"mo", photo:null },
  { id:"o13", nom:"Pose sanibroyeur sur WC", description:"Forfait pose d'un sanibroyeur sur un WC. Raccordements hydrauliques et électriques, mise en service.", prix:195, unite:"mo", photo:null },
  { id:"o14", nom:"Forfait création muret de douche", description:"Création d'un muret de douche (33/180). Main d'œuvre complète.", prix:150, unite:"mo", photo:null },
  { id:"o15", nom:"Forfait rattrapage mural", description:"Découpe placo, étanchéité sous placo, pose nouveau placo, jointure des plaques. Forfait incluant la plaque de placo.", prix:110, unite:"mo", photo:null },
  { id:"o16", nom:"Installation parois de douche + réalisation joints", description:"Installation de parois de douche et réalisation des joints périphériques.", prix:90, unite:"mo", photo:null },
  { id:"o17", nom:"Main d'œuvre horaire", description:"Intervention sur site, main d'œuvre horaire.", prix:55, unite:"H", photo:null },
  { id:"o18", nom:"Déplacement", description:"Forfait déplacement sur site.", prix:25, unite:"U", photo:null },
];

const ACOMPTE_OPTIONS = [0,30,40,50];

async function sha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}
const genNumero=()=>{const d=new Date();return `DEV-${d.getFullYear().toString().slice(2)}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}-${Math.floor(Math.random()*90+10)}`;};
const formatDate=s=>{if(!s)return"";const[y,m,d]=s.split("-");return`${d}/${m}/${y}`;};
const addDays=(s,n)=>{if(!s)return"";const d=new Date(s);d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};
const today=()=>new Date().toISOString().slice(0,10);
const uid=()=>"i"+Date.now()+Math.random().toString(36).slice(2,6);
const loadOuvrages=()=>{try{return JSON.parse(localStorage.getItem("vt_ouvrages")||"null")||OUVRAGES_DEFAUT;}catch{return OUVRAGES_DEFAUT;}};
const saveOuvrages=d=>{try{localStorage.setItem("vt_ouvrages",JSON.stringify(d));}catch{}};
const loadClients=()=>{try{return JSON.parse(localStorage.getItem("vt_clients")||"[]");}catch{return[];}};
const saveClients=d=>{try{localStorage.setItem("vt_clients",JSON.stringify(d));}catch{}};
const loadAuth=()=>{try{return localStorage.getItem("vt_auth")==="1";}catch{return false;}};
const setAuth=v=>{try{localStorage.setItem("vt_auth",v?"1":"0");}catch{}};

const e = React.createElement;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'DM Sans',sans-serif;background:#f0f2f5;color:#1a1a2e;}
.nav{background:#1a1a2e;color:#fff;padding:0 16px;display:flex;align-items:stretch;justify-content:space-between;position:sticky;top:0;z-index:100;box-shadow:0 2px 12px #0004;flex-wrap:wrap;gap:0;}
.nav-brand{font-size:16px;font-weight:800;display:flex;align-items:center;padding:14px 0;color:#fff;}
.nav-brand span{color:#f59e0b;}
.nav-tabs{display:flex;gap:0;align-items:center;}
.nav-tab{padding:10px 12px;font-size:13px;font-weight:600;cursor:pointer;border:none;background:transparent;color:#94a3b8;font-family:inherit;border-bottom:3px solid transparent;transition:all .15s;}
.nav-tab:hover{color:#fff;}
.nav-tab.active{color:#f59e0b;border-bottom-color:#f59e0b;}
.nav-actions{display:flex;gap:6px;align-items:center;}
.btn{padding:7px 14px;border:none;border-radius:8px;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:5px;}
.btn-primary{background:#f59e0b;color:#1a1a2e;}
.btn-primary:hover{background:#fbbf24;}
.btn-outline{background:transparent;color:#fff;border:1.5px solid #ffffff44;}
.btn-outline:hover{background:#ffffff11;}
.btn-danger{background:#fee2e2;color:#dc2626;font-size:12px;padding:5px 10px;}
.btn-ghost{background:#f1f5f9;color:#475569;font-size:12px;}
.btn-ghost:hover{background:#e2e8f0;}
.btn-dark{background:#1a1a2e;color:#fff;}
.btn-dark:hover{background:#2d2d4e;}
.btn-green{background:#d1fae5;color:#065f46;font-size:12px;}
.btn-sm{padding:5px 10px;font-size:12px;}
.container{max-width:900px;margin:0 auto;padding:20px 14px;}
.card{background:#fff;border-radius:14px;padding:20px;margin-bottom:16px;box-shadow:0 1px 4px #0001;}
.card-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#94a3b8;margin-bottom:14px;}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;}
label{display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px;}
input,textarea,select{width:100%;padding:8px 11px;border:1.5px solid #e2e8f0;border-radius:8px;font-family:inherit;font-size:13px;color:#1a1a2e;background:#fff;transition:border .15s;}
input:focus,textarea:focus,select:focus{outline:none;border-color:#f59e0b;}
textarea{resize:vertical;min-height:58px;}
.field{margin-bottom:11px;}
.ligne-card{background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:10px;}
.ligne-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;}
.ligne-num{font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;}
.ligne-grid{display:grid;grid-template-columns:1fr 68px 68px 105px;gap:8px;align-items:end;}
.chips{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;}
.chip{padding:3px 9px;border:1.5px solid #e2e8f0;border-radius:20px;font-size:11px;font-weight:500;cursor:pointer;background:#fff;color:#475569;transition:all .15s;}
.chip:hover{border-color:#f59e0b;color:#f59e0b;}
.chip.active{border-color:#f59e0b;background:#fef3c7;color:#d97706;}
.totals-bar{background:#1a1a2e;border-radius:14px;padding:18px 22px;color:#fff;}
.t-row{display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #ffffff11;font-size:14px;}
.t-row:last-child{border-bottom:none;}
.t-label{color:#94a3b8;}
.t-val{font-weight:600;}
.t-ttc{font-size:18px;font-weight:800;color:#f59e0b;}
.ouvrage-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;}
.ouvrage-card{background:#fff;border-radius:12px;border:1.5px solid #e2e8f0;overflow:hidden;}
.ouvrage-photo{width:100%;height:130px;background:#f8fafc;display:flex;align-items:center;justify-content:center;color:#cbd5e1;font-size:13px;overflow:hidden;}
.ouvrage-photo img{width:100%;height:100%;object-fit:cover;}
.ouvrage-body{padding:12px;}
.ouvrage-name{font-weight:700;font-size:13px;margin-bottom:4px;}
.ouvrage-desc{font-size:11px;color:#64748b;line-height:1.5;margin-bottom:8px;}
.ouvrage-prix{font-size:15px;font-weight:800;color:#f59e0b;}
.ouvrage-actions{display:flex;gap:5px;margin-top:8px;flex-wrap:wrap;}
.center-page{min-height:100vh;background:linear-gradient(135deg,#1a1a2e 0%,#2d2d4e 100%);display:flex;align-items:center;justify-content:center;padding:20px;}
.auth-card{background:#fff;border-radius:20px;padding:32px;width:100%;max-width:400px;box-shadow:0 20px 60px #0004;}
.auth-logo{font-size:26px;font-weight:800;color:#1a1a2e;margin-bottom:4px;}
.auth-logo span{color:#f59e0b;}
.auth-sub{font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;margin-bottom:24px;}
.auth-title{font-size:17px;font-weight:700;margin-bottom:18px;}
.auth-error{background:#fee2e2;color:#dc2626;padding:9px 12px;border-radius:8px;font-size:13px;margin-bottom:12px;}
.client-row{background:#fff;border-radius:12px;padding:14px 18px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 1px 4px #0001;gap:12px;}
.client-row-info{flex:1;min-width:0;}
.client-row-name{font-weight:700;font-size:14px;}
.client-row-meta{font-size:12px;color:#64748b;margin-top:2px;}
.empty-state{text-align:center;padding:50px 16px;color:#94a3b8;}
.link-box{background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:10px;padding:10px 14px;font-size:11px;color:#475569;word-break:break-all;margin:10px 0;}
.badge-info{background:#dbeafe;color:#1d4ed8;padding:9px 12px;border-radius:10px;font-size:12px;font-weight:500;line-height:1.6;}
.preview-wrap{max-width:800px;margin:0 auto;padding:20px 14px;}
.doc{background:#fff;padding:40px;border-radius:12px;box-shadow:0 4px 24px #0002;font-size:13px;}
.doc-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:30px;}
.doc-logo{font-size:20px;font-weight:800;color:#1a1a2e;}
.doc-logo span{color:#f59e0b;}
.doc-logo-sub{font-size:10px;color:#94a3b8;font-weight:500;margin-top:2px;text-transform:uppercase;letter-spacing:.5px;}
.doc-meta{text-align:right;}
.doc-title{font-size:22px;font-weight:800;}
.doc-badge{display:inline-block;background:#fef3c7;color:#d97706;padding:2px 9px;border-radius:20px;font-size:11px;font-weight:700;margin-bottom:6px;}
.doc-meta-line{font-size:12px;color:#64748b;margin-bottom:2px;}
.doc-addresses{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:28px;}
.doc-client-box{background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:10px;padding:14px;}
.doc-client-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#94a3b8;margin-bottom:6px;}
.doc-client-name{font-weight:700;font-size:14px;margin-bottom:3px;}
.doc-client-addr{font-size:12px;color:#475569;line-height:1.6;}
.doc-table{width:100%;border-collapse:collapse;margin-bottom:20px;}
.doc-table th{background:#1a1a2e;color:#fff;padding:9px 11px;font-size:11px;font-weight:600;text-align:left;}
.doc-table th:nth-child(n+2){text-align:center;}
.doc-table th:last-child{text-align:right;}
.doc-table td{padding:9px 11px;border-bottom:1px solid #f1f5f9;vertical-align:top;}
.doc-table td:nth-child(n+2){text-align:center;}
.doc-table td:last-child{text-align:right;font-weight:600;}
.doc-table tr:nth-child(even) td{background:#f8fafc;}
.doc-desig{font-weight:600;}
.doc-desc{font-size:11px;color:#64748b;font-style:italic;margin-top:2px;}
.doc-photo{width:75px;height:55px;object-fit:cover;border-radius:6px;margin-top:5px;}
.doc-bottom{display:grid;grid-template-columns:1fr 250px;gap:20px;align-items:start;margin-top:6px;}
.doc-sign{border:1.5px dashed #e2e8f0;border-radius:10px;padding:14px;height:100px;}
.doc-sign-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#94a3b8;margin-bottom:3px;}
.doc-sign-mention{font-size:10px;color:#94a3b8;font-style:italic;}
.doc-tva-note{font-size:10px;color:#94a3b8;margin-bottom:3px;font-style:italic;}
.doc-reglement-note{font-size:10px;color:#475569;margin-bottom:7px;font-weight:500;}
.doc-totals-table{width:100%;border-collapse:collapse;}
.doc-totals-table td{padding:4px 7px;font-size:13px;}
.doc-totals-table td:last-child{text-align:right;font-weight:600;}
.doc-ttc-row td{background:#1a1a2e;color:#fff;font-size:14px;font-weight:700;padding:9px 11px;}
.doc-ttc-row td:last-child{color:#f59e0b;}
.doc-footer{margin-top:30px;padding-top:12px;border-top:1px solid #f1f5f9;text-align:center;font-size:10px;color:#94a3b8;line-height:1.6;}
.doc-notes{margin-bottom:18px;}
.doc-notes-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#94a3b8;margin-bottom:5px;}
.doc-notes-text{font-size:12px;color:#475569;background:#f8fafc;border-radius:8px;padding:10px;}
.modal-overlay{position:fixed;inset:0;background:#0006;z-index:200;display:flex;align-items:center;justify-content:center;padding:14px;}
.modal{background:#fff;border-radius:16px;padding:24px;width:100%;max-width:500px;max-height:90vh;overflow-y:auto;}
.modal-title{font-size:16px;font-weight:700;margin-bottom:18px;}
@media print{body{background:#fff;}.nav,.preview-btns,.form-section{display:none!important;}.preview-wrap{padding:0;}.doc{box-shadow:none;border-radius:0;padding:28px;}}
`;

// ── STYLE TAG ──
function StyleTag() { return e("style",null,CSS); }

// ── ROOT ──
function App() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("client")==="1") return e(ClientPage,null);
  return e(ProtectedApp,null);
}

// ── PAGE CLIENT ──
function ClientPage() {
  const [nom,setNom]=useState("");
  const [adresse,setAdresse]=useState("");
  const [cpville,setCpville]=useState("");
  const [tel,setTel]=useState("");
  const [email,setEmail]=useState("");
  const [done,setDone]=useState(false);

  function handleSubmit() {
    if(!nom.trim()||!tel.trim()) return alert("Nom et téléphone obligatoires.");
    const clients=loadClients();
    clients.unshift({id:uid(),nom,adresse,cpville,tel,email,date:new Date().toISOString()});
    saveClients(clients);
    setDone(true);
  }

  return e("div",{className:"center-page"},
    e(StyleTag,null),
    e("div",{className:"auth-card"},
      e("div",{className:"auth-logo"},"V",e("span",null,"THERMIQUE")),
      e("div",{className:"auth-sub"},"Plomberie · Chauffage · Climatisation"),
      !done ? e("div",null,
        e("div",{className:"auth-title"},"Votre fiche client"),
        e("p",{style:{fontSize:13,color:"#64748b",marginBottom:18,lineHeight:1.6}},"Merci de renseigner vos coordonnées. Cela me permettra de préparer votre devis rapidement."),
        e("div",{className:"field"},e("label",null,"Nom / Prénom *"),e("input",{placeholder:"Jean DUPONT",value:nom,onChange:ev=>setNom(ev.target.value)})),
        e("div",{className:"field"},e("label",null,"Adresse"),e("input",{placeholder:"12 rue des Oliviers",value:adresse,onChange:ev=>setAdresse(ev.target.value)})),
        e("div",{className:"field"},e("label",null,"Code postal + Ville"),e("input",{placeholder:"30200 Bagnols-sur-Cèze",value:cpville,onChange:ev=>setCpville(ev.target.value)})),
        e("div",{className:"field"},e("label",null,"Téléphone *"),e("input",{placeholder:"06 XX XX XX XX",value:tel,onChange:ev=>setTel(ev.target.value)})),
        e("div",{className:"field"},e("label",null,"Email"),e("input",{placeholder:"exemple@mail.fr",value:email,onChange:ev=>setEmail(ev.target.value)})),
        e("button",{className:"btn btn-primary",style:{width:"100%",justifyContent:"center",padding:"12px"},onClick:handleSubmit},"✅ Valider ma fiche")
      ) : e("div",{style:{textAlign:"center",padding:"20px 0"}},
        e("div",{style:{fontSize:52,marginBottom:14}},"✅"),
        e("div",{style:{fontSize:20,fontWeight:800,marginBottom:8}},"Merci ",nom.split(" ")[0]," !"),
        e("div",{style:{fontSize:14,color:"#64748b",lineHeight:1.7}},"Vos informations ont bien été transmises.",e("br",null),"Je vous recontacte très prochainement pour votre devis.")
      )
    )
  );
}

// ── LOGIN ──
function ProtectedApp() {
  const [authed,setAuthed]=useState(loadAuth);
  const [pwd,setPwd]=useState("");
  const [error,setError]=useState(false);

  async function handleLogin() {
    const h=await sha256(pwd);
    if(h===PWD_HASH){setAuth(true);setAuthed(true);setError(false);}
    else{setError(true);setPwd("");}
  }

  if(!authed) return e("div",{className:"center-page"},
    e(StyleTag,null),
    e("div",{className:"auth-card"},
      e("div",{className:"auth-logo"},"V",e("span",null,"THERMIQUE")),
      e("div",{className:"auth-sub"},"Espace professionnel"),
      e("div",{className:"auth-title"},"Connexion"),
      error&&e("div",{className:"auth-error"},"❌ Mot de passe incorrect"),
      e("div",{className:"field"},e("label",null,"Mot de passe"),
        e("input",{type:"password",value:pwd,onChange:ev=>setPwd(ev.target.value),onKeyDown:ev=>ev.key==="Enter"&&handleLogin(),placeholder:"••••••",autoFocus:true})
      ),
      e("button",{className:"btn btn-primary",style:{width:"100%",justifyContent:"center",padding:"12px"},onClick:handleLogin},"🔓 Accéder")
    )
  );

  return e(MainApp,{onLogout:()=>{setAuth(false);setAuthed(false);}});
}

// ── MAIN APP ──
function MainApp({onLogout}) {
  const [tab,setTab]=useState("clients");
  const [view,setView]=useState("form");
  const [ouvrages,setOuvrages]=useState(loadOuvrages);
  const [clients,setClients]=useState(loadClients);
  const [modalOuvrage,setModalOuvrage]=useState(null);
  const [copied,setCopied]=useState(false);
  const [numero,setNumero]=useState(genNumero);
  const [dateEmission,setDateEmission]=useState(today());
  const [validiteDays,setValiditeDays]=useState(30);
  const [acomptePct,setAcomptePct]=useState(30);
  const [clientNom,setClientNom]=useState("");
  const [clientAdresse,setClientAdresse]=useState("");
  const [clientCpVille,setClientCpVille]=useState("");
  const [clientTel,setClientTel]=useState("");
  const [clientEmail,setClientEmail]=useState("");
  const [lignes,setLignes]=useState([{id:uid(),designation:"",description:"",photo:null,qte:1,unite:"U",prixUHT:""}]);
  const [notes,setNotes]=useState("");

  const totalHT=lignes.reduce((s,l)=>s+(parseFloat(l.qte)||0)*(parseFloat(l.prixUHT)||0),0);
  const acompteMontant=(totalHT*acomptePct)/100;
  const dateValidite=addDays(dateEmission,validiteDays);

  function loadClient(c) {
    setClientNom(c.nom);setClientAdresse(c.adresse);setClientCpVille(c.cpville);
    setClientTel(c.tel);setClientEmail(c.email||"");
    setNumero(genNumero());setLignes([{id:uid(),designation:"",description:"",photo:null,qte:1,unite:"U",prixUHT:""}]);
    setTab("devis");setView("form");
  }
  function deleteClient(id){if(!confirm("Supprimer ?"))return;setClients(prev=>{const n=prev.filter(c=>c.id!==id);saveClients(n);return n;});}
  function saveOuvrage(o){setOuvrages(prev=>{const ex=prev.find(x=>x.id===o.id);const next=ex?prev.map(x=>x.id===o.id?o:x):[...prev,{...o,id:uid()}];saveOuvrages(next);return next;});setModalOuvrage(null);}
  function deleteOuvrage(id){if(!confirm("Supprimer ?"))return;setOuvrages(prev=>{const n=prev.filter(x=>x.id!==id);saveOuvrages(n);return n;});}
  function addLigne(){setLignes(prev=>[...prev,{id:uid(),designation:"",description:"",photo:null,qte:1,unite:"U",prixUHT:""}]);}
  function removeLigne(id){setLignes(prev=>prev.filter(l=>l.id!==id));}
  function updLigne(id,field,val){setLignes(prev=>prev.map(l=>l.id===id?{...l,[field]:val}:l));}
  function applyOuvrage(lineId,o){setLignes(prev=>prev.map(l=>l.id===lineId?{...l,designation:o.nom,description:o.description,prixUHT:o.prix,unite:o.unite,photo:o.photo}:l));}

  const clientLink=window.location.href.replace(/\?.*$/,"")+"?client=1";
  function copyLink(){navigator.clipboard.writeText(clientLink).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);});}

  return e("div",null,
    e(StyleTag,null),
    // NAV
    e("nav",{className:"nav"},
      e("div",{className:"nav-brand"},"V",e("span",null,"THERMIQUE")),
      e("div",{className:"nav-tabs"},
        [["clients","👥 Clients"],["devis","📄 Devis"],["ouvrages","📦 Ouvrages"]].map(([k,l])=>
          e("button",{key:k,className:"nav-tab"+(tab===k?" active":""),onClick:()=>{setTab(k);setView("form");}},l)
        )
      ),
      e("div",{className:"nav-actions"},
        tab==="devis"&&view==="form"&&e("button",{className:"btn btn-primary",onClick:()=>setView("preview")},"👁 Aperçu"),
        tab==="devis"&&view==="preview"&&e("div",{style:{display:"flex",gap:6}},
          e("button",{className:"btn btn-outline",onClick:()=>setView("form")},"✏️ Modifier"),
          e("button",{className:"btn btn-primary",onClick:()=>window.print()},"🖨 Imprimer")
        ),
        e("button",{className:"btn btn-outline btn-sm",onClick:onLogout,title:"Déconnexion"},"🔒")
      )
    ),

    // CLIENTS
    tab==="clients"&&e("div",{className:"container"},
      e("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18,flexWrap:"wrap",gap:10}},
        e("div",null,
          e("div",{style:{fontWeight:800,fontSize:19}},"Fiches clients reçues"),
          e("div",{style:{fontSize:13,color:"#64748b",marginTop:2}},"Cliquez sur un client pour démarrer son devis")
        ),
        e("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},
          e("button",{className:"btn btn-ghost",onClick:()=>setClients(loadClients())},"🔄 Actualiser"),
          e("button",{className:"btn btn-dark",onClick:copyLink},copied?"✅ Copié !":"📋 Lien client"),
          e("a",{href:`sms:?body=Bonjour, merci de renseigner vos coordonnées pour votre devis VTHERMIQUE : ${encodeURIComponent(clientLink)}`,className:"btn btn-primary",style:{textDecoration:"none"}},"📱 SMS")
        )
      ),
      clients.length===0
        ? e("div",{className:"empty-state"},
            e("div",{style:{fontSize:44,marginBottom:10}},"📭"),
            e("div",{style:{fontWeight:700,fontSize:15,marginBottom:6}},"Aucune fiche client pour l'instant"),
            e("div",{style:{fontSize:13}},"Envoyez le lien client à vos prospects"),
            e("div",{className:"link-box",style:{maxWidth:460,margin:"14px auto 0"}},clientLink)
          )
        : clients.map(c=>e("div",{className:"client-row",key:c.id},
            e("div",{className:"client-row-info"},
              e("div",{className:"client-row-name"},c.nom),
              e("div",{className:"client-row-meta"},[c.tel,c.adresse,c.cpville].filter(Boolean).join(" · ")),
              c.email&&e("div",{style:{fontSize:11,color:"#94a3b8",marginTop:2}},c.email)
            ),
            e("div",{style:{display:"flex",gap:6,alignItems:"center",flexShrink:0}},
              e("div",{style:{fontSize:11,color:"#94a3b8",whiteSpace:"nowrap"}},new Date(c.date).toLocaleDateString("fr-FR")),
              e("button",{className:"btn btn-green btn-sm",onClick:()=>loadClient(c)},"📄 Faire le devis"),
              e("button",{className:"btn btn-danger btn-sm",onClick:()=>deleteClient(c.id)},"🗑")
            )
          ))
    ),

    // DEVIS FORM
    tab==="devis"&&view==="form"&&e("div",{className:"container form-section"},
      e("div",{className:"card"},
        e("div",{className:"card-title"},"Informations du devis"),
        e("div",{className:"grid3"},
          e("div",{className:"field"},e("label",null,"Numéro"),e("input",{value:numero,onChange:ev=>setNumero(ev.target.value)})),
          e("div",{className:"field"},e("label",null,"Date d'émission"),e("input",{type:"date",value:dateEmission,onChange:ev=>setDateEmission(ev.target.value)})),
          e("div",{className:"field"},e("label",null,"Validité"),
            e("select",{value:validiteDays,onChange:ev=>setValiditeDays(Number(ev.target.value))},
              [15,30,45,60,90].map(d=>e("option",{key:d,value:d},d+" jours"))
            )
          )
        )
      ),
      e("div",{className:"card"},
        e("div",{className:"card-title",style:{display:"flex",justifyContent:"space-between",alignItems:"center"}},
          e("span",null,"Client"),
          e("button",{className:"btn btn-ghost btn-sm",onClick:()=>setTab("clients")},"👥 Fiches clients")
        ),
        e("div",{className:"grid2"},
          e("div",{className:"field"},e("label",null,"Nom / Prénom"),e("input",{value:clientNom,onChange:ev=>setClientNom(ev.target.value),placeholder:"Jean DUPONT"})),
          e("div",{className:"field"},e("label",null,"Téléphone"),e("input",{value:clientTel,onChange:ev=>setClientTel(ev.target.value),placeholder:"06 XX XX XX XX"})),
          e("div",{className:"field"},e("label",null,"Adresse"),e("input",{value:clientAdresse,onChange:ev=>setClientAdresse(ev.target.value)})),
          e("div",{className:"field"},e("label",null,"CP + Ville"),e("input",{value:clientCpVille,onChange:ev=>setClientCpVille(ev.target.value)})),
          e("div",{className:"field",style:{gridColumn:"1/-1"}},e("label",null,"Email"),e("input",{value:clientEmail,onChange:ev=>setClientEmail(ev.target.value)}))
        )
      ),
      e("div",{className:"card"},
        e("div",{className:"card-title"},"Prestations"),
        lignes.map((l,i)=>e("div",{className:"ligne-card",key:l.id},
          e("div",{className:"ligne-header"},
            e("span",{className:"ligne-num"},"Ligne "+(i+1)),
            lignes.length>1&&e("button",{className:"btn btn-danger btn-sm",onClick:()=>removeLigne(l.id)},"✕ Supprimer")
          ),
          e("div",{style:{fontSize:11,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:1,marginBottom:6}},"Ouvrages :"),
          e("div",{className:"chips"},
            ouvrages.map(o=>e("button",{key:o.id,className:"chip"+(l.designation===o.nom?" active":""),onClick:()=>applyOuvrage(l.id,o)},o.nom))
          ),
          e("div",{className:"field"},e("label",null,"Désignation"),e("input",{value:l.designation,onChange:ev=>updLigne(l.id,"designation",ev.target.value)})),
          e("div",{className:"field"},e("label",null,"Description"),e("textarea",{value:l.description,onChange:ev=>updLigne(l.id,"description",ev.target.value)})),
          e("div",{className:"ligne-grid"},
            e("div",{className:"field"},e("label",null,"Prix U.H.T (€)"),e("input",{type:"number",value:l.prixUHT,onChange:ev=>updLigne(l.id,"prixUHT",ev.target.value)})),
            e("div",{className:"field"},e("label",null,"Qté"),e("input",{type:"number",min:"0.5",step:"0.5",value:l.qte,onChange:ev=>updLigne(l.id,"qte",ev.target.value)})),
            e("div",{className:"field"},e("label",null,"Unité"),
              e("select",{value:l.unite,onChange:ev=>updLigne(l.id,"unite",ev.target.value)},
                ["U","H","mo","M²","ML","FT"].map(u=>e("option",{key:u},u))
              )
            ),
            e("div",{className:"field"},e("label",null,"Total H.T"),
              e("div",{style:{padding:"8px 11px",fontWeight:700,background:"#f1f5f9",borderRadius:8,fontSize:14}},
                ((parseFloat(l.qte)||0)*(parseFloat(l.prixUHT)||0)).toFixed(2)+" €"
              )
            )
          )
        )),
        e("button",{className:"btn btn-dark",onClick:addLigne},"+ Ajouter une ligne")
      ),
      e("div",{className:"card"},
        e("div",{className:"card-title"},"Notes / Conditions"),
        e("textarea",{value:notes,onChange:ev=>setNotes(ev.target.value),placeholder:"Ex : Travaux à réaliser selon accord client...",style:{minHeight:75}})
      ),
      e("div",{className:"totals-bar"},
        e("div",{className:"t-row"},
          e("span",{className:"t-label"},"Acompte"),
          e("div",{style:{display:"flex",gap:6}},
            ACOMPTE_OPTIONS.map(p=>e("button",{key:p,onClick:()=>setAcomptePct(p),style:{padding:"4px 11px",border:"1.5px solid",borderRadius:20,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",borderColor:acomptePct===p?"#f59e0b":"#ffffff33",background:acomptePct===p?"#f59e0b":"transparent",color:acomptePct===p?"#1a1a2e":"#fff"}},p===0?"Sans":p+"%"))
          )
        ),
        e("div",{className:"t-row"},e("span",{className:"t-label"},"Total H.T"),e("span",{className:"t-val"},totalHT.toFixed(2)+" €")),
        e("div",{className:"t-row"},e("span",{className:"t-label"},"TVA"),e("span",{className:"t-val",style:{color:"#94a3b8"}},"Non applicable (293B)")),
        e("div",{className:"t-row",style:{borderBottom:"none"}},e("span",{style:{fontWeight:700,fontSize:15}},"Total TTC"),e("span",{className:"t-ttc"},totalHT.toFixed(2)+" €")),
        acomptePct>0&&e("div",{className:"t-row",style:{borderTop:"1px solid #ffffff22",marginTop:8,paddingTop:12,borderBottom:"none"}},
          e("span",{className:"t-label"},"Acompte "+acomptePct+"% à la commande"),
          e("span",{className:"t-val",style:{color:"#f59e0b"}},acompteMontant.toFixed(2)+" €")
        )
      ),
      e("div",{style:{textAlign:"center",marginTop:18}},
        e("button",{className:"btn btn-primary",style:{fontSize:15,padding:"12px 30px"},onClick:()=>setView("preview")},"👁 Voir l'aperçu du devis")
      )
    ),

    // APERÇU PDF
    tab==="devis"&&view==="preview"&&e("div",{className:"preview-wrap"},
      e("div",{className:"preview-btns",style:{display:"flex",gap:8,marginBottom:16,justifyContent:"flex-end"}},
        e("button",{className:"btn btn-ghost",onClick:()=>setView("form")},"✏️ Modifier"),
        e("button",{className:"btn btn-primary",onClick:()=>window.print()},"🖨 Imprimer / PDF")
      ),
      e("div",{className:"doc"},
        e("div",{className:"doc-header"},
          e("div",null,
            e("div",{className:"doc-logo"},"V",e("span",null,"THERMIQUE")),
            e("div",{className:"doc-logo-sub"},INFO_EMETTEUR.sous_titre),
            e("div",{style:{marginTop:10,fontSize:12,lineHeight:1.8}},
              e("div",{style:{fontWeight:700}},INFO_EMETTEUR.nom),
              e("div",null,INFO_EMETTEUR.adresse),
              e("div",null,INFO_EMETTEUR.cp_ville),
              e("div",null,INFO_EMETTEUR.email),
              e("div",null,INFO_EMETTEUR.tel)
            )
          ),
          e("div",{className:"doc-meta"},
            e("div",{className:"doc-title"},"Devis"),
            e("div",{className:"doc-badge"},"Brouillon"),
            e("div",{className:"doc-meta-line"},"N° "+numero),
            e("div",{className:"doc-meta-line"},"Date d'émission : "+formatDate(dateEmission)),
            e("div",{className:"doc-meta-line"},"Valide jusqu'au : "+formatDate(dateValidite))
          )
        ),
        e("div",{className:"doc-addresses"},
          e("div",null),
          e("div",{className:"doc-client-box"},
            e("div",{className:"doc-client-label"},"Client"),
            e("div",{className:"doc-client-name"},clientNom||"—"),
            e("div",{className:"doc-client-addr"},
              clientAdresse&&e("div",null,clientAdresse),
              clientCpVille&&e("div",null,clientCpVille),
              clientTel&&e("div",null,clientTel),
              clientEmail&&e("div",null,clientEmail)
            )
          )
        ),
        e("table",{className:"doc-table"},
          e("thead",null,e("tr",null,e("th",null,"Désignation"),e("th",null,"Qté"),e("th",null,"Unité"),e("th",null,"Prix U.H.T"),e("th",null,"Total H.T"))),
          e("tbody",null,
            lignes.map(l=>e("tr",{key:l.id},
              e("td",null,
                e("div",{className:"doc-desig"},l.designation||"—"),
                l.description&&e("div",{className:"doc-desc"},l.description),
                l.photo&&e("img",{src:l.photo,className:"doc-photo",alt:""})
              ),
              e("td",null,l.qte),
              e("td",null,l.unite),
              e("td",null,parseFloat(l.prixUHT||0).toFixed(2)+" €"),
              e("td",null,((parseFloat(l.qte)||0)*(parseFloat(l.prixUHT)||0)).toFixed(2)+" €")
            ))
          )
        ),
        notes&&e("div",{className:"doc-notes"},e("div",{className:"doc-notes-label"},"Notes"),e("div",{className:"doc-notes-text"},notes)),
        e("div",{className:"doc-bottom"},
          e("div",{className:"doc-sign"},
            e("div",{className:"doc-sign-label"},"Date et signature du client"),
            e("div",{className:"doc-sign-mention"},"précédées de la mention « Bon pour accord »")
          ),
          e("div",null,
            e("div",{className:"doc-tva-note"},TVA_NOTE),
            acomptePct>0&&e("div",{className:"doc-reglement-note"},"💳 "+REGLEMENT_NOTE),
            e("table",{className:"doc-totals-table"},
              e("tbody",null,
                e("tr",null,e("td",{style:{color:"#64748b"}},"Total net H.T"),e("td",null,totalHT.toFixed(2)+" €")),
                e("tr",{className:"doc-ttc-row"},e("td",null,"Total TTC"),e("td",null,totalHT.toFixed(2)+" €")),
                acomptePct>0&&e("tr",null,e("td",{style:{color:"#64748b",paddingTop:8}},"Acompte "+acomptePct+"% à la commande"),e("td",{style:{paddingTop:8}},acompteMontant.toFixed(2)+" €"))
              )
            )
          )
        ),
        e("div",{className:"doc-footer"},
          INFO_EMETTEUR.nom+" AUTO-ENTREPRISE — SIRET "+INFO_EMETTEUR.siret+" — N° de TVA : "+INFO_EMETTEUR.tva,e("br",null),
          INFO_EMETTEUR.adresse+", "+INFO_EMETTEUR.cp_ville+" — "+INFO_EMETTEUR.email
        )
      )
    ),

    // OUVRAGES
    tab==="ouvrages"&&e("div",{className:"container"},
      e("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}},
        e("div",null,
          e("div",{style:{fontWeight:800,fontSize:19}},"Bibliothèque d'ouvrages"),
          e("div",{style:{fontSize:13,color:"#64748b",marginTop:2}},"Modèles de prestations réutilisables")
        ),
        e("button",{className:"btn btn-primary",onClick:()=>setModalOuvrage({nom:"",description:"",prix:"",unite:"U",photo:null})},"+ Nouvel ouvrage")
      ),
      e("div",{className:"ouvrage-grid"},
        ouvrages.map(o=>e("div",{className:"ouvrage-card",key:o.id},
          e("div",{className:"ouvrage-photo"},o.photo?e("img",{src:o.photo,alt:o.nom}):e("span",null,"📷 Pas de photo")),
          e("div",{className:"ouvrage-body"},
            e("div",{className:"ouvrage-name"},o.nom),
            e("div",{className:"ouvrage-desc"},o.description),
            e("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"}},
              e("div",{className:"ouvrage-prix"},parseFloat(o.prix||0).toFixed(2)+" €"),
              e("span",{style:{fontSize:11,color:"#94a3b8",background:"#f1f5f9",padding:"2px 7px",borderRadius:20}},o.unite)
            ),
            e("div",{className:"ouvrage-actions"},
              e("button",{className:"btn btn-ghost btn-sm",onClick:()=>setModalOuvrage({...o})},"✏️ Modifier"),
              e("button",{className:"btn btn-danger btn-sm",onClick:()=>deleteOuvrage(o.id)},"🗑 Supprimer")
            )
          )
        ))
      )
    ),

    modalOuvrage&&e(OuvrageModal,{ouvrage:modalOuvrage,onSave:saveOuvrage,onClose:()=>setModalOuvrage(null)})
  );
}

// ── MODAL OUVRAGE ──
function OuvrageModal({ouvrage,onSave,onClose}) {
  const [nom,setNom]=useState(ouvrage.nom||"");
  const [description,setDescription]=useState(ouvrage.description||"");
  const [prix,setPrix]=useState(ouvrage.prix||"");
  const [unite,setUnite]=useState(ouvrage.unite||"U");
  const [photo,setPhoto]=useState(ouvrage.photo||null);

  function handlePhoto(ev){const f=ev.target.files[0];if(!f)return;const r=new FileReader();r.onload=e=>setPhoto(e.target.result);r.readAsDataURL(f);}
  function handleSave(){if(!nom)return alert("Nom obligatoire.");onSave({...ouvrage,nom,description,prix:parseFloat(prix)||0,unite,photo});}

  return e("div",{className:"modal-overlay",onClick:ev=>ev.target===ev.currentTarget&&onClose()},
    e("div",{className:"modal"},
      e("div",{className:"modal-title"},ouvrage.id?"Modifier l'ouvrage":"Nouvel ouvrage"),
      e("div",{className:"field"},e("label",null,"Nom *"),e("input",{value:nom,onChange:ev=>setNom(ev.target.value),placeholder:"ex : Nettoyage climatiseur"})),
      e("div",{className:"field"},e("label",null,"Description"),e("textarea",{value:description,onChange:ev=>setDescription(ev.target.value),placeholder:"Détail de l'intervention..."})),
      e("div",{className:"grid2"},
        e("div",{className:"field"},e("label",null,"Prix U.H.T (€)"),e("input",{type:"number",value:prix,onChange:ev=>setPrix(ev.target.value)})),
        e("div",{className:"field"},e("label",null,"Unité"),
          e("select",{value:unite,onChange:ev=>setUnite(ev.target.value)},
            ["U","H","mo","M²","ML","FT"].map(u=>e("option",{key:u},u))
          )
        )
      ),
      e("div",{className:"field"},
        e("label",null,"Photo (optionnel)"),
        e("input",{type:"file",accept:"image/*",onChange:handlePhoto,style:{padding:"5px 10px"}}),
        photo&&e("img",{src:photo,alt:"",style:{width:"100%",height:130,objectFit:"cover",borderRadius:8,marginTop:7}})
      ),
      e("div",{style:{display:"flex",gap:8,justifyContent:"flex-end",marginTop:6}},
        e("button",{className:"btn btn-ghost",onClick:onClose},"Annuler"),
        e("button",{className:"btn btn-primary",onClick:handleSave},"💾 Enregistrer")
      )
    )
  );
}

// ── MOUNT ──
const root = createRoot(document.getElementById("root"));
root.render(e(App,null));
