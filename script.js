/* Shared behaviour for gidadomukhta.me */
(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const make = (tag, className="", value="") => { const node=document.createElement(tag); if(className) node.className=className; if(value!==undefined&&value!==null) node.textContent=value; return node; };
  const dateText = value => { if(!value) return ""; const d=new Date(value+"T00:00:00"); return Number.isNaN(d.getTime())?"":d.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}); };
  const link = (parent,label,url,className="text-link") => {
    if(!url) return; try { const u=new URL(url,location.origin); if(!["http:","https:"].includes(u.protocol)) return; const a=make("a",className,label); a.href=u.href; a.target="_blank"; a.rel="noopener noreferrer"; parent.appendChild(a); } catch(_) {}
  };
  const safeJson = async path => { const response=await fetch(path,{cache:"no-store"}); if(!response.ok) throw new Error(path+" returned "+response.status); return response.json(); };

  const toggle=$("#menu-toggle"), nav=$("#nav-links");
  if(toggle&&nav) toggle.addEventListener("click",()=>{const open=nav.classList.toggle("show");toggle.setAttribute("aria-expanded",String(open));});
  if(nav) nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("show");if(toggle)toggle.setAttribute("aria-expanded","false");}));
  document.querySelectorAll("#current-year").forEach(el=>el.textContent=new Date().getFullYear());

  const typing=$("#typing");
  if(typing){const words=["Software Engineer","Founder, Gid Paragon","C# / .NET Developer","Cloud & AI","Open Source Contributor"];let wi=0,ci=0,del=false;const tick=()=>{const w=words[wi];ci+=del?-1:1;typing.textContent=w.slice(0,ci);if(!del&&ci===w.length){del=true;setTimeout(tick,1000);return;}if(del&&ci===0){del=false;wi=(wi+1)%words.length;}setTimeout(tick,del?55:90);};tick();}
  document.querySelectorAll(".reveal").forEach(el=>el.classList.add("active"));

  const homeProjects=$("#home-projects");
  if(homeProjects) safeJson("projects.json").then(data=>{
    homeProjects.textContent="";const items=(data.projects||[]).filter(x=>x.featured).slice(0,3);
    if(!items.length){homeProjects.append(make("p","muted","Selected work will appear here."));return;}
    items.forEach(p=>{const c=make("article","card");c.append(make("span","badge",p.type||"Project"));c.append(make("h3","",p.name));c.append(make("p","status-label",p.status||""));c.append(make("p","",p.description||""));const a=make("a","","Project details →");a.href="work.html";c.append(a);homeProjects.append(c);});
  }).catch(()=>homeProjects.textContent="Selected work is temporarily unavailable.");

  const homePubs=$("#home-publications");
  if(homePubs) safeJson("publications.json").then(data=>{
    homePubs.textContent="";(data.publications||[]).slice(0,2).forEach(p=>{const c=make("article","card");c.append(make("span","badge",p.type||"Publication"));c.append(make("h3","",p.title));c.append(make("p","status-label",p.status||""));c.append(make("p","",p.description||""));const a=make("a","","View publication →");a.href="publications.html";c.append(a);homePubs.append(c);});
    if(!homePubs.childNodes.length)homePubs.append(make("p","muted","New publications will be listed here."));
  }).catch(()=>homePubs.textContent="Publications are temporarily unavailable.");

  const latest=$("#home-latest-posts");
  if(latest) safeJson("posts.json").then(data=>{
    latest.textContent="";(data.posts||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,3).forEach(p=>{const c=make("article","card");c.append(make("span","badge",p.category||"Article"));c.append(make("h3","",p.title));c.append(make("p","meta",dateText(p.date)));c.append(make("p","",p.excerpt||""));const a=make("a","","Read article →");a.href=p.body?"blog.html#post="+encodeURIComponent(p.id):(p.link||"blog.html");if(!p.body&&p.link){a.target="_blank";a.rel="noopener noreferrer";}c.append(a);latest.append(c);});
    if(!latest.childNodes.length)latest.append(make("p","muted","New writing will appear here."));
  }).catch(()=>latest.textContent="Recent writing is temporarily unavailable.");

  const projectGrid=$("#project-grid");
  if(projectGrid){
    let all=[];const render=filter=>{projectGrid.textContent="";const shown=all.filter(p=>filter==="All"||p.type===filter);if(!shown.length){projectGrid.append(make("p","muted","No entries in this category yet."));return;}
      shown.forEach(p=>{const c=make("article","card project-card");c.append(make("span","badge",p.type||"Project"));c.append(make("h3","",p.name));c.append(make("p","status-label",p.status||""));c.append(make("p","",p.description||""));if(p.technologies)c.append(make("p","tag","Technologies: "+p.technologies));if(p.problem){c.append(make("h4","","Context"));c.append(make("p","",p.problem));}if(p.contribution){c.append(make("h4","","Contribution"));c.append(make("p","",p.contribution));}if(p.details){const d=make("details","project-details");d.append(make("summary","","Engineering notes"));d.append(make("p","",p.details));c.append(d);}const actions=make("div","card-actions");link(actions,"Source code ↗",p.repoUrl);link(actions,"Live demo ↗",p.demoUrl);if(actions.childNodes.length)c.append(actions);projectGrid.append(c);});
    };
    document.querySelectorAll("#project-filters [data-filter]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("#project-filters [data-filter]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));render(b.dataset.filter);}));
    safeJson("projects.json").then(d=>{all=d.projects||[];render("All");}).catch(()=>{projectGrid.textContent="";const e=$("#project-error");if(e)e.hidden=false;});
  }

  const pubGrid=$("#publication-grid");
  if(pubGrid)safeJson("publications.json").then(data=>{
    pubGrid.textContent="";const items=(data.publications||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    if(!items.length){pubGrid.append(make("p","muted","No publications are currently listed."));return;}
    items.forEach(p=>{
      const c=make("article","card publication-card");
      if(p.cover){const img=make("img","publication-cover");img.src=p.cover;img.alt="Cover of "+p.title;img.loading="lazy";c.append(img);}
      c.append(make("span","badge",p.type||"Publication"));c.append(make("h3","",p.title));
      if(p.subtitle)c.append(make("p","tag",p.subtitle));
      if(p.status)c.append(make("p","status-label",p.status));
      if(p.description)c.append(make("p","",p.description));
      if(p.edition)c.append(make("p","meta",p.edition));
      if(p.contents){const d=make("details","publication-details");d.append(make("summary","","Contents"));d.append(make("p","",p.contents));c.append(d);}
      const actions=make("div","publication-actions");
      const fileUrl=p.pdfFile||p.downloadUrl||"";
      const readUrl=p.readerUrl||p.pdfFile||"";
      if(p.status==="Published"&&readUrl){const a=make("a","btn btn-outline","Read online");a.href="read.html?id="+encodeURIComponent(p.id);actions.append(a);}
      if(p.status==="Published"&&fileUrl){const a=make("a","btn","Download PDF");a.href=fileUrl;a.download="";a.addEventListener("click",()=>trackPublicationEvent("publication_download_click",p));actions.append(a);}
      if(p.repoUrl)link(actions,"Source files ↗",p.repoUrl);
      if(actions.childNodes.length)c.append(actions);
      pubGrid.append(c);
    });
  }).catch(()=>{pubGrid.textContent="";const e=$("#publication-error");if(e)e.hidden=false;});

  function trackPublicationEvent(eventName,publication){
    const payload={event:eventName,publication_id:publication.id,publication_title:publication.title};
    window.dataLayer=window.dataLayer||[];window.dataLayer.push(payload);
    if(typeof window.gtag==="function")window.gtag("event",eventName,{publication_id:publication.id,publication_title:publication.title});
    window.dispatchEvent(new CustomEvent("publication-analytics",{detail:payload}));
  }

  const reader=$("#reader-frame");
  if(reader){
    const id=new URLSearchParams(location.search).get("id");
    safeJson("publications.json").then(data=>{
      const p=(data.publications||[]).find(x=>x.id===id);
      const message=$("#reader-message"),title=$("#reader-title"),meta=$("#reader-meta"),frame=reader,download=$("#reader-download"),openLink=$("#reader-open");
      if(!p){title.textContent="Publication not found";message.textContent="This publication could not be found.";return;}
      if(p.status!=="Published"){title.textContent=p.title||"Publication";message.textContent="This publication is not available for public reading yet.";frame.hidden=true;download.hidden=true;return;}
      document.title=(p.title||"Read publication")+" | Gidado Mukhtar";
      title.textContent=p.title||"";meta.textContent=[p.subtitle,p.edition].filter(Boolean).join(" · ");
      const source=p.readerUrl||p.pdfFile||"";
      if(source){frame.addEventListener("load",()=>trackPublicationEvent("publication_read",p),{once:true});frame.src=source;frame.hidden=false;message.hidden=true;if(openLink){openLink.href=source;openLink.hidden=false;}}
      else{message.textContent="An online reading edition is not available for this publication yet.";frame.hidden=true;if(openLink)openLink.hidden=true;}
      const fileUrl=p.pdfFile||p.downloadUrl||"";
      if(fileUrl){download.href=fileUrl;download.download="";download.hidden=false;download.addEventListener("click",()=>trackPublicationEvent("publication_download_click",p));}
      else download.hidden=true;
    }).catch(()=>{$("#reader-message").textContent="The publication could not be loaded.";});
  }

  const eventGrid=$("#event-grid");
  if(eventGrid)safeJson("events.json").then(data=>{
    eventGrid.textContent="";const events=(data.events||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    if(!events.length){const section=eventGrid.closest("#community-events");if(section)section.hidden=true;return;}
    events.forEach(e=>{const c=make("article","card event-card");c.append(make("span","badge",e.format||"Community activity"));c.append(make("h3","",e.title));c.append(make("p","meta",[dateText(e.date),e.organisation].filter(Boolean).join(" · ")));c.append(make("p","",e.description||""));if(e.topics)c.append(make("p","tag","Topics: "+e.topics));const actions=make("div","card-actions");link(actions,"Event / recording ↗",e.eventUrl);link(actions,"Photos / evidence ↗",e.evidenceUrl);if(actions.childNodes.length)c.append(actions);eventGrid.append(c);});
  }).catch(()=>{eventGrid.textContent="";const e=$("#event-error");if(e)e.hidden=false;});

  const listView=$("#list-view"); if(!listView)return;
  const grid=$("#post-grid"), filters=$("#filters"), search=$("#post-search"), noResults=$("#no-results"), loadError=$("#load-error"), postView=$("#post-view");
  let posts=[], cards=[], active="All";
  function renderBody(root,source){
    root.textContent="";const lines=String(source||"").replace(/\r\n/g,"\n").split("\n");let para=[],list=null,code=[],lang="",inside=false;
    const flushP=()=>{if(para.length){root.append(make("p","",para.join(" ")));para=[];}};
    const flushL=()=>{if(list){root.append(list);list=null;}};
    const flushC=()=>{const pre=make("pre","");pre.append(make("code",lang?"language-"+lang:"",code.join("\n")));root.append(pre);code=[];lang="";};
    for(const raw of lines){const s=raw.trim();if(s.startsWith("```")){if(inside){flushC();inside=false;}else{flushP();flushL();inside=true;lang=s.slice(3).trim().split(/\s+/)[0]||"";}continue;}if(inside){code.push(raw);continue;}if(!s){flushP();flushL();continue;}if(s.startsWith("- ")){flushP();if(!list)list=make("ul","");list.append(make("li","",s.slice(2)));continue;}flushL();if(s.startsWith("### ")){flushP();root.append(make("h3","",s.slice(4)));}else if(s.startsWith("## ")){flushP();root.append(make("h2","",s.slice(3)));}else para.push(s);}
    if(inside)flushC();flushP();flushL();if(window.hljs)root.querySelectorAll("pre code").forEach(x=>window.hljs.highlightElement(x));
  }
  function renderFilters(){const cats=["All",...new Set(posts.map(p=>p.category).filter(Boolean))].sort((a,b)=>a==="All"?-1:b==="All"?1:a.localeCompare(b));filters.textContent="";cats.forEach(cat=>{const b=make("button","filter-btn",cat);b.type="button";b.setAttribute("aria-pressed",String(active===cat));b.addEventListener("click",()=>{active=cat;renderFilters();apply();});filters.append(b);});}
  function apply(){const q=(search?.value||"").trim().toLowerCase();let count=0;cards.forEach(c=>{const visible=(active==="All"||c.dataset.category===active)&&(!q||c.dataset.search.includes(q));c.hidden=!visible;if(visible)count++;});noResults.hidden=count!==0||posts.length===0;}
  function list(){postView.hidden=true;listView.hidden=false;document.title="Writing | Gidado Mukhtar";}
  function comments(post){const box=$("#post-comments");if(!box)return;box.textContent="";const s=document.createElement("script");s.src="https://giscus.app/client.js";[["data-repo","gidadomukhtar/gidadomukhtar.github.io"],["data-repo-id","R_kgDOUgtnaw"],["data-category","General"],["data-category-id","DIC_kwDOUgtna84DLk0m"],["data-mapping","specific"],["data-term",post.id],["data-strict","0"],["data-reactions-enabled","1"],["data-emit-metadata","0"],["data-input-position","top"],["data-theme","dark"],["data-lang","en"],["crossorigin","anonymous"]].forEach(([k,v])=>s.setAttribute(k,v));s.async=true;box.append(s);}
  function show(post){listView.hidden=true;postView.hidden=false;document.title=(post.title||"Article")+" | Gidado Mukhtar";$("#post-category").textContent=post.category||"";$("#post-title").textContent=post.title||"";$("#post-meta").textContent=dateText(post.date);renderBody($("#post-body"),post.body);const side=$("#post-install");side.textContent="";if(post.installUrl)link(side,"Open related resource ↗",post.installUrl,"btn");const actions=$("#post-link");actions.textContent="";if(post.repoUrl)link(actions,"View source on GitHub ↗",post.repoUrl,"btn btn-outline");else if(post.link)link(actions,post.linkLabel||"Read original article ↗",post.link,"btn btn-outline");comments(post);window.scrollTo(0,0);}
  function route(){const m=location.hash.match(/^#post=(.+)$/);const id=m?decodeURIComponent(m[1]):null;const p=id?posts.find(x=>x.id===id):null;if(p&&p.body&&p.body.trim())show(p);else list();}
  if(search)search.addEventListener("input",apply);window.addEventListener("hashchange",()=>{if(posts.length)route();});
  safeJson("posts.json").then(data=>{posts=(data.posts||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));grid.textContent="";cards=posts.map(p=>{const c=make("article","post-card");c.dataset.category=p.category||"";c.dataset.search=[p.title,p.excerpt,p.category].join(" ").toLowerCase();c.append(make("span","badge",p.category||"Article"));c.append(make("h3","",p.title||""));c.append(make("p","",p.excerpt||""));c.append(make("p","meta",dateText(p.date)));if(p.body&&p.body.trim()){const a=make("a","btn btn-outline","Read article");a.href="#post="+encodeURIComponent(p.id);c.append(a);}else if(p.link)link(c,p.linkLabel||"Read article",p.link,"btn btn-outline");grid.append(c);return c;});renderFilters();apply();route();}).catch(()=>{loadError.hidden=false;});
})();