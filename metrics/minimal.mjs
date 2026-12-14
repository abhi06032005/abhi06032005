// Plain theme-aware stats and clickable Markdown activity.
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
export function activityMarkdown(rows) {
  const valid=rows.filter(r=>/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(r.repo)&&Number.isSafeInteger(r.number)&&r.number>0&&["OPEN","MERGED","CLOSED"].includes(r.state));
  return valid.slice(0,10).map(r=>{
    const action={OPEN:"💪 Open PR",MERGED:"🎉 Merged PR",CLOSED:"❌ Closed PR"}[r.state];
    const url="https://github.com/"+r.repo;
    return "1. "+action+" [#"+r.number+"]("+url+"/pull/"+r.number+") in ["+r.repo+"]("+url+")";
  }).join("\n")||"No public pull requests found.";
}
export function replaceActivity(readme, activity) {
  const start="<!--START_SECTION:activity-->",end="<!--END_SECTION:activity-->";
  const i=readme.indexOf(start),j=readme.indexOf(end);
  if(i<0||j<i||readme.lastIndexOf(start)!==i||readme.lastIndexOf(end)!==j)throw Error("Expected exactly one activity section");
  return readme.slice(0,i+start.length)+"\n\n"+activity.trim()+"\n\n"+readme.slice(j);
}
const format=n=>n==null?"—":n.toLocaleString("en-US");
function wrap(w,h,body,title){
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img"><title>'+esc(title)+'</title><style>text{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif;fill:#57606a}.heading{fill:#0969da;font-weight:600}.value{fill:#24292f;font-weight:600}.empty{fill:#ebedf0}.track{fill:#eaeef2}.line{stroke:#d8dee4}@media(prefers-color-scheme:dark){text{fill:#8b949e}.heading{fill:#58a6ff}.value{fill:#c9d1d9}.empty{fill:#21262d}.track{fill:#30363d}.line{stroke:#30363d}}</style>'+body+'</svg>\n';
}
const txt=(x,y,s,size=14,cls="")=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" class="'+cls+'">'+esc(s)+'</text>';
export function simpleStats(d){
  let s=txt(12,25,"Abhijeet's GitHub statistics",20,"heading");
  s+=txt(12,49,d.updated?"Updated "+d.updated+" UTC":"Awaiting first API refresh",11);
  const rows=[["Public repositories",d.repos],["Stars earned (non-forks)",d.stars],["Followers",d.followers],["Contributions · past year",d.contributions],["Commits · past year",d.commits],["Pull requests · past year",d.prs],["Merged public PRs · all time",d.merged],["Issues · past year",d.issues],["Reviews · past year",d.reviews],["Active days · past year",d.activeDays]];
  rows.forEach(([label,value],i)=>{
    const y=77+i*23;
    s+=txt(12,y,label)+ '<text x="462" y="'+y+'" text-anchor="end" class="value" font-size="14">'+esc(format(value))+'</text>';
  });
  s+='<path class="line" d="M12 300H468"/>'+txt(12,326,"Contribution calendar · past year",16,"heading");
  const weeks=d.weeks||[],all=weeks.flatMap(w=>w.contributionDays),max=Math.max(1,...all.map(a=>a.contributionCount));
  const palette=["","#9be9a8","#40c463","#30a14e","#216e39"],step=8.4;
  let last="";
  weeks.forEach((w,i)=>{
    const month=w.contributionDays[0]?.date.slice(0,7)||"";
    if(month&&month!==last){if(i>1||i===0)s+=txt(12+i*step,348,new Date(month+"-01T00:00:00Z").toLocaleString("en-US",{month:"short",timeZone:"UTC"}),9);last=month;}
    w.contributionDays.forEach(a=>{
      const n=a.contributionCount,level=n?Math.min(4,1+Math.floor(4*n/max)):0;
      s+='<rect x="'+(12+i*step)+'" y="'+(357+a.weekday*9)+'" width="7" height="7" rx="1" '+(level?'fill="'+palette[level]+'"':'class="empty"')+'><title>'+esc(a.date+": "+n+" contributions")+'</title></rect>';
    });
  });
  s+=txt(12,448,"Primary languages · public non-fork repos",16,"heading");
  const langs=(d.languages||[]).slice(0,6),total=d.languageTotal||1,colors=["#3572a5","#f1e05a","#3178c6","#e34c26","#563d7c","#89e051"];
  langs.forEach((l,i)=>{
    const y=471+i*24;
    s+=txt(12,y+10,l.name,12)+ '<rect x="122" y="'+y+'" width="270" height="10" rx="3" class="track"/><rect x="122" y="'+y+'" width="'+(270*l.count/total)+'" height="10" rx="3" fill="'+colors[i]+'"/>'+txt(408,y+10,format(l.count)+" repos",11);
  });
  return wrap(480,Math.max(495,489+langs.length*24),s,"GitHub statistics");
}
export function streakStats(d){
  let s='<rect x="1" y="1" width="478" height="112" rx="6" fill="none" class="line"/>';
  [ [80,d.contributions,"Total contributions · 1Y"],[240,d.currentStreak,"Current streak · days"],[400,d.longestStreak,"Longest streak · days"] ].forEach(([x,n,label])=>{
    s+='<text x="'+x+'" y="46" text-anchor="middle" class="value" font-size="25">'+esc(format(n))+'</text><text x="'+x+'" y="72" text-anchor="middle" font-size="11">'+esc(label)+'</text>';
  });
  s+='<path class="line" d="M160 20V90M320 20V90"/>';
  return wrap(480,114,s,"Contribution streak");
}
