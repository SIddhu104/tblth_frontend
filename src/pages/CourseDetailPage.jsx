import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, Clock3, GraduationCap, LockKeyhole } from 'lucide-react';
import { apiRequest, getCachedUser } from '../services/api.js';
import RatingStars from '../components/RatingStars.jsx';
import '../styles/pages/ContentPages.css';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = getCachedUser();
  const isStaff = ['admin', 'super_admin', 'content_manager', 'support_staff'].includes(user?.role);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest('/api/courses', { noRefresh: true })
      .then(response => {
        const courses = (response.data || response).courses || [];
        if (active) setPreview(courses.find(item => item.slug === slug) || null);
      })
      .catch(() => {});
    apiRequest(`/api/courses/${encodeURIComponent(slug)}`)
      .then(response => {
        if (active) setCourse((response.data || response).course);
      })
      .catch(requestError => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [slug]);

  const courseNotIncluded = /not included in your membership plan/i.test(error);
  const membershipRequired = courseNotIncluded || /active subscription|access token|required|sign in|session expired/i.test(error);

  return (
    <div className="content-page">
      <section className="page-hero">
        <Link to="/lectures" className="text-link"><ArrowLeft size={15} /> Back to learning</Link>
        {loading && !preview ? <h1>Loading <em>course…</em></h1> : (course || preview) ? (
          <>
            <div className="eyebrow course-detail-kicker"><i /> {(course || preview).level || 'TRADING COURSE'}</div>
            <h1>{(course || preview).title}</h1>
            <p>{(course || preview).description || 'A structured course from Trade Be Like Trojan Horse Trading Academy.'}</p>
            <div className="page-hero-meta">
              <span><GraduationCap size={15} /> {course ? course.lessons.length : preview.lessonCount} VIDEO LESSONS</span>
              <span><LockKeyhole size={15} /> {isStaff ? 'ADMIN ACCESS' : 'MEMBER ACCESS'}</span>
            </div>
          </>
        ) : <h1>Course <em>unavailable.</em></h1>}
      </section>

      <section className="section course-detail-content">
        {error && (
          <div className="course-access-gate">
            <LockKeyhole size={25} />
            <h2>{isStaff ? 'Unable to load course' : 'Membership required'}</h2>
            <p>{isStaff
              ? error
              : courseNotIncluded
              ? 'This course is not included in your current membership. Choose a plan that includes it to access its lessons.'
              : membershipRequired
                ? 'An active membership is needed to view course lessons. Subscribe or sign in to continue.'
              : error}</p>
            <Link className="btn btn-gold" to={user?.role === 'student' ? '/dashboard#membership-plans' : user ? '/admin' : '/login'} state={!user ? { from: '/dashboard#membership-plans' } : undefined}>
              {user?.role === 'student' ? 'View membership plans' : user ? 'Open admin workspace' : 'Sign in'} <ArrowUpRight size={15} />
            </Link>
          </div>
        )}
        {course && (
          <div className="course-lesson-list">
            {course.lessons.map((lesson, index) => (
              <article className="course-lesson-item" key={lesson._id}>
                <span className="course-lesson-number">{String(index + 1).padStart(2, '0')}</span>
                <div className="course-lesson-copy">
                  <span className="eyebrow"><i /> {lesson.category?.name || 'COURSE VIDEO'}</span>
                  <h2>{lesson.title}</h2>
                  <p>{lesson.description}</p>
                  <div className="course-lesson-rating">
                    <RatingStars value={lesson.ratingAverage} count={lesson.ratingCount} />
                  </div>
                </div>
                <div className="course-lesson-actions">
                  <span><Clock3 size={14} /> {Math.round((lesson.video?.duration || 0) / 60) || '—'} min</span>
                  <Link className="btn btn-outline" to={`/lectures/${lesson.slug}`}>
                    Watch lesson <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
            {!course.lessons.length && <div className="empty-panel">No published lessons are available in this course yet.</div>}
          </div>
        )}
      </section>
    </div>
  );
}
