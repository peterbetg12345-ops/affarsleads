import {norwegianText} from './bokmal.mjs';
import {recommendPackage,guideSummary,guideMessage,estimateWorkload,estimatePricing} from '../../guide-model.mjs';

export function initCalculator(norwegian = false) {
const controller = new AbortController();
const on = (target, type, listener, options = {}) => target.addEventListener(type, listener, {...options, signal: controller.signal});
const calculator=document.querySelector('#upplagg');
const options=calculator.querySelector('#guide-options');
const leadForm=calculator.querySelector('#guide-contact-form');
const volume=options.elements.namedItem('volume');
const followUps=options.elements.namedItem('followUps');
const help=options.elements.namedItem('helpVolume');
const format=value=>Number(value).toLocaleString(norwegian ? 'nb-NO' : 'sv-SE');

function state(){
 const data=new FormData(options);
 return {audience:String(data.get('audience')||'Företagsägare och VD'),otherAudience:String(data.get('otherAudience')||''),industry:String(data.get('industry')||''),market:String(data.get('market')||'Sverige'),otherMarket:String(data.get('otherMarket')||''),volume:Number(volume.value),followUps:Number(followUps.value),agreement:String(data.get('agreement')||'monthly'),needsHelp:help.checked};
}
function syncMessage(){
 const choices=state();
 leadForm.elements.namedItem('package').value=recommendPackage(choices.volume,choices.needsHelp).package;
 leadForm.elements.namedItem('message').value=guideMessage(choices,leadForm.elements.namedItem('notes').value);
}
function paintRange(input){
 const fill=(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min))*100;
 input.style.setProperty('--range-fill',`${fill}%`);
}
function refresh(announce=false){
 const choices=state(),summary=guideSummary(choices),recommendation=recommendPackage(choices.volume,choices.needsHelp);
 const workload=estimateWorkload(choices.volume,choices.followUps,choices.needsHelp);
 const pricing=estimatePricing(choices.volume,choices.agreement,choices.needsHelp);
 const money=value=>value===null?(norwegian?'Etter tilbud':'Enligt offert'):`${format(value)} ${norwegian?'SEK':'kr'}`;
 const followUpLabel = choices.followUps === 1 ? (norwegian ? 'oppfølging' : 'uppföljning') : (norwegian ? 'oppfølginger' : 'uppföljningar');
 volume.disabled=choices.needsHelp;
 calculator.querySelector('#guide-volume-output').textContent=choices.needsHelp?(norwegian?'Vi velger sammen':'Vi väljer tillsammans'):format(choices.volume);
 calculator.querySelector('#guide-followup-output').textContent=String(choices.followUps);
 volume.setAttribute('aria-valuetext',choices.needsHelp?(norwegian?'Hjelp med å velge omfang':'Hjälp att välja omfattning'):`${format(choices.volume)} kontakter per ${norwegian?'måned':'månad'}`);
 followUps.setAttribute('aria-valuetext',`${choices.followUps} ${followUpLabel}`);
 paintRange(volume);paintRange(followUps);
 calculator.querySelector('#guide-other-audience').hidden=choices.audience!=='Annan målgrupp';
 calculator.querySelector('#guide-other-market').hidden=choices.market!=='Annan marknad';
 calculator.querySelector('#calc-package').textContent=norwegian ? norwegianText(recommendation.label) : recommendation.label;
 calculator.querySelector('#calc-price').textContent=pricing.monthlyPrice===null?(norwegian?'Kontakt oss':'Kontakta oss'):`${money(pricing.monthlyPrice)} / ${norwegian?'md.':'mån'}`;
 calculator.querySelector('#calc-setup').textContent=pricing.setupFee===null?(norwegian?'Oppstart etter tilbud':'Uppstart enligt offert'):`${money(pricing.setupFee)} i ${norwegian?'oppstart':'uppstart'}`;
 calculator.querySelector('#calc-first-month').textContent=pricing.firstMonthTotal===null?(norwegian?'Vi kommer tilbake med pris for opplegget deres.':'Vi återkommer med pris för ert upplägg.'):(norwegian?`Første kampanjemåned: ${money(pricing.firstMonthTotal)} inkludert oppstart.`:`Första kampanjmånaden: ${money(pricing.firstMonthTotal)} inklusive uppstart.`);
 calculator.querySelector('#calc-agreement').textContent=(choices.agreement==='quarterly'?(norwegian?'3 måneder, deretter månedsvis':'3 månader, sedan månadsvis'):(norwegian?'Månedsvis med oppstartsavgift':'Månadsvis med uppstart'));
 calculator.querySelector('#calc-capacity').textContent=norwegian ? (pricing.contacts ? (pricing.package==='Premium' ? `Premium har et grunnvolum på ${format(pricing.contacts)} nye unike kontakter per måned. Større volum prises etter tilbud. Valgte oppfølginger er inkludert.` : `Pakken omfatter opptil ${format(pricing.contacts)} nye unike kontakter per måned. Valgte oppfølginger er inkludert.`) : 'Vi tilpasser kontaktvolum og pris i et tilbud. Oppfølginger er inkludert.') : pricing.contacts?(pricing.package==='Premium'?`Premium har en grundvolym på ${format(pricing.contacts)} nya unika kontakter per månad. Större volymer offereras. Valda uppföljningar ingår.`:`Paketet omfattar upp till ${format(pricing.contacts)} nya unika kontakter per månad. Valda uppföljningar ingår.`):'Vi anpassar kontaktvolym och pris i en offert. Uppföljningar ingår i upplägget.';
 calculator.querySelector('#calc-result').dataset.package=recommendation.package||'custom';
 calculator.querySelector('#calc-contacts').textContent=workload?format(workload.contacts):(norwegian?'Tilpasset':'Anpassat');
 calculator.querySelector('#calc-messages').textContent=workload?format(workload.maxMessages):(norwegian?'Tilpasset':'Anpassat');
 calculator.querySelector('#calc-audience').textContent=norwegian && !choices.otherAudience.trim() ? norwegianText(summary.audience) : summary.audience;
 calculator.querySelector('#calc-market').textContent=norwegian && !choices.otherMarket.trim() ? norwegianText(summary.market) : summary.market;
 calculator.querySelector('#calc-processing').textContent=norwegian ? (choices.followUps ? `Første e-post + ${choices.followUps} ${followUpLabel}` : 'Kun første e-post') : summary.processing;
 calculator.querySelector('#calc-industry').textContent=summary.industry;
 calculator.querySelector('#calc-industry-row').hidden=!summary.industry;
 calculator.querySelectorAll('[data-volume]').forEach(button=>{
  const selected=!choices.needsHelp&&Number(button.dataset.volume)===choices.volume;
  button.setAttribute('aria-pressed',String(selected));
 });
 if(announce){
  calculator.querySelector('#calc-announcement').textContent=norwegian ? `Forslag til pakke: ${norwegianText(recommendation.label)}. ${money(pricing.monthlyPrice)} per måned. Oppstart: ${money(pricing.setupFee)}. Priser ekskl. mva.` : `Paketförslag: ${recommendation.label}. ${money(pricing.monthlyPrice)} per månad. Uppstart: ${money(pricing.setupFee)}. Priser exklusive moms.`;
 }
 syncMessage();
}
on(options, 'input',()=>refresh());
on(options, 'change',()=>refresh(true));
on(options, 'submit',event=>event.preventDefault());
calculator.querySelectorAll('[data-volume]').forEach(button=>on(button, 'click',()=>{
 volume.value=button.dataset.volume;help.checked=false;refresh(true);
}));
on(calculator.querySelector('#calc-reset'), 'click',()=>{options.reset();refresh(true);});
on(leadForm, 'submit',syncMessage,{capture:true});
on(leadForm, 'input',syncMessage);
refresh();
calculator.querySelector('.guide-fallback').hidden=true;
calculator.querySelector('.guide-interactive').hidden=false;

return () => controller.abort();
}
