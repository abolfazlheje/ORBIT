'use client';
import { useMemo, useState } from "react";
import { Orbit, Home, Compass, Bell, Bookmark, Users, Settings, Search, Plus, Heart, MessageCircle, Repeat2, Send, Image as ImageIcon, MoreHorizontal, Sparkles, Hash, Menu } from "lucide-react";

type Post = { id:number; name:string; handle:string; time:string; text:string; likes:number; comments:number; avatar:string; liked:boolean; tag?:string; };
const initialPosts: Post[] = [
 {id:1,name:"Maya Chen",handle:"@mayacreates",time:"12 min ago",text:"A little reminder: the best ideas often happen when different perspectives meet. That's the kind of space I want to build here. ✨",likes:128,comments:18,avatar:"MC",liked:false,tag:"Community"},
 {id:2,name:"Noah Williams",handle:"@noahw",time:"38 min ago",text:"What is one small thing that made your day better today?",likes:86,comments:24,avatar:"NW",liked:false},
 {id:3,name:"Ava Patel",handle:"@avapatel",time:"1 hr ago",text:"Sharing a few colors and shapes from a project I'm working on. Creating things is more fun when we share the process. 🎨",likes:204,comments:31,avatar:"AP",liked:false,tag:"Creative"},
];
const suggestions = [{name:"Sofia Rivera",handle:"@sofiar",initials:"SR"},{name:"Ethan Kim",handle:"@ethankim",initials:"EK"},{name:"Lina Ahmed",handle:"@linaahmed",initials:"LA"}];
export default function HomePage() {
 const [posts,setPosts]=useState(initialPosts);
 const [draft,setDraft]=useState("");
 const [active,setActive]=useState("For you");
 const [following,setFollowing]=useState<string[]>([]);
 const [search,setSearch]=useState("");
 const [mobileOpen,setMobileOpen]=useState(false);
 const filtered=useMemo(()=>posts.filter(p=>(p.text+" "+p.name+" "+(p.tag||"")).toLowerCase().includes(search.toLowerCase())),[posts,search]);
 function publish(){if(!draft.trim())return;setPosts([{id:Date.now(),name:"You",handle:"@you",time:"just now",text:draft.trim(),likes:0,comments:0,avatar:"YO",liked:false},...posts]);setDraft("");}
 const nav=[["Home",Home],["Explore",Compass],["Notifications",Bell],["Bookmarks",Bookmark],["Communities",Users]];
 return <main className="shell">
  <header className="mobile-header"><button className="icon-btn" onClick={()=>setMobileOpen(!mobileOpen)}><Menu size={20}/></button><div className="brand"><Orbit/><b>ORBIT</b></div><div className="avatar you">YO</div></header>
  <aside className={"sidebar "+(mobileOpen?"show":"")}>
   <div className="brand"><span className="brand-mark"><Orbit size={25}/></span><b>ORBIT</b></div>
   <div className="tagline">Different people. One universe.</div>
   <nav>{nav.map(([label,Icon]:any)=><button key={label} className={"nav-item "+(active===label?"selected":"")} onClick={()=>{setActive(label);setMobileOpen(false)}}><Icon size={19}/><span>{label}</span>{label==="Notifications"&&<i className="dot"/>}</button>)}</nav>
   <button className="post-button" onClick={()=>document.getElementById("composer")?.focus()}><Plus size={19}/> Create post</button>
   <div className="sidebar-bottom"><button className="nav-item"><Settings size={19}/> Settings</button><div className="profile-mini"><div className="avatar you">YO</div><div><b>Your profile</b><small>@you</small></div><MoreHorizontal size={18}/></div></div>
  </aside>
  <section className="feed-column">
   <div className="topline"><div><h1>Your universe</h1><p>Discover what’s happening around you.</p></div><button className="icon-btn desktop-search"><Search size={19}/></button></div>
   <div className="searchbox"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search people, posts, or topics"/></div>
   <div className="tabs">{["For you","Following","Popular"].map(t=><button key={t} className={active===t?"tab active":"tab"} onClick={()=>setActive(t)}>{t}</button>)}</div>
   <section className="composer"><div className="avatar you">YO</div><div className="composer-main"><textarea id="composer" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="What’s happening in your orbit?" rows={2}/><div className="composer-foot"><span><ImageIcon size={17}/> <span>Photo</span><Hash size={17}/> <span>Topic</span></span><button className="small-primary" onClick={publish} disabled={!draft.trim()}>Post</button></div></div></section>
   <div className="feed-label"><span>Latest conversations</span><button onClick={()=>setPosts([...initialPosts])}>Refresh</button></div>
   {filtered.length===0&&<div className="empty">No posts found. Try another search.</div>}
   {filtered.map(p=><article className="post" key={p.id}><div className={"avatar avatar-"+p.avatar}>{p.avatar}</div><div className="post-content"><div className="post-head"><div><b>{p.name}</b> <span>{p.handle} · {p.time}</span></div><button className="icon-btn"><MoreHorizontal size={19}/></button></div>{p.tag&&<span className="topic">{p.tag}</span>}<p>{p.text}</p><div className="post-actions"><button onClick={()=>setPosts(posts.map(x=>x.id===p.id?{...x,liked:!x.liked,likes:x.likes+(x.liked?-1:1)}:x))} className={p.liked?"liked":""}><Heart size={17} fill={p.liked?"currentColor":"none"}/>{p.likes}</button><button><MessageCircle size={17}/>{p.comments}</button><button><Repeat2 size={17}/>Share</button><button className="send"><Send size={16}/></button></div></div></article>)}
   <footer>ORBIT is just getting started <span>✦</span></footer>
  </section>
  <aside className="rightbar"><div className="welcome-card"><div className="orb-art"><Orbit size={34}/><Sparkles size={16}/></div><h3>Your universe starts here.</h3><p>Meet people, share ideas, and find your place in the conversation.</p><span>✦ Be curious. Be kind. Be you.</span></div>
   <div className="side-card"><div className="card-title"><b>People to discover</b><button>See all</button></div>{suggestions.map(s=><div className="suggestion" key={s.handle}><div className="avatar suggestion-avatar">{s.initials}</div><div className="suggestion-info"><b>{s.name}</b><small>{s.handle}</small></div><button className={following.includes(s.handle)?"follow following":"follow"} onClick={()=>setFollowing(following.includes(s.handle)?following.filter(x=>x!==s.handle):[...following,s.handle])}>{following.includes(s.handle)?"Following":"Follow"}</button></div>)}</div>
   <div className="side-card trends"><div className="card-title"><b>Trending in Orbit</b><Sparkles size={17}/></div>{[["#CreativeMinds","2.4k conversations"],["#DailyQuestion","1.8k conversations"],["#SmallWins","956 conversations"]].map(([tag,count])=><div className="trend" key={tag}><b>{tag}</b><small>{count}</small></div>)}</div>
   <div className="legal">About · Community guidelines · Privacy · Terms<br/>© 2026 ORBIT</div>
  </aside>
 </main>;
}
