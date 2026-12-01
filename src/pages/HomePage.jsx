import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BarChart3, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Clock3, GraduationCap, Play, ShieldCheck, Star, Target, Trophy, TrendingUp, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import Reveal from '../components/Reveal.jsx';
import VideoCard from '../components/VideoCard.jsx';
import { apiRequest, getVerifiedAuthSession } from '../services/api.js';
import '../styles/pages/HomePage.css';

const fallbackCourses = [
 {level:'BEGINNER',title:'Stock Market Basics',desc:'Learn the fundamentals of the market and start your trading journey.',lessons:'25+ Lessons',hours:'6 Hours',image:'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=85',to:'/lectures'},
 {level:'INTERMEDIATE',title:'Technical Analysis',desc:'Master chart patterns, market structure and trading strategies.',lessons:'40+ Lessons',hours:'10 Hours',image:'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=900&q=85',to:'/lectures'},
 {level:'ADVANCED',title:'Advanced Trading Strategies',desc:'Study professional methods, execution and risk-aware trading.',lessons:'35+ Lessons',hours:'12 Hours',image:'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85',to:'/lectures'}
];
const rotatingHeadlines = ['SKILLED TRADER', 'DISCIPLINED TRADER', 'CONFIDENT TRADER', 'RISK-AWARE TRADER'];
const pillars = [
 {icon:TrendingUp,title:'Expert Guidance',text:'Learn a structured process from market concepts to trade execution.'},
 {icon:GraduationCap,title:'Structured Courses',text:'Follow a clear learning path from beginner to advanced topics.'},
 {icon:Users,title:'Active Community',text:'Grow your knowledge through shared learning and discussion.'}
];
export default function HomePage() {
 const [videos,setVideos]=useState([]),[videoError,setVideoError]=useState(''),[courseItems,setCourseItems]=useState(fallbackCourses);
 const [signedInUser,setSignedInUser]=useState(null),[authReady,setAuthReady]=useState(false);
 const [headlineIndex,setHeadlineIndex]=useState(0);
 useEffect(()=>{const timer=window.setInterval(()=>setHeadlineIndex(index=>(index+1)%rotatingHeadlines.length),2800);return()=>window.clearInterval(timer)},[]);
 const courseCarousel=useRef(null);
 useEffect(()=>{let active=true;getVerifiedAuthSession().then(async session=>{if(!active)return;const currentUser=session?.user||null;setSignedInUser(currentUser);if(!currentUser)return;const [videoResult,courseResult]=await Promise.allSettled([apiRequest('/api/youtube-videos?limit=3',{noRefresh:true}),apiRequest('/api/courses',{noRefresh:true})]);if(!active)return;if(videoResult.status==='fulfilled')setVideos(videoResult.value.items||[]);else setVideoError(videoResult.reason.message);if(courseResult.status==='fulfilled'){const result=courseResult.value.data||courseResult.value;if(result.courses?.length)setCourseItems(result.courses);}}).catch(()=>{if(active)setSignedInUser(null)}).finally(()=>{if(active)setAuthReady(true)});return()=>{active=false}},[]);
 const scrollCourses=direction=>{const carousel=courseCarousel.current;const card=carousel?.querySelector('.premium-course-card');if(carousel&&card){const gap=parseFloat(window.getComputedStyle(carousel).columnGap)||0;carousel.scrollBy({left:direction*(card.getBoundingClientRect().width+gap),behavior:'smooth'});}};
 const learningPath=signedInUser?'/lectures':'/login';
 const learningState=signedInUser?undefined:{from:'/lectures'};
 const learningLabel=!authReady?'Checking account…':signedInUser?'Continue Learning':'Start Learning';
 const preventBeforeAuthCheck=event=>{if(!authReady)event.preventDefault();};
 return <div className="home-page premium-home">
  <section className="premium-hero">
   <div className="premium-hero-copy">
    <motion.span className="premium-eyebrow" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>DISCIPLINE · STRATEGY · CONSISTENT GROWTH</motion.span>
    <motion.h1 className="premium-animated-headline" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.08}}>Master the Markets with <strong className="premium-headline-rotator"><AnimatePresence mode="wait"><motion.span key={rotatingHeadlines[headlineIndex]} initial={{opacity:0,y:22,filter:'blur(8px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}} exit={{opacity:0,y:-18,filter:'blur(6px)'}} transition={{duration:.48,ease:'easeOut'}}>{rotatingHeadlines[headlineIndex]}</motion.span></AnimatePresence></strong></motion.h1>
    <div className="premium-subtitle">TRADING ACADEMY</div>
    <p>Professional trading education designed for real learners. Build skills, gain confidence, and develop a repeatable trading process.</p>
    <div className="premium-actions"><Link to="/lectures" className="btn btn-gold">Explore Courses <ArrowRight size={17}/></Link><Link to="/videos" className="btn btn-outline"><Play size={16}/> Watch Video</Link></div>
    <div className="premium-pillars">{pillars.map(({icon:Icon,title,text})=><div key={title} className="premium-pillar"><Icon/><span><b>{title}</b><small>{text}</small></span></div>)}</div>
   </div>
   <div className="premium-hero-art" role="img" aria-label="Golden bull and financial market chart"><div className="premium-art-glow"/><img src="/gold-bull-hero.png" alt="Metallic golden bull with trading charts"/><div className="premium-art-label"><span>THE TBLTH EDGE</span><b>Learn. Practice. Trade. Grow.</b></div></div>
  </section>
  <section className="premium-stats" aria-label="Academy highlights"><div><Users/><span><b>Community</b><small>Active learners</small></span></div><i/><div><Star/><span><b>Quality Learning</b><small>Structured education</small></span></div><i/><div><BarChart3/><span><b>Video Lessons</b><small>Learn at your pace</small></span></div><i/><div><Trophy/><span><b>Risk First</b><small>Process over promises</small></span></div></section>
  <section className="premium-courses section" id="features"><Reveal className="premium-section-heading"><span className="premium-kicker">OUR COURSES</span><h2>Start Your <em>Trading Journey</em></h2><p>Comprehensive learning for every stage, from beginner foundations to advanced trading concepts.</p></Reveal>
   <div className="premium-course-carousel"><button type="button" className="course-carousel-control" onClick={()=>scrollCourses(-1)} aria-label="Previous courses"><ChevronLeft size={20}/></button><div className="premium-course-grid" ref={courseCarousel}>{courseItems.map((c,i)=>{const coursePath=c.slug?`/courses/${c.slug}`:c.to;const cover=c.thumbnailUrl||c.image;const lessonCount=c.lessonCount?`${c.lessonCount} Lessons`:c.lessons;return <Reveal key={c._id||c.title} delay={(i%3)*.08} className="premium-course-card"><Link to={coursePath} className="premium-course-image">{cover&&<img src={cover} alt={`${c.title} course`} loading="lazy"/>}<span>{c.level||'TRADING COURSE'}</span></Link><div className="premium-course-body"><h3>{c.title}</h3><p>{c.description||c.desc||'A structured video course from TBLTH Academy.'}</p><div className="premium-course-meta"><span><Play size={14}/>{lessonCount||'Video course'}</span>{c.hours&&<span><Clock3 size={15}/>{c.hours}</span>}<Link to={coursePath} aria-label={`View ${c.title}`}><ArrowRight size={18}/></Link></div></div></Reveal>})}</div><button type="button" className="course-carousel-control" onClick={()=>scrollCourses(1)} aria-label="Next courses"><ChevronRight size={20}/></button></div>
  </section>
  <section className="premium-why section" id="about"><div className="premium-why-icon"><ShieldCheck size={48}/></div><div><span className="premium-kicker">A PROCESS-DRIVEN APPROACH</span><h2>Learn with clarity.<br/><em>Trade with discipline.</em></h2><p>Explore market structure, price action, entry planning, trading psychology and risk management with a focus on learning—not profit promises.</p><ul><li><CheckCircle2/> Structured educational lessons</li><li><CheckCircle2/> Practical chart-based examples</li><li><CheckCircle2/> Risk-aware trading mindset</li></ul><Link to={learningPath} state={learningState} onClick={preventBeforeAuthCheck} aria-disabled={!authReady} className="btn btn-gold">{learningLabel} <ArrowRight size={16}/></Link></div></section>
  <section className="tblth-mentors section" aria-labelledby="tblth-mentor-title">
    <div className="tblth-mentor-art"><img src="/gold-bull-hero.png" alt="TBLTH trading academy visual" loading="lazy"/><span className="tblth-image-caption">DISCIPLINE · STRATEGY · CONSISTENCY</span></div>
    <div className="tblth-mentor-copy"><span className="premium-kicker">MEET YOUR MENTORS</span><h2 id="tblth-mentor-title">Real traders.<br/><em>Real experience.</em></h2><p>Learn with Vaibhav Janve and Raju Kesarkar, co-founders of Trade Be Like Trojan Horse. Build a strong foundation in market structure, chart reading and risk management.</p><ul><li><CheckCircle2/> Practical chart-based learning</li><li><CheckCircle2/> Clear, structured trading concepts</li><li><CheckCircle2/> Ongoing guidance and support</li></ul><Link to="/contact" className="btn btn-gold">Know our story <ArrowRight size={16}/></Link></div>
  </section>
  <section className="tblth-testimonials section"><Reveal className="premium-section-heading"><span className="premium-kicker">STUDENT FEEDBACK</span><h2>Learning that builds <em>better habits.</em></h2><p>Our focus is on education, consistency and responsible risk management.</p></Reveal><div className="tblth-review-grid">{[{name:'Structured learning',text:'A clear learning path makes complex trading concepts easier to understand.'},{name:'Practical examples',text:'Chart-based explanations help connect theory with real market conditions.'},{name:'Risk-first mindset',text:'Learning to plan a trade and manage risk is part of the process.'}].map((item,i)=><article className="tblth-review-card" key={item.name}><div className="tblth-review-stars" aria-label="Five star design accent">★★★★★</div><p>“{item.text}”</p><b>{item.name}</b><small>TBLTH Academy learning approach</small></article>)}</div></section>
  {signedInUser&&(videos.length>0||videoError)&&<section className="section premium-latest"><Reveal className="premium-section-heading"><span className="premium-kicker">FREE VIDEO LIBRARY</span><h2>Watch. Learn. <em>Repeat.</em></h2><p>Explore the latest educational videos shared by the academy.</p><Link to="/videos" className="text-link">View all videos <ArrowUpRight size={15}/></Link></Reveal>{videoError?<p role="alert">{videoError}</p>:<div className="youtube-grid">{videos.map(v=><VideoCard key={v._id||v.url} video={v}/>)}</div>}</section>}
  <section className="premium-cta"><div><span className="premium-kicker">YOUR NEXT STEP</span><h2>Build your trading foundation.</h2><p>Learn the structure. Respect the risk. Build your process.</p></div><div className="premium-actions"><Link to={learningPath} state={learningState} onClick={preventBeforeAuthCheck} aria-disabled={!authReady} className="btn btn-gold">{authReady&&signedInUser?'Continue Learning':authReady?'Sign in to Start Learning':'Checking account…'} <ArrowRight size={17}/></Link><Link to="/lectures" className="btn btn-outline">Browse Courses</Link></div></section>
 </div>;
}
