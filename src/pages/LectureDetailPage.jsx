import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, Clock3, Download, FileText, LockKeyhole, PlayCircle, Send, ShieldCheck, Star } from 'lucide-react';
import { API_BASE, apiRequest, getAccessToken, getCachedUser, getVerifiedAuthSession } from '../services/api.js';
import { youtubeId } from '../components/VideoCard.jsx';
import RatingStars from '../components/RatingStars.jsx';
import '../styles/pages/ContentPages.css';

export default function LectureDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [lecture, setLecture] = useState(null);
  const [playback, setPlayback] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);
  const [captureNotice, setCaptureNotice] = useState('');
  const [ratingBusy, setRatingBusy] = useState(false);
  const [ratingMessage, setRatingMessage] = useState('');
  const [resourceError, setResourceError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [questionText, setQuestionText] = useState('');
  const [answerDrafts, setAnswerDrafts] = useState({});
  const [questionError, setQuestionError] = useState('');
  const [questionNotice, setQuestionNotice] = useState('');
  const [questionBusy, setQuestionBusy] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => getCachedUser());
  const isStaff = ['admin', 'super_admin', 'content_manager', 'support_staff'].includes(currentUser?.role);
  const watermarkName = currentUser?.fullName || currentUser?.name || 'Student';
  const watermarkStudentId = currentUser?.studentId || currentUser?._id || currentUser?.id || 'Member';

  useEffect(() => {
    let active = true;
    getVerifiedAuthSession()
      .then(session => {
        if (active && session?.user) setCurrentUser(session.user);
      })
      .catch(requestError => {
        if (active) setError(`Could not load your account details for the video watermark: ${requestError.message}`);
      });
    return () => { active = false; };
  }, []);

  // Best-effort session safeguard: pause protected playback when the page is backgrounded.
  // Browsers do not expose reliable detection for OS-level screen recording apps.
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
        setCaptureNotice('Playback paused because this lesson tab is no longer visible. Return to the lesson and press play to continue.');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const openResource = async resource => {
    setResourceError('');
    const openedWindow = window.open('about:blank', '_blank');
    if (openedWindow) openedWindow.opener = null;
    try {
      const response = await apiRequest(
        `/api/lectures/${lecture._id}/resources/${resource._id}`,
        { responseType: 'blob' },
      );
      let url;
      if (response.type === 'application/json') {
        const payload = JSON.parse(await response.text());
        url = (payload.data || payload).url;
        if (!url) throw new Error('The document link was not returned by the server.');
      } else {
        url = URL.createObjectURL(response);
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
      if (openedWindow) openedWindow.location = url;
      else window.location.assign(url);
    } catch (requestError) {
      openedWindow?.close();
      setResourceError(`Could not open this document: ${requestError.message}`);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/api/lectures/${encodeURIComponent(slug)}`)
      .then(response => {
        if (active) setLecture((response.data || response).lecture);
      })
      .catch(requestError => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!lecture?._id) return undefined;
    let active = true;
    apiRequest(`/api/lectures/${lecture._id}/questions`)
      .then(response => {
        if (active) setQuestions((response.data || response).questions || []);
      })
      .catch(requestError => {
        if (active) setQuestionError(requestError.message);
      });
    return () => { active = false; };
  }, [lecture?._id]);

  const askQuestion = async event => {
    event.preventDefault();
    setQuestionBusy(true);
    setQuestionError('');
    setQuestionNotice('');
    try {
      const response = await apiRequest(`/api/lectures/${lecture._id}/questions`, {
        method: 'POST',
        body: JSON.stringify({ question: questionText }),
      });
      const question = (response.data || response).question;
      setQuestions(current => [question, ...current]);
      setQuestionText('');
      setQuestionNotice('Your question was sent to the academy team.');
    } catch (requestError) {
      setQuestionError(requestError.message);
    } finally {
      setQuestionBusy(false);
    }
  };

  const answerQuestion = async (event, question) => {
    event.preventDefault();
    const answer = (answerDrafts[question._id] ?? question.answer ?? '').trim();
    if (!answer) return;
    setQuestionBusy(true);
    setQuestionError('');
    setQuestionNotice('');
    try {
      const response = await apiRequest(`/api/admin/lectures/${lecture._id}/questions/${question._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ answer }),
      });
      const updated = (response.data || response).question;
      setQuestions(current => current.map(item => item._id === updated._id ? updated : item));
      setAnswerDrafts(current => ({ ...current, [updated._id]: updated.answer }));
      setQuestionNotice('Your reply was added to this discussion.');
    } catch (requestError) {
      setQuestionError(requestError.message);
    } finally {
      setQuestionBusy(false);
    }
  };

  const openLesson = async () => {
    setError('');
    try {
      const response = await apiRequest(`/api/lectures/${lecture._id}/playback`);
      const url = (response.data || response).playbackUrl;
      if (!url) throw new Error('Playback is not available for this lecture yet.');
      setPlayback(url.startsWith('/') ? `${API_BASE}${url}` : url);
      setPlaying(true);
    } catch (requestError) {
      if (/sign in|session expired|verify your email/i.test(requestError.message)) navigate('/login');
      else setError(requestError.message);
    }
  };

  const saveProgress = async video => {
    if (!getAccessToken() || !Number.isFinite(video.duration) || video.duration <= 0) return;
    try {
      await apiRequest(`/api/lectures/${lecture._id}/progress`, {
        method: 'POST',
        body: JSON.stringify({ watchedSeconds: video.currentTime, totalSeconds: video.duration }),
      });
    } catch (requestError) {
      setError(`Could not save lesson progress: ${requestError.message}`);
    }
  };

  const submitRating = async rating => {
    setRatingBusy(true);
    setRatingMessage('');
    setError('');
    try {
      const response = await apiRequest(`/api/lectures/${lecture._id}/rating`, {
        method: 'PUT',
        body: JSON.stringify({ rating }),
      });
      const result = response.data || response;
      setLecture(current => ({ ...current, ...result }));
      setRatingMessage('Your rating has been saved.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRatingBusy(false);
    }
  };

  const youtubeVideoId = playback ? youtubeId(playback) : null;

  return (
    <div className="content-page">
      <section className="page-hero">
        <Link to="/lectures" className="text-link"><ArrowLeft size={15} /> Back to lectures</Link>
        {loading ? <h1>Loading <em>lecture…</em></h1> : error && !lecture ? <h1>Lecture <em>unavailable.</em></h1> : lecture && (
          <>
            <div className="eyebrow lecture-detail-kicker"><i /> {lecture.category?.name || lecture.category}</div>
            <h1>{lecture.title}</h1>
            <p>{lecture.description || 'A structured lesson from Trade Be Like Trojan Horse Trading Academy.'}</p>
            <div className="page-hero-meta">
              <span><BookOpen size={15} /> {lecture.instructor}</span>
              <span><Clock3 size={15} /> {lecture.durationMinutes || Math.round((lecture.video?.duration || 0) / 60) || '—'} MINUTES</span>
              <span><LockKeyhole size={15} /> {lecture.isDemoLecture ? 'DEMO' : lecture.accessType === 'premium' ? 'PREMIUM' : 'FREE'}</span>
            </div>
          </>
        )}
      </section>

      <section className="section lecture-detail-content">
        {error && (
          <>
            <div className="form-error">{error}</div>
            {!isStaff && /active subscription|sign in|access token/i.test(error) && (
              <div className="lesson-note">
                <LockKeyhole />
                <b>Membership required</b>
                <span>Sign in with an account that has an active plan to access this lecture.</span>
                <Link className="text-link" to="/lectures">View membership options <ArrowUpRight size={14} /></Link>
              </div>
            )}
          </>
        )}
        {lecture && (
          <>
            <div className="lesson-player">
              {playing && playback ? (
                youtubeVideoId ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtubeVideoId}?autoplay=1&rel=0`}
                    title={lecture.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    ref={videoRef}
                    src={playback}
                    controls
                    autoPlay
                    controlsList="nodownload noremoteplayback"
                    disablePictureInPicture
                    onPause={event => saveProgress(event.currentTarget)}
                    onEnded={event => saveProgress(event.currentTarget)}
                    onContextMenu={event => event.preventDefault()}
                    onPlay={() => setCaptureNotice('')}
                    onError={() => {
                      setPlaying(false);
                      setPlayback('');
                      setError('Unable to play this video. Your playback session may have expired; reopen the lesson to try again.');
                    }}
                  />
                )
              ) : (
                <div className="lesson-lock">
                  <div>
                    <PlayCircle size={44} />
                    <h2>Ready to start learning?</h2>
                    <p>{isStaff
                      ? 'Your administrator account has access to this lesson.'
                      : lecture.accessType === 'premium'
                      ? 'Sign in and make sure your membership is active to access this lesson.'
                      : 'Sign in to open this lesson and track your progress.'}</p>
                    <button className="btn btn-gold" onClick={openLesson}>Open lesson <ArrowUpRight size={15} /></button>
                  </div>
                </div>
              )}
              {playing && playback && (
                <div className="lecture-watermark-layer" aria-label="Trade Be Like Trojan Horse protected lecture watermark">
                  <div className="lecture-watermark-compact">
                    <span className="lecture-watermark-brand">TBLTH <i>•</i> PROTECTED</span>
                    <span className="lecture-watermark-student">{watermarkName} · ID {String(watermarkStudentId).slice(-8)}</span>
                  </div>
                </div>
              )}
            </div>
            {captureNotice && <div className="lesson-security-notice" role="status">{captureNotice}</div>}
            <div className="lesson-info">
              <div>
                <span className="eyebrow"><i /> LESSON DETAILS</span>
                <h2>Learn with <em>intention.</em></h2>
                <p>{lecture.description || 'Focus on understanding the setup, identifying the context, planning risk and reviewing your execution.'}</p>
                <div className="lesson-rating">
                  <div><Star size={16} /><b>Rate this video</b></div>
                  <RatingStars
                    value={lecture.ratingAverage}
                    count={lecture.ratingCount}
                    userRating={lecture.userRating}
                    onRate={submitRating}
                    disabled={ratingBusy}
                  />
                  <small>{ratingMessage || (lecture.userRating ? 'Select a star to update your rating.' : 'Your rating helps other members choose lessons.')}</small>
                </div>
              </div>
              <div className="lesson-note">
                <ShieldCheck />
                <b>Risk awareness always.</b>
                <span>{isStaff
                  ? 'Your administrator account can access all lectures. Browser-based screen recording cannot be fully blocked.'
                  : 'Playback is limited to active members. Browser-based screen recording cannot be fully blocked.'}</span>
              </div>
            </div>
            {!!lecture.resources?.some(resource => ['assignment', 'study_material', 'notes'].includes(resource.type)) && (
              <section className="lecture-resources">
                <span className="eyebrow"><i /> STUDY MATERIALS</span>
                <h2>Lecture <em>documents.</em></h2>
                {resourceError && <div className="form-error" role="alert">{resourceError}</div>}
                <div className="lecture-resource-list">
                  {lecture.resources.filter(resource => ['assignment', 'study_material', 'notes'].includes(resource.type)).map(resource => (
                    <article className="lecture-resource-card" key={resource._id}>
                      <FileText size={21} />
                      <div><b>{resource.title}</b><small>{resource.type === 'assignment' ? 'Assignment' : 'Study material'}</small></div>
                      <button type="button" className="btn btn-outline" onClick={() => openResource(resource)}>
                        Open PDF <Download size={15} />
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            )}
            <section className="lecture-faqs">
              <span className="eyebrow"><i /> VIDEO DISCUSSION</span>
              <h2>Comments <em>({questions.length})</em></h2>
              {currentUser?.role === 'student' && (
                <form className="lecture-question-form" onSubmit={askQuestion}>
                  <label htmlFor="lecture-question">Join the conversation</label>
                  <textarea id="lecture-question" required maxLength="1000" value={questionText} onChange={event => setQuestionText(event.target.value)} placeholder="Ask a question or leave a comment about this video…"/>
                  <button className="btn btn-gold" type="submit" disabled={questionBusy || !questionText.trim()}>
                    <Send size={15}/>{questionBusy ? 'Posting…' : 'Comment'}
                  </button>
                </form>
              )}
              {questionError && <div className="form-error" role="alert">{questionError}</div>}
              {questionNotice && <div className="form-success" role="status">{questionNotice}</div>}
              <div className="lecture-faq-list">
                {questions.map(question => (
                  <article key={question._id} className="lecture-faq-item lecture-comment-card">
                    <div className="lecture-question-heading">
                      <span className="lecture-comment-avatar">{(question.askedBy?.fullName || 'Student').charAt(0).toUpperCase()}</span>
                      <div className="lecture-comment-author">
                        <strong>{question.askedBy?.fullName || 'Student'}</strong>
                        <small>{question.createdAt ? new Date(question.createdAt).toLocaleDateString() : 'Student comment'}</small>
                      </div>
                      {!question.answeredAt && <small className="lecture-comment-status">Awaiting academy reply</small>}
                    </div>
                    <p className="lecture-question-text">{question.question}</p>
                    {question.answer && (
                      <div className="lecture-answer lecture-comment-reply">
                        <span className="lecture-comment-avatar academy-avatar">{(question.answeredBy?.fullName || 'A').charAt(0).toUpperCase()}</span>
                        <div>
                          <strong>{question.answeredBy?.fullName || 'Academy team'} <small>Academy</small></strong>
                        <p>{question.answer}</p>
                        </div>
                      </div>
                    )}
                    {isStaff && (
                      <form className="lecture-comment-reply-form" onSubmit={event => answerQuestion(event, question)}>
                        <textarea
                          aria-label={`Reply to ${question.askedBy?.fullName || 'student'}`}
                          maxLength="2000"
                          value={answerDrafts[question._id] ?? question.answer ?? ''}
                          onChange={event => setAnswerDrafts(current => ({ ...current, [question._id]: event.target.value }))}
                          placeholder="Reply as the academy…"
                          required
                        />
                        <button className="btn btn-gold" type="submit" disabled={questionBusy || !(answerDrafts[question._id] ?? question.answer ?? '').trim()}>
                          <Send size={14}/>{question.answeredAt ? 'Update reply' : 'Reply'}
                        </button>
                      </form>
                    )}
                  </article>
                ))}
                {!questions.length && !questionError && <p className="muted-copy">No comments yet. Start the conversation about this video.</p>}
              </div>
            </section>
          </>
        )}
        {!loading && !lecture && !error && <div className="empty-panel">Lecture not found.</div>}
      </section>
    </div>
  );
}
