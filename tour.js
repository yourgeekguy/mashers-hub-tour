'use strict';
const $ = id => document.getElementById(id);
const screens = {
 club: [['discover','Find clubs','home'],['chat','Discussions','chat'],['events','Events','cal'],['roster','Roster','members'],['dues','Dues','dues'],['profile','My profile','star']],
 batch: [['recipe','Recipe'],['brew','Batch'],['notes','Feedback'],['award','Award']],
 flow: [['judge','Judge'],['organizer','Organizer'],['brewer','Brewer']],
 crowd: [['votes','People’s Choice'],['rating','Star rating']]
};
const active = {}, pending = new Set(), votes=[0,0], beers=['Switchyard Amber','Orchard Cider'];
let attending=false, joinedBuy=false, receipt=false, score=38, submitted=false, released=false, stars=0, noticeTimer;
let notes='Toasty malt up front. A drier finish would let the citrus hops shine.';
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const act=(id,label,disabled=false)=>'<button class="mini" data-act="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const row=(a,b)=>'<div class="row"><span>'+a+'</span><span>'+b+'</span></div>';
const statusTag=s=>'<span class="tag">'+s+'</span>';
const title=(t,d='')=>'<h3>'+t+'</h3>'+(d?'<p>'+d+'</p>':'');
const avatar=(initials,name,role)=>'<span class="pair"><span class="avatar">'+initials+'</span><span><b>'+name+'</b><small>'+role+'</small></span></span>';
const wrap=(name,label,body)=>'<div class="bar">'+name+'<span>'+label+'</span></div><div class="content">'+body+'</div>';
const button=(section,key,label,icon)=>'<button data-section="'+section+'" data-key="'+key+'" aria-pressed="false">'+(icon?'<svg class="ico" aria-hidden="true"><use href="#'+icon+'"/></svg>':'')+label+'</button>';
function notify(message){
 clearTimeout(noticeTimer); $('note').textContent=message;
 noticeTimer=setTimeout(()=>$('note').textContent='',2700);
}
function club(key){
 const frame=body=>wrap('Riverbend Brewers','Sample club',body);
 switch(key){
 case 'discover':
  return wrap('My clubs','Club directory',title('Find a brew club','Explore nearby groups and request to join. A club officer reviews each request.')+
   ['Kaw Bend Brewers','Copper Finch Brewers'].map((name,i)=>'<div class="choice"><div class="pair"><img alt="" src="'+(i?'finch':'kaw')+'.svg"><span><b>'+name+'</b><small>'+(i?'North Kansas City, MO':'Kansas City, KS')+(pending.has(i)?' · Pending review':'')+'</small></span></div>'+act('join'+i,pending.has(i)?'Cancel request':'Request to join')+'</div>').join(''));
 case 'chat':
  return frame(title('Club discussion')+avatar('MC','Maya Chen','Ingredients · Group buy')+'<blockquote>Anyone splitting a sack of Munich? I need half for a Märzen. I can bring it to the swap.</blockquote>'+
  (joinedBuy?'<p><b>You</b> · Count me in for the other half!</p>':'')+act('buy',joinedBuy?'Undo sample reply':'I’ll take half'));
 case 'events':
  return frame(title('Spring bottle swap','Saturday, May 15 · 2 PM<br>Riverbend taproom, Kansas City')+row('Going','<b>'+(attending?19:18)+' brewers</b>')+row('Bring','Two bottles and a glass')+row('Next up','June 12 · Club brew day')+act('rsvp',attending?'Cancel RSVP':'RSVP to event'));
 case 'roster':
  return frame(title('Member roster','Club officers can review members, roles and dues before acting.')+row(avatar('MC','Maya Chen','Club officer'),statusTag('Current'))+row(avatar('JD','Jamie Davis','Member'),statusTag('Current'))+row(avatar('AS','Alex Stone','Member'),'Renewal due')+act('import','Review sample import'));
 case 'import':
  return frame(title('Review your import','One record matches a current member. Check it before inviting anyone.')+row('New members','32')+row('Existing accounts','8')+row('Possible duplicate','Alex Stone')+act('back','Back to roster'));
 case 'dues':
  return frame(title('Membership dues','Jamie Davis · Individual membership')+row('Annual dues','$35.00')+row('Membership',statusTag('Current'))+row('Next renewal','January 1')+(receipt?'<blockquote>Sample receipt · $35.00 paid<br>Balance due · $0.00</blockquote>':'')+act('receipt',receipt?'Hide receipt':'View sample receipt'));
 case 'profile':
  return frame(title('Jamie Davis','Kansas City, MO · Riverbend Brewers')+row('Favorite style','American amber ale')+row('Club roles','Brewer · Judge')+row('Published win','Switchyard Amber · Gold')+'<p>Personal batch notes and judge feedback stay off the public profile.</p>'+act('award','See trophy case'));
 }
}
function batch(key){
 const items={
 recipe:title('Switchyard Amber','American amber ale · Shared with Riverbend Brewers')+row('Batch size','5 gallons')+row('Grain','Pale, Munich, crystal')+row('Hops','Cascade')+row('Yeast','American ale')+act('brew','See brew notes'),
 brew:title('Batch 17','Jamie’s brew log · Private')+row('Original gravity','1.054')+row('Final gravity','1.012')+row('ABV','5.5%')+'<blockquote>Swapped a pound of pale malt for Munich. Look for more toast on the finish.</blockquote>'+act('notes','Read judge feedback'),
 notes:title('A note for the next brew','Copper Kettle Classic · Private scorecard')+'<blockquote>Lovely toasted bread aroma and a clean finish. A little less crystal malt would leave more room for the Cascade.</blockquote>'+row('Judge score','42 / 50')+act('medal','View result'),
 award:title('Gold for Switchyard Amber','Copper Kettle Classic · American amber ale')+row('Brewer','Jamie Davis')+row('Club','Riverbend Brewers')+'<blockquote>Cheers to Jamie for bringing home gold! Ask about that Munich malt at the next bottle swap.</blockquote>'+act('profile','View brewer profile')
 };
 return wrap('Recipe book','Batch 17',items[key]);
}
function tasting(key){
 const card='<div class="numeral">'+score+' / 50</div><blockquote>'+escapeText(notes||'No tasting notes added.')+'</blockquote>';
 const meta='K-17 · American amber ale';
 if(key==='judge')return wrap('Table 2 · Flight 3','Practice',title(meta)+(submitted?card+act('organizer','Review as organizer'):
 '<p>How would you score this pour?</p><label for="points">Total score &nbsp; <output id="total">'+score+'</output> / 50</label><input id="points" type="range" min="0" max="50" value="'+score+'"><label for="feedback">Tasting notes</label><textarea id="feedback" rows="3" maxlength="400">'+escapeText(notes)+'</textarea>'+act('submit','Submit practice card')));
 if(key==='organizer')return wrap('Organizer','Table 2',title('Release feedback',meta)+row('Submitted cards',submitted?'1 of 1':'0 of 1')+row('Brewer access',released?statusTag('Released'):'Private until release')+
 (!submitted?act('judge','Try the judge’s card'):released?act('brewer','See brewer view'):act('release','Release to brewer')));
 return wrap('Brewer','Private',released?title('Your tasting notes','Practice flight · K-17')+card+act('resetcard','Try another scorecard'):title('Your card is private',submitted?'The organizer has your card and can release it now.':'Your score and tasting notes will appear here after judging and release.')+act(submitted?'organizer':'judge',submitted?'View organizer tools':'Try judging'));
}
function ballot(key){
 const left=5-votes[0]-votes[1];
 if(key==='rating')return wrap('Festival tasting','Sample ballot',title(beers[0],'Rate this pour from one to five stars.')+'<div class="stars">'+[1,2,3,4,5].map(i=>'<button aria-label="Rate '+i+' out of 5" aria-pressed="'+(i===stars)+'" class="'+(i<=stars?'lit':'')+'" data-act="rate'+i+'">'+(i<=stars?'★':'☆')+'</button>').join('')+'</div>'+row('Your rating',stars?stars+' / 5':'Not rated')+act('rate0','Clear rating',!stars));
 return wrap('Festival tasting','Sample ballot',title('People’s Choice','Split five votes between two pours. Each can take up to three.')+
 '<div class="numeral">'+left+' '+(left===1?'vote':'votes')+' left</div>'+beers.map((beer,i)=>'<div class="choice"><b>'+beer+'</b><div class="choices"><button data-act="minus'+i+'" aria-label="Remove a vote from '+beer+'" '+(!votes[i]?'disabled':'')+'>−</button><b>'+votes[i]+'</b><button data-act="plus'+i+'" aria-label="Vote for '+beer+'" '+(!left||votes[i]>=3?'disabled':'')+'>+</button></div></div>').join('')+act('reset','Reset votes',left===5));
}
function show(group,key){
 active[group]=key;
 $(group+'-options').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===(key==='import'?'roster':key))));
 $(group+'-screen').innerHTML=({club,batch,flow:tasting,crowd:ballot})[group](key);
}
for(const [group,items] of Object.entries(screens)){
 $(group+'-options').innerHTML=items.map(item=>button(group,...item)).join('');
 show(group,items[0][0]);
}
document.addEventListener('input',e=>{
 if(e.target.id==='points'){score=Number(e.target.value);$('total').textContent=score}
 if(e.target.id==='feedback')notes=e.target.value;
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');
 if(!b)return;
 const {act:a,section,key,go}=b.dataset;
 if(go)show('club',go);
 if(section){show(section,key);return}
 if(!a)return;
 const i=Number(a.slice(-1));
 let group=b.closest('.panel')?.id.split('-')[0]||'club',target=active[group];
 if(a==='rsvp'){
  attending=!attending;
  document.querySelector('.banner button').textContent=attending?'Cancel RSVP':'RSVP to event';
  notify(attending?'You’re on the sample guest list.':'Sample RSVP canceled.');
 }else if(a.startsWith('join')){
  if(pending.has(i))pending.delete(i);else pending.add(i);
  notify(pending.has(i)?'Sample request pending review.':'Sample request canceled.');
 }else if(a==='buy')joinedBuy=!joinedBuy;
 else if(a==='receipt')receipt=!receipt;
 else if(a==='submit'){submitted=true;target='organizer';notify('Practice scorecard submitted.')}
 else if(a==='release'){released=true;target='brewer';notify('Practice feedback released.')}
 else if(a==='resetcard'){submitted=released=false;target='judge'}
 else if(a.startsWith('plus')||a.startsWith('minus')){
  if(a.startsWith('plus')&&votes[i]<3&&votes[0]+votes[1]<5)votes[i]++;
  if(a.startsWith('minus')&&votes[i]>0)votes[i]--;
  notify((5-votes[0]-votes[1])+' votes left');
 }else if(a==='reset')votes.fill(0);
 else if(a.startsWith('rate'))stars=i;
 else if(a==='profile'||a==='award'){
  group=a==='profile'?'club':'batch';target=a;
  $(group).scrollIntoView();
 }else target=({medal:'award',back:'roster'})[a]||a;
 show(group,target);
 if(!b.isConnected){
  const screen=$(group+'-screen'),next=screen.querySelector('[data-act="'+a+'"]:enabled')||screen.querySelector('button:enabled');
  next?.focus({preventScroll:true});
 }
});
$('share').onclick=async()=>{
 const url=location.href.split('#')[0];
 try{
  if(navigator.share&&innerWidth<800)await navigator.share({title:document.title,url});
  else{await navigator.clipboard.writeText(url);notify('Tour link copied.')}
 }catch(err){
  if(err.name==='AbortError')return;
  $('url').value=url;document.querySelector('dialog').showModal();$('url').select();
 }
};
$('close').onclick=()=>document.querySelector('dialog').close();
