// Pure SVG renderer. All values are supplied by GitHub's public/visible API data.
export function renderDashboard(data) {
  const esc = v => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const fmt = n => n == null ? "—" : n.toLocaleString("en-US");
  const parts = [];
  const text = (x,y,t,size=14,color="#a7bdc9",weight=400) => parts.push('<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+esc(t)+'</text>');
  const rect = (x,y,w,h,fill,stroke="none",r=12) => parts.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>');
  const cards = [
    ["PUBLIC REPOS",data.repos],["STARS EARNED",data.stars],["FOLLOWERS",data.followers],["CONTRIBUTIONS · 1Y",data.contributions],
    ["COMMITS · 1Y",data.commits],["PULL REQUESTS · 1Y",data.prs],["ISSUES · 1Y",data.issues],["REVIEWS · 1Y",data.reviews],
    ["CURRENT STREAK",data.currentStreak," days"],["LONGEST STREAK · 1Y",data.longestStreak," days"],["ACTIVE DAYS · 1Y",data.activeDays],["MERGED PUBLIC PRs",data.merged]
  ];
  rect(1,1,1038,788,"#091722","#284351",20);
  text(28,38,"GITHUB / ACTIVITY OVERVIEW",17,"#5eead4",700);
  text(28,61,data.updated ? "Snapshot: "+data.updated+" UTC" : "Awaiting first successful GitHub API refresh",12);
  cards.forEach(([label,n,suffix],i)=>{
    const x=28+(i%4)*249,y=82+Math.floor(i/4)*84;
    rect(x,y,235,72,"#102936","#21424d",10);
    text(x+13,y+21,label,11,"#9dc4ce",600);
    text(x+13,y+53,fmt(n)+(n==null?"":suffix||""),29,"#f0fdfa",700);
  });
  text(28,361,"CONTRIBUTION HEATMAP / PAST YEAR",15,"#5eead4",700);
  const weeks=data.weeks||[], days=weeks.flatMap(w=>w.contributionDays);
  const max=Math.max(1,...days.map(d=>d.contributionCount));
  const palette=["#18303c","#135b58","#14877a","#18b7a0","#70f0c9"];
  const cell=16,gap=2,baseX=48,baseY=396;
  const step=Math.min(18,956/Math.max(weeks.length,1));
  let previousMonth="";
  weeks.forEach((w,i)=>{
    const month=w.contributionDays[0]?.date.slice(0,7)||"";
    if(month!==previousMonth&&w.contributionDays[0]?.date){if(i===0||i>1)text(baseX+i*step,386,new Date(month+"-01T00:00:00Z").toLocaleString("en-US",{month:"short",timeZone:"UTC"}),10);previousMonth=month;}
    w.contributionDays.forEach(d=>{
      const level=d.contributionCount===0?0:Math.min(4,1+Math.floor(4*d.contributionCount/max));
      const x=baseX+i*step,y=baseY+d.weekday*(cell+gap);
      parts.push('<rect x="'+x+'" y="'+y+'" width="'+Math.min(cell,step-2)+'" height="'+cell+'" rx="3" fill="'+palette[level]+'"><title>'+esc(d.date+": "+d.contributionCount+" contributions")+'</title></rect>');
    });
  });
  if(!days.length)text(48,450,"Calendar will appear after the first refresh.",15);
  text(28,543,"Less",11);palette.forEach((c,i)=>rect(67+i*19,531,15,15,c,"none",3));text(170,543,"More",11);
  text(28,580,"PRIMARY LANGUAGES / PUBLIC NON-FORK REPOS",15,"#5eead4",700);
  const langs=(data.languages||[]).slice(0,5), total=data.languageTotal||1;
  const colors=["#5eead4","#60a5fa","#c4b5fd","#fbbf24","#fda4af"];
  langs.forEach((l,i)=>{
    const y=603+i*29;
    text(28,y+13,l.name,12,"#e2edf0",600);
    rect(180,y,727,13,"#19313e","none",5);
    rect(180,y,727*l.count/total,13,colors[i],"none",5);
    text(924,y+12,fmt(l.count)+" repos",12);
  });
  if(!langs.length)text(28,621,"Language distribution will appear after the first refresh.",14);
  text(28,763,"Activity counts cover the past year, as visible to the API. Repo totals include public forks; stars and language counts exclude forks.",11);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 790" width="1040" height="790" role="img"><title>GitHub activity dashboard</title><g font-family="Arial, sans-serif">'+parts.join("")+'</g></svg>\n';
}

export function renderActivity(rows,updated) {
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const trim=(s,n)=>Array.from(s).length>n?Array.from(s).slice(0,n-1).join("")+"…":s;
  const height=78+Math.max(1,rows.length)*54;
  const parts=['<rect x="1" y="1" width="1038" height="'+(height-2)+'" rx="18" fill="#091722" stroke="#284351"/>',
    '<text x="28" y="32" fill="#5eead4" font-size="16" font-weight="700">LATEST PUBLIC PULL REQUESTS</text>',
    '<text x="28" y="54" fill="#a7bdc9" font-size="12">'+esc(updated?"Updated "+updated+" UTC":"Awaiting first successful refresh")+'</text>'];
  rows.forEach((r,i)=>{
    const y=73+i*54,color=r.state==="MERGED"?"#c4b5fd":r.state==="OPEN"?"#5eead4":"#fda4af";
    parts.push('<rect x="28" y="'+y+'" width="984" height="47" rx="8" fill="#102936"/>',
      '<text x="42" y="'+(y+18)+'" font-size="12" font-weight="700" fill="'+color+'">'+esc(r.state)+'</text>',
      '<text x="132" y="'+(y+18)+'" font-size="13" font-weight="600" fill="#e2edf0">'+esc(trim(r.repo+" #"+r.number,83))+'</text>',
      '<text x="921" y="'+(y+18)+'" font-size="12" fill="#a7bdc9">'+esc(r.date)+'</text>',
      '<text x="132" y="'+(y+35)+'" font-size="13" fill="#a7bdc9">'+esc(trim(r.title,100))+'</text>');
  });
  if(!rows.length)parts.push('<text x="28" y="105" font-size="14" fill="#a7bdc9">'+(updated?"No public pull requests found.":"Recent public pull requests will appear here.")+'</text>');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="'+height+'" viewBox="0 0 1040 '+height+'" role="img"><title>Recent public pull requests</title><g font-family="Arial,sans-serif">'+parts.join("")+'</g></svg>\n';
}
