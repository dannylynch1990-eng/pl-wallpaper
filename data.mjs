// Fetches the current table and next fixtures. Fails (keeping the old picture) if the data looks wrong.
import fs from 'node:fs';
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(`${u}: ${r.status}`);return r.json()};
const N={'Spurs':'Tottenham','Ipswich Town':'Ipswich','Hull City':'Hull','Coventry City':'Coventry','Nottm Forest':"Nott'm Forest",'C Palace':'Crystal Palace'};
const n=t=>N[t]??t;
const [st,boot,fpl]=await Promise.all(['https://site.api.espn.com/apis/v2/sports/soccer/eng.1/standings','https://fantasy.premierleague.com/api/bootstrap-static/','https://fantasy.premierleague.com/api/fixtures/?future=1'].map(get));
const table=st.children[0].standings.entries.map(e=>{const v=Object.fromEntries(e.stats.map(s=>[s.name,s.value]));
  return {rank:v.rank,team:n(e.team.shortDisplayName),p:v.gamesPlayed,w:v.wins,d:v.ties,l:v.losses,gd:v.pointDifferential,pts:v.points}}).sort((a,b)=>a.rank-b.rank);
if(table.length!==20||table.some(r=>r.w+r.d+r.l!==r.p||!Number.isFinite(r.pts)))throw Error('table looks wrong');
const teams=Object.fromEntries(boot.teams.map(t=>[t.id,n(t.name)]));
const uk=(d,o)=>new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',...o}).format(d);
const fixtures=fpl.filter(f=>f.kickoff_time&&!f.started).sort((a,b)=>a.kickoff_time.localeCompare(b.kickoff_time)).slice(0,10).map(f=>{const k=new Date(f.kickoff_time);
  return {day:uk(k,{weekday:'long',day:'numeric',month:'long'}).replace(',',''),time:uk(k,{hour:'2-digit',minute:'2-digit'}),home:teams[f.team_h],away:teams[f.team_a]}});
fs.writeFileSync('data.json',JSON.stringify({table,fixtures,note:'Updated '+uk(new Date(),{day:'numeric',month:'short',year:'numeric'})}));
const repo=process.env.GITHUB_REPOSITORY??'OWNER/REPO',branch=process.env.GITHUB_REF_NAME??'main';
// The changing ?v= stops the TV showing an old cached picture.
const url=`https://raw.githubusercontent.com/${repo}/${branch}/wallpaper.jpg?v=${Date.now()}`;
fs.writeFileSync('wallpaper.json',JSON.stringify([{location:'Premier League',title:'Table and fixtures',url_img:url}],null,2)+'\n'); // Projectivy Overflight
fs.writeFileSync('wallpaper.csv',`url,description\n"${url}",""\n`); // Aerial Views screensaver
