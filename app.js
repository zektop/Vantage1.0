'use strict';
const $ = selector => document.querySelector(selector);
const pages = ['Accueil','Matchs','Stats','Souhaits','Groupe'];
const icons = ['M3 10L12 3 21 10V21H15V14H9V21H3Z','M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L16 14','M4 20V12M12 20V4M20 20V8','M12 21L3 11Q0 1 12 6Q24 1 21 11Z','M3 21Q3 10 15 15L17 21M14 7A4 4 0 1 1 6 7A4 4 0 1 1 14 7M17 4Q23 8 17 11M18 14Q22 15 22 21'];
const dialog = $('dialog');
const key = 'vantage.local.v1';
let data = JSON.parse(localStorage.getItem(key) || '{"matches":[],"wishes":[],"team":[],"rank":""}');
let page = 0;
const lists = ['matches','matches','matches','wishes','team'];
const actions = ['Ajouter un match','Ajouter un match','Modifier mon rang','Ajouter un souhait','Ajouter un joueur'];
function element(tag, value, parent) {
  const node = document.createElement(tag);
  node.textContent = value;
  parent.append(node);
  return node;
}
function button(label, parent, click) {
  const node = element('button',label,parent);
  node.onclick = click;
  return node;
}
pages.forEach((name,i)=>{
  const item = button(name,$('nav'),()=>render(i));
  item.insertAdjacentHTML('afterbegin','<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>');
});
function save(next) {
  try { localStorage.setItem(key,JSON.stringify(next)); }
  catch { alert('Stockage local indisponible. Modification annulée.'); return; }
  data = next;
  dialog.close();
  render(page);
}
function render(index) {
  page = index;
  window.scrollTo(0,0);
  [...$('nav').children].forEach((item,i)=>item.classList.toggle('active',i===page));
  $('h1').textContent = pages[page];
  $('#hero').hidden = page!==0;
  const metrics = $('#metrics');
  metrics.replaceChildren();
  const total = data.matches.length;
  const wins = data.matches.filter(m=>m.result==='Victoire').length;
  if(page<3) {
    for(const [label,value] of [['MATCHS',total],['VICTOIRES',total?Math.round(100*wins/total)+' %':'—'],['RANG SAISI',data.rank||'—']]){
      const box = element('div','',metrics);
      box.className = 'metric';
      element('small',label,box);
      element('b',value,box);
    }
  }
  const content = $('#content');
  content.replaceChildren();
  const heading = element('div','',content);
  heading.className = 'heading';
  element('h3',['Derniers matchs','Tous les matchs','Résultats par carte','Liste de souhaits','Mes coéquipiers'][page],heading);
  button(page?'＋ '+actions[page]:'Tout voir →',heading,()=>page?edit(page):render(1));
  const list = lists[page];
  let rows = data[list];
  if(!rows.length){
    const box = element('div',['Aucun match enregistré','Aucun match enregistré','Aucune statistique','Aucun souhait','Aucun coéquipier'][page],content);
    box.className = 'empty';
    element('p',page<3?'Ajoute une partie pour commencer le suivi.':page===3?'Note les skins qui te plaisent. La boutique Riot ne se synchronise pas.':'Ajoute un pseudo pour retrouver ton groupe ici.',box);
  }
  if(page===2){
    for(const map of new Set(rows.map(m=>m.name))){
      const group = rows.filter(m=>m.name===map);
      const row = element('article','',content);
      element('b',map,row);
      element('span',group.filter(m=>m.result==='Victoire').length+' victoire(s) sur '+group.length,row);
    }
    return;
  }
  rows.slice(0,page?rows.length:3).forEach((entry,i)=>{
    const row = element('article','',content);
    element('b',entry.name,row);
    if(entry.result) element(entry.result==='Victoire'?'span':'div',entry.result,row);
    element('small',entry.date,row);
    button('×',row,()=>{
      if(confirm('Supprimer '+entry.name+' ?')) save({...data,[list]:rows.filter((_,j)=>i!==j)});
    }).ariaLabel = 'Supprimer '+entry.name;
  });
}
function edit(type){
  $('dialog h3').textContent = actions[type]||'Profil local';
  const fields = $('#fields');
  fields.replaceChildren();
  const submit = $('form .primary');
  submit.hidden = type===0;
  $('form').onsubmit = e=>e.preventDefault();
  if(!type){
    element('p','Tes données restent sur cet appareil. La connexion Riot est indisponible. Aucun mot de passe n’est nécessaire.',fields);
  } else {
    const label = element('label',['','Carte','Rang actuel','Nom du skin','Pseudo'][type],fields);
    const input = element('input','',label);
    input.required = true;
    input.pattern = '.*\\S.*';
    input.maxLength = type===2?18:48;
    if(type===2) input.value = data.rank;
    let select;
    if(type===1){
      select = element('select','',element('label','Résultat',fields));
      for(const result of ['Victoire','Défaite','Égalité']) element('option',result,select);
    }
    $('form').onsubmit = e=>{
      e.preventDefault();
      const name = input.value.trim();
      if(type===2) return save({...data,rank:name});
      const list = lists[type];
      const entry = {name,result:select?.value,date:new Date().toLocaleDateString('fr-FR')};
      save({...data,[list]:[entry,...data[list]]});
    };
  }
  dialog.showModal();
  fields.querySelector('input')?.focus();
}
$('#close').onclick = ()=>dialog.close();
$('#account').onclick = ()=>edit(0);
$('[data-add]').onclick = ()=>edit(1);
const updater = window.vantageUpdates;
const update = $('#update');
update.onclick = async ()=>{
  if(!updater) return $('output').textContent = 'Aperçu web';
  const result = await updater.check();
  if(result.reason==='dev-mode') $('output').textContent = 'Mode développement';
};
updater?.onStatus(({event,percent})=>{
  $('output').textContent = ({checking:'Vérification…',available:'Téléchargement…','not-available':'À jour',progress:percent+' %',error:'Échec de mise à jour',downloaded:'Version prête'})[event];
  if(event==='downloaded'){
    update.textContent = 'Installer et redémarrer';
    update.onclick = ()=>updater.install();
  }
});
render(0);
if(location.protocol==='https:' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Mode hors ligne indisponible'));
}if (location.hash === '#pub') {
  const ad = document.createElement('aside');
  ad.className = 'ad-preview';
  ad.textContent = 'PUBLICITÉ · Simulation sans suivi';
  document.querySelector('#content').after(ad);
}
