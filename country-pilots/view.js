const el=id=>document.getElementById(id), country=el('country'), district=el('district'), map=el('map');
const fmt=x=>x==null?'No data':Math.round(x).toLocaleString('en-US'), pct=x=>x==null?'No data':(100*x).toFixed(2)+'%';
const colors=['#fff0d2','#fbc481','#ed894d','#c64a31','#811f29','#92acb2','#d9dddd'];
const labels=['0–999','1,000–4,999','5,000–19,999','20,000–49,999','50,000+','Partial coverage','No data'];
for(let i=0;i<labels.length;i++){const s=document.createElement('span'),dot=document.createElement('i');dot.style.background=colors[i];s.append(dot,labels[i]);el('legend').append(s)}
let records=new Map(), selected;
function select(id){const r=records.get(id);if(!r)return;selected?.classList.remove('selected');selected=document.getElementById('area-'+id);selected.classList.add('selected');map.append(selected);district.value=id;
const panel=el('detail'),title=document.createElement('h2'),dl=document.createElement('dl');title.textContent=r.name;
for(const [label,value] of [['Expected heat-exposed women',fmt(r.expected_exposed_on_scored_cells)],['Women on scored cells',fmt(r.scored_women)],['Mapped women aged 15–49',fmt(r.known_women)],['Population coverage',pct(r.scored_share)],['Coverage status',{qualified:'At least 90%',partial:'Partial coverage',unknown:'No data'}[r.status]]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;dl.append(dt,dd)}panel.replaceChildren(title,dl)}
async function load(){const iso=country.value;location.hash=iso;el('summary').textContent='Loading districts…';map.replaceChildren();district.replaceChildren();el('detail').replaceChildren();el('download').removeAttribute('href');
try{const response=await fetch('./country-pilots/'+iso+'.json');if(!response.ok)throw Error();const data=await response.json();if(iso!==country.value)return;
const rows=data.districts;records=new Map(rows.map(r=>[r.id,r]));map.setAttribute('viewBox',data.box.join(' '));let exposed=0,known=0,scored=0;
for(const r of rows){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.id='area-'+r.id;p.setAttribute('d',r.path);p.setAttribute('fill-rule','evenodd');const x=r.expected_exposed_on_scored_cells;p.setAttribute('fill',colors[r.status==='unknown'?6:r.status==='partial'?5:x<1000?0:x<5000?1:x<20000?2:x<50000?3:4]);p.onclick=()=>select(r.id);map.append(p);exposed+=x??0;known+=r.known_women??0;scored+=r.scored_women??0}
for(const r of [...rows].sort((a,b)=>a.name.localeCompare(b.name)))district.add(new Option(r.name,r.id));el('summary').textContent=rows.length.toLocaleString('en-US')+' districts · '+fmt(exposed)+' expected exposed on scored cells · '+pct(scored/known)+' population coverage';
el('download').href='./country-pilots/'+iso+'_heat_exposure_14d.csv';select(district.value)}catch{if(iso===country.value)el('summary').textContent='District data could not be loaded. Please reload.'}}
if(location.hash==='#MEX')country.value='MEX';country.onchange=load;district.onchange=()=>select(district.value);load();
