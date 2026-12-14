import {writeFileSync} from "node:fs";
import {renderDashboard,renderActivity} from "./render.mjs";
import {dirname,join} from "node:path";
import {activityMarkdown,simpleStats,streakStats} from "./minimal.mjs";
const login="abhi06032005";
const token=process.env.GH_TOKEN;
if(!token)throw Error("GH_TOKEN missing");
async function query(q,variables={}) {
  const res=await fetch("https://api.github.com/graphql",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json","user-agent":"profile-metrics"},body:JSON.stringify({query:q,variables}),signal:AbortSignal.timeout(30000)});
  if(!res.ok)throw Error("GitHub API HTTP "+res.status);
  const body=await res.json();
  if(body.errors?.length||!body.data)throw Error("GitHub API query failed: "+body.errors?.map(x=>x.message).join("; "));
  return body.data;
}
const profile=await query(`query($login:String!){
 user(login:$login){
  followers{totalCount}
  contributionsCollection{
   totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions
   contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}
  }
 }
 merged:search(query:"author:abhi06032005 is:pr is:merged is:public",type:ISSUE,first:1){issueCount}
}`,{login});
if(!profile.user)throw Error("Public user not found");
const repoQuery=`query($login:String!,$after:String){
 user(login:$login){repositories(first:100,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER]){
  totalCount pageInfo{hasNextPage endCursor} nodes{isPrivate isFork stargazerCount primaryLanguage{name}}
 }}
}`;
let after=null, repos=[], total=null;
do{
 const page=(await query(repoQuery,{login,after})).user.repositories;
 total=page.totalCount;repos.push(...page.nodes);
 after=page.pageInfo.hasNextPage?page.pageInfo.endCursor:null;
}while(after);
if(repos.length!==total||repos.some(r=>r.isPrivate))throw Error("Unexpected repo result; not publishing");
const original=repos.filter(r=>!r.isFork);
const languageMap=new Map();
for(const r of original)if(r.primaryLanguage)languageMap.set(r.primaryLanguage.name,(languageMap.get(r.primaryLanguage.name)||0)+1);
const c=profile.user.contributionsCollection, cal=c.contributionCalendar;
const days=cal.weeks.flatMap(w=>w.contributionDays).sort((a,b)=>a.date.localeCompare(b.date));
let longest=0,run=0;
for(const d of days){run=d.contributionCount>0?run+1:0;longest=Math.max(longest,run)}
let current=0,i=days.length-1;
const today=new Date().toISOString().slice(0,10);
if(i>=0&&days[i].date===today&&!days[i].contributionCount)i--;
while(i>=0&&days[i].contributionCount>0){current++;i--}
const data={repos:total,stars:original.reduce((sum,r)=>sum+r.stargazerCount,0),followers:profile.user.followers.totalCount,contributions:cal.totalContributions,commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,reviews:c.totalPullRequestReviewContributions,merged:profile.merged.issueCount,currentStreak:current,longestStreak:longest,activeDays:days.filter(d=>d.contributionCount>0).length,weeks:cal.weeks,languages:[...languageMap].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name)),languageTotal:[...languageMap.values()].reduce((a,b)=>a+b,0),updated:new Date().toISOString().slice(0,16).replace("T"," ")};

// Only publish public PRs; show latest updates first.
const activityQuery=`query($q:String!){search(query:$q,type:ISSUE,first:10){nodes{... on PullRequest{title number state updatedAt repository{nameWithOwner isPrivate} author{login}}}}}`;
const activity=await query(activityQuery,{q:"author:"+login+" is:pr is:public sort:updated-desc"});
const recent=activity.search.nodes.filter(n=>n?.repository&&!n.repository.isPrivate&&n.author?.login===login).map(n=>({title:n.title,number:n.number,state:n.state,date:n.updatedAt.slice(0,10),repo:n.repository.nameWithOwner}));
const output=process.argv[2]||"dashboard.svg";
writeFileSync(output,renderDashboard(data));
writeFileSync(join(dirname(output),"activity.svg"),renderActivity(recent,data.updated));
writeFileSync(join(dirname(output),"github-metrics.svg"),simpleStats(data));
writeFileSync(join(dirname(output),"github-streak.svg"),streakStats(data));
writeFileSync(join(dirname(output),"activity.md"),activityMarkdown(recent));
