const copy = {
 fr: {
  search:'Rechercher',commonTitle:'Le mot de votre hôte',aptTitle:'Dans l’appartement',aptDemo:'Chauffage et tri · consignes fictives pour la démo.',heat:'Régler le chauffage',heatHow:'Le thermostat se trouve dans le séjour, à côté de la porte. Tournez la molette jusqu’à 19 °C pour la soirée ou jusqu’à 17 °C en cas d’absence prolongée.',thermostatCaption:'Thermostat d’illustration',sort:'Trouver les bacs de tri',sortHow:'Sous l’évier, utilisez le bac jaune pour les emballages vides et les papiers. Le bac gris accueille les ordures ménagères. Pour vider les bacs, le local poubelles se trouve au rez-de-chaussée, au fond de la cour.',home:'Accueil',gate:'Portail fermé ?',late:'Accès après 21 h 30',resumeMark:'En cours',contactNav:'Contact',resume:'Reprendre mon arrivée',replay:'Revoir mon arrivée',photo:'Photo',faqTitle:'Questions à l’arrivée',arrived:'Vous avez récupéré les clés. Bienvenue dans l’appartement !',arrivalNav:'Mon arrivée',practical:'Infos pratiques',welcomeBook:'Livret d’accueil',welcome:'Bienvenue à',start:'Démarrer mon arrivée',arrival:'Arrivée dès',departure:'Départ au plus tard',checkin:'16 h 00',checkout:'10 h 00',directions:'Itinéraire',stepsKicker:'Pas à pas',stepsTitle:'Mon arrivée',four:'4 étapes',stay:'Mes dates',around:'Autour de moi',explore:'Explorer en 3D',demo:'Livret de démonstration',step:'Étape',lang:'Choisir la langue',
  cards:[['La résidence','Rejoindre la place de la Gare'],['La galerie','Franchir le portail'],['Le premier étage','Trouver le bon palier'],['Les clés','Entrer dans l’appartement']],
  faq:[['Comment entrer après 21 h 30 ?','Le portail de la galerie se ferme après 21 h 30. L’étape 2 présente la porte de gauche et un code fictif pour la démonstration.','Voir l’accès à la galerie',1],['Où trouver le code de la boîte à clés ?','Vous recevrez ce code dans la messagerie de votre plateforme de réservation. La boîte à clés se trouve à côté de la porte de l’appartement.','Repérer la boîte à clés',3],['À quelle heure dois-je libérer le logement ?','Le jour de votre départ, merci de libérer l’appartement au plus tard à 10 h.']]
 },
 en: {
  search:'Search',commonTitle:'A note from your host',aptTitle:'Inside the apartment',aptDemo:'Heating and recycling · fictional instructions for this demo.',heat:'Adjust the heating',heatHow:'The thermostat is in the living room beside the door. Turn the dial to 19 °C for the evening or 17 °C if you plan to be out for an extended period.',thermostatCaption:'Illustrative thermostat',sort:'Find the recycling bins',sortHow:'Under the sink, use the yellow bin for empty packaging and paper. Use the grey bin for general waste. To empty them, go to the bin room on the ground floor at the far end of the courtyard.',home:'Home',gate:'Gate closed?',late:'Entry after 9:30 pm',resumeMark:'In progress',contactNav:'Contact',resume:'Continue my arrival',replay:'Replay my arrival',photo:'Photo',faqTitle:'Arrival questions',arrived:'You’ve collected the keys. Welcome to the apartment!',arrivalNav:'My arrival',practical:'Practical information',welcomeBook:'Welcome guide',welcome:'Welcome to',start:'Start my arrival',arrival:'Check-in from',departure:'Check-out by',checkin:'4:00 pm',checkout:'10:00 am',directions:'Get directions',stepsKicker:'Step by step',stepsTitle:'My arrival',four:'4 steps',stay:'My dates',around:'Nearby',explore:'Explore in 3D',demo:'Demo guide',step:'Step',lang:'Choose a language',
  cards:[['The residence','Find Place de la Gare'],['The gallery','Go through the gate'],['The first floor','Find the landing'],['The keys','Enter the apartment']],
  faq:[['How do I get in after 9:30 pm?','The gallery gate closes after 9:30 pm. Step 2 shows the door on the left and a fictional code for this demo.','See gallery access',1],['Where can I find the key box code?','You will receive the code in your booking platform inbox. The key box is next to the apartment door.','Locate the key box',3],['What time should I check out?','On your departure day, please leave the apartment by 10 am.']]
 }
};
function refreshArrival(){
 const strings=copy[document.documentElement.lang];
 const state=window.getArrivalStatus();
 document.querySelector('#start span').textContent=state.completed?strings.replay:state.started?strings.resume:strings.start;
 const section=[0,1,2,2,3][state.slide];
 const underway=state.started&&!state.completed;
 document.querySelector('#hero-progress').textContent=underway?strings.cards[section][0]+' · '+strings.photo.toLowerCase()+' '+(state.slide+1)+'/5':'';
 document.querySelectorAll('#cards .card').forEach((card,i)=>{
  const current=underway&&i===section;
  card.classList.toggle('is-current',current);
  card.querySelector('.card-state').textContent=current?' · '+strings.resumeMark:'';
 });
}
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const langButton = document.querySelector('#lang');
const options = document.querySelector('#lang-options');
function render(language){
 const strings = copy[language];
 document.documentElement.lang = language;
 document.querySelectorAll('[data-t]').forEach(node=>{node.textContent = strings[node.dataset.t]});
 langButton.setAttribute('aria-label',strings.lang);
 langButton.querySelector('b').textContent=language.toUpperCase();
 document.querySelector('#cards').innerHTML = strings.cards.map(([name,desc],i)=>
  '<button class="card" data-step="'+i+'"><div class="photo"><img alt="" ></div><div class="card-copy"><div><span class="card-step">'+strings.step+' 0'+(i+1)+'<span class="card-state"></span></span><span class="card-title">'+name+'</span><span class="card-desc">'+desc+'</span></div><span class="round-arrow">'+icon('right')+'</span></div></button>'
 ).join('');
 if(window.guideData.address!=='15 place de la Gare, 73700 Bourg-Saint-Maurice'){
  document.querySelector('#cards .card-desc').textContent=language==='en'?'Find the residence':'Rejoindre le logement';
 }
 document.querySelectorAll('#cards img').forEach((img,i)=>{img.src=window.guideData.photos[[0,1,2,4][i]]});
 document.querySelector('#questions').innerHTML = '<h3 class="faq-title">'+strings.faqTitle+'</h3>'+strings.faq.slice(0,2).map(([q,a,label,i])=>
  '<details><summary>'+q+icon('down')+'</summary><p>'+a+'</p>'+(label?'<button data-step="'+i+'">'+label+'</button>':'')+'</details>'
 ).join('');
 const confirmation=document.querySelector('#arrival-confirmation');
 if(!confirmation.hidden)confirmation.textContent=strings.arrived;
 document.querySelector('#thermostat-photo').src='assets/thermostat.jpg';
 window.renderServices(language);
 window.renderNearby(language);
 const guide=window.guideData;
 document.title=guide.name+' · ManoaHome';
 document.querySelector('h1').textContent=guide.name;
 const addressLink=document.querySelector('.address');
 addressLink.querySelector('span').textContent=guide.address.split(',')[0];
 addressLink.href=window.guideDirections;
 document.querySelector('#search-guide').setAttribute('aria-label',language==='fr'?'Rechercher dans le livret':'Search this guide');
 const note=language==='en'?(guide.commonEn||guide.common):(guide.common||guide.commonEn);
 document.querySelector('#common-guide').hidden=!note;
 document.querySelector('#common-guide p').textContent=note||'';
 window.renderStay(language);
 document.querySelector('#dates-toggle').setAttribute('aria-label',strings.stay);
 window.setupOffline(language);
 refreshArrival();
 window.attachGuideTools();
}
function toggleMenu(show){options.hidden=!show;langButton.setAttribute('aria-expanded',String(show))}
langButton.addEventListener('click',()=>toggleMenu(options.hidden));
document.addEventListener('click',e=>{
 const language=e.target.closest('[data-lang]')?.dataset.lang;
 if(language && window.guideData){render(language);toggleMenu(false);langButton.focus();try{localStorage.setItem('escale-language',language)}catch{}}
 if(!e.target.closest('.language'))toggleMenu(false);
 const shortcut=e.target.closest('[data-show]');
 if(shortcut && window.guideData){
  e.preventDefault();
  window.selectService(shortcut.dataset.show);
  if(shortcut.classList.contains('brand'))window.scrollTo({top:0,behavior:'instant'});
 }
 const step=e.target.closest('[data-step]');
 if(step){if(step.classList.contains('is-current'))window.openArrival();else if(step.closest('#questions') && step.dataset.step==='1')window.openGate();else window.openStep(Number(step.dataset.step))}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!options.hidden){toggleMenu(false);langButton.focus()}});
