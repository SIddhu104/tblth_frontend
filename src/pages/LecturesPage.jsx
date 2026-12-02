import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Clock3, GraduationCap, LockKeyhole, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import Reveal from '../components/Reveal.jsx';
import { apiRequest, getCachedUser } from '../services/api.js';
import '../styles/pages/ContentPages.css';

const getResponseData = response => response.data || response;

export default function LecturesPage() {
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);
  const [includedCourseIds, setIncludedCourseIds] = useState(null);
  const [accessError, setAccessError] = useState('');
  const [pageError, setPageError] = useState('');
  const [planError, setPlanError] = useState('');
  const user = getCachedUser();
  const hasAdminAccess = ['admin', 'super_admin', 'content_manager', 'support_staff'].includes(user?.role);

  useEffect(() => {
    let active = true;

    const loadPage = async () => {
      setLoading(true);
      setAccessError('');
      setPageError('');

      const plansRequest = apiRequest('/api/subscriptions/plans', { noRefresh: true })
        .then(response => {
          const loadedPlans = getResponseData(response).plans || [];
          if (active) setPlans(loadedPlans);
          return loadedPlans;
        })
        .catch(error => {
          if (active) setPlanError(error.message);
          return [];
        });

      try {
        if (!hasAdminAccess) {
          const subscriptionResponse = await apiRequest('/api/subscriptions/me');
          const subscription = getResponseData(subscriptionResponse).subscription;
          if (!active) return;
          const subscriptionIsActive = subscription?.status === 'active'
            && Number.isFinite(Date.parse(subscription.endDate))
            && Date.parse(subscription.endDate) > Date.now();
          if (!subscriptionIsActive) {
            setHasActiveSubscription(false);
            setIncludedCourseIds(null);
            setAccessError('An active subscription is required to access the lecture library.');
            return;
          }
          const assignedCourses = subscription.plan?.courses || [];
          setIncludedCourseIds(assignedCourses.length
            ? assignedCourses.map(course => String(course._id || course))
            : null);
        }

        setHasActiveSubscription(true);
        const [lecturesResponse, coursesResponse] = await Promise.all([
          apiRequest('/api/lectures?limit=100'),
          apiRequest('/api/courses', { noRefresh: true }),
        ]);
        if (active) {
          const lectureData = getResponseData(lecturesResponse);
          setItems(lectureData.lectures || lectureData.items || []);
          setCourses(getResponseData(coursesResponse).courses || []);
        }
      } catch (error) {
        if (!active) return;
        if (/access token|required|invalid access|session expired|please log in|please sign in/i.test(error.message)) {
          setHasActiveSubscription(false);
          setAccessError('Sign in and choose a membership plan to access the lecture library.');
        } else if (/active subscription/i.test(error.message)) {
          setHasActiveSubscription(false);
          setAccessError(error.message);
        } else {
          setPageError(error.message);
        }
      } finally {
        await plansRequest;
        if (active) setLoading(false);
      }
    };

    loadPage();
    return () => { active = false; };
  }, [hasAdminAccess]);

  const filtered = items.filter(lecture =>
    `${lecture.title || ''} ${lecture.description || ''} ${lecture.category?.name || lecture.category || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );
  const accessibleCourses = hasAdminAccess || !includedCourseIds
    ? courses
    : courses.filter(course => includedCourseIds.includes(String(course._id)));
  const filteredCourses = accessibleCourses.filter(course =>
    `${course.title || ''} ${course.description || ''} ${course.level || ''}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );
  const accountPath = user?.role === 'student'
    ? '/dashboard#membership-plans'
    : user
      ? '/admin'
      : '/login';

  return (
    <div className="content-page">
      <section className="page-hero">
        <div className="page-hero-glow" />
        <div className="eyebrow"><i /> STRUCTURED LEARNING</div>
        <motion.h1>Build skill, <em>not shortcuts.</em></motion.h1>
        <p>Follow structured lessons designed to help you understand the market, practise your process and manage risk.</p>
        <div className="page-hero-meta">
          <span><BookOpen size={15} /> LECTURE LIBRARY</span>
          <span><LockKeyhole size={15} /> {hasAdminAccess ? 'ADMIN ACCESS' : 'MEMBERS ONLY'}</span>
        </div>
      </section>

      <section className="section content-library">
        {loading ? (
          <div className="empty-panel">{hasAdminAccess ? 'Loading lecture library…' : 'Checking your membership…'}</div>
        ) : pageError ? (
          <div className="empty-panel">{pageError}</div>
        ) : !hasActiveSubscription ? (
          <div className="lecture-membership-gate">
            <div className="lecture-membership-message">
              <LockKeyhole size={28} />
              <span className="eyebrow"><i /> MEMBER ACCESS</span>
              <h2>Join to unlock the <em>lecture library.</em></h2>
              <p>{accessError || 'Choose a membership plan to access its included courses and private lessons.'}</p>
              <Link className="btn btn-gold" to={accountPath}>
                {user ? 'Open your dashboard' : 'Sign in to choose a plan'} <ArrowUpRight size={15} />
              </Link>
              {!user && <Link className="text-link" to="/signup">Create an account <ArrowUpRight size={14} /></Link>}
            </div>
            {plans.length > 0 && (
              <div className="lecture-gate-plans">
                <span className="eyebrow"><i /> MEMBERSHIP OPTIONS</span>
                <h3>Choose a plan that fits your learning goals.</h3>
                <div className="plans-grid">
                  {plans.map(plan => (
                    <article className="plan-card" key={plan._id}>
                      <span>{plan.durationDays} DAYS</span>
                      <h3>{plan.name}</h3>
                      <p>{plan.description}</p>
                      <b>₹{Number(plan.price || 0).toLocaleString('en-IN')}</b>
                      <ul>{(plan.features || []).map((feature, index) => <li key={index}>{feature}</li>)}</ul>
                      {plan.courses?.length ? <p className="plan-included-courses"><strong>Included courses:</strong> {plan.courses.map(course => course.title).join(', ')}</p> : <p className="plan-included-courses">Access to the full lecture library.</p>}
                      <Link
                        className="btn btn-gold"
                        to={user?.role === 'student' ? '/dashboard#membership-plans' : user ? '/admin' : '/login'}
                        state={!user ? { from: '/dashboard#membership-plans' } : undefined}
                      >
                        {user?.role === 'student' ? 'View plans in dashboard' : user ? 'Open admin workspace' : 'Sign in to subscribe'} <ArrowUpRight size={15} />
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            )}
            {planError && <div className="form-error">{`Membership plans could not be loaded: ${planError}`}</div>}
          </div>
        ) : (
          <>
            <div className="library-toolbar">
              <div>
                <span className="eyebrow"><i /> PAID LECTURES</span>
                <h2>Choose your next <em>lesson.</em></h2>
              </div>
              <label className="search-field">
                <Search size={16} />
                <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search lectures…" />
              </label>
            </div>
            {filteredCourses.length > 0 && (
              <section className="learning-courses">
                <div className="learning-courses-heading">
                  <span className="eyebrow"><i /> COURSE PLAYLISTS</span>
                  <p>Follow a complete learning path, video by video.</p>
                </div>
                <div className="learning-course-grid">
                  {filteredCourses.map(course => (
                    <Link className="learning-course-card" to={`/courses/${course.slug}`} key={course._id}>
                      <div className="learning-course-cover" style={course.thumbnailUrl ? { backgroundImage: `linear-gradient(0deg,#0b0c08aa,#0b0c0833),url("${course.thumbnailUrl}")` } : {}}>
                        <GraduationCap size={28} />
                        <span>{course.level || 'TRADING COURSE'}</span>
                      </div>
                      <div className="learning-course-body">
                        <h3>{course.title}</h3>
                        <p>{course.description || 'A structured video course from TBLTH Academy.'}</p>
                        <span>{course.lessonCount} video lessons <ArrowUpRight size={14} /></span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <div className="video-lessons-heading">
              <span className="eyebrow"><i /> VIDEO LESSONS</span>
              <p>Search and open a specific lesson from the full library.</p>
            </div>
            {filtered.length ? (
              <div className="lecture-grid">
                {filtered.map((lecture, index) => (
                  <Reveal key={lecture._id} delay={(index % 3) * 0.05}>
                    <article className="lecture-card">
                      <div
                        className="lecture-cover"
                        style={(lecture.thumbnailUrl || lecture.thumbnail?.url)
                          ? { backgroundImage: `linear-gradient(0deg,#0b0c08a8,#0b0c0833),url("${lecture.thumbnailUrl || lecture.thumbnail.url}")` }
                          : {}}
                      >
                        <span>{lecture.category?.name || lecture.category || 'MARKET STRUCTURE'}</span>
                        <BookOpen size={30} />
                        <small>{lecture.isDemoLecture ? 'FREE DEMO' : lecture.accessType === 'premium' ? 'PREMIUM LESSON' : 'FREE LESSON'}</small>
                      </div>
                      <div className="lecture-card-body">
                        <div className="lecture-meta">
                          <span>{lecture.instructor || 'TBLTH Academy'}</span>
                          <span><Clock3 size={13} /> {lecture.durationMinutes || Math.round((lecture.video?.duration || 0) / 60) || '—'} min</span>
                        </div>
                        <h3>{lecture.title}</h3>
                        <p>{lecture.description || 'Structured trading education and practical chart study.'}</p>
                        <Link to={`/lectures/${lecture.slug}`} className="text-link">
                          Open lesson <ArrowUpRight size={15} />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            ) : filteredCourses.length === 0 && (
              <div className="empty-panel">
                <BookOpen size={30} />
                <h3>{search ? 'No matching lectures.' : 'No lectures published yet.'}</h3>
                <p>{search ? 'Try another title or topic.' : 'New lectures will appear here once published by the academy team.'}</p>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
