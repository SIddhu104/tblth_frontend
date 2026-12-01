import React,{useEffect,useState} from 'react';
import { ArrowUpRight, Search, Youtube, Video } from 'lucide-react';
import { motion } from 'framer-motion';
import Reveal from '../components/Reveal.jsx';
import VideoCard from '../components/VideoCard.jsx';
import { apiRequest } from '../services/api.js';
import '../styles/pages/ContentPages.css';
export default function VideosPage(){
 const [videos,setVideos]=useState([]),[search,setSearch]=useState(''),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{apiRequest('/api/youtube-videos?limit=100',{noRefresh:true}).then(d=>setVideos(d.items||[])).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
 const filtered=videos.filter(v=>`${v.title} ${v.description} ${v.category}`.toLowerCase().includes(search.toLowerCase()));
 return <div className="content-page"><section className="page-hero"><div className="page-hero-glow"/><div className="eyebrow"><i/> MEMBER VIDEO LIBRARY</div><motion.h1 initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.7}}>Learn from every <em>candle.</em></motion.h1><p>Sign in to watch academy-curated YouTube videos on market structure, price action, trading psychology and risk management. No paid membership is required.</p><div className="page-hero-meta"><span><Youtube size={15}/> YOUTUBE COLLECTION</span><span><Video size={15}/> {videos.length} VIDEOS</span></div></section>
 <section className="section content-library"><div className="library-toolbar"><div><span className="eyebrow"><i/> VIDEO COLLECTION</span><h2>Watch on your <em>schedule.</em></h2></div><label className="search-field"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search videos…"/></label></div>
 {loading?<div className="empty-panel">Loading video library…</div>:error?<div className="empty-panel">{error}</div>:filtered.length?<div className="youtube-grid">{filtered.map(v=><Reveal key={v._id||v.url}><VideoCard video={v}/></Reveal>)}</div>:<div className="empty-panel"><Youtube size={30}/><h3>{search?'No matching videos':'The video library is getting ready.'}</h3><p>{search?'Try another title or topic.':'New YouTube lessons will appear here once published by the academy team.'}</p></div>}</section></div>;
}