let initial='fr';
try{if(localStorage.getItem('escale-language')==='en')initial='en'}catch{}
window.guideReady.then(guide=>{
 if(!guide)return;
 document.querySelector('main').hidden=false;
 render(initial);
 if(location.hash==='#carte') window.selectService('map');
 document.querySelector('#guide-loading').hidden=true;
});
document.querySelector('#search-guide').onclick=()=>{if(window.guideData)window.openGuideSearch()};
document.querySelector('#offline-guide').onclick=()=>{if(window.guideData)window.saveGuideOffline()};
document.querySelector('#dates-toggle').onclick=()=>{
 const edit = document.querySelector('.stay-edit');
 if (!edit) return;
 edit.click();
 if(document.querySelector('#stay-dates').hidden)document.querySelector('#dates-toggle').focus();
};
document.querySelector('#start').addEventListener('click',()=>window.openArrival());
document.querySelector('#gate-help').addEventListener('click',()=>window.openGate());
window.addEventListener('arrivalchange',refreshArrival);
window.addEventListener('arrivalfinished',()=>{
 const confirmation=document.querySelector('#arrival-confirmation');
 confirmation.textContent=copy[document.documentElement.lang].arrived;
 confirmation.hidden=false;
 window.selectService('wifi');
 if(!window.matchMedia('(max-width:700px)').matches)document.getElementById('pratique').scrollIntoView();
 document.querySelector('#service-tab-wifi').focus({preventScroll:true});
});
