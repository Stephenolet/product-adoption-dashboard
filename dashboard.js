const rows = __DATA__;
const target = 3000, bundleTarget = .15;
let week = 5;
const zones = [...new Set(rows.map(r => r.zone))].sort();
const $ = id => document.getElementById(id);
const pct = x => (100*x).toFixed(1)+'%';
const ratio = (a,b) => b ? a/b : 0;
const totals = rs => Object.fromEntries(['enrolled','bundle','product_a','product_b','no_order','deposits'].map(k=>[k,rs.reduce((n,r)=>n+r[k],0)]));
const ns = 'http://www.w3.org/2000/svg';
function el(tag,attrs,text) {
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
  if(text!==undefined) e.textContent=text;
  return e;
}
function frame(id,w,h) {
  const s=el('svg',{viewBox:'0 0 '+w+' '+h,role:'img',width:'100%',height:'100%'});
  $(id).replaceChildren(s);return s;
}
function lineChart(history) {
  const s=frame('enrollChart',600,235), l=48,r=580,t=12,b=194;
  const max=Math.max(target,...history.map(x=>x.enrolled));
  const x=i=>l+i*(r-l)/Math.max(week-1,1), y=v=>b-v/max*(b-t);
  for(let i=0;i<=4;i++){
    const v=max*i/4;
    s.append(el('line',{x1:l,x2:r,y1:y(v),y2:y(v),stroke:'#e4e6e1'}),el('text',{x:l-6,y:y(v)+4,'text-anchor':'end','font-size':11,fill:'#4a5568'},Math.round(v)));
  }
  history.forEach((_,i)=>s.append(el('text',{x:x(i),y:b+18,'text-anchor':'middle','font-size':11,fill:'#4a5568'},'W'+(i+1))));
  const series=[['Enrolled','#2C6E2E',history.map(d=>d.enrolled)],['Target pace','#8a929a',history.map((_,i)=>target*(i+1)/8)],['Bundle orders','#0B7285',history.map(d=>d.bundle)]];
  series.forEach(([label,color,values],j)=>{
    s.append(el('polyline',{points:values.map((v,i)=>x(i)+','+y(v)).join(' '),fill:'none',stroke:color,'stroke-width':2.5,'stroke-dasharray':j===1?'6 4':'none'}));
    if(j!==1) values.forEach((v,i)=>{
      const dot=el('circle',{cx:x(i),cy:y(v),r:4,fill:color});
      dot.append(el('title',{},label+' · week '+(i+1)+': '+v));s.append(dot);
    });
    const lx=80+j*175;
    s.append(el('line',{x1:lx,x2:lx+18,y1:230,y2:230,stroke:color,'stroke-width':3}),el('text',{x:lx+23,y:234,'font-size':11,fill:'#4a5568'},label));
  });
}
function donut(d){
  const s=frame('typeChart',280,180),colors=['#0B7285','#2C6E2E','#8FBC45','#D1D5DB'];
  const values=[d.bundle,d.product_a,d.product_b,d.no_order],labels=['Bundle','Product A','Product B','No order'];
  let offset=0;const c=2*Math.PI*52;
  values.forEach((v,i)=>{
    const length=ratio(v,d.enrolled)*c;
    const ring=el('circle',{cx:70,cy:87,r:52,fill:'none',stroke:colors[i],'stroke-width':24,'stroke-dasharray':length+' '+c,'stroke-dashoffset':-offset,transform:'rotate(-90 70 87)'});
    ring.append(el('title',{},labels[i]+': '+v));s.append(ring);offset+=length;
    s.append(el('rect',{x:145,y:32+i*31,width:11,height:11,rx:2,fill:colors[i]}),el('text',{x:162,y:42+i*31,'font-size':11,fill:'#4a5568'},labels[i]+' '+pct(ratio(v,d.enrolled))));
  });
}
function render(){
  const cumulative=rows.filter(r=>r.week<=week),d=totals(cumulative),current=totals(rows.filter(r=>r.week===week));
  const history=Array.from({length:week},(_,i)=>totals(rows.filter(r=>r.week<=i+1)));
  const bp=ratio(d.bundle,d.enrolled),dp=ratio(d.deposits,d.bundle),risk=d.bundle-d.deposits;
  $('curWeekLabel').textContent='WEEK '+week+' OF 8';
  document.querySelectorAll('.wk-btn').forEach((b,i)=>{b.classList.toggle('active',i===week-1);b.setAttribute('aria-pressed',i===week-1);});
  $('kpiEnrolled').textContent=d.enrolled.toLocaleString();
  $('kpiEnrolledSub').textContent=pct(d.enrolled/target)+' of '+target.toLocaleString()+' target';
  $('kpiEnrolledDelta').textContent='+'+current.enrolled+' wk';
  $('enrollProg').style.width=Math.min(100,100*d.enrolled/target)+'%';
  $('kpiBundle').textContent=pct(bp);
  $('kpiBundleSub').textContent=d.bundle+' orders · Target 15%';
  $('kpiBundleDelta').textContent=bp>=bundleTarget?'On track':'Below target';
  $('kpiBundleDelta').className='kpi-delta '+(bp>=bundleTarget?'up':'down');
  $('bundleProg').style.width=Math.min(100,100*bp/bundleTarget)+'%';
  $('kpiDeposit').textContent=pct(dp);
  $('kpiDepositDelta').textContent=dp>=.8?'On track':'Below target';
  $('kpiDepositDelta').className='kpi-delta '+(dp>=.8?'up':'down');
  $('kpiAtRisk').textContent=risk;
  $('kpiAtRiskDelta').textContent='Unpaid';
  $('kpiRevenue').textContent=(d.bundle*50*.60/1000).toFixed(1)+'k';
  $('kpiRevenueSub').textContent='Currency units · 60% collection assumption';
  const zd=zones.map((zone,i)=>{
    const v=totals(cumulative.filter(r=>r.zone===zone));
    return {zone,...v,bp:ratio(v.bundle,v.enrolled),dp:ratio(v.deposits,v.bundle),target:[1200,1000,800][i]};
  });
  let message,tone;
  if(dp<.70){tone='bad';message='Deposit completion is '+pct(dp)+'. Review '+risk+' unpaid bundle orders for follow-up.';}
  else if(d.enrolled/target<week/8-.05){tone='';message='Enrollment is behind the planned pace. Review zone performance and schedule outreach.';}
  else {tone='good';message='Enrollment is on pace. Bundle take-up is '+pct(bp)+' and deposit completion is '+pct(dp)+'.';}
  $('alertBanner').className='alert '+tone;$('alertText').textContent=message;
  lineChart(history);donut(current);
  $('typeNote').textContent=current.bundle+' bundle orders this week ('+pct(ratio(current.bundle,current.enrolled))+').';
  $('distBody').innerHTML=zd.map(z=>{
    const status=z.bp>=.18&&z.dp>=.8?'on-track':z.bp>=.12?'at-risk':'off-track';
    return '<tr><td><strong>'+z.zone+'</strong></td><td>'+z.enrolled+'</td><td><span class="mini-bar-wrap"><span class="mini-bar" style="display:block;background:var(--teal);width:'+Math.min(100,z.bp/.3*100)+'%"></span></span> '+pct(z.bp)+'</td><td>'+pct(z.dp)+'</td><td>'+pct(z.enrolled/z.target)+'</td><td><span class="status-pill '+status+'">'+({'on-track':'On Track','at-risk':'At Risk','off-track':'Off Track'}[status])+'</span></td></tr>';
  }).join('');
  const funnel=[['Enrolled farmers',d.enrolled,target,'var(--g-mid)'],['Bundle orders',d.bundle,d.enrolled,'var(--teal)'],['Deposits completed',d.deposits,d.bundle,'var(--moss)'],['Unpaid orders',risk,d.bundle,'var(--amber)']];
  $('funnelSteps').innerHTML=funnel.map(([label,n,base,color])=>'<div class="funnel-row"><div class="funnel-label">'+label+'</div><div class="funnel-bar-outer"><div class="funnel-bar-fill" style="width:'+Math.min(100,100*ratio(n,base))+'%;background:'+color+'"></div></div><div class="funnel-n">'+n+' · '+pct(ratio(n,base))+'</div></div>').join('');
  const workers=[...new Set(cumulative.map(r=>r.facilitator))].map(id=>{
    const rs=cumulative.filter(r=>r.facilitator===id),v=totals(rs);
    return {id,zone:rs[0].zone,...v,bp:ratio(v.bundle,v.enrolled),dp:ratio(v.deposits,v.bundle)};
  }).sort((a,b)=>b.bp-a.bp||a.id.localeCompare(b.id));
  $('facBody').innerHTML=[...workers.slice(0,3),null,...workers.slice(-2)].map(w=>w?'<tr><td><strong>'+w.id+'</strong></td><td>'+w.zone+'</td><td>'+w.enrolled+'</td><td>'+pct(w.bp)+'</td><td>'+pct(w.dp)+'</td><td>'+(w.bp>=bundleTarget?'Above target':'Review')+'</td></tr>':'<tr><td colspan="6" style="text-align:center">···</td></tr>').join('');
  const low=[...zd].sort((a,b)=>a.bp-b.bp)[0],high=[...zd].sort((a,b)=>b.bp-a.bp)[0];
  const flags=[['crit','Unpaid orders',risk+' bundle orders need a deposit follow-up.'],['warn','Lowest bundle take-up',low.zone+' has the lowest bundle rate. Review outreach.'],['good','Leading zone',high.zone+' leads bundle take-up. Share useful practices.']];
  $('flagList').innerHTML=flags.map(([type,title,body])=>'<div class="flag-item '+type+'"><div class="flag-text"><strong>'+title+'</strong>'+body+'</div></div>').join('');
}
for(let i=1;i<=8;i++){
  const b=document.createElement('button');b.className='wk-btn';b.textContent='Wk '+i;
  b.addEventListener('click',()=>{week=i;render();});$('weekNav').append(b);
}
render();
